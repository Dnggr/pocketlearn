"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Question } from "@/content/types";
import { draw, keepAsked, QUIZ_LENGTH, readAsked } from "@/lib/draw";
import { saveQuiz } from "@/lib/progress";
import { reviewKey } from "@/lib/review";
import { Burst } from "./Burst";
import { type Asked, fitting, keepRun, keptRun, QuizRun } from "./QuizRun";
import { Review } from "./Review";

const PASS = 70;
type Run = { asked: Asked[]; given: number[]; finished: boolean };

export function Quiz({
  slug,
  questions,
  interview,
}: {
  slug: string;
  questions: Question[]; // the whole bank; QUIZ_LENGTH of them are asked
  interview: boolean; // the course has interview questions to go on to
}) {
  const bank = useMemo(() => new Map(questions.map((question) => [reviewKey(slug, "quiz", question.q), question])), [slug, questions]);
  const [run, setRun] = useState<Run | null>(null);

  const start = (keys: string[], given: number[] = []) => setRun({ asked: keys.map((key) => ({ key, question: bank.get(key)! })), given, finished: false });
  const begin = () => start(draw([...bank.keys()], QUIZ_LENGTH, readAsked()));

  useEffect(() => {
    // The draw is random and the answers so far are in this browser: neither exists on the server.
    const soon = requestAnimationFrame(() => {
      const before = keptRun(slug) as { keys?: unknown; given?: unknown } | null;
      const keys = Array.isArray(before?.keys) && before.keys.length > 0 && before.keys.every((k) => bank.has(k)) ? (before.keys as string[]) : null;
      const given = keys && fitting(keys.map((key) => ({ key, question: bank.get(key)! })), before!.given);
      if (keys && given) start(keys, given);
      else begin();
    });
    return () => cancelAnimationFrame(soon);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per course
  }, [slug, bank]);

  if (!run) return <p className="text-muted">Picking your questions...</p>;

  const { asked, given, finished } = run;
  const score = asked.filter(({ question }, i) => given[i] === question.answer).length;
  const percent = Math.round((score / asked.length) * 100);

  if (finished)
    return (
      <div role="status">
        <p className="pop relative inline-block font-display text-6xl font-bold">
          {score} of {asked.length}
          {percent >= PASS && <Burst />}
        </p>
        <p className="mt-3">{percent >= PASS ? "You passed this course quiz." : `You need ${PASS}% to pass. Read the corrections below and have another go.`}</p>
        <Review missed={asked.map(({ question }, i) => ({ question, given: given[i] })).filter((m) => m.given !== m.question.answer)} />
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn btn-quiet" onClick={begin}>
            {bank.size > asked.length ? "Take it again, with other questions" : "Take the quiz again"}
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

  return (
    <QuizRun
      asked={asked}
      given={given}
      onGiven={(now) => {
        setRun({ ...run, given: now });
        keepRun(slug, { keys: asked.map((a) => a.key), given: now });
      }}
      onDone={() => {
        saveQuiz(slug, percent);
        keepAsked(asked.map((a) => a.key));
        keepRun(slug, null);
        setRun({ ...run, finished: true });
        window.scrollTo(0, 0);
      }}
    />
  );
}
