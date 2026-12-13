import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/Blocks";
import { LessonCheck } from "@/components/LessonCheck";
import { LessonList } from "@/components/LessonList";
import { Rich } from "@/components/Rich";
import { courses, getCourse, summarise } from "@/content";
import { labsFor } from "@/content/labs";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => courses.flatMap((c) => c.lessons.map((l) => ({ course: c.slug, lesson: l.slug })));

export async function generateMetadata({ params }: PageProps<"/learn/[course]/[lesson]">) {
  const { course: slug, lesson: lessonSlug } = await params;
  const course = getCourse(slug);
  const lesson = course?.lessons.find((l) => l.slug === lessonSlug);
  if (!course || !lesson) return {};
  return {
    title: `${lesson.title} (${course.title})`,
    description: summarise(lesson.body),
    alternates: { canonical: `${SITE.url}/learn/${slug}/${lessonSlug}` },
  };
}

export default async function LessonPage({ params }: PageProps<"/learn/[course]/[lesson]">) {
  const { course: slug, lesson: lessonSlug } = await params;
  const course = getCourse(slug);
  const index = course?.lessons.findIndex((l) => l.slug === lessonSlug) ?? -1;
  if (!course || index < 0) notFound();
  const lesson = course.lessons[index];
  const next = course.lessons[index + 1];
  // Halfway through and at the end of a course, suggest a lab.
  const labs = labsFor(slug);
  const lab = labs.length ? labs[Math.min(labs.length - 1, Math.floor((index / course.lessons.length) * labs.length))] : undefined;

  return (
    <div className="grid gap-10 md:grid-cols-[15rem_1fr]">
      <nav aria-label="Lessons in this course" className="text-base md:sticky md:top-24 md:self-start">
        <Link href={`/learn/${slug}`} className="mb-1 block font-mono font-bold hover:underline">
          {slug}/
        </Link>
        <LessonList slug={slug} current={lessonSlug} />
      </nav>

      <article className="max-w-3xl min-w-0">
        <p className="text-base text-muted">
          Lesson {index + 1} of {course.lessons.length}
        </p>
        <h1 className="mb-6 text-4xl sm:text-5xl">{lesson.title}</h1>
        <Blocks blocks={lesson.body} />

        {lesson.tricks && (
          <section className="mt-10 rounded-lg border-[1.5px] border-line bg-surface p-5">
            <h2 className="mb-3 text-3xl">Tips and tricks</h2>
            <ul className="space-y-2">
              {lesson.tricks.map((trick) => (
                <li key={trick} className="flex gap-3">
                  <span className="led led-on mt-2 flex-none" aria-hidden />
                  <span>
                    <Rich text={trick} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12 border-t-2 border-ink pt-6">
          <h2 className="mb-4 text-3xl">Quick check</h2>
          <LessonCheck key={lessonSlug} id={`${slug}/${lessonSlug}`} question={lesson.check} />
        </section>

        {lab && (index === course.lessons.length - 1 || index === Math.floor(course.lessons.length / 2) - 1) && (
          <Link href={`/labs/${lab.id}`} className="card mt-10 block p-5">
            <p className="text-base text-muted">Try it for real</p>
            <p className="font-display text-2xl font-bold">Pocket Lab: {lab.title}</p>
            <p className="mt-1">Solve it in PocketCode on your phone. The app checks your answer.</p>
          </Link>
        )}

        <Link className="btn mt-8 whitespace-normal" href={next ? `/learn/${slug}/${next.slug}` : `/learn/${slug}/quiz`}>
          {next ? `Next lesson: ${next.title}` : "Take the course quiz"}
        </Link>
      </article>
    </div>
  );
}
