import { notFound } from "next/navigation";
import { InterviewIntro } from "@/components/InterviewIntro";
import { Interview } from "@/components/Interview";
import { courses, getCourse } from "@/content";
import { interviewFor } from "@/content/interviews";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[course]/interview">) {
  const course = getCourse((await params).course);
  if (!course) return {};
  return {
    title: `${course.title} interview questions`,
    description: `${interviewFor(course.slug).length} questions a junior developer could be asked about ${course.title}, each with a strong answer and what the interviewer listens for.`,
    alternates: { canonical: `${SITE.url}/learn/${course.slug}/interview` },
  };
}

export default async function InterviewPage({ params }: PageProps<"/learn/[course]/interview">) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  const questions = interviewFor(slug);
  if (!course || questions.length === 0) notFound();
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl sm:text-5xl">{course.title} interview questions</h1>
      <p className="mt-4 text-xl">
        Questions a junior developer could be asked about what this course teaches. Answer each one first, then compare it with a strong answer and
        mark yourself honestly.
      </p>
      <InterviewIntro slug={slug} />
      <div className="mt-10">
        <Interview slug={slug} questions={questions} lessons={course.lessons.map((l) => ({ slug: l.slug, title: l.title }))} />
      </div>
    </div>
  );
}
