import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Blocks } from "@/components/Blocks";
import { Code } from "@/components/Code";
import { LabDoIt } from "@/components/LabDoIt";
import { LabResult } from "@/components/LabResult";
import { OpenInPocketCode } from "@/components/OpenInPocketCode";
import { Rich } from "@/components/Rich";
import { getCourse, summarise } from "@/content";
import { getLab, isProject, labs, labsFor } from "@/content/labs";
import type { LabTest } from "@/content/types";
import { runsInBrowser } from "@/lib/labRunner";
import { SITE } from "@/lib/site";

export const generateStaticParams = () => labs.map((l) => ({ id: l.id }));

export async function generateMetadata({ params }: PageProps<"/labs/[id]">) {
  const lab = getLab((await params).id);
  if (!lab) return {};
  return { title: `${lab.title} (Pocket Lab)`, description: summarise(lab.brief), alternates: { canonical: `${SITE.url}/labs/${lab.id}` } };
}

const levels = { 1: "Starter", 2: "Practice", 3: "Challenge" };

function TestRow({ test }: { test: LabTest }) {
  if ("contains" in test) return <li className="rounded-lg border-2 border-line bg-surface p-3 font-bold">{test.name}</li>;
  const [input, output] = "query" in test
    ? [test.query, test.rows.map((r) => r.map((c) => (c === null ? "NULL" : String(c))).join(" | ")).join("\n") || "(no rows)"]
    : [[...(test.args?.length ? [`arguments: ${test.args.join(" ")}`] : []), test.stdin?.trimEnd() || "(nothing)"].join("\n"), test.stdout];
  return (
    <li className="rounded-lg border-2 border-line bg-surface p-3">
      <p className="font-bold">{test.name}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <p className="text-sm text-muted">{"query" in test ? "PocketCode runs" : "Input"}</p>
          <pre className="mt-1 overflow-x-auto rounded bg-panel p-2 font-mono text-sm">{input}</pre>
        </div>
        <div>
          <p className="text-sm text-muted">{"query" in test ? "Rows it expects" : "Expected output"}</p>
          <pre className="mt-1 overflow-x-auto rounded bg-panel p-2 font-mono text-sm">{output}</pre>
        </div>
      </div>
    </li>
  );
}

export default async function LabPage({ params }: PageProps<"/labs/[id]">) {
  const lab = getLab((await params).id);
  if (!lab) notFound();
  const course = getCourse(lab.course);
  const siblings = labsFor(lab.course);
  const next = siblings[siblings.findIndex((l) => l.id === lab.id) + 1];
  const lesson = course?.lessons.find((l) => l.make.lab === lab.id);
  // Python, JavaScript and SQL labs also run right here (LabRunner); C, C++, Shell and HTML need PocketCode.
  const lang = course?.lang ?? "python";
  const here = runsInBrowser(lang);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <article className="min-w-0 max-w-3xl space-y-8">
        <header>
          <p className="flex items-center gap-3 text-base text-muted">
            {course && <Badge course={course} />}
            <span>
              <Link href="/labs" className="font-bold underline">
                Pocket Labs
              </Link>{" "}
              / {course?.title} / {isProject(lab) ? "Project" : levels[lab.level]}
            </span>
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl">{lab.title}</h1>
          {!lesson && course && (
            <p className="mt-3 text-base">
              A project: it brings several{" "}
              <Link className="font-bold underline underline-offset-4" href={`/learn/${course.slug}`}>
                {course.title}
              </Link>{" "}
              lessons together in one {course.lang === "html" ? "page" : "program"}.
            </p>
          )}
          {lesson && course && (
            <p className="mt-3 text-base">
              Practises the lesson{" "}
              <Link className="font-bold underline underline-offset-4" href={`/learn/${course.slug}/${lesson.slug}`}>
                {lesson.title}
              </Link>
            </p>
          )}
        </header>
        <LabResult id={lab.id} next={next && { id: next.id, title: next.title }} here={here} />
        <Blocks blocks={lab.brief} />
        {here ? (
          // The editor starts from the starter code, so it is not shown twice.
          <LabDoIt id={lab.id} file={lab.file} lang={lang} next={next && { id: next.id, title: next.title }} />
        ) : (
          <>
            {/* On a phone the button comes right after the task; on a wide screen it stays in the side column. */}
            <div className="lg:hidden">
              <OpenInPocketCode id={lab.id} file={lab.file} />
            </div>
            <section>
              <h2 className="mb-3 text-3xl">Start from this</h2>
              <Code code={lab.starter} lang={lang} caption={lab.file} />
            </section>
          </>
        )}
        <section>
          <h2 className="mb-1 text-3xl">The tests</h2>
          <p className="mb-3 text-muted">{here ? "Check runs every one, here or in PocketCode." : "PocketCode's Check button runs every one."} All must pass.</p>
          <ol className="space-y-3">
            {lab.tests.map((t) => (
              <TestRow key={t.name} test={t} />
            ))}
          </ol>
        </section>
        <section className="space-y-3">
          {lab.hints.map((hint, i) => (
            <details key={hint} className="rounded-lg border-2 border-ink bg-surface px-4 py-2">
              <summary className="cursor-pointer font-bold">Hint {i + 1}</summary>
              <p className="pop mt-2">
                <Rich text={hint} />
              </p>
            </details>
          ))}
          <details className="rounded-lg border-2 border-dashed border-ink bg-surface px-4 py-2">
            <summary className="cursor-pointer font-bold">Stuck for good? One way to solve it</summary>
            <div className="pop mt-3">
              <Code code={lab.solution} lang={lang} caption={lab.file} />
            </div>
          </details>
        </section>
        {next && (
          <Link className="btn whitespace-normal" href={`/labs/${next.id}`}>
            Next lab: {next.title}
          </Link>
        )}
      </article>
      <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
        <OpenInPocketCode id={lab.id} file={lab.file} here={here} />
      </aside>
    </div>
  );
}
