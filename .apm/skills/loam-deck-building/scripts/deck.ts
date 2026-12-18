import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { canonicalHash } from "./decklist-hash.ts";
import { detect } from "./primer-drift.ts";
import {
  decksDir, legacyReserves, localDeckDir, localZones, optionalText, parseJson, readDeck, readText, validateDeck, writeFiles, type DeckRow,
} from "./lib/local-deck.ts";

const fields = new Set(["name", "quantity", "categories", "manaCost", "cmc", "typeLine", "oracleText", "keywords", "colorIdentity", "power", "toughness"]);
const usage = "deck query <folder-or-id> [--category <label>] [--fields name,quantity,categories | --group-by category]";

export function queryDeck(argv: string[], root = decksDir) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: {
    fields: { type: "string" }, category: { type: "string" }, "group-by": { type: "string" },
  } });
  const [command, id] = positionals;
  if (command !== "query" || positionals.length !== 2) throw new Error(usage);
  if (values["group-by"] !== undefined && (values["group-by"] !== "category" || values.fields !== undefined)) throw new Error(usage);
  const selected = (values.fields ?? "name,quantity,categories").split(",").map(s => s.trim());
  for (const key of selected) if (!fields.has(key)) throw new Error(`Unknown field '${key}'. Fields: ${[...fields].join(", ")}`);
  const category = values.category?.trim().toLowerCase();
  if (category === "") throw new Error("Expected a nonempty category");

  const { main } = localZones(localDeckDir(root, id), readDeck(root, id));
  const cards = category === undefined ? main : main.filter(card => card.categories.some(label => label.trim().toLowerCase() === category));
  if (!values["group-by"]) return cards.map(card => Object.fromEntries(selected.map(key => [key, card[key] ?? null])));

  const groups = new Map<string | null, { category: string | null; copies: number; names: Set<string> }>();
  for (const card of cards) {
    const labels = new Map(card.categories.map(label => [label.trim().toLowerCase(), label.trim()]));
    for (const [key, label] of labels.size ? labels : [[null, null] as const]) {
      const group = groups.get(key) ?? { category: label, copies: 0, names: new Set<string>() };
      group.copies += card.quantity;
      group.names.add(card.name);
      groups.set(key, group);
    }
  }
  return [...groups.values()].map(({ category, copies, names }) => ({ category, copies, distinctNames: names.size }))
    .sort((a, b) => b.copies - a.copies || (a.category ?? "").localeCompare(b.category ?? ""));
}

const noteNames = ["primer", "scratchpad", "todos"] as const;
const json = (data: unknown) => JSON.stringify(data, null, 2) + "\n";

function notes(value: unknown, allowed: readonly string[] = noteNames): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected a JSON object of Markdown strings");
  for (const [name, text] of Object.entries(value)) {
    if (!allowed.includes(name) || typeof text !== "string" || !text.trim() || text.includes("\0")) {
      throw new Error(`Expected nonempty Markdown for ${allowed.join(", ")}; invalid key or value: ${name}`);
    }
  }
  return value as Record<string, string>;
}

function noteFiles(dir: string, input: Record<string, string>, defaults = false) {
  const files: Record<string, string> = {};
  for (const name of noteNames) {
    const path = join(dir, name + ".md");
    if (input[name] !== undefined) files[path] = input[name];
    else if (defaults && optionalText(path) === null) {
      files[path] = `# ${basename(dir)} — ${name}\n`;
    }
  }
  return files;
}

const printingHints = [
  "setCode", "set", "collectorNumber", "printing", "foil", "modifier", "finish",
  "scryfallUid", "scryfallId", "archidektId", "cardId", "printingId",
];

async function enrich(cards: DeckRow[], existingMain: DeckRow[] = []) {
  const { loadCardDb, lookupCard } = await import("./cards.ts");
  const db = loadCardDb();
  return cards.map(row => {
    const entry = db.get(row.name);
    if (!entry) throw new Error(`No exact local card named ${row.name}`);
    if (!entry.typeLine?.trim() || !entry.colorIdentity || entry.cmc === undefined) {
      throw new Error(`Incomplete local card metadata for ${row.name}: need type, mana value and color identity`);
    }
    // Retained rows can use a front-face alias. Compare canonical names without rewriting them.
    if (existingMain.some(c => (lookupCard(c.name, db)?.name ?? c.name).trim().toLowerCase() === entry.name.toLowerCase())) {
      throw new Error(`Already in main: ${row.name}`);
    }
    // Do not imply a snapshot printing is paired with an explicitly supplied printing.
    const { archidektId, scryfallUid, ...oracle } = entry;
    const pinned = printingHints.some(key => Object.hasOwn(row, key));
    return { ...(pinned ? oracle : entry), ...row };
  });
}

async function save(dir: string, input: unknown, replace: boolean, fill: boolean) {
  if (!input || typeof input !== "object") throw new Error("Expected card rows or {cards, primer?, scratchpad?, todos?}");
  const { cards: raw, ...rest } = (Array.isArray(input) ? { cards: input } : input) as Record<string, unknown>;
  const rows = validateDeck(raw);
  const fields = notes(rest);
  const cards = fill ? await enrich(rows) : rows;
  const files = writeFiles({
    [join(dir, "decklist.json")]: json(cards), ...noteFiles(dir, fields, !replace),
  }, replace ? undefined : dir);
  return { folder: basename(dir), files, hash: canonicalHash(cards), rows: cards.length };
}

function reopen(dir: string, cards: DeckRow[]) {
  const text = (file: string) => optionalText(join(dir, file));
  return {
    folder: basename(dir), dir, archidektId: text(".archidekt-id")?.trim() ?? null,
    todos: text("todos.md"), primer: text("primer.md"), scratchpad: text("scratchpad.md"), readme: text("README.md"),
    hash: canonicalHash(cards), cards, legacyReserves: legacyReserves(dir, cards),
  };
}

async function swap(dir: string, cards: DeckRow[], out: string, incoming: string) {
  const { main } = localZones(dir, cards);
  const matches = main.filter(card => card.name === out);
  if (matches.length !== 1 || matches[0].quantity !== 1) throw new Error(`Expected exactly one main copy of ${out}`);
  const previousHash = canonicalHash(cards);
  const [replacement] = await enrich([{ name: incoming, quantity: 1, categories: matches[0].categories }], main);
  cards[cards.indexOf(matches[0])] = replacement;
  const files = writeFiles({ [join(dir, "decklist.json")]: json(cards) });
  return { folder: basename(dir), out, in: incoming, files, previousHash, hash: canonicalHash(cards) };
}

function preview(dir: string, cards: DeckRow[]) {
  const { main, sideboard, maybeboard, excluded, priceExcluded } = localZones(dir, cards);
  const extra = legacyReserves(dir, cards);
  const commander = (card: DeckRow) => card.categories.some(c => c.trim().toLowerCase() === "commander");
  const commanders = main.filter(commander);
  if (!commanders.length) throw new Error("Mark the main commander(s) with the Commander category before text export");
  const copies = (rows: DeckRow[]) => rows.reduce((total, card) => total + card.quantity, 0);
  const lands = main.filter(card => typeof card.typeLine === "string" && card.typeLine.trim()
    ? /\bLand\b/i.test(card.typeLine.split(" // ")[0].split(" — ")[0])
    : card.categories.some(label => /^lands?$/i.test(label.trim())));
  const ordered = [...commanders, ...main.filter(card => !commander(card))];
  const text = ordered.map(row => `${row.quantity} ${row.name}\n`).join("");
  return {
    offline: true, folder: basename(dir), commanders: commanders.map(c => c.name), mainCopies: copies(main),
    excludedCopies: copies(excluded), priceExcludedCopies: copies(priceExcluded),
    landCopies: copies(lands), sideboardCopies: copies(sideboard) + copies(extra.sideboard),
    maybeboardCopies: copies(maybeboard) + copies(extra.maybeboard), legacyReserves: extra, text,
  };
}

function wrap(dir: string, id: string, input: unknown) {
  const data = notes(input, ["scratchpad", "todos", "summary"]);
  if (!data.scratchpad || !data.todos || !data.summary) throw new Error("Wrap requires scratchpad, todos and summary");
  const drift = detect(id);
  if (drift.hash_status !== "match" || drift.stale_refs.length) {
    throw new Error("Resolve stale references, review and bind the current primer before wrap");
  }
  const log = join(process.cwd(), "logs", "sessions.md");
  const entry = `## ${new Date().toISOString().slice(0, 10)} — ${basename(dir)}\n\n${data.summary.trim()}\n\n`;
  const files = writeFiles({ ...noteFiles(dir, data), [log]: entry + (optionalText(log) ?? "") });
  return { folder: basename(dir), files, hash: drift.current_hash };
}

const switches: Record<string, string[]> = {
  save: ["enrich", "replace"], reopen: [], swap: [], notes: [], wrap: ["reviewed"], preview: [], export: ["write", "json"],
};

async function run(argv: string[]) {
  if (argv[0] === "query") return queryDeck(argv);
  const { values, positionals: [command, id, ...args] } = parseArgs({ args: argv, allowPositionals: true, options: {
    enrich: { type: "boolean" }, replace: { type: "boolean" }, reviewed: { type: "boolean" },
    write: { type: "boolean" }, json: { type: "boolean" },
  } });
  if (!Object.hasOwn(switches, command) || !id || args.length !== (command === "swap" ? 2 : 0) ||
      Object.keys(values).some(key => !switches[command].includes(key)) || (values.write && values.json)) {
    throw new Error("Usage: deck.ts save|reopen|notes|swap|wrap|preview|export|query <folder-or-id> [<out> <in>] [options]");
  }
  const stdin = () => parseJson(readText(0));
  const dir = localDeckDir(decksDir, id);
  if (command === "save") {
    if (values.replace) readDeck(decksDir, id); // Do not recreate a missing deck.
    return save(dir, stdin(), !!values.replace, !!values.enrich);
  }
  const cards = readDeck(decksDir, id);
  switch (command) {
    case "reopen": return reopen(dir, cards);
    case "swap": return swap(dir, cards, args[0], args[1]);
    case "notes": {
      const files = noteFiles(dir, notes(stdin()));
      if (!Object.keys(files).length) throw new Error("Expected at least one note");
      return { folder: basename(dir), files: writeFiles(files) };
    }
    case "wrap":
      if (!values.reviewed) throw new Error("Review the current deck and primer, then wrap with --reviewed");
      return wrap(dir, id, stdin());
    case "preview": return preview(dir, cards);
    case "export": {
      if (values.json) return cards;
      const { text, ...report } = preview(dir, cards);
      if (!values.write) return text;
      const path = join(dir, basename(dir) + ".txt");
      writeFiles({ [path]: text });
      if (optionalText(path) !== text) throw new Error("Text export failed read-back verification");
      return { ...report, path };
    }
  }
}

if (import.meta.main ?? (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)) {
  run(process.argv.slice(2)).then(result => process.stdout.write(typeof result === "string" ? result : json(result)))
    .catch(err => {
      console.error(JSON.stringify({ error: (err as Error).message }));
      process.exitCode = 1;
    });
}
