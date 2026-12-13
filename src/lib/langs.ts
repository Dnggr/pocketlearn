import type { Lang } from "@/content/types";

// One colour per language, used for badges, code captions and course cards.
export const LANGS: Record<Lang, { name: string; color: string; ext: string }> = {
  python: { name: "Python", color: "#2f6fd0", ext: ".py" },
  javascript: { name: "JavaScript", color: "#b8860b", ext: ".js" },
  c: { name: "C", color: "#5b6b8c", ext: ".c" },
  cpp: { name: "C++", color: "#c2417a", ext: ".cpp" },
  sql: { name: "SQL", color: "#2e9b57", ext: ".sql" },
  shell: { name: "Shell", color: "#3d4a63", ext: ".sh" },
  html: { name: "HTML", color: "#e8731a", ext: ".html" },
};
