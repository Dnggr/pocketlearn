import type { Course } from "@/content/types";
import { inkOn, LANGS } from "@/lib/langs";

// Courses about something other than their language: Git's lessons are shell scripts, the courses on ideas are in Python.
const OWN: Record<string, string> = { git: ".git", algorithms: "O(n)", "web-apis": "API", "safe-code": "***", "data-python": "CSV", computers: "101" };

// The language's file extension in its colour, as a file icon in an editor.
export function Badge({ course, size = "md" }: { course: Pick<Course, "lang"> & { slug?: string }; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-14 min-w-14 text-lg" : "h-9 min-w-9 text-sm";
  return (
    <span
      className={`grid flex-none place-items-center rounded-md px-1.5 font-mono font-bold ${box}`}
      style={{ background: LANGS[course.lang].color, color: inkOn(LANGS[course.lang].color) }}
      aria-hidden
    >
      {OWN[course.slug ?? ""] ?? LANGS[course.lang].ext}
    </span>
  );
}
