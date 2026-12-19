import { VaultFailure } from './archidekt-store.mjs';

// Only controlled validation and service diagnostics may cross the command boundary.
export class ArchidektFailure extends Error {}

import type { CardEntry } from '../cards.ts';
import type { PricedPrinting } from './card-prices.ts';

export function positive(value: unknown, what: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new ArchidektFailure(`Expected positive safe integer ${what}`);
  }
  return value;
}

export function decimal(text: string, what = 'deck ID') {
  if (!/^[1-9]\d*$/.test(text)) throw new ArchidektFailure(`Expected numeric ${what}`);
  return positive(Number(text), what);
}

export function label(value: unknown, what = 'name'): string {
  if (typeof value !== 'string' || !value.trim() || /[\x00-\x1f\x7f]/.test(value)) {
    throw new ArchidektFailure(`Invalid ${what}`);
  }
  return value;
}

export function labels(value: unknown): string[] {
  if (!Array.isArray(value)) throw new ArchidektFailure('Expected categories array');
  return value.map(item => label(item, 'category'));
}

export const key = (s: string) => s.trim().toLowerCase();

export async function cli(run: (argv: string[]) => Promise<unknown>) {
  try { console.log(JSON.stringify(await run(process.argv.slice(2)), null, 2)); }
  catch (error) {
    console.error(JSON.stringify({ error: error instanceof ArchidektFailure || error instanceof VaultFailure
      ? error.message : 'Archidekt operation failed. Check the command arguments and local deck files.' }));
    process.exitCode = 1;
  }
}

// Fixed origin. Don't forward authorization to redirects, include server error
// bodies in diagnostics, or automatically repeat mutations after a failure.
export async function request(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown, token?: string) {
  const response = await fetch(`https://archidekt.com/api/${path}`, {
    method, redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: {
      Accept: 'application/json', 'User-Agent': 'Loam/1.3.3',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `JWT ${token}` } : {}),
    },
    body: JSON.stringify(body),
  }).catch(() => { throw new ArchidektFailure(`Archidekt ${method} transport failure`); });
  if (!response.ok) throw new ArchidektFailure(`Archidekt ${method} failed (HTTP ${response.status})`);
  if (method === 'DELETE' || response.status === 204) return null;
  try { return await response.json(); }
  catch { throw new ArchidektFailure('Expected JSON response from Archidekt'); }
}

type Printing = PricedPrinting;

export interface Settings {
  modifier?: string;
  customCmc?: number | null;
  companion?: boolean;
  flippedDefault?: boolean | null;
  label?: string;
}

export interface ArchidektDeckCard extends Settings {
  id: number;
  quantity: number;
  categories: string[];
  card: Printing;
  notes?: string | null;
}

interface RemoteDeck {
  id: number;
  name: string;
  owner?: { username?: string };
  deckFormat: number;
  description?: string | null;
  categories: { id: number; name: string; isPremier?: boolean; includedInDeck?: boolean; includedInPrice?: boolean }[];
  cards: ArchidektDeckCard[];
  customCards?: unknown[];
  intentionallySkippedCardData?: boolean;
}

export function settings(row: Record<string, unknown> | Settings): Settings {
  const { modifier, customCmc, companion, flippedDefault, label: color } = row;
  if (modifier !== undefined) label(modifier, 'modifier');
  if ((customCmc != null && (typeof customCmc !== 'number' || !Number.isFinite(customCmc) || customCmc < 0)) ||
      (companion !== undefined && typeof companion !== 'boolean') ||
      (flippedDefault != null && typeof flippedDefault !== 'boolean') ||
      (color !== undefined && typeof color !== 'string')) throw new ArchidektFailure('Invalid card settings');
  return { modifier: modifier as string | undefined, customCmc, companion, flippedDefault, label: color };
}

export function printing(card: Printing) {
  const cardId = positive(card?.id, 'printing ID');
  return {
    name: label(card.oracleCard?.name), cardId, archidektId: cardId,
    scryfallUid: card.uid == null ? undefined : label(card.uid, 'printing UID'),
    set: card.edition?.editioncode, collectorNumber: card.collectorNumber,
    printing: {
      id: cardId, uid: card.uid, tcgProductId: card.tcgProductId, collectorNumber: card.collectorNumber,
      edition: card.edition && { editioncode: card.edition.editioncode }, options: card.options,
      oracleCard: {
        name: card.oracleCard.name, cmc: card.oracleCard.cmc,
        types: card.oracleCard.types, superTypes: card.oracleCard.superTypes,
        faces: card.oracleCard.faces?.map(face => ({ types: face.types })),
      },
      prices: card.prices && { tcg: card.prices.tcg, tcgfoil: card.prices.tcgfoil },
    },
  };
}

export async function fetchDeck(id: string, token?: string): Promise<RemoteDeck> {
  const number = decimal(id);
  const d: RemoteDeck = await request('GET', `decks/${number}/`, undefined, token);
  if (d?.id !== number || !Array.isArray(d.cards) || !Array.isArray(d.categories) ||
      !Number.isSafeInteger(d.deckFormat) || d.deckFormat < 0 ||
      (d.description != null && typeof d.description !== 'string')) throw new ArchidektFailure('Invalid or mismatched deck response');
  label(d.name, 'deck name');
  if (d.intentionallySkippedCardData || (d.customCards != null && (!Array.isArray(d.customCards) || d.customCards.length))) {
    throw new ArchidektFailure('Cannot safely process skipped or custom cards');
  }
  const seen = new Set<number>();
  for (const item of d.cards) {
    const relation = positive(item?.id, 'relation ID');
    if (seen.has(relation)) throw new ArchidektFailure('Duplicate relation ID');
    seen.add(relation);
    positive(item.quantity, 'quantity');
    labels(item.categories);
    printing(item.card);
    settings(item);
  }
  for (const category of d.categories) {
    positive(category?.id, 'category ID');
    label(category.name, 'category');
  }
  return d;
}

export async function searchPrinting(name: string) {
  label(name);
  const result = await request('GET', `cards/v2/?name=${encodeURIComponent(name)}&formatLegality=3&unique`);
  const matches: Printing[] = result?.results?.filter((card: Printing) =>
    typeof card?.oracleCard?.name === 'string' && key(card.oracleCard.name) === key(name));
  if (matches?.length !== 1) throw new ArchidektFailure(`No unique exact printing match; specify a verified cardId`);
  return printing(matches[0]);
}

/** Name-only fallback. Explicit printing IDs are handled separately and never replaced. */
export async function resolveArchidektId(name: string, db: Map<string, CardEntry>, deckCards: ArchidektDeckCard[]) {
  label(name);
  const ids = new Set(deckCards.filter(row => key(row.card.oracleCard.name) === key(name)).map(row => row.card.id));
  if (ids.size > 1) throw new ArchidektFailure(`Multiple printings; specify cardId`);
  const id = [...ids][0] ?? db.get(name)?.archidektId;
  return id == null ? (await searchPrinting(name)).cardId : positive(id, 'printing ID');
}
