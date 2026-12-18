import { ArchidektFailure, request } from './archidekt.ts';

import { currentEntry, VaultFailure } from './archidekt-store.mjs';

// Only invoked after the caller validates --auth-vault and the complete command.
export async function login() {
  let pair;
  try {
    const raw = (await currentEntry()).getPassword();
    if (raw === null) throw new VaultFailure('empty');
    try { pair = JSON.parse(raw); }
    catch { throw new VaultFailure('invalid'); }
    if (pair?.v !== 1 || typeof pair.user !== 'string' || !pair.user.trim() ||
        typeof pair.password !== 'string' || !pair.password) throw new VaultFailure('invalid');
  } catch (e) { throw e instanceof VaultFailure ? e : new VaultFailure('unavailable'); }
  return signIn(pair);
}

export async function verifyBeforeSaving(pair: { user: string; password: string }) {
  await signIn(pair);
}

async function signIn(pair: { user: string; password: string }) {
  let data;
  try { data = await request('POST', 'rest-auth/login/', { username: pair.user, password: pair.password }); }
  catch { throw new VaultFailure('login'); }
  const token = data?.access_token;
  if (typeof token !== 'string' || !/^[\x21-\x7e]+$/.test(token)) throw new VaultFailure('login');
  return token;
}

export const consentOptions = {
  'auth-vault': { type: 'boolean' }, 'confirm-write': { type: 'boolean' }, 'dry-run': { type: 'boolean' },
} as const;

export function offline(options: { 'auth-vault'?: boolean; 'confirm-write'?: boolean; 'dry-run'?: boolean }) {
  const { 'auth-vault': auth, 'confirm-write': write, 'dry-run': dry } = options;
  if (dry && !auth && !write) return true;
  if (auth && write && !dry) return false;
  throw new ArchidektFailure('Use --dry-run alone, or --auth-vault --confirm-write only with explicit approval for this exact operation');
}

export function uncertain(error: unknown): never {
  throw new ArchidektFailure(`${error instanceof ArchidektFailure ? error.message : 'Could not confirm a remote change'}. The remote deck may have changed; inspect it before retrying`);
}
