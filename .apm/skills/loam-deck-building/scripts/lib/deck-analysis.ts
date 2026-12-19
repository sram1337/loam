import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { loadCardDb, lookupCard } from "../cards.ts";
import { decksDir, localDeckDir, localZones, optionalText, readDeck } from "./local-deck.ts";

export function copies(rows: { quantity: number }[]) {
  const total = rows.reduce((sum, row) => sum + row.quantity, 0);
  if (!Number.isSafeInteger(total)) throw new Error("Unsafe deck quantity total");
  return total;
}

export function analysisInput(input: string) {
  // A URL is only a local identifier. Never fetch an arbitrary user-supplied URL.
  const id = input.match(/^https?:\/\/(?:www\.)?archidekt\.com\/decks\/(\d+)(?:[/?#].*)?$/i)?.[1] ?? input;
  const rows = readDeck(decksDir, id);
  const dir = localDeckDir(decksDir, id);
  const zones = localZones(dir, rows);
  const deckId = optionalText(join(dir, ".archidekt-id"))?.trim() ?? null;
  return { ...analyzeZones(zones), id, deckId, dir, rows };
}

/** Either a saved list or a fresh service response. Never combine the two. */
export function analyzeZones(zones: ReturnType<typeof localZones>) {
  const priceExcluded = new Set(zones.priceExcluded);
  const db = loadCardDb();
  const main = zones.main.map(row => {
    const name = row.name.trim();
    const card = lookupCard(name, db);
    return { row, name, card, quantity: row.quantity, priceExcluded: priceExcluded.has(row),
      commander: row.categories.some(cat => cat.trim().toLowerCase() === "commander") };
  });
  return { ...zones, main, total: copies(main) };
}

export type Analysis = ReturnType<typeof analysisInput>;

// import.meta.main was added after Node 24.0.
export function isCli(url: string) {
  return !!process.argv[1] && pathToFileURL(process.argv[1]).href === url;
}

export function reportError(err: unknown) {
  console.error(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  process.exitCode = 1;
}
