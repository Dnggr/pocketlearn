"use client";
import Link from "next/link";
import { useCatalog } from "./CatalogProvider";
import { useProgress } from "@/lib/progress";

// Not a lock: progress lives in this browser, so it only suggests finishing the lessons first.
export function InterviewIntro({ slug }: { slug: string }) {
  const done = useProgress().done;
  const course = useCatalog().find((c) => c.slug === slug)!;
  const n = course.lessons.filter((l) => done.includes(`${slug}/${l.slug}`)).length;
  if (n === course.lessons.length) return null;
  const next = course.lessons.find((l) => !done.includes(`${slug}/${l.slug}`))!;
  return (
    <p className="mt-6 border-l-8 border-pair-blue bg-surface px-5 py-4">
      You have finished {n} of {course.lessons.length} lessons. These questions are best after all of them, though you can try them now. Next lesson:{" "}
      <Link className="font-bold underline underline-offset-4" href={`/learn/${slug}/${next.slug}`}>
        {next.title}
      </Link>
    </p>
  );
}
