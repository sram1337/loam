// Node 24. Every subprocess replaces fetch before loading the command.
import assert from "node:assert/strict";
import { mkdtempSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const scripts = join(import.meta.dirname, ".apm", "skills", "loam-deck-building", "scripts");
const project = mkdtempSync(join(tmpdir(), "loam-synthetic-"));
const cache = join(project, ".loam", "cards.json");
const mock = join(project, "mock.mjs");
const env = { ...process.env, TMP: project, TEMP: project, TMPDIR: project };
delete env.LOAM_DECKS_DIR;
delete env.NODE_OPTIONS;
delete env.NODE_PATH;

async function mockNetwork() {
  const { gzipSync } = await import("node:zlib");
  const mode = process.env.CASE;
  const nd = mode === "refresh";
  const uri = "https://data.scryfall.io/oracle-cards/mock." + (nd ? "jsonl.gz" : "json");
  let count = 0;
  globalThis.fetch = async (url, options) => {
    if (mode === "offline") process.exit(71);
    if (options.redirect !== "error" || options.body || !options.headers["User-Agent"]) process.exit(72);
    count++;
    if (count === 1 && url === "https://api.scryfall.com/bulk-data") {
      const field = nd ? "jsonl_download_uri" : "download_uri";
      return Response.json({ data: [{ type:"oracle_cards", [field]:mode === "foreign" ? "https://example.invalid/mock.json" : uri }] });
    }
    if (count !== 2 || url !== uri) process.exit(73);
    if (mode === "http") return new Response(null, { status:503 });
    if (mode === "broken") return new Response("[{");
    if (mode === "empty") return Response.json([]);
    const row = { name:"Synthetic Glass Penguin", type_line:"Legendary Creature", cmc:3, color_identity:["U"],
      oracle_text:nd ? "Revised text." : "Draw a test marker.", game_changer:true, legalities:{commander:"legal"},
      prices:{usd:nd ? null : "1.99"}, privateTestField:"not retained" };
    const rows = [row,{ ...row, name:"Synthetic Snow Fox", game_changer:false, oracle_text:"Take an extra turn." }];
    if (mode === "invalid") rows.push({ ...row, name:"Malformed", color_identity:["Z"] });
    if (mode === "duplicate") rows.push(row);
    if (mode === "short") rows.pop();
    if (nd) return new Response(gzipSync(rows.map(x => JSON.stringify(x)).join("\n")));
    return Response.json(rows);
  };
}
// Wait for the mock to finish installing, including its dynamic built-in import.
writeFileSync(mock, "await (" + mockNetwork.toString() + ")();", "utf8");
let checks = 0;
function run(name,args,mode = "offline",ok = true,input = "") {
  const result = spawnSync(process.execPath, ["--import", pathToFileURL(mock).href, join(scripts, name + ".ts"), ...args],
    { cwd:project, encoding:"utf8", env:{ ...env, CASE:mode }, input, timeout:30000 });
  assert.equal(result.status,ok ? 0 : 1, name + " " + args.join(" ") + " " + mode + "\n" + result.stderr);
  checks++;
  return ok ? JSON.parse(result.stdout) : result.stderr;
}
try {
  const stats = run("cards",["stats"]);
  assert.equal(stats.status,"empty");
  assert.match(stats.offer,/Scryfall/);
  for (const args of [["lookup","Missing"],["search","Missing"],["bulk"],["bulk","--live","extra"]])
    run("cards",args,"offline",false);
  assert.equal(existsSync(join(project,".loam")),false);
  const bulk = ["bulk","--live"];
  run("cards",bulk,"foreign",false);
  assert.equal(existsSync(cache),false);
  assert.equal(run("cards",bulk,"seed").totalCards,2);
  const original = readFileSync(cache);
  assert.ok(!original.toString().includes("not retained"));
  assert.equal(run("cards",["lookup","Synthetic Glass Penguin"]).priceUsd,"1.99");
  const search = run("cards",["search","--color","U","marker"]);
  assert.equal(search.count,1);
  assert.equal(search.cards[0].commanderLegal,true);
  for (const error of ["broken","foreign","invalid","duplicate","empty","http","short"]) {
    run("cards",bulk,error,false);
    assert.deepEqual(readFileSync(cache),original);
    assert.deepEqual(readdirSync(join(project,".loam")),["cards.json"]);
  }
  assert.equal(run("cards",bulk,"refresh").updated,2);
  const card = run("cards",["lookup","Synthetic Glass Penguin"]);
  assert.equal(card.oracleText,"Revised text.");
  assert.equal(card.priceUsd,undefined);
  const rows = [{name:card.name,quantity:1,categories:["Commander"]},{name:"Synthetic Snow Fox",quantity:1,categories:["Draw"]}];
  run("deck",["save","Synthetic","--enrich"],"offline",true,JSON.stringify(rows));
  run("deck",["reopen","Synthetic"]);
  const result = run("bracket",["check","Synthetic"]);
  assert.equal(result.gameChangers.count,1);
  assert.equal(result.extraTurns.count,1);
  assert.equal(run("cards",["stats"]).totalCards,2);
  console.log(checks,"isolated commands passed. All HTTP responses simulated.");
} finally { rmSync(project,{ recursive:true,force:true }); }
