// Prints one course's interview questions as JSON, for checking: npx tsx scripts/export-interview.ts python
import { interviewFor } from "../src/content/interviews";
import { getCourse } from "../src/content";

const slug = process.argv[2];
const course = getCourse(slug);
if (!course) throw new Error(`no course ${slug}`);
const qs = interviewFor(slug);
const lessons = new Set(course.lessons.map((l) => l.slug));
const problems: string[] = [];
const ids = new Set<string>();
for (const q of qs) {
  if (ids.has(q.id)) problems.push(`duplicate id ${q.id}`);
  ids.add(q.id);
  if (!/^[a-z0-9-]+$/.test(q.id)) problems.push(`bad id ${q.id}`);
  if (!lessons.has(q.lesson)) problems.push(`${q.id}: no lesson ${q.lesson}`);
  if (q.listen.length < 2 || q.listen.length > 4) problems.push(`${q.id}: listen needs 2 to 4 points`);
}
const missing = [...lessons].filter((l) => !qs.some((q) => q.lesson === l));
console.log(JSON.stringify({ count: qs.length, levels: [1, 2, 3].map((n) => qs.filter((q) => q.level === n).length), lessonsWithoutQuestion: missing, problems, questions: qs }, null, 2));
