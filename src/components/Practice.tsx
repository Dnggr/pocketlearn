"use client";
import { useRef, useState } from "react";
import type { Lesson } from "@/content/types";
import { MOVE_ON, moveOn } from "@/lib/moveOn";
import { reviewKey } from "@/lib/review";
import { WidgetView } from "@/widgets";
import { Burst } from "./Burst";
import { QuestionCard } from "./QuestionCard";

// A short round after Modify: quick questions one after another, then a spot-the-bug.
// The score is not saved, it is only for the learner; a wrong answer goes into the review queue.
export function Practice({ practice, course, lesson }: { practice: NonNullable<Lesson["practice"]>; course: string; lesson: string }) {
  const { quiz, bug } = practice;
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [right, setRight] = useState(0);
  const [round, setRound] = useState(0); // remounts the cards on "Again"
  const box = useRef<HTMLDivElement>(null);
  const finished = index === quiz.length;

  return (
    <div className="space-y-8">
      <div ref={box} tabIndex={-1} className={`card p-4 sm:p-5 ${MOVE_ON}`}>
        <div className="mb-3 flex items-center gap-2" aria-hidden>
          {quiz.map((_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full ${i < index ? "bg-ink" : "bg-line"}`} />
          ))}
        </div>
        {finished ? (
          <div role="status">
            <p className="pop relative inline-block font-display text-3xl font-bold">
              {right} of {quiz.length}
              {right === quiz.length && <Burst />}
            </p>
            <p className="mt-2">
              {right === quiz.length ? "Every one right. On to the bug hunt." : "Read the explanations again, then have another go."}
            </p>
            <button
              className="btn btn-quiet mt-4"
              onClick={() => (setIndex(0), setRight(0), setAnswered(false), setRound(round + 1), moveOn(box.current))}
            >
              Again
            </button>
          </div>
        ) : (
          <>
            <p className="mb-2 text-base text-muted">
              Quick question {index + 1} of {quiz.length}
            </p>
            <div key={`${round}-${index}`} className="pop">
              <QuestionCard
                question={quiz[index]}
                reviewKey={reviewKey(course, `practice-${lesson}`, quiz[index].q)}
                onAnswer={(correct) => {
                  if (correct) setRight(right + 1);
                  setAnswered(true);
                }}
              />
            </div>
            <button
              className="btn mt-4"
              disabled={!answered}
              onClick={() => (setIndex(index + 1), setAnswered(false), moveOn(box.current))}
            >
              {index === quiz.length - 1 ? "See my score" : "Next question"}
            </button>
          </>
        )}
      </div>
      <div>
        <h3 className="mb-3 text-2xl">Spot the bug</h3>
        <WidgetView w={bug} />
      </div>
    </div>
  );
}
