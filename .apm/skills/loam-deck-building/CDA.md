# Combinatorial Density Analysis

Use this for an engine that needs three or more roles at once, or when the player asks about coupled categories.

Before doing the analysis, read [The Density Allocation Problem](mtg/knowledge/loam/the-density-allocation-problem.md) and [Feedback Loops and Deck Cohesion](mtg/knowledge/loam/feedback-loops-and-deck-cohesion.md). The essays give strategic hypotheses. For a number, use the [probability commands](RESEARCH.md). Drawing without replacement makes even disjoint events dependent. Multiplying separate hit rates is an approximation. Recalculate all examples for the actual deck.

Read [the agreed revision](DECK.md), its allowed context and corrections. Confirm [card text](CARDS.md) and trace [mechanic candidates](mtg/knowledge/mechanic-index.md). Count copies in the main library. Separate commanders and zones.

## Procedure

### 0. State and Verify Assumptions

List the core assumptions: commander activation rate (per turn? per cycle?), card advantage model (CA or filter?), fuel type (renewable or finite?). Verify each against oracle text. Sound foundations make the rest of the analysis trustworthy.

### 1. Map Categories and Counts

For each functional category list: card names, CMC of each, total count, average CMC. Flag multi-role cards.

### 2. Identify the Loop

Trace the deck's loop using the feedback loops essay's framework. Identify the loop closer. Identify dead-end resources (things the loop produces that don't feed back in).

### 3. Run Dominant Scenarios

Follow the density allocation essay's method. Test each engine category as the dominant (highest density). Compare temporal alignment, scaling with board state, diminishing returns. Identify the correct dominant and why.

### 4. Joint Assembly Math

Use [joint probability](RESEARCH.md) for exactly three disjoint groups. Do not double-count bridges. For overlapping roles, report separate scenarios or derive and explain an overlap-aware calculation. Test distributions: current, balanced, each candidate dominant. Compare P(all loop pieces by T6) and P(≥2 by T6).

If the dominant candidate draws cards, calculate the velocity effect: weight P(assembly | early draw) by P(early draw online).

### 5. Activation Rate + Lethality Check

**Activation rate (all categories):** For each category, estimate how often its cards actually trigger per turn cycle given the deck's realistic game actions — mana available, spells cast, targets on board, attack viability. Use the deck's per-turn throughput model (e.g., "4 mana available T5, Pearl Medallion makes 1-CMC spells free, Mavinda gives 1 cast/turn per opponent").

Flag cards whose trigger conditions don't align with realistic game state:
- Trigger requires an action the deck performs less than once per cycle
- Trigger requires board state the deck rarely achieves
- Activation cost competes with the engine's mana needs

**Lethality estimation (threats only):** For each card tagged as a threat, estimate its realistic damage contribution toward killing 3 opponents from 40 life (120 total damage, or ~75 if chip damage and other players contribute).

Ask per threat:
- What is its damage per turn cycle assuming realistic activation rate?
- How many turn cycles from deploy to lethal (solo)?
- Does it need other cards to deal damage, or is it self-sufficient?
- Is damage its primary output, or a side effect of its actual role?

If a threat's primary output is cards, mana, or board state rather than damage → reclassify as engine. If damage is incidental to its real function, it's not a threat.

**Diagnostic:** Compare activation rate × lethality across threats.
- High activation, low lethality → need better threats (stronger closers, evasion, multiplication)
- High lethality, low activation → engine isn't feeding them (density or throughput problem)
- High activation, zero lethality → reclassify as engine piece

### 6. Produce Density Profile

| Category | Role | Stacks? | Avg CMC | Target | Current | Delta |
|----------|------|---------|---------|--------|---------|-------|

Notes: dominant category and why, cluster tensions, bottleneck (CMC or card pool), multi-role bridges, trim/add candidates.

## Report

Lead with the loop, what is scarce, and one alternative to test. Show the full table and assumptions on request. Separate drawing a role from having the mana and timing to use it. Draw velocity and repeated triggers require explicit assumptions. For tutor-heavy lines, use [When Tutoring Replaces Density](mtg/knowledge/loam/when-tutoring-replaces-density.md). Incorporate approved results through [notes and wrap](DECK.md). Keep the skill read-only.
