import { spawnSync } from 'node:child_process';
import { win32 } from 'node:path';
import { ArchidektFailure, cli, decimal, positive } from './lib/archidekt.ts';

// Only the validated numeric ID crosses from the caller into the URL.
export function deckLink(id: number, open = true) {
  const deckId = positive(id, 'deck ID');
  const url = 'https://archidekt.com/decks/' + deckId;
  const link = { deckId, url };
  if (!open) return { ...link, openStatus: 'skipped' };
  try {
    const options = { shell: false, stdio: 'ignore', timeout: 10000, killSignal: 'SIGKILL', windowsHide: true } as const;
    let result;
    if (process.platform === 'win32' && process.env.SystemRoot && win32.isAbsolute(process.env.SystemRoot)) {
      const system = win32.join(process.env.SystemRoot, 'System32');
      result = spawnSync(win32.join(system, 'rundll32.exe'),
        [win32.join(system, 'url.dll') + ',FileProtocolHandler', url], options);
    } else if (process.platform === 'darwin') {
      result = spawnSync('/usr/bin/open', [url], options);
    } else if (process.platform === 'linux' && (process.env.DISPLAY || process.env.WAYLAND_DISPLAY)) {
      const env = { ...process.env };
      delete env.BROWSER;
      result = spawnSync('/usr/bin/xdg-open', [url], { ...options, env });
    }
    if (result && !result.error && result.status === 0) return { ...link, openStatus: 'requested' };
  } catch {
    // Never convert a failed desktop handoff into an uncertain remote write.
  }
  return { ...link, openStatus: 'failed' };
}

if (import.meta.main) await cli(async args => {
  if (args.length !== 1) throw new ArchidektFailure('Expected one numeric Archidekt deck ID');
  return deckLink(decimal(args[0]));
});
