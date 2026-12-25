"use client";
import { useMemo, useRef, useState } from "react";
import type { Question } from "@/content/types";
import { missQuestion } from "@/lib/progress";
import { shuffled } from "@/lib/shuffle";
import { Rich, RichLines } from "./Rich";

// retry: a wrong pick hides the answer and offers another go (lesson checks).
// Without it the right answer is revealed and the card locks (quizzes).
// reviewKey: a wrong answer puts the question in the review queue (src/lib/review.ts), once per card.
export function QuestionCard({
  question,
  onAnswer,
  retry,
  reviewKey,
}: {
  question: Question;
  onAnswer?: (correct: boolean, picked: number) => void;
  retry?: boolean;
  reviewKey?: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const queued = useRef(false);
  const order = useMemo(() => shuffled(question.options), [question.options]);
  const correct = picked === question.answer;
  const reveal = picked !== null && (correct || !retry);

  return (
    <div>
      <div className="font-bold">
        <RichLines text={question.q} />
      </div>
      <div className="mt-3 grid gap-2">
        {order.map((i) => {
          const option = question.options[i];
          let border = "border-line";
          if (reveal && i === question.answer) border = "border-pair-green bg-pair-green/10 pop";
          else if (picked === i) border = "border-pair-brown shake";
          return (
            <button
              key={option}
              disabled={picked !== null}
              onClick={() => {
                setPicked(i);
                if (i !== question.answer && reviewKey && !queued.current) {
                  queued.current = true;
                  missQuestion(reviewKey);
                }
                onAnswer?.(i === question.answer, i);
              }}
              className={`flex items-start gap-3 rounded-lg border-2 bg-surface px-4 py-3 text-left transition-transform ${border} ${picked === null ? "cursor-pointer hover:translate-x-1 hover:border-ink" : ""}`}
            >
              <span className="min-w-0 flex-1">
                <RichLines text={option} />
              </span>
              {/* A mark as well as the border's colour, for people who cannot tell the colours apart. */}
              {reveal && i === question.answer ? (
                <span className="font-bold text-pair-green" aria-hidden>
                  ✓
                </span>
              ) : (
                picked === i && (
                  <span className="font-bold text-pair-brown" aria-hidden>
                    ✗
                  </span>
                )
              )}
            </button>
          );
        })}
      </div>
      <div role="status" className="mt-3">
        {picked !== null && (
          <p className="pop">
            <strong>{correct ? "Correct." : "Not quite."}</strong> {reveal && <Rich text={question.why} />}
          </p>
        )}
        {picked !== null && !reveal && (
          <button className="btn btn-quiet mt-2" onClick={() => setPicked(null)}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
