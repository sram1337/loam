# Loam Commander 1.3.1

Build and revisit Magic: The Gathering Commander decks in a project you own. Loam includes one Skill (`loam-deck-building`), the `loam` agent and a Pi prompt. Its local tools require **Node.js 24.3.0 or newer within 24.x** (tested with 24.14.1), native TypeScript stripping, ESM and `import.meta.main`. Earlier 24.x releases can silently skip CLI entry points. Use a fresh directory outside any CommonJS package scope: an ancestor `package.json` with `"type": "commonjs"` can break direct or source installs. The local tools need no npm install, accounts or API keys. The client and model are separate. Review downloaded instructions and code before running them. No extensions, permissions or account access are required for the local helpers.

## Choose one installation

For each path use a new project. Check the release hashes first. Replace the absolute example paths with your own. The plugin ZIP and source archive serve different purposes.

**Direct Pi** — use Microsoft Agent Package Manager 0.42.0 (`apm`) with the plugin ZIP. From an empty directory containing only an `apm.yml` like this:

```yaml
name: loam-consumer
version: 1.0.0
dependencies:
  apm: []
```

```sh
apm install --target pi --no-trust-bin "/absolute/path/loam-commander-1.3.1.zip"
```

Pi gets `.pi/prompts/loam.md` and `.agents/skills/loam-deck-building/`, not a named agent. Installing files does **not** grant project trust. Pi 1.10.0 skips automatic discovery of these resources in an untrusted project. After reviewing the Skill, its resources and the prompt, start **Pi 1.10.0** from this fresh project with just those entry points:

```sh
pi --no-extensions --no-skills --no-prompt-templates --no-approve --skill .agents/skills/loam-deck-building/SKILL.md --prompt-template .pi/prompts/loam.md
```

This selects the reviewed files for this run without granting project trust. On other versions check `pi --help` for supported flags. To connect your account, type **`/loam connect Archidekt`**. Use only the desktop dialog for your Archidekt username and password. Loam verifies the login and stores it in your OS keyring. To stay offline, try `/loam Help me choose a commander for a deck built around clues using only my notes.`

**Bazframe** — use a compatible build with APM profile import and APM 0.42.0 on PATH. On macOS, in a fresh isolated Bazframe and Pi environment, run:

```sh
bazframe profile import --provider apm "/absolute/path/loam-commander-1.3.1.zip"
bazframe profile list
```

This creates an inactive profile. Review before selecting it.

**Source** — extract `loam-commander-1.3.1-source.tar.gz` into an empty directory, keeping `.apm/` beside `apm.yml` and this README. From that directory use `apm install --target codex,pi --no-trust-bin` to deploy the local source. Codex receives `.codex/agents/loam.toml`, Pi receives the prompt, and both use the shared Skill. The source tarball is not the installable plugin ZIP.

## Use an installed Skill

Keep your shell in the **consumer project root**, even when running from another installation. Set `skill` to the absolute path of the directory containing the selected `SKILL.md`. For direct Pi in a POSIX shell:

```sh
skill="$PWD/.agents/skills/loam-deck-building"
node "$skill/scripts/cards.ts" stats

```

**First use.** Loam ships without a card catalog. Before the first card-dependent task run `node "<skill>/scripts/cards.ts" stats` from the player's project, substituting the actual skill directory. If empty, ask once, then wait: “May I download the large public Oracle Cards file directly from Scryfall and save a local Commander cache in this project's .loam/cards.json? Or shall we stay offline?” No deck details are needed. Only after an explicit yes run `node "<skill>/scripts/cards.ts" bulk --live`, check success and stats, then resume the request. Refresh only on separate approval. For no, cancel, an offline request, or failure, make no further request or cache write. Work from supplied text or existing deck files, explain verification gaps and avoid guessing. Do not ask again after refusal in the same session. A missing card alone never authorizes network use.

For a manual refresh or first download **only after consent**, run the command below from the project root. It contacts the Scryfall bulk index and data host. A large download and working memory are required. No API key, deck details or private names are sent. Cancel by declining, or interrupt an in-progress download before publication. Installation, startup, stats and local search never fetch data.

```sh
node "$skill/scripts/cards.ts" bulk --live
node "$skill/scripts/cards.ts" stats
```

The same command refreshes the project cache by validating the new response before replacing the old file. A refresh replaces the Commander legal and banned set and may drop absent rows. Use a single writer. A failed transfer leaves any existing cache intact. If offline, discuss supplied card text, deck structure and probabilities. Card search and enriched saves require cached records. The bracket tool uses available Game Changer flags, reports unknowns and uses text heuristics for denial and extra turns. Review those manually. [Data notice](.apm/skills/loam-deck-building/NOTICE.md).

Follow [SKILL.md](.apm/skills/loam-deck-building/SKILL.md) and [DECK.md](.apm/skills/loam-deck-building/DECK.md) for intake, row schema, checks and review. With a prepared JSON array in `draft.json`, for example:

```sh
node "$skill/scripts/deck.ts" save "Clue draft" --enrich < draft.json
node "$skill/scripts/deck.ts" reopen "Clue draft"
node "$skill/scripts/deck.ts" preview "Clue draft"
node "$skill/scripts/deck-verify.ts" "Clue draft"
```

`save` creates a new deck under `mtg/decks/` in the project. Preserve raw `decklist.json` and its companion primer, scratchpad and todos. Reopen on restart. Review changes, check counts and stale references, and correct the primer before binding. Main-only queries and text exports omit reserves and are not round-trip saves. Keep backups before replacing lists or syncing. Project files may also include `.loam/` card data and `logs/sessions.md`. Treat the installed Skill as read-only. [GUARD.md](.apm/skills/loam-deck-building/GUARD.md) describes optional, manual Pi checks; they do not load automatically.

For theme weights and primer checks, see [THEMES.md](.apm/skills/loam-deck-building/THEMES.md). For card viewing, see [VIEW.md](.apm/skills/loam-deck-building/VIEW.md). Opening a viewer is optional: only the user should run `showcard.ts` with `--open`, after explicitly choosing to launch it. Ask for separate authorization before any web research.

## Open a deck

In Pi, ask `/loam Open Archidekt deck 12345` with your deck ID. Loam gives you the link and requests the page in your default browser. Your browser handles any sign-in. For a link without launching, ask for “link only”.

An approved Archidekt creation also gives you a link and opens the new empty deck by default. Say “don't open it” to skip the browser. If you ask for both creation and an upload, Loam shows the link first and waits for separate approval and verified population before opening it. A browser launch failure never calls for creating a second deck. Local drafts and ordinary edits do not open a page. See [the deck opening guide](.apm/skills/loam-deck-building/ARCHIDEKT.md) for `archidekt-open.ts ID` and the creation flag `--no-open`.

## Optional Archidekt setup

In Pi, say `/loam connect Archidekt`. Enter your Archidekt username and password only in the desktop prompt. Never paste them into chat. Loam verifies with archidekt.com before saving one entry in the OS keyring. It checks an existing Loam Vault entry instead of replacing it. Cancel to stop. Ask Loam to “check my Archidekt login”, “reconnect Archidekt” or “forget my Archidekt login” as needed. Connecting makes no deck changes and grants no general permission to read private decks.

Only account setup needs npm and the pinned desktop packages. The [account guide](.apm/skills/loam-deck-building/ARCHIDEKT.md) covers local status, platform requirements, recovery, private deck reads and exact write approval. Windows, macOS and Linux use the same single OS entry format. Account checks use an undocumented service endpoint. Private deck edits and creation were tested using simulated responses.

## Boundaries

- Any local cache is a snapshot. Card identity, prices and printing IDs may be missing or stale. A partial subtotal isn't a budget guarantee. Local checks, category advice and bracket estimates do not certify current legality, rulings, combo coverage or table fit.
- Keep work local unless you intend to contact a service. Public requests can disclose search terms, card names or deck IDs. Check [RESEARCH.md](.apm/skills/loam-deck-building/RESEARCH.md) and [ARCHIDEKT.md](.apm/skills/loam-deck-building/ARCHIDEKT.md) first. Sync can replace local data. Preview offline before considering changes. Account writes require separate informed approval and user-controlled setup. Do not put credentials in prompts, project files or the package. A new remote deck may be public; no private round trip or deletion is assured. Synthetic tests do not prove live account behavior. No personal decks, model setup or game engine are supplied.

## Test and build from a clean clone

From the repository root or clean extracted source, use Node 24.3+ within 24.x, Python 3 and APM 0.42.0. Choose a new output directory outside the source.

```sh
node test.mjs
node --test account.test.mjs
python3 build.py ../loam-1.3.1-dist
```

The tests use synthetic data. The build checks the reviewed files and both archives. Use the resulting ZIP with the Direct Pi instructions above. Keep consumer projects and local data outside the source tree.
