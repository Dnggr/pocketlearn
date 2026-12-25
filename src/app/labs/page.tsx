import Link from "next/link";
import { Badge } from "@/components/Badge";
import { LabProgress } from "@/components/LabProgress";
import { LabCard } from "@/components/LabCard";
import { courses } from "@/content";
import { isProject, labsFor } from "@/content/labs";

export const metadata = {
  title: "Pocket Labs",
  description: "Small programming tasks with tests that tell you when you have it. Solve them in your browser or in PocketCode on your phone.",
};

export default function LabsPage() {
  return (
    <>
      <h1 className="text-4xl sm:text-6xl">Pocket Labs</h1>
      <p className="mt-4 max-w-[60ch] text-xl">
        A lesson shows you how; a lab makes you do it. Write the code, tap <strong>Check</strong>, and every test tells you what works and what does
        not yet.
      </p>
      <LabProgress />
      <ol className="mt-6 mb-10 grid gap-3 sm:grid-cols-3">
        {[
          ["1", "Pick a lab", "Read the task and the tests it must pass."],
          ["2", "Write it", "Python, JavaScript and SQL: right on the lab's page. Any language: in PocketCode, on your phone."],
          ["3", "Check", "All tests pass? The lab is ticked off, here and on your account."],
        ].map(([n, title, text]) => (
          <li key={n} className="rounded-lg border-[1.5px] border-line bg-surface p-4">
            <span className="font-mono text-3xl font-bold text-pair-orange">{n}</span>
            <p className="font-bold">{title}</p>
            <p className="text-base">{text}</p>
          </li>
        ))}
      </ol>
      <nav aria-label="Labs by course" className="mb-10 flex flex-wrap gap-2">
        {courses
          .filter((c) => labsFor(c.slug).length > 0)
          .map((c) => (
            <a key={c.slug} href={`#${c.slug}`} className="rounded-md border-[1.5px] border-line bg-surface px-3 py-1.5 text-base font-bold hover:border-ink">
              {c.title}
            </a>
          ))}
      </nav>
      {courses.map((course) => {
        const list = labsFor(course.slug);
        if (list.length === 0) return null;
        return (
          <section key={course.slug} id={course.slug} className="mb-10 scroll-mt-24">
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
