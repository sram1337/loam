export interface Category {
  name: string;
  includedInDeck?: boolean;
  includedInPrice?: boolean;
}

const key = (label: string) => label.trim().toLowerCase();

/** Loam convention: literal zones first, then any explicit exclusion wins across tags. */
export function partitionArchidektCards<T extends { categories: string[] }>(cards: T[], categories: Category[] = []) {
  const omitDeck = new Set<string>(), omitPrice = new Set<string>();
  if (!Array.isArray(categories)) throw new Error("Expected category definitions");
  for (const category of categories) {
    if (typeof category?.name !== "string" || !key(category.name) ||
        [category.includedInDeck, category.includedInPrice].some(v => v !== undefined && typeof v !== "boolean")) {
      throw new Error("Invalid category definition");
    }
    if (category.includedInDeck === false) omitDeck.add(key(category.name));
    if (category.includedInPrice === false) omitPrice.add(key(category.name));
  }
  const main: T[] = [], sideboard: T[] = [], maybeboard: T[] = [], excluded: T[] = [], priceExcluded: T[] = [];
  for (const card of cards) {
    const tags = card.categories.map(key);
    if (tags.includes("sideboard")) sideboard.push(card);
    else if (tags.includes("maybeboard")) maybeboard.push(card);
    else if (tags.some(tag => omitDeck.has(tag))) excluded.push(card);
    else {
      main.push(card);
      if (tags.some(tag => omitPrice.has(tag))) priceExcluded.push(card);
    }
  }
  return { main, sideboard, maybeboard, excluded, priceExcluded };
}
