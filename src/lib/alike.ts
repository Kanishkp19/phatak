const NOT_LETTERS = /[^\p{L}\p{M}\p{N}]/gu;

function pairs(text: string): Map<string, number> {
  const letters = text.toLowerCase().replace(NOT_LETTERS, "");
  const counts = new Map<string, number>();
  for (let i = 0; i < letters.length - 1; i += 1) {
    const pair = letters.slice(i, i + 2);
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }
  return counts;
}

const size = (counts: Map<string, number>) => [...counts.values()].reduce((sum, count) => sum + count, 0);

/**
 * Compares two sentences by the pairs of letters they share, so it works in any script and forgives small spelling differences.
 * @returns 0 for nothing in common, 1 for the same words
 */
export function alike(one: string, other: string): number {
  const [a, b] = [pairs(one), pairs(other)];
  const all = size(a) + size(b);
  if (!all) return 0;
  const shared = [...a].reduce((sum, [pair, count]) => sum + Math.min(count, b.get(pair) ?? 0), 0);
  return (2 * shared) / all;
}
