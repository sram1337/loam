# Card evidence and pricing

**First use.** Loam ships without a card catalog. Before the first card-dependent task run `node "<skill>/scripts/cards.ts" stats` from the player's project, substituting the actual skill directory. If empty, ask once, then wait: “May I download the large public Oracle Cards file directly from Scryfall and save a local Commander cache in this project's .loam/cards.json? Or shall we stay offline?” No deck details are needed. Only after an explicit yes run `node "<skill>/scripts/cards.ts" bulk --live`, check success and stats, then resume the request. Refresh only on separate approval. For no, cancel, an offline request, or failure, make no further request or cache write. Work from supplied text or existing deck files, explain verification gaps and avoid guessing. Do not ask again after refusal in the same session. A missing card alone never authorizes network use.

From the player's project, substitute the actual absolute skill directory. Run with Node 24. These examples are offline. Lookups and search require a populated cache:

```sh
node "/absolute/path/to/loam-deck-building/scripts/cards.ts" stats
node "/absolute/path/to/loam-deck-building/scripts/cards.ts" lookup "Glissa Sunslayer"
node "/absolute/path/to/loam-deck-building/scripts/cards.ts" search "^Sol Ring$"
node "/absolute/path/to/loam-deck-building/scripts/cards.ts" search --type "Legendary Creature" --color BG "whenever.*dies"
node "/absolute/path/to/loam-deck-building/scripts/cards.ts" search --type Enchantment --color WB --cmc "<=3" "destroy"
node "/absolute/path/to/loam-deck-building/scripts/cards.ts" search --keyword Flying --type Creature --color WU --power 2 --toughness 2
```

- `lookup` takes a literal name, including punctuation. For a front-face match check the returned full name. Save canonical full names, including both faces where applicable. IDs and prices may be absent.
- `search` combines filters and one optional case-insensitive JavaScript regex over name **or** Oracle text. `--type` also takes a regex. `--keyword` matches a whole keyword ignoring case. `--color` allows identities contained in the given colors (including colorless); `C` selects colorless identity. This does not check land types or eligibility.
- `--cmc` needs a quoted comparison (`=`, `<`, `>`, `<=`, `>=`) and whole number. Power and toughness are exact strings. Results are `{count, cards}` sorted by mana value then name. Narrow broad matches, don't assume the first page is exhaustive. Inspect commanderLegal on every result. False includes banned cards and null means unknown. Do not recommend either for Commander without verification. A search is not a printing lookup.

For one or more card images follow [VIEW.md](VIEW.md). `showcard.ts` previews Scryfall image URLs offline, one exact name per argument. A generated link is unverified; opening it discloses the card name. Give the player the links and leave opening them to the player. Images don't replace Oracle text. For optional web research, use an available harness tool only with explicit permission for the query and source. Never send private deck notes.

## Batch and text gate

Pass a list on **stdin** to each of these commands, one exact card name per line, optionally prefixed by quantity and a space. Example input: `1 Glissa Sunslayer` and `1 Sol Ring` on separate lines. Don't include headings, set codes or comments.

```sh
node "/absolute/path/to/loam-deck-building/scripts/scryfall.ts" collection
node "/absolute/path/to/loam-deck-building/scripts/scryfall.ts" price
```

1. For a specific choice, read each involved card's current available Oracle text, costs, types, identity and relevant stats. For a full build or review read every nonland and all relevant land abilities. An enriched list can supply evidence; verify new, incomplete, inconsistent or unfamiliar rows against the catalog. Read all batches, including any truncated results.
2. Check `found`, `not_found`, `illegal` and `unknown_legality`. An absent, ambiguous, incomplete or stale record is a gap, not evidence of illegality or permission to invent text. Ask for the text or an authorized refresh. Check all faces and identity, not just the search hit.
3. Parse who controls the ability, what it watches, costs versus effects, zones, targets, timing and limits such as “once each turn” or “one or more.” Distinguish casting from entering, creating a copy from casting a copy, and an attack declaration from entering attacking. Trace payment and resolution before recommending a line. Use [rules and research](RESEARCH.md) for a ruling; if unavailable state the uncertainty. The snapshot is not a current rules or ban-list feed.

## Cost and coverage

Ask whether a cap means total, per card, purchases only, or a selected printing. Local name-based USD prices are snapshot estimates, not offers or quotes for specific IDs. Verification and the scorecard use saved TCGplayer quotes for selected printings and finishes where available; only unpinned names can use snapshot estimates. Missing selected quotes are never filled with name estimates. Separate the two subtotals and check the reported policy; saved quotes are not live.

Apply the [category policy](DECK.md) before comparing totals. A price-only exclusion (`includedInPrice: false`) leaves a main card in the deck, even though it contributes nothing to the quoted subtotal. Name-only price input doesn't carry those flags. Compare **all** main copies for selected-printing matches. Report `price_excluded` separately from basic lands and missing quotes. A category price exclusion makes the total partial and blocks explicit budget or per-card caps. State which costs a comparison actually covers. Multiply by quantities; zero or unavailable prices aren't free. If `total_is_partial` or names or quotes are missing, report a **subtotal** plus unpriced items. Don't silently approve a cap. For alternatives, compare the actual lost option (instant speed, untapped source, target range) rather than just dollars. Apply requested caps to the [saved-deck verification](DECK.md).

## Optional online operations

Only after specific permission for the data sent and any local writes. Never switch automatically from a failed local command. These are argument forms for the same absolute scripts, not setup steps:

- `scryfall.ts card NAME --live`, `scryfall.ts search --live QUERY` (Scryfall syntax), or `scryfall.ts collection --live` send the requested names or query to Scryfall. `deck-verify.ts FOLDER --live` submits main names for batch validation. Even a card-format status doesn't prove a deck legal.
- `cards.ts enrich --live NAME …` refreshes specific names; `cards.ts bulk --live` is a large catalog download. They can update project `.loam/cards.json`, not the installation or an existing saved list. Named batches with misses may still save found rows. Bulk replaces the cache with the downloaded legal and banned Commander rows. A failed bulk update keeps the previous file. Use only one cache writer at a time. This differs from **offline** `deck.ts save FOLDER --enrich`. Re-evaluate changed data before relying on old checks.
- `scryfall.ts price --live` requests TCGplayer pricing via Archidekt by name; `--live --deck ID` requests public selected printings and finishes. For verification against a public deck use `deck-verify.ts FOLDER --live --selected ID` only with approval for both services. Compare quantities and printing identity before accepting a match. See [preparation](PREPARE.md).
