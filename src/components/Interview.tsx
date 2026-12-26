"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { interviewId } from "@/content/ids";
import type { InterviewQuestion } from "@/content/types";
import { MOVE_ON, moveOn } from "@/lib/moveOn";
import { markDone, missQuestion, useProgress } from "@/lib/progress";
import { interviewKey } from "@/lib/review";
import { Blocks } from "./Blocks";
import { Burst } from "./Burst";
import { Code } from "./Code";
import { Rich } from "./Rich";

export const LEVELS = { 1: "Warm-up", 2: "Core", 3: "Stretch" } as const;

// Where someone is in a round, kept for this tab: a phone reloads a page it put away, and a round is
// long. By question id, so a changed set of questions only loses what no longer exists.
type Round = { order: string[]; pos: number; marks: Record<string, boolean>; draft: string; shown: boolean };
const KEY = (slug: string) => `pocketlearn-interview:${slug}`;
function keep(slug: string, round: Round | null) {
  try {
    if (round) sessionStorage.setItem(KEY(slug), JSON.stringify(round));
    else sessionStorage.removeItem(KEY(slug));
  } catch {
    // storage blocked: the round just starts over after a reload
  }
}
function kept(slug: string, questions: InterviewQuestion[]): Round | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(KEY(slug)) ?? "null") as Round | null;
    const fits = r && Array.isArray(r.order) && r.order.every((id) => questions.some((q) => q.id === id)) && Number.isInteger(r.pos) && r.pos >= 0 && r.pos < r.order.length;
    return fits && typeof r.marks === "object" && r.marks ? { ...r, draft: String(r.draft ?? ""), shown: r.shown === true } : null;
  } catch {
    return null;
  }
}

// One question at a time: answer it, compare with a strong answer, then mark yourself honestly.
// "Got it" is saved to progress; "Revise" puts the question in the review queue (/review).
export function Interview({
  slug,
  questions,
  lessons,
}: {
  slug: string;
  questions: InterviewQuestion[];
  lessons: { slug: string; title: string }[];
}) {
  const done = useProgress().done;
  const [order, setOrder] = useState(() => questions.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [shown, setShown] = useState(false);
  const [draft, setDraft] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Record<string, boolean>>({});

  // After the first draw: the server's page always starts at question 1.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const soon = requestAnimationFrame(() => {
      const r = kept(slug, questions);
      if (r) {
        setOrder(r.order.map((id) => questions.findIndex((q) => q.id === id)));
        setPos(r.pos);
        setMarks(r.marks);
        setDraft((typed) => typed || r.draft);
        setShown(r.shown);
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(soon);
  }, [slug, questions]);
  useEffect(() => {
    if (!ready) return;
    const begun = pos > 0 || draft || shown || order.length < questions.length;
    keep(slug, begun && pos < order.length ? { order: order.map((i) => questions[i].id), pos, marks, draft, shown } : null);
  }, [ready, slug, questions, order, pos, marks, draft, shown]);

  const lessonTitle = (s: string) => lessons.find((l) => l.slug === s)?.title ?? s;
  const restart = (next: number[]) => {
    setOrder(next);
    setPos(0);
    setShown(false);
    setDraft("");
    setMarks({});
    window.scrollTo(0, 0);
  };

  if (pos === order.length) {
    const asked = order.map((i) => questions[i]);
    const revise = asked.filter((q) => !marks[q.id]);
    const got = asked.length - revise.length;
    const total = questions.filter((q) => done.includes(interviewId(slug, q.id))).length;
    return (
      <div role="status">
        <p className="pop relative inline-block font-display text-6xl font-bold">
          {got} of {asked.length}
          {revise.length === 0 && <Burst />}
        </p>
        <p className="mt-3">
          {revise.length === 0 ? "You could answer every one of these in an interview." : `You got ${got} this round.`} Across the whole set you have{" "}
          {total} of {questions.length} ready.
        </p>
        {revise.length > 0 && (
          <>
            <h2 className="mt-10 mb-4 text-3xl">Worth revising</h2>
            <ul className="max-w-2xl space-y-3">
              {revise.map((q) => (
                <li key={q.id} className="card p-4">
                  <p className="font-bold">
                    <Rich text={q.q} />
                  </p>
                  <p className="mt-1 text-base">
                    Read again:{" "}
                    <Link className="underline underline-offset-4" href={`/learn/${slug}/${q.lesson}`}>
                      {lessonTitle(q.lesson)}
                    </Link>
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {revise.length > 0 && (
            <button className="btn" onClick={() => restart(revise.map((q) => questions.indexOf(q)))}>
              Practise the {revise.length} to revise
            </button>
          )}
          <button className="btn btn-quiet" onClick={() => restart(questions.map((_, i) => i))}>
            Start the whole set again
          </button>
          <Link className="btn btn-quiet" href={`/learn/${slug}`}>
            Back to the course
          </Link>
        </div>
      </div>
    );
  }

  const q = questions[order[pos]];
  const mark = (ok: boolean) => {
    if (ok) markDone(interviewId(slug, q.id));
    else missQuestion(interviewKey(slug, q.id)); // comes back on the review page
    setMarks({ ...marks, [q.id]: ok });
    setPos(pos + 1);
    setShown(false);
    setDraft("");
    if (pos < order.length - 1) moveOn(box.current);
    else window.scrollTo(0, 0);
  };

  return (
    <div ref={box} tabIndex={-1} className={MOVE_ON}>
      <p className="text-base text-muted">
        Question {pos + 1} of {order.length}, {LEVELS[q.level].toLowerCase()}
        {done.includes(interviewId(slug, q.id)) && <span className="text-pair-green"> (you got this one before)</span>}
      </p>
      <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
        <div className="h-2 rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(pos / order.length) * 100}%` }} />
      </div>

      <div key={q.id} className="pop mt-5 space-y-5">
        <p className="text-2xl font-bold">
          <Rich text={q.q} />
        </p>
        {q.code && <Code code={q.code.code} lang={q.code.lang} />}

        <label className="block">
          <span className="text-base text-muted">Your answer. Type it, or say it out loud as you would to an interviewer.</span>
          <textarea
            className="mt-1 block min-h-28 w-full rounded-lg border-2 border-ink bg-surface p-3"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={shown}
          />
        </label>

        {!shown ? (
          <button className="btn" onClick={() => setShown(true)}>
            Show a strong answer
          </button>
        ) : (
          <div className="pop space-y-5">
            <section className="card p-5">
              <h2 className="text-xl">What the interviewer listens for</h2>
              <ul className="mt-2 list-disc space-y-1 pl-6">
                {q.listen.map((p) => (
                  <li key={p}>
                    <Rich text={p} />
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="mb-3 text-xl">A strong answer</h2>
              <Blocks blocks={q.answer} />
            </section>
            {q.trap && (
              <aside className="border-l-8 border-pair-orange bg-surface px-5 py-4">
                <p className="font-bold">The weak answer</p>
                <p>
                  <Rich text={q.trap} />
                </p>
              </aside>
            )}
            {q.followUp && (
              <details className="rounded-lg border-2 border-ink bg-surface px-4 py-2">
                <summary className="cursor-pointer font-bold">
                  They might ask next: <Rich text={q.followUp.q} />
                </summary>
                <p className="mt-2 mb-1">
                  <Rich text={q.followUp.answer} />
                </p>
              </details>
            )}
            <div>
              <p className="font-bold">Did your answer cover what they listen for?</p>
              <div className="mt-2 flex flex-wrap gap-3">
                <button className="btn" onClick={() => mark(true)}>
                  Yes, I got it
                </button>
                <button className="btn btn-quiet" onClick={() => mark(false)}>
                  Not yet, I will revise it
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
