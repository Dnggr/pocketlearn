import { notFound } from "next/navigation";
import { Quiz } from "@/components/Quiz";
import { courses, getCourse } from "@/content";
import { interviewFor } from "@/content/interviews";
import { QUIZ_LENGTH } from "@/lib/draw";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[course]/quiz">) {
  const course = getCourse((await params).course);
  if (!course) return {};
  return {
    title: `${course.title} quiz`,
    description: `Check what you remember from ${course.title}: ${Math.min(QUIZ_LENGTH, course.quiz.length)} questions, with every wrong answer explained.`,
    alternates: { canonical: `${SITE.url}/learn/${course.slug}/quiz` },
  };
}

export default async function QuizPage({ params }: PageProps<"/learn/[course]/quiz">) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();
  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 text-4xl sm:text-5xl">{course.title} quiz</h1>
      {course.quiz.length > QUIZ_LENGTH && <p className="text-muted">{QUIZ_LENGTH} questions, picked from {course.quiz.length}. Take it again and you get others.</p>}
      <div className="mt-8">
        <Quiz slug={slug} questions={course.quiz} interview={interviewFor(slug).length > 0} />
      </div>
    </div>
  );
}
