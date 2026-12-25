import type { Course } from "@/content/types";
import { inkOn, LANGS } from "@/lib/langs";

// The language's file extension in its colour (Git's lessons are shell scripts, but say .git), as a file icon in an editor.
export function Badge({ course, size = "md" }: { course: Pick<Course, "lang"> & { slug?: string }; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-14 min-w-14 text-lg" : "h-9 min-w-9 text-sm";
  return (
    <span
      className={`grid flex-none place-items-center rounded-md px-1.5 font-mono font-bold ${box}`}
      style={{ background: LANGS[course.lang].color, color: inkOn(LANGS[course.lang].color) }}
      aria-hidden
    >
      {course.slug === "git" ? ".git" : LANGS[course.lang].ext}
    </span>
  );
}
