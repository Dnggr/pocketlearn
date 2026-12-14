"use client";
import Link from "next/link";
import { useState } from "react";
import type { Question } from "@/content/types";
import { saveQuiz } from "@/lib/progress";
import { reviewKey } from "@/lib/review";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";
import { Review } from "./Review";

const PASS = 70;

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
            setGiven([...given, picked]);
            setAnswered(true);
          }}
        />
      </div>
      <button
        className="btn mt-5"
        disabled={!answered}
        onClick={() => {
          if (last)
            saveQuiz(slug, Math.round((score / questions.length) * 100));
          setIndex(index + 1);
          setAnswered(false);
        }}
      >
        {last ? "See my score" : "Next question"}
      </button>
    </div>
  );
}
