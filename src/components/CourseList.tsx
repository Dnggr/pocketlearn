"use client";
import Link from "next/link";
import { courses } from "@/content";
import { labsFor } from "@/content/labs";
import { LANGS } from "@/lib/langs";
import { useProgress } from "@/lib/progress";
import { Badge } from "./Badge";

// The courses as an editor's file tree: each course is a folder, each lesson a file in it.
export function CourseList({ compact = false }: { compact?: boolean }) {
  const { done } = useProgress();
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg border-[1.5px] border-line bg-surface">
      {courses.map((c) => {
        const count = c.lessons.filter((l) => done.includes(`${c.slug}/${l.slug}`)).length;
        const labs = labsFor(c.slug);
        const solved = labs.filter((l) => done.includes(`lab/${l.id}`)).length;
        return (
          <li key={c.slug}>
            <details className="group" open={!compact && count > 0 && count < c.lessons.length}>
              <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 hover:bg-panel sm:px-4 [&::-webkit-details-marker]:hidden">
                <span className="w-3 font-mono text-muted transition-transform group-open:rotate-90" aria-hidden>
                  ›
                </span>
                <span className="flex w-14 flex-none">
                  <Badge course={c} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl">{c.title}</span>
                  {!compact && <span className="block text-base text-muted">{c.summary}</span>}
                </span>
                <span className="text-right font-mono text-sm whitespace-nowrap text-muted">
                  <span className={count === c.lessons.length ? "text-pair-green" : ""}>
                    {count}/{c.lessons.length} lessons
                  </span>
                  {labs.length > 0 && (
                    <span className={`block ${solved === labs.length ? "text-pair-green" : ""}`}>
                      {solved}/{labs.length} labs
                    </span>
                  )}
                </span>
              </summary>
              <ol className="pb-3 pl-12 font-mono text-[0.95rem] sm:pl-16">
                {c.lessons.map((l, i) => {
                  const isDone = done.includes(`${c.slug}/${l.slug}`);
                  return (
                    <li key={l.slug} className="flex items-center gap-2">
                      <span className="text-muted select-none" aria-hidden>
                        {i === c.lessons.length - 1 ? "└─" : "├─"}
                      </span>
                      <Link href={`/learn/${c.slug}/${l.slug}`} className="py-1 hover:text-pair-blue hover:underline">
                        {l.slug}
                        <span className="text-muted">{LANGS[c.lang].ext}</span>
                      </Link>
                      {isDone && (
                        <span className="text-pair-green" title="done">
                          ✓<span className="sr-only"> done</span>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
