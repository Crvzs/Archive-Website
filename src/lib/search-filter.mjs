/**
 * Pure substring multi-token filter for the Observer OS Quick-Jump Command Deck.
 * @param {Array<{ id: string; group: string; label: string; meta: string; href: string; external?: boolean }>} items
 * @param {string} query
 */
export function filterSearchItems(items, query) {
  const tokens = String(query ?? "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return items;

  return items.filter((item) => {
    const haystack = `${item.label} ${item.meta} ${item.group}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}
