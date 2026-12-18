/** Project-local public metadata. Reading a new project never writes or connects. */
import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

export interface CardEntry {
  name: string;
  archidektId?: number;
  scryfallUid?: string;
  oracleText?: string;
  typeLine?: string;
  manaCost?: string;
  cmc?: number;
  keywords?: string[];
  colorIdentity?: string[];
  power?: string;
  toughness?: string;
  priceUsd?: string;
  commanderLegal?: boolean;
  gameChanger?: boolean;
}

// Do not serialize deck/account fields, raw responses or query history.
export function publicCard(card: CardEntry): CardEntry {
  const { name, archidektId, scryfallUid, oracleText, typeLine, manaCost, cmc, keywords,
    colorIdentity, power, toughness, priceUsd, commanderLegal, gameChanger } = card;
  if (typeof name !== "string" || !name.trim() || name.trim() !== name || /[\r\n\0]/.test(name) ||
      [scryfallUid, oracleText, typeLine, manaCost, power, toughness].some(s => s !== undefined && typeof s !== "string") ||
      (archidektId !== undefined && (!Number.isSafeInteger(archidektId) || archidektId < 1)) ||
      (cmc !== undefined && (!Number.isFinite(cmc) || cmc < 0)) ||
      (keywords !== undefined && (!Array.isArray(keywords) || !keywords.every(k => typeof k === "string"))) ||
      (colorIdentity !== undefined && (!Array.isArray(colorIdentity) || !colorIdentity.every(c => typeof c === "string" && /^[WUBRG]$/.test(c)))) ||
      (priceUsd !== undefined && (typeof priceUsd !== "string" || !/^\d+(?:\.\d{1,2})?$/.test(priceUsd) || !Number.isFinite(Number(priceUsd)))) ||
      (gameChanger !== undefined && typeof gameChanger !== "boolean") ||
      (commanderLegal !== undefined && typeof commanderLegal !== "boolean")) {
    throw new Error("Invalid public card metadata");
  }
  return { name, archidektId, scryfallUid, oracleText, typeLine, manaCost, cmc, keywords,
    colorIdentity, power, toughness, priceUsd, commanderLegal, gameChanger };
}

function cacheFile(write = false) {
  const dir = join(process.cwd(), ".loam");
  if (write) {
    const rel = relative(realpathSync(join(import.meta.dirname, "..")), realpathSync(process.cwd()));
    if (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`)) throw new Error("Run from a consumer project outside the installed skill");
  }
  const parent = lstatSync(dir, { throwIfNoEntry: false });
  if (parent && !parent.isDirectory()) throw new Error(".loam must be a real directory");
  if (!parent && write) mkdirSync(dir, { mode: 0o700 });
  const file = join(dir, "cards.json");
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (stat && (!stat.isFile() || stat.nlink !== 1)) throw new Error("Expected a regular, unlinked .loam/cards.json");
  return stat || write ? file : null;
}

const offer = "Download Scryfall’s large Oracle Cards file and save a local Commander cache in this project’s .loam/cards.json? Only after approval, run cards.ts bulk --live. Otherwise stay offline and use supplied card text.";

export function loadCardDb(): Map<string, CardEntry> {
  const db = new Map<string, CardEntry>();
  const file = cacheFile();
  if (file) {
    const rows = JSON.parse(readFileSync(file, "utf8"));
    if (!Array.isArray(rows)) throw new Error("Invalid .loam/cards.json");
    for (const row of rows) {
      const card = publicCard(row);
      if (db.has(card.name)) throw new Error("Duplicate card in .loam/cards.json");
      db.set(card.name, card);
    }
  }
  return db;
}

export function saveCardDb(db: Map<string, CardEntry>): void {
  const rows = Array.from(db, ([name, card]) => {
    const row = publicCard(card);
    if (row.name !== name) throw new Error("Card database key/name mismatch");
    return row;
  });
  const contents = JSON.stringify(rows) + "\n";
  const file = cacheFile(true)!;
  const temp = file + "." + randomUUID() + ".tmp";
  try {
    writeFileSync(temp, contents, { flag: "wx", mode: 0o600, flush: true });
    cacheFile(true);
    renameSync(temp, file);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "EEXIST") {
      try { unlinkSync(temp); } catch { /* No temporary file or cleanup refused. */ }
    }
    throw err;
  }
}

export function lookupCard(name: string, db = loadCardDb()): CardEntry | undefined {
  const exact = db.get(name.trim());
  if (exact) return exact;
  const key = name.trim().toLowerCase();
  let front: CardEntry | undefined;
  let multiple = false;
  for (const card of db.values()) {
    const lower = card.name.toLowerCase();
    if (lower === key) return card;
    if (lower.startsWith(`${key} // `)) {
      multiple ||= !!front;
      front = card;
    }
  }
  return multiple ? undefined : front;
}

function parseCmcFilter(s: string) {
  const m = s.match(/^([<>]=?|=)(\d+)$/);
  if (!m) throw new Error("Expected --cmc comparison such as <=3");
  const n = Number(m[2]);
  switch (m[1]) {
    case "=": return (c: number) => c === n;
    case "<": return (c: number) => c < n;
    case ">": return (c: number) => c > n;
    case "<=": return (c: number) => c <= n;
    default: return (c: number) => c >= n;
  }
}

function search(args: string[]) {
  const filters = new Map<string, string>();
  const usage = 'Usage: cards.ts search [--type Type] [--keyword Keyword] [--color WUB] [--cmc <=3] [--power 4] [--toughness 4] ["text"]';
  for (let i = 0; i < args.length; i++) {
    const flag = args[i].startsWith("--") ? args[i++] : "text";
    if (!["text", "--type", "--color", "--keyword", "--cmc", "--power", "--toughness"].includes(flag) ||
        filters.has(flag) || !args[i] || args[i].startsWith("--")) throw new Error(usage);
    filters.set(flag, args[i]);
  }
  if (!filters.size) throw new Error(usage);
  const text = filters.has("text") ? new RegExp(filters.get("text")!, "i") : null;
  const type = filters.has("--type") ? new RegExp(filters.get("--type")!, "i") : null;
  const keyword = filters.get("--keyword")?.toLowerCase();
  const colors = filters.get("--color")?.toUpperCase();
  if (colors && !/^(?:[WUBRG]+|C)$/.test(colors)) throw new Error(usage);
  const cmc = filters.has("--cmc") ? parseCmcFilter(filters.get("--cmc")!) : null;
  const cards = [];
  const db = loadCardDb();
  if (!db.size) throw new Error(offer);
  for (const card of db.values()) {
    if (!card.oracleText && !card.typeLine) continue;
    if (text && !text.test(card.oracleText ?? "") && !text.test(card.name)) continue;
    if (type && !type.test(card.typeLine ?? "")) continue;
    if (keyword && !card.keywords?.some(k => k.toLowerCase() === keyword)) continue;
    if (cmc && !cmc(card.cmc ?? 0)) continue;
    if (filters.has("--power") && card.power !== filters.get("--power")) continue;
    if (filters.has("--toughness") && card.toughness !== filters.get("--toughness")) continue;
    const identity = card.colorIdentity ?? [];
    if (colors && !identity.every(c => colors.includes(c))) continue;
    cards.push({ name: card.name, commanderLegal: card.commanderLegal ?? null, typeLine: card.typeLine ?? "", manaCost: card.manaCost ?? "",
      cmc: card.cmc ?? 0, oracleText: card.oracleText ?? "", colorIdentity: colors ? [...identity].sort() : identity,
      power: card.power, toughness: card.toughness });
  }
  cards.sort((a, b) => a.cmc - b.cmc || a.name.localeCompare(b.name, "en"));
  return { count: cards.length, cards };
}

async function main([command, ...args]: string[]) {
  if (command === "search") return search(args);
  if (command === "stats" && !args.length) {
    const cards = [...loadCardDb().values()];
    return { status: cards.length ? "available" : "empty", ...(cards.length ? {} : { offer }),
      totalCards: cards.length, enriched: cards.filter(c => c.oracleText !== undefined).length,
      withArchidektId: cards.filter(c => c.archidektId).length, withScryfallUid: cards.filter(c => c.scryfallUid).length,
      withPriceUsd: cards.filter(c => Number(c.priceUsd) > 0).length,
      knownCommanderLegality: cards.filter(c => c.commanderLegal !== undefined).length };
  }
  if (command === "lookup" && args.length && !args.some(a => a.startsWith("--"))) {
    const db = loadCardDb();
    if (!db.size) throw new Error(offer);
    const match = lookupCard(args.join(" "), db);
    if (!match) throw new Error("Card not found in local catalog");
    return match;
  }
  if (args[0] === "--live" && (command === "enrich" || (command === "bulk" && args.length === 1))) {
    const { enrich, bulk } = await import("./scryfall.ts");
    if (command === "bulk") return bulk();
    const names = args.slice(1);
    if (names.some(n => n.startsWith("--"))) throw new Error("Expected card names after --live");
    const result = await enrich(names.length ? names : readFileSync(0, "utf8").split(/\r?\n/).map(n => n.trim()).filter(Boolean));
    if (result.not_found.length) process.exitCode = 1;
    return result;
  }
  throw new Error('Usage: cards.ts search ... | stats | lookup "Name" | enrich --live [names...] | bulk --live');
}

if (import.meta.main ?? (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)) {
  main(process.argv.slice(2)).then(result => console.log(JSON.stringify(result, null, 2)))
    .catch(err => { console.error(JSON.stringify({ error: err.message })); process.exitCode = 1; });
}
