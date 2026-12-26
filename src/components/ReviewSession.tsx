"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MOVE_ON, moveOn } from "@/lib/moveOn";
import { readProgress, retireQuestions, reviewQuestion, useProgress } from "@/lib/progress";
import { courseOfKey, dueDay, dueOn, MASTERED } from "@/lib/review";
import type { ReviewItem } from "@/lib/reviewItems";
import { shift } from "@/lib/badges";
import { Blocks } from "./Blocks";
import { Burst } from "./Burst";
import { Code } from "./Code";
import { QuestionCard } from "./QuestionCard";
import { Rich } from "./Rich";
import { useToday } from "./ReviewCount";

// "tomorrow", or "on Sunday 27 December".
const dayName = (day: string, now: string) =>
  day === shift(now, 1) ? "tomorrow" : `on ${new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}`;

type Loaded = { items: Record<string, ReviewItem>; session: string[]; offline: boolean };

// Fetches the questions of the courses in the queue (GET /api/review/<course>), drops the ones that
// no longer exist, then goes through today's, one at a time.
export function ReviewSession() {
  const now = useToday();
  const { review } = useProgress();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [shown, setShown] = useState(false);
  const [right, setRight] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // Load again when questions become due outside a session in progress, for example when the
  // account's queue arrives after the page opened.
  const idle = loaded && (index >= loaded.session.length || (index === 0 && !answered));
  const fresh =
    now && idle
      ? dueOn(review, now)
          .map((e) => e.key)
          .filter((k) => !loaded.session.includes(k))
          .join()
      : "";

  useEffect(() => {
    if (!now) return;
    let live = true;
    const active = readProgress().review.filter((e) => e.box >= 1 && e.box < MASTERED);
    const courses = [...new Set(active.map((e) => courseOfKey(e.key)))];
    let offline = false;
    Promise.all(
      courses.map(async (course) => {
        try {
          const res = await fetch(`/api/review/${encodeURIComponent(course)}`, { cache: "no-cache" });
          if (res.status === 404) return { course, items: {} as Record<string, ReviewItem> };
          if (!res.ok) throw new Error(String(res.status));
          return { course, items: (await res.json()) as Record<string, ReviewItem> };
        } catch {
          offline = true;
          return null;
        }
      }),
    ).then((results) => {
      if (!live) return;
      const items: Record<string, ReviewItem> = {};
      const gone: string[] = [];
      for (const r of results) {
        if (!r) continue;
        Object.assign(items, r.items);
        for (const e of active) if (courseOfKey(e.key) === r.course && !(e.key in r.items)) gone.push(e.key);
      }
      retireQuestions(gone); // changed or taken out of the course: not asked again
      setLoaded({ items, session: dueOn(active, now).map((e) => e.key).filter((k) => k in items), offline });
      setIndex(0);
      setRight(0);
      setAnswered(false);
      setShown(false);
    });
    return () => {
      live = false;
    };
  }, [now, fresh]);

  if (!loaded) return <p className="text-muted">Finding your questions...</p>;

  const { items, session, offline } = loaded;
  const waiting = review.filter((e) => e.box >= 1 && e.box < MASTERED);
  const next = waiting.map(dueDay).filter((d): d is string => d !== null && d > now).sort()[0];
  const mastered = review.filter((e) => e.box === MASTERED).length;

  if (index >= session.length) {
    return (
      <div role="status" className="space-y-4">
        {session.length > 0 ? (
          <>
            <p className="pop relative inline-block font-display text-5xl font-bold">
              {right} of {session.length}
              {right === session.length && <Burst />}
            </p>
            <p>Right ones move on to a longer wait. Wrong ones come back tomorrow.</p>
          </>
        ) : (
          <p className="text-xl font-bold">Nothing to review today.</p>
        )}
        {offline && <p className="font-bold text-warn">Some questions could not be loaded. Check you are online and open this page again.</p>}
        <p>
          {waiting.length > 0
            ? `${waiting.length} ${waiting.length === 1 ? "question is" : "questions are"} waiting${next ? `, the next ${dayName(next, now)}` : ""}.`
            : "No questions are waiting. Get one wrong in a lesson, a practice round or a quiz and it comes back here."}{" "}
          {mastered > 0 && `${mastered} mastered.`}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link className="btn btn-quiet" href="/quiz">
            Take a mixed quiz
          </Link>
          <Link className="btn btn-quiet" href="/courses">
            Back to the courses
          </Link>
        </div>
      </div>
    );
  }

  const key = session[index];
  const item = items[key];
  const answer = (ok: boolean) => {
    reviewQuestion(key, ok);
    if (ok) setRight(right + 1);
    setAnswered(true);
  };
  const go = () => {
    setIndex(index + 1);
    setAnswered(false);
    setShown(false);
    if (index < session.length - 1) moveOn(box.current);
    else window.scrollTo(0, 0);
  };

  return (
    <div ref={box} tabIndex={-1} className={MOVE_ON}>
      <p className="text-base text-muted">
        Question {index + 1} of {session.length}, from{" "}
        <Link className="underline underline-offset-4" href={item.href}>
          {item.from}
        </Link>
      </p>
      <div className="mt-1 h-2 rounded-full bg-line" aria-hidden>
        <div className="h-2 rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(index / session.length) * 100}%` }} />
      </div>
      <div key={key} className="pop mt-4 space-y-5">
        {item.kind === "question" ? (
          <QuestionCard question={item.question} onAnswer={(ok) => answer(ok)} />
        ) : (
          <>
            <p className="text-2xl font-bold">
              <Rich text={item.q} />
            </p>
            {item.code && <Code code={item.code.code} lang={item.code.lang} />}
            {!shown ? (
              <button className="btn" onClick={() => setShown(true)}>
                Show a strong answer
              </button>
            ) : (
              <div className="space-y-5">
                <section className="card p-5">
                  <h2 className="text-xl">What the interviewer listens for</h2>
                  <ul className="mt-2 list-disc space-y-1 pl-6">
                    {item.listen.map((p) => (
                      <li key={p}>
                        <Rich text={p} />
                      </li>
                    ))}
                  </ul>
                </section>
                <Blocks blocks={item.answer} />
                {!answered && (
                  <div className="flex flex-wrap gap-3">
                    <button className="btn" onClick={() => answer(true)}>
                      Yes, I got it
                    </button>
                    <button className="btn btn-quiet" onClick={() => answer(false)}>
                      Not yet
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <button className="btn mt-5" disabled={!answered} onClick={go}>
        {index === session.length - 1 ? "Finish" : "Next question"}
      </button>
    </div>
  );
}
