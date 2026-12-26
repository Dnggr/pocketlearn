import { courses } from "@/content";
import { interviewFor } from "@/content/interviews";
import { labs } from "@/content/labs";
import type { Block } from "@/content/types";

// Everything the course search looks through, sent by GET /api/search when someone starts a search.
// Server side only: a page that imports this would download every course, with the labs' solutions.
export type Entry = { kind: "Lesson" | "Pocket Lab" | "Interview question"; course: string; title: string; href: string; text: string };

// Markup out, so "**loops**" matches "loops" and snippets read as plain text.
const plain = (s: string) => s.replaceAll("**", "").replaceAll("`", "").replace(/\s+/g, " ");
const blocksText = (blocks: Block[]) =>
  blocks
    .map((b) => (typeof b === "string" ? b : "code" in b ? b.code : "tip" in b ? b.tip : "real" in b ? b.real : ""))
    .join(" ");

export function buildIndex(): Entry[] {
  return [
    ...courses.flatMap((c) =>
      c.lessons.map((l) => ({
        kind: "Lesson" as const,
        course: c.slug,
        title: l.title,
        href: `/learn/${c.slug}/${l.slug}`,
        text: plain([blocksText(l.body), l.make.task, ...(l.tricks ?? [])].join(" ")),
      })),
    ),
    ...labs.map((l) => ({ kind: "Pocket Lab" as const, course: l.course, title: l.title, href: `/labs/${l.id}`, text: plain(blocksText(l.brief)) })),
    ...courses.flatMap((c) =>
      interviewFor(c.slug).map((q) => ({
        kind: "Interview question" as const,
        course: c.slug,
        title: plain(q.q),
        href: `/learn/${c.slug}/interview`,
        text: plain([q.code?.code ?? "", blocksText(q.answer)].join(" ")),
      })),
    ),
  ];
}
