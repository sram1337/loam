import { createHash } from "node:crypto";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { decksDir, localDeckDir, readDeck, type DeckRow } from "./lib/local-deck.ts";

/** Original primer binding: sorted quantity/name lines from every raw row, no trailing newline. */
export function canonicalHash(cards: DeckRow[]) {
  const lines = cards.map(card => `${card.quantity} ${card.name}`).sort();
  return createHash("sha1").update(lines.join("\n")).digest("hex");
}

export function hashDecklist(identifier: string, root = decksDir) {
  const cards = readDeck(root, identifier);
  return { hash: canonicalHash(cards), cards: cards.length, folder: basename(localDeckDir(root, identifier)) };
}

if (import.meta.main ?? (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)) {
  try {
    const { positionals } = parseArgs({ allowPositionals: true, options: { json: { type: "boolean" } } });
    if (positionals.length !== 1) throw new Error("Usage: decklist-hash.ts <folder-or-id> [--json]");
    console.log(JSON.stringify(hashDecklist(positionals[0]), null, 2));
  } catch (err) {
    console.error(JSON.stringify({ error: (err as Error).message }));
    process.exitCode = 1;
  }
}
