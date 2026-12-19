# Deck Category Conventions

These are the canonical project conventions for Archidekt categories. Categories describe meaningful functions in the current deck; they are not an exhaustive transcription of a card's rules text.

## Core Categories

| Category | Use |
|---|---|
| `Commander` | The commander or commanders. |
| `Land` | Cards treated as land drops. Include modal spell-lands; do not count a permanent that must transform into a land as an opening land source. |
| `Ramp` | Mana acceleration or cost reduction that is sufficiently supported and relevant to the deck's curve. |
| `Card Advantage` | Effects that net at least one card after accounting for the card or permanent spent. Includes repeatable engines and true two-for-ones. |
| `Filtering` | Card-neutral access or selection: cantrips, tutors, cycling, scry, looting, rummaging, and similar effects. |
| `Targeted Interaction` | Effects primarily used to set back one opposing spell, permanent, card, graveyard, or other resource. Includes destruction, exile, counters, bounce, discard, graveyard hate, and temporary theft. |
| `Mass Interaction` | Effects that substantially set back multiple opposing resources or players. |
| `Board Wipe` | A narrower alternative to `Mass Interaction` when the deck specifically tracks battlefield resets. |
| `Protection` | Effects included to preserve the deck's board, commander, engine, or key attacker. Self-protection counts only when that resilience is a meaningful reason for the card's inclusion. |

## Card Advantage vs. Filtering

Use the net-card test:

1. Account for the spell, permanent, or card spent.
2. Count cards gained in hand or as material.
3. Use `Card Advantage` only if the result is at least +1.

Examples:

- Draw two from a one-card spell: `Card Advantage`.
- Sacrifice an existing artifact to draw one: `Filtering`, not Card Advantage.
- Cycle a card to draw one: `Filtering`.
- Tutor one card with a one-card spell: `Filtering`.
- A repeatable permanent that draws two then discards one: `Card Advantage`, `Filtering`.
- Cascade into another spell while the original permanent resolves: `Card Advantage`.

`Draw` and `Card Draw` are legacy aliases. Do not use them when categorizing or recategorizing decks.

## Interaction

Use `Targeted Interaction` as the broad, canonical functional category. Do not create a separate `Removal` category. Treat `Theft` contextually: in an ordinary deck, temporary theft used to answer an opposing resource is Targeted Interaction; in a theft-focused deck, Theft is a first-class strategy category.

Include an effect when its relevant job is to set an opponent's resource back, even if it does not literally destroy a permanent. This includes:

- Destroy, exile, bounce, tap-down, or neutralize effects
- Counterspells used against opposing plays
- Discard and targeted resource denial
- Relevant graveyard hate
- Temporary theft used to remove a blocker or turn an opposing threat against its controller

Do not automatically call every theft or cast-from-opponents effect interaction. If it primarily generates value without meaningfully denying a resource, categorize its actual role instead.

Use `Mass Interaction` for broad effects. A deck may use `Board Wipe` instead when all of its mass interaction is specifically battlefield resets. Avoid using both names for the same cards merely to increase counts.

## Strategy and Secondary Categories

Strategy categories are contextual rather than universal. A mechanic becomes a first-class category when its density, setup, or payoff support matters to how the deck functions. For example:

- A theft-focused deck should track `Theft`; an isolated Threaten effect in another deck is usually just `Targeted Interaction`.
- A polymorph-focused deck should track `Polymorph`; a standalone transformation effect elsewhere should be categorized by its functional role.
- The same principle applies to mechanics such as Adventure, Cycling, Blink, Counters, Equipment, and Tokens.

A strategy card may also receive functional categories when it genuinely performs those roles. A theft spell can be both `Theft` and `Targeted Interaction`, or `Theft` and `Card Advantage`, depending on what it actually accomplishes.

Use concise secondary categories only when they help explain or measure the deck's plan. Common examples:

- `Recursion`
- `Pump`
- `Evasion`
- `Tokens`
- `Finisher`
- Deck-specific setup and payoff categories

Do not add a category for an incidental keyword or minor mode. Card types such as Creature or Equipment are usually searchable and do not need categories unless type density itself is a strategic package.

## Multi-Category Rules

- Assign every role that is realistic and material in ordinary games.
- Judge from the card's expected floor and normal use, not a rare ceiling.
- Multi-category cards are valuable slot compression, but extra labels must not be used to justify an otherwise weak inclusion.
- Prefer one canonical functional umbrella over aliases. In a non-theft deck, theft-based removal is `Targeted Interaction`; in a theft deck, add `Theft` because the mechanic's density is strategically relevant.
- If a deck needs to distinguish setup from payoff, use explicit deck-specific categories and verify both sides have sufficient density.

## Legacy Normalization

For a requested recategorization, propose these aliases for review. Preserve existing labels until the player approves the change.

| Legacy | Canonical treatment |
|---|---|
| `Lands` | `Land` |
| `Draw`, `Card Draw` | `Card Advantage` if net-positive; otherwise `Filtering` |
| `Cantrip`, `Tutor`, `Loot`, `Rummage`, `Card Selection` | `Filtering` unless the specific card also nets cards |
| `Removal`, `Targeted Disruption`, generic `Interaction` | `Targeted Interaction` |
| `Theft` | Keep as a first-class category in theft-focused decks; otherwise use `Targeted Interaction` when it denies an opposing resource, or categorize the actual value role |
| `Mass Disruption` | `Mass Interaction`, or `Board Wipe` for a deliberately narrow wipe category |
