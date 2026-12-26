// Which questions a quiz asks. Every course has more than one quiz asks at a time, so taking it again
// brings others: first the ones never asked, then those asked longest ago. Pure, for the tests.

export const QUIZ_LENGTH = 20;

function mixed<T>(items: T[], random: () => number) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// bank: the keys of all questions. asked: keys asked before, the longest ago first.
export function draw(bank: string[], count: number, asked: string[], random: () => number = Math.random) {
  const before = new Set(asked);
  const fresh = mixed(bank.filter((k) => !before.has(k)), random);
  const known = new Set(bank);
  const again = asked.filter((k) => known.has(k));
  return mixed([...fresh, ...again].slice(0, count), random);
}

// As draw, but spread evenly over several banks (the courses of a mixed quiz): one from each in turn.
export function drawEvenly(banks: string[][], count: number, asked: string[], random: () => number = Math.random) {
  const piles = mixed(banks, random).map((bank) => draw(bank, count, asked, random));
  const out: string[] = [];
  for (let round = 0; out.length < count && piles.some((p) => p.length > round); round++)
    for (const pile of piles) if (pile.length > round && out.length < count) out.push(pile[round]);
  return mixed(out, random);
}

// The list to keep after a quiz has asked `drawn`: they go to the end. At most `max`, the latest.
export const askedNow = (asked: string[], drawn: string[], max = 1500) => {
  const now = new Set(drawn);
  return [...asked.filter((k) => !now.has(k)), ...drawn].slice(-max);
};

const KEY = "pocketlearn-asked";
export function readAsked(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((k) => typeof k === "string") : [];
  } catch {
    return [];
  }
}
export function keepAsked(drawn: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(askedNow(readAsked(), drawn)));
  } catch {
    // storage blocked or full: a next quiz may repeat a question sooner
  }
}
