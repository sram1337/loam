# Build, categorize, analyze and pilot

Choose the depth using [the session guide](SESSION.md). For a broad review, [select the right revision](DECK.md), then read [the diagnostic checklist](DIAGNOSTICS.md). Keep high-level answers concise. Explain the important tradeoff before offering a full report.

## Find the deck in the player's idea

What should a satisfying turn look like? Translate that into actions before card names. “Build up, then spend it all” could mean banking Treasure for an X spell or accumulating counters for combat. One asks when to spend resources; the other asks how much to expose to removal. Offer the distinction, not a questionnaire. If the player has fixed a commander, start with what that card actually rewards. Carry forward table speed, desired novelty, budget, exclusions, favorite cards and the decisions the player wants to keep.

1. [Search and read the cards](CARDS.md). Approach a theme from several angles: for value when a creature departs, try `leaves the battlefield`, `whenever.*dies`, `sacrifice` and `return.*from.*graveyard`. These don't have the same timing or removal exposure. Filter potential leaders by type and text, check eligibility, then search support in their identity. Choose a lead in the [pair index](mtg/knowledge/mechanic-index.md). Read its rating and rationale in the [original matrix](mtg/knowledge/mechanic-synergies.md) before deciding if it fits. The installed helper avoids truncating the full guide.
2. Compare commanders by the job each supplies. An **enabler** provides setup or resources; find ways to spend them. A **payoff** converts setup into progress; include enablers and protection. An **enhancer** multiplies value; build a board that functions without it. A **counterweight** patches a weakness, such as refilling a go-wide deck; include backup for that job. Explain what the library must supply, how removal changes the plan and how the choice affects the finish.
3. Describe the engine as a sequence: input → event → output → next action. For example, cheap bodies feed a sacrifice outlet, death triggers make cards or mana, and those resources cast more bodies. A drain payoff can close without extending the engine. Count actual costs and finite fuel; don't call a sequence an infinite loop. Identify what happens if opponents exile the graveyard or remove the outlet.
4. Give the player an early decision when it changes the build. Preserve their approved choices when filling the rest. Don't replace them silently with more popular cards. Use the [topic index](mtg/knowledge/deckbuilding/README.md) selectively, not as a mandatory reading list.

Use the exact mechanic labels from the index. Either order works. One argument returns every partner. Try these calls.

```sh
node "<skill>/scripts/mechanics.ts" blink etb
node "<skill>/scripts/mechanics.ts" sacrifice-outlet
```

A high rating is a hypothesis. Check who controls the object, whether it returns in time, which triggers apply and whether that interaction advances the player's goal. Explain the actual sequence. The original marks first-strike + indestructible as `none` with no rationale, returned as `why: null`. Empty results do not rule out synergy. Check adjacent mechanics and card text.

## Allocate the 100

Use [Command Zone #658](mtg/knowledge/command-zone-templates.md) for comparison: **38 lands, 10 ramp, 12 card advantage, 12 targeted interaction, 6 mass interaction and about 22 theme roles**. Count each physical card once toward 100 including the commander(s); roles overlap. The player's exact land target or other hard constraint takes precedence. Justify differences by the curve, colors, table and game plan, not a desire to improve a score.

- **Mana first.** Sketch actual turns through the first payoff. A four-mana commander on turn three needs the third land drop plus working acceleration, not just a high ramp total. Count sources which produce required colors *on time*, allowing for tapped lands, activation costs, restrictions and summoning sickness. Check double-colored costs and a plan after a wipe. Compare nonland average mana value (3–3.5 is one midrange reference) with the distribution, alternative costs and turn-by-turn bottlenecks. Inspect two-mana plays and competition at the commander's cost.
- **Access and resilience.** Separate selection from net cards. Match immediate refills to a deck that empties its hand and repeatable sources to a deck that can wait. Ask which draw works when the board is empty. Keep a way to progress without the commander after two removals.
- **Answers.** Identify what actually stops the deck: a blocker, a noncreature lock, graveyard hate, a spell on the stack, a sweeper? Count relevant answers at the mana and timing available, including protection where appropriate. A creature wipe can be a liability for the player with the largest army.
- **Theme and finish.** Search for the missing job rather than a famous staple. Favor cards that carry a necessary role while advancing the theme. Check the floor without support, impact on arrival versus after an untap, redundancy, and usefulness ahead, behind, at parity and as a topdeck. An expensive amplifier that only improves a winning board may be worse than a modest source of bodies after a reset.

## Assign roles from normal use

Read the [original category conventions](mtg/knowledge/category-conventions.md) before a recategorization. Review the intended assignments with the player. Never scan their collection by default.

Read Oracle text and establish the engine first. Tag **material jobs in this build**. Don't list every incidental mode. Use the full category array for real overlaps, e.g. a mana creature may be both `Ramp` and an important creature-type enabler. If one card must choose between jobs, don't count on both in the same turn.

| Preferred label | Test |
| --- | --- |
| `Commander`, `Land` | Identify every commander. Tag intended land drops; separately count front-face lands, optional modal land backs, and permanents that must transform later. |
| `Ramp` | Produces mana ahead of ordinary land drops or reliably reduces relevant costs. Finding a land for hand alone helps consistency, not acceleration. |
| `Card Advantage` | Net at least one card or equivalent after costs. One spell drawing two is +1. Check whether temporary access can be used in time. |
| `Filtering` | Selection without net gain: a one-for-one tutor, cycling, cantrip, loot or rummage. Repeatable selection can also be advantage if net positive. Recheck legacy `Draw` labels. |
| `Targeted Interaction` | Sets back one opposing resource, including a counter, bounce, removal, discard, or relevant graveyard hate. Taking a blocker can qualify; simply borrowing value need not. |
| `Mass Interaction` | A broad reset or suppression; `Board Wipe` is a narrower alternative, not an extra copy. |
| `Protection` | Preserves the plan, board, engine or attacker. A defensive trick doesn't automatically answer an opposing threat. |
| Strategy tags | Use concise names such as `Tokens`, `Blink`, `Recursion`, `Sacrifice Outlet`, `Death Payoff` or `Finisher` where their density affects decisions. Distinguish granting evasion from being evasive. |

For a recategorization, audit each intended row, including printing and zone when names repeat. Propose existing → new tags and note ambiguous cases. Validate full coverage and no duplicate assignment. Preserve commander and reserve markers, custom exclusions, price-only exclusions and category flags. Check whether changing a tag would change main membership or pricing before applying it. Change **only** approved categories via the [local revision workflow](DECK.md). Separate any proposed cuts or service changes. Re-query main groups and show sorted role counts, card names, overlaps, untagged rows and surprising assignments. Compare quantities, zones, order and unrelated metadata with the original. Review prose even if the hash hasn't changed.

## Review the system, then the scorecard

Use [the full review](DIAGNOSTICS.md) for broad work. For interdependent roles, follow [CDA](CDA.md). Ground a recommendation in the actual game state, [answer density](mtg/knowledge/deckbuilding/speed-determines-interaction.md) and [verified probabilities](RESEARCH.md).

For a full review, read the current list and notes, reconstruct the intended engine and ask what the player sees in actual games. Assume unusual choices may solve a real problem. Lead with that mechanism and the bottleneck, not a grade. Re-derive the diagnosis if the player corrects it.

- **Dependency audit:** For each weak topdeck, name the conditions it needs. Count actual supporting cards by text, not tags. Track enablers and payoffs separately. Verify they can be drawn *and used* in sequence. A cheap piece always available in the command zone changes the analysis. Use [density, odds and rules](RESEARCH.md) and [support math](mtg/knowledge/deckbuilding/synergy-support-math.md); check a package with few hits before cutting it. For a coupled engine compare more fuel vs more outlets vs more payoff at fixed slots. Identify the first resource that runs out.
- **Primer support:** For an existing primer, compare the named themes with their actual main-deck support using [theme weights](THEMES.md). Investigate a mismatch by reading the cards; a low count alone isn't a reason to cut a theme or rewrite a primer.
- **Variance:** Which draw radically changes the game? Does a single card combo with the commander? Do tutors always find it? Does the shortcut remove the decisions the player wanted? Check the requested table expectations even if the bracket tool says nothing.
- **Speed:** Compare the first threatening turn with the table's clock. [Interaction ranges](mtg/knowledge/deckbuilding/speed-determines-interaction.md) are discussion prompts. Slow decks may need repeatable answers; fast ones may need cheap protection. Check instant-speed coverage and how much mana is actually left open.
- **Evidence:** Use category queries, verifier, scorecard and bracket per [DECK.md](DECK.md). Report relevant count vs reference, actual card jobs, functional overlap, curve, pricing coverage, and why a deviation is deliberate or a risk. Buckets are tag-based with heuristics: legacy `Draw` may overstate advantage, wipe text can reclassify removal, and a theme bucket does not prove synergy. Prefer actual deck evidence. Use optional archetype research only to fill a specific gap.
- **Action:** Present paired cut → addition with what improves, what gets worse, and which matchups or sequences change. A budget replacement might trade broad coverage for speed. Ask before applying advice. At an agreed save preserve reasoning and a concrete next test, not just the list.

## Turn the list into play notes

Use only cards verified in this revision. Label an illustration as such, not a played game or a guaranteed result.

1. **Keep or ship:** identify untapped sources, color requirements, first meaningful play and what a missing land drop costs. Contrast a curve that establishes the engine with a hand of payoffs and no setup. Explain when a slower keep works against this table.
2. **Develop:** write a plausible sequence with lands, mana spent and held up, tapped permanents, summoning sickness and trigger timing. Compare casting the commander on curve with waiting for protection or immediate value.
3. **Convert:** state the board required, whose turn, realistic targets, and the move opponents can interrupt. For a combat finish, count eligible attackers *after* tapping mana creatures, blockers, evasion, extra costs and damage to each opponent. Example: five unblocked 1/1s with +3/+3 deal 20, not enough for three opponents at 40. If two were tapped to pay for the effect, only 12 gets through. Show how the deck creates the missing damage or wins over multiple turns.
4. **Recover:** name the alternative line after removal, a wipe, a stalled draw engine or commander tax. Which card should stay in hand? Can the deck win without that permanent? Turn the least certain assumption into a measurable follow-up, such as whether a post-wipe turn can both rebuild and leave protection up.
