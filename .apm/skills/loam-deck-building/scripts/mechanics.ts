/** Read the curated matrix by mechanic, without loading the entire guide into chat. */
import { readFileSync } from "node:fs";
const source = new URL("../mtg/knowledge/mechanic-synergies.md", import.meta.url);

export function matrix() {
  const rows = readFileSync(source, "utf8").replace(/\r\n/g, "\n").split("\n");
  const entries = [];
  for (let i = 0; i < rows.length; i++) {
    const pair = /^## ([\w-]+) \+ ([\w-]+)$/.exec(rows[i]);
    if (!pair) continue;
    const detail = /^(strong|moderate|anti-synergy|none)(?: — (.+))?$/.exec(rows[i+1]);
    if (!detail) throw new Error("Incomplete mechanic entry in the installed skill");
    entries.push({ mechanics: pair.slice(1), rating: detail[1], why: detail[2] ?? null, line: i + 1 });
  }
  if (entries.length !== 426) throw new Error("Incomplete mechanic matrix");
  return entries;
}
export function lookup(args: string[]) {
  const keys = args.map(x => x.trim().toLowerCase().replace(/\s+/g, "-"));
  if (!keys.length || keys.length > 2 || keys.some(x => !/^[a-z0-9][a-z0-9-]*$/.test(x)) || keys[0] === keys[1])
    throw new Error("Supply one mechanic or two distinct mechanic names from mechanic-index.md");
  const rows = matrix();
  const unknown = keys.filter(x => !rows.some(row => row.mechanics.includes(x)));
  return { source: "mtg/knowledge/mechanic-synergies.md", unknown,
    pairs: rows.filter(row => keys.every(k => row.mechanics.includes(k))) };
}
if (import.meta.main) {
  try { console.log(JSON.stringify(lookup(process.argv.slice(2)), null, 2)); }
  catch (error) { console.error(JSON.stringify({ error: (error as Error).message })); process.exitCode = 1; }
}
