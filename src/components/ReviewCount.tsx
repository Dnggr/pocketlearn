"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { today, useProgress } from "@/lib/progress";
import { courseOfKey, dueOn, MASTERED } from "@/lib/review";
import { useCatalog } from "./CatalogProvider";

const noop = () => () => {};

// The learner's local date, in the browser only (empty while rendering on the server).
export const useToday = () => useSyncExternalStore(noop, today, () => "");

// How many questions are due for review today, in courses that still exist.
export function useReview() {
  const { review } = useProgress();
  const now = useToday();
  const slugs = new Set(useCatalog().map((c) => c.slug));
  const live = review.filter((e) => slugs.has(courseOfKey(e.key)));
  return {
    due: now ? dueOn(live, now).length : 0,
    waiting: live.filter((e) => e.box >= 1 && e.box < MASTERED).length,
    mastered: live.filter((e) => e.box === MASTERED).length,
  };
}

// Home page: a quiet button when something is due.
export function ReviewNudge() {
  const { due } = useReview();
  if (due === 0) return null;
  return (
    <Link href="/review" className="btn btn-quiet whitespace-normal">
      {due} {due === 1 ? "question" : "questions"} to review
    </Link>
  );
}

// Progress page: the queue at a glance.
export function ReviewSummary() {
  const { due, waiting, mastered } = useReview();
  return (
    <section>
      <h2 className="text-3xl">Review</h2>
      <p className="mt-2 max-w-[60ch]">
        Questions you get wrong come back after 1, 3 and 7 days. Get one right each time and it is mastered.
      </p>
      <p className="mt-3 text-xl">
        <strong className="text-3xl">{due}</strong> to review today, {waiting - due} waiting, {mastered} mastered.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Link href="/review" className={`btn ${due > 0 ? "" : "btn-quiet"}`}>
          {due > 0 ? "Review them now" : "Open the review page"}
        </Link>
        <Link href="/quiz" className="btn btn-quiet">
          Take a mixed quiz
        </Link>
      </div>
    </section>
  );
}
