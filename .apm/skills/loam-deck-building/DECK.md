# Deck mode: from request to verified revision

Stay in the player's project. In every example substitute the actual absolute skill directory and player-selected folder. Use Node.js 24.3+ within 24.x supporting `import.meta.main` (tested 24.14.1). Empty stdout is a failed check even on exit 0. Choose the new or existing path. Run commands **separately, in order**; supply specified stdin as literal data, not interpolated shell code. Stop at a failure, inspect both output and status, and report any partial changes. Use a single writer: file replacement is not a multi-file transaction. If a save is interrupted, inspect the actual files before doing more. Use the same steps with or without the [Pi guard](GUARD.md).

## Understand the job

Use [the session flow](SESSION.md) for a build, review, or close. Keep the answer as short as the request allows. Follow [card viewing](VIEW.md) directly for image requests.

For an Archidekt URL or ID, distinguish “open the page”, “review the online deck” and “reopen my local list”. A bare link needs one intake question. For a review of the service version, get the [required read approval](ARCHIDEKT.md) and use the online scorecard. Do not run the local scorecard on its ID or URL as a substitute. If the read fails or is declined, report that gap and offer a supplied export or a clearly labeled local review. Never sync to answer a read-only question.

- A question gets a direct answer. No goal yet? Ask “Existing deck or new build?” For a bare list or link ask “What would you like to do with this deck?” One question at a time, only when needed. Offline, ask for a local export instead of fetching a URL.
- Fix a symptom at the turn it occurs. For example, if aggression is the problem, compare the first blocker and first usable answer against the turn damage becomes unmanageable. Don't redesign a deck to answer a swap question.
- For a new build, record the player's choices and restrictions as you go. Use [BUILD.md](BUILD.md) for the plan and role tags; consult [CARDS.md](CARDS.md) before evaluating specific cards. Distinguish a proposal from an approved change. A list request without a save request can be answered in the conversation: check against the snapshot, sum main copies, show play notes, and identify unrun file checks. Never create a deck just to run a report.

## 1. Resume from disk, not memory

If the player explicitly asks to open an Archidekt page, follow [the browser instructions](ARCHIDEKT.md) instead of loading a local list. A bare URL still needs a goal.

For a named existing local deck, re-open by the literal folder name or numeric ID recorded in `.archidekt-id` (also after a rename). This is local; **no remote ID needed**. Missing, ambiguous, unreadable or malformed? Stop and ask for the correct location or input; do not recreate, sync, or try a different project.

```sh
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" reopen "Sample Build"
node "/absolute/path/to/loam-deck-building/scripts/primer-drift.ts" "Sample Build" --json
```

Run the drift command only if `primer.md` exists. A missing primer on a synced or older deck means unbound; don't invent prior notes. On an authorized save, initialize it via `notes` after list review and run drift then. Read the raw `cards` and any `legacyReserves`. Use `todos` for the next step, compare `primer` against the list and drift, then `scratchpad` for decisions. Check `readme` for older saves if needed. Treat missing notes as unknown. Report a recovered follow-up **before** changing it. Resolve discrepancies against the actual rows and player intent. Never treat a matching hash as proof of correct prose.

New saves go to `mtg/decks/<folder>/` under the project. Use one portable, human-readable folder component, not a path. Existing unique legacy `decks/` folders are discoverable. A user-specified `LOAM_DECKS_DIR` overrides the root; keep it within the authorized project and consistent across calls. Do not change it to bypass an ambiguity.

### When `reopen` is truncated

Pi may show only the last 50 KiB of a long command result, hiding the folder, directory and notes. A partial result is not a complete read. After a successful but truncated reopen, run the compact local hash helper with the **same** folder or numeric ID. For example, substituting the real ID:

```sh
node "/absolute/path/to/loam-deck-building/scripts/decklist-hash.ts" 12345 --json
```

1. Use the returned `folder`, even if renamed. Locate that exact folder in the one authorized root: check project `mtg/decks/` and legacy `decks/` for a unique match, or only the configured override if provided. For a bound ID confirm `.archidekt-id`. Stop on any ambiguity, conflict or missing list; don't assume the ID is a directory name.
2. Use Pi `read` on the resolved `decklist.json` **from line 1**, then consecutive chunks at the next unread line until EOF. Read `todos.md`, `primer.md` and `scratchpad.md` the same way when present (also `README.md` for legacy context). Review any applicable separate legacy reserves. Don't skip the start of a file just because the tail appeared in `reopen`.
3. Compare row count with `cards` in the hash report, not the number of copies. Check again for changes before acting. If any file can't be read fully or the revision changes during reading, stop and resolve that first. Repeat this procedure after changes whenever needed.

## 2. Make only the requested change

**New local deck.** Resolve every name and review the text first. Use this create-only command with the **whole array** on stdin. `--enrich` is essential: fill missing Oracle, type, cost, identity, keyword, stat, price and ID fields as available from local data. Resolve unknowns; don't drop the flag to force a save. Never fabricate missing metadata. Add notes after reading the result.

```sh
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" save "Sample Build" --enrich
```

`decklist.json` is a raw JSON array, **not** an object or a query result. Illustrative row format. Replace both fictional names with exact cached names before using --enrich.

```json
[{"name":"Example Accelerator","quantity":1,"categories":["Ramp"]},
 {"name":"Example Woodland","quantity":12,"categories":["Land"]}]
```

- Use a canonical full name, positive safe-integer `quantity`, and an array of nonempty category strings (possibly `[]`). Mark each commander `Commander`. Preserve split printings as distinct rows. Only combine identical copies with the same metadata and roles.
- Preserve every raw row, all labels and the category definitions with their inclusion flags. For synced decks `archidekt.json` with `loamZones: "embedded"` means the separate reserve files are last-sync snapshots, **not** additional cards. On legacy split saves keep separate reserves untouched; `reopen` exposes them separately when applicable. Do not concatenate snapshots into a list.

**Which cards count?** Keep `archidekt.json.categories` with the synced list: the raw row array alone doesn't carry deck-level flags. Match current labels to definitions by trimmed, case-insensitive name. Apply Loam's category policy in order:

1. Trimmed, case-insensitive `Sideboard` takes precedence over `Maybeboard`. Keep both reserves out of main.
2. Of the remaining rows, if **any** assigned category has `includedInDeck: false`, count that row separately as excluded, not as a reserve or main. For example, `Ramp` plus an excluded custom category is still excluded. Don't infer exclusion from a custom name alone.
3. All other rows are main for the 100, queries, deck checks and plain-text export. If any assigned category has `includedInPrice: false`, exclude that main row from pricing, **not** from main. Report how many copies are omitted and why.

This is Loam's mixed-category policy, not a verified rule for the live service. If definitions are unavailable or conflicting, flag the uncertainty before claiming a match.

**One-for-one revision.** After step 1, look up both exact names. Check that the cut is a unique single-copy main row, the replacement isn't already in main, and its role and identity fit. Use the native swap, for example:

```sh
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" swap "Sample Build" "Mind Stone" "Thought Vessel"
```

This changes the list, not the notes. It keeps the slot and categories and obtains fresh card data for the incoming name. Compare before/after: only the agreed card changed, every other row, custom field, printing, quantity and reserve survived. If the tags no longer fit, explain and obtain agreement before recategorizing. Never copy the cut's text or IDs to its replacement.

**Larger approved edits.** Use `deck.ts save` with `--replace` only for an existing deck and a reviewed **complete** replacement array based on the latest `reopen.cards`. Preserve unknown keys, order, zones, note files, marker and all untouched metadata; never round-trip a query, scorecard or import text. Enrich new names; do not refill unrelated sparse rows when asked to leave them unchanged. Re-read before committing a replacement; if external edits intervened, stop and reconcile. Do not overwrite to recover from a failed creation.

## 3. Read back and check the saved revision

After creation, swap, replacement or sync, run `reopen` again **before writing any notes**. Read the actual decklist and compare with the brief, including all earlier selections and exclusions. Run the gates on this same revision:

```sh
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" reopen "Sample Build"
node "/absolute/path/to/loam-deck-building/scripts/deck-verify.ts" "Sample Build"
node "/absolute/path/to/loam-deck-building/scripts/scorecard.ts" "Sample Build"
node "/absolute/path/to/loam-deck-building/scripts/bracket.ts" check "Sample Build"
```

- Add `--lands N` to verification for a requested exact front-face land count, `--budget USD` and/or `--per-card USD` for requested caps. Substitute numbers. No assumed budget. See [pricing and coverage](CARDS.md). Read `verdict`, individual checks, missing data and warnings. A PASS applies only to the checks actually done; don't call a subtotal a verified budget.
- Sum **main quantities**, not rows or category totals: 100 including the commander(s). Reconcile front-face land types with modal spell-land options separately. Check singleton by name across printings except basics and explicit allowances; inspect the allowance text. Confirm commander eligibility, pairing conditions, combined color identity containment for **every** main card including lands, basic land types and special construction restrictions. A search hit alone proves none of this.
- Inspect batch validation and unresolved names. Report scorecard deviations, price gaps, bracket flags including Game Changers, mass land denial and extra turns. The bracket tool uses local game_changer flags when present. Missing flags are unknown. Mass land denial and extra turns are Oracle text indicators that can miss cards or overflag them. A heuristic doesn't certify a bracket, detect every combo, establish current bans, or settle a table agreement.
- A failure, missing prerequisite or uncertain constraint stays visible. Don't mark the deck complete or bind a failed revision as reviewed. Explain blockers, preserve a requested draft as such, and re-run the checks after an approved fix.

For role counts or drill-downs:

```sh
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" query "Sample Build" --group-by category
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" query "Sample Build" --category Ramp --fields name,quantity,cmc,oracleText
```

Queries show main only, with no enrichment. Missing fields need separate lookup. A repeated label counts once per row; roles can overlap. Review uncategorized cards too. Don't add group totals together.

## 4. Review notes, then bind

On each saved revision, even when the swap seems functionally identical, check drift before trusting the primer. Review actual text, game plan, role counts, named synergies, costs, weaknesses and win lines against the current main. After three exchanges about swaps or strategy, reread the primer and flag anything stale. Inspect `hash_status` **and** `stale_refs` separately. The SHA-1 covers sorted `quantity name` rows in `decklist.json`, including embedded reserves and excluded rows, not category flags, labels, IDs, prose or separate legacy files. A reorder or metadata-only change can leave it unchanged. The reference scan is heuristic: it can miss plain text, misread a bold heading, or accept a reference to a card now only in reserve or excluded from main.

For a primer's claimed themes, use [THEMES.md](THEMES.md) to compare section references with library support using `theme-weights.ts`. Use `lint-primers.ts` for an explicitly requested batch audit only when its whole scope is authorized. Inspect each result: a missing binding can be reported even on a successful exit. Neither helper replaces reading the current list and prose, checking drift or reviewing before binding.

```sh
node "/absolute/path/to/loam-deck-building/scripts/primer-drift.ts" "Sample Build" --json
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" notes "Sample Build"
```

For `notes` supply a JSON object on stdin. Each supplied key replaces the **entire** Markdown string; omit untouched keys, preserve existing frontmatter and prior history. For example, adapt this structure to the actual list:

```json
{"primer":"# Game plan\nDevelop mana, build a board and hold a refill for a reset.\n","scratchpad":"# Decisions\nKept the early acceleration package.\n","todos":"# Next test\n- [ ] Can this rebuild after the first wipe?\n"}
```

Use explicit `[[Card Name]]` or exact `**Card Name**` references for important current cards. Save a useful primer (mulligan, sequence, finish, recovery, intentional deviations), dated scratchpad (actual checks, decisions and swaps) and specific follow-up in todos. Update only affected claims and preserve unrelated tasks. Don't hide stale references by changing markup, resetting notes, or rebinding. If a claim is wrong, correct the explanation with authorization. If unresolved or outside scope, report it and leave the review open.

**After** checks and human-readable review, recheck drift. If the only binding issue is a missing or old stamp and there are no unresolved references, bind the reviewed version; also bind a freshly reviewed primer after a note revision. Binding stamps `decklist_hash` and `last_validated`. Verify again:

```sh
node "/absolute/path/to/loam-deck-building/scripts/primer-drift.ts" "Sample Build" --json
node "/absolute/path/to/loam-deck-building/scripts/primer-drift.ts" bind "Sample Build" --json
node "/absolute/path/to/loam-deck-building/scripts/primer-drift.ts" "Sample Build" --json
```

Require `match` **and** no stale references. Binding records review in primer frontmatter; it does not fix prose. If the deck changed during review, restart from disk.

## 5. Close the session

Use the [session reflection](SESSION.md) to identify missed evidence, unverified math or a corrected assumption. Report changed paths, actual additions/cuts, totals, caveats and next test. For an authorized session wrap, verify and bind the current reviewed revision this session, recheck drift, then use:

```sh
node "/absolute/path/to/loam-deck-building/scripts/deck.ts" wrap "Sample Build" --reviewed
```

Stdin: JSON object with complete updated `scratchpad` and `todos` Markdown strings plus `summary` for a new entry in project `logs/sessions.md`. Record the decision and why, what was checked, any corrected assumption or unresolved gap, and the next test. Never log secrets or a transcript. If the player only authorized deck files, leave the project log alone and mention the pending wrap. For a local import or service preview, follow [PREPARE.md](PREPARE.md).
