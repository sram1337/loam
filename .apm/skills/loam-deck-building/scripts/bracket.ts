/** Review local card evidence. Missing flags are unknown. */
import { loadCardDb, type CardEntry } from "./cards.ts";
import { analysisInput, isCli, reportError, type Analysis } from "./lib/deck-analysis.ts";

const listVersion = "Local Scryfall metadata and Oracle text indicators";
function flags(card: CardEntry | undefined, text = card?.oracleText ?? "") {
  return {
    gameChanger: card?.gameChanger,
    denial: /(?:destroy|exile|return|sacrifice) (?:all|each) (?:nonbasic |basic )?lands?\b|lands? (?:don['’]t|do not|can['’]t) untap|nonbasic lands are/i.test(text),
    extra: /\b(?:take|takes) (?:an|two|three|another|one|X) extra turns?\b/i.test(text),
  };
}

export function classify({ main, id: deckId }: Analysis) {
  const unknownGC: string[] = [];
  const foundGC: string[] = [];
  const foundMLD: string[] = [];
  const foundET: string[] = [];
  const seen = new Set<string>();
  for (const { name, card, row } of main) {
    const canonical = card?.name ?? name;
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    const text = card?.oracleText ?? (typeof row.oracleText === "string" ? row.oracleText : "");
    const indicators = flags(card, text);
    if (indicators.gameChanger) foundGC.push(canonical);
    if (indicators.gameChanger === undefined) unknownGC.push(canonical);
    if (indicators.denial) foundMLD.push(canonical);
    if (indicators.extra) foundET.push(canonical);
  }

  // ─── Bracket assignment logic ───
  const reasoning: string[] = [];
  let bracket = 1;

  // Game Changers
  if (foundGC.length > 3) {
    bracket = Math.max(bracket, 4);
    reasoning.push(`${foundGC.length} Game Changers (max 3 for Bracket 3) → Bracket 4+`);
  } else if (foundGC.length > 0) {
    bracket = Math.max(bracket, 3);
    reasoning.push(`${foundGC.length} Game Changer(s) → Bracket 3+`);
  }

  // Mass land denial
  if (foundMLD.length > 0) {
    bracket = Math.max(bracket, 4);
    reasoning.push(`Mass land denial (${foundMLD.join(", ")}) → Bracket 4+`);
  }

  // Extra turns
  if (foundET.length > 2) {
    bracket = Math.max(bracket, 4);
    reasoning.push(`${foundET.length} extra turn cards (chainable risk) → Bracket 4+`);
  } else if (foundET.length > 0) {
    bracket = Math.max(bracket, 2);
    reasoning.push(`${foundET.length} extra turn card(s) → Bracket 2+`);
  }

  // If no flags at all
  if (reasoning.length === 0) {
    reasoning.push("No flags detected from available local evidence");
  }

  const bracketNames: Record<number, string> = {
    1: "Exhibition",
    2: "Core",
    3: "Upgraded",
    4: "Optimized",
  };

  const gcLimit =
    foundGC.length === 0 ? "0 (Bracket 1-2)" :
    foundGC.length <= 3 ? `${foundGC.length}/3 (Bracket 3)` :
    `${foundGC.length} (exceeds Bracket 3 limit of 3)`;

  return {
    deckId,
    bracket,
    bracketName: bracketNames[bracket] || `Bracket ${bracket}`,
    gameChangers: { count: foundGC.length, unknown: unknownGC, limit: unknownGC.length ? "Unknown" : gcLimit, cards: foundGC.sort() },
    massLandDenial: { count: foundMLD.length, cards: foundMLD.sort() },
    extraTurns: { count: foundET.length, cards: foundET.sort() },
    reasoning,
    listVersion,
    note: "Heuristic estimate using available metadata. Review missing Game Changer flags and check denial and turn effects manually. No combo, intent, play pattern or competitive assessment. Review flags and current lists manually.",
  };
}

export function checkDeck(identifier: string) { return classify(analysisInput(identifier)); }

function listCards() {
  const cards = [...loadCardDb().values()];
  function list(test: (card: CardEntry) => boolean) {
    const names = cards.filter(test).map(card => card.name).sort();
    return { count: names.length, cards: names };
  }
  return {
    listVersion, totalCards: cards.length,
    gameChangers: list(card => card.gameChanger === true),
    unknownGameChangers: cards.filter(card => card.gameChanger === undefined).length,
    massLandDenial: list(card => flags(card).denial),
    extraTurnCards: list(card => flags(card).extra),
  };
}

if (import.meta.main ?? isCli(import.meta.url)) {
  try {
    const [cmd, id, ...rest] = process.argv.slice(2);
    if (cmd === "list" && id === undefined) console.log(JSON.stringify(listCards(), null, 2));
    else if (cmd === "check" && id && !rest.length) console.log(JSON.stringify(checkDeck(id), null, 2));
    else throw new Error("Usage: bracket.ts list | check <local-folder-or-id>");
  } catch (err) { reportError(err); }
}
