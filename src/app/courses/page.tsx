import Link from "next/link";
import { CourseSearch } from "@/components/CourseSearch";

export const metadata = {
  title: "Courses",
  description: "The fundamentals of Python, JavaScript, C, C++, SQL, Shell, HTML and CSS, and Git: short lessons, things to click and a quiz for each.",
};

export default function CoursesPage() {
  return (
    <>
      <h1 className="text-4xl sm:text-6xl">Courses</h1>
      <p className="mt-4 mb-8 max-w-[60ch] text-xl">
        Every language PocketCode runs, in two parts, plus Git, web APIs, safe code, working with data, how computers work, algorithms for job interviews, and thinking like a programmer. Short lessons with something to try in every one, a
        Pocket Lab for each lesson, a quiz at the end, and interview practice. Not sure where to begin?{" "}
        <Link className="font-bold underline" href="/path">
          Pick a path
        </Link>
        . Just want to write some code?{" "}
        <Link className="font-bold underline" href="/play">
          Open the playground
        </Link>
        . Want to test yourself?{" "}
        <Link className="font-bold underline" href="/quiz">
          Take a mixed quiz
        </Link>
        .
      </p>
      <CourseSearch />
    </>
  );
}
