"use client";
import { useSyncExternalStore } from "react";
import { cleanReview, localDate, mergeReview, missed, reviewed, retire, sameReview, type ReviewEntry } from "./review";

// done: lesson ids ("python/loops") and solved labs ("lab/py-greeting").
// quiz: best percentage per course slug.
// days: the local dates ("2026-12-13") on which something was finished, for the streak.
// reset: when the learner last cleared their progress (milliseconds since 1970, 0 for never). When two
//        copies meet (this browser and the account), the one cleared more recently wins outright,
//        so a reset on one device is not undone by another device adding its old ticks back.
// review: questions answered wrong, coming back for review (src/lib/review.ts). Cleared with the rest.
const KEY = "pocketlearn-progress";
export type Progress = { done: string[]; quiz: Record<string, number>; days: string[]; reset: number; review: ReviewEntry[] };
const EMPTY: Progress = { done: [], quiz: {}, days: [], reset: 0, review: [] };
const DAY = /^\d{4}-\d{2}-\d{2}$/;

let cachedRaw: string | null = null;
let cached = EMPTY;

// Anything may be in localStorage or in an account record: keep only what has the right shape.
export function clean(value: unknown): Progress {
  if (typeof value !== "object" || value === null) return EMPTY;
  const { done, quiz, days, reset, review } = value as Partial<Progress>;
  return {
    review: cleanReview(review),
    reset: typeof reset === "number" && Number.isSafeInteger(reset) && reset > 0 ? reset : 0,
    days: Array.isArray(days) ? [...new Set(days.filter((d) => typeof d === "string" && DAY.test(d)))].sort().slice(-400) : [],
    done: Array.isArray(done) ? [...new Set(done.filter((id) => typeof id === "string" && id.length < 120))].slice(0, 2000) : [],
    quiz:
      typeof quiz === "object" && quiz !== null
        ? Object.fromEntries(
            Object.entries(quiz).filter(([k, n]) => k.length < 60 && typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100),
          )
        : {},
  };
}

// Two records combined: everything done in either, the best score of either, and for each question
// to review the entry seen last. If one was cleared after the other, the other's ticks (and its
// review queue) predate that reset and are dropped.
export function merge(a: Progress, b: Progress): Progress {
  if (a.reset !== b.reset) return a.reset > b.reset ? a : b;
  const quiz = { ...a.quiz };
  for (const [k, n] of Object.entries(b.quiz)) quiz[k] = Math.max(n, quiz[k] ?? 0);
  return {
    done: [...new Set([...a.done, ...b.done])],
    quiz,
    days: [...new Set([...a.days, ...b.days])].sort().slice(-400),
    reset: a.reset,
    review: mergeReview(a.review, b.review),
  };
}

export const same = (a: Progress, b: Progress) =>
  a.reset === b.reset &&
  a.done.length === b.done.length &&
  a.done.every((d) => b.done.includes(d)) &&
  Object.keys(a.quiz).length === Object.keys(b.quiz).length &&
  Object.entries(a.quiz).every(([k, n]) => b.quiz[k] === n) &&
  a.days.length === b.days.length &&
  a.days.every((d) => b.days.includes(d)) &&
  sameReview(a.review, b.review);

function read() {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY; // storage blocked, for example in private browsing
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? clean(JSON.parse(raw)) : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("progress", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("progress", cb);
  };
}

function write(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage full or blocked. The lesson still works; only the record is lost.
  }
  window.dispatchEvent(new Event("progress"));
}

export function useProgress() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// The learner's own date, not UTC: a streak day runs from their midnight to their midnight.
export const today = (d = new Date()) => localDate(d);

// A learner did something: save it, add today to the streak, and announce what it earned.
function record(next: Omit<Progress, "days" | "reset" | "review">) {
  const before = read();
  const after = { ...next, reset: before.reset, review: before.review, days: before.days.includes(today()) ? before.days : [...before.days, today()] };
  write(after);
  window.dispatchEvent(new CustomEvent("earned", { detail: { before, after } }));
}

export function markDone(id: string) {
  const p = read();
  if (!p.done.includes(id)) record({ ...p, done: [...p.done, id] });
}

export function saveQuiz(slug: string, percent: number) {
  const p = read();
  record({ ...p, quiz: { ...p.quiz, [slug]: Math.max(percent, p.quiz[slug] ?? 0) } });
}

// A mixed quiz finished: nothing to tick or score, but a day on which something was learned.
export function practised() {
  record({ ...read() });
}

// Badges just earned, written down (src/lib/badges.ts). Not a streak day, and not announced.
export function keepBadges(ids: string[]) {
  const p = read();
  const fresh = ids.filter((id) => !p.done.includes(id));
  if (fresh.length) write({ ...p, done: [...p.done, ...fresh] });
}

// A question answered wrong goes into the review queue (box 1). Not a streak day, nothing earned.
export function missQuestion(key: string) {
  const p = read();
  write({ ...p, review: missed(p.review, key, Date.now()) });
}

// Answered on the review page.
export function reviewQuestion(key: string, right: boolean) {
  const p = read();
  write({ ...p, review: reviewed(p.review, key, right, Date.now()) });
}

// Questions that no longer exist, dropped from the queue.
export function retireQuestions(keys: string[]) {
  const p = read();
  const review = retire(p.review, keys, Date.now());
  if (review !== p.review) write({ ...p, review });
}

export function replaceProgress(value: unknown) {
  write(clean(value));
}

// The learner's "Clear my progress": empty, stamped now, so the account and every other device
// signed in to it drop their copies too.
export function resetProgress() {
  write({ ...EMPTY, reset: Date.now() });
}

export const readProgress = () => read();
