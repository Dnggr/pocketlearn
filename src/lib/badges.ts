import { interviewId, labId, lessonId } from "@/content/ids";
import type { CatalogCourse } from "@/content/types";
import { type Progress, today } from "./progress";

// Noon, so a daylight-saving change can never move a date by one.
export const shift = (day: string, by: number) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + by);
  return today(d);
};

// The run of days in a row ending today, or yesterday if today has nothing yet (it is not lost
// until today ends). best is the longest run ever.
export function streak(days: string[]) {
  if (days.length === 0) return { current: 0, best: 0, doneToday: false }; // also keeps the server render free of dates
  const set = new Set(days);
  let day = set.has(today()) ? today() : shift(today(), -1);
  let current = 0;
  while (set.has(day)) {
    current += 1;
    day = shift(day, -1);
  }
  let best = 0;
  for (const d of set) {
    if (set.has(shift(d, -1))) continue; // not the start of a run
    let n = 0;
    for (let x = d; set.has(x); x = shift(x, 1)) n += 1;
    best = Math.max(best, n);
  }
  return { current, best, doneToday: set.has(today()) };
}

// Each badge's mark is a few characters of code, like everything else on the site.
const lessonsOf = (cat: CatalogCourse[]) => cat.flatMap((c) => c.lessons.map((l) => lessonId(c.slug, l.slug)));
const finished = (p: Progress, c: CatalogCourse) => c.lessons.every((l) => p.done.includes(lessonId(c.slug, l.slug)));
const started = (p: Progress, c: CatalogCourse) => c.lessons.some((l) => p.done.includes(lessonId(c.slug, l.slug)));

export type BadgeRule = { id: string; mark: string; name: string; how: string; earned: (p: Progress, cat: CatalogCourse[]) => boolean };

// A badge once earned is kept as "badge/<id>" in progress.done (so it syncs like the rest). The rules
// are worked out from today's courses, and a course that grows a lesson would take "Course complete"
// away again.
export const badgeId = (id: string) => `badge/${id}`;
export const hasBadge = (b: BadgeRule, p: Progress, cat: CatalogCourse[]) => p.done.includes(badgeId(b.id)) || b.earned(p, cat);

export const BADGES: BadgeRule[] = [
  { id: "first-lesson", mark: ">_", name: "Hello, world", how: "Finish your first lesson.", earned: (p, cat) => lessonsOf(cat).some((id) => p.done.includes(id)) },
  {
    id: "first-course",
    mark: "{ }",
    name: "Course complete",
    how: "Finish every lesson in one course.",
    earned: (p, cat) => cat.some((c) => finished(p, c)),
  },
  {
    id: "polyglot",
    mark: "3x",
    name: "Polyglot",
    how: "Finish a lesson in three different languages.",
    earned: (p, cat) => new Set(cat.filter((c) => started(p, c)).map((c) => c.lang)).size >= 3,
  },
  { id: "half", mark: "50%", name: "Halfway", how: "Finish half of all the lessons.", earned: (p, cat) => lessonsOf(cat).filter((id) => p.done.includes(id)).length * 2 >= lessonsOf(cat).length && cat.length > 0 },
  { id: "first-lab", mark: "✓", name: "Tests pass", how: "Solve your first Pocket Lab.", earned: (p) => p.done.some((id) => id.startsWith(labId(""))) },
  { id: "ten-labs", mark: "10", name: "Lab regular", how: "Solve ten Pocket Labs.", earned: (p) => p.done.filter((id) => id.startsWith(labId(""))).length >= 10 },
  { id: "quiz-pass", mark: "70+", name: "Quiz passed", how: "Score 70% or more on a course quiz.", earned: (p) => Object.values(p.quiz).some((n) => n >= 70) },
  { id: "quiz-ace", mark: "100", name: "Full marks", how: "Score 100% on a course quiz.", earned: (p) => Object.values(p.quiz).some((n) => n === 100) },
  {
    id: "interview-ready",
    mark: "Q&A",
    name: "Interview ready",
    how: "Mark every interview question in one course as got.",
    earned: (p, cat) => cat.some((c) => c.interview.length > 0 && c.interview.every((q) => p.done.includes(interviewId(c.slug, q)))),
  },
  { id: "streak-3", mark: "3d", name: "Three in a row", how: "Learn something three days running.", earned: (p) => streak(p.days).best >= 3 },
  { id: "streak-7", mark: "7d", name: "A full week", how: "Learn something seven days running.", earned: (p) => streak(p.days).best >= 7 },
  { id: "streak-30", mark: "30d", name: "A month of code", how: "Learn something thirty days running.", earned: (p) => streak(p.days).best >= 30 },
];
