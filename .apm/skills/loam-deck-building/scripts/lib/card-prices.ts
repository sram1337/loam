import { loadCardDb, lookupCard, type CardEntry } from "../cards.ts";
import type { Category } from "./archidekt-zones.ts";

const BASE = "https://archidekt.com/api";
const SOURCE = "TCGplayer via Archidekt";
let lastRequest = 0;

interface OracleCard {
  name: string;
  cmc: number;
  types: string[];
  superTypes: string[];
  faces?: Array<{ types?: string[] }>;
}

export interface PricedPrinting {
  id: number;
  uid?: string | null;
  tcgProductId?: number | null;
  collectorNumber?: string;
  edition?: { editioncode: string };
  options?: string[];
  oracleCard: OracleCard;
  prices?: { tcg?: number | string | null; tcgfoil?: number | string | null };
}

export interface PriceInput { name: string; quantity: number }
interface DeckEntry {
  quantity: number;
  modifier?: string;
  categories: string[];
  card: PricedPrinting;
}
interface PriceDeck {
  cards: DeckEntry[];
  categories?: Category[];
}

type LoadJson = (url: string, cache?: boolean) => Promise<any>;

async function loadJson(url: string): Promise<any> {
  // Read-only: no per-query caches or deck history on disk.
  const wait = 100 - (Date.now() - lastRequest);
  if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
  lastRequest = Date.now();
  const response = await fetch(url, {
    redirect: "error",
    headers: { "User-Agent": "Loam/1.3.3", Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Archidekt ${response.status}: ${response.statusText}`);
  return response.json();
}

function nameKey(name: string): string {
  return name.split(/\s*\/\/\s*/)[0].trim().toLowerCase();
}

export function parseCardLines(input: string): PriceInput[] {
  const lines = input.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (!lines.length) throw new Error("No card names provided on stdin");
  return lines.map(line => {
    if (/^[+-]?\d+(?:\.\d+)?(?:\s|$)/.test(line) && !/^\d+\s+.+$/.test(line)) throw new Error(`Invalid quantity: ${line}`);
    const match = line.match(/^(\d+)\s+(.+)$/);
    const name = match ? match[2] : line;
    const quantity = match ? Number(match[1]) : 1;
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error(`Invalid quantity: ${line}`);
    }
    return { name, quantity };
  });
}

export function parsePriceInput(input: string): PriceInput[] {
  const entries = new Map<string, PriceInput>();
  for (const { name, quantity } of parseCardLines(input)) {
    const key = nameKey(name);
    const previous = entries.get(key);
    const total = quantity + (previous?.quantity ?? 0);
    if (!Number.isSafeInteger(total)) throw new Error(`Invalid quantity for ${name}`);
    if (!key || (previous?.name.includes("//") && name.includes("//") && previous.name.toLowerCase() !== name.toLowerCase())) {
      throw new Error("Conflicting or invalid split card name");
    }
    entries.set(key, { name: name.includes("//") ? name : previous?.name ?? name, quantity: total });
  }
  return [...entries.values()];
}

function quote(printing: PricedPrinting, finish: string): number | null {
  const normalized = finish.trim().toLowerCase();
  if (printing.options && !printing.options.some(option => option.toLowerCase() === normalized)) return null;
  const value = normalized === "normal" ? printing.prices?.tcg
    : normalized === "foil" ? printing.prices?.tcgfoil : null;
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d+(?:\.\d+)?$/.test(value))) return null;
  const price = Number(value);
  // Archidekt uses zero for unavailable quotes, not free cards.
  const cents = Math.round(price * 100);
  return Number.isSafeInteger(cents) && cents > 0 ? cents / 100 : null;
}

export function priceRow(input: PriceInput, printing: PricedPrinting | null, finish = "Normal") {
  if (!Number.isSafeInteger(input.quantity) || input.quantity < 1) {
    throw new Error(`Invalid quantity for ${input.name}`);
  }
  const oracle = printing?.oracleCard;
  const types = oracle?.faces?.[0]?.types ?? oracle?.types ?? [];
  const isLand = types.some(t => t.toLowerCase() === "land");
  const basic = isLand && (oracle?.superTypes ?? []).some(t => t.toLowerCase() === "basic");
  const usd = basic || !printing ? null : quote(printing, finish);
  return {
    ...lineItem(oracle?.name ?? input.name, input.quantity, oracle?.cmc ?? null, isLand, basic, usd),
    printing: printing ? {
      archidekt_id: printing.id,
      ...(printing.uid ? { scryfall_uid: printing.uid } : {}),
      tcgplayer_product_id: printing.tcgProductId ?? null,
      set: printing.edition?.editioncode ?? null,
      collector_number: printing.collectorNumber ?? null,
      finish,
    } : null,
  };
}

function lineItem(name: string, quantity: number, cmc: number | null, isLand: boolean, basic: boolean, usd: number | null) {
  const cents = usd === null ? null : Math.round(usd * 100) * quantity;
  if (cents !== null && !Number.isSafeInteger(cents)) throw new Error("Price subtotal exceeds safe precision");
  return { name, quantity, cmc, is_land: isLand, excluded_from_total: basic,
    price_usd: usd === null ? "N/A" : usd.toFixed(2), subtotal_usd: basic ? 0 : cents === null ? null : cents / 100 };
}

export type PriceRow = ReturnType<typeof priceRow> & { price_excluded?: true };

/** Preserve printing identity and curve data for main-list comparison, never count the quote. */
export function excludePrice(line: PriceRow): PriceRow {
  return { ...line, excluded_from_total: true, price_excluded: true, price_usd: "N/A", subtotal_usd: null };
}

/** Selected responses can omit type data. Use the catalog for classification, never for the quote. */
export function applyCardType(line: PriceRow, card?: CardEntry) {
  if (!card?.typeLine) return;
  const type = card.typeLine.split("//")[0];
  line.cmc = card.cmc ?? line.cmc;
  line.is_land = /\bLand\b/.test(type);
  if (line.is_land && /\bBasic\b/.test(type)) {
    line.excluded_from_total = true;
    line.price_usd = "N/A";
    line.subtotal_usd = 0;
  } else if (line.excluded_from_total) throw new Error(`Conflicting basic land data for ${line.name}`);
}

/** Snapshot estimates are not quotes for a particular printing or finish. */
export function priceSnapshot(input: string) {
  const db = loadCardDb();
  const missing: string[] = [];
  const cards = parsePriceInput(input).map(({ name, quantity }) => {
    const card = lookupCard(name, db);
    if (!card?.typeLine) missing.push(name);
    const front = card?.typeLine?.split(" // ")[0] ?? "";
    const land = /\bLand\b/.test(front);
    const basic = land && /\bBasic\b/.test(front);
    const usd = Number(card?.priceUsd);
    return { ...lineItem(card?.name ?? name, quantity, card?.cmc ?? null, land, basic,
      card?.typeLine && !basic && usd > 0 ? usd : null), printing: null };
  });
  return summarize(cards, "Name-only estimates; not selected printings", missing, "Local Scryfall USD snapshot (may be stale)");
}

export function summarize(cards: PriceRow[], policy: string, notFound: string[] = [], source = SOURCE) {
  let totalCents = 0;
  let withPrice = 0;
  let withoutPrice = 0;
  let basics = 0;
  let excluded = 0;
  const priceExcluded: PriceInput[] = [];
  let totalCmc = 0;
  let nonLandCount = 0;
  const curve: Record<string, number> = {};
  for (const card of cards) {
    if (card.price_excluded) {
      excluded += card.quantity;
      priceExcluded.push({ name: card.name, quantity: card.quantity });
    } else if (card.excluded_from_total) basics += card.quantity;
    else if (card.subtotal_usd === null) withoutPrice += card.quantity;
    else {
      totalCents += Math.round(card.subtotal_usd * 100);
      withPrice += card.quantity;
    }
    if (!card.is_land && card.cmc !== null) {
      totalCmc += card.cmc * card.quantity;
      nonLandCount += card.quantity;
      const bucket = card.cmc >= 6 ? "6+" : String(Math.floor(card.cmc));
      curve[bucket] = (curve[bucket] ?? 0) + card.quantity;
    }
  }
  if (!Number.isSafeInteger(totalCents) || !Number.isSafeInteger(withPrice + withoutPrice + basics + excluded)) {
    throw new Error("Price or count exceeds safe precision");
  }
  cards.sort((a, b) => (Number(b.price_usd) || 0) - (Number(a.price_usd) || 0) || a.name.localeCompare(b.name));
  return {
    price_source: source,
    printing_policy: policy,
    basics_excluded: true,
    excluded_basic_lands: basics,
    total_cards: cards.reduce((n, c) => n + c.quantity, 0),
    cards,
    total_usd: totalCents / 100,
    total_is_partial: withoutPrice > 0 || excluded > 0,
    price_excluded_count: excluded,
    price_excluded: priceExcluded,
    cards_with_price: withPrice,
    cards_without_price: withoutPrice,
    not_found: notFound,
    average_cmc: nonLandCount ? Math.round(totalCmc / nonLandCount * 100) / 100 : 0,
    curve,
  };
}

/** Published decks retain their actual printing, finish and quantities. No deck cache. */
export async function priceDeck(deckId: string, load: LoadJson = loadJson) {
  if (!/^\d+$/.test(deckId)) throw new Error("--deck requires a numeric Archidekt deck ID");
  const { partitionArchidektCards } = await import("./archidekt-zones.ts");
  const deck = await load(`${BASE}/decks/${deckId}/`) as PriceDeck;
  const { main, excluded, priceExcluded } = partitionArchidektCards(deck.cards, deck.categories);
  const omitPrice = new Set(priceExcluded);
  let db: Map<string, CardEntry> | undefined;
  const lines = main.map(c => {
    const oracle = c.card.oracleCard;
    const line = priceRow({ name: oracle.name, quantity: c.quantity }, c.card, c.modifier ?? "Normal");
    if (!oracle.types || !oracle.superTypes) applyCardType(line, lookupCard(oracle.name, db ??= loadCardDb()));
    return omitPrice.has(c) ? excludePrice(line) : line;
  });
  return {
    deck_id: deckId,
    excluded_count: excluded.reduce((sum, row) => sum + row.quantity, 0),
    ...summarize(lines, "Selected deck printings and finishes"),
  };
}

/** Unspecified printings use the lowest quoted normal-printing TCGplayer price. */
export async function priceNames(input: string, load: LoadJson = loadJson) {
  const cards: PriceRow[] = [];
  const notFound: string[] = [];
  for (const entry of parsePriceInput(input)) {
    let url: string | null = `${BASE}/cards/v2/?name=${encodeURIComponent(entry.name.split(/\s*\/\/\s*/)[0])}`;
    let first: PricedPrinting | null = null;
    let selected: PricedPrinting | null = null;
    let lowest = Infinity;
    const visited = new Set<string>();
    while (url) {
      const pageUrl = new URL(url);
      // Archidekt's proxy sometimes emits same-host HTTP next links. Fetch HTTPS only.
      if (pageUrl.protocol === "http:" && pageUrl.hostname === "archidekt.com" && !pageUrl.port) {
        pageUrl.protocol = "https:";
      }
      url = pageUrl.href;
      if (pageUrl.origin !== "https://archidekt.com" || pageUrl.username || pageUrl.password ||
          pageUrl.pathname !== "/api/cards/v2/" || visited.has(url)) {
        throw new Error("Invalid Archidekt price pagination");
      }
      visited.add(url);
      const page = await load(url, true) as { results: PricedPrinting[]; next: string | null };
      for (const printing of page.results) {
        if (nameKey(printing.oracleCard.name) !== nameKey(entry.name) ||
            (entry.name.includes("//") && entry.name.toLowerCase() !== printing.oracleCard.name.toLowerCase())) continue;
        first ??= printing;
        if (!printing.options?.includes("Normal")) continue;
        const usd = quote(printing, "Normal");
        if (usd !== null && usd < lowest) { lowest = usd; selected = printing; }
      }
      // Basic lands are excluded: no need to fetch their many remaining printings.
      url = first && priceRow(entry, first).excluded_from_total ? null
        : page.next ? new URL(page.next, url).href : null;
    }
    if (!first) notFound.push(entry.name);
    cards.push(priceRow(entry, selected ?? first));
  }
  return summarize(cards, "Lowest quoted normal-printing TCGplayer price per card", notFound);
}
