// Explicit Pi -e opt-in only. Observes tool events; never executes a command or writes a file.
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { createHash } from "node:crypto";
import { lstatSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { decksDir, localDeckDir, optionalText, validateDeck } from "../lib/local-deck.ts";
import { detect } from "../primer-drift.ts";

const scripts = fileURLToPath(new URL("../", import.meta.url));
// Filter unrelated tools lexically. Only then let the shared resolver check real directories.
const legacy = process.env.LOAM_DECKS_DIR === undefined ? resolve("decks") : undefined;
const files = ["decklist.json", "primer.md", "scratchpad.md", "todos.md"];
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const block = (reason: string) => ({ block: true, reason: `Loam: ${reason}` });
const consult = "Read this deck's current decklist.json in full or reopen it first. Check cards.ts for Oracle text before making card claims.";
const finish = "Reopen, verify, review drift, bind, then wrap --reviewed with scratchpad, todos and summary. Report unfinished work if not authorized.";

type Action = "read" | "reopen" | "save" | "replace" | "swap" | "notes" | "verify" | "bind" | "wrap" | "protected";
type Target = { id: string; action: Action; path?: string };

// Only the documented, literal Node command at the start of a Pi tool call. Not a shell parser.
function target(tool: string, input: Record<string, unknown>, cwd: string): Target | undefined {
  if (tool === "bash" || tool === "powershell") {
    if (typeof input.command !== "string") return;
    const line = input.command.trim().split(/\r?\n/, 1)[0];
    if (!/^node(?:\.exe)?\s/i.test(line)) return;
    const [, file, verb, ...args] = Array.from(line.matchAll(/"([^"]*)"|'([^']*)'|([^\s"'<>|;&]+)/g), m => m[1] ?? m[2] ?? m[3]);
    if (!file || !verb) return;
    const script = relative(scripts, resolve(cwd, file));
    if (script === "deck-verify.ts") return { action: "verify", id: verb };
    const id = args.find(a => !a.startsWith("--"));
    if (!id) return;
    if (script === "primer-drift.ts" && verb === "bind") return { action: "bind", id };
    if (script !== "deck.ts") return;
    switch (verb) {
      case "save": return { action: args.includes("--replace") ? "replace" : "save", id };
      case "reopen": case "swap": case "notes": case "wrap": return { action: verb, id };
    }
    return;
  }
  if (!["read", "edit", "write"].includes(tool) || typeof input.path !== "string") return;
  const path = resolve(cwd, input.path.replace(/^@/, ""));
  const name = basename(path).toLowerCase();
  const secret = /^\.env(?:\.|$)/.test(name);
  if (!secret && !files.includes(name)) return;
  const dir = dirname(path);
  if (relative(decksDir, dirname(dir))) {
    if (!legacy || relative(legacy, dirname(dir))) return;
    // A generic decks/ folder alone doesn't establish a legacy Loam project.
    if (!lstatSync(join(dir, "decklist.json"), { throwIfNoEntry: false })) return;
  }
  const id = basename(dir);
  if (secret) return { action: "protected", id };
  if (tool === "read") return name === "decklist.json" ? { action: "read", id, path } : undefined;
  return { action: name === "decklist.json" ? "replace" : "notes", id, path };
}

function snapshot(dir: string) {
  const text = optionalText(join(dir, "decklist.json"));
  if (!text) throw new Error("Missing decklist");
  const cards = validateDeck(JSON.parse(text));
  return { text, cards, revision: digest(text) };
}

type RecordState = { read?: string; partial?: string; lines?: number; verified?: string; bound?: string; pending?: boolean };

export default function loamGuard(pi: ExtensionAPI) {
  const decks = new Map<string, RecordState>();
  const checking = new Map<string, string>();
  pi.on("session_start", () => { decks.clear(); checking.clear(); });
  pi.on("tool_execution_end", event => { checking.delete(event.toolCallId); });

  pi.on("tool_call", (event, ctx) => {
    const t = target(event.toolName, event.input, ctx.cwd);
    if (!t || t.action === "save" || t.action === "read" || t.action === "reopen") return;
    if (t.action === "protected") return block("Keep secret files out of deck work.");
    try {
      const dir = localDeckDir(decksDir, t.id);
      if (t.path && (relative(dir, dirname(t.path)) || !files.includes(basename(t.path)))) {
        return block("Use the resolved deck folder and canonical file names.");
      }
      if (t.path) {
        const file = lstatSync(t.path, { throwIfNoEntry: false });
        if (file && (!file.isFile() || file.nlink !== 1)) return block("Use regular, unlinked deck files.");
        if (!file && t.action === "replace") return block("Create a new deck with deck.ts save.");
      }
      const state = decks.get(dir);
      if (!state?.read && t.action !== "verify") return block(consult);
      const { revision } = snapshot(dir);
      if (t.action === "verify") {
        checking.set(event.toolCallId, revision);
        if (state) state.verified = undefined;
        return;
      }
      if (state?.read !== revision) return block(consult);
      if (t.action !== "bind" && t.action !== "wrap") return;
      if (state.verified !== revision) return block("Run deck-verify.ts successfully for this revision before binding or wrapping.");
      const report = detect(t.id, decksDir);
      if (report.stale_refs.length) return block("Review primer-drift.ts and correct stale references before binding or wrapping.");
      if (t.action === "wrap" && (report.hash_status !== "match" || state.bound !== revision + digest(optionalText(join(dir, "primer.md")) ?? ""))) {
        return block("Review the current list and primer, then run primer-drift.ts bind and recheck drift before wrapping.");
      }
    } catch {
      if (t.action !== "verify") return block("Cannot safely resolve this deck or its notes. Reopen and inspect the error; do not recreate a missing deck.");
    }
  });

  pi.on("tool_result", (event, ctx) => {
    if (event.isError) return;
    const t = target(event.toolName, event.input, ctx.cwd);
    if (!t || t.action === "protected") return;
    try {
      const dir = localDeckDir(decksDir, t.id);
      if (t.path && relative(dir, dirname(t.path))) return;
      const state: RecordState = decks.get(dir) ?? {};
      decks.set(dir, state);
      const output = event.content.find(c => c.type === "text")?.text ?? "";
      if (t.action === "read" || t.action === "reopen" || t.action === "verify") {
        const { revision, text, cards } = snapshot(dir);
        if (t.action === "verify") {
          const report = JSON.parse(output);
          if (checking.get(event.toolCallId) === revision && report.deck === t.id && report.verdict === "PASS") state.verified = revision;
        } else if (t.action === "reopen") {
          const report = JSON.parse(output);
          if (report.dir === dir && JSON.stringify(report.cards) === JSON.stringify(cards)) state.read = revision;
        } else {
          // A truncated read counts only after contiguous chunks match the same revision.
          const lines = text.trimEnd().split(/\r?\n/);
          const start = Number(event.input.offset ?? 1) - 1;
          if (state.partial !== revision) { state.partial = revision; state.lines = 0; }
          if (start < 0 || start > (state.lines ?? 0)) return;
          let end = start;
          for (const line of output.trimEnd().split(/\r?\n/)) {
            if (line !== lines[end]) break;
            end++;
          }
          state.lines = Math.max(state.lines ?? 0, end);
          if (state.lines === lines.length) state.read = revision;
        }
        return;
      }
      if (t.action === "wrap") {
        const report = JSON.parse(output);
        if (report.folder === basename(dir) && report.hash === detect(t.id, decksDir).current_hash) state.pending = false;
        return;
      }
      state.pending = true;
      if (t.action === "bind") {
        const report = JSON.parse(output);
        if (report.deck === basename(dir) && report.hash === detect(t.id, decksDir).current_hash) {
          state.bound = snapshot(dir).revision + digest(optionalText(join(dir, "primer.md")) ?? "");
        }
      }
      if (["save", "swap", "replace"].includes(t.action)) {
        state.read = state.verified = state.partial = state.bound = undefined;
      }
    } catch {
      // Missing, malformed or truncated evidence cannot grant a new consultation or PASS.
    }
  });

  function outstanding() { return [...decks].filter(([, s]) => s.pending).map(([dir]) => basename(dir)); }
  pi.on("agent_end", (_event, ctx) => {
    const pending = outstanding();
    if (pending.length && ctx.hasUI) ctx.ui.notify(`Loam: wrap pending for ${pending.join(", ")}. ${finish}`, "warning");
  });
  pi.registerCommand("loam-guard", {
    description: "Show Loam deck consultation and wrap reminders for this session",
    handler: async (_args, ctx) => {
      const rows = [...decks].map(([dir, state]) => {
        let current = false;
        try { current = state.read === snapshot(dir).revision; } catch { /* Missing deck. */ }
        return `${basename(dir)}: ${current ? "read" : "reread required"}${state.pending ? "; wrap pending" : ""}`;
      });
      ctx.ui.notify(["Loam guard active. Check Oracle text before recommendations.", ...rows].join("\n"), "info");
    },
  });
}
