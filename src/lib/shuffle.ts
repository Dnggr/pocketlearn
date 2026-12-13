// A shuffle seeded by the items themselves: the same order on the server and in the browser, so the
// page never jumps after loading. Returns indexes into items, never in their original order.
export function shuffled(items: string[]) {
  let seed = [...items.join("\n")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
  const idx = items.map((_, i) => i);
  for (let round = 0; round < 5; round++) {
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    if (idx.some((v, i) => v !== i)) break;
  }
  return idx;
}
