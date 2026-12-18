import {currentEntry, present, tools, VaultFailure} from './lib/archidekt-store.mjs';
import {login, verifyBeforeSaving} from './lib/archidekt-write.ts';

async function connect(entry, paths, replacing, allowToolkitFallback) {
  let problem, saved = false;
  try {
    const {promptCredentials} = await import(paths['native-credential-prompt']);
    const result = await promptCredentials({
      application:'Loam Deckbuilding Agent', service:'archidekt.com', mode:'desktop', remember:false, allowToolkitFallback
    }, async ({username,password}) => {
      if (!username.trim() || /[@\\]/.test(username)) { problem = 'input'; return false; }
      const pair = {v:1, user:username.trim(), password};
      try {
        await verifyBeforeSaving(pair);
        if (!replacing && present(entry)) { problem = 'exists'; return false; }
        entry.setPassword(JSON.stringify(pair));
        saved = true;
        return true;
      } catch (error) {
        problem = error instanceof VaultFailure ? error.code : 'unavailable';
        return false;
      } finally { pair.user = pair.password = ''; }
    });
    if (result.status === 'cancelled') return 'cancelled';
    if (result.status !== 'accepted' || !saved) throw new VaultFailure(problem ?? 'login');
    return 'connected';
  } catch (error) {
    if (error instanceof VaultFailure) throw error;
    throw new VaultFailure(error?.code === 'input' ? 'input' : 'ui');
  }
}

async function run(command, allowToolkitFallback) {
  const paths = tools(['prepare','connect','reconnect'].includes(command));
  if (!paths) {
    if (command === 'status') return 'not-installed';
    throw new VaultFailure('runtime');
  }
  if (command === 'prepare') {
    // Bind native modules without constructing a vault entry or opening a dialog.
    try {
      const {Entry} = await import(paths['@napi-rs/keyring']);
      const {default:ffi} = await import(paths.koffi);
      const {promptCredentials} = await import(paths['native-credential-prompt']);
      if (typeof Entry !== 'function' || typeof ffi.load !== 'function' || typeof promptCredentials !== 'function')
        throw new VaultFailure('runtime');
      return 'ready';
    } catch { throw new VaultFailure('runtime'); }
  }
  const entry = await currentEntry();
  if (command === 'forget') {
    try { return entry.deleteCredential() ? 'forgotten' : 'missing'; }
    catch { throw new VaultFailure('unavailable'); }
  }
  if (command === 'status') return present(entry) ? 'saved' : 'missing';
  if (command === 'reconnect' || (command === 'connect' && !present(entry)))
    return connect(entry,paths,command === 'reconnect',allowToolkitFallback);
  await login();
  return 'verified';
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const toolkit = process.platform === 'linux' && ['connect','reconnect'].includes(args[0]) && args.length === 2 && args[1] === '--allow-gtk';
  if ((!toolkit && args.length !== 1) || !['connect','reconnect','status','check','forget','prepare'].includes(args[0])) {
    console.error(JSON.stringify({error:'Expected connect, reconnect, status, check, forget or prepare.'}));
    process.exitCode = 2;
  } else {
    try { console.log(JSON.stringify({status:await run(args[0],toolkit)})); }
    catch (error) {
      console.error(JSON.stringify({error:error instanceof VaultFailure ? error.message : 'Account operation failed.'}));
      process.exitCode = 1;
    }
  }
}
