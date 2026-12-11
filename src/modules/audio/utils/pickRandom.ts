/**
 * Pure random helpers. The `random` parameter defaults to `Math.random` and
 * is injectable so tests can pick deterministically.
 * Complexity: O(1) for a single pick.
 */

/** Pick one element of a non-empty readonly list. */
export function pickRandomItem<T>(list: readonly T[], random: () => number = Math.random): T {
  const item = list[Math.floor(random() * list.length)];
  if (item === undefined) throw new Error('pickRandomItem: empty list');
  return item;
}

/** Random integer in [min, max] inclusive. */
export function pickRandomInt(
  min: number,
  max: number,
  random: () => number = Math.random,
): number {
  return min + Math.floor(random() * (max - min + 1));
}
