# Check primer claims against the saved deck

Run from the player's project with Node.js 24.3+ in the 24.x line. Substitute the absolute installed skill path and the chosen folder name or numeric local ID. These commands only read local files. Output is JSON by default (`--json` also works); choose `--text` for a shorter human report.

## One deck

```sh
node "/absolute/path/to/loam-deck-building/scripts/theme-weights.ts" "Sample Build"
node "/absolute/path/to/loam-deck-building/scripts/theme-weights.ts" "Sample Build" --primer-only --text
node "/absolute/path/to/loam-deck-building/scripts/theme-weights.ts" "Sample Build" --by-category
```

Compare the two views before suggesting changes:

- **`primer_sections`**: each `##` or `###` heading's body, including child subsections, up to the next heading at that level or above. Counts **distinct library card names**, even for repeated mentions, multiple copies or either face of a ` // ` card. Looks for literal, case-sensitive whole names in prose and title-like `**bold**` names. `bold_card_like` counts candidate spans, including possible stale names. A section with neither a match nor a candidate is omitted; no primer means no sections. These are text heuristics, not semantic verification. Ordinary words can match cards and unstated roles are missed.
- **`decklist_categories`**: copies per exact category tag, independent of prose. A card can support several categories. Don't sum overlapping groups. A large category and a short primer section may mean the primer omits its supporting cards, or the category serves another purpose. Read the cards before deciding which.

Both views use the main list. Sideboard, Maybeboard and custom deck-excluded rows are out. A mixed row with any `includedInDeck:false` tag is out; price-only exclusions stay in. Preserve `archidekt.json` for the custom flags. All Commander-tagged copies leave the library. Without a Commander tag the report assumes one fewer library card than main copies, but cannot identify which name to exclude. Correct the tags before relying on the estimate.

`thin` means **fewer than four pieces**, not a verdict. The exact hypergeometric model uses `1 − C(N−K,n)/C(N,n)` with library size `N`, that view's piece count `K` and cards seen `n` capped at `N`. `p_opening`, `p_t7`, `p_t12` are fractions for seeing at least one piece in 7, 14 and 19 cards respectively. For four pieces in 99 cards that's about 26%, 46% and 58%. Section odds model one copy per distinct name; use category counts for copy density. No mulligans, tutors or extra draws are modeled. Seeing one piece doesn't establish a working combo, timing or impact.

## Authorized batch review

Only run these if the player authorized reading **all** matching decks. Both sweeps process folders with **both** `decklist.json` and `primer.md` in the local deck roots (`mtg/decks` and legacy `decks`, or `LOAM_DECKS_DIR` if set). An empty result doesn't prove every list has a primer.

```sh
node "/absolute/path/to/loam-deck-building/scripts/theme-weights.ts" --all
node "/absolute/path/to/loam-deck-building/scripts/lint-primers.ts"
node "/absolute/path/to/loam-deck-building/scripts/lint-primers.ts" --strict --text
```

`--all` returns `reports`. Lint returns `strict` and `results`. Inspect `stale_refs` and `hash_status` from primer drift (the whole saved list, including reserves), then review main-library support. `thin_engines` covers engine, wincon, win condition, combo and payoff headings; `thin_other` covers remaining thin sections. The short text view shows the latter only in strict mode.

Lint exits **1** for stale references or a hash mismatch. `--strict` also fails any thin primer section. Missing bindings are advisory, as are thin categories. An operational error instead writes JSON to stderr and exits nonzero. Neither check edits or binds anything. Correct stale claims, review the list and primer, then follow the [explicit binding workflow](DECK.md).
