# Testing the original deckbuilding heuristics

Read the [topic guide](deckbuilding/README.md) first. These checks from the portable edition qualify historical estimates. Verify costs, source counts, card wording and the player’s own constraints.

## Speed and interaction density

Use these historical planning ranges as comparisons, not deck requirements or predictions:

- **Fast:** 10–14 answers may suffice if pressure wins before other plans develop. Test cheap ways to clear a blocker or protect a key turn.
- **Midrange:** 16–18 is a comparison near the Command Zone reference. Balance trading early with developing a board and rebuilding.
- **Slow:** 18–22 may fit a longer game. Compare repeatable effects and scalable answers with one-for-one trades against several opponents.

Measure the threats that actually arrive before the deck can win. A fast table might require *more* early interaction, even in a fast deck. A creature-only wipe doesn't answer a spell-based finish. Ask what the pilot can afford to leave open and which answers still work while behind.

## Card overlap: virtual slots

One body that accelerates mana and triggers a creature engine can advance two plans in one slot. Count it in each material role but only once in the physical list. Avoid extra labels for incidental keywords or effects that rarely matter.

Distinguish simultaneous benefits from optional modes. A spell that either removes a target or draws cards offers flexibility; using it for one purpose can leave the other unmet. A mana creature cannot both tap to pay for an anthem and attack while tapped. Compare the floor of a flexible card with a specialist at the exact turn the role is needed.

## Pressure and table fit

Check the table's tolerance for resource denial before building around it. Compare effects by who can still act, whether they can remove the restriction, and how the deck will end the game.

- **Tax:** Additional costs can disrupt multi-spell turns and also strand a player already short on mana. Test your own curve under the same tax.
- **Life pressure:** Paying life for actions changes the clock; check whether lifegain or prevention negates it.
- **Partial resets:** Identify who selects what remains and who rebuilds fastest. Leaving some permanents isn't a guarantee of a playable recovery.
- **Spell limits:** Count how the restriction affects both the opposing sequence and your own engine. A second restriction may combine with the first to leave no useful action.

Compare a narrower answer to the actual threat before adding a broad restriction.

## Power variance awareness

Beyond a card's floor and ceiling, ask whether drawing it changes the kind of game the table is playing. Does an early resource spike give opponents time to respond? Can an otherwise fair commander suddenly win with one hidden card? Would opponents now be right to prioritize removing the commander even in games when the combo is absent?

If every tutor finds the same target, compare the deck with and without it. Is it the only way to close, an intentional centerpiece or a shortcut past the player's favorite decisions? Discuss the tradeoff rather than imposing a power preference.

## Connective tissue

Diagnose empty turns before adding cantrips:

- Expensive cards and no mana: inspect land count, colors and curve.
- Plenty of mana but conditional cards with no setup: inspect [synergy support](deckbuilding/synergy-support-math.md) and overly narrow answers.
- Useful effects in the list but no access in time: test cheap filtering, cycling, or utility bodies that replace themselves and advance the engine.
- An empty hand after deploying cheap spells: a cantrip by itself doesn't refill it. Compare a burst draw spell with an engine.

When a reactive deck leaves mana open, an instant-speed mana sink can turn an uneventful turn into progress. Count the mana it competes for before adding another.

## Mana curve

A nonland average mana value of 3.0–3.5 is a midrange comparison, not a prescription. Report the denominator and note if a helper includes the commander. Inspect the actual 0, 1, 2, 3, 4, 5 and 6+ buckets and distinguish printed value from expected spend on X costs, discounts, alternative costs and activations.

- What is the first turn with a meaningful play? Can a two-mana ramp, utility or interaction spell bridge into the next turn?
- If the commander is the default four-drop, when will the other four-drops actually be cast? Try a competing play one turn cheaper or an instant you can hold up.
- For each expensive card ask how it changes the board immediately and whether it is a live draw when behind. Two high-end cards can strand each other even if cheap cantrips keep the mean low.

## Card advantage: engines vs burst

Compare against twelve sources and distinguish net cards from access. Subtract the card cast, discarded or sacrificed before crediting a gain. A single spell to draw two is +1; a cantrip replaces itself. A permanent that draws on entry may leave both a body and a card.

- **Burst** refills an empty hand when the spell resolves. Compare the cost with the mana left to use the cards. Can it be cast after a board wipe?
- **Engines** depend on time or repeated actions. Count likely triggers before removal and the cost of the first trigger. A creature-cast engine may need a cheap creature in reserve; an upkeep engine may need to survive a turn cycle.
- **Selection** matters when one particular answer or combo piece is needed. In a redundant deck, raw volume may matter more. If the same tutor target always wins, check [variance](deckbuilding/power-variance-awareness.md).
- **Impulse access** needs enough mana and appropriate timing before the cards expire. **Recursion** needs stocked zones and can fail against exile. Neither label alone proves a net gain.

## Interaction and disruption

The reference splits eighteen roles into twelve targeted and six mass. Map each to actual threats: spells, creatures, artifacts, enchantments, graveyard resources, activated abilities or combat. Identify uncovered zones and restrictions; cheaper removal that misses the relevant target isn't an upgrade.

Instant-speed answers require leaving resources open. A deck that spends its turn attacking and equipping may need cheaper protection or proactive answers. A deck holding up permission benefits from another use for the mana if nobody presents a target. For a reset compare what survives, who rebuilds first and whether it actually stops the opposing win condition.

## The tribal trap

A creature type defines a pool, not a sequence of plays. Is the deck building a wide board, reusing enters abilities, attacking with one large threat, or converting creatures into another resource? Check each type payoff against that job.

An anthem with several small attackers may add substantial damage. The same effect with one large flyer adds little. Compare it to another body, evasion or protection on a stalled board and after a wipe. The same test applies to filling a deck with every card that mentions cycling or counters, regardless of what it actually does.

## Budget considerations

Clarify whether the cap covers a list, individual cards, selected printings or only purchases. Identify owned cards only from information supplied for the task. Check [price coverage](../../CARDS.md) before claiming a saving.

Compare investments by the deck's bottleneck. A multicolor deck may benefit most from untapped sources; a mono-color deck might invest in an irreplaceable engine role. Compare generic finishers, extra utility lands and interchangeable answers for cuts. A cheaper substitute can cost a turn, a color, an activation, instant speed or an entire class of targets. Explain the effect on the player's actual plan.

## Synergy support math

For a library of `N` cards, `n` draws without replacement and `K` hits, the chance of missing all hits is `M(K) = C(N−K,n) / C(N,n)`. The expected number `nK/N` is not a probability. For disjoint groups of sizes `A` and `B`, the chance of seeing at least one of each is `1 − M(A) − M(B) + M(A+B)`, not the product of the marginal probabilities.

Example: 6 enablers and 4 payoffs in 99; first 15 cards, no mulligans or selection. About **30.2%** contain both kinds, **52.1%** just one kind, and **17.7%** neither. This tests drawing, not casting or surviving. A card in the command zone doesn't belong in the sample; an overlapping card may be unable to do both jobs. Model those cases separately.

Use [RESEARCH.md](../../RESEARCH.md) to calculate odds for the actual deck. Compare adding a scarce payoff with adding another enabler. Can a stranded piece contribute alone? If the plan also needs a commander, several creatures and an untap, state those extra conditions rather than quoting the draw probability as a success rate.

## Card evaluation framework

1. Which part of the plan does this card advance? Explain any unusual inclusion before proposing a cut.
2. What's the floor with no synergy, an opposing answer or a late draw?
3. What's the ceiling with support that's actually likely to be present?
4. Which roles overlap? Must they compete for a resource, target or mode?
5. Which alternative does the job sooner or at less opportunity cost? What would it lose?
6. Does the card provide immediate value or need to survive a turn cycle?
7. Would another copy of this job improve consistency or crowd out the other half of the engine?

Repeat for being ahead, behind, at parity and drawing off the top. A specialist may be justified if the deck can find or discard it when appropriate.

## Commander as anchor

The command zone makes a leader available without drawing it; it doesn't supply the mana, an untap or a useful target. Identify the main role and price the backup:

- **Enabler:** What spends its output, and what else supplies that resource?
- **Payoff:** How much setup is needed before casting it? Which pieces survive an answer?
- **Enhancer:** Is the underlying board worth building even without the multiplier?
- **Counterweight:** If the leader supplies the draw that a board-building strategy lacks, how does the deck refill after a reset without it?

Compare the original cost with one and two additional casts from the command zone, normally +2 generic mana per prior cast of that commander from there. Count each paired commander separately. Test delaying deployment until protection is available versus investing another turn in rebuilding the plan.

## Synergy vs standalone power

Compare two cards doing the same job. Which still works when drawn into an empty board? How often does the more specialized one trigger another effect, repay its additional cost or free a slot? Inspect actual support by Oracle text; a thematic word alone isn't support.

A creature that removes an opposing permanent on entry might cost more than an instant but allow repeated use in a blink engine. The instant may be necessary when the answer must come before the next untap. Keep independent mana, card flow and interaction when the commander is unavailable.

## Mana base and land count

Compare the [38-land reference](command-zone-templates.md) with one extra or one fewer land when no target is fixed. Check opening keeps, mulligans spent finding mana and the chance of hitting the drop that matters. A land-heavy draw engine may still want every land drop to cast what it draws. A two-mana accelerator doesn't fix a one-land hand by itself.

- For `{W}{W}` list sources that can make white by the target turn. A tapped land drawn that turn may be too late; drawing two sources isn't the same as having usable mana. Check timing, life costs, fetch targets, conditional lands and colored activation costs.
- A modal spell-land offers a choice, not both resources. Separate front-face lands from optional backs. A permanent that transforms later cannot be the opening land drop.
- A colorless utility land competes with fixing. For a multicolor deck, inspect the turn with the tightest simultaneous color requirements before assigning that slot.

## Win condition density

Compare **8–12 threats** only when threats form a distinct midrange package. A combat deck may turn most of its creatures into damage; a compact combo deck may rely on access to just a few pieces. Count routes and redundancy rather than inflating the number of tagged finishers.

- **Explicit:** A finisher that converts an existing board or mana surplus. Specify the required board and what the effect adds.
- **Emergent:** A repeatable resource advantage that becomes a clock. Show how it pushes damage through blockers or converts resources into a win. Drawing extra cards alone doesn't close the game.
- **Alternative:** Read the actual win condition, timing, required state and interaction windows. Check whether it is still met on resolution.

After a key piece is exiled, identify the next credible win. If the plan uses the commander, include the cost and time to redeploy it.

## Ramp strategy

Compare against ten sources, then work backward from the turn and cost to accelerate into. For a four-mana commander, turn-two acceleration plus a third land can provide four mana on turn three. Check colors after activation. A two-mana commander may instead want acceleration that fits on the same turn or pays for later abilities.

- **Lands:** Can advance landfall and survive creature-only resets. Verify what types the search can find and whether they enter tapped.
- **Artifacts:** Can support cast triggers and artifact counts. Check color production, activation cost and exposure to artifact removal.
- **Creatures:** Can carry type synergies, but tapping for mana costs an attacker and a wipe may remove both board and acceleration. Respect summoning sickness.
- **Reducers:** Count spells they actually discount and test whether colored pips or activation costs are the real bottleneck. A restriction can turn apparent ramp into a dead draw.

## Preserve the desired game

Ask which decision the player most enjoys: setup, sequencing a complicated turn, rebuilding, negotiating attacks, spending a scarce resource or finding a decisive finish. Identify a turn where that decision occurs.

Compare a tutor that always finds one game-ending card with flexible answers that keep the turn interesting. A shortcut can be exactly the intended payoff, or it can erase the reason to play the deck. Explain both the consistency gain and the play pattern lost; let the player decide.
