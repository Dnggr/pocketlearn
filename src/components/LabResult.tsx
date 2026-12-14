"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/lib/account";
import { markDone, useProgress } from "@/lib/progress";
import { SignInButton } from "./AccountButton";
import { appLink, editorLink, useAndroid } from "./OpenInPocketCode";
import { Burst } from "./Burst";

// PocketCode sends people back to /labs/<id>?result=pass after every test passed there.
// The site trusts that, as it trusts quiz answers: this is practice, not an exam.
// The in-page runner (LabRunner) says the same with a "pocketlab:solved" event.
// Once solved, the next lab of the course is offered right here: in PocketCode on Android, and
// on its own page elsewhere when the lab runs in the browser (here).
export function LabResult({ id, next, here = false }: { id: string; next?: { id: string; title: string }; here?: boolean }) {
  const android = useAndroid();
  const solved = useProgress().done.includes(`lab/${id}`);
  const account = useAccount();
  const [justNow, setJustNow] = useState<"" | "app" | "page">("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("result") !== "pass") return;
    markDone(`lab/${id}`);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting once to the address PocketCode opened
    setJustNow("app");
    window.history.replaceState(null, "", window.location.pathname);
  }, [id]);

  useEffect(() => {
    const solvedHere = (e: Event) => (e as CustomEvent<string>).detail === id && setJustNow("page");
    window.addEventListener("pocketlab:solved", solvedHere);
    return () => window.removeEventListener("pocketlab:solved", solvedHere);
  }, [id]);

  if (!solved) return null;
  return (
    <div role="status" className="pop relative rounded-lg border-[1.5px] border-line bg-surface p-5">
      <p className="flex items-center gap-2 font-display text-2xl font-bold">
        <span className="led led-on" aria-hidden /> {justNow === "app" ? "Solved in PocketCode" : justNow === "page" ? "Solved: every test passes" : "You solved this lab"}
        {justNow && <Burst />}
      </p>
      {account.state === "in" && <p className="mt-2">Saved to your account ({account.email}).</p>}
      {account.state === "out" && (
        <div className="mt-2 space-y-2">
          <p>It is saved in this browser. Sign in to keep it on every device.</p>
          <SignInButton />
        </div>
      )}
      {next ? (
        <div className="mt-4 space-y-2">
          <p className="font-bold">Next lab: {next.title}</p>
          <div className="flex flex-wrap items-center gap-3">
            {here && !android ? (
              <Link href={`/labs/${next.id}`} className="btn whitespace-normal">
                ▶ Next lab
              </Link>
            ) : (
              <>
                <a href={android ? appLink(next.id) : editorLink(next.id)} className="btn whitespace-normal">
                  ▶ Open in PocketCode
                </a>
                <Link href={`/labs/${next.id}`} className="font-bold underline">
                  Read it first
                </Link>
              </>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-4">
          That was the last lab in this course.{" "}
          <Link href="/labs" className="font-bold underline">
            All Pocket Labs
          </Link>
        </p>
      )}
    </div>
  );
}
