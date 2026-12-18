import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { canonicalHash } from "./decklist-hash.ts";
import { deckRoots, decksDir, localDeckDir, optionalText, readDeck, writeFiles, type DeckRow } from "./lib/local-deck.ts";

// Keep unrelated frontmatter lines verbatim. Only the original three top-level keys are managed.
function primer(path: string) {
  const text = optionalText(path);
  if (text === null) throw new Error(`Missing primer.md: ${path}`);
  const newline = text.includes("\r\n") ? "\r\n" : "\n";
  const block = text.match(/^---\r?\n([\s\S]*?)^---(?:\r?\n|$)/m);
  const bound = block?.index === 0;
  if (!bound && /^---(?:\r?\n|$)/.test(text)) throw new Error("Unterminated primer frontmatter");
  const body = bound ? text.slice(block[0].length) : text;
  const header = bound ? block[1].split(/\r?\n/).slice(0, -1) : [];
  const keep: string[] = [];
  const values = new Map<string, string>();
  for (const line of header) {
    const pair = line.match(/^(decklist_hash|decklist_commit|last_validated):\s*(.*)$/);
    if (!pair) keep.push(line);
    else if (values.has(pair[1])) throw new Error(`Duplicate primer field: ${pair[1]}`);
    else values.set(pair[1], pair[2].trim());
  }
  return { bound, newline, keep, body, hash: values.get("decklist_hash") ?? null, date: values.get("last_validated") ?? null };
}

// Bold spans are heuristic prose, not a card database. [[Card Name]] is an explicit reference.
const headings = new Set((
  "commander|strategy|power level|budget|identity|color identity|theme|themes|format|deck|primer|status|build|approach|" +
  "engine|engines|wincon|wincons|win condition|win conditions|ramp|draw|card draw|removal|interaction|mass interaction|" +
  "protection|recursion|tutors|tutor|lands|mana|ramp/lands|other|notes|note|todo|open|next|key|rule|rules|game plan|" +
  "early game|mid game|late game|endgame|opening|why|how|when|where|what|core|mvp|caveat|caveats|warning|warnings|important|" +
  "add|adds|cut|cuts|swap|swaps|win|wins|loss|losses|kill|kills|creature|creatures|instant|instants|sorcery|sorceries|" +
  "enchantment|enchantments|artifact|artifacts|planeswalker|planeswalkers|land|counter|counters|counterspells|cantrip|cantrips|" +
  "drain|drains|deathtouch|lifelink|goad|morph|treasure|treasures|food|life|equipment|aura|auras|token|tokens|payoff|payoffs|" +
  "beatdown|voltron|combo|control|tempo|aggro|midrange"
).split("|"));
const small = new Set("of the and to for in with from a an or as at by on into vs".split(" "));

function cardLike(ref: string) {
  if (headings.has(ref.toLowerCase()) || !/\p{Lu}/u.test(ref) || /[:.]$|^\d|[+→|]|\s+vs\.?\s+|\(\d+\)$|\s\/\s/i.test(ref)) return false;
  if (/^(T\d+([–-]T?\d+)?|Bracket \d+|Pay \d+|[A-Z]{1,4})$/.test(ref)) return false;
  return ref.split(/\s+/).every((word, i) => {
    const first = word.match(/\p{L}/u)?.[0];
    return !first || /\p{Lu}/u.test(first) || (i > 0 && small.has(word));
  });
}

function references(cards: DeckRow[], body: string) {
  const normalize = (name: string) => name.trim().toLowerCase().replaceAll("’", "'");
  const names = new Set(cards.flatMap(c => [c.name, ...c.name.split(" // ")]).map(normalize));
  let bold = 0, like = 0;
  const stale = new Map<string, number[]>();
  for (const [i, line] of body.split(/\r?\n/).entries()) {
    for (const match of line.matchAll(/\*\*([^*]+)\*\*|\[\[([^\]]+)\]\]/g)) {
      const span = (match[1] ?? match[2]).trim();
      if (!span) continue;
      if (match[1]) bold++;
      const explicit = span.match(/^\[\[(.+)\]\]$/)?.[1] ?? match[2];
      const ref = explicit?.trim() ?? span;
      if (!explicit && !cardLike(ref)) continue;
      like++;
      const key = normalize(ref);
      const clean = key.replace(/[.,;:!?]+$/, "");
      if (names.has(key) || names.has(clean) || names.has(clean.replace(/'s$/, ""))) continue;
      const lines = stale.get(ref) ?? [];
      lines.push(i + 1); // Body-relative lines, unchanged by binding.
      stale.set(ref, lines);
    }
  }
  return {
    primer_bold_refs: bold, primer_card_like_refs: like,
    stale_refs: [...stale].map(([ref, lines]) => ({ ref, lines })).sort((a, b) => a.ref.localeCompare(b.ref)),
  };
}

export function detect(id: string, root = decksDir) {
  const dir = localDeckDir(root, id);
  const cards = readDeck(root, id);
  const data = primer(join(dir, "primer.md"));
  const hash = canonicalHash(cards);
  return {
    deck: basename(dir), decklist_size: cards.length,
    hash_status: !data.hash ? "no-frontmatter" : data.hash === hash ? "match" : "mismatch",
    bound_hash: data.hash, current_hash: hash, last_validated: data.date,
    ...references(cards, data.body),
  };
}
export type DriftReport = ReturnType<typeof detect>;

function bind(id: string) {
  const dir = localDeckDir(decksDir, id);
  const cards = readDeck(decksDir, id);
  const path = join(dir, "primer.md");
  const data = primer(path);
  if (!data.body.trim()) throw new Error("Review and write the primer before binding");
  const hash = canonicalHash(cards);
  const today = new Date().toISOString().slice(0, 10);
  const header = ["---", ...data.keep, `decklist_hash: ${hash}`, `last_validated: ${today}`, "---", ""];
  writeFiles({ [path]: header.join(data.newline) + data.body });
  return {
    deck: basename(dir), primer_path: path, hash, commit: null, last_validated: today,
    wrote_new_block: !data.bound, previous_hash: data.hash, ...references(cards, data.body),
  };
}

export function listDeckFolders(root = decksDir) {
  const names: string[] = [];
  for (const base of deckRoots(root)) {
    if (!existsSync(base)) continue;
    // Use the same ancestor checks before enumerating a root as before reading a deck.
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = localDeckDir(root, entry.name);
      if (existsSync(join(dir, "decklist.json")) && existsSync(join(dir, "primer.md"))) names.push(entry.name);
    }
  }
  return names.sort();
}

function run() {
  const { values, positionals: args } = parseArgs({ allowPositionals: true, options: {
    json: { type: "boolean" }, all: { type: "boolean" },
  } });
  if (values.all && !args.length) return { reports: listDeckFolders().map(id => detect(id)) };
  if (!values.all && args.length === 2 && args[0] === "bind") return bind(args[1]);
  if (!values.all && args.length === 1) return detect(args[0]);
  throw new Error("Usage: primer-drift.ts [bind] <folder-or-id> [--json] | --all");
}

if (import.meta.main ?? (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)) {
  try { console.log(JSON.stringify(run(), null, 2)); }
  catch (err) {
    console.error(JSON.stringify({ error: (err as Error).message }));
    process.exitCode = 1;
  }
}
