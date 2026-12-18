import { parseArgs } from "node:util";
import { detect, listDeckFolders } from "./primer-drift.ts";
import { reportForFolder } from "./theme-weights.ts";

const engine = /\b(engine|wincon|win\s*condition|combo|payoff)\b/i;

function lintDeck(folder: string) {
  const drift = detect(folder);
  const themes = reportForFolder(folder);
  const thin_engines: { heading: string; pieces: number }[] = [];
  const thin_other: typeof thin_engines = [];
  for (const section of themes.primer_sections) {
    if (!section.thin) continue;
    const group = engine.test(section.heading) ? thin_engines : thin_other;
    group.push({ heading: section.heading, pieces: section.pieces_in_deck.length });
  }
  return { deck: themes.deck, stale_count: drift.stale_refs.length, stale_refs: drift.stale_refs.map(r => r.ref),
    hash_status: drift.hash_status, thin_engines, thin_other };
}

type Result = ReturnType<typeof lintDeck>;

function summary(results: Result[], strict: boolean) {
  let clean = 0;
  const lines: string[] = [];
  for (const r of results) {
    const issues: string[] = [];
    if (r.stale_count) issues.push(`stale: ${r.stale_refs.join(", ")}`);
    if (r.hash_status === "mismatch") issues.push("HASH MISMATCH");
    if (r.hash_status === "no-frontmatter") issues.push("no primer binding");
    for (const s of r.thin_engines) issues.push(`thin engine: ${s.heading} (${s.pieces})`);
    if (strict) for (const s of r.thin_other) issues.push(`thin: ${s.heading} (${s.pieces})`);
    if (issues.length) lines.push(`${r.deck}: ${issues.join("; ")}`);
    else clean++;
  }
  lines.push(`Clean (${clean}/${results.length})${strict ? " — strict" : ""}`);
  return lines.join("\n");
}

function run() {
  const { values } = parseArgs({ options: {
    strict: { type: "boolean", default: false }, json: { type: "boolean" }, text: { type: "boolean" },
  } });
  if (values.json && values.text) throw new Error("Usage: lint-primers.ts [--strict] [--json | --text]");
  const strict = values.strict;
  const results = listDeckFolders().map(lintDeck);
  const failed = results.some(r => r.stale_count > 0 || r.hash_status === "mismatch" ||
    (strict && (r.thin_engines.length > 0 || r.thin_other.length > 0)));
  console.log(values.text ? summary(results, strict) : JSON.stringify({ strict, results }, null, 2));
  if (failed) process.exitCode = 1;
}

if (import.meta.main) {
  try { run(); }
  catch (error) {
    console.error(JSON.stringify({ error: (error as Error).message }));
    process.exitCode = 1;
  }
}
