"use client";
import { useRef, useState } from "react";
import type { Question } from "@/content/types";
import { MOVE_ON, moveOn } from "@/lib/moveOn";
import { QuestionCard } from "./QuestionCard";

export type Asked = { key: string; question: Question; from?: string }; // key: the question's review key (src/lib/review.ts). from: shown above it, in a quiz on several courses

// One question after the other, then onDone. `given` holds the option picked for each question so
// far; the parent keeps it, so a page that reloads can go on where it was.
export function QuizRun({ asked, given, onGiven, onDone }: { asked: Asked[]; given: number[]; onGiven: (given: number[]) => void; onDone: () => void }) {
  const [index, setIndex] = useState(given.length);
  const box = useRef<HTMLDivElement>(null);
  const answered = given.length > index;
  const last = index === asked.length - 1;
  const { key, question, from } = asked[index];
  return (
    <div ref={box} tabIndex={-1} className={MOVE_ON}>
      <p className="text-base text-muted">
        Question {index + 1} of {asked.length}
      </p>
      <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
        <div className="h-2 rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(index / asked.length) * 100}%` }} />
      </div>
      <div key={key} className="pop mt-4">
        {from && <p className="mb-1 text-base text-muted">{from}</p>}
        <QuestionCard key={key} question={question} reviewKey={key} onAnswer={(_, picked) => onGiven([...given, picked])} />
      </div>
      <button className="btn mt-5" disabled={!answered} onClick={() => (last ? onDone() : (setIndex(index + 1), moveOn(box.current)))}>
        {last ? "See my score" : "Next question"}
      </button>
    </div>
  );
}

// A quiz in progress, for this tab: a phone short of memory reloads the page when you switch apps,
// and question 18 must not become question 1.
export function keepRun(name: string, run: unknown) {
  try {
    if (run) sessionStorage.setItem(`pocketlearn-quiz:${name}`, JSON.stringify(run));
    else sessionStorage.removeItem(`pocketlearn-quiz:${name}`);
  } catch {
    // storage blocked: the quiz still works, it just starts over after a reload
  }
}
export function keptRun(name: string): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(`pocketlearn-quiz:${name}`) ?? "null");
  } catch {
    return null;
  }
}
// The answers so far, when they fit the questions (which may have changed since); else null. With
// every question answered but the score not seen yet, the last one is asked again.
export function fitting(asked: Asked[], given: unknown): number[] | null {
  const fits = Array.isArray(given) && given.length > 0 && given.length <= asked.length && given.every((g, i) => Number.isInteger(g) && g >= 0 && g < asked[i].question.options.length);
  return fits ? given.slice(0, asked.length - 1) : null;
}
