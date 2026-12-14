import Link from "next/link";
import type { Question } from "@/content/types";
import { Rich, RichLines } from "./Rich";

export type Missed = { question: Question; given?: number; module?: { slug: string; title: string } };

// The checker shown after a quiz or test: every wrong answer, the right one, and why.
export function Review({ missed }: { missed: Missed[] }) {
  if (missed.length === 0)
    return (
      <p className="mt-8 flex items-center gap-2 font-bold">
        <span className="led led-on" aria-hidden />
        Nothing to correct. Every answer was right.
      </p>
    );
  return (
    <>
      <h2 className="mt-10 mb-4 text-3xl">What you got wrong</h2>
      <ol className="max-w-3xl space-y-5">
        {missed.map(({ question, given, module }) => (
          <li key={question.q} className="border-l-8 border-pair-brown bg-surface px-5 py-4">
            <div className="font-bold">
              <RichLines text={question.q} />
            </div>
            <div className="mt-2">
              <span className="font-bold text-warn">Your answer:</span> {given === undefined ? "none, you ran out of time." : <RichLines text={question.options[given]} />}
            </div>
            <div>
              <span className="font-bold text-pair-green">Correct answer:</span> <RichLines text={question.options[question.answer]} />
            </div>
            <p className="mt-2">
              <Rich text={question.why} />
            </p>
            {module && (
              <p className="mt-2 text-base">
                Go over it again in{" "}
                <Link className="font-bold underline" href={`/learn/${module.slug}`}>
                  {module.title}
                </Link>
              </p>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
