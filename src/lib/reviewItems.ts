import type { Block, Course, InterviewQuestion, Lang, Question } from "@/content/types";
import { interviewKey, reviewKey } from "./review";

// One question as the review page needs it: the question, and where it came from to read again.
export type ReviewItem =
  | { kind: "question"; question: Question; from: string; href: string }
  | {
      kind: "interview";
      q: string;
      code?: { code: string; lang: Lang };
      listen: string[];
      answer: Block[];
      from: string;
      href: string;
    };

// Every question of a course that can be missed, by review key. Server side (the API route) and tests.
export function questionsFor(course: Course, interview: InterviewQuestion[]) {
  const items: Record<string, ReviewItem> = {};
  for (const l of course.lessons) {
    const from = `${course.title}: ${l.title}`;
    const href = `/learn/${course.slug}/${l.slug}`;
    items[reviewKey(course.slug, `check-${l.slug}`, l.check.q)] = { kind: "question", question: l.check, from, href };
    for (const q of l.practice?.quiz ?? []) items[reviewKey(course.slug, `practice-${l.slug}`, q.q)] = { kind: "question", question: q, from, href: `${href}#practice` };
  }
  for (const q of course.quiz)
    items[reviewKey(course.slug, "quiz", q.q)] = { kind: "question", question: q, from: `${course.title}: course quiz`, href: `/learn/${course.slug}/quiz` };
  for (const q of interview) {
    const lesson = course.lessons.find((l) => l.slug === q.lesson);
    items[interviewKey(course.slug, q.id)] = {
      kind: "interview",
      q: q.q,
      code: q.code,
      listen: q.listen,
      answer: q.answer,
      from: `${course.title}: interview practice`,
      href: lesson ? `/learn/${course.slug}/${lesson.slug}` : `/learn/${course.slug}/interview`,
    };
  }
  return items;
}
