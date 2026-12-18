import { basename, join } from "node:path";
import { parseArgs } from "node:util";
import { decksDir, localDeckDir, localZones, optionalText, readDeck, type DeckRow } from "./lib/local-deck.ts";
import { listDeckFolders } from "./primer-drift.ts";

// Count samples without replacement. Keep the combinatorics exact even for drafts
// larger than 100; at most 19 factors are needed at these three checkpoints.
function choose(n: number, k: number) {
  if (k > n) return 0n;
  let ways = 1n;
  for (let i = 1; i <= k; i++) ways = ways * BigInt(n - i + 1) / BigInt(i);
  return ways;
}

function weights(pieces: number, size: number) {
  function hit(seen: number) {
    if (!pieces || !size) return 0;
    const n = Math.min(seen, size);
    const total = choose(size, n);
    return Number(total - choose(size - pieces, n)) / Number(total);
  }
  return { p_opening: hit(7), p_t7: hit(14), p_t12: hit(19), thin: pieces < 4 };
}

// Bold text can signal a claimed piece even when no current card matches.
// Keep this filter separate from the literal whole-name scan (which can find short names).
const labels = new Set((
  "commander|strategy|power level|budget|identity|color identity|theme|themes|format|deck|primer|status|build|approach|" +
  "engine|engines|wincon|wincons|win condition|win conditions|ramp|draw|card draw|removal|interaction|mass interaction|" +
  "protection|recursion|tutors|tutor|lands|mana|ramp/lands|other|notes|note|todo|open|next|key|rule|rules|" +
  "early game|mid game|late game|endgame|opening|why|how|when|where|what|core|mvp|caveat|caveats|warning|warnings|important|" +
  "add|adds|cut|cuts|swap|swaps|win|wins|loss|losses|kill|kills|creature|creatures|instant|instants|sorcery|sorceries|" +
  "enchantment|enchantments|artifact|artifacts|planeswalker|planeswalkers|land|counter|counters|counterspell|counterspells|" +
  "cantrip|cantrips|drain|drains|deathtouch|lifelink|goad|morph|treasure|treasures|food|life|equipment|aura|auras|token|" +
  "tokens|payoff|payoffs|beatdown|voltron|combo|control|tempo|aggro|midrange"
).split("|"));
const small = new Set("of the and to for in with from a or as at by on into vs".split(" "));

function cardLike(raw: string) {
  const ref = raw.replace(/[.,;:!?]+$/, "").trim();
  if (ref.length < 3 || labels.has(ref.toLowerCase()) || !/[A-Z]/.test(ref) || /[:.]$/.test(raw)) return false;
  if (/^\d|[+→|]|\s+vs\.?\s+|\(\d+\)$|\s\/\s/i.test(ref) || /^(Bracket|Pay)\s+\d+$/i.test(ref)) return false;
  if (/^(T\d+([–-]T?\d+)?|[A-Z][A-Za-z]{0,3})$/.test(ref)) return false;
  const words = ref.split(/\s+/);
  return words.length <= 8 && words.every((word, i) => {
    const text = word.replace(/[^A-Za-z]/g, "");
    return !text || /^[A-Z]/.test(text) || (i > 0 && small.has(text.toLowerCase()));
  });
}

function sections(primer: string) {
  const header = primer.match(/^---\r?\n[\s\S]*?^---(?:\r?\n|$)/m);
  if (header?.index === 0) primer = primer.slice(header[0].length);
  else if (/^---(?:\r?\n|$)/.test(primer)) throw new Error("Unterminated primer frontmatter");
  const lines = primer.split(/\r?\n/);
  const result: { heading: string; level: number; lines: string[] }[] = [];
  let open: typeof result = [];
  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.+?)\s*$/);
    const level = heading?.[1].length ?? 0;
    if (heading) open = open.filter(s => s.level < level);
    for (const s of open) s.lines.push(line); // h2 includes its h3 subsections.
    if (heading && level >= 2) {
      const section = { heading: heading[2].trim(), level, lines: [] as string[] };
      result.push(section);
      open.push(section);
    }
  }
  return result;
}

function primerWeights(primer: string, library: DeckRow[], size: number) {
  const key = (s: string) => s.toLowerCase().replaceAll("’", "'");
  const names = [...new Set(library.map(c => c.name))].map(name => {
    const faces = name.split(" // ");
    const aliases = new Set([name, ...faces].map(key));
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${faces.map(RegExp.escape).join("|")})(?![\\p{L}\\p{N}_])`, "u");
    return { name, aliases, pattern };
  });
  return sections(primer).flatMap(({ heading, level, lines }) => {
    const body = lines.join("\n");
    const bold = [...body.matchAll(/\*\*([^*\n]+)\*\*/g)].map(m => m[1].trim()).filter(cardLike);
    const refs = bold.map(ref => key(ref).replace(/[.,;:!?]+$/, "").replace(/'s$/, ""));
    const pieces_in_deck = names.filter(({ aliases, pattern }) => pattern.test(body) || refs.some(ref => aliases.has(ref)))
      .map(c => c.name).sort();
    if (!pieces_in_deck.length && !bold.length) return [];
    return [{ heading, level, pieces_in_deck, bold_card_like: bold.length, ...weights(pieces_in_deck.length, size) }];
  });
}

export function reportForFolder(id: string, root = decksDir) {
  const dir = localDeckDir(root, id);
  const { main } = localZones(dir, readDeck(root, id));
  const isCommander = (c: DeckRow) => c.categories.some(cat => cat.trim().toLowerCase() === "commander");
  const commanders = main.filter(isCommander);
  const library = main.filter(c => !isCommander(c));
  const copies = library.reduce((sum, c) => sum + c.quantity, 0);
  const library_size = commanders.length ? copies : Math.max(0, copies - 1);
  const counts = new Map<string, number>();
  for (const row of library) {
    for (const label of new Set(row.categories)) counts.set(label, (counts.get(label) ?? 0) + row.quantity);
  }
  const decklist_categories = [...counts].map(([category, pieces_in_deck]) =>
    ({ category, pieces_in_deck, ...weights(pieces_in_deck, library_size) })
  ).sort((a, b) => b.pieces_in_deck - a.pieces_in_deck);
  const primer = optionalText(join(dir, "primer.md"));
  const primer_sections = primerWeights(primer ?? "", library, library_size);
  return { deck: basename(dir), commander: commanders.map(c => c.name).join(" + ") || null,
    library_size, primer_sections, decklist_categories };
}

type Report = ReturnType<typeof reportForFolder>;
function odds(row: ReturnType<typeof weights>) {
  const pct = (p: number) => `${(100 * p).toFixed(0)}%`;
  return `open=${pct(row.p_opening)} T7=${pct(row.p_t7)} T12=${pct(row.p_t12)}${row.thin ? " thin" : ""}`;
}

function run() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    all: { type: "boolean" }, json: { type: "boolean" }, text: { type: "boolean" },
    "primer-only": { type: "boolean" }, "by-category": { type: "boolean" },
  } });
  const primer = !values["by-category"], categories = !values["primer-only"];
  if ((!primer && !categories) || (values.json && values.text) || positionals.length !== (values.all ? 0 : 1)) {
    throw new Error("Usage: theme-weights.ts (<folder-or-id> | --all) [--primer-only | --by-category] [--json | --text]");
  }
  const reports = (values.all ? listDeckFolders() : positionals).map(id => reportForFolder(id));
  if (values.text) {
    const format = (r: Report) => [
      `Deck: ${r.deck}  Commander: ${r.commander ?? "untagged (assuming one)"}  Library: ${r.library_size}`,
      ...(primer ? ["Primer sections", ...r.primer_sections.map(s =>
        `${"#".repeat(s.level)} ${s.heading}  pieces: ${s.pieces_in_deck.length}  ${odds(s)}`)] : []),
      ...(categories ? ["Decklist categories", ...r.decklist_categories.map(c =>
        `${c.category}  pieces: ${c.pieces_in_deck}  ${odds(c)}`)] : []),
    ].join("\n");
    return reports.map(format).join("\n\n") || "No decks with a list and primer.";
  }
  const views = reports.map(r => ({ ...r, primer_sections: primer ? r.primer_sections : undefined,
    decklist_categories: categories ? r.decklist_categories : undefined }));
  return JSON.stringify(values.all ? { reports: views } : views[0], null, 2);
}

if (import.meta.main) {
  try { console.log(run()); }
  catch (error) {
    console.error(JSON.stringify({ error: (error as Error).message }));
    process.exitCode = 1;
  }
}
