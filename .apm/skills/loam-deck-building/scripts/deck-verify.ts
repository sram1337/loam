/** Named checks on a local main deck. No remote lookup without an explicit --live. */
import { parseArgs } from "node:util";
import { classify } from "./bracket.ts";
import { categorize } from "./scorecard.ts";
import { collection } from "./scryfall.ts";
import { analysisInput, copies, isCli, reportError, type Analysis } from "./lib/deck-analysis.ts";
import { localPrices, priceBreakdown, selectedPrices } from "./lib/deck-budget.ts";

interface Options { budget?: number; perCard?: number; lands?: number; live?: boolean; selected?: string }

function requireOptions({ budget, perCard, lands, live, selected }: Options) {
  for (const amount of [budget, perCard]) {
    if (amount !== undefined && (!/^\d+(?:\.\d{1,2})?$/.test(String(amount)) || !Number.isSafeInteger(Math.round(amount * 100)))) {
      throw new Error("Expected a nonnegative USD amount in dollars and cents");
    }
  }
  if (lands !== undefined && (!Number.isSafeInteger(lands) || lands < 0)) throw new Error("Expected a nonnegative land count");
  if (live !== undefined && typeof live !== "boolean") throw new Error("Expected boolean live option");
  if (selected !== undefined && (!live || !/^[1-9]\d*$/.test(selected) || !Number.isSafeInteger(Number(selected)))) {
    throw new Error("Use --live --selected <numeric Archidekt ID>");
  }
}

function parseOptions() {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    budget: { type: "string" }, "per-card": { type: "string" }, lands: { type: "string" },
    live: { type: "boolean" }, selected: { type: "string" },
  } });
  if (positionals.length !== 1) throw new Error("Usage: deck-verify.ts <local-folder-or-id> [--lands N] [--budget USD] [--per-card USD] [--live [--selected ID]]");
  function amount(raw?: string) {
    if (raw === undefined) return undefined;
    if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) throw new Error("Expected nonnegative USD amount, e.g. 25.50");
    return Number(raw);
  }
  if (values.lands !== undefined && !/^\d+$/.test(values.lands)) throw new Error("Expected an integer land count");
  return { identifier: positionals[0], options: {
    lands: values.lands === undefined ? undefined : Number(values.lands), budget: amount(values.budget),
    perCard: amount(values["per-card"]), live: values.live, selected: values.selected,
  } };
}

function front(typeLine?: string) { return typeLine?.split("//")[0].trim() ?? ""; }

function copyLimit(typeLine?: string, oracle = "") {
  if (/\bBasic\b.*\bLand\b/i.test(front(typeLine)) || /a deck can have any number of cards named /i.test(oracle)) return Infinity;
  if (/a deck can have up to seven cards named /i.test(oracle)) return 7;
  if (/a deck can have up to nine cards named /i.test(oracle)) return 9;
  return 1;
}

function structure({ main, total }: Analysis, expectedLands?: number) {
  const commanders = main.filter(c => c.commander);
  const commanderNames = commanders.map(c => c.card?.name ?? c.name);
  const commanderIssues: string[] = [];
  if (commanders.length < 1 || commanders.length > 2 || new Set(commanderNames).size !== commanders.length || commanders.some(c => c.quantity !== 1)) {
    commanderIssues.push("Expected one or two distinct, single-copy main Commander tags");
  }
  const colors = new Set<string>();
  for (const { name, card } of commanders) {
    const type = front(card?.typeLine);
    // Grist's characteristic-defining ability makes it a creature outside the battlefield.
    const candidate = card?.name === "Grist, the Hunger Tide" || /\bLegendary\b/.test(type) && (/\b(Creature|Vehicle|Spacecraft)\b/.test(type) ||
      (commanders.length === 2 && /\bBackground\b/.test(type)));
    if (!candidate && !/can be your commander/i.test(card?.oracleText ?? "")) commanderIssues.push(`Check commander eligibility: ${name}`);
    if (/is your commander, choose a color/i.test(card?.oracleText ?? "")) commanderIssues.push(`Chosen color needs manual review: ${name}`);
    for (const color of card?.colorIdentity ?? []) colors.add(color);
  }
  const missingIdentity = main.filter(c => !c.card?.colorIdentity).map(c => c.name);
  const missingType = main.filter(c => !front(c.card?.typeLine)).map(c => c.name);
  const offColor = main.filter(c => c.card?.colorIdentity?.some(color => !colors.has(color))).map(c => c.name);
  const lands = copies(main.filter(c => /\bLand\b/i.test(front(c.card?.typeLine))));
  const groups = new Map<string, { quantity: number; limit: number }>();
  for (const { name, card, quantity } of main) {
    const key = card?.name ?? name;
    const previous = groups.get(key)?.quantity ?? 0;
    groups.set(key, { quantity: previous + quantity, limit: copyLimit(card?.typeLine, card?.oracleText) });
  }
  const excess = [...groups].filter(([, c]) => c.quantity > c.limit).map(([name, c]) => ({ name, ...c }));
  const identity = [...colors].sort();
  const checks = [
    { check: "card_count", pass: total === 100, detail: total === 100 ? "100 cards" : `${total} cards (expected 100, ${Math.abs(total - 100)} ${total > 100 ? "over" : "short"})` },
    { check: "commander", pass: !commanderIssues.length, detail: commanderIssues.join("; ") || commanderNames.join(" + ") },
    { check: "color_identity", pass: !commanderIssues.length && !missingIdentity.length && !offColor.length,
      detail: [commanderIssues.length ? "Commander unresolved" : `Commander identity: ${identity.join("") || "colorless"}`,
        offColor.length && `Outside identity: ${offColor.join(", ")}`, missingIdentity.length && `Unknown identity: ${missingIdentity.join(", ")}`].filter(Boolean).join("; "),
      off_color: offColor, unknown: missingIdentity },
    { check: "land_count", pass: !missingType.length && (expectedLands === undefined || lands === expectedLands),
      detail: `${lands} front-face lands` + (expectedLands === undefined ? "" : ` (expected ${expectedLands})`) +
        (missingType.length ? `; unknown type: ${missingType.join(", ")}` : ""), unknown: missingType },
    { check: "singleton", pass: !excess.length, detail: excess.length ? excess.map(c => `${c.name}: ${c.quantity} (max ${c.limit})`).join("; ") : "No excess copies detected", excess },
  ];
  return { checks, total_cards: total, lands, commanders: commanderNames, color_identity: identity };
}

async function validate(deck: Analysis, live: boolean) {
  const names = [...new Set(deck.main.map(c => c.name))];
  if (!names.length) return { check: "batch_validation", pass: false, detail: "No main names to validate",
    source: "Not run", not_found: [], illegal: [], unknown_legality: [] };
  const batch = await collection(names, { live });
  if (live) {
    // The online batch may include newer cards not present in the project cache.
    const found = new Map(batch.found.map(c => [c.requested_name, c]));
    for (const entry of deck.main) {
      const c = found.get(entry.name);
      if (c) entry.card = { ...entry.card, name: c.name, typeLine: c.type_line, colorIdentity: c.color_identity,
        manaCost: c.mana_cost, cmc: c.cmc, oracleText: c.oracle_text };
    }
  }
  const detail = [`${batch.found.length}/${names.length} main names found (${batch.source})`];
  if (batch.not_found.length) detail.push(`Not found: ${batch.not_found.join(", ")}`);
  if (batch.illegal.length) detail.push(`Not Commander-legal: ${batch.illegal.join(", ")}`);
  if (batch.unknown_legality.length) detail.push(`${batch.unknown_legality.length} unknown Commander format status`);
  const pass = batch.found.length === names.length && !batch.not_found.length && !batch.illegal.length && !(live && batch.unknown_legality.length);
  return { check: "batch_validation", pass, detail: detail.join("; "), source: batch.source, not_found: batch.not_found,
    illegal: batch.illegal, unknown_legality: batch.unknown_legality };
}

async function budgetCheck(deck: Analysis, { budget, perCard, selected }: Options) {
  const prices = selected && deck.total ? await selectedPrices(deck, selected) : localPrices(deck);
  const included = prices.cards.filter(c => !c.excluded_from_total);
  const missing = included.filter(c => c.price_usd === "N/A").map(c => ({ name: c.name, quantity: c.quantity }));
  const over = included.filter(c => perCard !== undefined && Number(c.price_usd) > perCard)
    .map(c => ({ name: c.name, price_usd: c.price_usd }));
  const required = budget !== undefined || perCard !== undefined;
  const warnings: string[] = [];
  if (budget !== undefined && prices.total_usd > budget) warnings.push(`exceeds $${budget} budget`);
  if (over.length) warnings.push(`over $${perCard} per card: ${over.map(c => `${c.name} ($${c.price_usd})`).join(", ")}`);
  if (prices.cards_without_price) warnings.push(`${prices.cards_without_price} ${prices.cards_without_price === 1 ? "copy" : "copies"} without a price; subtotal incomplete`);
  if (prices.price_excluded_count) warnings.push(`${prices.price_excluded_count} excluded from pricing by category; subtotal incomplete`);
  const label = prices.total_is_partial ? "Priced subtotal" : "Total";
  return { check: "budget", advisory: !required, pass: required ? !warnings.length : prices.total_is_partial ? null : true,
    detail: [`${label} $${prices.total_usd.toFixed(2)} — ${prices.price_source}; basic lands excluded`, ...warnings].join("; "),
    budget_usd: budget ?? null, per_card_usd: perCard ?? null, price_source: prices.price_source, printing_policy: prices.printing_policy,
    total_usd: prices.total_is_partial ? null : prices.total_usd, priced_subtotal_usd: prices.total_usd, total_is_partial: prices.total_is_partial,
    ...priceBreakdown(prices.cards), excluded_basic_lands: prices.excluded_basic_lands, cards_with_price: prices.cards_with_price,
    price_excluded_count: prices.price_excluded_count, price_excluded: prices.price_excluded,
    cards_without_price: prices.cards_without_price, missing, over_per_card: over };
}

export async function verifyDeck(identifier: string, options: Options = {}) {
  requireOptions(options);
  const deck = analysisInput(identifier);
  if (options.selected && deck.deckId && options.selected !== deck.deckId) {
    throw new Error("Selected ID differs from this deck's local binding");
  }
  const validation = await validate(deck, options.live ?? false);
  const { checks: structural, ...summary } = structure(deck, options.lands);
  const scorecard = categorize(deck).scorecard.map(({ cards, ...entry }) => entry);
  const concerns = scorecard.filter(s => s.status === "very low" || s.status === "low");
  const score = { check: "scorecard", advisory: true, pass: !concerns.length,
    detail: concerns.length ? `${concerns.length} concern(s): ` + concerns.map(c => `${c.category} ${c.count}/${c.target} [${c.status}]`).join(", ") : "All categories at threshold", scorecard };
  const budget = await budgetCheck(deck, options);
  const checks = [...structural, validation, score, budget];
  const pass = structural.every(c => c.pass) && validation.pass && (budget.advisory || budget.pass);
  return { deck: identifier, deck_id: deck.deckId, ...summary, excluded_count: copies(deck.excluded),
    verdict: pass ? "PASS" : "FAIL", checks, bracket: classify(deck),
    scope: `Main only, including commanders. ${options.live && deck.total ? "Public Scryfall batch requested." : "Offline snapshot/project data; no live legality or price check."} Advisory results do not gate PASS. Not a legality ruling; review commander pairing, special rules, current bans and bracket manually.` };
}

if (import.meta.main ?? isCli(import.meta.url)) {
  try {
    const { identifier, options } = parseOptions();
    const result = await verifyDeck(identifier, options);
    console.log(JSON.stringify(result, null, 2));
    if (result.verdict !== "PASS") process.exitCode = 1;
  } catch (err) { reportError(err); }
}
