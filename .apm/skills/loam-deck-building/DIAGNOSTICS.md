# Full deck review

Start from the [requested revision](DECK.md). For an Archidekt review, use the [online scorecard](ARCHIDEKT.md) with permission. A local folder and an online deck can differ. Say which you checked.

Read [card evidence](CARDS.md) for every nonland and relevant land before reasoning. Consult the [topic index](mtg/knowledge/deckbuilding/README.md) selectively. Work through these questions internally.

   - What does the commander reward or enable?
   - Which cards interact with that mechanic, and how?
   - What's the engine loop? (e.g., reduce costs → cast more → trigger commander more → draw/copy → cast more)
   - Why is each unusual card choice in the deck? Assume the builder had a reason.
   - Which cards are pulling their weight? Which feel like they're in a different deck?
   - Are there cards or sub-strategies that could be replaced with something more synergistic?
   - Could a different mechanical approach serve the same goal better?

## Talk through the result

Explain the engine and the first likely bottleneck in a few sentences. Separate observed counts from recommendations. Ask one question about the player's actual games if a choice needs context. For example, “How often do you get to untap with that engine?” Use the answer to revise the diagnosis. Recheck Oracle text when challenged. Defend a suggestion with evidence if it still fits.

For a requested round of upgrades, pair each cut with an addition, three to five at a time unless the player specifies a different number. Explain the changed role, cost and downside. Let the player choose before changing the list.

## Scorecard

Use [the guide](BUILD.md) and [category conventions](mtg/knowledge/category-conventions.md). Counts are diagnostic. Report the requested revision, main copies, commander, curve, coverage of selected prices and only the relevant counts versus the [#658 reference](mtg/knowledge/command-zone-templates.md). Show a full table on request. A multi-role card can appear in multiple buckets. A tag is only a claim about a card's job.

An engine can run extra theme slots, a fast Voltron deck can need fewer sweepers, and control can need more. Check the actual clock and what happens after removal. Check selection separately from net card advantage. When writing an authorized primer, record each deliberate exception and the evidence for it.

## Category Classification Guide

Cards often serve multiple categories. Identify a primary role and flag meaningful overlaps.

**Ramp:** Produces mana or fetches lands. Sol Ring, Cultivate, Signets, Dorks.

**Card Advantage:** Nets at least one card after accounting for the card or permanent spent. Repeatable draw engines, draw-two spells, and true two-for-ones qualify. Rhystic Study and Night's Whisper qualify; a cantrip, tutor, cycling ability, or Faithless Looting does not.

**Filtering:** Improves card selection without increasing total cards: cantrips, tutors, cycling, looting, rummaging, scry, and similar effects. A card can be both Filtering and Card Advantage when it both nets cards and improves selection, such as drawing two then discarding one from a repeatable permanent.

**Targeted Interaction:** Sets back one opposing spell, permanent, card, graveyard, or other resource. This includes removal, counters, bounce, discard, relevant graveyard hate, and temporary theft. In a general deck, tag theft serving this function as Targeted Interaction; in a theft-focused deck, Theft may also be a first-class strategy category.

**Protection:** Counterspells, bounce, and other reactive pieces that defend your board or game plan. These are interaction, but their primary role is keeping your stuff alive.

**Evasion vs Evasive:** "Evasion" = cards that grant evasion (Whispersilk Cloak, Trailblazer's Boots). "Evasive" = creatures that are inherently evasive (flying, unblockable, shadow).

**Mass Interaction:** Resets or broadly suppresses opposing resources. Wrath of God, Cyclonic Rift, Vandalblast, Farewell.

**Theme:** Cards specific to your commander's strategy that don't fit cleanly into a functional category.

## Red Flags

These historical tests invite questions. A flagged list can still be a good fit for the player. Check the actual deck size, strategy, speed and table before making a cut.

### Quantitative
- Fewer than 36 lands
- Fewer than 8 ramp sources
- Fewer than 8 card advantage sources
- Fewer than 10 total interaction pieces
- Average CMC above 3.8
- More than 5 cards at 6+ CMC
- No instant-speed interaction
- Commander has no protection and is critical to the game plan

### Qualitative (Snail-Derived)
- **Orphan synergies** — More than 3 sub-themes with fewer than 8 cards each. These create dead draws when half the package shows up without the other half.
- **Split threat profile** — Commander is both a combo piece AND a value engine. Opponents will always assume the scariest version and remove on sight, sabotaging the fair gameplan 85% of the time.
- **Glass cannon** — Deck has no plan to win without commander. One removal spell and the deck stalls.
- **Win-more cards** — Multiple cards that are only good when already winning (amplifiers without consistent setup). Test: "Would I be happy to draw this when I'm behind?"
- **Fake proactivity** — Goad and theft effects counted as win conditions. These are defensive tools, not a way to close games.
- **Speed-interaction mismatch** — Slow grindy deck with <14 interaction (will get overrun). Fast combo/aggro deck with 18+ interaction (wasting clock on answers instead of threats).
- **Feast-or-famine power profile** — Deck contains cards that create a fundamentally different kind of game when drawn (one-card combos, massive power spikes). 20% of games are blowouts, 80% are puttering. Opponents can't perform meaningful threat assessment.

## Qualitative Diagnostics

Run these after the scorecard, before presenting findings:

### Dead Card Audit
For each theme card, ask: what conditions must be true for this card to be good? Count how many other cards in the deck create that condition. If the answer is "commander must be alive + specific board state + untap step," flag it. Cards that need 3+ conditions met simultaneously are almost always dead too often.

### Synergy Density Check
Group the theme cards into sub-packages. For each package, count enablers and payoffs separately. Use the ~30% rule: 6 enablers + 4 payoffs = both in top 15 only ~30% of the time. Packages below critical mass (~8 cards) need bulking up or cutting. No orphan synergies.

### Speed-Interaction Matching
Assess the deck's speed based on curve, wincon timing, and game plan:
- **Fast (aggro, fast combo):** Wants to win turns 5-8. Can go to 10-14 interaction.
- **Midrange:** Wins turns 8-12. CZ658 baseline of 16-18 interaction is correct.
- **Slow (control, grind):** Wins turns 12+. Needs 18-22 interaction, preferring engines and repeatable removal.

If speed and interaction density don't match, flag it.


## Follow the diagnosis

- Check a questionable engine with [coupled category analysis](CDA.md) and [draw odds](RESEARCH.md).
- For an engine that draws many cards without winning, measure [the distance to a finish](mtg/knowledge/loam/the-conversion-problem.md) and [which resource runs out](mtg/knowledge/loam/the-finite-engine.md).
- For a commander that repeatedly attracts removal, compare [perceived threats](mtg/knowledge/loam/threat-profile-theory.md) with what actually wins.
- For an approved [EDHREC search](RESEARCH.md), name indicator cards unique to this strategy and exclude indicators for the other archetypes. Use the results only to fill stubborn gaps. Read the Oracle text before recommending a candidate.
