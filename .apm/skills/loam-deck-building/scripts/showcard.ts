import { spawn } from "node:child_process";
import { win32 } from "node:path";
import { launchScryfallImage } from "./lib/scryfall-rate.ts";

type LaunchResult = { status: number | null; error?: Error };
type System = {
  platform: string;
  windowsRoot?: string;
  run: (file: string, args: string[], options: { shell: false; stdio: "ignore" }) =>
    LaunchResult | Promise<LaunchResult>;
};

function opener(system: System): [string, ...string[]] {
  if (system.platform === "darwin") return ["/usr/bin/open"];
  if (system.platform === "linux") return ["xdg-open"];
  if (system.platform === "win32" && system.windowsRoot) {
    const dir = win32.join(system.windowsRoot, "System32");
    return [win32.join(dir, "rundll32.exe"), win32.join(dir, "url.dll") + ",FileProtocolHandler"];
  }
  throw new Error("System opener unavailable. Use the preview URLs manually.");
}

export async function showCards(argv: string[], system: System = {
  platform: process.platform,
  windowsRoot: process.platform === "win32" ? process.env.SystemRoot : undefined,
  run: (file, args, options) => new Promise<LaunchResult>(resolve => {
    const child = spawn(file, args, options);
    child.once("error", error => resolve({ status: null, error }));
    child.once("close", status => resolve({ status }));
  }),
}) {
  const args = [...argv];
  const open = args[0] === "--open" && args[1] === "--confirm-scryfall";
  if (open) args.splice(0, 2);
  if (args[0] === "--") args.shift();
  else if (args.some(arg => arg.startsWith("-"))) {
    throw new Error("Invalid options. Preview first. Only with permission to send names to Scryfall via the system handler, prefix --open --confirm-scryfall. Use -- before literal names.");
  }
  if (!args.length) throw new Error("Provide one or more exact card names, one per argument.");
  const cards = args.map(name => {
    if (!name.trim() || /\p{Cc}/u.test(name)) throw new Error("Invalid card name: blank or control character.");
    const exact = encodeURIComponent(name).replace(/[!'()*]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
    return { name, url: `https://api.scryfall.com/cards/named?exact=${exact}&format=image&version=large` };
  });
  if (open) {
    const [file, ...prefix] = opener(system);
    for (const [i, card] of cards.entries()) {
      const result = await launchScryfallImage(() =>
        system.run(file, [...prefix, card.url], { shell: false, stdio: "ignore" }));
      if (result.error || result.status !== 0) {
        throw new Error(`Opener failed for card ${i + 1}; earlier requests may have opened. Use preview for links.`);
      }
    }
  }
  return { mode: open ? "open" : "preview", cards };
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(await showCards(process.argv.slice(2))));
  } catch (error) {
    console.log(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    process.exitCode = 1;
  }
}
