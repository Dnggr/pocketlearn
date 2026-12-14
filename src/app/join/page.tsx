import { Suspense } from "react";
import { JoinClass } from "@/components/JoinClass";

export const metadata = { title: "Join a class", description: "Join your teacher's class with its code.", robots: { index: false } };

// The class code may be in the address (?code=...), read in the browser.
export default function JoinPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-4xl sm:text-5xl">Join a class</h1>
      <Suspense fallback={<p className="text-muted">Loading...</p>}>
        <JoinClass />
      </Suspense>
    </div>
  );
}
