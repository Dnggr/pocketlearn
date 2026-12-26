import type { Lang } from "@/content/types";

// The words someone types in the course search, as patterns to look for.

// Other names people type for a language.
export const ALSO: Partial<Record<Lang, string>> = { python: "py", javascript: "js node", cpp: "cpp c++", shell: "bash sh terminal linux", html: "css web website", sql: "database sqlite" };

// "classes" must find "class", "dictionaries" "dictionary" and "loops" "loop", and "dictionary" "dictionaries".
function endings(w: string) {
  if (/[^aeiou\W]y$/.test(w) && w.length > 3) return [w.slice(0, -1), "(?:y|ies)"];
  if (w.length <= 3 || !w.endsWith("s") || w.endsWith("ss")) return null;
  if (w.endsWith("ies") && w.length > 4) return [w.slice(0, -3), "(?:ies|ie|y)"];
  if (/(?:ch|sh|x|ss|z)es$/.test(w)) return [w.slice(0, -2), "(?:es?)?"];
  return [w.slice(0, -1), "s?"];
}

// A word of one or two letters ("c", "if", "js") must be a word of its own: every text has a letter c
// somewhere. One of three ("api", "map") must begin a word: "capital" is not about an API.
export function wordPattern(w: string) {
  const [stem, ending] = endings(w) ?? [w, ""];
  const safe = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ending;
  if (!/^\w/.test(w) || w.length > 3) return safe;
  return w.length === 3 ? `\\b${safe}` : `\\b${safe}(?![a-z0-9+#])`; // no lookbehind: older iPhones cannot read it
}

export const wordsOf = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean);
export const finder = (w: string) => new RegExp(wordPattern(w), "i");
