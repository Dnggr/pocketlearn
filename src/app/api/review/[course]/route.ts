import { courses, getCourse } from "@/content";
import { interviewFor } from "@/content/interviews";
import { questionsFor } from "@/lib/reviewItems";

// The questions of one course that can come back for review, by key (src/lib/review.ts):
// GET /api/review/<course>. Fetched by /review only for the courses in the learner's queue, so no
// page carries every course's questions. Built once, at deploy time.
export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function GET(_request: Request, { params }: RouteContext<"/api/review/[course]">) {
  const course = getCourse((await params).course);
  if (!course) return Response.json({ error: "No such course." }, { status: 404 });
  return Response.json(questionsFor(course, interviewFor(course.slug)));
}
