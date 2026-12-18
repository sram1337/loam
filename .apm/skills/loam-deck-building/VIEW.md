# View card images

For “show me” or visual checks, **preview first**. From the user's project, use Node 24.3+ and the installed script's absolute path. Pass each exact card name as a separate argument after `--`. Use an argument array for supplied names; never interpolate them into shell commands.

```sh
node "/absolute/path/to/loam-deck-building/scripts/showcard.ts" -- "Sol Ring" "Command Tower"
```

The default JSON result is `{mode:"preview", cards:[{name,url}, …]}`. This constructs large Scryfall image links offline. It cannot verify a name, select a printing or confirm an image exists. It needs no browser, key or download.

**Agents must stop at preview.** Show the links and explain that opening them with the default HTTPS handler sends the card names to Scryfall, may follow redirects to its image CDN and may leave history or cached images on the device. Only the human user may choose to open the links. After reviewing the names, links and disclosure, they may insert `--open --confirm-scryfall` **before** `--` for that same list and run the command themselves.

Open mode requests one launch per name via macOS `open`, Linux `xdg-open`, or Windows' URL handler. It requires a configured desktop handler and may wait for it to exit. `mode:"open"` reports successful launcher exits, not delivery or display. Errors return JSON `{error:…}` and a nonzero exit; earlier launches may have succeeded. In headless or unsupported environments, leave the links for manual use. Don't install tools, change trust settings or retry launches automatically.

For optional public web research, agree on the question, public terms and sources first. Use only an existing approved web tool within that scope. Never send secrets, account data, private lists or local files. Cite the source and access date; if unavailable, ask for public excerpts. See [RESEARCH.md](RESEARCH.md) for rules and EDHREC.
