"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { drawEvenly, keepAsked, readAsked } from "@/lib/draw";
import { mixedBank } from "@/lib/mixed";
import { practised, readProgress, useProgress } from "@/lib/progress";
import { courseOfKey } from "@/lib/review";
import type { ReviewItem } from "@/lib/reviewItems";
import { Badge } from "./Badge";
import { Burst } from "./Burst";
import { useCatalog } from "./CatalogProvider";
import { type Asked, fitting, keepRun, keptRun, QuizRun } from "./QuizRun";
import { Review } from "./Review";

type Item = Asked & { from: string; href: string };
type Settings = { courses: string[]; count: number; onlyDone: boolean };
type Run = { asked: Item[]; given: number[]; finished: boolean; settings: Settings };

const LENGTHS = [10, 20, 30];
const NAME = "mixed";
const isItem = (x: unknown): x is Item => {
  const i = x as Partial<Item> | null;
  return typeof i?.key === "string" && typeof i.from === "string" && typeof i.href === "string" && typeof i.question?.q === "string" && Array.isArray(i.question.options) && typeof i.question.answer === "number";
};

// Questions from several courses at once. Changing subject all the time is harder than one topic
// after the other, and that is why it is remembered better (interleaving).
export function MixedQuiz() {
  const catalog = useCatalog();
  const { done } = useProgress();
  const started = catalog.filter((c) => c.lessons.some((l) => done.includes(`${c.slug}/${l.slug}`))).map((c) => c.slug);
  const [picked, setPicked] = useState<string[] | null>(null); // null: not touched yet, so the courses started
  const [count, setCount] = useState(LENGTHS[0]);
  const [onlyDone, setOnlyDone] = useState(true);
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const courses = picked ?? started;
  // The box is only there when it can be ticked with some effect.
  const mayLimit = courses.some((slug) => started.includes(slug));

  useEffect(() => {
    const soon = requestAnimationFrame(() => {
      const before = keptRun(NAME) as Partial<Run> | null;
      if (!Array.isArray(before?.asked) || !before.asked.length || !before.asked.every(isItem) || !before.settings) return;
      const given = fitting(before.asked, before.given);
      if (given) setRun({ asked: before.asked, given, finished: false, settings: before.settings });
    });
    return () => cancelAnimationFrame(soon);
  }, []);

  async function begin(settings: Settings) {
    setBusy(true);
    setProblem("");
    const all: Record<string, ReviewItem> = {};
    let failed = 0;
    const banks = await Promise.all(
      settings.courses.map(async (slug) => {
        const course = catalog.find((c) => c.slug === slug);
        if (!course) return [];
        try {
          const res = await fetch(`/api/review/${encodeURIComponent(slug)}`, { cache: "no-cache" });
          if (!res.ok) throw new Error(String(res.status));
          const items = (await res.json()) as Record<string, ReviewItem>;
          Object.assign(all, items);
          return mixedBank(course, items, settings.onlyDone ? readProgress().done : undefined);
        } catch {
          failed += 1;
          return [];
        }
      }),
    );
    const keys = drawEvenly(banks, settings.count, readAsked());
    setBusy(false);
    if (!keys.length) {
      setProblem(
        failed
          ? "The questions could not be loaded. Check that you are online and try again."
          : "There is nothing to ask yet: finish a lesson in one of these courses, or turn off \u201cOnly lessons I have finished\u201d.",
      );
      return;
    }
    const asked = keys.flatMap((key) => {
      const item = all[key];
      return item.kind === "question" ? [{ key, question: item.question, from: item.from, href: item.href }] : [];
    });
    setRun({ asked, given: [], finished: false, settings });
    window.scrollTo(0, 0); // the button is at the end of a long list
  }

  if (run && !run.finished)
    return (
      <div>
        <QuizRun
          asked={run.asked}
          given={run.given}
          onGiven={(given) => {
            const now = { ...run, given };
            setRun(now);
            keepRun(NAME, now);
          }}
          onDone={() => {
            keepAsked(run.asked.map((a) => a.key));
            keepRun(NAME, null);
            practised();
            setRun({ ...run, finished: true });
            window.scrollTo(0, 0);
          }}
        />
        <button
          className="mt-8 cursor-pointer text-base text-muted underline underline-offset-4"
          onClick={() => {
            keepRun(NAME, null);
            setRun(null);
          }}
        >
          Stop this quiz
        </button>
      </div>
    );

  if (run) {
    const { asked, given, settings } = run;
    const right = asked.map(({ question }, i) => given[i] === question.answer);
    const score = right.filter(Boolean).length;
    const slugs = [...new Set(asked.map((a) => courseOfKey(a.key)))];
    return (
      <div role="status">
        <p className="pop relative inline-block font-display text-6xl font-bold">
          {score} of {asked.length}
          {score === asked.length && <Burst />}
        </p>
        {slugs.length > 1 && (
          <ul className="mt-5 max-w-md space-y-1">
            {slugs.map((slug) => {
              const mine = right.filter((_, i) => courseOfKey(asked[i].key) === slug);
              return (
                <li key={slug} className="flex justify-between gap-4 border-b-[1.5px] border-line py-1">
                  <Link className="hover:underline" href={`/learn/${slug}`}>
                    {catalog.find((c) => c.slug === slug)?.title ?? slug}
                  </Link>
                  <span className="font-mono whitespace-nowrap">
                    {mine.filter(Boolean).length} of {mine.length}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {score < asked.length && (
          <p className="mt-5 max-w-[60ch]">
            The ones you got wrong come back tomorrow on the{" "}
            <Link className="font-bold underline" href="/review">
              review page
            </Link>
            .
          </p>
        )}
        <Review
          missed={asked
            .map(({ question, from, href }, i) => ({ question, given: given[i], module: { slug: href.replace("/learn/", ""), title: from } }))
            .filter((m) => m.given !== m.question.answer)}
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="btn" disabled={busy} onClick={() => begin(settings)}>
            {busy ? "Picking your questions..." : "Another round"}
          </button>
          <button className="btn btn-quiet" onClick={() => setRun(null)}>
            Choose other courses
          </button>
        </div>
        {problem && <p className="mt-3 font-bold text-warn">{problem}</p>}
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (courses.length) begin({ courses, count, onlyDone: onlyDone && mayLimit });
        else setProblem("Pick at least one course.");
      }}
    >
      <fieldset>
        <legend className="text-2xl font-bold">Which courses?</legend>
        <p className="mt-1 mb-3 text-base">
          <button type="button" className="cursor-pointer py-1 underline underline-offset-4" onClick={() => setPicked(catalog.map((c) => c.slug))}>
            Pick all
          </button>
          <button type="button" className="ml-5 cursor-pointer py-1 underline underline-offset-4" onClick={() => setPicked([])}>
            Pick none
          </button>
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {catalog.map((c) => (
            <label key={c.slug} className="flex cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-line bg-surface px-3 py-2 hover:border-ink has-checked:border-pair-blue">
              <input
                type="checkbox"
                className="h-5 w-5 flex-none"
                checked={courses.includes(c.slug)}
                onChange={(e) => setPicked(e.target.checked ? [...courses, c.slug] : courses.filter((s) => s !== c.slug))}
              />
              <span className="flex w-14 flex-none" aria-hidden>
                <Badge course={c} />
              </span>
              <span className="min-w-0">{c.title}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-8">
        <legend className="text-2xl font-bold">How many questions?</legend>
        <div className="mt-2 flex gap-6">
          {LENGTHS.map((n) => (
            <label key={n} className="flex cursor-pointer items-center gap-2 py-1">
              <input type="radio" name="count" className="h-5 w-5" checked={count === n} onChange={() => setCount(n)} />
              {n}
            </label>
          ))}
        </div>
      </fieldset>
      {mayLimit && (
        <label className="mt-6 flex cursor-pointer items-center gap-3">
          <input type="checkbox" className="h-5 w-5 flex-none" checked={onlyDone} onChange={(e) => setOnlyDone(e.target.checked)} />
          Only lessons I have finished
        </label>
      )}
      {/* On a phone the list of courses is long: Start stays in reach, above the tab bar. */}
      <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] mt-6 bg-panel py-3 sm:static sm:bg-transparent">
        <p role="alert" className="mb-2 font-bold text-warn empty:hidden">
          {problem}
        </p>
        <button className="btn w-full sm:w-auto" disabled={busy}>
          {busy ? "Picking your questions..." : courses.length ? `Start with ${courses.length} ${courses.length === 1 ? "course" : "courses"}` : "Start"}
        </button>
      </div>
    </form>
  );
}
