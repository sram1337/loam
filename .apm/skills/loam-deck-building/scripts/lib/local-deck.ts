import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { partitionArchidektCards, type Category } from "./archidekt-zones.ts";

const project = process.cwd();
const skill = fileURLToPath(new URL("../../", import.meta.url));
const override = process.env.LOAM_DECKS_DIR;
export const decksDir = resolve(project, override ?? "mtg/decks");

function inside(root: string, path: string) {
  const rel = relative(root, path);
  return !isAbsolute(rel) && rel !== ".." && !rel.startsWith(".." + sep);
}

function projectPath(path: string) {
  if (!inside(project, path) || inside(skill, path)) throw new Error(`Expected a project path outside the installed skill: ${path}`);
}

// Check ancestors too: a safe-looking deck name can otherwise traverse a linked mtg/.
function directory(path: string): boolean {
  if (path === project || path === dirname(path)) return true;
  if (!directory(dirname(path))) return false;
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat) return false;
  if (!stat.isDirectory()) throw new Error(`Expected real directory (no symlinks): ${path}`);
  return true;
}

function regular(path: string): boolean {
  if (!directory(dirname(path))) return false;
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (!stat) return false;
  if (!stat.isFile() || stat.nlink !== 1) throw new Error(`Expected regular, unlinked file: ${path}`);
  return true;
}

export function readText(source: string | number) {
  return new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(source));
}

export function optionalText(path: string): string | null {
  return regular(path) ? readText(path) : null;
}

// Refuse numeric data that would silently become null or lose integer precision on writeback.
export function parseJson(text: string): unknown {
  return JSON.parse(text, (_, value) => {
    if (typeof value === "number" && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
      throw new Error("Expected finite JSON numbers and safe integers; supply oversized identifiers as strings");
    }
    return value;
  });
}

function portable(name: string) {
  if (!name || name !== name.trim() || /[. ]$|[<>:"/\\|?*\x00-\x1f\x7f]/.test(name) ||
      /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(\.|$)/i.test(name)) {
    throw new Error("Expected a portable deck folder name or numeric Archidekt ID");
  }
}

export function deckRoots(root: string) {
  const base = resolve(root);
  if (base !== decksDir) {
    directory(base);
    return [base]; // Explicit JS reader root, no implicit second location.
  }
  if (override !== undefined && !override.trim()) throw new Error("LOAM_DECKS_DIR must be nonempty");
  const roots = override === undefined ? [base, join(project, "decks")] : [base];
  roots.forEach(projectPath);
  roots.forEach(directory);
  return roots;
}

/** Resolve an existing deck, or return a *candidate* for save/sync. Never create on lookup. */
export function localDeckDir(root: string, identifier: string): string {
  portable(identifier);
  const numeric = /^\d+$/.test(identifier);
  const matches = new Set<string>();
  const roots = deckRoots(root);
  const fold = (name: string) => name.normalize().toLowerCase();
  for (const base of roots) {
    if (!directory(base)) continue;
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      const named = fold(entry.name) === fold(identifier);
      if (!named && (!numeric || !entry.isDirectory())) continue;
      const dir = join(base, entry.name);
      if (!directory(dir)) continue;
      const marker = optionalText(join(dir, ".archidekt-id"))?.trim();
      if (!named && marker !== identifier) continue;
      portable(entry.name);
      if (marker !== undefined && (!/^\d+$/.test(marker) || (numeric && marker !== identifier))) {
        throw new Error(`Invalid or conflicting .archidekt-id in ${dir}`);
      }
      matches.add(dir);
    }
  }
  if (matches.size > 1) throw new Error(`Ambiguous deck folder name or ID: ${identifier}`);
  const dir = [...matches][0] ?? join(roots[0], identifier);
  if (roots[0] === decksDir) projectPath(dir);
  regular(join(dir, "decklist.json"));
  return dir;
}

export type DeckRow = Record<string, unknown> & { name: string; quantity: number; categories: string[] };

function label(value: unknown) {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateDeck(value: unknown): DeckRow[] {
  if (!Array.isArray(value)) throw new Error("Invalid decklist: expected a raw array");
  let copies = 0;
  for (const [i, row] of value.entries()) {
    if (!row || !label(row.name) || /[\x00-\x1f\x7f\u2028\u2029]/.test(row.name) ||
        !Number.isSafeInteger(row.quantity) || row.quantity <= 0 ||
        !Array.isArray(row.categories) || !row.categories.every(label)) {
      throw new Error(`Invalid decklist row ${i + 1}: expected name, positive safe-integer quantity and categories`);
    }
    copies += row.quantity;
    if (!Number.isSafeInteger(copies)) throw new Error("Invalid decklist: total quantity exceeds safe integer range");
  }
  return value;
}

export function readDeck(root: string, identifier: string): DeckRow[] {
  const path = join(localDeckDir(root, identifier), "decklist.json");
  const text = optionalText(path);
  if (text === null) throw new Error(`No decklist.json at ${path}`);
  return validateDeck(parseJson(text));
}

function metadata(dir: string) {
  const text = optionalText(join(dir, "archidekt.json"));
  return text === null ? undefined : parseJson(text) as { categories?: Category[]; loamZones?: string };
}

/** Re-evaluate current labels, never copy derived exclusion flags onto editable rows. */
export function localZones(dir: string, cards: DeckRow[]) {
  return partitionArchidektCards(cards, metadata(dir)?.categories);
}

/** Old sync used separate reserves. New sync snapshots are never a second source of rows. */
export function legacyReserves(dir: string, cards: DeckRow[]) {
  const zones = partitionArchidektCards(cards);
  const embedded = metadata(dir)?.loamZones === "embedded";
  function extra(zone: "sideboard" | "maybeboard") {
    if (embedded || zones[zone].length) return [];
    const text = optionalText(join(dir, zone + ".json"));
    return text === null ? [] : validateDeck(parseJson(text));
  }
  return { sideboard: extra("sideboard"), maybeboard: extra("maybeboard") };
}

/** Preflight every destination, then stage complete files before per-file atomic renames. */
export function writeFiles(files: Record<string, string>, createDir?: string) {
  for (const path of Object.keys(files)) {
    projectPath(path);
    regular(path);
  }
  if (createDir) {
    projectPath(createDir);
    if (directory(createDir)) throw new Error(`Deck already exists: ${basename(createDir)}`);
    mkdirSync(dirname(createDir), { recursive: true });
    mkdirSync(createDir);
  }
  const staged = new Map<string, string>();
  try {
    for (const [path, contents] of Object.entries(files)) {
      mkdirSync(dirname(path), { recursive: true });
      const tmp = join(dirname(path), `.loam-${randomUUID()}.tmp`);
      writeFileSync(tmp, contents, { flag: "wx", mode: 0o600 });
      staged.set(path, tmp);
    }
    for (const [path, tmp] of staged) renameSync(tmp, path);
  } finally {
    for (const tmp of staged.values()) rmSync(tmp, { force: true });
  }
  return Object.keys(files);
}
