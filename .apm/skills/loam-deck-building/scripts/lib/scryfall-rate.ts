import { lstatSync, mkdirSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// https://scryfall.com/docs/api/rate-limits
function interval(path: string) {
  if (path === "/cards/manifest") return 6000;
  if (/^\/cards\/(collection|named|random|search)$/.test(path)) return 500;
  return 100;
}

type State = { next: number; cooldown: number };

function recovery(lock: string) {
  return `Scryfall requests are blocked. Stop all Loam commands and wait at least 30 seconds or any longer Retry-After before removing the stale lock directory and its contents: ${lock}`;
}

function persist(lock: string, file: string, { next, cooldown }: State) {
  const temp = join(lock, "time.json");
  const save = () => {
    writeFileSync(temp, JSON.stringify({ next, cooldown }), { flag: "wx", mode: 0o600 });
    renameSync(temp, file);
  };
  try { save(); }
  catch {
    // Retry only the local atomic write, never the operation that was dispatched.
    rmSync(temp, { force: true });
    save();
  }
}

// Share just two deadlines across CLI processes. Nothing inside the lock awaits
// a timer, an HTTP response or a launcher exit. Offline paths don't call this.
async function update(change: (state: State) => void) {
  const uid = process.getuid?.();
  const dir = join(tmpdir(), `loam-scryfall-${uid ?? "user"}`);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const info = lstatSync(dir);
  if (!info.isDirectory() || (uid !== undefined && (info.uid !== uid || (info.mode & 0o077)))) {
    throw new Error("Expected a private Scryfall rate-limit directory");
  }
  const lock = join(dir, "lock");
  for (let attempt = 0; ; attempt++) {
    try { mkdirSync(lock, { mode: 0o700 }); break; }
    catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      if (attempt >= 100) throw new Error(`Scryfall timing lock busy. ${recovery(lock)}`);
      await delay(20);
    }
  }
  let keepLock = false;
  try {
    const file = join(dir, "time.json");
    const stat = lstatSync(file, { throwIfNoEntry: false });
    if (stat && (!stat.isFile() || stat.nlink !== 1 || stat.size > 128)) throw new Error("Invalid Scryfall rate-limit file");
    const state: State = stat ? JSON.parse(readFileSync(file, "utf8")) : { next: 0, cooldown: 0 };
    if (![state.next, state.cooldown].every(n => Number.isSafeInteger(n) && n >= 0)) {
      throw new Error("Invalid Scryfall deadlines");
    }
    const { next, cooldown } = state;
    change(state);
    if (next !== state.next || cooldown !== state.cooldown) {
      try { persist(lock, file, state); }
      catch (err) {
        // A dispatch or 429 already happened. Other processes cannot safely use
        // the old deadlines, so leave the lock in place until manual recovery.
        keepLock = true;
        throw new Error(`Could not save Scryfall timing. ${recovery(lock)}`, { cause: err });
      }
    }
  } finally {
    if (!keepLock) rmdirSync(lock);
  }
}

async function dispatch<T>(path: string, start: () => T | Promise<T>): Promise<T> {
  for (;;) {
    let pending: Promise<T> | undefined;
    let wait = 0;
    try {
      await update(state => {
        const now = Date.now();
        if (state.cooldown > now) throw new Error(`Scryfall 429: wait ${Math.ceil((state.cooldown - now) / 1000)}s before trying again`);
        wait = state.next - now;
        if (wait > 0) return;
        // Promise.try starts immediately. Stamp *after* dispatch so even slow
        // filesystem writes cannot shorten the interval between requests.
        pending = Promise.try(start);
        state.next = Date.now() + interval(path) + 1;
      });
    } catch (err) {
      if (!pending) throw err;
      // The action already started. Observe its result even if persistence failed.
      const message = `A request may already have been sent. Do not retry automatically. ${(err as Error).message}`;
      try { await pending; }
      catch (failure) { throw new AggregateError([err, failure], `${message} ${(failure as Error).message}`); }
      throw new Error(message, { cause: err });
    }
    if (pending) return pending;
    await delay(wait);
  }
}

export function scryfallRequest(url: string, send: () => Promise<Response>) {
  const { origin, pathname } = new URL(url);
  async function request() {
    const response = await send();
    if (response.status === 429) await scryfallCooldown(response.headers.get("Retry-After"));
    return response;
  }
  // Direct bulk files have no API rate limit.
  return origin === "https://api.scryfall.com" ? dispatch(pathname, request) : request();
}

// The system handler's HTTP response is not visible here.
export function launchScryfallImage<T>(start: () => T | Promise<T>) {
  return dispatch("/cards/named", start);
}

async function scryfallCooldown(retryAfter: string | null): Promise<never> {
  const now = Date.now();
  const value = retryAfter?.trim() ?? "";
  const retry = /^\d+$/.test(value) ? now + Number(value) * 1000 : Date.parse(value);
  const deadline = Math.max(now + 30_000, Number.isSafeInteger(retry) ? retry : 0);
  const message = `Scryfall 429: wait ${Math.ceil((deadline - now) / 1000)}s before trying again`;
  try { await update(state => { state.cooldown = Math.max(state.cooldown, deadline); }); }
  catch (err) { throw new Error(`${message}. ${(err as Error).message}`, { cause: err }); }
  throw new Error(message);
}
