"use client";
import Link from "next/link";
import { useEffect } from "react";

// Shown in place of a page that crashed. The learner's progress and code are in localStorage, so
// trying again or going elsewhere loses nothing.
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="max-w-2xl" role="alert">
      <h1 className="text-4xl sm:text-5xl">Something went wrong</h1>
      <p className="mt-4 text-xl">This page hit a problem. It is not your fault, and your progress and code are still saved.</p>
      <p className="mt-2">If you have just lost your connection, wait for signal first. If trying again does not help, reload the page.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="btn" onClick={() => retry()}>
          Try again
        </button>
        <button className="btn btn-quiet" onClick={() => location.reload()}>
          Reload the page
        </button>
        <Link className="btn btn-quiet" href="/courses">
          See the courses
        </Link>
      </div>
    </div>
  );
}
