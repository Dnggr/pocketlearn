"use client";
import { useMemo, useState } from "react";
import type { Question } from "@/content/types";
import { shuffled } from "@/lib/shuffle";
import { Rich, RichLines } from "./Rich";

// retry: a wrong pick hides the answer and offers another go (lesson checks).
// Without it the right answer is revealed and the card locks (quizzes).
export function QuestionCard({
  question,
  onAnswer,
  retry,
}: {
  question: Question;
  onAnswer?: (correct: boolean, picked: number) => void;
  retry?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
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
                onAnswer?.(i === question.answer, i);
              }}
              className={`rounded-lg border-2 bg-surface px-4 py-3 text-left transition-transform ${border} ${picked === null ? "cursor-pointer hover:translate-x-1 hover:border-ink" : ""}`}
            >
              <RichLines text={option} />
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
