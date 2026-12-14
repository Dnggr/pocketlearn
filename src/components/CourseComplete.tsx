"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { lessonId } from "@/content/ids";
import { useProgress } from "@/lib/progress";
import { SITE } from "@/lib/site";
import { Burst } from "./Burst";
import { useCatalog } from "./CatalogProvider";

const noop = () => () => {};

export function CourseComplete({ slug, next }: { slug: string; next?: { slug: string; title: string } }) {
  const course = useCatalog().find((c) => c.slug === slug)!;
  const { done } = useProgress();
  const ready = useSyncExternalStore(noop, () => true, () => false); // progress is in the browser only
  const [shared, setShared] = useState<string | null>(null);
  const left = course.lessons.filter((l) => !done.includes(lessonId(slug, l.slug)));

  if (!ready) return <h1 className="text-4xl sm:text-5xl">{course.title}</h1>;

  if (left.length > 0)
    return (
      <div className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl">Not finished yet</h1>
        <p className="mt-4 text-xl">
          You have done {course.lessons.length - left.length} of {course.lessons.length} lessons in {course.title}. {left.length === 1 ? "One is" : `${left.length} are`}{" "}
          left:
        </p>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          {left.map((l) => (
            <li key={l.slug}>
              <Link className="underline underline-offset-4" href={`/learn/${slug}/${l.slug}`}>
                {l.title}
              </Link>
            </li>
          ))}
        </ul>
        <Link className="btn mt-6 whitespace-normal" href={`/learn/${slug}/${left[0].slug}`}>
          Go to {left[0].title}
        </Link>
      </div>
    );

  const url = `${SITE.url}/learn/${slug}`;
  const text = `I finished PocketLearn's ${course.title} course.`;
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${course.title} on PocketLearn`, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShared("Copied. Paste it wherever you like.");
    } catch {
      setShared(`Copy this: ${text} ${url}`);
    }
  };

  return (
    <div className="max-w-2xl">
      <p className="text-base text-muted">Every lesson done</p>
      <h1 className="pop relative inline-block text-4xl sm:text-5xl">
        You finished {course.title}
        <Burst />
      </h1>
      <p className="mt-4 text-xl">
        All {course.lessons.length} lessons, from predicting what code prints to writing your own. That is real work, well done.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn" onClick={share}>
          Share it
        </button>
        {next ? (
          <Link className="btn btn-quiet whitespace-normal" href={`/learn/${next.slug}`}>
            Go on to {next.title}
          </Link>
        ) : (
          <Link className="btn btn-quiet" href="/courses">
            Pick another course
          </Link>
        )}
      </div>
      <p role="status" className="mt-3 break-words">
        {shared}
      </p>
      <p className="mt-6 max-w-[60ch] text-base text-muted">
        This page is worked out from the progress saved in this browser. It is not a verified certificate, and sharing it shares a link to the
        course, not this page.
      </p>
      <h2 className="mt-10 mb-3 text-2xl">Keep it fresh</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <Link className="underline underline-offset-4" href={`/learn/${slug}/quiz`}>
            Take the {course.title} quiz
          </Link>
        </li>
        {course.interview.length > 0 && (
          <li>
            <Link className="underline underline-offset-4" href={`/learn/${slug}/interview`}>
              Practise the interview questions
            </Link>
          </li>
        )}
        {course.labs.length > 0 && (
          <li>
            <Link className="underline underline-offset-4" href="/labs">
              Solve the Pocket Labs
            </Link>
          </li>
        )}
        <li>
          <Link className="underline underline-offset-4" href="/review">
            Review the questions you missed
          </Link>
        </li>
      </ul>
    </div>
  );
}
