/** Locate numbered passages in a player-supplied Comprehensive Rules text. No downloads. */
import { resolve, relative, isAbsolute, sep } from "node:path";
import { optionalText, readText } from "./lib/local-deck.ts";

export function searchRules(text: string, query: string, offset = 0) {
  const term = query.trim().replace(/\.$/, "").toLowerCase();
  if (!term || term.length > 100 || !Number.isSafeInteger(offset) || offset < 0)
    throw new Error("Expected a rule number or short literal term and a nonnegative result offset");
  const lines = text.split(/\r\n?|\n/);
  const edition = lines.slice(0, 40).find(s => /\beffective\b/i.test(s))?.trim().slice(0, 180) ?? null;
  const records: { line: number; number: string; text: string }[] = [];
  for (const [i, line] of lines.entries()) {
    const match = /^\s*(\d{3}(?:\.\d+[a-z]?)?)\.?\s+(.+?)\s*$/i.exec(line);
    if (match) records.push({ line: i + 1, number: match[1].toLowerCase(), text: match[2] });
    else if (records.length && line.trim() && lines[i - 1]?.trim()) {
      const prior = records.at(-1)!;
      if (prior.text.length < 2200) prior.text += " " + line.trim();
    }
  }
  if (!records.length) throw new Error("No numbered rules found. Supply the official plain-text file.");
  const numeric = /^\d{3}(?:\.\d+[a-z]?)?$/.test(term);
  const matches = records.filter(r => numeric
    ? r.number === term || r.number.startsWith(term + ".") ||
      (r.number.startsWith(term) && /^[a-z]$/.test(r.number.slice(term.length)))
    : r.text.toLowerCase().includes(term));
  const items = matches.slice(offset, offset + 12).map(row => ({
    ...row, text: row.text.slice(0, 1200), truncated: row.text.length > 1200,
  }));
  return { edition, total: matches.length, items, next: offset + items.length < matches.length ? offset + items.length : null };
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2);
    const [name, query, at = "0"] = args;
    if ((args.length !== 2 && args.length !== 3) || !/^\d+$/.test(at)) {
      throw new Error("Usage: rules.ts <authorized-project-file.txt|-> <number-or-term> [offset]");
    }
    let text;
    if (name === "-") text = readText(0);
    else {
      const path = resolve(name);
      const rel = relative(process.cwd(), path);
      if (!/\.txt$/i.test(name) || isAbsolute(rel) || rel.startsWith(".." + sep))
        throw new Error("Use a project .txt rules file or supply approved text on stdin");
      text = optionalText(path);
    }
    if (!text) throw new Error("No rules text supplied");
    console.log(JSON.stringify(searchRules(text, query, Number(at)), null, 2));
  } catch (err) { console.error(JSON.stringify({ error: (err as Error).message })); process.exitCode = 1; }
}
