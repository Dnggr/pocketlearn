"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { Badge } from "./Badge";
import { useCatalog } from "./CatalogProvider";

// The courses as a folder tree: open one to see its lessons.
export function CourseList({ compact = false }: { compact?: boolean }) {
  const { done } = useProgress();
  const courses = useCatalog();
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg border-[1.5px] border-line bg-surface">
      {courses.map((c) => {
        const count = c.lessons.filter((l) => done.includes(`${c.slug}/${l.slug}`)).length;
        const labs = c.labs;
        const solved = labs.filter((l) => done.includes(`lab/${l.id}`)).length;
        return (
          <li key={c.slug}>
            <details className="group" open={!compact && count > 0 && count < c.lessons.length}>
              <summary className="flex flex-wrap cursor-pointer list-none items-center gap-3 px-3 py-3 hover:bg-panel sm:px-4 [&::-webkit-details-marker]:hidden">
                <span className="w-3 font-mono text-muted transition-transform group-open:rotate-90" aria-hidden>
                  ›
                </span>
                <span className="flex w-14 flex-none">
                  <Badge course={c} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-xl">{c.title}</span>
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
                {/* A line of its own, the full width: beside the counts a phone leaves it one word wide. */}
                {/* Two lines of it until the course is opened: whole, all of them together are ten screens on a phone. */}
                {!compact && (
                  <span className="basis-full text-base text-muted sm:pl-[6.5rem]">
                    <span className="line-clamp-2 group-open:line-clamp-none">{c.summary}</span>
                  </span>
                )}
              </summary>
              <p className="pr-3 pb-1 pl-6 text-base sm:pl-16">
                <Link href={`/learn/${c.slug}`} className="inline-block py-1 font-bold underline underline-offset-4">
                  Labs, quiz and interview practice<span className="sr-only"> of {c.title}</span>
                </Link>
              </p>
              <ol className="pr-3 pb-3 pl-6 text-base sm:pl-16">
                {c.lessons.map((l, i) => {
                  const isDone = done.includes(`${c.slug}/${l.slug}`);
                  return (
                    <li key={l.slug} className="flex items-center gap-2">
                      <span className="font-mono text-muted select-none" aria-hidden>
                        {i === c.lessons.length - 1 ? "└─" : "├─"}
                      </span>
                      <Link href={`/learn/${c.slug}/${l.slug}`} className="py-1 hover:text-pair-blue hover:underline">
                        {l.title}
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
