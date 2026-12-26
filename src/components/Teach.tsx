"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClass, deleteClass, explain, MAX_CLASSES, removeMember, useClassMembers, useMyClasses, type Member } from "@/lib/classes";
import { useCatalog } from "./CatalogProvider";
import { SignedIn } from "./SignedIn";

const joinLink = (code: string) => `${typeof window === "undefined" ? "" : window.location.origin}/join?code=${code}`;

function Copy({ text, label }: { text: string; label: string }) {
  const [said, setSaid] = useState("");
  return (
    <button
      className="btn btn-quiet"
      onClick={() =>
        // Some browsers inside other apps have no clipboard, or refuse it.
        Promise.resolve()
          .then(() => navigator.clipboard.writeText(text))
          .then(
            () => setSaid("Copied"),
            () => setSaid("Copying is blocked: hold it to copy"),
          )
      }
    >
      <span aria-live="polite">{said || label}</span>
    </button>
  );
}

// /teach: make a class, and the classes you have.
export function TeachClasses() {
  return (
    <SignedIn why="Sign in with Google to make a class. Your learners sign in too, so their progress is the same on every device.">
      <Classes />
    </SignedIn>
  );
}

function Classes() {
  const { classes, error } = useMyClasses();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const router = useRouter();

  const make = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setProblem(null);
    try {
      const code = await createClass(name);
      router.push(`/teach/class?code=${code}`);
    } catch (err) {
      setProblem(explain(err));
      setBusy(false);
    }
  };

  return (
    <div className="space-y-10">
      <form onSubmit={make} className="card max-w-xl space-y-3 p-5">
        <h2 className="text-2xl">Make a class</h2>
        <label className="block">
          <span className="text-base text-muted">Class name, as your learners will see it</span>
          <input
            className="mt-1 block w-full rounded-lg border-2 border-ink bg-surface p-3"
            value={name}
            maxLength={60}
            required
            onChange={(e) => setName(e.target.value)}
            placeholder="Year 9 Python, Tuesday club..."
          />
        </label>
        <button className="btn" disabled={busy || !name.trim()}>
          {busy ? "Making it..." : "Make the class"}
        </button>
        {problem && <p className="font-bold text-warn">{problem}</p>}
      </form>

      <section>
        <h2 className="mb-3 text-3xl">Your classes</h2>
        {error && <p className="font-bold text-warn">{error}</p>}
        {classes === null ? (
          <p className="text-muted">Loading...</p>
        ) : classes.length === 0 ? (
          <p className="text-muted">None yet.</p>
        ) : (
          <ul className="space-y-3">
            {classes.map((c) => (
              <li key={c.code}>
                <Link href={`/teach/class?code=${c.code}`} className="card flex flex-wrap items-center gap-3 p-4">
                  <span className="font-display text-2xl">{c.name}</span>
                  <span className="ml-auto font-mono">{c.code}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-base text-muted">Up to {MAX_CLASSES} classes.</p>
      </section>
    </div>
  );
}

// /teach/class?code=...: who is in the class and how far they are.
export function TeachClass() {
  const code = useSearchParams().get("code") ?? "";
  return (
    <SignedIn why="Sign in with the Google account you made this class with." heading={<h1 className="mb-6 text-4xl sm:text-5xl">Your class</h1>}>
      <ClassView code={code} />
    </SignedIn>
  );
}

type Sort = { by: string; up: boolean }; // by: "name", or a course slug

function ClassView({ code }: { code: string }) {
  const { info, members, error } = useClassMembers(code);
  const catalog = useCatalog();
  const router = useRouter();
  const [sort, setSort] = useState<Sort>({ by: "name", up: true });
  const [removing, setRemoving] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (error)
    return (
      <>
        <h1 className="mb-4 text-4xl sm:text-5xl">{info?.name || "Class"}</h1>
        <p role="alert" className="font-bold text-warn">
          {error}
        </p>
        <Link className="btn btn-quiet mt-6" href="/teach">
          Your classes
        </Link>
      </>
    );
  if (info === null)
    return (
      <>
        <h1 className="mb-4 text-4xl sm:text-5xl">No such class</h1>
        <p>There is no class with the code {code || "in this address"}. It may have been deleted.</p>
        <Link className="btn btn-quiet mt-6" href="/teach">
          Your classes
        </Link>
      </>
    );
  if (!info || !members) return <h1 className="text-4xl sm:text-5xl">Loading your class...</h1>;

  // The courses anyone in the class has started, in the site's order.
  const used = catalog.filter((c) => members.some((m) => m.courses[c.slug]));
  const total = (m: Member) => Object.values(m.courses).reduce((n, c) => n + c.lessons, 0);
  const value = (m: Member, by: string) => (by === "name" ? m.name.toLowerCase() : by === "total" ? total(m) : (m.courses[by]?.lessons ?? -1));
  const sorted = [...members].sort((a, b) => {
    const x = value(a, sort.by);
    const y = value(b, sort.by);
    const order = x < y ? -1 : x > y ? 1 : a.name.localeCompare(b.name);
    return sort.up ? order : -order;
  });
  const header = (by: string, label: string) => (
    <th scope="col" className="py-2 pr-3 text-left font-normal" aria-sort={sort.by === by ? (sort.up ? "ascending" : "descending") : undefined}>
      <button className="cursor-pointer font-bold underline-offset-4 hover:underline" onClick={() => setSort({ by, up: sort.by === by ? !sort.up : by === "name" })}>
        {label}
        {sort.by === by && <span aria-hidden>{sort.up ? " ↑" : " ↓"}</span>}
      </button>
    </th>
  );
  const act = async (what: () => Promise<void>) => {
    setProblem(null);
    try {
      await what();
      return true;
    } catch (e) {
      setProblem(explain(e));
      return false;
    }
  };

  return (
    <div>
      <h1 className="text-4xl sm:text-5xl">{info.name}</h1>
      <div className="card mt-5 max-w-xl space-y-3 p-5">
        <p>
          Class code <strong className="font-mono text-2xl tracking-widest" data-testid="class-code">{code}</strong>
        </p>
        <p className="text-base break-all">
          Join link: <span className="font-mono">{joinLink(code)}</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <Copy text={joinLink(code)} label="Copy the join link" />
          <Copy text={code} label="Copy the code" />
        </div>
      </div>

      <h2 className="mt-10 mb-3 text-3xl">
        Learners <span className="text-muted">({members.length})</span>
      </h2>
      {problem && (
        <p role="alert" className="mb-3 font-bold text-warn">
          {problem}
        </p>
      )}
      {members.length === 0 ? (
        <p className="text-muted">Nobody has joined yet. Give your learners the code or the link.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-base">
            <caption className="sr-only">Each learner&apos;s lessons done, labs solved and best quiz score, per course</caption>
            <thead>
              <tr className="border-b-[1.5px] border-line text-sm">
                {header("name", "Name")}
                {header("total", "Lessons")}
                {used.map((c) => header(c.slug, c.title))}
                <th scope="col" className="py-2 text-left font-normal">
                  <span className="sr-only">Remove</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sorted.map((m) => (
                <tr key={m.uid}>
                  <th scope="row" className="py-2 pr-3 text-left font-bold">
                    {m.name}
                  </th>
                  <td className="py-2 pr-3 font-mono">{total(m)}</td>
                  {used.map((c) => {
                    const n = m.courses[c.slug];
                    return (
                      <td key={c.slug} className="py-2 pr-3 font-mono whitespace-nowrap">
                        {n ? (
                          <>
                            {n.lessons}/{c.lessons.length}
                            <span className="text-muted"> · {n.labs} {n.labs === 1 ? "lab" : "labs"} · {n.quiz === null ? "no quiz" : `quiz ${n.quiz}%`}</span>
                          </>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-2 whitespace-nowrap">
                    {removing === m.uid ? (
                      <span className="flex gap-2">
                        <button className="btn" onClick={() => act(() => removeMember(code, m.uid)).then(() => setRemoving(null))}>
                          Yes, remove {m.name}
                        </button>
                        <button className="btn btn-quiet" onClick={() => setRemoving(null)}>
                          Keep
                        </button>
                      </span>
                    ) : (
                      <button className="btn btn-quiet" onClick={() => setRemoving(m.uid)}>
                        Remove<span className="sr-only"> {m.name}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted">Each course: lessons done of all, labs solved, best quiz score.</p>
        </div>
      )}

      <section className="mt-12">
        <h2 className="text-2xl">Delete the class</h2>
        <p className="mt-2 max-w-[60ch]">This removes every learner&apos;s record from it and the code stops working. Their own progress is not touched.</p>
        {!deleting ? (
          <button className="btn btn-quiet mt-3" onClick={() => setDeleting(true)}>
            Delete this class
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <strong>Delete {info.name}?</strong>
            <button className="btn" onClick={() => act(() => deleteClass(code)).then((ok) => ok && router.push("/teach"))}>
              Yes, delete it
            </button>
            <button className="btn btn-quiet" onClick={() => setDeleting(false)}>
              Keep it
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
