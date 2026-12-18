/** Offline by default. Explicit live operations use anonymous public card reads. */
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";
import { loadCardDb, lookupCard, publicCard, saveCardDb, type CardEntry } from "./cards.ts";
import { parseCardLines, priceDeck, priceNames, priceSnapshot } from "./lib/card-prices.ts";

const API = "https://api.scryfall.com";
const BATCH_SIZE = 75;
let nextRequest = 0;

async function request(url: string, identifiers?: { name: string }[]) {
  const start = Math.max(Date.now(), nextRequest);
  nextRequest = start + 100;
  if (start > Date.now()) await delay(start - Date.now());
  const response = await fetch(url, {
    redirect: "error", signal: AbortSignal.timeout(180_000),
    headers: { "User-Agent": "Loam/1.3.0", Accept: "application/json",
      ...(identifiers && { "Content-Type": "application/json" }) },
    ...(identifiers && { method: "POST", body: JSON.stringify({ identifiers }) }),
  });
  if (!response.ok) throw new Error(`Scryfall ${response.status}: ${response.statusText}`);
  return response;
}

async function getJson(url: string, identifiers?: { name: string }[]) {
  return (await request(url, identifiers)).json();
}

interface ScryfallCard {
  name: string;
  id?: string;
  game_changer?: boolean;
  mana_cost?: string;
  cmc: number;
  type_line: string;
  oracle_text?: string;
  color_identity: string[];
  keywords?: string[];
  power?: string;
  toughness?: string;
  loyalty?: string;
  prices?: { usd?: string | null; usd_foil?: string | null };
  legalities: { commander: string };
  edhrec_rank?: number;
  scryfall_uri?: string;
  card_faces?: Array<{ name: string; mana_cost?: string; oracle_text?: string }>;
}

export interface FormattedCard {
  name: string;
  requested_name: string;
  mana_cost: string;
  cmc: number;
  type_line: string;
  oracle_text: string;
  color_identity: string[];
  keywords: string[];
  power?: string;
  toughness?: string;
  loyalty?: string;
  price_usd: string;
  price_usd_foil: string;
  commander_legal: boolean | null;
  edhrec_rank?: number;
  scryfall_uri?: string;
  scryfall_uid?: string;
}

function format(card: CardEntry, requested = card.name): FormattedCard {
  if (!card.typeLine || card.cmc === undefined || !card.colorIdentity) throw new Error("Incomplete card data");
  return {
    name: card.name, requested_name: requested, mana_cost: card.manaCost ?? "", cmc: card.cmc,
    type_line: card.typeLine, oracle_text: card.oracleText ?? "", color_identity: card.colorIdentity,
    keywords: card.keywords ?? [], power: card.power, toughness: card.toughness,
    price_usd: card.priceUsd ?? "N/A", price_usd_foil: "N/A", commander_legal: card.commanderLegal ?? null,
    scryfall_uid: card.scryfallUid,
  };
}

function fromScryfall(card: ScryfallCard, previous?: CardEntry): CardEntry {
  if (!["legal", "not_legal", "banned", "restricted"].includes(card.legalities?.commander)) {
    throw new Error("Missing or invalid Scryfall Commander legality");
  }
  if (!card.type_line || !Array.isArray(card.color_identity) || !Number.isFinite(card.cmc)) {
    throw new Error("Incomplete Scryfall card data");
  }
  return publicCard({
    name: card.name, archidektId: previous?.archidektId,
    // Never pair an Archidekt printing with the UID of a different Scryfall printing.
    scryfallUid: previous?.archidektId ? previous.scryfallUid : card.id,
    manaCost: card.mana_cost ?? card.card_faces?.[0]?.mana_cost ?? "", cmc: card.cmc,
    typeLine: card.type_line, oracleText: card.oracle_text ??
      card.card_faces?.map(f => `${f.name}: ${f.oracle_text ?? ""}`).join("\n\n") ?? "",
    colorIdentity: card.color_identity, keywords: card.keywords ?? [], power: card.power,
    toughness: card.toughness, priceUsd: card.prices?.usd ?? undefined,
    commanderLegal: card.legalities.commander === "legal", gameChanger: card.game_changer,
  });
}

function formatLive(card: ScryfallCard, requested = card.name): FormattedCard {
  return { ...format(fromScryfall(card), requested), loyalty: card.loyalty,
    price_usd_foil: card.prices?.usd_foil ?? "N/A", edhrec_rank: card.edhrec_rank, scryfall_uri: card.scryfall_uri };
}

function front(name: string) { return name.split(" // ")[0].toLowerCase(); }

/** Match responses by exact name or front face, never by response order or fuzzy spelling. */
async function liveBatch(names: string[]) {
  const cards = new Map<string, ScryfallCard>();
  const requests = new Map(names.map(name => [front(name), name.split(" // ")[0]]));
  const unique = [...requests.values()];
  for (let i = 0; i < unique.length; i += BATCH_SIZE) {
    const batch = unique.slice(i, i + BATCH_SIZE);
    const pending = new Set(batch.map(front));
    const result = await getJson(`${API}/cards/collection`, batch.map(name => ({ name }))) as {
      data: ScryfallCard[]; not_found: { name: string }[];
    };
    if (!Array.isArray(result.data) || !Array.isArray(result.not_found)) throw new Error("Invalid Scryfall collection response");
    for (const card of result.data) {
      const key = front(card.name);
      if (!pending.delete(key)) throw new Error("Unexpected Scryfall card in collection");
      cards.set(key, card);
    }
    for (const missing of result.not_found) {
      if (!pending.delete(front(missing.name))) throw new Error("Unexpected Scryfall missing identifier");
    }
    if (pending.size) throw new Error("Incomplete Scryfall collection response");
  }
  const found: { card: ScryfallCard; requested: string }[] = [];
  const not_found: string[] = [];
  for (const requested of names) {
    const card = cards.get(front(requested));
    if (!card || (requested.includes(" // ") && requested.toLowerCase() !== card.name.toLowerCase())) not_found.push(requested);
    else found.push({ card, requested });
  }
  return { found, not_found };
}

function checkedNames(names: string[]) {
  if (!names.length || names.some(n => typeof n !== "string" || !n.trim() || /[\r\n\0]/.test(n))) {
    throw new Error("Expected one or more nonempty card names");
  }
  return names.map(n => n.trim());
}

export async function collection(names: string[], options: { live?: boolean } = {}) {
  const requested = checkedNames(names);
  const found: FormattedCard[] = [];
  const not_found: string[] = [];
  if (options.live === true) {
    const matches = await liveBatch(requested);
    for (const match of matches.found) found.push(formatLive(match.card, match.requested));
    not_found.push(...matches.not_found);
  } else {
    const db = loadCardDb();
    for (const name of requested) {
      const card = lookupCard(name, db);
      if (!card?.typeLine || !card.colorIdentity || card.cmc === undefined) not_found.push(name);
      else found.push(format(card, name));
    }
  }
  return { found, not_found, source: options.live === true ? "Scryfall live" : "Local snapshot (may be stale)",
    illegal: found.filter(c => c.commander_legal === false).map(c => c.requested_name),
    unknown_legality: found.filter(c => c.commander_legal === null).map(c => c.requested_name) };
}

/** Update explicitly named cards only. A failed request never partially replaces the cache. */
export async function enrich(names: string[]) {
  const requested = checkedNames(names);
  const db = loadCardDb();
  const { found, not_found } = await liveBatch(requested);
  const updates = new Map<string, CardEntry>();
  for (const { card } of found) updates.set(card.name, fromScryfall(card, db.get(card.name)));
  for (const [name, row] of updates) db.set(name, row);
  if (updates.size) saveCardDb(db);
  return { success: !not_found.length, enriched: updates.size, totalCards: db.size, not_found,
    illegal: [...updates.values()].filter(c => !c.commanderLegal).map(c => c.name) };
}

// Bound both the wire stream and any remaining gzip layer. Fetch may already have decoded it.
async function readBounded(response: Response, limit: number) {
  if (response.status !== 200 || !response.body) throw new Error("Incomplete Scryfall response");
  let length = 0;
  const parts: Buffer[] = [];
  for await (const chunk of response.body) {
    length += chunk.byteLength;
    if (length > limit) throw new Error("Scryfall response exceeds the download limit");
    parts.push(Buffer.from(chunk));
  }
  const bytes = Buffer.concat(parts);
  const data = bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes, { maxOutputLength: limit }) : bytes;
  return new TextDecoder("utf-8", { fatal: true }).decode(data);
}

function* parseBulk(text: string, lines: boolean): Generator<ScryfallCard> {
  if (!lines) {
    const cards = JSON.parse(text);
    if (!Array.isArray(cards)) throw new Error("Expected a Scryfall card array");
    yield* cards;
  } else {
    for (const line of text.split("\n")) if (line.trim()) yield JSON.parse(line);
  }
}

/** Only called by the explicitly authorized bulk --live operation. */
export async function bulk() {
  const previous = loadCardDb();
  const meta = JSON.parse(await readBounded(await request(API + "/bulk-data"), 1024 * 1024));
  if (!Array.isArray(meta?.data) || meta.has_more === true) throw new Error("Invalid Scryfall bulk metadata");
  const entries = meta.data.filter((row: { type: string }) => row?.type === "oracle_cards");
  if (entries.length !== 1) throw new Error("Expected one Scryfall Oracle Cards download");
  const file = entries[0].download_uri ?? entries[0].jsonl_download_uri;
  if (typeof file !== "string" || !/^https:\/\/data\.scryfall\.io\/oracle-cards\/[a-zA-Z0-9._-]+\.jsonl?(?:\.gz)?$/.test(file)) {
    throw new Error("Invalid Scryfall bulk download URL");
  }
  const text = await readBounded(await request(file), 256 * 1024 * 1024);
  const db = new Map<string, CardEntry>();
  let bulkTotal = 0, added = 0, updated = 0, commanderLegal = 0;
  for (const card of parseBulk(text, /\.jsonl(?:\.gz)?$/.test(file) || !entries[0].download_uri)) {
    bulkTotal++;
    if (typeof card?.name !== "string" || !card.name.trim() ||
        !["legal", "banned", "not_legal", "restricted"].includes(card.legalities?.commander)) {
      throw new Error("Invalid Scryfall bulk record");
    }
    const status = card.legalities.commander;
    if (status !== "legal" && status !== "banned") continue;
    const old = previous.get(card.name);
    const row = fromScryfall(card, old);
    if (db.has(row.name)) throw new Error("Duplicate Scryfall card");
    db.set(row.name, row);
    if (status === "legal") commanderLegal++;
    if (old) updated++; else added++;
  }
  if (!commanderLegal) throw new Error("Scryfall returned no Commander-legal cards");
  if (db.size < previous.size * 0.9) throw new Error("Unexpectedly small refresh. Previous cache preserved.");
  saveCardDb(db);
  return { success: true, bulkTotal, commanderLegal, added, updated, totalCards: db.size };
}


async function main([command, ...argv]: string[]) {
  const live = argv.includes("--live");
  const args = argv.filter(arg => arg !== "--live");
  const usage = "Usage: scryfall.ts collection [--live] | price [--live [--deck ID]] | card|commander NAME [--live] | search --live QUERY";
  if (argv.length - args.length > 1) throw new Error(usage);
  if (command === "price" && live && args.length === 2 && args[0] === "--deck") return priceDeck(args[1]);
  if ((command === "price" || command === "collection") && !args.length) {
    const input = readFileSync(0, "utf8");
    if (command === "price") return live ? priceNames(input) : priceSnapshot(input);
    const result = await collection(parseCardLines(input).map(e => e.name), { live });
    if (result.not_found.length || result.illegal.length) process.exitCode = 1;
    return result;
  }
  const query = args.join(" ").trim();
  if (!query || args.some(arg => arg.startsWith("--"))) throw new Error(usage);
  if (command === "search" && live) {
    const result = await getJson(`${API}/cards/search?q=${encodeURIComponent(query)}&order=edhrec`) as { data: ScryfallCard[] };
    return result.data.slice(0, 10).map(card => formatLive(card));
  }
  if (command === "card" || command === "commander") {
    const card = live
      ? formatLive(await getJson(`${API}/cards/named?exact=${encodeURIComponent(query)}`) as ScryfallCard, query)
      : (await collection([query])).found[0];
    if (!card) throw new Error("Card not found in local catalog");
    return command === "card" ? card : { ...card, is_commander_legal: card.commander_legal,
      color_identity_display: card.color_identity.join("") };
  }
  throw new Error(usage);
}

if (import.meta.main ?? (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)) {
  try { console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2)); }
  catch (err) { console.error(JSON.stringify({ error: (err as Error).message })); process.exitCode = 1; }
}
