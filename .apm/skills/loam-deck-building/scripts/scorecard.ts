/** Local CZ658 advisory scorecard. Category assignments and front-face land counts are distinct. */
import { analysisInput, copies, isCli, reportError, type Analysis } from "./lib/deck-analysis.ts";
import { localPrices, priceBreakdown } from "./lib/deck-budget.ts";
import { legacyReserves } from "./lib/local-deck.ts";

// --- CZ658 targets ---

const CZ658_TARGETS: Record<string, number> = {
  land: 38,
  ramp: 10,
  card_advantage: 12,
  targeted_disruption: 12,
  mass_disruption: 6,
  theme: 22,
};

// --- Archidekt category → CZ658 bucket ---

// Use theme as fallback when a functional tag has no recognized mapping.
const CATEGORY_MAP: Record<string, string> = {
  // === Land ===
  land: "land",
  lands: "land",

  // === Ramp ===
  ramp: "ramp",
  "mana rock": "ramp",
  "mana rocks": "ramp",
  "mana dork": "ramp",
  "mana dorks": "ramp",
  acceleration: "ramp",

  // === Card Advantage ===
  // These categories are reserved for effects that net at least one card.
  // Card-neutral cantrips, tutors, cycling, looting, and rummaging are
  // filtering/selection and intentionally do not map to this bucket.
  draw: "card_advantage", // legacy alias; use "Card Advantage" for new categorization
  "card advantage": "card_advantage",
  "card draw": "card_advantage", // legacy alias
  "play from top": "card_advantage",

  // === Targeted Interaction ===
  "targeted interaction": "targeted_disruption", // preferred project category
  removal: "targeted_disruption", // legacy alias; board wipes reclassified below
  "targeted disruption": "targeted_disruption", // legacy alias
  interaction: "targeted_disruption",
  bounce: "targeted_disruption",
  discard: "targeted_disruption",
  "hand hate": "targeted_disruption",
  counterspell: "targeted_disruption",
  counterspells: "targeted_disruption",
  "spot removal": "targeted_disruption",

  // === Mass Disruption ===
  "mass disruption": "mass_disruption",
  "mass interaction": "mass_disruption",
  "board wipe": "mass_disruption",
  "board wipes": "mass_disruption",
  boardwipe: "mass_disruption",
  boardwipes: "mass_disruption",
  "mass removal": "mass_disruption",
  wrath: "mass_disruption",
  sweeper: "mass_disruption",
  sweepers: "mass_disruption",
};

// Categories mapped to theme
const THEME_CATEGORIES = new Set([
  "threat", "threats", "payoff", "payoffs", "enabler", "enablers",
  "reanimation", "recursion", "graveyard", "win condition", "win con",
]);

// Categories to ignore entirely (meta-tags, not functional)
const IGNORED_CATEGORIES = new Set([
  "crime", "commander",
]);

// Heuristic for a wipe tagged only as targeted interaction.
const MASS_DISRUPTION_KEYWORDS = [
  "destroy all",
  "exile all",
  "return all",
  "each opponent sacrifices",
  "all creatures get -",
  "all nonland permanents",
  "overload",
];

// Targets are minimums — being over is good, being under is the concern.
function statusRating(count: number, target: number): string {
  const ratio = count / target;
  if (ratio < 0.5) return "very low";
  if (ratio < 0.8) return "low";
  if (ratio < 1.0) return "ok";
  if (ratio <= 1.25) return "good";
  return "great";
}

export function categorize({ main }: Analysis) {
  type Entry = { name: string; quantity: number; oracleText: string; manaCost: string; typeLine: string };
  const buckets: Record<string, Entry[]> = Object.fromEntries(
    [...Object.keys(CZ658_TARGETS), "uncategorized"].map(k => [k, []])
  );
  for (const { row, name, card, quantity } of main) {
    const entry = { name, quantity, oracleText: card?.oracleText ?? "", manaCost: card?.manaCost ?? "", typeLine: card?.typeLine ?? "" };
    const tags = row.categories.map(c => c.trim().toLowerCase()).filter(c => !IGNORED_CATEGORIES.has(c));
    const mapped = new Set<string>();
    for (const cat of tags) {
      if (Object.hasOwn(CATEGORY_MAP, cat)) mapped.add(CATEGORY_MAP[cat]);
      else if (THEME_CATEGORIES.has(cat)) mapped.add("theme");
    }
    if (!mapped.size) mapped.add(tags.length ? "theme" : "uncategorized");
    // A targeted tag alone may be a mislabeled wipe. Respect explicit dual tags.
    if (mapped.has("targeted_disruption") && !mapped.has("mass_disruption") &&
        MASS_DISRUPTION_KEYWORDS.some(kw => entry.oracleText.toLowerCase().includes(kw))) {
      mapped.delete("targeted_disruption");
      mapped.add("mass_disruption");
    }
    for (const bucket of mapped) buckets[bucket].push(entry);
  }
  const cards = (entries: Entry[]) => entries.map(({ quantity, name, ...info }) => ({
    name: quantity > 1 ? `${quantity} ${name}` : name, ...info,
  }));
  const scorecard = Object.entries(CZ658_TARGETS).map(([category, target]) => {
    const count = copies(buckets[category]);
    return { category, target, count, status: statusRating(count, target), cards: cards(buckets[category]) };
  });
  return { scorecard, uncategorized: cards(buckets.uncategorized),
    buckets: Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, cards(v)])) };
}

export function scoreDeck(identifier: string) {
  const deck = analysisInput(identifier);
  const pricing = localPrices(deck);
  const extra = legacyReserves(deck.dir, deck.rows);
  const maybeboard = [...deck.maybeboard, ...extra.maybeboard];
  const commanders = deck.main.filter(c => c.commander).map(c => c.name);
  return {
    deck_id: deck.deckId, deck: identifier, commander: commanders[0] ?? null, commanders, total_cards: deck.total,
    maybeboard_count: copies(maybeboard), maybeboard, excluded_count: copies(deck.excluded),
    sideboard_count: copies([...deck.sideboard, ...extra.sideboard]),
    price_source: pricing.price_source, printing_policy: pricing.printing_policy,
    basics_excluded: pricing.basics_excluded, total_is_partial: pricing.total_is_partial,
    ...priceBreakdown(pricing.cards), excluded_basic_lands: pricing.excluded_basic_lands, cards_with_price: pricing.cards_with_price,
    price_excluded_count: pricing.price_excluded_count, price_excluded: pricing.price_excluded,
    cards_without_price: pricing.cards_without_price,
    missing_prices: pricing.cards.filter(c => !c.excluded_from_total && c.price_usd === "N/A")
      .map(c => ({ name: c.name, quantity: c.quantity })),
    total_price_usd: pricing.total_is_partial ? null : pricing.total_usd,
    priced_subtotal_usd: pricing.total_usd, average_cmc: pricing.average_cmc,
    curve: pricing.curve, not_found: pricing.not_found,
    top_5_expensive: pricing.cards.filter(c => !c.excluded_from_total && c.price_usd !== "N/A")
      .slice(0, 5).map(c => ({ name: c.name, price_usd: c.price_usd })),
    ...categorize(deck),
  };
}

if (import.meta.main ?? isCli(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error("Usage: scorecard.ts <local-folder-or-id>");
    console.log(JSON.stringify(scoreDeck(process.argv[2]), null, 2));
  } catch (err) { reportError(err); }
}
