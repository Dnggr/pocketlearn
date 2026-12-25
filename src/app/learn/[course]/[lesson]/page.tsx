import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/Blocks";
import { LessonCheck } from "@/components/LessonCheck";
import { LessonList } from "@/components/LessonList";
import { LessonDone } from "@/components/LessonNav";
import { Practice } from "@/components/Practice";
import { Rich } from "@/components/Rich";
import { courses, getCourse, summarise } from "@/content";
import { getLab } from "@/content/labs";
import { STAGES } from "@/lib/primm";
import { runsInBrowser } from "@/lib/labRunner";
import { SITE } from "@/lib/site";
import { WidgetView } from "@/widgets";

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

// One PRIMM step: its number and name in the margin, the activity beside it.
function Stage({ n, children, intro, title, number }: { n: number; children: React.ReactNode; intro?: string; title?: string; number?: string }) {
  const stage = STAGES[n];
  return (
    <section id={stage.id} className="scroll-mt-24 border-t-[1.5px] border-line pt-6">
      <h2 className="flex items-baseline gap-3 text-3xl">
        <span className="font-mono text-xl text-pair-blue">{number ?? n + 1}</span>
        {title ?? stage.name}
      </h2>
      <p className="mt-1 mb-4 text-muted">{intro ?? stage.why}</p>
      {children}
    </section>
  );
}

export default async function LessonPage({ params }: PageProps<"/learn/[course]/[lesson]">) {
  const { course: slug, lesson: lessonSlug } = await params;
  const course = getCourse(slug);
  const index = course?.lessons.findIndex((l) => l.slug === lessonSlug) ?? -1;
  if (!course || index < 0) notFound();
  const lesson = course.lessons[index];
  const previous = course.lessons[index - 1];
  const next = course.lessons[index + 1];
  const lab = lesson.make.lab ? getLab(lesson.make.lab) : undefined;

  return (
    <div className="grid gap-10 md:grid-cols-[15rem_1fr]">
      <nav aria-label="Lessons in this course" className="order-last text-base md:order-none md:sticky md:top-24 md:self-start">
        <Link href={`/learn/${slug}`} className="mb-1 block font-mono font-bold hover:underline">
          {slug}/
        </Link>
        <LessonList slug={slug} current={lessonSlug} />
      </nav>

      <article className="max-w-3xl min-w-0 space-y-10">
        <header>
          <p className="text-base text-muted">
            Lesson {index + 1} of {course.lessons.length} in{" "}
            <Link href={`/learn/${slug}`} className="underline underline-offset-4 hover:text-ink">
              {course.title}
            </Link>
            <LessonDone id={`${slug}/${lessonSlug}`} />
          </p>
          <h1 className="mb-4 text-4xl sm:text-5xl">{lesson.title}</h1>
          <ol className="flex flex-wrap gap-1.5 font-mono text-sm" aria-label="The steps of this lesson">
            {STAGES.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id === "run" ? "predict" : s.id}`} className="block rounded border-[1.5px] border-line bg-surface px-2 py-1 hover:border-ink">
                  <span className="text-pair-blue">{i + 1}</span> {s.name}
                </a>
              </li>
            ))}
          </ol>
        </header>

        <section>
          <Blocks blocks={lesson.body} tryIt />
        </section>

        <Stage n={0} number="1–2" title="Predict, then run" intro="Read the program and pick what you think it prints. Then run it and compare.">
          <WidgetView w={lesson.predict} />
        </Stage>

        <Stage n={2}>
          <WidgetView w={lesson.investigate} />
          <div className="mt-6">
            <LessonCheck key={lessonSlug} id={`${slug}/${lessonSlug}`} question={lesson.check} />
          </div>
        </Stage>

        <Stage n={3}>
          <WidgetView w={lesson.modify} />
        </Stage>

        {lesson.practice && (
          <section id="practice" className="scroll-mt-24 border-t-[1.5px] border-line pt-6">
            <h2 className="flex items-baseline gap-3 text-3xl">
              <span className="font-mono text-xl text-pair-blue">+</span>
              Practice
            </h2>
            <p className="mt-1 mb-4 text-muted">A few quick questions, then find the bug. Recalling an idea is what makes it stick.</p>
            <Practice key={lessonSlug} practice={lesson.practice} course={slug} lesson={lessonSlug} />
          </section>
        )}

        <Stage n={4}>
          <p className="text-lg">
            <Rich text={lesson.make.task} />
          </p>
          {lab ? (
            <Link href={`/labs/${lab.id}`} className="card mt-4 block p-5">
              <p className="text-base text-muted">{runsInBrowser(course.lang) ? "Pocket Lab: do it in your browser or in PocketCode" : "Pocket Lab, checked in PocketCode"}</p>
              <p className="font-display text-2xl">{lab.title}</p>
              <p className="mt-1 font-mono text-sm text-muted">{lab.file}</p>
            </Link>
          ) : (
            <p className="mt-3 text-muted">
              In PocketCode, tap <strong>+</strong>, pick {course.title} and write it. Run it until it does what you meant.
            </p>
          )}
        </Stage>

        {lesson.tricks && (
          <section className="rounded-lg border-[1.5px] border-line bg-surface p-5">
            <h2 className="mb-3 text-2xl">Tips and tricks</h2>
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

        <nav aria-label="Previous and next lesson" className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link className="btn whitespace-normal" href={next ? `/learn/${slug}/${next.slug}` : `/learn/${slug}/quiz`}>
            {next ? `Next lesson: ${next.title}` : "Take the course quiz"}
          </Link>
          {previous && (
            <Link className="font-bold underline underline-offset-4" href={`/learn/${slug}/${previous.slug}`}>
              Back: {previous.title}
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
