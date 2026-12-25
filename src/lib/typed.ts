import type { Lang } from "@/content/types";

// What people type on a phone. Phone keyboards (iPhone's Smart Punctuation above all) turn " into
// curly quotes and -- into a dash, which no programming language accepts.
export const straighten = (text: string) =>
  text
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\u2014/g, "--")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ");

// Spaces that mean nothing are ignored ("x>5" is "x > 5"), except inside strings, and except in the
// shell and HTML/CSS, where a space can change the meaning. SQL keywords may be in any case.
function normal(text: string, lang: Lang) {
  const plain = straighten(text).trim();
  if (lang === "shell" || lang === "html") return plain.replace(/\s+/g, " ");
  return plain
    .split(/("[^"]*"|'[^']*')/)
    .map((part, i) => {
      if (i % 2) return part;
      const tight = part.replace(/\s+/g, " ").replace(/ ?([^\w\s]) ?/g, "$1");
      return lang === "sql" ? tight.toLowerCase() : tight;
    })
    .join("")
    .replace(/\s*("[^"]*"|'[^']*')\s*/g, "$1");
}

// Is this the answer, give or take spacing and a phone's idea of a quote?
export const sameCode = (typed: string, answer: string, lang: Lang) => normal(typed, lang) === normal(answer, lang);

// The code after someone typed or pasted: only the new part is straightened, so text the file
// already had (a "…" the starter prints, say) is left alone.
export function straightenEdit(before: string, after: string) {
  let from = 0;
  while (from < before.length && from < after.length && before[from] === after[from]) from++;
  let end = 0;
  while (end < before.length - from && end < after.length - from && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
  const added = after.slice(from, after.length - end);
  const fixed = straighten(added);
  return fixed === added ? after : after.slice(0, from) + fixed + after.slice(after.length - end);
}
