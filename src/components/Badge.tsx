import type { Course } from "@/content/types";
import { LANGS } from "@/lib/langs";

// The language's file extension in its colour, as a file icon in an editor.
export function Badge({ course, size = "md" }: { course: Pick<Course, "lang">; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-14 min-w-14 text-lg" : "h-9 min-w-9 text-sm";
  return (
    <span
      className={`grid flex-none place-items-center rounded-md px-1.5 font-mono font-bold text-white ${box}`}
      style={{ background: LANGS[course.lang].color }}
      aria-hidden
    >
      {LANGS[course.lang].ext}
    </span>
  );
}
