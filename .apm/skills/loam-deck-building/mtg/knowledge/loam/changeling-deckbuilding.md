# Changeling deckbuilding

Adapted from Loam’s strategy notes, sections 3–5. A connector meets a creature-type condition. A processor turns that condition into a useful effect. Look up each card’s actual text in [card evidence](../../../CARDS.md) before applying these examples.

Card examples draw on Tomer Abramovici’s [Tribal Tribal Primer](https://www.mtggoldfish.com/articles/tribal-tribal-primer-all-tribes-in-one-deck-big-kaldheim-update) and Charad3s’s [Changeling Tribal discussion](https://www.reddit.com/r/EDH/comments/1ql6395/changeling_tribal_your_next_deck_building/) and [Ur Tribe, My Tribe primer](https://moxfield.com/decks/Uoax-0nLjkGpJKKIK3BEwg/primer). The framework and draw calculations below are Loam’s.

## 3. The connector–processor model

| Layer | Function | Good examples | Common failure |
|---|---|---|---|
| Connector | Satisfies typal conditions | Cheap changelings, changeling tokens | Paying four mana for a mostly blank body |
| Processor | Converts type into a resource | Magda, Risen Reef, Feline Sovereign | A flashy lord that only pumps an already-wide board |
| Bridge | Makes processors support one another | Maskwood Nexus, Mirror Entity, Stalactite Dagger | A four-mana setup card that does nothing immediately |
| Spine | Repeats a shared game action | ETB, attack, tap, sacrifice | Processors asking for mutually exclusive actions |
| Output | Ends or stabilizes the game | Cards, removal, mana, lethal combat | Smooth value generation with no way to close |

A single pool of changelings can support processors from many tribes. This changes normal package math: **Magda does not need a Dwarf package and Feline Sovereign does not need a Cat package. Both need the same changeling package.**

However, the processors may still conflict. A changeling tapped to **Patron Wizard** cannot also attack unless it has vigilance or is untapped. A changeling sacrificed to **Skirk Prospector** cannot carry a combat-damage trigger. Package labels should therefore follow verbs—“tap/untap,” “ETB,” “combat”—rather than creature types.

---

## 4. Connector density

Abramovici recommends 18–25 changelings, depending on how much draw and tutoring the deck has. Here are the draw probabilities for a 99-card library with no mulligan.

| Connector cards | At least one in opening 7 | At least two by turn 3 (10 seen) |
|---:|---:|---:|
| 14 | 66.8% | 42.9% |
| 18 | 76.6% | 57.8% |
| 22 | 83.8% | 70.2% |
| 25 | 87.9% | 77.7% |

A partner deck has a 98-card library, so its exact percentages are slightly higher.

Practical interpretation:

- **14 connectors** supports occasional typal bonuses, not a reliable type-soup engine.
- **18 connectors** is a plausible floor for a focused deck with strong card access.
- **22 connectors** makes processors requiring multiple changelings much more credible.
- **25 connectors** is appropriate when the changelings themselves carry utility or the deck is explicitly creature-dense.

Do not count all connectors equally. A native two-mana changeling is live immediately. A six-mana token-maker or a four-mana bridge that still needs another creature is not equivalent for early assembly.

---

## 5. Mechanical spines

### ETB

**Inputs:** Cheap changelings, token creation, bounce, blink, champion, recursion.

**Processors:** **Risen Reef**, **Unesh, Criosphinx Sovereign**, **Possibility Technician**, **Woodland Liege**, **Wirewood Savage**, **Dragon Tempest**, **Scourge of Valkas**, **Harmonic Sliver**, **Binding Mummy**, **Hero of Goma Fada**.

**Why it works:** The connector produces value immediately. Bounce and recursion repeat both the changeling’s own text and every processor.

**Risk:** Trigger volume and creature-heavy exposure to sweepers.

### Combat

**Inputs:** Cheap attackers, haste, evasion, double strike, protection.

**Processors:** **Yuriko, the Tiger’s Shadow**, **Moria Marauder**, **Feline Sovereign**, **Malcolm, Keen-Eyed Navigator**, **Gornog, the Red Reaper**, **Sauron, the Dark Lord**, **Breeches, Eager Pillager**, **Parapet Thrasher**.

**Why it works:** One attack can produce cards, mana, removal, and damage from unrelated creature types.

**Risk:** Attack triggers and combat-damage triggers are different. A board can attack but fail to connect. Anthem-only cards are often win-more.

### Tap/untap

**Inputs:** Changelings with tap abilities, effects that let creatures tap for resources, repeatable untaps.

**Processors:** **Magda, Brazen Outlaw**, **Gemhide Sliver**, **Manaweft Sliver**, **Great Divide Guide**, **Harabaz Druid**, **Priest of Titania**, **Azami, Lady of Scrolls**, **Patron Wizard**, **Captivating Vampire**, **Gilt-Leaf Archdruid**, **Myr Galvanizer**, **Merrow Reejerey**.

**Why it works:** Every changeling becomes infrastructure. Untaps multiply several processors simultaneously.

**Risk:** Competes directly with attacking. It needs vigilance, untaps, or a deliberate noncombat plan.

### Sacrifice and recursion

**Inputs:** Cheap changelings, expendable tokens, sacrifice outlets, discard or mill.

**Processors:** **Haakon, Stromgald Scourge**, **Zask, Skittering Swarmlord**, **Skirk Prospector**, **Basal Sliver**, **Utopia Mycon**, **Orah, Skyclave Hierophant**, **Atla Palani, Nest Tender**, **Graveshifter**.

**Why it works:** Changeling functions in the graveyard, so type-specific recursion remains live off the battlefield. Kindred changeling spells create unusual repeatable spell engines.

**Risk:** Haakon and similar cards can turn a modular value deck into a deterministic combo deck. Discard setup and graveyard hate also matter.

### Counters and power conversion

**Inputs:** Repeatable counters, evasion, sacrifice-for-cards or power-based damage.

**Processors:** **Ayula, Queen Among Bears**, **Giada, Font of Hope**, **Minsc & Boo, Timeless Heroes**, **Wick, the Whorled Mind**, **Voja, Jaws of the Conclave**.

**Why it works:** Several unrelated tribes can place counters on the same universal bodies, then convert their power into cards or damage.

**Risk:** Counter engines are slow and vulnerable to bounce. They can also drift into generic +1/+1-counter goodstuff.

---
