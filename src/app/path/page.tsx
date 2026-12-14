import Link from "next/link";
import { Paths } from "@/components/Paths";

export const metadata = {
  title: "Where to start",
  description: "Pick what you want to do (your first code, websites, data, how computers work, Linux) and follow the courses in order.",
};

export default function PathPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl sm:text-6xl">Where to start</h1>
      <p className="mt-4 mb-4 max-w-[60ch] text-xl">
        Pick what you want to be able to do, and take its courses in this order. Each course ends with a quiz and labs, so you know you are ready for
        the next one.
      </p>
      <ul className="mb-8 list-disc space-y-1 pl-6">
        <li>A course&apos;s Part 2 assumes you finished its first part.</li>
        <li>
          <strong>Thinking like a programmer</strong> teaches planning, debugging and testing, which every language needs. Its examples are in
          Python, so it comes after Python&apos;s first course.
        </li>
        <li>
          Getting ready for a junior job? Finish a path, then do the interview practice at the end of each course.
        </li>
      </ul>
      <Paths />
      <p className="mt-10">
        Rather choose for yourself?{" "}
        <Link className="font-bold underline" href="/courses">
          All courses
        </Link>
      </p>
    </div>
  );
}
