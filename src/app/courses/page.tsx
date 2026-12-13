import { CourseSearch } from "@/components/CourseSearch";

export const metadata = {
  title: "Courses",
  description: "The fundamentals of Python, JavaScript, C, C++, SQL, Shell and HTML and CSS: short lessons, things to click and a quiz for each.",
};

export default function CoursesPage() {
  return (
    <>
      <h1 className="text-4xl sm:text-6xl">Courses</h1>
      <p className="mt-4 mb-8 max-w-[60ch] text-xl">
        One course per language PocketCode runs. Each has eight short lessons with something to try in every one, a Pocket Lab for each lesson to solve on
        your phone, a quiz at the end, and interview practice. New to coding? Start with Python.
      </p>
      <CourseSearch />
    </>
  );
}
