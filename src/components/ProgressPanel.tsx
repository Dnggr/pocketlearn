"use client";
import Link from "next/link";
import { useState } from "react";
import { interviewId } from "@/content/ids";
import { deleteAccount, signOut, useAccount } from "@/lib/account";
import { resetProgress, useProgress } from "@/lib/progress";
import { SignInButton } from "./AccountButton";
import { Achievements } from "./Achievements";
import { Backup } from "./Backup";
import { useCatalog } from "./CatalogProvider";
import { ReviewSummary } from "./ReviewCount";

function AccountCard() {
  const account = useAccount();
  if (account.state === "off")
    return <p className="card p-5">Accounts are not switched on for this copy of PocketLearn, so progress stays in this browser.</p>;
  if (account.state === "loading") return <p className="card p-5 text-muted">Checking your account...</p>;
  if (account.state === "out")
    return (
      <div className="card space-y-3 p-5">
        <h2 className="text-2xl">Keep your progress everywhere</h2>
        <p>Right now it is saved in this browser only. Sign in with Google and it is kept on your account, the same on your phone and your laptop.</p>
        <SignInButton />
        {account.error && <p className="font-bold text-warn">{account.error}</p>}
      </div>
    );
  return (
    <div className="card flex flex-wrap items-center gap-4 p-5">
      {account.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={account.photo} alt="" width={56} height={56} referrerPolicy="no-referrer" className="h-14 w-14 rounded-full border-2 border-ink" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-display text-2xl font-bold">{account.name}</p>
        <p className="text-muted">{account.email}</p>
        <p className="mt-1 flex items-center gap-2 text-base">
          <span className={`led ${account.synced ? "led-on" : "led-blink"}`} aria-hidden />
          {account.synced ? "Progress saved to your account" : "Not saved to your account yet. Connecting..."}
        </p>
      </div>
      <SignOut />
      <p className="w-full text-base text-muted">
        Signing out clears your progress from this browser, so the next person on this device starts fresh. It stays on your account: sign in again
        to get it back.
      </p>
      <DeleteAccount />
    </div>
  );
}

function SignOut() {
  const [step, setStep] = useState<"idle" | "busy" | "unsaved">("idle");
  const go = async (anyway: boolean) => {
    setStep("busy");
    setStep((await signOut(anyway).catch(() => false)) ? "idle" : "unsaved");
  };
  if (step !== "unsaved")
    return (
      <button className="btn btn-quiet" disabled={step === "busy"} onClick={() => go(false)}>
        {step === "busy" ? "Signing out..." : "Sign out"}
      </button>
    );
  return (
    <div role="alert" className="w-full space-y-3">
      <p>
        <strong>Your last progress is not saved to your account yet.</strong> Check your connection and wait for the green light. If you sign out now,
        what is not saved is lost.
      </p>
      <div className="flex flex-wrap gap-3">
        <button className="btn" onClick={() => setStep("idle")}>
          Stay signed in
        </button>
        <button className="btn btn-quiet" onClick={() => go(true)}>
          Sign out anyway
        </button>
      </div>
    </div>
  );
}

// Deletes everything PocketLearn keeps about this person (see /privacy), after a second press.
function DeleteAccount() {
  const [step, setStep] = useState<"idle" | "confirm" | "busy">("idle");
  const [problem, setProblem] = useState("");
  const go = async () => {
    setStep("busy");
    setProblem("");
    try {
      await deleteAccount();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "That did not work. Check you are online and try again.");
      setStep("idle");
    }
  };
  return (
    <div className="w-full border-t border-line pt-4">
      {step === "idle" ? (
        <button className="btn btn-quiet" onClick={() => setStep("confirm")}>
          Delete my account
        </button>
      ) : (
        <div className="space-y-3">
          <p>
            <strong>Delete your account?</strong> This deletes your progress, your place in any class, every class you made (with what its learners
            shared there), and your sign-in. It cannot be undone. Google may ask you to sign in once more first.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className="btn" disabled={step === "busy"} onClick={go}>
              {step === "busy" ? "Deleting..." : "Yes, delete everything"}
            </button>
            <button className="btn btn-quiet" disabled={step === "busy"} onClick={() => setStep("idle")}>
              Keep my account
            </button>
          </div>
        </div>
      )}
      {problem && (
        <p role="alert" className="mt-3 font-bold text-warn">
          {problem}
        </p>
      )}
      <p className="mt-2 text-base text-muted">
        What is kept and who can see it:{" "}
        <Link className="underline" href="/privacy">
          privacy
        </Link>
        .
      </p>
    </div>
  );
}

export function ProgressPanel() {
  const { done, quiz } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const courses = useCatalog();
  const labs = courses.flatMap((c) => c.labs.map((l) => ({ ...l, course: c.slug })));
  const total = courses.reduce((n, c) => n + c.lessons.length, 0);
  const lessonsDone = courses.reduce((n, c) => n + c.lessons.filter((l) => done.includes(`${c.slug}/${l.slug}`)).length, 0);
  const solved = labs.filter((l) => done.includes(`lab/${l.id}`)).length;

  return (
    <div className="max-w-2xl space-y-10">
      <AccountCard />
      <Achievements />
      <section>
        <p className="text-xl">
          <strong className="text-3xl">{lessonsDone}</strong> of {total} lessons and <strong className="text-3xl">{solved}</strong> of{" "}
          {labs.length} Pocket Labs done.
        </p>
        <table className="mt-5 w-full max-w-2xl text-base">
          <thead>
            <tr className="border-b-[1.5px] border-line text-left text-sm text-muted">
              <th className="py-2 font-normal">Course</th>
              <th className="py-2 pl-3 text-right font-normal whitespace-nowrap">Lessons</th>
              <th className="py-2 pl-3 text-right font-normal whitespace-nowrap">Labs</th>
              <th className="py-2 pl-3 text-right font-normal whitespace-nowrap">Quiz</th>
              {/* On a phone there is no room for a fifth column; each course page shows this count too. */}
              <th className="py-2 pl-3 text-right font-normal whitespace-nowrap max-sm:hidden">Interview</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {courses.map((c) => {
              const n = c.lessons.filter((l) => done.includes(`${c.slug}/${l.slug}`)).length;
              const cl = labs.filter((l) => l.course === c.slug);
              return (
                <tr key={c.slug}>
                  <td className="py-2">
                    <span className="flex items-center gap-3">
                      <span className={`led ${n === c.lessons.length ? "led-on" : ""}`} aria-hidden />
                      <Link href={`/learn/${c.slug}`} className="underline-offset-4 hover:underline">
                        {c.title}
                      </Link>
                      {n === c.lessons.length && (
                        <Link href={`/learn/${c.slug}/complete`} className="text-sm text-pair-green underline underline-offset-4">
                          finished<span className="sr-only"> {c.title}</span>
                        </Link>
                      )}
                    </span>
                  </td>
                  <td className="py-2 text-right font-mono whitespace-nowrap">
                    {n}/{c.lessons.length}
                  </td>
                  <td className="py-2 pl-4 text-right font-mono whitespace-nowrap">
                    {cl.filter((l) => done.includes(`lab/${l.id}`)).length}/{cl.length}
                  </td>
                  <td className="py-2 pl-4 text-right font-mono whitespace-nowrap">
                    {quiz[c.slug] !== undefined ? `${quiz[c.slug]}%` : <span className="text-muted" title="not taken">-<span className="sr-only">not taken</span></span>}
                  </td>
                  <td className="py-2 pl-4 text-right font-mono whitespace-nowrap max-sm:hidden">
                    {c.interview.filter((q) => done.includes(interviewId(c.slug, q))).length}/{c.interview.length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <ReviewSummary />
      <section>
        <h2 className="text-3xl">Classes</h2>
        <p className="mt-2 max-w-[60ch]">
          If your teacher gave you a class code, join their class to share your lesson, lab and quiz counts with them. Teachers can make a class
          and see how everyone is getting on.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Link className="btn btn-quiet" href="/join">
            Join a class
          </Link>
          <Link className="btn btn-quiet" href="/teach">
            Teach a class
          </Link>
        </div>
      </section>
      <Backup />
      <section>
        <h2 className="text-3xl">Start again</h2>
        <p className="mt-2 max-w-[60ch]">This clears every tick, quiz score and question to review in this browser, on your account and on your other signed-in devices. It cannot be undone.</p>
        {!confirming ? (
          <button className="btn btn-quiet mt-3" onClick={() => setConfirming(true)}>
            Clear my progress
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <strong>Clear everything?</strong>
            <button className="btn" onClick={() => (resetProgress(), setConfirming(false))}>
              Yes, clear it
            </button>
            <button className="btn btn-quiet" onClick={() => setConfirming(false)}>
              Keep it
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
