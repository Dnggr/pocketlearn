"use client";
import { useSyncExternalStore } from "react";

// done: lesson ids ("python/loops") and solved labs ("lab/py-greeting").
// quiz: best percentage per course slug.
// days: the local dates ("2026-12-13") on which something was finished, for the streak.
const KEY = "pocketlearn-progress";
export type Progress = { done: string[]; quiz: Record<string, number>; days: string[] };
const EMPTY: Progress = { done: [], quiz: {}, days: [] };
const DAY = /^\d{4}-\d{2}-\d{2}$/;

let cachedRaw: string | null = null;
let cached = EMPTY;

// Anything may be in localStorage or in an account record: keep only what has the right shape.
export function clean(value: unknown): Progress {
  if (typeof value !== "object" || value === null) return EMPTY;
  const { done, quiz, days } = value as Partial<Progress>;
  return {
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

// Two records combined: everything done in either, the best score of either.
export function merge(a: Progress, b: Progress): Progress {
  const quiz = { ...a.quiz };
  for (const [k, n] of Object.entries(b.quiz)) quiz[k] = Math.max(n, quiz[k] ?? 0);
  return { done: [...new Set([...a.done, ...b.done])], quiz, days: [...new Set([...a.days, ...b.days])].sort().slice(-400) };
}

export const same = (a: Progress, b: Progress) =>
  a.done.length === b.done.length &&
  a.done.every((d) => b.done.includes(d)) &&
  Object.keys(a.quiz).length === Object.keys(b.quiz).length &&
  Object.entries(a.quiz).every(([k, n]) => b.quiz[k] === n) &&
  a.days.length === b.days.length &&
  a.days.every((d) => b.days.includes(d));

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
export const today = (d = new Date()) => d.toLocaleDateString("en-CA");

// A learner did something: save it, add today to the streak, and announce what it earned.
function record(next: Omit<Progress, "days">) {
  const before = read();
  const after = { ...next, days: before.days.includes(today()) ? before.days : [...before.days, today()] };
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

export function replaceProgress(value: unknown) {
  write(clean(value));
}

export const readProgress = () => read();
