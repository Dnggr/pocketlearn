"use client";
import Link from "next/link";
import { interviewId } from "@/content/ids";
import { useCatalog } from "./CatalogProvider";
import { useProgress } from "@/lib/progress";

// A course as a folder tree: its lessons, then the quiz and the interview questions.
export function LessonList({ slug, current }: { slug: string; current?: string }) {
  const progress = useProgress();
  const course = useCatalog().find((c) => c.slug === slug)!;
  const best = progress.quiz[slug];
  const asked = course.interview;
  const ready = asked.filter((q) => progress.done.includes(interviewId(slug, q))).length;
  const row = (href: string, label: string, ok: boolean, here: boolean, last: boolean) => (
    <li key={href} className="flex items-center gap-2">
      <span className="font-mono text-muted select-none" aria-hidden>
        {last ? "└─" : "├─"}
      </span>
      <Link
        href={href}
        aria-current={here ? "page" : undefined}
        className={`min-w-0 flex-1 rounded px-1.5 py-1.5 ${here ? "bg-ink text-on-ink" : "hover:text-pair-blue hover:underline"}`}
      >
        {label}
      </Link>
      {ok && (
        <span className="text-pair-green">
          ✓<span className="sr-only"> done</span>
        </span>
      )}
    </li>
  );
  return (
    <ol className="max-w-md text-base">
      {course.lessons.map((l) =>
        row(`/learn/${slug}/${l.slug}`, l.title, progress.done.includes(`${slug}/${l.slug}`), l.slug === current, false),
      )}
      {row(`/learn/${slug}/quiz`, best !== undefined ? `Quiz (best ${best}%)` : "Quiz", best >= 70, false, asked.length === 0)}
      {asked.length > 0 && row(`/learn/${slug}/interview`, `Interview practice (${ready}/${asked.length})`, ready === asked.length, false, true)}
    </ol>
  );
}
