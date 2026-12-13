import { courses, lessonIds } from "@/content";
import { interviewFor, interviewId } from "@/content/interviews";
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
export const BADGES: { id: string; mark: string; name: string; how: string; earned: (p: Progress) => boolean }[] = [
  { id: "first-lesson", mark: ">_", name: "Hello, world", how: "Finish your first lesson.", earned: (p) => p.done.some((id) => lessonIds.includes(id)) },
  {
    id: "first-course",
    mark: "{ }",
    name: "Course complete",
    how: "Finish every lesson in one course.",
    earned: (p) => courses.some((c) => c.lessons.every((l) => p.done.includes(`${c.slug}/${l.slug}`))),
  },
  {
    id: "polyglot",
    mark: "3x",
    name: "Polyglot",
    how: "Finish a lesson in three different languages.",
    earned: (p) => courses.filter((c) => c.lessons.some((l) => p.done.includes(`${c.slug}/${l.slug}`))).length >= 3,
  },
  { id: "half", mark: "50%", name: "Halfway", how: "Finish half of all the lessons.", earned: (p) => p.done.filter((id) => lessonIds.includes(id)).length * 2 >= lessonIds.length },
  { id: "first-lab", mark: "✓", name: "Tests pass", how: "Solve your first Pocket Lab.", earned: (p) => p.done.some((id) => id.startsWith("lab/")) },
  { id: "ten-labs", mark: "10", name: "Lab regular", how: "Solve ten Pocket Labs.", earned: (p) => p.done.filter((id) => id.startsWith("lab/")).length >= 10 },
  { id: "quiz-pass", mark: "70+", name: "Quiz passed", how: "Score 70% or more on a course quiz.", earned: (p) => Object.values(p.quiz).some((n) => n >= 70) },
  { id: "quiz-ace", mark: "100", name: "Full marks", how: "Score 100% on a course quiz.", earned: (p) => Object.values(p.quiz).some((n) => n === 100) },
  {
    id: "interview-ready",
    mark: "Q&A",
    name: "Interview ready",
    how: "Mark every interview question in one course as got.",
    earned: (p) => courses.some((c) => interviewFor(c.slug).length > 0 && interviewFor(c.slug).every((q) => p.done.includes(interviewId(c.slug, q.id)))),
  },
  { id: "streak-3", mark: "3d", name: "Three in a row", how: "Learn something three days running.", earned: (p) => streak(p.days).best >= 3 },
  { id: "streak-7", mark: "7d", name: "A full week", how: "Learn something seven days running.", earned: (p) => streak(p.days).best >= 7 },
  { id: "streak-30", mark: "30d", name: "A month of code", how: "Learn something thirty days running.", earned: (p) => streak(p.days).best >= 30 },
];
