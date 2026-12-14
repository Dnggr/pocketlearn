"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccount } from "@/lib/account";
import { CODE, normalizeCode } from "@/lib/classSummary";
import { explain, getClass, joinClass, leaveClass, useJoined, type ClassInfo } from "@/lib/classes";
import { useCatalog } from "./CatalogProvider";
import { SignedIn } from "./SignedIn";

// /join?code=...: see exactly what joining shares, then join; and the classes you are in, to leave.
export function JoinClass() {
  const code = normalizeCode(useSearchParams().get("code") ?? "");
  return (
    <div className="space-y-10">
      {CODE.test(code) ? (
        <SignedIn why="Sign in with Google to join a class. Your teacher then sees your progress, whichever device you learn on.">
          <Offer code={code} />
        </SignedIn>
      ) : (
        <CodeForm wrong={code.length > 0} />
      )}
      <MyClasses />
    </div>
  );
}

function CodeForm({ wrong }: { wrong: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const typed = normalizeCode(text);
  return (
    <form
      className="card max-w-xl space-y-3 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/join?code=${typed}`);
      }}
    >
      <label className="block">
        <span className="font-bold">Class code from your teacher</span>
        <input
          className="mt-1 block w-full rounded-lg border-2 border-ink bg-surface p-3 font-mono text-xl tracking-widest uppercase"
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          maxLength={12}
          placeholder="8 letters and numbers"
        />
      </label>
      {(wrong || (typed.length >= 8 && !CODE.test(typed))) && (
        <p className="font-bold text-warn">A class code is 8 letters and numbers, without 0, 1, I, L or O. Check it with your teacher.</p>
      )}
      <button className="btn" disabled={!CODE.test(typed)}>
        Find the class
      </button>
    </form>
  );
}

type Found = { code: string; info: ClassInfo | null } | { code: string; error: string };

function Offer({ code }: { code: string }) {
  const account = useAccount();
  const catalog = useCatalog();
  const joined = useJoined();
  const [found, setFound] = useState<Found | null>(null);
  const [name, setName] = useState(account.state === "in" ? account.name.slice(0, 60) : "");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    getClass(code).then(
      (info) => live && setFound({ code, info }),
      (e) => live && setFound({ code, error: explain(e) }),
    );
    return () => {
      live = false;
    };
  }, [code]);

  if (!found || found.code !== code) return <p className="text-muted">Looking for class {code}...</p>;
  if ("error" in found) return <p className="font-bold text-warn">{found.error}</p>;
  if (!found.info)
    return (
      <div className="space-y-4">
        <p className="font-bold">There is no class with the code {code}. Check it with your teacher.</p>
        <CodeForm wrong={false} />
      </div>
    );
  const info = found.info;
  if (joined.includes(code))
    return (
      <p className="card p-5 font-bold" role="status">
        You are in {info.name}. Your teacher sees your counts as you learn.
      </p>
    );

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setProblem(null);
    try {
      await joinClass(code, name, catalog);
    } catch (err) {
      setProblem(explain(err));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={join} className="card max-w-xl space-y-4 p-5">
      <h2 className="text-3xl">{info.name}</h2>
      <div>
        <p className="font-bold">If you join, the teacher of this class sees:</p>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          <li>your name, as you write it below</li>
          <li>for each course you have started: how many lessons you have done, how many labs you have solved, and your best quiz score</li>
        </ul>
        <p className="mt-2">
          Nothing else: not your email, not your answers, not when you learn. You can leave whenever you like, and what the teacher sees is
          deleted.
        </p>
        <p className="mt-2 text-base text-muted">
          Under 13? Ask a parent or guardian first.{" "}
          <Link className="underline" href="/privacy#classes">
            How classes use your data
          </Link>
        </p>
      </div>
      <label className="block">
        <span className="font-bold">Your name, as the teacher will see it</span>
        <input
          className="mt-1 block w-full rounded-lg border-2 border-ink bg-surface p-3"
          value={name}
          maxLength={60}
          required
          onChange={(e) => setName(e.target.value)}
        />
        <span className="text-base text-muted">Your first name is enough, if your teacher knows you by it.</span>
      </label>
      <button className="btn" disabled={busy || !name.trim() || !(account.state === "in" && account.synced)}>
        {busy ? "Joining..." : `Join ${info.name}`}
      </button>
      {problem && <p className="font-bold text-warn">{problem}</p>}
    </form>
  );
}

function MyClasses() {
  const joined = useJoined();
  const [names, setNames] = useState<Record<string, string | null>>({});
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    for (const code of joined)
      getClass(code).then(
        (info) => live && setNames((n) => ({ ...n, [code]: info?.name ?? null })),
        () => {},
      );
    return () => {
      live = false;
    };
  }, [joined]);

  if (joined.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-3xl">Your classes</h2>
      <ul className="space-y-3">
        {joined.map((code) => (
          <li key={code} className="card flex flex-wrap items-center gap-3 p-4">
            <span className="font-display text-2xl">{names[code] === null ? "A deleted class" : (names[code] ?? code)}</span>
            <span className="font-mono text-muted">{code}</span>
            <button
              className="btn btn-quiet ml-auto"
              onClick={() =>
                leaveClass(code).then(
                  () => setProblem(null),
                  (e) => setProblem(explain(e)),
                )
              }
            >
              Leave<span className="sr-only"> {names[code] ?? code}</span>
            </button>
          </li>
        ))}
      </ul>
      {problem && <p className="mt-3 font-bold text-warn">{problem}</p>}
      <p className="mt-3 text-base text-muted">Leaving deletes everything the class teacher could see about you.</p>
    </section>
  );
}
