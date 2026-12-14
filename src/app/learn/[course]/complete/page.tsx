import { notFound } from "next/navigation";
import { CourseComplete } from "@/components/CourseComplete";
import { courses, getCourse } from "@/content";

export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[course]/complete">) {
  const course = getCourse((await params).course);
  if (!course) return {};
  return { title: `${course.title}: finished`, robots: { index: false } };
}

// "You finished <course>", worked out in the browser from the learner's own progress. Nothing in the
// address changes what it says, so it cannot be made to show a name or a course someone did not finish.
export default async function CompletePage({ params }: PageProps<"/learn/[course]/complete">) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();
  // Part 2 of a course is <slug>-2; it is only in `courses` once it has lessons.
  const part2 = getCourse(`${slug}-2`);
  return <CourseComplete slug={slug} next={part2 ? { slug: part2.slug, title: part2.title } : undefined} />;
}
