"use client";
import { useSyncExternalStore } from "react";

// done: lesson ids ("python/loops") and solved labs ("lab/py-greeting").
// quiz: best percentage per course slug.
const KEY = "pocketlearn-progress";
export type Progress = { done: string[]; quiz: Record<string, number> };
const EMPTY: Progress = { done: [], quiz: {} };

let cachedRaw: string | null = null;
let cached = EMPTY;

// Anything may be in localStorage or in an account record: keep only what has the right shape.
export function clean(value: unknown): Progress {
  if (typeof value !== "object" || value === null) return EMPTY;
  const { done, quiz } = value as Partial<Progress>;
  return {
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
  return { done: [...new Set([...a.done, ...b.done])], quiz };
}

export const same = (a: Progress, b: Progress) =>
  a.done.length === b.done.length &&
  a.done.every((d) => b.done.includes(d)) &&
  Object.keys(a.quiz).length === Object.keys(b.quiz).length &&
  Object.entries(a.quiz).every(([k, n]) => b.quiz[k] === n);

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

export function markDone(id: string) {
  const p = read();
  if (!p.done.includes(id)) write({ ...p, done: [...p.done, id] });
}

export function saveQuiz(slug: string, percent: number) {
  const p = read();
  write({ ...p, quiz: { ...p.quiz, [slug]: Math.max(percent, p.quiz[slug] ?? 0) } });
}

export function replaceProgress(value: unknown) {
  write(clean(value));
}

export const readProgress = () => read();
