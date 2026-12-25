"use client";
import Link from "next/link";
import { lessonId } from "@/content/ids";
import { useProgress } from "@/lib/progress";
import { useCatalog } from "./CatalogProvider";

// The course page's main button: start, carry on with the first lesson not done, or the quiz.
export function CourseStart({ slug }: { slug: string }) {
  const course = useCatalog().find((c) => c.slug === slug)!;
  const { done, quiz } = useProgress();
  const next = course.lessons.find((l) => !done.includes(lessonId(slug, l.slug)));
  const started = course.lessons.some((l) => done.includes(lessonId(slug, l.slug)));
  if (!next)
    return (
      <Link className={`btn mt-6 ${quiz[slug] >= 70 ? "btn-quiet" : ""}`} href={`/learn/${slug}/quiz`}>
        {quiz[slug] === undefined ? "Take the course quiz" : "Take the quiz again"}
      </Link>
    );
  return (
    <Link className="btn mt-6 whitespace-normal" href={`/learn/${slug}/${next.slug}`}>
      {started ? `Continue: ${next.title}` : "Start the first lesson"}
    </Link>
  );
}

// "Done" in a lesson's header, so someone coming back can see it without scrolling to the check.
export function LessonDone({ id }: { id: string }) {
  if (!useProgress().done.includes(id)) return null;
  return (
    <span className="ml-3 font-bold text-pair-green">
      <span aria-hidden>✓ </span>Done
    </span>
  );
}
