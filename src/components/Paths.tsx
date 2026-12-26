"use client";
import Link from "next/link";
import { useProgress } from "@/lib/progress";
import { Badge } from "./Badge";
import { useCatalog } from "./CatalogProvider";

// Learning paths: an order of courses for a goal. A course the site does not have (yet) is left out.
// `extra`: worth taking too, but not in the order (Thinking like a programmer's examples are in
// Python, so it is in the order only where Python comes first).
export type Path = { id: string; goal: string; why: string; courses: string[]; extra?: string[] };

export const PATHS: Path[] = [
  {
    id: "new",
    goal: "I am new to coding",
    why: "Python reads almost like English, so you learn the ideas without fighting the language. Then learn how to solve problems and fix your own code, and go further in Python.",
    courses: ["python", "thinking", "python-2"],
  },
  {
    id: "web",
    goal: "I want to make websites",
    why: "Every web page is HTML and CSS; JavaScript makes it react. Learn the page first, then the code, then Git to keep and share your work, then the more advanced half of each.",
    courses: ["html", "javascript", "git", "html-2", "javascript-2"],
    extra: ["thinking"],
  },
  {
    id: "data",
    goal: "I want to work with data",
    why: "SQL asks questions of a database; Python cleans, counts and reports. Together they are the everyday tools of a data job.",
    courses: ["python", "sql", "thinking", "python-2", "data-python", "sql-2"],
  },
  {
    id: "server",
    goal: "I want to build the part of an app you do not see",
    why: "Behind every app is a server that answers requests, keeps data in a database and decides who may do what. Learn Python, then the database, then how apps and servers talk, and how to keep all of it safe.",
    courses: ["python", "sql", "python-2", "web-apis", "safe-code", "git"],
    extra: ["thinking", "sql-2"],
  },
  {
    id: "machine",
    goal: "I want to know how computers really work",
    why: "C shows you memory, pointers and compiling; C++ builds classes and a big standard library on top. Start with Python if you have never coded.",
    courses: ["c", "c-2", "cpp", "cpp-2"],
    extra: ["computers", "thinking"],
  },
  {
    id: "linux",
    goal: "I want to automate things on Linux",
    why: "The shell runs every server and every phone running Termux. Script the jobs you do by hand, keep every version with Git, then make the scripts safe.",
    courses: ["shell", "git", "shell-2", "python", "thinking"],
  },
  {
    id: "interview",
    goal: "I am getting ready for a job interview",
    why: "Most interviews start with a small problem to solve while you talk. Get sure of your Python first, then learn the patterns that keep coming back, and add SQL and Git, which junior jobs ask for almost everywhere. Every course has its own interview practice.",
    courses: ["python", "thinking", "python-2", "algorithms", "sql", "git"],
    extra: ["web-apis", "safe-code"],
  },
];

export function Paths() {
  const catalog = useCatalog();
  const { done } = useProgress();
  const doneIn = (slug: string) => {
    const c = catalog.find((x) => x.slug === slug);
    return c ? c.lessons.filter((l) => done.includes(`${slug}/${l.slug}`)).length : 0;
  };
  return (
    <div className="space-y-8">
      {PATHS.map((p) => {
        const steps = p.courses.map((slug) => catalog.find((c) => c.slug === slug)).filter((c) => c !== undefined);
        // The next step: the first course not finished yet.
        const next = steps.find((c) => doneIn(c.slug) < c.lessons.length);
        return (
          <section key={p.id} id={p.id} className="card scroll-mt-24 p-5">
            <h2 className="text-3xl">{p.goal}</h2>
            <p className="mt-2 max-w-[62ch]">{p.why}</p>
            <ol className="mt-4 space-y-2">
              {steps.map((c, i) => {
                const n = doneIn(c.slug);
                const finished = n === c.lessons.length;
                const isNext = c === next;
                return (
                  <li key={c.slug}>
                    <Link
                      href={`/learn/${c.slug}`}
                      className={`flex flex-wrap items-center gap-x-3 rounded-lg border-[1.5px] px-3 py-2 hover:border-ink ${isNext ? "border-pair-blue" : "border-line"}`}
                    >
                      <span className="w-5 flex-none text-right font-mono text-muted">{i + 1}</span>
                      <span className="flex w-14 flex-none">
                        <Badge course={c} />
                      </span>
                      <span className="min-w-32 flex-1 font-display text-xl">{c.title}</span>
                      <span className="ml-auto text-right font-mono text-sm whitespace-nowrap">
                        {finished ? (
                          <span className="text-pair-green">done ✓</span>
                        ) : isNext ? (
                          <span className="font-bold text-pair-blue">{n > 0 ? "carry on" : "start here"}</span>
                        ) : (
                          <span className="text-muted">
                            {n}/{c.lessons.length}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            {p.extra
              ?.map((slug) => catalog.find((c) => c.slug === slug))
              .filter((c) => c !== undefined)
              .map((c) => (
                <p key={c.slug} className="mt-3 text-base">
                  Also worth it{c.lang === "python" && !p.courses.includes("python") ? ", once you know a little Python" : ""}:{" "}
                  <Link className="font-bold underline" href={`/learn/${c.slug}`}>
                    {c.title}
                  </Link>{" "}
                  ({doneIn(c.slug)}/{c.lessons.length}).{c.slug === "thinking" && !p.courses.includes("python") && " Its examples are in Python; the planning, debugging and testing work in every language."}
                </p>
              ))}
            {!next && <p className="mt-3 font-bold text-pair-green">You finished this path. Try the interview practice in each course, or pick another path.</p>}
          </section>
        );
      })}
    </div>
  );
}
