"use client";
import Link from "next/link";
import { useCatalog } from "./CatalogProvider";
import { nextLesson } from "@/lib/next";
import { useProgress } from "@/lib/progress";

// The home page's main button: the first lesson not yet done, in the course the reader last worked on.
export function ContinueButton() {
  const { done } = useProgress();
  const next = nextLesson(useCatalog(), done);
  if (!next)
    return (
      <Link href="/labs" className="btn text-lg whitespace-normal">
        Every lesson done. On to the labs
      </Link>
    );
  const { kind, course, lesson } = next;
  return (
    <Link href={`/learn/${course.slug}/${lesson.slug}`} className="btn text-lg whitespace-normal">
      {kind === "start" ? `Start with ${course.title}` : `${kind === "new" ? "Next course" : "Continue"}: ${course.title}, ${lesson.title}`}
    </Link>
  );
}
