# Scope of Loam Commander 1.3.3

The installed Loam is the Commander advisor. These are the portable counterparts of the original project's workflows.

| Original task | Installed reference and action |
|---|---|
| Human or agent intake | [Session](SESSION.md) and [deck mode](DECK.md). Ask one relevant question at a time. |
| Deck building and card search | [Build](BUILD.md), [cards](CARDS.md), [theory](mtg/knowledge/deckbuilding/README.md) and [mechanic pairs](mtg/knowledge/mechanic-index.md). |
| Broad review and categorization | [Diagnostics](DIAGNOSTICS.md) and [functional categories](mtg/knowledge/category-conventions.md). Score the requested version. |
| Probability and coupled categories | [Research](RESEARCH.md) and [CDA](CDA.md). Read the two linked original strategy essays and calculate for the actual list. |
| Card images and web search | [Viewing](VIEW.md) and [rules and search](RULES.md). A desktop handler is needed to request display. Other research uses approved host tools. |
| Scryfall, EDHREC, Archidekt | [Card evidence](CARDS.md), [research](RESEARCH.md), [preview](PREPARE.md), [read and write approval](ARCHIDEKT.md). |
| Session close | [Review and bind](DECK.md), [check themes](THEMES.md), review the session and save only on request. |

## Deliberate boundaries

- This package provides Deck mode. Development, social posting, tournament and simulator workflows belong to the full project. Agent intake here is conversational. It never recruits another agent or posts a request.
- Ask before sending data or modifying the player's files. An explicit request to show named card images covers that browser handoff only, subject to host approval. Honor link-only, offline and no-open requests. Archidekt writes retain separate confirmation and verification.
- Work from the selected project and authorized sources. Never gather a profile from private files, scan other decks, log compliments, save transcripts, commit to Git or rewrite the installed skill. The [Pi guard](GUARD.md) is optional. Catalog setup, credential handling and publication require separate decisions.
- The package ships without a catalog, image assets, official rules text, personal examples, saved lists, third-party transcripts, general web scraper or simulator. Selected Loam essays and diagnostic notes are strategic guidance. Use the actual card and rules text, check the math and distinguish a historical heuristic from a verified claim. See [credits](NOTICE.md).
