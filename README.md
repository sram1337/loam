# Loam Commander 1.3.3

Use Loam to build Magic: The Gathering Commander decks, check draw odds and revisit saved lists in your own project.

Use [Node.js](https://nodejs.org/) **24.3.0 or later in the 24.x line**, [Microsoft Agent Package Manager](https://microsoft.github.io/apm/getting-started/installation/) **0.42.0** (`apm`), and a configured model in [Pi](https://pi.dev/) or [Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents). Local helpers need no npm install, card service account or API key. Your model provider may still receive and retain session content.

**Starting with a checkout?** [Build the ZIP from source](#build-from-source) first.

## First use

The Windows Runner child shell needs system Node on PATH. Check `node --version` there. Use Node 24.3 or newer within the 24.x line, even when Runner itself uses Electron. If Node is missing, use the guides, supplied text and direct links. Automated verification, card search and browser handoff require the helper runtime.

Try `/loam Show me Llanowar Mentor` to request its image. Use “link only” for a clickable link without launching the browser. A direct image request sends the named cards to Scryfall through the desktop handler, subject to your host's approval. An image does not verify Oracle text.

Loam uses the [original mechanic ratings](.apm/skills/loam-deck-building/mtg/knowledge/mechanic-synergies.md) to find leads. The [session guide](.apm/skills/loam-deck-building/SESSION.md) and [full review](.apm/skills/loam-deck-building/DIAGNOSTICS.md) explain how it builds and tunes. [Rules search](.apm/skills/loam-deck-building/RULES.md) works with a supplied plain-text file. Optional web research depends on your host's search tool. See [scope and portability](.apm/skills/loam-deck-building/PORTABILITY.md).

## Verify a supplied ZIP

Place `loam-commander-1.3.3.zip` beside `SHA256SUMS` from a trusted source. Run this in their folder using PowerShell or a POSIX shell. Continue only if it prints the filename and `OK`.

```sh
node -e "
const fs = require('node:fs')
const file = 'loam-commander-1.3.3.zip'
const hash = require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const lines = fs.readFileSync('SHA256SUMS', 'utf8').split(/\r?\n/)
require('node:assert')(lines.includes(hash + '  ' + file), 'Checksum mismatch')
console.log(file, 'OK')
"
```

## Install in a new project

From the same folder, create a fresh `my-decks` project. For one client, replace `codex,pi` with `codex` or `pi` in both commands.

```sh
apm init --yes --target codex,pi --author Player my-decks
cd my-decks
apm install --target codex,pi --no-trust-bin ../loam-commander-1.3.3.zip
```

Review your client's installed instructions and the shared skill in `.agents/skills/loam-deck-building/`. From `my-decks`, check the installation offline.

```sh
node .agents/skills/loam-deck-building/scripts/cards.ts stats
```

Expect `"status": "empty"` with zero cards. Blank output? Check `node --version`. Versions before 24.3.0 can skip commands that use `import.meta.main`.

## Try Loam

### Pi

Start Pi 1.10.0 from `my-decks`.

```sh
pi --no-extensions --no-skills --no-prompt-templates --no-approve --skill .agents/skills/loam-deck-building/SKILL.md --prompt-template .pi/prompts/loam.md
```

Start **each fresh session** with `/loam` and a one-line request.

```text
/loam Stay offline. With 37 lands in 99 cards, how often will I draw at least three lands in my opening seven before mulligans?
```

Pi expands `.pi/prompts/loam.md` into your message. Slash commands can flatten line breaks and strip quotation marks. For multiline lists or exact quotes, point Loam at a local file or paste the text in a follow-up message.

**Missing command or extension error?** Plain `pi` can load global extensions and skip untrusted project resources. Restart from `my-decks` with the full command above. It disables extension discovery and loads the specified skill and prompt without granting project trust. Check `pi --help` on other versions. The [Pi guard](.apm/skills/loam-deck-building/GUARD.md) is optional.

### Codex

Open `my-decks` in a fresh local Codex session with custom agents enabled. Review `.codex/agents/loam.toml` before trusting the project. Ask for the named agent directly.

```text
Use the loam subagent to answer this offline. With 37 lands in 99 cards, how often will I draw at least three lands in my opening seven before mulligans?
```

Both examples should give **about 52.47%** without a card download.

## Keep your files private

For Git projects, add these paths to `my-decks/.gitignore` before saving. Include custom deck folders, lists and exports too. Ignore rules only cover untracked files. Check `git status` before sharing.

```gitignore
.loam/
mtg/decks/
decks/
logs/
```

Files Loam reads, including local notes and private decks, can enter the model session. Keep credentials out of chats, commands and project files.

## Find cards and save a deck

Try `/loam Suggest three commanders for a Clue deck and compare how they win.` In Codex, ask the `loam` agent the same question.

If the cache is empty, Loam asks before downloading Scryfall's large public Oracle Cards file and saving Commander data to `.loam/cards.json`. The download takes memory and disk space and sends no deck details. If you decline, Loam can use text you supply. [Local search and enriched saves](.apm/skills/loam-deck-building/CARDS.md) need cached cards.

Approve each refresh separately. To opt in manually, run these commands from `my-decks`. Use one writer at a time. A successful refresh replaces the cache. A failed bulk download preserves it.

```sh
node .agents/skills/loam-deck-building/scripts/cards.ts bulk --live
node .agents/skills/loam-deck-building/scripts/cards.ts stats
```

Look for `"status": "available"` and a positive card count. Prices and legality can change. Check missing prices and discuss bracket estimates with your table.

Ask Loam to save your list as “Clue draft”. Next session, try `/loam Reopen Clue draft and show me the pending cuts.` Keep `mtg/decks/Clue draft/` together with its `decklist.json`, primer, scratchpad and todos. Text exports omit reserves. See [saving and verification](.apm/skills/loam-deck-building/DECK.md), [themes](.apm/skills/loam-deck-building/THEMES.md) and [import previews](.apm/skills/loam-deck-building/PREPARE.md).

## Optional online work

Live lookups can disclose card names, queries and deck IDs. Approve [research](.apm/skills/loam-deck-building/RESEARCH.md) separately. For [card images](.apm/skills/loam-deck-building/VIEW.md), Loam previews links offline and opens only images you explicitly ask to see. To review a current Archidekt list, authorize a read for that ID. The [online scorecard](.apm/skills/loam-deck-building/ARCHIDEKT.md) leaves all local edits alone.

Loam 1.3.3 spaces searches, named lookups, collection requests and `showcard.ts` image launches at least 500 ms apart under [Scryfall's rate limits](https://scryfall.com/docs/api/rate-limits). On HTTP 429, Loam stops without retrying and blocks requests for 30 seconds or longer if `Retry-After` requires it.

Live Scryfall commands and image launches share a per-user `time.json` file in the OS temporary directory. It holds only two timestamps for the next request and the end of any cooldown. Browser launches return no HTTP status to Loam. Links you open manually bypass Loam's pacing.

If a timing write fails or Loam reports a stale lock, stop and let other Loam requests finish. Wait out any cooldown and follow the error message's recovery instructions. The request may already have gone through.

### Archidekt

| Goal | What to do |
| --- | --- |
| Open a page | Try `/loam Open Archidekt deck 12345` with your deck ID. Your browser handles sign-in. Say “link only” to skip the launch. |
| Connect | Use `/loam connect Archidekt`. Setup installs pinned helpers with npm. Enter your Archidekt username and password only in the desktop dialog. Loam verifies them and saves one login in your OS keyring. All projects under that OS user share it. Reconnecting can replace it. |
| Disconnect | Ask Loam to “forget my Archidekt login” or run `node .agents/skills/loam-deck-building/scripts/archidekt-account.mjs forget`. This removes the shared entry. Browser sessions, helper packages and local copies remain. |

Authorize each private deck read by ID only if you want the deck in the model session. Back up before syncing because sync can overwrite local work. Preview each write and approve creation and upload separately. **Creation may be public.** Loam cannot guarantee privacy, deletion or rollback. When you approve creating an empty deck, Loam opens the deck automatically unless you say “link only” (`--no-open`). If the launch fails, use the returned link and never repeat creation. For creation with an upload, Loam waits until it verifies the cards before opening the page.

The [account guide](.apm/skills/loam-deck-building/ARCHIDEKT.md) covers platform requirements, local status and recovery. Account operations use undocumented endpoints. Creation and private edits have only been tested with simulated responses.

## Build from source

Use a clean checkout or [verify](#verify-a-supplied-zip) `loam-commander-1.3.3-source.tar.gz` with its filename in `file` and extract into an empty folder. Use Python 3 (tested with 3.13) plus Node and APM as above. On Windows, substitute `python` for `python3`.

Run each step from the folder containing `build.py`. Stop on failure. Choose a **new output folder outside the source tree**.

```sh
node test.mjs
node --test account.test.mjs
node --test rate-limit.test.mjs
node --test alignment.test.mjs
node coverage.mjs
python3 build.py ../loam-1.3.3-dist
cd ../loam-1.3.3-dist
```

The synthetic tests need no live account. The build checks `REVIEWED.sha256`, verifies both archives and writes `SHA256SUMS` beside them. Packaging timestamps can change hashes between builds. Use this build's checksum file and [install the ZIP](#verify-a-supplied-zip) in a separate project.

From the source folder, run `node coverage.mjs "/path/to/my-decks"` after installing into a clean Codex and Pi project to compare the deployed instructions, guides and helpers with this source.

Before building a release, review any source changes and update `REVIEWED.sha256` to match. Test the build in a clean project, then share the exact tested ZIP, source tarball and matching `SHA256SUMS` together, keeping all user data out of the release.

### Optional BazFrame profile

On macOS with a compatible BazFrame build and APM 0.42.0 on PATH, substitute the verified ZIP's absolute path. Review the inactive profile before selecting it.

```sh
bazframe profile import --provider apm "/absolute/path/loam-commander-1.3.3.zip"
bazframe profile list
```

## License and credits

Loam's original code is [MIT licensed](LICENSE). [Third-party rights and credits](.apm/skills/loam-deck-building/NOTICE.md) apply separately.

Loam Commander is unofficial Fan Content permitted under the [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy). Wizards of the Coast neither approves nor endorses it. Magic material © Wizards of the Coast LLC.
