import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {homedir} from 'node:os';
import {join, sep} from 'node:path';
import {pathToFileURL} from 'node:url';

const messages = {
  runtime: 'Account tools are unavailable. Run Archidekt prepare with Node 24 and npm in a trusted desktop session. Your home filesystem must allow native libraries.',
  install: 'Could not install the locked Archidekt tools. Check npm, network access and your home directory.',
  unavailable: 'The OS credential store is locked or unavailable. Check your desktop keyring.',
  empty: 'No saved login. Ask Loam to connect Archidekt.',
  invalid: 'The saved login is invalid. Ask Loam to reconnect Archidekt.',
  login: 'Archidekt could not confirm the login. Check connectivity or reconnect with a supported account.',
  input: 'Enter your Archidekt username and password only, without an email address or domain.',
  ui: 'The desktop prompt is unavailable. Use a supported local desktop session. Never paste credentials in chat.',
  exists: 'A login is already saved. Ask Loam to reconnect Archidekt to replace it.'
};
export class VaultFailure extends Error {
  constructor(code) { super(messages[code] ?? messages.unavailable); this.code = code; }
}

// Resolve only after the caller has validated a specific account command.
function runtime() {
  const files = ['package.json','package-lock.json'].map(name =>
    [name, readFileSync(join(import.meta.dirname, '..', 'account', name))]);
  const hash = createHash('sha256');
  for (const [, bytes] of files) hash.update(bytes);
  const root = join(homedir(), '.loam', 'archidekt-runtime');
  return {files, root, target: join(root,hash.digest('hex'))};
}

function checkDirectory(dir) {
  if (lstatSync(dir).isSymbolicLink() || !lstatSync(dir).isDirectory()) throw new VaultFailure('runtime');
}

function checkRuntime({target, files}) {
  checkDirectory(target);
  for (const [name, bytes] of files) {
    if (!readFileSync(join(target,name)).equals(bytes)) throw new VaultFailure('runtime');
  }
  const local = createRequire(join(target,'package.json'));
  const root = join(realpathSync(target),'node_modules')+sep;
  const paths = {};
  const lock = JSON.parse(files[1][1]);
  for (const name of ['native-credential-prompt','@napi-rs/keyring','koffi']) {
    const base = join(root,name)+sep;
    const resolved = realpathSync(local.resolve(name));
    if (!resolved.startsWith(base) ||
      JSON.parse(readFileSync(join(base,'package.json'))).version !== lock.packages['node_modules/'+name].version)
      throw new VaultFailure('runtime');
    paths[name] = pathToFileURL(resolved).href;
  }
  return paths;
}

export function tools(install=false) {
  let stage;
  try {
    const info = runtime();
    if (existsSync(join(homedir(),'.loam'))) checkDirectory(join(homedir(),'.loam'));
    if (existsSync(info.root)) checkDirectory(info.root);
    if (existsSync(info.target)) return checkRuntime(info);
    if (!install) return null;
    mkdirSync(info.root,{recursive:true,mode:0o700});
    stage = mkdtempSync(join(info.root,'install-'));
    for (const [name, bytes] of info.files) writeFileSync(join(stage,name),bytes,{flag:'wx'});
    // No user-controlled arguments, project cwd, npm lifecycle scripts or inherited debug hooks.
    const env = {...process.env};
    for (const name of Object.keys(env))
      if (/^(NODE_OPTIONS|NODE_PATH|NODE_DEBUG|NAPI_RS_NATIVE_LIBRARY_PATH|npm_config_prefix)$/i.test(name)) delete env[name];
    const windows = process.platform === 'win32';
    const args = ['ci','--ignore-scripts','--include=optional','--no-audit','--no-fund','--no-bin-links'];
    const result = spawnSync(windows ? 'cmd.exe' : 'npm',
      windows ? ['/d','/c','npm.cmd',...args] : args,
      {cwd:stage,env,stdio:'ignore',windowsHide:true,timeout:120000});
    if (result.status !== 0) throw new VaultFailure('install');
    checkRuntime({...info,target:stage});
    try { renameSync(stage,info.target); stage = undefined; }
    catch { if (!existsSync(info.target)) throw new VaultFailure('install'); }
    return checkRuntime(info);
  } catch (error) { throw error instanceof VaultFailure ? error : new VaultFailure('runtime'); }
  finally { if (stage) { try { rmSync(stage,{recursive:true,force:true}); } catch {} } }
}

export async function currentEntry() {
  const paths = tools();
  if (!paths) throw new VaultFailure('runtime');
  try {
    const {Entry} = await import(paths['@napi-rs/keyring']);
    return new Entry('Loam.Archidekt.v1','default',{linux:{store:'secret-service'}});
  } catch { throw new VaultFailure('unavailable'); }
}
export function present(entry) {
  try { return entry.getPassword() !== null; }
  catch { throw new VaultFailure('unavailable'); }
}
