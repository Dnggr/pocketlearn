import type { ReviewItem } from "./reviewItems";
import { SEP } from "./review";

// "With the function from the lesson, what does ...": not to be answered away from the lesson.
const LEANS = /\b(from|in|of) (the|this) lesson\b|\babove\b/i;

// The questions of one course that a mixed quiz may ask, from what GET /api/review/<course> gives:
// practice rounds and the course quiz. Not the lesson checks (some are about the program shown above
// them) and not the interview questions (nothing there to pick from).
// done: the learner's finished lessons ("python/loops"); given, only questions on those are asked,
// and the course quiz once every lesson is finished.
export function mixedBank(course: { slug: string; lessons: { slug: string }[] }, items: Record<string, ReviewItem>, done?: string[]) {
  const has = (lesson: string) => !done || done.includes(`${course.slug}/${lesson}`);
  const whole = course.lessons.every((l) => has(l.slug));
  return Object.keys(items).filter((key) => {
    const item = items[key];
    if (item.kind !== "question" || LEANS.test(item.question.q)) return false;
    const where = key.split(SEP)[1];
    return where === "quiz" ? whole : where.startsWith("practice-") && has(where.slice("practice-".length));
  });
}
