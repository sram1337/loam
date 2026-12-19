# The Density Allocation Problem

Every Commander deck is a resource allocation problem. You have roughly 62 non-land slots and 5-8 functional roles those slots need to fill. The conventional approach is to pick a template (10 ramp, 10 draw, 7 removal, etc.) and fill slots. This works for generic goodstuff decks where the roles are independent — your ramp cards don't care about your draw cards, your removal doesn't interact with your threats.

But in an engine deck — one built around a feedback loop — the roles aren't independent. They're coupled. The density of one category changes the value of every other category. More self-mill makes play-from-graveyard more valuable (bigger yard to draw from) and recursion more necessary (more things to get back). More extra land drops makes landfall payoffs more valuable (more triggers per turn) but also demands more lands in hand (fuel runs out faster). More life-to-cards effects demands more life gain (to replenish what you spend). Pull one thread and the whole fabric shifts.

Template-based allocation ignores these couplings. It treats the deck as 8 independent resource pools. Engine decks need a different method.

---

## The Assembly Rate Problem

A feedback loop requires multiple pieces online simultaneously. A landfall engine needs a landfall payoff AND a way to play extra lands. A self-mill engine needs mill AND a way to use the graveyard. A life-for-cards engine needs life gain AND a life-spending draw effect.

In a 99-card singleton format, the probability of assembling a multi-piece engine depends on the density of each piece. This is hypergeometric probability — the math of drawing specific cards from a shuffled deck.

The key insight: **assembly rate scales multiplicatively, not additively.** If Piece A has a 70% chance of appearing by turn 6, and Piece B has a 70% chance, the probability of having BOTH is roughly 49% (0.7 × 0.7), not 70%. Add a third piece at 60% and you're at ~29%. Each additional required piece dramatically reduces the probability of the full engine being online.

This has direct implications for density allocation:

1. **The weakest link dominates.** If three pieces need to be online and one has half the density of the others, that piece's probability is the bottleneck. Increasing it from 4 cards to 8 cards has a much larger effect on assembly rate than increasing an already-dense category from 10 to 12.

2. **Multi-role cards are disproportionately valuable.** A card that fills two roles simultaneously doesn't just save a slot — it converts a multiplicative probability into a single draw. Icetill Explorer (extra land drops + play-from-yard + landfall + self-mill) is one card that satisfies four assembly requirements. Four single-role cards that each do one of those things require drawing all four.

3. **Partial functionality matters.** If the engine can produce value in partial-loop mode (two of three pieces), the density of each piece doesn't need to support full assembly in every game. The question shifts from "P(all three by T6)" to "P(at least two by T6) × value of partial loop + P(all three by T6) × value of full loop."

---

## Inverting the Density Question

The conventional approach: pick densities by intuition → calculate probabilities → adjust. This is guess-and-check. It's slow and prone to anchoring — you start with a number and nudge it, rarely questioning whether the starting point was right.

A better approach: **assume each category is dominant and trace the consequences.**

For each functional role in the deck, run this thought experiment:

**1. Assume category X is the most prevalent non-land category.** Give it 12-15 cards. This is the thing you're most likely to draw, the thing that defines your early game, the thing your deck does most often.

**2. Ask what fuels X.** If X is self-mill, you need graveyard payoffs (play-from-yard, recursion) to use what you milled. If X is extra land drops, you need lands in hand or ways to play from top/yard. If X is landfall payoffs, you need extra land drops to trigger them multiple times. The fuel categories need to be the SECOND densest.

**3. Evaluate each game phase.** With this density distribution, what does the deck do on turns 1-3? 4-6? 7+? Is the early game functional? Does the mid-game transition to the engine, or stall? Does the late game compound, or plateau? A density distribution that produces a great late game but a non-functional early game isn't viable.

**4. Identify the neglected categories.** With X as dominant and its fuel as second, what's getting squeezed? If the squeezed categories are ones you can live without (because they're permanent effects that stick, or because they're late-game cards you'll find eventually), the distribution works. If the squeezed categories are essential to the loop closing, the distribution is broken.

**5. Assess loop contribution.** Does this distribution actually close the feedback loop (output enables more input), or does it just generate one-directional value?

Run this analysis for every candidate dominant category. Then compare the results.

---

## What the Comparison Reveals

After running all combinations, several patterns emerge:

**Convergent categories.** Some categories show up as medium-high density across ALL viable distributions. These are the deck's true essentials — the roles that every configuration needs regardless of emphasis. They might be the universal fuel (lands), the universal velocity (card draw), or the universal enabler (ramp). If a category is always needed at 8+, that's a hard floor.

**Flexible categories.** Some categories produce viable decks whether they're at 5 or at 12. They're good at any density because they're permanent effects that stick (one copy does the job) or because they're late-game cards you'll find eventually through draw engines. These are where you have real allocation freedom.

**Pivot categories.** Some categories are high in one distribution and low in another, and both distributions are viable. These represent a genuine choice about what the deck emphasizes. It's not that one density is right — it's that the deck has two valid configurations, and the builder needs to pick which game experience they want.

**Consistently neglected categories.** If a category ends up squeezed in every viable distribution — if it's always the thing that gets cut to make room — that's a strong signal that the deck doesn't need it at the density you thought. Maybe 3-4 cards is genuinely enough, or maybe the role is served incidentally by other categories.

The most important output of this analysis isn't a single optimal distribution. It's a **map of the decision space** — which densities are forced, which are free, and where the real choices live.

---

## Starting Life as Initial Fuel

One pattern that emerges from this analysis in decks that spend life for resources: **the 40-life starting total is a massive one-time fuel injection that changes the early game calculus.**

In a deck with life-for-cards effects (Sylvan Library, Necropotence, Greed, Bolas's Citadel), the 40 starting life isn't a defensive buffer — it's a resource bank. Spending 10 life in the first three turns to draw 5 extra cards is an aggressive but viable early game strategy IF the deck can refuel life later.

This reframes the game phases:

- **Early (T1-3): Spend life aggressively.** Deploy cheap life-to-cards effects. Burn the starting 40 to find engine pieces fast. This phase wants CHEAP life-to-cards effects (≤3 CMC) at HIGH density.
- **Mid (T4-6): Transition.** The engine pieces found by spending life come online. Landfall triggers start replenishing the life spent. The loop begins closing.
- **Late (T7+): Compound.** Life gain exceeds life spending. Card draw is now "free" because the life cost is immediately recovered. The engine self-sustains and accelerates.

This temporal structure means the density question isn't just "how many life-to-cards effects?" but "how many CHEAP life-to-cards effects?" A CMC-8 Vilis is a spectacular engine piece that contributes nothing to the early-game plan. The density of ≤3 CMC life-to-cards effects is what determines whether the "spend life early" plan works.

More generally: **when evaluating density, consider the CMC distribution within each category, not just the total count.** Ten extra-land-drop effects don't help the early game if seven of them cost 4+.

---

## Coupled Categories and the Scaling Question

Some categories are coupled — increasing one changes the value of another. The key couplings:

**Self-mill ↔ Recursion/Play-from-yard.** More mill = bigger yard = more targets for recursion. But also: more mill without recursion means cards are stranded. If self-mill is high, recursion needs to be at least medium. If self-mill is low, recursion barely matters (not much to get back).

**Extra land drops ↔ Land fuel.** More extra land drops = need more lands in hand per turn. Azusa wants 3 lands/turn; Exploration wants 2. If extra land drops are dense, you need high land count + ways to refill (draw, play from top, play from yard). Without fuel, extra land drops are blank text.

**Life gain ↔ Life to cards.** More life-to-cards effects = spend life faster = need more life gain to sustain. But in the early game, life gain isn't needed (40 starting life). The coupling is temporal — they need to be online at different times but both need to exist.

**Landfall payoffs ↔ Land drop volume.** Total landfall output is payoffs × land drops per turn. 2 payoffs with 2 extra land drops = 6 triggers/turn (2 × 3). 4 payoffs with 0 extra land drops = 4 triggers/turn (4 × 1). The total output is maximized when the two categories are balanced, not when one is maximized at the expense of the other. Dumping all slots into payoffs while neglecting land drop volume (or vice versa) produces less than splitting evenly between them.

Understanding these couplings prevents the mistake of increasing one category in isolation. Every density change has downstream effects on what the rest of the deck needs.

---

## The Density Allocation Checklist

When allocating density across roles in an engine deck:

1. **Map the couplings.** Which categories depend on each other? Which are independent? Draw the dependency graph before assigning numbers.

2. **Run the inversion.** For each candidate dominant category, trace what it needs, what it produces, and what gets squeezed. Don't start from a template — start from the question "what if this is what I'm mostly doing?"

3. **Find the convergent categories.** These are your hard floors — the densities you can't go below regardless of emphasis.

4. **Identify the pivot points.** These are real choices, not optimization problems. Different densities produce different play experiences, and both might be valid. Pick based on what you want the deck to FEEL like, not just what's mathematically optimal.

5. **Check CMC distribution within each category.** Total count means nothing if the cards don't come online when you need them. Early-game roles need cheap cards. Late-game roles can afford expensive ones.

6. **Validate with probability.** After proposing a distribution, run the assembly rate calculation. P(at least one from each critical category by T6) is the key number. If it's below 40%, the distribution is probably too spread thin. If it's above 60%, you have room to shift slots elsewhere.

7. **Defer to the data.** The analysis might reveal something you didn't expect — a category that doesn't matter as much as you thought, a coupling you overlooked, a game phase that doesn't work. Follow the evidence, not the plan.
