import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadCardDb, saveCardDb } from './cards.ts';
import { ArchidektFailure, cli, decimal, fetchDeck, key, positive, printing, searchPrinting, settings } from './lib/archidekt.ts';
import { partitionArchidektCards } from './lib/archidekt-zones.ts';
import { decksDir, legacyReserves, localDeckDir, localZones, optionalText, readDeck, validateDeck, writeFiles, type DeckRow } from './lib/local-deck.ts';

const formats = ['Unknown', 'Standard', 'Modern', 'Commander / EDH', 'Legacy', 'Vintage', 'Pauper', 'Custom',
  'Frontier', 'Future Standard', 'Penny Dreadful', '1v1 Commander', 'Duel Commander', 'Brawl', 'Oathbreaker',
  'Pioneer', 'Historic', 'Pauper EDH', 'Alchemy', 'Explorer', 'Historic Brawl', 'Gladiator', 'PreDH'];
const count = (rows: DeckRow[]) => rows.reduce((sum, row) => sum + row.quantity, 0);
const commander = (row: DeckRow) => row.categories.some(cat => key(cat) === 'commander');

export async function getDeck(id: string, token?: string) {
  const d = await fetchDeck(id, token);
  const rows = d.cards.map(row => ({
    ...printing(row.card), deckRelationId: row.id, quantity: row.quantity, categories: row.categories,
    ...settings(row), cardNotes: row.notes,
  }));
  validateDeck(rows);
  const { main, sideboard, maybeboard, excluded, priceExcluded } = partitionArchidektCards(rows, d.categories);
  const commanders = main.filter(commander).map(row => row.name);
  for (const zone of [main, sideboard, maybeboard, excluded]) zone.sort((a, b) => a.name.localeCompare(b.name));
  return {
    id: d.id, name: d.name, owner: token ? undefined : d.owner?.username, deckFormat: d.deckFormat,
    format: formats[d.deckFormat] ?? `Unknown (${d.deckFormat})`, description: d.description,
    categories: d.categories, commanders, commander: commanders[0] ?? 'Unknown',
    total_cards: count(main), cards: main, sideboard, sideboard_count: count(sideboard), maybeboard, maybeboard_count: count(maybeboard),
    excluded, excluded_count: count(excluded), price_excluded_count: count(priceExcluded),
    decklist: main.toSorted((a, b) => Number(commander(b)) - Number(commander(a))).map(c => `${c.quantity} ${c.name}`).join('\n'),
  };
}

function localRows(input: string) {
  const rows = readDeck(decksDir, input);
  const legacy = legacyReserves(localDeckDir(decksDir, input), rows);
  for (const zone of ['sideboard', 'maybeboard'] as const) {
    for (const row of legacy[zone]) {
      if (!row.categories.some(cat => key(cat) === zone)) row.categories.push(zone === 'sideboard' ? 'Sideboard' : 'Maybeboard');
      if (!partitionArchidektCards([row])[zone].length) throw new ArchidektFailure(`Conflicting reserve category in ${zone}.json`);
      rows.push(row);
    }
  }
  return validateDeck(rows);
}

function bind(input: string, id: string) {
  decimal(id);
  const folder = localDeckDir(decksDir, input);
  readDeck(decksDir, input);
  const marker = join(folder, '.archidekt-id');
  const target = localDeckDir(decksDir, id);
  if (optionalText(marker) !== null || (target !== folder && existsSync(target)) || (/^\d+$/.test(input) && id !== input)) {
    throw new ArchidektFailure('Conflicting folder or existing binding; will not rebind');
  }
  writeFiles({ [marker]: `${id}\n` });
  return { bound: id, folder };
}

function resolveSync(input: string) {
  const folder = localDeckDir(decksDir, input);
  const marker = optionalText(join(folder, '.archidekt-id'))?.trim();
  if (!marker && existsSync(folder)) throw new ArchidektFailure('Unbound folder; review and bind before replacing its contents');
  const id = marker ?? input;
  decimal(id);
  if (localDeckDir(decksDir, id) !== folder) throw new ArchidektFailure('Conflicting Archidekt ID');
  return { id, folder };
}

type SyncedRow = Awaited<ReturnType<typeof getDeck>>['cards'][number];

type SavedPrinting = { id?: number; cardId?: number; archidektId?: number; uid?: string; oracleCard?: { name: string } };

function compatible(old: DeckRow, row: SyncedRow) {
  const saved = old.printing as SavedPrinting | undefined;
  return old.name === row.name && (old.deckRelationId == null || old.deckRelationId === row.deckRelationId) &&
    [old.cardId, old.archidektId, saved?.id, saved?.cardId, saved?.archidektId].every(id => id == null || id === row.cardId) &&
    [old.scryfallUid, old.scryfallId, saved?.uid].every(uid => uid == null || uid === row.scryfallUid) &&
    [old.setCode, old.set].every(set => set == null || (typeof set === 'string' && row.set && key(set) === key(row.set))) &&
    (old.collectorNumber == null || String(old.collectorNumber) === row.collectorNumber) &&
    (saved?.oracleCard == null || saved.oracleCard.name === row.name);
}

async function sync(input: string, token?: string) {
  const { id, folder } = resolveSync(input);
  if (token && id !== input) throw new ArchidektFailure('Conflicting Archidekt ID');
  const { cards, sideboard, maybeboard, excluded, decklist, ...metadata } = await getDeck(id, token);
  const current = resolveSync(input);
  if (id !== current.id || folder !== current.folder) throw new ArchidektFailure('Binding changed during download');
  const path = join(folder, 'decklist.json');
  const previous = existsSync(path) ? localRows(input) : [];
  const db = loadCardDb();
  const all = [...cards, ...sideboard, ...maybeboard, ...excluded];
  // Require a unique compatible match in both directions: a legacy split
  // printing can match by ID/UID, but an ambiguous annotation must not migrate.
  const candidates = previous.map(old => ({ old, matches: all.filter(row => compatible(old, row)) }));
  const enriched = all.map(row => {
    const sources = candidates.filter(candidate => candidate.matches.includes(row));
    const old = sources.length === 1 && sources[0].matches.length === 1 ? sources[0].old : undefined;
    const entry = db.get(row.name);
    const { manaCost, cmc, typeLine, oracleText, keywords, colorIdentity, power, toughness } = entry ?? {};
    // A printing can keep its ID while its finish changes. Only the remote modifier is authoritative.
    const { foil, finish, ...retained } = old ?? {};
    return { manaCost, cmc, typeLine, oracleText, keywords, colorIdentity, power, toughness,
      ...retained, ...row, modifier: row.modifier ?? 'Normal' };
  });
  const zones = partitionArchidektCards(enriched, metadata.categories);
  const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
  writeFiles({
    [join(folder, '.archidekt-id')]: id + '\n',
    [join(folder, 'sideboard.json')]: json(zones.sideboard),
    [join(folder, 'maybeboard.json')]: json(zones.maybeboard),
    [join(folder, 'archidekt.json')]: json({ ...metadata, loamZones: 'embedded' }),
    [path]: json(enriched),
  }, existsSync(folder) ? undefined : folder);
  return {
    synced: id, folder, path, cards: cards.length, total: metadata.total_cards, deck_name: metadata.name,
    commander: metadata.commander, commanders: metadata.commanders, sideboard_count: metadata.sideboard_count,
    maybeboard_count: metadata.maybeboard_count, excluded_count: metadata.excluded_count,
    price_excluded_count: metadata.price_excluded_count, committed: false,
    missingTypeData: enriched.filter(row => !row.typeLine).map(row => row.name),
  };
}

// Match the local save/enrichment contract. Never turn a constrained printing
// into a name-only addition (which would allow a different edition on upload).
const printingHints = ['setCode', 'set', 'collectorNumber', 'printing', 'foil', 'modifier', 'finish',
  'scryfallUid', 'scryfallId', 'archidektId', 'cardId', 'printingId'];

function preview(input: string) {
  const rows = localRows(input);
  const db = loadCardDb();
  const unresolved: string[] = [];
  const omittedCardNotes: string[] = [];
  const add = rows.map(row => {
    const { name, quantity, categories, cardId, archidektId } = row;
    if (cardId != null && archidektId != null && cardId !== archidektId) throw new ArchidektFailure(`Conflicting printing IDs for ${name}`);
    const selected = cardId ?? archidektId;
    if (selected == null && printingHints.some(field => Object.hasOwn(row, field))) {
      throw new ArchidektFailure(`Unresolved printing for ${name}; supply a verified cardId rather than guessing from its name`);
    }
    const saved = row.printing as SavedPrinting | undefined;
    if ([saved?.id, saved?.cardId, saved?.archidektId].some(id => id != null && id !== selected) ||
        (saved?.uid != null && row.scryfallUid != null && saved.uid !== row.scryfallUid) ||
        (saved?.oracleCard && saved.oracleCard.name !== name)) {
      throw new ArchidektFailure(`Saved printing does not match ${name}`);
    }
    const finish = row.modifier ?? row.finish ?? (row.foil === true ? 'Foil' : row.foil === false ? 'Normal' : undefined);
    if ((row.finish !== undefined && row.finish !== finish) ||
        (row.foil !== undefined && (typeof row.foil !== 'boolean' || (row.foil ? 'Foil' : 'Normal') !== finish))) {
      throw new ArchidektFailure(`Conflicting printing finishes for ${name}`);
    }
    const id = selected ?? db.get(name)?.archidektId;
    if (id == null) unresolved.push(name);
    if (row.cardNotes) omittedCardNotes.push(name);
    return { name, quantity, categories, cardId: id == null ? undefined : positive(id, 'printing ID'), ...settings({ ...row, modifier: finish }) };
  });
  const { main, sideboard, maybeboard, excluded, priceExcluded } = localZones(localDeckDir(decksDir, input), rows);
  return {
    offline: true, target: 'empty deck only', batch: { add }, unresolved, omittedCardNotes,
    total_cards: count(main), sideboard_count: count(sideboard), maybeboard_count: count(maybeboard),
    excluded_count: count(excluded), price_excluded_count: count(priceExcluded),
    commanders: main.filter(commander).map(row => row.name),
  };
}

async function cache(id: string) {
  const { cards } = await fetchDeck(id);
  const db = loadCardDb();
  const ambiguous = new Set<string>();
  const updated = new Set<string>();
  for (const { card } of cards) {
    const { name, cardId, scryfallUid } = printing(card);
    if (cards.some(row => row.card.oracleCard.name === name && row.card.id !== cardId)) {
      ambiguous.add(name);
      continue;
    }
    db.set(name, { ...db.get(name), name, archidektId: cardId, scryfallUid });
    updated.add(name);
  }
  saveCardDb(db);
  return { cached: updated.size, skippedMultiplePrintings: [...ambiguous] };
}

async function read(args: string[]) {
  const [verb, input, id] = args;
  if (args.length === 3 && id === '--auth-vault' && (verb === 'get' || verb === 'sync')) {
    decimal(input);
    if (verb === 'sync' && resolveSync(input).id !== input) throw new ArchidektFailure('Conflicting Archidekt ID');
    const {login} = await import('./lib/archidekt-write.ts');
    const token = await login();
    return verb === 'get' ? getDeck(input,token) : sync(input,token);
  }
  if (args.some(arg => arg.startsWith('--')) || args.length !== (verb === 'bind' ? 3 : 2)) {
    throw new ArchidektFailure('Expected get ID | sync ID/FOLDER | bind FOLDER ID | preview ID/FOLDER | printing NAME | cache ID');
  }
  switch (verb) {
    case 'get': return getDeck(input);
    case 'sync': return sync(input);
    case 'bind': return bind(input, id);
    case 'preview': return preview(input);
    case 'printing': return searchPrinting(input);
    case 'cache': return cache(input);
    default: throw new ArchidektFailure('Unknown Archidekt command');
  }
}

if (import.meta.main) await cli(read);
