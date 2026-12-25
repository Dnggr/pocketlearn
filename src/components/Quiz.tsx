"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Question } from "@/content/types";
import { saveQuiz } from "@/lib/progress";
import { reviewKey } from "@/lib/review";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";
import { Review } from "./Review";

const PASS = 70;

// Answers so far, for this tab: a phone short of memory reloads the page when you switch apps, and
// question 18 must not become question 1. Dropped when the quiz itself has changed since.
const KEY = (slug: string) => `pocketlearn-quiz:${slug}`;
const stamp = (questions: Question[]) => questions.map((q) => reviewKey("", "", q.q)).join();
function keep(slug: string, questions: Question[], given: number[]) {
  try {
    if (given.length) sessionStorage.setItem(KEY(slug), JSON.stringify({ of: stamp(questions), given }));
    else sessionStorage.removeItem(KEY(slug));
  } catch {
    // storage blocked: the quiz still works, it just starts over after a reload
  }
}
function kept(slug: string, questions: Question[]): number[] {
  try {
    const { of, given } = JSON.parse(sessionStorage.getItem(KEY(slug)) ?? "null") ?? {};
    const fits = of === stamp(questions) && Array.isArray(given) && given.length < questions.length && given.every((g, i) => Number.isInteger(g) && g >= 0 && g < questions[i].options.length);
    return fits ? given : [];
  } catch {
    return [];
  }
}

export function Quiz({
  slug,
  questions,
  interview,
}: {
  slug: string;
  questions: Question[];
  interview: boolean; // the course has interview questions to go on to
}) {
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState<number[]>([]);
  const score = questions.filter((q, i) => given[i] === q.answer).length;
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    // After the first paint, so the page matches what the server sent.
    const soon = requestAnimationFrame(() => {
      const before = kept(slug, questions);
      if (!before.length) return;
      setGiven(before);
      setIndex(before.length);
    });
    return () => cancelAnimationFrame(soon);
  }, [slug, questions]);

  if (index === questions.length) {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div role="status">
        <p className="pop relative inline-block font-display text-6xl font-bold">
          {score} of {questions.length}
          {percent >= PASS && <Burst />}
        </p>
        <p className="mt-3">
          {percent >= PASS
            ? "You passed this course quiz."
            : `You need ${PASS}% to pass. Read the corrections below and have another go.`}
        </p>
        <Review
          missed={questions
            .map((question, i) => ({ question, given: given[i] }))
            .filter((m) => m.given !== m.question.answer)}
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="btn btn-quiet"
            onClick={() => {
              setIndex(0);
              setGiven([]);
            }}
          >
            Take the quiz again
          </button>
          {percent >= PASS && interview ? (
            <Link className="btn" href={`/learn/${slug}/interview`}>
              Try the interview questions
            </Link>
          ) : (
            <Link className="btn" href={`/learn/${slug}`}>
              Back to the course
            </Link>
          )}
        </div>
      </div>
    );
  }

  const last = index === questions.length - 1;
  return (
    <div>
      <p className="text-base text-muted">
        Question {index + 1} of {questions.length}
      </p>
      <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
        <div
          className="h-2 rounded-full bg-ink transition-[width] duration-500"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>
      <div key={index} className="pop mt-4">
        <QuestionCard
          key={index}
          question={questions[index]}
          reviewKey={reviewKey(slug, "quiz", questions[index].q)}
          onAnswer={(_, picked) => {
            const now = [...given, picked];
            setGiven(now);
            keep(slug, questions, now.length < questions.length ? now : given);
            setAnswered(true);
          }}
        />
      </div>
      <button
        className="btn mt-5"
        disabled={!answered}
        onClick={() => {
          if (last) {
            saveQuiz(slug, Math.round((score / questions.length) * 100));
            keep(slug, questions, []);
          }
          setIndex(index + 1);
          setAnswered(false);
        }}
      >
        {last ? "See my score" : "Next question"}
      </button>
    </div>
  );
}
