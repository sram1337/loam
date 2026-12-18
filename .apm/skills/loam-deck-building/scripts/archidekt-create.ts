import { deckLink } from './archidekt-open.ts';
import { parseArgs } from 'node:util';
import { ArchidektFailure, cli, label, positive, request } from './lib/archidekt.ts';
import { consentOptions, login, offline, uncertain } from './lib/archidekt-write.ts';

async function create(args: string[]) {
  const options = { ...consentOptions, 'no-open': { type: 'boolean' } } as const;
  const { values, positionals, tokens } = parseArgs({ args, options, allowPositionals: true, tokens: true });
  const flags = tokens.filter(token => token.kind === 'option').map(token => token.name);
  if (new Set(flags).size !== flags.length) throw new ArchidektFailure('Repeated flag');
  if (positionals.length !== 1) throw new ArchidektFailure('Expected one deck name. Creation may be public; no privacy or delete support');
  const body = { name: label(positionals[0], 'deck name'), game: 3, deckFormat: 3 };
  const visibility = 'Server default; may be public. No deck deletion support.';
  const open = !values['no-open'];
  if (offline(values)) return { dryRun: true, create: body, visibility, openAfterCreation: open };
  const token = await login();
  let deckId: number;
  try {
    const created = await request('POST', 'decks/v2/', body, token);
    deckId = positive(created?.id, 'created deck ID');
  } catch (error) { uncertain(error); }
  return { success: true, ...deckLink(deckId, open), empty: true, visibility };
}

if (import.meta.main) await cli(create);
