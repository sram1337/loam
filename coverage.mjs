// Usage: node coverage.mjs [isolated Codex+Pi installation project]
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
const source = join(import.meta.dirname, ".apm");
const root = join(source, "skills/loam-deck-building");
const read = path => readFileSync(path, "utf8").replaceAll("\r\n","\n");
const files = readdirSync(root,{recursive:true}).filter(p => statSync(join(root,p)).isFile());
const names = new Set(files.map(p=>p.replaceAll("\\","/")));
const visited = new Set();
let links = 0;
function visit(path) {
  if (visited.has(path) || !path.endsWith(".md")) return;
  visited.add(path);
  const text = read(join(root,path));
  assert.doesNotMatch(text,/limited to Archidekt decks|agents must stop at preview|never open card images|only browser exception/i);
  for (const [,link] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|#)/.test(link)) continue;
    const file = relative(root,resolve(root,dirname(path),link.split("#")[0])).replaceAll("\\","/");
    assert.ok(names.has(file),path+" => "+link);
    links++;
    visit(file);
  }
}
visit("SKILL.md");
assert.deepEqual([...names].filter(p=>p.endsWith(".md")&&!visited.has(p)),[],"Unreachable guide");
const matrix = read(join(root,"mtg/knowledge/mechanic-synergies.md"));
assert.equal(createHash("sha256").update(matrix).digest("hex"),"3a2ed7321a2d79a2f257f92ac538162249fa68c8181e18f6a9db61a56782bd44","Original mechanic matrix");
const role=read(join(source,"agents/loam.agent.md")).split("\n---\n")[1].trim();
const prompt=read(join(source,"prompts/loam.prompt.md")).split("\n---\n")[1].trim();
assert.equal(prompt,role+"\n\nPlayer request: $ARGUMENTS");
for(const marker of ["--open --confirm-scryfall", "SESSION.md", "scorecard.ts --archidekt ID --live","node --version"])assert.ok(role.includes(marker),marker);
console.log(visited.size,"reachable guides,",links,"resolved links, exact original matrix and consistent role bodies.");
if (process.argv[2]) {
  const location = resolve(process.argv[2]);
  const skill = join(location,".agents/skills/loam-deck-building");
  for (const file of files) {
    const actual = readFileSync(join(skill,file));
    const expected = readFileSync(join(root,file));
    assert.ok(actual.equals(expected),file+" differs after installation");
  }
  const pi=read(join(location,".pi/prompts/loam.md"));
  const codex=read(join(location,".codex/agents/loam.toml"));
  assert.ok(pi.includes(prompt),"Pi installed prompt and request placeholder");
  // APM 0.42 emits a single TOML basic string using JSON-compatible escaping.
  const line=codex.match(/^developer_instructions\s*=\s*(".*")\s*$/m);
  assert.ok(line && JSON.parse(line[1]).trim()===role,"Codex installed role");
  console.log(files.length,"skill files identical, Pi prompt and Codex role verified.");
}
