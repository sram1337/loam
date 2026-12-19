// No browser, installed account, network service or model. All test data is synthetic.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
const root = join(import.meta.dirname, ".apm/skills/loam-deck-building");
const scripts = join(root,"scripts");
const run = (dir, name, args, {mode="offline", ok=true, input=""}={}) => {
  const mock=join(dir,"mock.mjs");
  writeFileSync(mock,"("+fake.toString()+")()");
  const env={...process.env, HOME:dir, USERPROFILE:dir, APPDATA:dir, LOCALAPPDATA:dir, TMP:dir,TEMP:dir,TMPDIR:dir,MODE:mode};
  for(const key of ["NODE_OPTIONS","NODE_PATH","LOAM_DECKS_DIR"]) delete env[key];
  const p=spawnSync(process.execPath,["--import",pathToFileURL(mock).href,join(scripts,name+".ts"),...args],{cwd:dir,env,input,encoding:"utf8",timeout:12000});
  assert.equal(p.status,ok?0:1,p.stderr||p.stdout);
  return ok?JSON.parse(p.stdout):p.stderr;
};
function fake(){
  const mode=process.env.MODE;
  let count=0;
  process.on("exit",()=>{ if(count!==(mode==="offline"?0:1))process.exitCode=90; });
  globalThis.fetch=async(url,options)=>{
    count++;
    if(mode==="offline"||url!=="https://archidekt.com/api/decks/4242/"||options.method!=="GET"||
       options.headers.Authorization||options.redirect!=="error"||options.body)process.exit(91);
    if(mode==="unavailable")return new Response("untrusted diagnostic",{status:503});
    const row=(id,name,categories,quantity=1)=>({id,quantity,categories,notes:"unrequested note",
      card:{id:id+100,prices:{tcg:2.5},oracleCard:{name,cmc:1,types:["Creature"]}}});
    return Response.json({id:mode==="mismatch"?4343:4242,name:"Synthetic",deckFormat:3,
      categories:[{id:1,name:"Hidden",includedInDeck:false},{id:2,name:"Unpriced",includedInPrice:false}],
      cards:[row(1,"Online Leader",["Commander"]),row(2,"Spare",["Maybeboard"]),row(3,"Online Accelerator",["Ramp"],2),
        row(4,"Excluded",["Ramp","Hidden"]),row(5,"Free",["Unpriced"]),row(6,"Reserve",["Sideboard"])]});
  };
}
function isolated(t){
  const dir=mkdtempSync(join(tmpdir(),"loam-candidate-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true,maxRetries:4}));return dir;
}
test("All 426 ratings match the bidirectional index, including the one unexplained pair", async t=>{
 const {matrix,lookup}=await import("./.apm/skills/loam-deck-building/scripts/mechanics.ts");
 const rows=matrix(), indexed=[];
 const table=readFileSync(join(root,"mtg/knowledge/mechanic-index.md"),"utf8");
 for(const [,a,bs] of table.matchAll(/^\| ([\w-]+) \| ([\w, -]+) \|\r?$/gm)){
   if(a!=="Mechanic"&&a!=="---")for(const b of bs.split(", "))indexed.push(a+"+"+b);
 }
 const edges=rows.flatMap(({mechanics:[a,b]})=>[a+"+"+b,b+"+"+a]);
 assert.deepEqual(indexed.sort(),edges.sort());
 assert.equal(new Set(edges).size,852);
 assert.equal(new Set(rows.flatMap(r=>r.mechanics)).size,85);
 assert.deepEqual(rows.filter(r=>!r.why).map(r=>r.mechanics),[["first-strike","indestructible"]]);
 assert.deepEqual(["strong","moderate","anti-synergy","none"].map(k=>rows.filter(x=>x.rating===k).length),[155,258,12,1]);
 assert.deepEqual(lookup(["etb","blink"]),lookup(["blink","etb"]));
 assert.deepEqual(lookup(["synthetic"]).unknown,["synthetic"]);
 const row=run(isolated(t),"mechanics",["blink","etb"]).pairs[0];
 assert.equal(row.rating,"strong");assert.match(row.why,/retrigger/i);
});
test("Rules find subrules, terms, pagination and encoding without reading outside the supplied project",t=>{
 const dir=isolated(t),file="Synthetic Rules.txt";
 const input="\ufeffTest edition effective today\r\n\r\n"+Array.from({length:15},(_,i)=>"117."+i+". Marker "+i).join("\r\n\r\n")+"\r\n\r\n117.3a Related.\r\n\r\n117.31. Other.";
 writeFileSync(join(dir,file),input);
 const page=run(dir,"rules",[file,"117.3"]);
 assert.deepEqual(page.items.map(r=>r.number),["117.3","117.3a"]);
 assert.match(page.edition,/effective today/);
 assert.equal(run(dir,"rules",[file,"marker"]).next,12);
 assert.equal(run(dir,"rules",["-","marker","12"],{input}).items.length,3);
 for(const invalid of ["../other.txt","other.bin"]) run(dir,"rules",[invalid,"117"],{ok:false});
});
test("Explicit online scoring uses the fresh revision and preserves all local data",t=>{
 const dir=isolated(t),folder=join(dir,"mtg/decks/Local");
 mkdirSync(folder,{recursive:true});
 const list=JSON.stringify([{name:"Local Leader",quantity:1,categories:["Commander"]}]);
 writeFileSync(join(folder,"decklist.json"),list);
 writeFileSync(join(folder,".archidekt-id"),"4242");
 writeFileSync(join(folder,"primer.md"),"Unsynced changes");
 const before=readdirSync(folder);
 const local=run(dir,"scorecard",["4242"]);
 assert.equal(local.source,"local");assert.equal(local.commander,"Local Leader");
 const args=["--archidekt","4242","--live"];
 const online=run(dir,"scorecard",args,{mode:"online"});
 assert.equal(online.source,"archidekt");assert.equal(online.deck_id,"4242");
 assert.equal(online.commander,"Online Leader");assert.equal(online.total_cards,4);
 assert.equal(online.excluded_count,1);assert.equal(online.maybeboard_count,1);
 assert.equal(online.sideboard_count,1);assert.equal(online.price_excluded_count,1);
 assert.equal(online.scorecard.find(r=>r.category==="ramp").count,2);
 assert.doesNotMatch(JSON.stringify(online),/Local Leader|unrequested note|Unsynced changes/);
 for(const mode of ["mismatch","unavailable"])assert.doesNotMatch(run(dir,"scorecard",args,{mode,ok:false}),/untrusted diagnostic|Local Leader/);
 for(const invalid of [["--archidekt","4242"],["--archidekt","text","--live"],[...args,"--other"],["--archidekt","0","--live","--auth-vault"]])
   run(dir,"scorecard",invalid,{ok:false});
 assert.deepEqual(readdirSync(folder),before);
 assert.equal(readFileSync(join(folder,"decklist.json"),"utf8"),list);
 assert.equal(readFileSync(join(folder,"primer.md"),"utf8"),"Unsynced changes");
});
test("Link preview preserves encoding and cannot trigger a launch",t=>{
 const result=run(isolated(t),"showcard",["--","Synthetic A & B"]);
 assert.equal(result.mode,"preview");
 assert.equal(result.cards[0].url,"https://api.scryfall.com/cards/named?exact=Synthetic%20A%20%26%20B&format=image&version=large");
});
