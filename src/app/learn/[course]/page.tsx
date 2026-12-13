import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { LabCard } from "@/components/LabCard";
import { LessonList } from "@/components/LessonList";
import { Rich } from "@/components/Rich";
import { courses, getCourse } from "@/content";
import { labsFor } from "@/content/labs";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => courses.map((c) => ({ course: c.slug }));

export async function generateMetadata({ params }: PageProps<"/learn/[course]">) {
  const course = getCourse((await params).course);
  if (!course) return {};
  return { title: `${course.title} fundamentals`, description: course.summary, alternates: { canonical: `${SITE.url}/learn/${course.slug}` } };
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
      <Link className="btn mt-6" href={`/learn/${slug}/${course.lessons[0].slug}`}>
        Start the first lesson
      </Link>

      {labs.length > 0 && (
        <>
          <h2 className="mt-12 mb-2 text-3xl">Pocket Labs</h2>
          <p className="mb-4">Practise what the lessons teach, in PocketCode on your phone.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {labs.map((lab) => (
              <LabCard key={lab.id} lab={lab} />
            ))}
          </div>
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
