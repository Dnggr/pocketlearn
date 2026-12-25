import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { CourseDone } from "@/components/CourseDone";
import { LabCard } from "@/components/LabCard";
import { LessonList } from "@/components/LessonList";
import { CourseStart } from "@/components/LessonNav";
import { Rich } from "@/components/Rich";
import { courses, getCourse } from "@/content";
import { interviewFor } from "@/content/interviews";
import { isProject, labsFor } from "@/content/labs";
import { runsInBrowser } from "@/lib/labRunner";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[course]">) {
  const course = getCourse((await params).course);
  if (!course) return {};
  return { title: `${course.title} course`, description: course.summary, alternates: { canonical: `${SITE.url}/learn/${course.slug}` } };
}

export default async function CoursePage({ params }: PageProps<"/learn/[course]">) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();
  const labs = labsFor(slug);

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-4">
        <Badge course={course} size="lg" />
        <h1 className="text-4xl sm:text-5xl">{course.title}</h1>
      </div>
      <p className="mt-4 text-xl">{course.summary}</p>

      <h2 className="mt-12 mb-4 text-3xl">Lessons</h2>
      <LessonList slug={slug} />
      <CourseStart slug={slug} />
      <CourseDone slug={slug} />

      {labs.length > 0 && (
        <>
          <h2 className="mt-12 mb-2 text-3xl">Pocket Labs</h2>
          <p className="mb-4">One for each lesson, to practise what it teaches.{runsInBrowser(course.lang) ? " Do them right here in the browser, or in PocketCode on your phone." : " You do these in PocketCode, on your phone or computer."}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {labs
              .filter((lab) => !isProject(lab))
              .map((lab) => (
                <LabCard key={lab.id} lab={{ id: lab.id, title: lab.title, level: lab.level, file: lab.file }} />
              ))}
          </div>
          {labs.some(isProject) && (
            <>
              <h3 className="mt-8 mb-2 text-2xl">Projects</h3>
              <p className="mb-4 max-w-[60ch]">
                Bigger programs that combine several lessons into one, the kind of thing you would build at work. Best after the lessons.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {labs.filter(isProject).map((lab) => (
                  <LabCard key={lab.id} lab={{ id: lab.id, title: lab.title, level: lab.level, file: lab.file }} project />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {interviewFor(slug).length > 0 && (
        <>
          <h2 className="mt-12 mb-2 text-3xl">Interview practice</h2>
          <p className="mb-4 max-w-[60ch]">
            When you have finished the lessons, answer {interviewFor(slug).length} questions a junior developer could be asked about {course.title} in
            a job interview. Each one comes with a strong answer and what the interviewer listens for.
          </p>
          <Link className="btn btn-quiet" href={`/learn/${slug}/interview`}>
            Practise for an interview
          </Link>
        </>
      )}

      <h2 className="mt-12 mb-4 text-3xl">Tips worth keeping</h2>
      <ul className="list-disc space-y-3 pl-6">
        {course.tips.map((tip) => (
          <li key={tip}>
            <Rich text={tip} />
          </li>
        ))}
      </ul>
    </div>
  );
}
