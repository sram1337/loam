# Mechanic pair finder

426 candidate pairs across 85 mechanics from the Loam strategy index, listed in both directions. These are **search leads**, including potential conflicts, not rulings, ratings or assertions that every pair works. Pick a second mechanic that could supply a missing job. [Search the actual cards](../../CARDS.md), verify their wording, and check density, sequencing and the fallback if one piece is absent.

## How to test a pair

- **blink + board-wipe:** Does the permanent return immediately, before the reset resolves? Protection may require a delayed return. A returning object may also lose counters.
- **attack-trigger + token-generation:** Does the trigger count declared attackers or bodies that enter attacking? Are the new tokens free to attack this turn?
- **death-trigger + sacrifice-outlet:** Check nontoken, “another,” once-per-turn and replacement effects. Does the outlet require mana or tapping? What creates the next body?
- **cast-trigger + copy-spell:** Does the ability care about casting, copying or both? A copy put onto the stack without casting it won't meet a cast condition.
- **landfall + ramp:** Count actual lands entering, not mana rocks or searches that only put a card in hand. Can a land arrive on an opponent's turn?
- **double-strike + combat-damage-trigger:** Check who must be dealt damage in each step. Losing a blocker doesn't by itself make a blocked attacker unblocked.
- **self-mill + reanimate:** Count targets available by the intended turn and account for graveyard exile. Is the recursion useful if the best target is in hand?
- **treasure + untap:** Identify the permanent being untapped. Spending a Treasure usually sacrifices it; untapping a producer is a different line.

## Pair index

| Mechanic | Also investigate |
| --- | --- |
| adventure | bounce, cast-trigger, copy-spell, cost-reduction, etb, magecraft, storm |
| anthem | combat-damage-trigger, double-strike, extra-combat, lifelink, token-generation, trample |
| attack-trigger | clone, combat-damage-trigger, extra-combat, extra-turns, haste, ninjutsu, token-generation, vigilance |
| blink | board-wipe, clone, counters, draw-trigger, etb, evoke, flash, landfall, lifegain-trigger, ltb, token-generation, tutor, unearth |
| board-wipe | blink, bounce, death-trigger, drain, enrage, etb, exile-removal, flash, indestructible, ltb, reanimate, sacrifice-outlet, token-generation |
| bounce | adventure, board-wipe, cast-trigger, cost-reduction, discard-trigger, etb, evoke, flash, kicker, landfall, ltb, ninjutsu, storm, unearth, wheel |
| buyback | cast-trigger, copy-spell, cost-reduction, drain, draw-trigger, magecraft, mana-doubling, ping, proliferate, ramp, storm, token-generation, untap |
| cascade | cast-trigger, copy-spell, delve, escape, etb, extra-turns, magecraft, storm, tutor |
| cast-trigger | adventure, bounce, buyback, cascade, copy-spell, flashback, impulse-draw, madness, magecraft, ramp, storm, wheel |
| clone | attack-trigger, blink, copy-spell, death-trigger, etb, flash, reanimate, sacrifice-outlet |
| clue | cost-reduction, draw-trigger, food, sacrifice-trigger, token-generation, treasure |
| combat-damage-trigger | anthem, attack-trigger, deathtouch, double-strike, extra-combat, extra-turns, flying, haste, hexproof, ninjutsu, trample, unblockable |
| constellation | cost-reduction, drain, draw-trigger, enchantress, etb, flash, lifegain-trigger, reanimate, token-generation |
| convoke | cost-reduction, defender, etb, haste, token-generation, untap, vigilance |
| copy-spell | adventure, buyback, cascade, cast-trigger, clone, cost-reduction, drain, draw-trigger, kicker, magecraft, overload, ramp, storm, token-generation, wheel |
| cost-reduction | adventure, bounce, buyback, clue, constellation, convoke, copy-spell, cycling, escape, etb, evoke, flashback, magecraft, overload, retrace, storm |
| counters | blink, double-strike, extra-combat, indestructible, proliferate, suspend, token-generation, trample |
| cycling | cost-reduction, discard-trigger, draw-trigger, escape, flashback, madness, reanimate |
| dash | death-trigger, deathtouch, double-strike, etb, ltb, ninjutsu |
| death-trigger | board-wipe, clone, dash, deathtouch, drain, draw-trigger, etb, evoke, exile-removal, indestructible, reanimate, sacrifice-outlet, sacrifice-trigger, token-generation, treasure |
| deathtouch | combat-damage-trigger, dash, death-trigger, double-strike, enrage, fight, first-strike, hexproof, lifelink, menace, ping, reach, trample |
| defender | convoke, etb, fight, pump, ramp, untap |
| delve | cascade, escape, flashback, loot, reanimate, rummage, self-mill, wheel |
| discard-trigger | bounce, cycling, flashback, loot, madness, reanimate, rummage, token-generation, wheel |
| double-strike | anthem, combat-damage-trigger, counters, dash, deathtouch, enrage, extra-combat, haste, hexproof, indestructible, lifelink, pump, trample, unblockable |
| drain | board-wipe, buyback, constellation, copy-spell, death-trigger, lifegain-trigger, ping, sacrifice-outlet, sacrifice-trigger, storm |
| draw-trigger | blink, buyback, clue, constellation, copy-spell, cycling, death-trigger, enchantress, impulse-draw, loot, wheel |
| enchantress | constellation, draw-trigger, etb, hexproof, indestructible, ramp, token-generation |
| endstep-trigger | etb, extra-turns, flash, token-generation, upkeep-trigger |
| enrage | board-wipe, deathtouch, double-strike, extra-combat, fight, indestructible, ping |
| escape | cascade, cost-reduction, cycling, delve, loot, rummage, sacrifice-outlet, self-mill |
| etb | adventure, blink, board-wipe, bounce, cascade, clone, constellation, convoke, cost-reduction, dash, death-trigger, defender, enchantress, endstep-trigger, flash, ltb, ninjutsu, reanimate, sacrifice-outlet, token-generation, unearth |
| evoke | blink, bounce, cost-reduction, death-trigger, ltb, reanimate, sacrifice-trigger |
| exile-removal | board-wipe, death-trigger, indestructible |
| extra-combat | anthem, attack-trigger, combat-damage-trigger, counters, double-strike, enrage, extra-turns, haste, indestructible, lifelink, ninjutsu, token-generation, unblockable, vigilance |
| extra-turns | attack-trigger, cascade, combat-damage-trigger, endstep-trigger, extra-combat, landfall, proliferate, retrace, untap, upkeep-trigger |
| fight | deathtouch, defender, enrage, first-strike, indestructible, lifelink, pump, steal, token-generation |
| first-strike | deathtouch, fight, indestructible, lifelink, menace, pump, trample |
| flash | blink, board-wipe, bounce, clone, constellation, endstep-trigger, etb, magecraft, steal, token-generation |
| flashback | cast-trigger, cost-reduction, cycling, delve, discard-trigger, loot, magecraft, rummage, self-mill, storm, wheel |
| flying | combat-damage-trigger, lifelink, ninjutsu, token-generation, vigilance, ward |
| food | clue, lifegain-trigger, sacrifice-outlet, sacrifice-trigger, treasure |
| foretell | magecraft |
| haste | attack-trigger, combat-damage-trigger, convoke, double-strike, extra-combat, ninjutsu, reanimate, sacrifice-outlet, steal, token-generation |
| hexproof | combat-damage-trigger, deathtouch, double-strike, enchantress, indestructible, pump, trample, unblockable, ward |
| impulse-draw | cast-trigger, draw-trigger, magecraft, storm, topdeck-play, treasure |
| indestructible | board-wipe, counters, death-trigger, double-strike, enchantress, enrage, exile-removal, extra-combat, fight, first-strike, hexproof, pump, trample, ward |
| kicker | bounce, copy-spell, mana-doubling, proliferate, ramp, token-generation |
| landfall | blink, bounce, extra-turns, lifegain-trigger, ping, ramp, retrace, self-mill, token-generation |
| lifegain-trigger | blink, constellation, drain, food, landfall, lifelink, proliferate, pump, token-generation |
| lifelink | anthem, deathtouch, double-strike, extra-combat, fight, first-strike, flying, lifegain-trigger, ping, pump, token-generation, trample, unblockable, untap |
| loot | delve, discard-trigger, draw-trigger, escape, flashback, madness, reanimate, retrace, rummage, self-mill, unearth, wheel |
| ltb | blink, board-wipe, bounce, dash, etb, evoke, reanimate, sacrifice-outlet, sacrifice-trigger, steal |
| madness | cast-trigger, cycling, discard-trigger, loot, magecraft, rummage, wheel |
| magecraft | adventure, buyback, cascade, cast-trigger, copy-spell, cost-reduction, flash, flashback, foretell, impulse-draw, madness, pump, retrace, storm, token-generation, wheel |
| mana-doubling | buyback, kicker, overload, ramp, storm, treasure, untap, wheel |
| menace | deathtouch, first-strike, token-generation, trample, vigilance |
| ninjutsu | attack-trigger, bounce, combat-damage-trigger, dash, etb, extra-combat, flying, haste, token-generation, unblockable |
| overload | copy-spell, cost-reduction, mana-doubling, token-generation, unblockable |
| ping | buyback, deathtouch, drain, enrage, landfall, lifelink, untap |
| proliferate | buyback, counters, extra-turns, kicker, lifegain-trigger, pump, suspend |
| pump | defender, double-strike, fight, first-strike, hexproof, indestructible, lifegain-trigger, lifelink, magecraft, proliferate, token-generation, trample, unblockable |
| ramp | buyback, cast-trigger, copy-spell, defender, enchantress, kicker, landfall, mana-doubling, retrace, storm |
| reach | deathtouch |
| reanimate | board-wipe, clone, constellation, cycling, death-trigger, delve, discard-trigger, etb, evoke, haste, loot, ltb, rummage, sacrifice-outlet, sacrifice-trigger, self-mill, steal, unearth, wheel |
| retrace | cost-reduction, extra-turns, landfall, loot, magecraft, ramp, self-mill |
| rummage | delve, discard-trigger, escape, flashback, loot, madness, reanimate, self-mill, unearth, wheel |
| sacrifice-outlet | board-wipe, clone, death-trigger, drain, escape, etb, food, haste, ltb, reanimate, sacrifice-trigger, steal, token-generation, treasure, unearth |
| sacrifice-trigger | clue, death-trigger, drain, evoke, food, ltb, reanimate, sacrifice-outlet, steal, token-generation, treasure, unearth |
| self-mill | delve, escape, flashback, landfall, loot, reanimate, retrace, rummage, topdeck-play, tutor, unearth |
| steal | fight, flash, haste, ltb, reanimate, sacrifice-outlet, sacrifice-trigger, storm, topdeck-play |
| storm | adventure, bounce, buyback, cascade, cast-trigger, copy-spell, cost-reduction, drain, flashback, impulse-draw, magecraft, mana-doubling, ramp, steal, token-generation, topdeck-play, treasure, tutor, untap, wheel |
| suspend | counters, proliferate, tutor |
| token-generation | anthem, attack-trigger, blink, board-wipe, buyback, clue, constellation, convoke, copy-spell, counters, death-trigger, discard-trigger, enchantress, endstep-trigger, etb, extra-combat, fight, flash, flying, haste, kicker, landfall, lifegain-trigger, lifelink, magecraft, menace, ninjutsu, overload, pump, sacrifice-outlet, sacrifice-trigger, storm, trample, treasure, untap, upkeep-trigger, vigilance |
| topdeck-play | impulse-draw, self-mill, steal, storm, tutor, wheel |
| trample | anthem, combat-damage-trigger, counters, deathtouch, double-strike, first-strike, hexproof, indestructible, lifelink, menace, pump, token-generation, vigilance, ward |
| treasure | clue, death-trigger, food, impulse-draw, mana-doubling, sacrifice-outlet, sacrifice-trigger, storm, token-generation, untap, wheel |
| tutor | blink, cascade, self-mill, storm, suspend, topdeck-play, unblockable, untap, upkeep-trigger, wheel |
| unblockable | combat-damage-trigger, double-strike, extra-combat, hexproof, lifelink, ninjutsu, overload, pump, tutor, ward |
| unearth | blink, bounce, etb, loot, reanimate, rummage, sacrifice-outlet, sacrifice-trigger, self-mill, vigilance, wheel |
| untap | buyback, convoke, defender, extra-turns, lifelink, mana-doubling, ping, storm, token-generation, treasure, tutor, upkeep-trigger, vigilance |
| upkeep-trigger | endstep-trigger, extra-turns, token-generation, tutor, untap |
| vigilance | attack-trigger, convoke, extra-combat, flying, menace, token-generation, trample, unearth, untap, ward |
| ward | flying, hexproof, indestructible, trample, unblockable, vigilance |
| wheel | bounce, cast-trigger, copy-spell, delve, discard-trigger, draw-trigger, flashback, loot, madness, magecraft, mana-doubling, reanimate, rummage, storm, topdeck-play, treasure, tutor, unearth |
