import Link from "next/link";
import { Badge } from "@/components/Badge";
import { LabProgress } from "@/components/LabProgress";
import { LabCard } from "@/components/LabCard";
import { courses } from "@/content";
import { isProject, labsFor } from "@/content/labs";

export const metadata = {
  title: "Pocket Labs",
  description: "Small programming tasks you solve in PocketCode on your phone. PocketCode runs the tests and tells you when you have it.",
};

export default function LabsPage() {
  return (
    <>
      <h1 className="text-4xl sm:text-6xl">Pocket Labs</h1>
      <p className="mt-4 max-w-[60ch] text-xl">
        A lesson shows you how; a lab makes you do it. Open one, tap <strong>Open in PocketCode</strong>, write the code on your phone and tap{" "}
        <strong>Check</strong>. PocketCode runs the tests and sends you back here when they all pass.
      </p>
      <LabProgress />
      <ol className="mt-6 mb-10 grid gap-3 sm:grid-cols-3">
        {[
          ["1", "Pick a lab", "Read the task and the tests it must pass."],
          ["2", "Open in PocketCode", "The app makes the file for you, with a starting point."],
          ["3", "Check, then come back", "All tests green? Back to PocketLearn saves it to your account."],
        ].map(([n, title, text]) => (
          <li key={n} className="rounded-lg border-[1.5px] border-line bg-surface p-4">
            <span className="font-mono text-3xl font-bold text-pair-orange">{n}</span>
            <p className="font-bold">{title}</p>
            <p className="text-base">{text}</p>
          </li>
        ))}
      </ol>
      {courses.map((course) => {
        const list = labsFor(course.slug);
        if (list.length === 0) return null;
        return (
          <section key={course.slug} className="mb-10">
            <h2 className="mb-4 flex items-center gap-3 text-3xl">
              <Badge course={course} />
              <Link href={`/learn/${course.slug}`} className="hover:underline">
                {course.title}
              </Link>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {list.map((lab) => (
                <LabCard key={lab.id} lab={{ id: lab.id, title: lab.title, level: lab.level, file: lab.file }} project={isProject(lab)} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
