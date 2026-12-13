"use client";
import Link from "next/link";
import { useCatalog } from "./CatalogProvider";
import { useProgress } from "@/lib/progress";

// The first lesson not yet done, in the course the reader last worked on.
export function ContinueButton() {
  const { done } = useProgress();
  const courses = useCatalog();
  const started = courses.filter((c) => c.lessons.some((l) => done.includes(`${c.slug}/${l.slug}`)));
  for (const c of started.length ? started : courses) {
    const lesson = c.lessons.find((l) => !done.includes(`${c.slug}/${l.slug}`));
    if (lesson)
      return (
        <Link href={`/learn/${c.slug}/${lesson.slug}`} className="btn text-lg whitespace-normal">
          {started.length ? `Continue: ${c.title}, ${lesson.title}` : "Start with Python"}
        </Link>
      );
  }
  return (
    <Link href="/labs" className="btn text-lg whitespace-normal">
      Every lesson done. On to the labs
    </Link>
  );
}
