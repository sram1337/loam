const usage = 'Usage: edhrec.ts --live <commander|average-deck|card> "Name"';

function slug(name: string): string {
  const value = name.trim().toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(value)) throw new Error('Expected a public card name');
  return value;
}

function metric(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function rows(page: any) {
  const lists = page?.container?.json_dict?.cardlists ?? page?.cardlists ?? page?.json_dict?.cardlists;
  if (!Array.isArray(lists)) throw new Error('EDHREC: missing card lists');
  const result = [];
  for (const list of lists) {
    if (!Array.isArray(list?.cardviews)) throw new Error('EDHREC: invalid card list');
    for (const card of list.cardviews) {
      if (typeof card?.name !== 'string' || !card.name.trim()) throw new Error('EDHREC: missing card name');
      result.push({ name: card.name as string, category: typeof list.header === 'string' ? list.header : null,
        label: typeof card.label === 'string' ? card.label : null, synergy: metric(card.synergy),
        inclusion: metric(card.inclusion), num_decks: metric(card.num_decks) });
    }
  }
  if (!result.length) throw new Error('EDHREC: no results');
  return result;
}

export async function queryEdhrec(argv: string[]) {
  if (!argv.includes('--live')) throw new Error(`Network disabled. ${usage}`);
  const [command, input] = argv.filter(arg => arg !== '--live');
  const path = command === 'commander' ? 'commanders' : command === 'average-deck' ? 'average-decks'
    : command === 'card' ? 'cards' : null;
  if (argv.length !== 3 || !path || !input || /[\x00-\x1f:/\\?#]|^\s*--/.test(input)) throw new Error(usage);
  const name = input.trim();
  const parts = name.split('+');
  if (parts.length > (command === 'card' ? 1 : 2)) throw new Error(usage);
  const sanitized = parts.map(slug).sort().join('-');
  const source = `https://json.edhrec.com/pages/${path}/${sanitized}.json`;
  const response = await fetch(source, { method: 'GET', credentials: 'omit', redirect: 'error',
    headers: { Accept: 'application/json', 'User-Agent': 'Loam/1.3.2' } });
  if (!response.ok) throw new Error(`EDHREC HTTP ${response.status}`);
  const cards = rows(await response.json());
  const meta = { source, sanitized };
  if (command === 'card') return { ...meta, card: name, entries: cards };
  if (command === 'average-deck') {
    // Basics can be a single row with label "30 Island" and name "Island".
    let total_cards = 0;
    const decklist = cards.map(({ name, label }) => {
      const match = label?.match(/^(\d+) (.+)$/);
      const quantity = match && match[2] === name ? Number(match[1]) : 1;
      total_cards += quantity;
      if (!Number.isSafeInteger(total_cards) || quantity < 1) throw new Error('EDHREC: invalid quantity');
      return `${quantity} ${name}`;
    });
    return { ...meta, commander: name, decklist, total_cards };
  }
  const top_synergy = cards.filter(card => card.synergy !== null)
    .sort((a, b) => b.synergy! - a.synergy!).slice(0, 30);
  if (!top_synergy.length) throw new Error('EDHREC: no numeric synergy data');
  return { ...meta, commander: name, total_cards: cards.length, top_synergy };
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(await queryEdhrec(process.argv.slice(2))));
  } catch (error) {
    console.error(JSON.stringify({ error: (error as Error).message }));
    process.exitCode = 1;
  }
}
