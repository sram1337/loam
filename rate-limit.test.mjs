// No network or desktop launches. Each test has its own project and OS temp root.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs, { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, test } from "node:test";
import { promisify } from "node:util";
import { collection } from "./.apm/skills/loam-deck-building/scripts/scryfall.ts";
import { showCards } from "./.apm/skills/loam-deck-building/scripts/showcard.ts";
import { scryfallRequest } from "./.apm/skills/loam-deck-building/scripts/lib/scryfall-rate.ts";

const api = "https://api.scryfall.com";
const cli = join(import.meta.dirname, ".apm", "skills", "loam-deck-building", "scripts", "scryfall.ts");
const open = ["--open", "--confirm-scryfall", "--"];
const run = promisify(execFile);

beforeEach(t => {
  const cwd = process.cwd();
  const root = mkdtempSync(join(tmpdir(), "loam-pacing-test-"));
  const vars = ["TMP", "TEMP", "TMPDIR"].map(name => [name, process.env[name]]);
  t.after(() => {
    process.chdir(cwd);
    for (const [name, value] of vars) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    rmSync(root, { recursive: true, force: true });
  });
  process.chdir(root);
  for (const [name] of vars) process.env[name] = root;
  assert.equal(tmpdir(), root);
  t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected fetch"));
});

test("offline collection and image previews don't touch the limiter", async () => {
  const result = await collection(["Synthetic A"]);
  assert.deepEqual(result.not_found, ["Synthetic A"]);
  const system = { platform: "linux", run: () => assert.fail("Unexpected launch") };
  assert.equal((await showCards(["Synthetic A"], system)).mode, "preview");
  await assert.rejects(showCards([...open, "Synthetic A", ""], system), /Invalid card name/);
  assert.deepEqual(readdirSync("."), []);
});

test("100 exact names yield two paced POSTs of 75 and 25", async t => {
  const batches = [], times = [];
  fetch.mock.mockImplementation(async (url, options) => {
    times.push(Date.now());
    assert.equal(url, api + "/cards/collection");
    assert.equal(options.method, "POST");
    assert.equal(options.headers["User-Agent"], "Loam/1.3.3");
    assert.equal(options.headers.Accept, "application/json");
    assert.equal(options.redirect, "error");
    const { identifiers } = JSON.parse(options.body);
    batches.push(identifiers.length);
    return Response.json({ data: [], not_found: identifiers });
  });
  const names = Array.from({ length: 100 }, (_, i) => "Synthetic " + i);
  assert.deepEqual((await collection(names, { live: true })).not_found, names);
  assert.deepEqual(batches, [75, 25]);
  t.diagnostic(`collection interval ${times[1] - times[0]} ms`);
  assert.ok(times[1] - times[0] >= 500);
});

test("concurrent CLI searches and named reads share one schedule", async t => {
  const mock = `globalThis.fetch = async url => {
    console.error(JSON.stringify([Date.now(), new URL(url).pathname]));
    return Response.json({data: [], name: "Synthetic", type_line: "Artifact", cmc: 1,
      color_identity: [], legalities: {commander: "legal"}});
  }`;
  const env = { TMP: tmpdir(), TEMP: tmpdir(), TMPDIR: tmpdir(), SystemRoot: process.env.SystemRoot };
  const calls = await Promise.all(["search", "card", "search"].map(async command => {
    const args = ["--import", "data:text/javascript," + encodeURIComponent(mock), cli, command, "--live", "Synthetic"];
    const { stderr } = await run(process.execPath, args, { env, timeout: 10_000 });
    return JSON.parse(stderr);
  }));
  assert.deepEqual(calls.map(x => x[1]), ["/cards/search", "/cards/named", "/cards/search"]);
  const times = calls.map(x => x[0]).sort((a, b) => a - b);
  const gaps = [times[1] - times[0], times[2] - times[1]];
  t.diagnostic(`cross-process intervals ${gaps.join(", ")} ms`);
  assert.ok(gaps.every(ms => ms >= 500));
});

test("requested image handoffs are paced and respect the general API interval", async t => {
  const times = [];
  const system = { platform: "linux", run(file, args, options) {
    times.push(Date.now());
    assert.equal(file, "xdg-open");
    assert.equal(options.shell, false);
    assert.equal(new URL(args[0]).pathname, "/cards/named");
    return { status: 0 };
  } };
  let first;
  await scryfallRequest(api + "/bulk-data", async () => { first = Date.now(); return new Response(); });
  assert.equal((await showCards([...open, "Synthetic A", "Synthetic B"], system)).mode, "open");
  assert.equal(times.length, 2);
  t.diagnostic(`general interval ${times[0] - first} ms, image interval ${times[1] - times[0]} ms`);
  assert.ok(times[0] - first >= 100);
  assert.ok(times[1] - times[0] >= 500);
});

test("one approved synthetic image handoff on Windows and macOS, with no retry on failure", async () => {
  const value = "Synthetic A & B";
  const expected = api + "/cards/named?exact=Synthetic%20A%20%26%20B&format=image&version=large";
  for (const platform of ["win32", "darwin"]) {
    const calls = [];
    const system = { platform, windowsRoot: "C:\\Windows", run(file, args, options) {
      calls.push({file,args,options});
      return {status:platform === "win32" ? 0 : 1};
    }};
    assert.equal((await showCards(["--",value], system)).mode,"preview");
    assert.equal(calls.length,0);
    const handoff=showCards([...open,value],system);
    if (platform==="win32") assert.equal((await handoff).mode,"open");
    else await assert.rejects(handoff,/Opener failed/);
    assert.equal(calls.length,1);
    assert.equal(calls[0].options.shell,false);
    assert.equal(calls[0].file,platform==="win32" ? "C:\\Windows\\System32\\rundll32.exe" : "/usr/bin/open");
    assert.deepEqual(calls[0].args,platform==="win32" ? ["C:\\Windows\\System32\\url.dll,FileProtocolHandler",expected] : [expected]);
  }
});

function beforeRename(t, hook) {
  const original = fs.renameSync;
  t.after(() => { fs.renameSync = original; syncBuiltinESMExports(); });
  fs.renameSync = (...args) => { hook(); return original(...args); };
  syncBuiltinESMExports();
}

test("a slow first timestamp write cannot shorten bulk or collection-to-image spacing", async t => {
  let writes = 0;
  beforeRename(t, () => {
    if ([1, 3].includes(++writes)) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 75);
  });
  const times = [];
  const bulk = () => scryfallRequest(api + "/bulk-data", async () => { times.push(Date.now()); return new Response(); });
  await bulk();
  await bulk();
  fetch.mock.mockImplementation(async () => {
    times.push(Date.now());
    return Response.json({ data: [], not_found: [{ name: "Synthetic A" }] });
  });
  const pending = collection(["Synthetic A"], { live: true });
  const system = { platform: "linux", run() { times.push(Date.now()); return { status: 0 }; } };
  await Promise.all([pending, showCards([...open, "Synthetic B"], system)]);
  assert.equal(times.length, 4);
  assert.equal(writes, 4);
  t.diagnostic(`slow writes: bulk gap ${times[1] - times[0]} ms, collection to image ${times[3] - times[2]} ms`);
  assert.ok(times[1] - times[0] >= 100);
  assert.ok(times[3] - times[2] >= 500);
});

test("a pending 429 can cancel a same-turn image launch before dispatch", async () => {
  fetch.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  const system = { platform: "linux", run: () => assert.fail("Launch during cooldown") };
  await Promise.all([
    assert.rejects(collection(["Synthetic A"], { live: true }), /429/),
    assert.rejects(showCards([...open, "Synthetic B"], system), /429/),
  ]);
  assert.equal(fetch.mock.callCount(), 1);
});

test("transient timestamp and cooldown failures retry local writes only", async t => {
  let writes = 0;
  beforeRename(t, () => {
    if ([1, 4].includes(++writes)) throw new Error("Transient write failure");
  });
  const times = [];
  const request = () => scryfallRequest(api + "/cards/named", async () => {
    times.push(Date.now());
    return new Response(null, { status: times.length === 2 ? 429 : 200 });
  });
  await request();
  await assert.rejects(request(), /429/);
  await assert.rejects(request(), /429/);
  assert.equal(writes, 5);
  assert.equal(times.length, 2);
  assert.ok(times[1] - times[0] >= 500);
});

async function assertBlockedInNewProcess() {
  const mock = "globalThis.fetch = () => process.exit(71)";
  const args = ["--import", "data:text/javascript," + encodeURIComponent(mock), cli, "card", "--live", "Synthetic"];
  const env = { TMP: tmpdir(), TEMP: tmpdir(), TMPDIR: tmpdir(), SystemRoot: process.env.SystemRoot };
  await assert.rejects(run(process.execPath, args, { env, timeout: 10_000 }), err => {
    assert.equal(err.code, 1);
    assert.match(err.stderr, /requests are blocked.*stale lock/);
    return true;
  });
}

test("persistent timing failure blocks other processes and preserves a simultaneous request error", async t => {
  beforeRename(t, () => { throw new Error("Synthetic write failure"); });
  const request = scryfallRequest(api + "/bulk-data", async () => { throw new Error("Synthetic API failure"); });
  await assert.rejects(request, err => {
    assert.ok(err instanceof AggregateError);
    assert.match(err.message, /requests are blocked.*stale lock/);
    assert.equal(err.errors[0].cause.message, "Synthetic write failure");
    assert.equal(err.errors[1].message, "Synthetic API failure");
    return true;
  });
  await assertBlockedInNewProcess();
});

test("persistent cooldown failure blocks other processes and reports Retry-After", async t => {
  let writes = 0;
  beforeRename(t, () => { if (++writes > 1) throw new Error("Synthetic write failure"); });
  const request = scryfallRequest(api + "/cards/named", async () =>
    new Response(null, { status: 429, headers: { "Retry-After": "75" } }));
  await assert.rejects(request, /429: wait 75s.*requests are blocked.*stale lock/);
  await assertBlockedInNewProcess();
});

const epoch = Date.UTC(2026, 2, 1);
for (const [header, seconds] of [[null, 30], ["1", 30], ["invalid", 30], ["75", 75], [new Date(epoch + 90_000).toUTCString(), 90]]) {
  test(`429 with Retry-After ${header} blocks API and image requests for ${seconds}s without retrying`, async t => {
    let now = epoch;
    t.mock.method(Date, "now", () => now);
    fetch.mock.mockImplementation(async () => new Response(null, { status: 429, headers: header ? { "Retry-After": header } : {} }));
    const request = () => collection(["Synthetic A"], { live: true });
    await assert.rejects(request(), /429/);
    now += seconds * 1000 - 1;
    await assert.rejects(request(), /429/);
    const system = { platform: "linux", run: () => assert.fail("Launch during cooldown") };
    await assert.rejects(showCards([...open, "Synthetic A"], system), /429/);
    assert.equal(fetch.mock.callCount(), 1);
    now++;
    fetch.mock.mockImplementation(async () => Response.json({ data: [], not_found: [{ name: "Synthetic A" }] }));
    await request();
    assert.equal(fetch.mock.callCount(), 2);
  });
}
