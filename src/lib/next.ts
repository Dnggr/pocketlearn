import { labId, lessonId } from "@/content/ids";
import type { CatalogCourse } from "@/content/types";

export type Next = { kind: "start" | "continue" | "new"; course: CatalogCourse; lesson: CatalogCourse["lessons"][number] };

// The lesson the home page's button opens. progress.done is in the order things were finished, so its
// end says which course the learner is on: the first lesson not done there. When every course they
// started is finished, the next one: Part 2 of the one finished last, or else the first not started.
// Nothing when every lesson of every course is done.
export function nextLesson(catalog: CatalogCourse[], done: string[]): Next | undefined {
  const has = new Set(done);
  const left = (c: CatalogCourse) => c.lessons.find((l) => !has.has(lessonId(c.slug, l.slug)));
  const courseOf = new Map(catalog.flatMap((c) => [...c.lessons.map((l) => lessonId(c.slug, l.slug)), ...c.labs.map((l) => labId(l.id))].map((id) => [id, c] as const)));
  const recent = [...new Set([...done].reverse().flatMap((id) => courseOf.get(id) ?? []))];
  for (const course of recent) {
    const lesson = left(course);
    if (lesson) return { kind: "continue", course, lesson };
  }
  const order = [...catalog.filter((c) => c.slug === `${recent[0]?.slug}-2`), ...catalog];
  for (const course of order) {
    const lesson = left(course);
    if (lesson) return { kind: recent.length ? "new" : "start", course, lesson };
  }
}
