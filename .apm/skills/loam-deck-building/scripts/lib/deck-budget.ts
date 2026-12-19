import { applyCardType, excludePrice, priceDeck, priceRow, priceSnapshot, summarize, type PricedPrinting, type PriceRow } from "./card-prices.ts";
import type { Analysis } from "./deck-analysis.ts";

type Main = Analysis["main"][number];
const normalize = (value: unknown) => String(value).trim().toLowerCase();

/** Interpret the same finish and printing hints for saved and fresh quotes. */
function selection({ row, name, card }: Main) {
  const saved = row.printing as PricedPrinting | undefined;
  const printing = saved?.oracleCard ? saved : undefined;
  if (printing && (!Number.isSafeInteger(printing.id) || printing.id <= 0 ||
      [row.cardId, row.archidektId].some(id => id != null && id !== printing.id) ||
      printing.oracleCard.name?.toLowerCase() !== (card?.name ?? name).toLowerCase())) {
    throw new Error(`Saved printing does not match ${name}`);
  }
  function agree(label: string, ...values: unknown[]) {
    const present = values.filter(v => v != null);
    if (present.some(v => (typeof v !== "string" && !(label === "collector number" && Number.isSafeInteger(v))) || !normalize(v))) {
      throw new Error(`Invalid ${label} for ${name}`);
    }
    const hints = new Set(present.map(normalize));
    if (hints.size > 1) throw new Error(`Conflicting printing ${label} for ${name}`);
    return hints.values().next().value;
  }
  if (row.foil !== undefined && typeof row.foil !== "boolean") throw new Error(`Invalid foil flag for ${name}`);
  const finish = agree("finish", row.modifier, row.finish, row.foil === undefined ? undefined : row.foil ? "Foil" : "Normal");
  const set = agree("set", row.set, row.setCode, printing?.edition?.editioncode);
  const collector = agree("collector number", row.collectorNumber, printing?.collectorNumber);
  const uid = agree("Scryfall ID", row.scryfallUid, row.scryfallId, printing?.uid);
  const id = row.cardId ?? row.archidektId ?? printing?.id;
  if (id != null && (!Number.isSafeInteger(id) || Number(id) <= 0 || (row.archidektId != null && row.archidektId !== id))) {
    throw new Error(`Invalid or conflicting printing IDs for ${name}`);
  }
  // An opaque legacy printing number has no guaranteed ID namespace.
  const opaque = (row.printing != null && !printing) || row.printingId != null;
  // Grove --enrich copies catalog IDs with the Oracle fields, without selecting a printing.
  const catalog = card && row.typeLine === card.typeLine && row.cmc === card.cmc &&
    row.archidektId === card.archidektId && row.scryfallUid === card.scryfallUid;
  const pinned = !!(opaque || printing || set || collector || finish || row.cardId || row.scryfallId || (!catalog && (uid || id)));
  return { printing, pinned, opaque, id: pinned ? id : undefined, uid: pinned ? uid : undefined,
    set, collector, finish: finish ?? (pinned ? "normal" : undefined) };
}

type Selection = ReturnType<typeof selection>;
function matches(hint: Selection, actual: PriceRow["printing"]) {
  if (!hint.pinned) return true;
  return !hint.opaque && actual && (hint.id == null || hint.id === actual.archidekt_id) &&
    (!hint.uid || (actual.scryfall_uid && hint.uid === normalize(actual.scryfall_uid))) &&
    (!hint.set || (actual.set && hint.set === normalize(actual.set))) &&
    (!hint.collector || (actual.collector_number != null && hint.collector === normalize(actual.collector_number))) &&
    hint.finish === normalize(actual.finish);
}

function savedLine({ name, quantity, card }: Main, hint: Selection) {
  const line = priceRow({ name, quantity }, hint.printing ?? null, hint.finish);
  applyCardType(line, card);
  if (line.excluded_from_total || !matches(hint, line.printing)) {
    line.price_usd = "N/A";
    line.subtotal_usd = line.excluded_from_total ? 0 : null;
  }
  return line;
}

/** Only unpinned rows qualify for a general estimate. Never substitute one for a missing quote. */
export function localPrices({ main, total }: Pick<Analysis, "main" | "total">) {
  if (!main.length) return summarize([], "No main cards", [], "No price lookup");
  const estimates: string[] = [], missing: string[] = [];
  const lines: PriceRow[] = [];
  const excluded: PriceRow[] = [];
  for (const entry of main) {
    const hint = selection(entry);
    if (entry.priceExcluded) excluded.push(excludePrice(savedLine(entry, hint)));
    else if (!hint.pinned) estimates.push(`${entry.quantity} ${entry.card?.name ?? entry.name}`);
    else {
      lines.push(savedLine(entry, hint));
      if (!entry.card) missing.push(entry.name);
    }
  }
  const snapshot = estimates.length ? priceSnapshot(estimates.join("\n")) : null;
  const pinned = lines.length > 0;
  const selectedSource = lines.some(line => line.printing)
    ? "Saved TCGplayer via Archidekt (may be stale)" : "No saved selected quotes";
  if (snapshot) {
    lines.push(...snapshot.cards);
    missing.push(...snapshot.not_found);
  }
  const source = [pinned && selectedSource, snapshot?.price_source].filter(Boolean).join("; ");
  const policy = [pinned && "Selected printings and finishes require matching quotes",
    snapshot && "Unpinned names use snapshot estimates"].filter(Boolean).join("; ");
  const result = summarize([...lines, ...excluded], policy || "All main prices excluded by category", missing, source || "No price lookup");
  if (result.total_cards !== total) throw new Error("Pricing did not cover the main list");
  return result;
}

export function priceBreakdown(cards: PriceRow[]) {
  let estimate = 0, selected = 0;
  for (const line of cards) {
    if (line.subtotal_usd === null || line.excluded_from_total) continue;
    const cents = Math.round(line.subtotal_usd * 100);
    if (line.printing) selected += cents;
    else estimate += cents;
  }
  return { estimate_subtotal_usd: estimate / 100, selected_subtotal_usd: selected / 100 };
}

/** A fresh selected price must describe this list, not an older version of it. */
export async function selectedPrices(deck: Analysis, selected: string) {
  const requested = deck.main.map(entry => ({ name: entry.card?.name ?? entry.name, quantity: entry.quantity,
    priceExcluded: entry.priceExcluded, hint: selection(entry) }));
  const unresolved = requested.find(r => r.hint.opaque);
  if (unresolved) throw new Error(`Unverified legacy printing for ${unresolved.name}; supply a verified cardId instead`);
  const prices = await priceDeck(selected);
  const available = prices.cards.map(c => ({ ...c }));
  // Consume tightly constrained copies before any unpinned row of the same card.
  const specificity = (h: Selection) => [h.id, h.uid, h.set, h.collector, h.finish].filter(Boolean).length;
  requested.sort((a, b) => specificity(b.hint) - specificity(a.hint));
  for (const { name, quantity, hint, priceExcluded } of requested) {
    let remaining = quantity;
    for (const line of available) {
      if (!!line.price_excluded !== priceExcluded || line.name.toLowerCase() !== name.toLowerCase() || !matches(hint, line.printing)) continue;
      const used = Math.min(remaining, line.quantity);
      line.quantity -= used;
      remaining -= used;
      if (!remaining) break;
    }
    if (remaining) throw new Error(`Public selected prices differ from local main: check quantity, printing, finish or price exclusions for ${name}`);
  }
  if (prices.total_cards !== deck.total) throw new Error("Public selected prices cover a different main list");
  return prices;
}
