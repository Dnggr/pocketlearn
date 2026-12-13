"use client";
import Link from "next/link";
import { interviewId } from "@/content/ids";
import { useCatalog } from "./CatalogProvider";
import { LANGS } from "@/lib/langs";
import { useProgress } from "@/lib/progress";

// A course's folder: its lessons as files, then the quiz and the interview questions.
export function LessonList({ slug, current }: { slug: string; current?: string }) {
  const progress = useProgress();
  const course = useCatalog().find((c) => c.slug === slug)!;
  const best = progress.quiz[slug];
  const asked = course.interview;
  const ready = asked.filter((q) => progress.done.includes(interviewId(slug, q))).length;
  const row = (href: string, label: string, ok: boolean, here: boolean, last: boolean) => (
    <li key={href} className="flex items-center gap-2">
      <span className="text-muted select-none" aria-hidden>
        {last ? "└─" : "├─"}
      </span>
      <Link
        href={href}
        aria-current={here ? "page" : undefined}
        className={`flex-1 rounded px-1.5 py-1.5 ${here ? "bg-ink text-on-ink" : "hover:text-pair-blue hover:underline"}`}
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
    <ol className="max-w-xs font-mono text-[0.95rem]">
      {course.lessons.map((l) =>
        row(`/learn/${slug}/${l.slug}`, `${l.slug}${LANGS[course.lang].ext}`, progress.done.includes(`${slug}/${l.slug}`), l.slug === current, false),
      )}
      {row(`/learn/${slug}/quiz`, best !== undefined ? `quiz (best ${best}%)` : "quiz", best >= 70, false, asked.length === 0)}
      {asked.length > 0 && row(`/learn/${slug}/interview`, `interview (${ready}/${asked.length})`, ready === asked.length, false, true)}
    </ol>
  );
}
