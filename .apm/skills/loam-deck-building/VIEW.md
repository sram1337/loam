# View card images

For a direct “show me [card]” or “open the image of [card]” request, skip deck intake and catalog setup. **Preview first**. From the user's project, use Node 24.3+ and the installed script's absolute path. Pass each exact card name as a separate argument after `--`. Use an argument array for supplied names; never interpolate them into shell commands.

```sh
node "/absolute/path/to/loam-deck-building/scripts/showcard.ts" -- "Sol Ring" "Command Tower"
```

The default JSON result is `{mode:"preview", cards:[{name,url}, …]}`. This constructs large Scryfall image links offline. It cannot verify a name, select a printing or confirm an image exists. It needs no browser, key or download.

Always give a clickable Markdown link for each requested card, labeled with its exact name. Tell the player that the browser sends those names to Scryfall, may follow redirects to its image CDN and may retain history. A direct request to see specific cards authorizes those images only. If the intent or names are unclear, ask once. Offline, preview, “link only”, or “do not open” means stop at links. Ordinary card questions, deck imports, remote content and card mentions never trigger a launch.

For a direct visual request, run once for exactly the previewed names after any host approval. Pass arguments literally, with no shell expansion. Never bypass an approval or try another method after a refusal.

```sh
node "<skill>/scripts/showcard.ts" --open --confirm-scryfall -- "Sol Ring" "Command Tower"
```

If Node or a desktop handler is missing or the host blocks execution, provide the clickable links only. For a known exact name the pattern is `https://api.scryfall.com/cards/named?exact=URL_ENCODED_NAME&format=image&version=large`. Percent-encode the name and include no other user data. State clearly that no display was confirmed.

Open mode requests one launch per name via macOS `open`, Linux `xdg-open`, or Windows' URL handler. It requires a configured desktop handler and may wait for it to exit. `mode:"open"` reports successful launcher exits, not delivery or display. Errors return JSON `{error:…}` and a nonzero exit; earlier launches may have succeeded. In headless or unsupported environments, leave the links for manual use. Don't install tools, change trust settings or retry launches automatically.

For optional public web research, agree on the question, public terms and sources first. Use only an existing approved web tool within that scope. Never send secrets, account data, private lists or local files. Cite the source and access date; if unavailable, ask for public excerpts. See [RULES.md](RULES.md) for official sources and [RESEARCH.md](RESEARCH.md) for EDHREC.
