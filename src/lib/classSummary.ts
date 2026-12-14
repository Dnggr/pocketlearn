// What a learner in a class shares with the teacher, and nothing else: per course, how many lessons
// are done, how many labs solved, and the best quiz score. Stored as one short string so the
// Firestore rules can check its whole shape with one pattern (firestore.rules, validMember):
//   "python:3,2,80;sql:1,0,-;"   (- when the quiz has not been taken)
// Pure functions, shared by the browser and the unit tests.

export type CourseCounts = { lessons: number; labs: number; quiz: number | null };
type Course = { slug: string; lessons: { slug: string }[]; labs: { id: string }[] };

export function summarize(progress: { done: string[]; quiz: Record<string, number> }, catalog: Course[]) {
  const done = new Set(progress.done);
  let out = "";
  for (const c of catalog.slice(0, 40)) {
    const lessons = c.lessons.filter((l) => done.has(`${c.slug}/${l.slug}`)).length;
    const labs = c.labs.filter((l) => done.has(`lab/${l.id}`)).length;
    const quiz = progress.quiz[c.slug];
    if (lessons === 0 && labs === 0 && quiz === undefined) continue; // only courses the learner started
    out += `${c.slug}:${Math.min(lessons, 9999)},${Math.min(labs, 9999)},${quiz === undefined ? "-" : Math.round(quiz)};`;
  }
  return out;
}

const ITEM = /^([a-z0-9-]{1,30}):(\d{1,4}),(\d{1,4}),(\d{1,3}|-)$/;

// Anything could be in a member document: keep only what has the right shape.
export function parseSummary(value: unknown): Record<string, CourseCounts> {
  const out: Record<string, CourseCounts> = {};
  if (typeof value !== "string") return out;
  for (const item of value.split(";").slice(0, 40)) {
    const m = ITEM.exec(item);
    if (!m) continue;
    const quiz = m[4] === "-" ? null : Number(m[4]);
    out[m[1]] = { lessons: Number(m[2]), labs: Number(m[3]), quiz: quiz !== null && quiz <= 100 ? quiz : null };
  }
  return out;
}

// Class codes: 8 characters from 31 that cannot be mixed up (no 0/O, 1/I/L). Same as firestore.rules.
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE = /^[2-9A-HJKMNP-Z]{8}$/;

export function newCode() {
  const out: string[] = [];
  const bytes = new Uint8Array(32);
  while (out.length < 8) {
    crypto.getRandomValues(bytes);
    // 248 is the largest multiple of 31 under 256: rejecting the rest keeps every character equally likely.
    for (const b of bytes) if (b < 248 && out.length < 8) out.push(CODE_ALPHABET[b % 31]);
  }
  return out.join("");
}

// What someone typed: upper case, spaces and dashes taken out.
export const normalizeCode = (text: string) => text.toUpperCase().replace(/[\s-]/g, "");
