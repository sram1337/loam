# The Finite Engine

The feedback loop essay describes engines that sustain themselves — each cycle produces at least as much fuel as it consumed, and the system compounds. The density allocation essay treats assembly as the hard problem: get the pieces online and the engine runs. Both assume, implicitly, that once the engine is running it keeps running until someone wins or the table intervenes.

But some engines eat themselves. Each activation permanently destroys a resource that can't be recovered. The engine has a countdown timer built into its design, and no amount of redundancy or density tuning changes the fact that it will eventually stop. These are finite engines, and they require a different deckbuilding framework than renewable ones.

---

## The Problem

A renewable engine cycles resources through zones and back:

**Library → hand → battlefield/graveyard → hand → battlefield → …**

Cards move around but stay in the system. Eternal Witness returns a card from graveyard to hand. You cast it, it goes to graveyard, Witness returns it again. The resource circulates. Given enough mana, this runs forever.

A finite engine routes resources through exile:

**Library → hand → graveyard → exile.**

One-way trip. The resource leaves the game permanently. Each engine activation shrinks the available pool, and eventually the engine stops — not because opponents disrupted it, but because it consumed itself.

This doesn't mean the engine gets weaker as it runs. Often the opposite: each activation deposits permanents onto the board, and more permanents mean each subsequent activation is more valuable. A blink spell is worth more when there are three recursion creatures on the battlefield than when there's one. A cantrip recast is worth more when two mill artifacts are running than when zero are. The engine accelerates as it burns fuel — it peaks in the middle of its runtime when the board is developed and fuel remains, then declines as the pool empties. The countdown timer doesn't produce a linear decline. It produces a curve.

This isn't an edge case. Exile-on-use is one of the most common engine constraints in Magic:

- **Mavinda, Students' Advocate** recasts instants from the graveyard. They exile after use. Each instant provides two total uses — one cast from hand, one recast via Mavinda — then it's gone. ~19 eligible instants = ~38 total casts, but only ~19 Mavinda activations before the graveyard is empty.
- **Delve** (Treasure Cruise, Dig Through Time) exiles graveyard cards to pay casting costs. Each delve spell shrinks the yard permanently.
- **Escape** (Kroxa, Uro) exiles five graveyard cards per escape. Each return costs a significant chunk of the yard.
- **Flashback** exiles the spell after the second cast. One reuse, then it's gone.
- **Exile-as-cost commanders** (Syr Konrad mill-exile, Tormod exile triggers) consume the very zone they're trying to use.
- **Isochron Scepter** doesn't exile, but it locks one spell onto the stick — the rest of your instants are just cards in hand, not engine fuel. The "pool" is effectively one spell.

Every one of these engines works. Some of them are powerful. But they all share a structural property that renewable engines don't: **runtime is bounded by fuel supply, not by opponent interaction or mana availability.**

---

## Why This Matters for Deckbuilding

The density allocation essay asks: "What's the probability of assembling the engine by turn 6?" That's the right question for a renewable engine, because once it's assembled, it runs. The hard part is finding the pieces.

For a finite engine, assembly is only half the question. The other half is: **does the engine run long enough to win?**

This creates a runtime calculation that renewable engines don't need:

- **Fuel pool:** How many consumable resources exist in the deck?
- **Consumption rate:** How many resources does the engine consume per turn cycle?
- **Runtime:** Pool ÷ rate = turn cycles of engine operation.
- **Value per cycle:** How much advantage does each cycle generate?
- **Total engine output:** Runtime × value per cycle.
- **Closing requirement:** How much advantage is needed to win from the position where the engine comes online?

If total engine output exceeds the closing requirement, the finite engine is sufficient. If not, you either need more fuel, faster closing, or a different plan for after the engine stops.

These numbers are harder to estimate than they look. Consider Mavinda:

- Pool: ~19 friendly instants, minus whatever was cast from hand before Mavinda arrived.
- Rate: Up to 4 Mavinda activations per turn cycle (once per player's turn in a 4-player pod). But the yard needs eligible instants to activate on, and they arrive through mill and hand-cast spells hitting the graveyard. Realistic rate depends on mill throughput (~2-4 cards milled per cycle, ~30% of which are instants = 0.6-1.2 new Mavinda targets per cycle from mill alone) plus instants cast from hand. Realistic Mavinda activations per cycle might be 1-3 in early engine operation, scaling toward 3-4 as mill accumulates.
- Runtime: Somewhere between 5-10 turn cycles depending on how aggressively fuel is consumed.
- Value: Each cantrip recast is +1 card advantage. Each blink recast retriggers an ETB and provides protection. But how much of that advantage translates to deployable permanents depends on mana available to cast what you draw, and whether drawn cards are engine pieces or threats.

In the optimistic case — mill is running, Mavinda activates 3 times per cycle, cantrips chain into threats — the engine generates 15-25 cards of advantage over its lifetime. That's enormous. More card advantage than most decks generate in an entire game.

In the pessimistic case — Mavinda arrives late, mill is slow, drawn cards are more engine pieces and lands — the engine generates 6-10 cards of advantage before fuel runs thin. That's real value but not overwhelming, and it might not be enough to close.

The point isn't to pin down exact numbers. It's to recognize that the runtime calculation exists and matters. A renewable engine doesn't need this analysis — it runs until someone wins. A finite engine needs you to estimate whether the math works before committing 40+ slots to the engine at the expense of threats.

And in either case — 10 cards of advantage or 25 — advantage isn't damage. Twenty extra cards don't kill three opponents at 40 life. The engine produces value; the question is whether that value converts to a win before the fuel runs out. (See the [conversion problem essay](the-conversion-problem.md) for why this gap exists and how to bridge it.)

This is where finite engines diverge from renewable ones most sharply. A renewable engine can afford to grind. It generates value indefinitely, so even a slow win condition eventually gets there. A finite engine is on a clock. If the value it generates doesn't translate to a win within its runtime, the engine just… stops. And then you're playing with whatever's left, which is a deck full of engine pieces with nothing to fuel them.

---

## The Consumption Spectrum

Not all finite engines are equally finite. There's a spectrum from fully renewable to one-shot, and where an engine sits on that spectrum changes what you need around it.

**Fully renewable:** The resource cycles back. Eternal Witness loops, Archaeomancer + blink, anything that returns cards to hand for reuse. No fuel is consumed. Runtime is infinite (mana-limited, not fuel-limited). Deckbuilding treats assembly as the only problem.

**Slowly consumable:** The pool is large relative to the consumption rate. Mavinda with 19 instants, consuming 1-3 per cycle, runs for many cycles. The engine operates for a significant portion of the game. You'll feel the fuel running low eventually, but not for a while. Deckbuilding can largely ignore the fuel constraint and focus on conversion — how to turn engine output into a win.

**Rapidly consumable:** The pool is small relative to the rate. Delve with a 15-card graveyard supporting two Treasure Cruises. Escape with Kroxa eating 5 cards per return. The engine fires a few times, powerfully, and then it's done. Deckbuilding must account for reloading — how to refill the graveyard between activations — or accept that you get 2-3 high-impact activations and that's it.

**One-shot:** The engine fires once. Flashback gives one reuse. Living Death empties the graveyard. Replenish returns all enchantments but doesn't refill the yard. No runtime to speak of — the activation IS the plan. Deckbuilding is entirely about making that one activation lethal or game-ending.

Each point on this spectrum demands different density priorities:

| Spectrum position    | Fuel density                | Threat density          | Extension priority                     |
|----------------------|-----------------------------|-------------------------|----------------------------------------|
| Renewable            | Low (it recycles)           | Normal                  | None needed                            |
| Slowly consumable    | Medium (pool is large)      | Higher than normal      | Low — runtime is usually sufficient    |
| Rapidly consumable   | High (pool depletes fast)   | Lower (engine IS power) | High — need to reload between uses     |
| One-shot             | The setup IS the fuel       | Embedded in activation  | N/A — one shot is all you get          |

The mistake is treating all finite engines the same. A slowly consumable engine like Mavinda barely needs fuel extension — 19 instants is plenty. What it needs is conversion: threats that turn cycles of card advantage into lethal damage. A rapidly consumable engine like repeated delve needs the opposite: heavy self-mill investment to reload the yard between each delve spell, because without reloading, you get one Treasure Cruise and then a dead Treasure Cruise.

---

## Fuel Extension vs. Closing: The Central Tradeoff

Every finite engine presents the same fundamental tension: do you spend slots making the engine run longer, or do you spend slots winning faster?

Fuel extension means increasing the pool. For Mavinda, this is self-mill — every card milled into the graveyard that happens to be an instant is a new activation that was never in your hand. For delve, this is also self-mill — filling the graveyard for the next delve spell. For escape, same. The pattern is consistent: the consumable resource lives in the graveyard, and self-mill is the universal fuel extender.

Closing means increasing threat density or threat quality. More cards that convert engine output into damage. Faster clocks. Evasion. Multiplication.

There's a third axis that relaxes this tension: **threat quality.** Higher-quality threats — more damage per card, evasion built in, resilience to removal — mean you need fewer threat slots to achieve the same closing speed. One Craterhoof Behemoth closes faster than five 2/2 tokens. A single evasive double-striker (Illuminator Virtuoso with counters) closes faster than three ground creatures. Investing in threat quality rather than quantity frees slots for the engine without sacrificing closing speed.

The core tension remains: **fuel extension slots don't deal damage, and threat slots don't extend runtime.** Every Codex Shredder is a slot that isn't a Monastery Mentor. Every Monastery Mentor is a slot that isn't a mill artifact. You're allocating from the same 62 nonland slots, and the two priorities compete directly. But threat quality softens the tradeoff — fewer, better threats let you have both a dense engine and a realistic closing plan.

The correct balance depends on where the engine sits on the consumption spectrum and whether the engine's runtime is already sufficient.

**When fuel extension is wrong:** If the engine already runs long enough to generate more value than you can use, extending it further is waste. If the problem is "I drew all these cards but couldn't kill anyone," adding more mill to extend the runtime doesn't help. You're generating even more value you can't convert. The bottleneck is conversion, not fuel.

**When fuel extension is right:** If the engine runs out before generating enough advantage to win, and the per-cycle value is high enough that each additional cycle is worth more than an additional threat, then extending runtime is correct. Delve decks that fire one Treasure Cruise and then stall need more mill. Escape decks where Kroxa returns once and then sits in the graveyard with no fuel need more self-mill. The engine is powerful when running; the problem is that it stops too soon.

**The diagnostic:** Look at how your games actually play out (or goldfish). If you're winning with fuel left over, cut fuel extension for threats. If the engine is sputtering out and you're stuck in topdeck mode with engine pieces and nothing to fuel them, add extension. If you have plenty of fuel AND plenty of threats but still aren't closing, the problem is somewhere else — probably the [conversion step](the-conversion-problem.md).

---

## The Phase Transition

There's a third strategy beyond "extend the engine" and "close before it stops": **use the finite engine to build a position that wins after the engine is done.**

This only works if the engine's output is durable. Cards drawn are temporary advantage — they sit in hand until cast, and then they're gone. Tokens on the battlefield are durable. +1/+1 counters are durable. Permanents deployed from the cards you drew are durable. Lands ramped are durable.

If each engine cycle deposits permanent value onto the board, then after the engine stops, you have an accumulated board position that's stronger than anyone else's. The engine was the investment phase; the post-engine game is the payoff phase.

Mavinda does this naturally. Each cantrip recast draws a card, but the cards drawn are usually deployed — creatures, artifacts, enchantments hit the battlefield. The blink recasts retrigger ETBs that bring permanents back from the yard. After several cycles, the board is dense with value creatures, mill artifacts, recursion pieces, and whatever threats were drawn along the way. Even if Mavinda has no instants left to recast, the board position exists.

But "having a board" and "winning from that board" are different things. If the board is full of 2/2 value creatures and mill artifacts, it doesn't actually threaten anyone's life total. The engine generated a position, but the position isn't lethal. This is the finite engine's version of the conversion problem — and it's worse than in a renewable engine, because a renewable engine can keep generating value while you figure out how to close. A finite engine stops, and you're stuck with what you have.

**The phase transition works when:**
- Engine output is durable (permanents, not temporary effects)
- The accumulated position is inherently threatening (tokens with evasion, creatures that grow, enchantments that damage)
- Opponents spent their interaction dealing with the engine and have less removal for the post-engine board
- The deck includes late-game threats that benefit from the accumulated resources (Craterhoof for tokens, Overwhelming Stampede for a wide board)

**The phase transition fails when:**
- Engine output is ephemeral (cards in hand, temporary buffs)
- The accumulated position is passive (utility creatures, artifacts that don't attack)
- Opponents saved interaction for the threatening permanents rather than the engine
- There's no payoff that converts the accumulated board into lethal damage

---

## When Finite Is a Feature

This entire essay has framed finite engines as a problem to solve. But there's an argument that finite fuel is a design feature, not a bug — and that trying to extend the engine toward infinity is the wrong instinct.

**The power density argument:** Game designers balance cards against their total potential output. A repeatable effect that exiles itself after use is allowed to be more efficient per activation than one that recurs forever, precisely because the total number of activations is bounded. Mavinda activates for {0}. Zero mana to recast any instant from the graveyard. That rate is absurd — and it's only printable because each instant exiles after use. If Mavinda put instants back in the graveyard instead of exiling them, it would cost {2} or {3} per activation, or it wouldn't exist at all.

Flashback costs are typically higher than the original spell's cost — but the second cast is still an extra use of a card you already got value from. The exile clause is what lets flashback exist as a mechanic. Delve makes spells cost {1} per exiled card instead of {1} per mana — that rate is only possible because the cards are permanently consumed.

**Finite engines are more powerful per activation than renewable ones.** The constraint enables the rate. If you try to circumvent the constraint (by recycling exiled cards somehow, or finding ways to return things from exile), you're fighting the design instead of leveraging it.

What follows from this isn't "carefully ration your fuel" — it's the opposite. **If each activation is more powerful than a renewable engine's activation, burn the fuel fast.** Sprint, don't pace. Consume fuel aggressively to get the engine online, build an overwhelming board position, deploy lethal threats, and close before the fuel supply matters. The finite nature of the fuel isn't a constraint to manage cautiously — it's a signal that the engine was designed for a burst of power, not a long grind. Use it accordingly.

The correct instinct with a finite engine isn't "how do I make this infinite?" It's "how do I win before it matters that it's finite?"

**Efficiency maximization** supports this framing — not by conserving fuel, but by extracting more per activation so the burst is more devastating:

- Cost reduction (Pearl Medallion makes each Mavinda cast cheaper → more casts per turn cycle → more value per fuel unit consumed → faster burst)
- Output multiplication (draw doublers make each card draw worth two → same fuel, bigger burst)
- Selective consumption (sequence matters — cantrips first for card advantage to find threats, blink spells held for when recursion creatures are deployed or protection is needed)
- Quality over quantity in fuel selection (run cantrips that draw immediately, not ones that create Clues you need to crack — each activation should extract maximum value)

**The deckbuilding implication:** Don't try to extend a slowly consumable engine's runtime. It already runs long enough. Instead, accelerate the burst phase. This means the density allocation priority for a slowly consumable engine is:

1. **Conversion** (threats that use the advantage) — highest priority, because the burst generates plenty of value but the value needs to become lethal
2. **Efficiency** (cards that make each activation more powerful) — second priority, because a bigger burst per cycle closes faster
3. **Fuel extension** (more resources for the engine to consume) — lowest priority, only if runtime is genuinely too short

This inverts the intuition most builders have when they see their engine consuming resources. The natural reaction is "I'm running out of fuel, I need more fuel." The correct reaction is usually "I have plenty of fuel, I need to use it better — and faster."

---

## When Finite Is a Trap

Finite engines fail when the math doesn't work — when the total engine output is insufficient to win regardless of how well you play.

**Pool too small:** An engine with 6 consumable resources that needs 3 per activation fires twice. If two activations aren't enough to win, the engine is a trap. No amount of efficiency maximization makes two activations lethal when you need eight.

**Rate too high:** An engine that consumes 5 resources per cycle in a pool of 20 runs for 4 cycles. If opponents can interact with those 4 cycles (countering an activation, exiling resources before they're consumed, removing the engine), the effective runtime drops to 2-3. If 2-3 cycles isn't enough, the engine can't weather interaction.

**No extension possible:** Some consumable resources can't be restocked. Exiled cards can't be milled back. Removed-from-game creatures can't be reanimated. If the engine's fuel pool is fixed at deck construction with no way to grow it during the game, the runtime is hard-capped. This is fine for one-shot engines designed around a single devastating activation, but it's a trap for engines that need sustained operation.

**Conversion gap too wide:** The engine generates card advantage but the deck has no way to convert cards into damage. The engine ran beautifully and generated abundant value, but the value didn't become lethal. Extending the engine's runtime doesn't help because the problem was never fuel — it was the absence of a [conversion step](the-conversion-problem.md).

**Graveyard hate collapses the pool:** Any engine whose fuel pool lives in the graveyard is vulnerable to a single Rest in Peace, Bojuka Bog, or Tormod's Crypt collapsing the entire fuel supply to zero. Renewable engines recover from this (they rebuild the yard over time). Finite engines may not — if the instants were exiled by Mavinda before the hate arrived, they're already gone, and the remaining pool might be too small to function. This means finite graveyard engines need either hate protection or enough resilience to function with a reduced pool.

**The diagnostic for whether a finite engine is a trap:**
1. Calculate the realistic fuel pool (accounting for cards drawn and cast from hand, milled, etc.)
2. Estimate the consumption rate per cycle
3. Calculate runtime
4. Estimate total engine value over that runtime
5. Compare against what's needed to close from the position the engine comes online

If total value < closing requirement AND there's no way to extend the pool or increase per-cycle value, the engine is a trap. Build a different deck.

---

## Renewable Hybrids

Many real decks aren't purely finite or purely renewable — they're hybrids where some resource streams are finite and others are renewable. But the line between "finite" and "renewable" isn't always where it appears.

In the Mavinda deck, the instants are finite fuel — cantrips and blink spells exile after Mavinda recasts them. The blink + recursion sub-loop looks renewable at first glance: blink a Treasure Hunter → ETB returns a mill artifact → mill more → blink again. But the blink spells themselves are instants in Mavinda's finite fuel pool. Each time Mavinda recasts a blink spell from the yard, that blink is consumed. The "renewable sub-loop" is actually burning finite fuel every cycle.

But even the creature-based blinkers aren't renewable. Flickerwisp blinks something on ETB — once. To retrigger Flickerwisp's ETB, you need to blink Flickerwisp, which requires a blink spell (finite fuel) or another creature that blinks (which also only fires once on ETB). It's one-shot ETBs all the way down. Without a repeatable blink source that doesn't consume instants — and the deck doesn't have one — there's no renewable chain at all.

The truly renewable elements are just the permanents themselves existing on the battlefield. Treasure Hunter sits there with its ETB already used. Flickerwisp sits there as a 3/1 flyer. Mill artifacts sit there tapping to mill. The board persists, but nothing loops.

This makes the Mavinda deck almost entirely finite. The post-fuel state isn't "a slower loop" — it's "a board of creatures that attack for 2-3 damage each and some mill artifacts with nothing to do with what they mill." The engine doesn't downgrade gracefully. It stops.

**The deckbuilding insight for hybrids:** Trace each loop through its full resource chain. If any link in the chain consumes finite fuel, the loop is finite — even if the other links involve permanents that look renewable. A loop is only as renewable as its most consumable link. An ETB creature that "can be blinked repeatedly" is only repeatable if the blink source itself is repeatable without consuming finite fuel.

Honestly assess what survives the fuel running out. If the answer is "a board of bodies and some artifacts," the deck is effectively fully finite and must close during the burst phase. If the answer is "a genuine repeatable loop that operates without the finite fuel" (e.g., a creature with an activated blink ability, a permanent that recurs on upkeep), the phase transition is viable.

For Mavinda: the burst phase (Mavinda recasting instants) generates advantage rapidly. The post-burst board is just bodies — no loops, no compounding, no acceleration. The deck must close during the burst or build enough of a board during the burst that raw combat damage from accumulated creatures can finish the job. This puts enormous pressure on threat density and conversion during the engine's peak operation.

---

## Practical Implications

**For deckbuilding:**
1. When you see an exile clause on an engine, count the fuel pool. How many eligible resources exist in the deck? Is that enough to win?
2. Place the engine on the consumption spectrum. Slowly consumable engines need conversion (threats). Rapidly consumable engines need extension (self-mill, reloading). One-shot engines need the activation itself to be game-ending.
3. Don't fight the finite design — leverage it. The exile clause is what makes the rate possible. Burn the fuel fast, build the position fast, close fast.
4. For apparent hybrids, trace every loop link to check for finite consumption. A loop is only as renewable as its most consumable link. If every path through the loop burns finite fuel, the deck is fully finite — build accordingly.
5. Check for phase transition viability honestly. What actually survives the fuel running out — a repeatable loop, or just a board of bodies? If it's bodies, you must close during the burst.
6. Invest in threat quality over threat quantity. Fewer, better threats free up engine slots while maintaining closing speed.

**For CDA (density analysis):**
1. Add runtime estimation alongside assembly probability. P(engine assembled by T7) is necessary but not sufficient — also estimate whether the engine generates enough value to close before fuel runs out.
2. For finite engines, the "correct dominant" category may be threats, not fuel. If the engine already generates abundant value, more fuel just produces more value you can't convert. More threats convert the value that already exists.
3. Fuel extension and threat density compete for the same slots. The diagnostic: if games end with fuel remaining, cut extension for threats. If games end with the engine sputtering, add extension.

**For the [conversion problem](the-conversion-problem.md) (a closely related but distinct issue):**
The finite engine essay is about runtime — does the engine last long enough? The conversion problem is about output type — does the engine's output become lethal? A finite engine with perfect conversion (every activation deals damage) doesn't need long runtime. A finite engine with poor conversion (every activation draws cards) needs either longer runtime to accumulate overwhelming advantage, or a separate threat package. The two problems compound: short runtime AND poor conversion is the worst case.

The finite engine framework doesn't solve the conversion problem. But it clarifies where conversion sits in the priority stack: for a slowly consumable engine, conversion is THE priority. For a rapidly consumable engine, fuel extension comes first (the engine doesn't run long enough for conversion to matter yet). For a one-shot engine, conversion is embedded in the activation itself (Living Death IS the threat, not a setup for a future threat).
