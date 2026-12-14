import { Suspense } from "react";
import { TeachClass } from "@/components/Teach";

export const metadata = { title: "Your class", robots: { index: false } };

// The class code is in the address (?code=...), read in the browser.
export default function TeachClassPage() {
  return (
    <Suspense fallback={<h1 className="text-4xl sm:text-5xl">Your class</h1>}>
      <TeachClass />
    </Suspense>
  );
}
