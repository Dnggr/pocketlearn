import { courses } from "@/content";
import { interviewFor } from "@/content/interviews";
import { labs } from "@/content/labs";
import type { Block, Lang } from "@/content/types";

// Everything the course search looks through. Loaded only when someone starts a search
// (see CourseSearch), so other pages never download the lesson text.
export type Entry = { kind: "Lesson" | "Pocket Lab" | "Interview question"; course: { slug: string; title: string; lang: Lang }; title: string; href: string; text: string; also: string };

// Other names people type for a language.
const ALSO: Partial<Record<Lang, string>> = { python: "py", javascript: "js node", cpp: "cpp c++", shell: "bash sh terminal linux", html: "css web website", sql: "database sqlite" };

// Markup out, so "**loops**" matches "loops" and snippets read as plain text.
const plain = (s: string) => s.replaceAll("**", "").replaceAll("`", "").replace(/\s+/g, " ");
const blocksText = (blocks: Block[]) =>
  blocks
    .map((b) => (typeof b === "string" ? b : "code" in b ? b.code : "tip" in b ? b.tip : "real" in b ? b.real : ""))
    .join(" ");

function buildIndex(): Omit<Entry, "also">[] {
  const course = (slug: string) => courses.find((c) => c.slug === slug)!;
  return [
    ...courses.flatMap((c) =>
      c.lessons.map((l) => ({
        kind: "Lesson" as const,
        course: c,
        title: l.title,
        href: `/learn/${c.slug}/${l.slug}`,
        text: plain([blocksText(l.body), l.make.task, ...(l.tricks ?? [])].join(" ")),
      })),
    ),
    ...labs.map((l) => ({ kind: "Pocket Lab" as const, course: course(l.course), title: l.title, href: `/labs/${l.id}`, text: plain(blocksText(l.brief)) })),
    ...courses.flatMap((c) =>
      interviewFor(c.slug).map((q) => ({
        kind: "Interview question" as const,
        course: c,
        title: plain(q.q),
        href: `/learn/${c.slug}/interview`,
        text: plain([q.code?.code ?? "", blocksText(q.answer)].join(" ")),
      })),
    ),
  ];
}

export const INDEX: Entry[] = buildIndex().map((e) => ({ ...e, also: ALSO[e.course.lang] ?? "" })); // the content is fixed, so once is enough

