# Optional Pi deck checks

**The user decides whether to load code.** This Skill works without extensions. Installing or selecting it does not enable the guard. An agent must not load it for the user. Pi extensions run with the user's full process permissions. Review [loam-guard.ts](scripts/pi/loam-guard.ts) **and its imports** ([local-deck](scripts/lib/local-deck.ts), [zones](scripts/lib/archidekt-zones.ts), [drift](scripts/primer-drift.ts), [hash](scripts/decklist-hash.ts)) and verify the source before each new version. If unsure, use the manual procedure below.

## Opt in for one Pi process

Use **Node.js 24.3.0 or newer within 24.x** (tested with 24.14.1) and an extension-capable Pi (examples use Pi 1.10). Start in the player's project, not the installed Skill. Replace quoted absolute path examples with literal paths on your system, including the Windows drive where applicable. Choose **one** installation:

- **Direct APM:** after installing the Pi target, the Skill is at `.agents/skills/loam-deck-building` and the template at `.pi/prompts/loam.md`. To use just those project resources without granting project trust:

  ```text
  pi --no-approve --skill "/absolute/project/.agents/skills/loam-deck-building" --prompt-template "/absolute/project/.pi/prompts/loam.md" -e "/absolute/project/.agents/skills/loam-deck-building/scripts/pi/loam-guard.ts"
  ```

  The direct prompt is `/loam`.

- **Bazframe:** use a separately installed, selected Loam profile and the supported installed Pi adapter in the intended environment. Confirm with `bazframe profile current` and `/bazframe info` in Pi. Use the **active Skill's** location, not the adapter, profile instructions or an arbitrary tree. To find it without a model request, start `pi --offline --no-session --no-approve --mode rpc` in that environment and send this single line on stdin:

  ```json
  {"type":"get_commands"}
  ```

  Find `skill:loam-deck-building` in `data.commands`, check `sourceInfo.source` is `extension:bazframe`, and use the directory containing `sourceInfo.path` (`SKILL.md`). Close stdin. If missing or ambiguous, stop and check profile selection and adapter discovery. Review this exact tree, then start Pi anew:

  ```text
  pi --no-approve -e "/absolute/bazframe-home/profile-publishing/trees/actual-digest/root/loam-deck-building/scripts/pi/loam-guard.ts"
  ```

  Ask Loam directly; the profile doesn't install `/loam`. Re-resolve the path after changing the profile or updating it.

In either case, run **`/loam-guard`** in Pi. Expect “Loam guard active” and session status. If absent, don't assume enforcement. To turn it off, exit and start Pi without `-e`. Do not copy files to extension directories or change trust, permissions or settings. The guard registers no tools, starts no processes, writes no files and makes no network requests. Its local file checks run in the Pi process; it is not a sandbox.

## Manual procedure (also required with the guard)

Use [DECK.md](DECK.md) for commands, stdin schemas and review criteria. Use the selected Skill's absolute script paths, one call at a time; wait for success before the next step.

1. Check actual names and Oracle text with [local card lookups](CARDS.md) before recommendations. Verify numbers from source data. Never infer hidden text or account access.
2. **New:** save raw rows with `deck.ts save` and `--enrich`; save authored notes separately. **Existing:** `deck.ts reopen` by folder or ID. Stop on missing or ambiguous data. Read the list and history before editing. Use `deck.ts swap` for a single approved change. After creation, changes or a restart, reopen the current list before writing notes. Reconcile external edits; don't reconstruct from a query.

   **If `reopen` succeeds but Pi `bash` truncates its output**, the retained tail can omit `dir`, `folder` and notes. The guard won't count that result as a read. Run the compact helper with the same ID (replace `12345`) or folder:

   ```text
   node "/absolute/path/to/loam-deck-building/scripts/decklist-hash.ts" 12345 --json
   ```

   Use the returned `folder` even after a rename. Find a unique match in the authorized project roots (`mtg/decks/` or legacy `decks/`, or only `LOAM_DECKS_DIR` if configured). Confirm `.archidekt-id` for a numeric ID. Stop if missing, ambiguous or conflicting. In that folder use Pi `read` from line 1 in contiguous chunks to the end of `decklist.json`, then do the same for `primer.md`, `scratchpad.md`, `todos.md` and any legacy `README.md`. Stay in the project; no Pi temporary output file is needed.
3. Run `deck-verify.ts` for this revision; inspect the verdict, individual checks, scorecard, bracket and the player's constraints. Report unresolved failures and keep a failed deck a draft. Review the primer manually and with `primer-drift.ts`; correct stale claims with `deck.ts notes` while preserving unrelated text. A pass does not certify legality or strategy.
4. Only after review, run `primer-drift.ts bind`, then rerun drift. Require `hash_status: match` **and** empty `stale_refs`. Binding alone repairs no prose. Restart review if the list or primer changes.
5. At close, if authorized, use `deck.ts wrap` with `--reviewed` and complete updated scratchpad, todos and summary on stdin. Confirm the notes and project `logs/sessions.md`. Otherwise state what's pending; do not expand write permission to satisfy a reminder.

## What is checked

- Pi `write`/`edit` on `primer.md`, `scratchpad.md`, `todos.md` and an existing `decklist.json`, plus recognized `notes`, `swap`, `save --replace`, `bind` and `wrap` calls, need this deck's prior successful read or full `reopen` result. Use `save` for creation. A different deck, card search, failed read or partial list won't unlock notes. The session fingerprint covers the entire raw list, even metadata changes ignored by the primer's quantity/name hash. Deck roots follow [DECK.md](DECK.md), including legacy and override resolution. Direct Pi `read`/`write`/`edit` of `.env` and `.env.*` immediately inside a deck folder are blocked.
- Binding and wrapping require a successful `deck-verify.ts` PASS for this revision and no detected stale references. Wrapping also requires a successful bind in this session with unchanged list and primer and a matching primer hash. A successful observed mutation leaves a visible end-of-turn wrap reminder until successful wrap; `/loam-guard` shows pending decks. Session start, resume and reload reset this in-memory history.
- Helper recognition is limited to Pi `bash` or `powershell` tool calls starting with a simple literal invocation like `node "/absolute/skill/scripts/deck.ts" notes "Sample Build"`. Use this Skill's scripts, positional names before flags, ordinary quotes and unmodified JSON results. Finish the read before starting edits; parallel calls can be preflighted together. Pipelines, wrappers, substitutions, embedded notes in initial save, external sync, indirect paths, other tools and user shell commands can escape observation. Reopen after any such changes. If output is incomplete, use the full-file read procedure above and review pending checks by hand.
- Compared with the original project, these are deck-scoped checks and reminders, not global card-lookup credit, timed prompt injections, blanket secret filtering, Git hooks or exit blocks. No checks on unrelated development activity. A read cannot prove reasoning, Oracle coverage or consent. There is no lock against concurrent edits and no persistent session ledger. Verify actual files before declaring completion.
