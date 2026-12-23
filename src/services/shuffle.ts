/**
 * Shuffles the same way every time for the same seed, so that a step looks the same after a
 * reload. Tries again while `isGivenAway` says that the order shows the answer.
 */
export function shuffle<T>(
  items: readonly T[],
  seed: string,
  isGivenAway: (order: readonly T[]) => boolean = () => false,
): T[] {
  let state = [...seed].reduce((hash, character) => Math.imul(hash ^ character.charCodeAt(0), 16777619), 2166136261);
  const random = () => {
    state = Math.imul(state ^ (state >>> 15), 2246822519) + 1;
    return ((state ^ (state >>> 13)) >>> 0) / 2 ** 32;
  };
  let order: T[] = [];
  // Some lists have no safe order, for example a single item, so the number of attempts is limited.
  for (let attempt = 0; attempt < 20; attempt++) {
    order = items
      .map(item => ({ item, key: random() }))
      .sort((a, b) => a.key - b.key)
      .map(({ item }) => item);
    if (!isGivenAway(order)) break;
  }
  return order;
}
