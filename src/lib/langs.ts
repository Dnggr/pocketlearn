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

// Text drawn on a language's colour: white or near-black, whichever reads better (WCAG contrast).
export function inkOn(hex: string) {
  const lum = (h: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const l = lum(hex);
  return 1.05 / (l + 0.05) >= (l + 0.05) / (lum("#10131a") + 0.05) ? "#ffffff" : "#10131a";
}
