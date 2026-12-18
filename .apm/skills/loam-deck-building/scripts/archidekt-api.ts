import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { loadCardDb } from './cards.ts';
import {
  ArchidektFailure, cli, decimal, fetchDeck, key, label, labels, positive, request, resolveArchidektId, settings,
  type ArchidektDeckCard, type Settings,
} from './lib/archidekt.ts';
import { consentOptions, login, offline, uncertain } from './lib/archidekt-write.ts';

type Selector = { name: string; cardId?: number };
type Addition = Selector & Settings & { categories: string[]; quantity: number };
type Change = Selector & { categories?: string[]; quantity?: number };
type CardIntent = { kind: 'cards'; add: Addition[]; change: Change[] };
type Intent = CardIntent |
  { kind: 'metadata'; fields: { deckFormat?: number; description?: string } } |
  { kind: 'category'; name: string; fields: { isPremier?: boolean; includedInDeck?: boolean; includedInPrice?: boolean } | null };

function object(value: unknown, allowed: string[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !Object.keys(value).length ||
      Object.keys(value).some(k => !allowed.includes(k))) throw new ArchidektFailure(`Expected object with only: ${allowed.join(', ')}`);
  return value as Record<string, unknown>;
}

function items(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new ArchidektFailure('Expected an array');
  return value;
}

function stdin() {
  try { return JSON.parse(readFileSync(0, 'utf8')); }
  catch { throw new ArchidektFailure('Expected JSON on stdin'); }
}

function selector(row: Record<string, unknown>): Selector {
  const name = label(row.name);
  return row.cardId === undefined ? { name } : { name, cardId: positive(row.cardId, 'cardId') };
}

function addition(value: unknown): Addition {
  const row = typeof value === 'string' ? { name: value } : object(value, [
    'name', 'cardId', 'quantity', 'categories', 'category', 'modifier', 'companion', 'flippedDefault', 'customCmc', 'label',
  ]);
  if (row.categories !== undefined && row.category !== undefined) throw new ArchidektFailure('Use category or categories, not both');
  if (row.modifier !== undefined && row.cardId === undefined) throw new ArchidektFailure('A selected finish requires a verified printing cardId');
  const categories = row.categories !== undefined ? labels(row.categories)
    : row.category !== undefined ? [label(row.category, 'category')] : ['!!uncategorized'];
  return { ...selector(row), ...settings(row), categories, quantity: row.quantity === undefined ? 1 : positive(row.quantity, 'quantity') };
}

function intent(action: string, name?: string, flags: { qty?: string; cat?: string; 'card-id'?: string } = {}): Intent {
  switch (action) {
    case 'metadata': {
      const { description, deckFormat } = object(stdin(), ['description', 'deckFormat']);
      if ((description !== undefined && typeof description !== 'string') ||
          (deckFormat !== undefined && (typeof deckFormat !== 'number' || !Number.isSafeInteger(deckFormat) || deckFormat < 0))) {
        throw new ArchidektFailure('Expected description string and/or nonnegative integer deckFormat');
      }
      return { kind: 'metadata', fields: { description, deckFormat } };
    }
    case 'delete-category': case 'exclude-category': case 'set-premier':
      return { kind: 'category', name: label(name, 'category'), fields: action === 'delete-category' ? null :
        action === 'set-premier' ? { isPremier: true } : { includedInDeck: false, includedInPrice: false } };
    case 'add': case 'remove': {
      const cardId = flags['card-id'] === undefined ? undefined : decimal(flags['card-id'], 'cardId');
      const quantity = flags.qty === undefined ? 1 : decimal(flags.qty, 'quantity');
      const row = { name: label(name), cardId, quantity };
      return action === 'add'
        ? { kind: 'cards', add: [addition({ ...row, categories: flags.cat?.split(',').map(s => s.trim()) })], change: [] }
        : { kind: 'cards', add: [], change: [row] };
    }
    case 'batch': {
      const { add = [], remove = [] } = object(stdin(), ['add', 'remove']);
      const change = items(remove).map(row => selector(typeof row === 'string' ? { name: row } : object(row, ['name', 'cardId'])));
      const additions = items(add).map(addition);
      if (!change.length && !additions.length) throw new ArchidektFailure('Empty batch');
      return { kind: 'cards', add: additions, change };
    }
    case 'recategorize': {
      const change = items(stdin()).map(item => {
        const row = object(item, ['name', 'cardId', 'categories']);
        return { ...selector(row), categories: labels(row.categories) };
      });
      if (!change.length) throw new ArchidektFailure('Empty recategorization');
      return { kind: 'cards', change, add: [] };
    }
    default: throw new ArchidektFailure('Unsupported action');
  }
}

function payload(action: 'add' | 'remove' | 'modify', cardid: number, categories: string[], quantity: number,
                 row: Settings, deckRelationId?: number) {
  return {
    action, cardid, categories, deckRelationId, patchId: randomBytes(10).toString('hex'), customCardId: null,
    modifications: {
      quantity, modifier: row.modifier ?? 'Normal', customCmc: row.customCmc ?? null, companion: row.companion ?? false,
      flippedDefault: row.flippedDefault === undefined ? false : row.flippedDefault, label: row.label ?? ',#656565',
    },
  };
}

// Resolve every selector before sending a single card PATCH. A batch removal
// (no quantity) deletes a whole row. A recategorization keeps its quantity.
async function planCards(plan: CardIntent, rows: ArchidektDeckCard[]) {
  const touched = new Set<number>();
  const changes = plan.change.map(({ name, cardId, categories, quantity }) => {
    const matches = rows.filter(item => key(item.card.oracleCard.name) === key(name) && (cardId === undefined || item.card.id === cardId));
    const row = matches[0];
    if (matches.length !== 1 || touched.has(row.id)) throw new ArchidektFailure(`Missing, ambiguous or repeated target`);
    touched.add(row.id);
    const remaining = categories ? row.quantity : Math.max(0, row.quantity - (quantity ?? row.quantity));
    return { name, remaining, patch: payload(remaining ? 'modify' : 'remove', row.card.id, categories ?? row.categories,
      remaining || row.quantity, row, row.id) };
  });
  let db: ReturnType<typeof loadCardDb> | undefined;
  for (const row of plan.add) {
    const id = row.cardId ?? await resolveArchidektId(row.name, db ??= loadCardDb(), rows);
    if (rows.some(item => item.card.id === id && key(item.card.oracleCard.name) !== key(row.name)) ||
        changes.some(c => c.patch.cardid === id && key(c.name) !== key(row.name))) throw new ArchidektFailure('Printing ID and card name conflict');
    changes.push({ name: row.name, remaining: row.quantity, patch: payload('add', id, row.categories, row.quantity, row) });
  }
  return changes;
}

// Compare the entire expected relation map, not just acknowledgement IDs. In
// particular a no-op add cannot reuse a pre-existing row as proof of success.
function comparable(cardId: number, name: string, categories: string[], row: Settings & { quantity: number }) {
  return {
    cardId, name: key(name), categories: categories.toSorted(), quantity: row.quantity,
    modifier: row.modifier ?? 'Normal', customCmc: row.customCmc ?? null, companion: row.companion ?? false,
    flippedDefault: row.flippedDefault ?? false, label: row.label ?? ',#656565',
  };
}

function relations(rows: ArchidektDeckCard[]) {
  return new Map(rows.map(row => [row.id, comparable(row.card.id, row.card.oracleCard.name, row.categories, row)]));
}

async function execute(id: string, action: string, plan: Intent, token: string) {
  const deck = await fetchDeck(id, token);
  const readback = () => fetchDeck(id, token);
  const mismatch = () => { throw new ArchidektFailure('Archidekt readback did not confirm the requested change'); };
  const success = { success: true, deckId: deck.id, action };
  if (plan.kind === 'metadata') {
    try {
      await request('PATCH', `decks/${id}/update/`, plan.fields, token);
      const after = await readback();
      if ((plan.fields.description !== undefined && after.description !== plan.fields.description) ||
          (plan.fields.deckFormat !== undefined && after.deckFormat !== plan.fields.deckFormat)) mismatch();
      return { ...success, ...plan.fields };
    } catch (error) { uncertain(error); }
  }
  if (plan.kind === 'category') {
    const matches = deck.categories.filter(cat => key(cat.name) === key(plan.name));
    if (matches.length !== 1) throw new ArchidektFailure('Missing or ambiguous category');
    if (!plan.fields && deck.cards.some(row => row.categories.some(cat => key(cat) === key(plan.name)))) {
      throw new ArchidektFailure('Cannot delete a category that is still used');
    }
    const category = matches[0];
    try {
      await request(plan.fields ? 'PATCH' : 'DELETE', `decks/category/${category.id}/`, plan.fields ?? undefined, token);
      const after = (await readback()).categories.find(c => c.id === category.id);
      if (plan.fields ? Object.entries(plan.fields).some(([k, value]) => after?.[k as keyof typeof category] !== value) : after) mismatch();
      return { ...success, category: category.name, ...plan.fields };
    } catch (error) { uncertain(error); }
  }
  const changes = await planCards(plan, deck.cards);
  try {
    const result = await request('PATCH', `decks/${id}/modifyCards/v2/`, { cards: changes.map(c => c.patch) }, token);
    const after = relations((await readback()).cards);
    const expected = relations(deck.cards);
    const confirmed = new Set<number>();
    for (const { patch, name, remaining } of changes) {
      const relation = patch.deckRelationId ?? result?.add?.find((item: { patchId: string }) => item.patchId === patch.patchId)?.deckRelationId;
      if (!relation || confirmed.has(relation) || (patch.action === 'add' && expected.has(relation))) mismatch();
      confirmed.add(relation);
      if (remaining === 0) expected.delete(relation);
      else expected.set(relation, comparable(patch.cardid, name, patch.categories, patch.modifications));
    }
    if (!isDeepStrictEqual(expected, after)) mismatch();
    return {
      ...success, added: plan.add.length,
      removed: changes.filter(c => c.patch.action === 'remove').length,
      modified: changes.filter(c => c.patch.action === 'modify').length,
      ...(action === 'remove' ? { remaining: changes[0].remaining } : {}),
      deckRelationIds: [...confirmed],
    };
  } catch (error) { uncertain(error); }
}

async function api([action, ...args]: string[]) {
  if (action === 'login') {
    if (args.length !== 1 || args[0] !== '--auth-vault') throw new ArchidektFailure('Login requires --auth-vault alone');
    await login();
    return { success: true };
  }
  const options = {
    ...consentOptions,
    ...(action === 'add' || action === 'remove' ? { qty: { type: 'string' }, 'card-id': { type: 'string' } } as const : {}),
    ...(action === 'add' ? { cat: { type: 'string' } } as const : {}),
  };
  const { positionals, values, tokens } = parseArgs({ args, options, allowPositionals: true, tokens: true });
  const flags = tokens.filter(token => token.kind === 'option').map(token => token.name);
  if (new Set(flags).size !== flags.length) throw new ArchidektFailure('Repeated flag');
  const dry = offline(values);
  const needsName = ['add', 'remove', 'exclude-category', 'set-premier', 'delete-category'].includes(action);
  if (positionals.length !== (needsName ? 2 : 1)) throw new ArchidektFailure('Expected numeric deck ID' + (needsName ? ' and one quoted name' : ''));
  const [id, name] = positionals;
  const deckId = decimal(id);
  const plan = intent(action, name, values);
  if (dry) return { dryRun: true, deckId, action, intent: plan, remoteStateChecked: false };
  return execute(id, action, plan, await login());
}

if (import.meta.main) await cli(api);
