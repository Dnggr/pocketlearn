"use client";
import Link from "next/link";
import { lessonId } from "@/content/ids";
import { useProgress } from "@/lib/progress";
import { useCatalog } from "./CatalogProvider";

// On a course page, once every lesson is done: a link to the "You finished" page.
export function CourseDone({ slug }: { slug: string }) {
  const course = useCatalog().find((c) => c.slug === slug);
  const { done } = useProgress();
  if (!course || !course.lessons.every((l) => done.includes(lessonId(slug, l.slug)))) return null;
  return (
    <Link className="btn btn-quiet mt-6 ml-3" href={`/learn/${slug}/complete`}>
      You finished this course
    </Link>
  );
}
