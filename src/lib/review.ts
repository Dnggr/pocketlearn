// The review queue: questions a learner got wrong come back after 1, 3 and 7 days (Leitner boxes).
// Pure functions only, shared by the browser (src/lib/progress.ts) and the server
// (src/app/api/review/[course]/route.ts), so both name a question the same way.

// Questions have no ids, so a key is made from where the question is and a hash of its text:
//   <course>~<where>~<hash>   where is "quiz", "check-<lesson>", "practice-<lesson>" or "interview".
// Course and lesson slugs are kebab-case, so "~" cannot appear inside them. An interview question
// has an id of its own, which is used in place of the hash.
export const SEP = "~";
export const reviewKey = (course: string, where: string, text: string) => `${course}${SEP}${where}${SEP}${hash(text)}`;
export const interviewKey = (course: string, id: string) => `${course}${SEP}interview${SEP}${id}`;
export const courseOfKey = (key: string) => key.split(SEP)[0];

// FNV-1a, 32 bits, in base 36: short, the same everywhere, and synchronous.
export function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

// box 1, 2, 3: waiting, due 1, 3 and 7 days after `seen`. 4: mastered. 0: the question no longer
// exists. Entries are never deleted, only moved to 4 or 0: when two devices' copies meet, the entry
// seen last wins (see mergeReview), and a deleted entry would come back from the other device.
export type ReviewEntry = { key: string; box: number; seen: number };
export const INTERVALS = [0, 1, 3, 7]; // days, by box
export const MASTERED = 4;
export const GONE = 0;
export const MAX_REVIEW = 300; // also in firestore.rules
const KEY = /^[a-z0-9-]{1,40}~[a-z0-9-]{1,70}~[a-z0-9-]{1,60}$/;

export function cleanReview(value: unknown): ReviewEntry[] {
  if (!Array.isArray(value)) return [];
  const byKey = new Map<string, ReviewEntry>();
  for (const e of value) {
    if (typeof e !== "object" || e === null) continue;
    const { key, box, seen } = e as Partial<ReviewEntry>;
    if (typeof key !== "string" || !KEY.test(key)) continue;
    if (typeof box !== "number" || !Number.isInteger(box) || box < 0 || box > MASTERED) continue;
    if (typeof seen !== "number" || !Number.isSafeInteger(seen) || seen <= 0) continue;
    const entry = { key, box, seen };
    const had = byKey.get(key);
    byKey.set(key, had ? later(had, entry) : entry);
  }
  return cap([...byKey.values()]);
}

// The entry seen last; on a tie, the lower box (the more cautious), then anything fixed.
function later(a: ReviewEntry, b: ReviewEntry) {
  if (a.seen !== b.seen) return a.seen > b.seen ? a : b;
  return a.box <= b.box ? a : b;
}

// Over the limit, gone entries go first, then mastered ones, then the oldest. Sorted by key so the
// same set is always stored in the same order, whichever device made it.
function cap(list: ReviewEntry[]) {
  const rank = (e: ReviewEntry) => (e.box === GONE ? 0 : e.box === MASTERED ? 1 : 2);
  const kept =
    list.length <= MAX_REVIEW
      ? list
      : [...list].sort((a, b) => rank(b) - rank(a) || b.seen - a.seen || (a.key < b.key ? -1 : 1)).slice(0, MAX_REVIEW);
  return [...kept].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

// Two copies of the queue: per key, keep the entry seen last. The same whichever side is which.
export function mergeReview(a: ReviewEntry[], b: ReviewEntry[]) {
  return cleanReview([...a, ...b]);
}

export const sameReview = (a: ReviewEntry[], b: ReviewEntry[]) =>
  a.length === b.length && a.every((e, i) => e.key === b[i].key && e.box === b[i].box && e.seen === b[i].seen);

// "2026-12-25" for the learner's own clock, built by hand: how a browser writes a locale's dates can change.
export const localDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// The local date an entry is due, or null when it is not waiting.
export function dueDay(e: ReviewEntry) {
  if (e.box < 1 || e.box > 3) return null;
  const d = new Date(e.seen);
  d.setDate(d.getDate() + INTERVALS[e.box]); // calendar days: a clock change must not move it
  return localDate(d);
}

// today: the learner's local date, "2026-12-14" (progress.today()).
export const dueOn = (list: ReviewEntry[], today: string) => list.filter((e) => {
  const d = dueDay(e);
  return d !== null && d <= today;
});

// A wrong answer: back to box 1, whatever box it was in.
export function missed(list: ReviewEntry[], key: string, now: number) {
  return cleanReview([...list.filter((e) => e.key !== key), { key, box: 1, seen: now }]);
}

// Answered on the review page: right moves it on a box (after box 3 it is mastered), wrong sends it back to box 1.
export function reviewed(list: ReviewEntry[], key: string, right: boolean, now: number) {
  const e = list.find((x) => x.key === key);
  if (!e) return list;
  return cleanReview([...list.filter((x) => x.key !== key), { key, box: right ? Math.min(e.box + 1, MASTERED) : 1, seen: now }]);
}

// Questions whose text changed or that were taken out: kept as "gone" so other devices drop them too.
export function retire(list: ReviewEntry[], keys: string[], now: number) {
  if (keys.length === 0) return list;
  const set = new Set(keys);
  return cleanReview(list.map((e) => (set.has(e.key) ? { ...e, box: GONE, seen: now } : e)));
}
