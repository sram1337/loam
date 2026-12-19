# The Conversion Problem

The feedback loop essay's final checklist item asks: "Is the win condition the loop's natural output?" It frames this as a binary — yes or no. In practice, most engine decks live in a messy middle where the engine's output is *adjacent* to winning but doesn't directly kill anyone. The engine generates value. Value doesn't automatically become lethal damage. The gap between generating advantage and killing three opponents from 40 life is the conversion problem.

---

## The Gap

Every engine produces resources. Cards in hand. Mana. Tokens. Graveyard depth. +1/+1 counters. Board presence. These are real advantages — the engine is working. But none of them reduce an opponent's life total until something converts them into damage.

This conversion step is where most engine decks fail. Not because the engine is bad, but because the builder was so focused on making the engine work that they forgot to ask what happens after it does. The engine is the exciting part — the intricate web of triggers and categories that compound each other. The conversion step is mundane by comparison: creatures need to attack, damage needs to connect, and you need to do this enough times across three opponents to deal roughly 120 total damage.

A renewable engine can afford to ignore this for a while. It generates value indefinitely, so even a slow conversion rate eventually gets there — you'll draw enough threats, deploy enough creatures, and grind opponents down over 20 turns. It's not elegant, but it works.

A finite engine can't. As the finite engine essay describes, fuel runs out. If the engine burned through 19 instants generating 30 cards of advantage and the board is full of 2/2 utility creatures and mill artifacts, the game isn't won. It's just a deck with a lot of stuff and no way to close.

But the conversion problem isn't exclusive to finite engines. Even renewable engines that generate abundant value struggle to close when their output has no natural path to lethal damage. The problem is structural: **the distance between the engine's output and opponent death determines how much of the deck needs to be devoted to bridging that gap.**

---

## Conversion Distance

Not all engine outputs are equally far from killing opponents. There's a spectrum:

**Zero distance — the engine's output IS damage:**

Blood Artist drains 1 life whenever a creature dies. Purphoros, God of the Forge deals 2 damage whenever a creature enters. Aetherflux Reservoir converts storm count directly into 50 damage. These engines don't have a conversion problem because the conversion step doesn't exist. Every engine activation directly reduces opponent life totals. The deckbuilding priority is pure engine efficiency — make it trigger more, faster.

These are the strongest engine designs precisely because they eliminate an entire failure mode. If your engine's trigger condition is something you do 15+ times per game, and each trigger deals 1-2 damage, the engine IS the win condition. No dedicated threats needed. No conversion slots. Every nonland slot can be engine, fuel, or protection.

**Short distance — the engine produces bodies that attack:**

Token generators (Monastery Mentor, Young Pyromancer, Talrand) create creatures as a byproduct of engine activity. The creatures need to attack and connect, but attacking is free and available every turn. The conversion step is one action: declare attackers.

This is short but not zero. Tokens can be blocked. Opponents can have larger creatures, Ghostly Prison effects, or Propaganda. A board of twenty 1/1 tokens is theoretically lethal but practically stymied by a single 4/4 with vigilance. Evasion shortens the distance further — flying tokens (Spirits from Thalia's Geistcaller, Drakes from Talrand) have a much shorter conversion path than ground tokens.

**Medium distance — the engine produces mana:**

Mana enables casting but doesn't deal damage by itself. You need mana → cast a threat → threat deals damage. That's two steps: spend the mana, then convert the threat's presence into damage. An engine that generates 15 extra mana per turn is powerful, but if the hand is empty or full of engine pieces, the mana sits unused.

X-spells (Torment of Hailfire, Exsanguinate, Crackle with Power) are the purest mana-to-damage converters. One card, one cast, mana directly becomes opponent life loss. Decks whose engines produce abundant mana should strongly consider X-spells as closers — they collapse two conversion steps into one.

**Long distance — the engine produces cards:**

Cards are the most flexible resource but the furthest from damage. A drawn card might be a threat — or it might be another engine piece, a land, a removal spell, or connective tissue. The conversion chain is: draw cards → hope some are threats → cast them → they need to survive → they need to attack → damage needs to connect. That's four or five steps, each with its own probability of failure.

Card advantage engines are the most common and the most susceptible to the conversion problem. Rhystic Study, Consecrated Sphinx, Mystic Remora — these generate enormous hand sizes. But a hand of seven cards and a board of engine pieces doesn't threaten anyone's life total. The drawn cards are only as lethal as the deck's threat density, and if the deck prioritized engine density over threat density (because the engine was the interesting build challenge), the drawn cards are mostly more engine.

**Maximum distance — the engine produces non-board resources:**

Graveyard depth, life gain, scry/surveil, library manipulation. These resources need multiple conversion steps to become damage and often need the engine to process them first. A deep graveyard isn't threatening unless something uses it (reanimation, delve, escape). High life isn't threatening unless something spends it (Necropotence, Bolas's Citadel, Aetherflux Reservoir). These are resources that fuel further engine activity, not resources that approach a win condition.

Decks whose primary output is maximum-distance resources aren't trying to convert that output directly — they're using it to fuel an engine whose output is closer to damage. The conversion problem here isn't "how do I convert graveyard depth into damage" but "how do I make sure the engine that USES the graveyard has a short enough conversion distance."

---

## The 120 Damage Problem

The conversion problem is specifically acute in Commander because the damage requirement is dramatically higher than other formats.

In a 1v1 format, you need 20 damage. A 4/4 creature is lethal in 5 attacks. A single Craterhoof Behemoth with three other creatures probably kills in one swing. The conversion distance from "board presence" to "lethal" is short because 20 life is fragile.

In Commander, you need roughly 120 damage across three opponents — or more realistically, ~75-90 if chip damage, other players' attacks, and fetch/shock/pain lands help reduce totals. A 4/4 creature takes 10 unblocked attacks to kill ONE opponent. Against three opponents with no help, that's 30 attacks. That's not a game plan; that's a war of attrition.

This arithmetic has three implications:

**First, incidental combat damage is nearly irrelevant.** In 1v1, a 2/2 engine creature that happens to attack contributes meaningfully to the clock — 10 attacks isn't unreasonable over a game. In Commander, a 2/2 attacking one opponent is background noise. It contributes 2 out of 120 needed damage. You'd need 60 unblocked attacks with a 2/2 to kill the table. Engine creatures that "could theoretically attack" are not threats.

**Second, going wide is one of the few reliable paths.** If you need to deal 40 damage to three opponents, doing it with one creature requires enormous power or many attack steps. Doing it with ten creatures requires each to connect twice. Token generation is disproportionately valuable as a conversion mechanism in Commander because it parallelizes the damage across many bodies. This is why Purphoros, Craterhoof, and Triumph of the Hordes are format staples — they convert wide boards into lethal alpha strikes.

**Third, repeated small damage scales with opponents.** Blood Artist drains each opponent. Purphoros hits each opponent. Gray Merchant drains each opponent. Effects that say "each opponent" are 3× as efficient in Commander as single-target effects. An engine that triggers Blood Artist 10 times has dealt 30 damage total (10 to each of 3 opponents) — that's a quarter of the total closing requirement from a single engine piece. This is why "each opponent" drain effects are the gold standard for Commander conversion: they address the 120-damage problem directly.

---

## The Misclassification Problem

The conversion problem creates a specific failure mode during deckbuilding: **engine pieces get tagged as threats because they have power and toughness.**

Every creature in Magic can attack. This creates the illusion that every creature contributes to closing the game. When the CDA counts "5 threats" in a deck, it's counting cards tagged as Threat in the decklist. But tagging is based on what the card could theoretically do, not what it actually does in context.

The Mavinda sessions surfaced this repeatedly:

**Brigone, Soldier of Meletis** — tagged as Threat. Has heroic (+1/+1 counter when targeted), can tap to remove a counter and draw a card. In theory, accumulate counters and attack as a growing creature. In practice, every counter is immediately removed for card draw because the deck needs cards more than it needs a marginally larger attacker. Brigone's actual output is cards. It's a card advantage engine wearing a creature's body.

**Illuminator Virtuoso** — tagged as Threat. Has double strike and connive (draw + discard, counter if nonland discarded). In theory, the best closer in the deck — double strike with counters grows fast. In practice, connive is primarily used for rummage (stocking the graveyard with instants for Mavinda). The counter growth is a byproduct of the rummage function. Virtuoso CAN close, but its primary role in the engine is card selection and fuel management.

**The test for misclassification:** Remove the combat step from the game entirely. If the card is still valuable to the deck, it's an engine piece, not a threat. Brigone without combat is still drawing cards. Virtuoso without combat is still conniving. Neither loses its primary function. Compare this to Monastery Mentor without combat: it still makes tokens (which could block or be sacrificed), but the tokens' primary value IS attacking. Mentor is a real threat; Brigone is not.

**A more precise test:** What is the card's primary output?

| Primary output | Classification |
|---|---|
| Damage to opponents | Threat |
| Tokens that attack | Threat (short conversion distance) |
| Cards in hand | Engine |
| Mana | Engine |
| Graveyard fuel | Engine |
| Board presence that doesn't attack well | Engine |
| Cards + incidental damage | Engine with upside (don't count on the damage) |

The misclassification inflates apparent threat density. A CDA that counts "5 threats" when the real closer count is 2 will conclude the deck is slightly below guideline. A CDA that correctly identifies "2 closers and 3 engine pieces wearing threat tags" will flag a critical deficiency. The diagnosis is completely different, and the prescriptions are opposite — the first says "you're close, maybe add one more threat." The second says "your deck can't kill anyone, this is the primary problem."

---

## Why Builders Underinvest in Conversion

The conversion problem persists because of three cognitive biases in deckbuilding:

**The engine is the interesting part.** Designing an intricate web of coupled categories — self-mill feeding recursion feeding blink feeding cantrips — is the creative challenge. It's the puzzle. Threats are boring by comparison. "Put in a creature that attacks" doesn't feel like design; it feels like a concession. So builders naturally allocate more attention (and more slots) to the engine and treat threats as an afterthought.

**Value feels like winning.** When the engine is running and you're drawing three extra cards per turn, it feels like you're winning. You have more resources than anyone else. You're doing the most stuff. The psychological experience of generating value is so satisfying that it masks the absence of actual progress toward killing opponents. You're ahead on every axis except the one that ends the game.

**Threats dilute the engine.** Every slot devoted to a dedicated closer is a slot not devoted to the engine. In a tightly coupled deck where every category fuels every other category, a card that only attacks feels like dead weight — it doesn't trigger synergies, it doesn't fuel the loop, it just sits there being a creature. Builders resist adding cards that don't participate in the engine, and threats are the most common non-participants.

The counter-argument to all three: **a deck that generates infinite value and never closes is functionally equivalent to a deck that does nothing.** The engine exists to enable winning, not as an end in itself. If the engine's output never converts to lethal damage, the engine's output is zero — no matter how impressive it looks while running.

---

## Solving the Conversion Problem

There are five strategies, ordered from most elegant to most brute-force:

### 1. Design the Engine So Its Output IS Damage

The best solution is to avoid the problem entirely. If every engine trigger directly reduces opponent life totals, there's no conversion gap to bridge.

This means choosing engine pieces and commanders whose triggers deal damage or drain life rather than drawing cards or generating mana. It's a deckbuilding decision made at the concept level, not a retrofit.

**Examples:**
- Aristocrats with Blood Artist / Zulaport Cutthroat / Bastion of Remembrance: every creature death = drain each opponent. The engine IS the win condition.
- Purphoros + any token strategy: every creature entering = 2 damage to each opponent. Making tokens IS dealing damage.
- Guttersnipe / Firebrand Archer in spellslinger: every instant/sorcery = damage to each opponent.
- Ob Nixilis, Unshackled + forced search: opponent tutors = 10 life lost. The disruption IS the damage.

**When this works:** When the engine's trigger condition fires frequently (15+ times per game) and the damage-per-trigger is meaningful (1-2+ per opponent). At 2 damage per trigger to each of 3 opponents, 20 triggers = 120 damage = table dead. That's achievable for a well-built engine over a full game.

**When this doesn't work:** When the engine's trigger condition is narrow (fires 5-8 times) or the per-trigger damage is tiny (1 to one opponent). And critically, when the color identity doesn't support damage triggers — mono-white and mono-green have very few "deal damage when X happens" options. The conversion-through-triggers approach is strongest in black (drain) and red (burn), adequate in blue (with specific pieces like Psychosis Crawler), and weakest in white and green.

### 2. Bridge Cards

Bridge cards participate in the engine AND produce damage as a byproduct. They don't sacrifice engine function for lethality — they do both, imperfectly but simultaneously.

**The ideal bridge card:**
- Triggers from the same game action that fuels the engine
- Produces both engine-relevant output AND board presence/damage
- Doesn't require additional setup beyond what the engine already provides

**Examples:**
- Monastery Mentor in a spellslinger deck: every noncreature spell = a 1/1 prowess token. The spell fuels the engine (draw, copy, trigger). The token attacks.
- Talrand, Sky Summoner: every instant/sorcery = a 2/2 flying Drake. The spell is engine fuel. The Drake has evasion.
- Storm-Kiln Artist: every instant/sorcery = a treasure. The treasure is mana (engine fuel). The creature also has power/toughness and grows.
- Deathrite Shaman in graveyard decks: exiles cards for damage/mana/life. Uses the same zone the engine operates in.

**The key property:** Bridge cards don't require dedicated slots for conversion because they're already earning their slot in the engine. The lethality is free — a bonus on top of their engine contribution. This is why bridge cards are the highest-value solution to the conversion problem. They don't cost the engine any density.

**The limitation:** Bridge cards are usually individually weak as closers. A 1/1 Monk token from Mentor isn't threatening. A 2/2 Drake from Talrand takes 20 attacks to kill one opponent. Bridge cards solve the conversion problem through volume, not power — many small damage sources accumulating over time. This is adequate in slow, grindy games but insufficient against decks with faster clocks.

### 3. Dedicated Closers

Cards whose only job is converting board position or resources into lethal damage. They don't participate in the engine. They're pure conversion cards — dead draws while you're setting up, game-ending once the engine has generated enough advantage.

**For wide boards (tokens, many creatures):**
- Craterhoof Behemoth: +X/+X and trample to everything, where X = creature count. One card, one swing, table dies.
- Overwhelming Stampede: +X/+X and trample based on greatest power.
- Triumph of the Hordes: +1/+1 and trample and infect. 10 poison = dead, not 40 life.
- Beastmaster Ascension: after 7 attacks, all creatures get +5/+5 permanently.
- Coat of Arms: in tribal decks, each creature gets +1/+1 per other creature sharing a type.

**For mana-rich boards:**
- Torment of Hailfire: each opponent loses 3 life or sacrifices/discards for each X. Mana directly converts to life loss.
- Exsanguinate: each opponent loses X life, you gain that much.
- Crackle with Power: 5X damage to up to 5 targets.

**For card-advantage-rich hands:**
- Approach of the Second Sun: if you can draw through your deck fast enough, this wins outright.
- Thassa's Oracle / Laboratory Maniac: if card draw has emptied your library.

**The cost of dedicated closers:** They take a slot that doesn't contribute to the engine. In a 62 nonland-slot deck where the engine needs 40+ cards across coupled categories, dedicating 3-4 slots to pure closers is a real sacrifice. But 3-4 cards of density means ~35-40% chance of drawing one by turn 7 — playable but not guaranteed. The engine needs to sustain long enough for the closer to show up.

**The tension with the finite engine:** A finite engine that burns fuel while waiting for a dedicated closer is wasting activations. If the closer arrives after the engine's fuel is exhausted, it's too late — the advantage is already generated but the board might not be large enough without ongoing engine support. Finite engines paired with dedicated closers need the closer early enough that the engine's remaining runtime can protect and amplify it.

### 4. Evasion

If the engine already produces creatures (through bridge cards, token generation, or engine pieces that happen to be creatures), evasion converts existing board presence into damage without adding new threats.

Flying, trample, menace, skulk, shadow, fear, intimidate, unblockable — anything that lets existing creatures connect reliably.

**This solves a specific failure mode:** "I have a board of ten creatures and no one is dead." If those ten creatures have flying, they connect. If they're ground creatures facing 3/3 blockers, they don't. Evasion doesn't increase threat count — it increases threat effectiveness.

**In practice:** Equipment that grants evasion (Whispersilk Cloak, Trailblazer's Boots) can be found by engines that search for artifacts. Enchantments that grant evasion (Archetype of Imagination, Levitation) are one-card solutions for the whole board. Even something as simple as a Rogue's Passage (unblockable land) uses a land slot, not a spell slot.

**The limitation:** Evasion only helps if you have creatures worth connecting with. A board of 1/1 tokens with flying is better than without, but each one still deals only 1 damage. Evasion is a multiplier — it multiplies existing combat damage by the probability of connecting. If the base damage is negligible, the product is still negligible.

### 5. Multiplication

Instead of more threats, make existing threats more lethal per attack.

- Extra combat steps (Aurelia, Aggravated Assault) double the damage per turn
- Damage doublers (Dictate of the Twin Gods, Fiery Emancipation) multiply each hit
- Double strike (on any creature) doubles that creature's output
- Goad (force opponents to attack each other, lowering the total damage you need to deal)
- Infect (Triumph of the Hordes) changes the math from 40 life to 10 poison

**When multiplication works:** When you have a few high-quality threats and need them to close faster. One creature dealing 6 per attack takes 7 attacks to kill an opponent. With an extra combat step, that's 4 turns. With a damage doubler, 4 turns. With both, 2 turns.

**When multiplication fails:** When the base damage is too small. Doubling a 1/1 token's damage gives 2. Doubling it again gives 4. You're multiplying a small number. Multiplication is most effective with a small number of large threats, not a large number of small ones (that's where going-wide finishers like Craterhoof are better).

---

## When the Conversion Problem Is Actually Fine

Not every engine deck needs to solve conversion through combat damage:

**Combo wins bypass conversion entirely.** Thassa's Oracle + Demonic Consultation doesn't deal damage. Laboratory Maniac + empty library doesn't deal damage. Approach of the Second Sun doesn't deal damage. If your engine reliably assembles a non-damage win condition, the conversion problem doesn't apply.

**Resource exhaustion works in slower pods.** If the engine generates so much advantage that opponents simply can't compete — their hands are empty, their boards are cleared, their libraries are shrinking — the game ends through concession or inevitability. This isn't a "solution" so much as an observation that in casual pods, generating 3× the resources of anyone else eventually translates to a win even without a dedicated conversion step. But this fails against any opponent with a fast clock or a combo finish.

**Near-lethal output needs minimal conversion.** An engine that produces 10 tokens per turn cycle just needs one Overrun effect to close. An engine that grows a creature by +4/+4 per turn just needs the creature to have evasion. The closer the engine's natural output is to lethal, the fewer conversion slots are needed. The conversion problem is worst when the output is far from damage — and finest when it's one step away.

---

## The Diagnostic

When evaluating a deck's conversion capability, ask:

**1. What does the engine actually produce?** List the engine's output types (cards, mana, tokens, counters, graveyard depth, etc.) and estimate volume per turn cycle.

**2. How far is that output from lethal?** Place it on the conversion distance spectrum. Zero-distance (drain/burn triggers) → short (tokens that attack) → medium (mana for X-spells) → long (cards that might contain threats) → maximum (graveyard depth, life, non-board resources).

**3. How many dedicated conversion pieces exist?** Count cards whose primary function is turning engine output into damage. Bridge cards count at half — they convert partially. Engine pieces with power and toughness that happen to attack don't count unless attacking is their primary contribution.

**4. What's the realistic damage-per-turn-cycle?** Add up: all creatures that realistically attack × their power × probability of connecting, plus any per-trigger damage effects × triggers per cycle. If total damage per cycle is under 10, you're on a 12+ turn clock. In most pods, that's too slow.

**5. Is the conversion problem the actual bottleneck?** An engine with 8 real threats but only 3 engine pieces has an assembly problem, not a conversion problem. An engine with 15 engine pieces and 2 real threats has a conversion problem. Diagnose before prescribing.

**6. What's the cheapest fix?** Sometimes one card solves the conversion problem. A single Purphoros in a token-generating engine. A single Torment of Hailfire in a mana-generating engine. Don't overhaul the deck — find the one bridge or closer that converts the existing output.

---

## The Relationship to Other Problems

The conversion problem compounds with other structural issues:

**Conversion + finite engine** is the worst case. The engine generates value on a timer AND the value doesn't convert to damage. When the fuel runs out, you have a pile of advantage and no way to close. The finite engine essay's prescription — prioritize conversion over fuel extension for slowly consumable engines — is directly motivated by this interaction. Extending runtime doesn't help if the problem is that 8 cycles of value generation produce the same non-lethal board as 6 cycles.

**Conversion + low threat density** creates the "engine piece wearing a threat tag" failure mode. The CDA counts 5 threats, prescribes "maybe add one more," when the real issue is that 3 of those 5 are engine pieces and the deck has 2 actual closers. The activation rate and lethality check in CDA is designed to catch this — by asking "what is each threat's primary output?" and "how many turn cycles to solo-lethal?" the diagnostic separates real threats from misclassified engine pieces.

**Conversion + color identity** is a constraint that can't be solved by swapping cards. Mono-white has almost no damage-on-trigger effects. Mono-green has almost no drain effects. If the engine's color identity doesn't support short-conversion-distance output, you're limited to bridge cards and dedicated closers in that color — and some colors have a shallow pool. This is a reason to evaluate color identity at the concept level, not just for mana access: "Can this color convert this engine's output into lethal damage?"

**Conversion + interaction-as-friction** doubles the slot pressure. If 13 slots go to interaction that doesn't feed the engine (as in Mavinda), AND the deck needs dedicated conversion slots, those conversion cards come from the engine's density. The engine gets thinner to accommodate both interaction and threats, which reduces engine output, which makes the conversion problem worse. In decks where interaction is pure friction, the conversion problem is especially tight because the slot budget is already stretched.

---

## The Deckbuilding Takeaway

When building an engine deck, solve the engine first — that's the creative challenge and the mechanical foundation. But before declaring it done, ask the conversion question:

**"If this engine runs perfectly for five turn cycles, what kills my opponents?"**

If the answer is specific and concrete — "Blood Artist triggers 30 times, draining 90 life" or "Craterhoof on a board of 8 tokens is lethal" — the conversion step is handled. Ship the deck.

If the answer is vague — "I'll have a lot of cards and a big board and eventually something kills them" — the conversion problem is unsolved. Find the bridge card, the dedicated closer, or the damage trigger that collapses the distance between the engine's output and opponent death. It might only take one or two cards. But those one or two cards are the difference between a beautiful engine that churns forever and a deck that actually wins.
