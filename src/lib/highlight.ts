import type { Lang } from "@/content/types";

// Just enough colouring to make code easier to read: comments, text, numbers and keywords. Not a
// parser: anything it does not know stays plain, and the characters are never changed.
export type Token = { text: string; kind?: "comment" | "string" | "number" | "keyword" };

const words = (list: string) => `\\b(?:${list.split(" ").join("|")})\\b`;
const NUMBER = "\\b(?:0[xX][\\da-fA-F]+|0b[01]+|\\d+(?:\\.\\d+)?)\\b";
const C_WORDS =
  "int char float double long short unsigned signed void size_t bool const static struct enum union typedef sizeof return if else for while do switch case default break continue NULL true false";

type Rules = { comment: string; string: string; number?: string; keyword: string; flags?: string };
const RULES: Record<Lang, Rules> = {
  python: {
    comment: "#.*",
    string: `[rfbRFB]{0,2}(?:"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*')`,
    keyword: words("def return if elif else for while in not and or is import from as with try except finally raise class pass break continue lambda None True False yield global assert del async await"),
  },
  javascript: {
    comment: "//.*|/\\*[\\s\\S]*?\\*/",
    string: "\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'|`(?:\\\\.|[^`\\\\])*`",
    keyword: words("const let var function return if else for while do of in new class extends constructor this super try catch finally throw async await import export from default switch case break continue null undefined true false typeof"),
  },
  c: { comment: "//.*|/\\*[\\s\\S]*?\\*/", string: "\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'", keyword: `^[ \\t]*#\\s*\\w+|${words(C_WORDS)}`, flags: "m" },
  cpp: {
    comment: "//.*|/\\*[\\s\\S]*?\\*/",
    string: "\"(?:\\\\.|[^\"\\\\\\n])*\"|'(?:\\\\.|[^'\\\\\\n])*'",
    keyword: `^[ \\t]*#\\s*\\w+|${words(`${C_WORDS} auto class public private protected virtual override template typename using namespace new delete try catch throw this nullptr`)}`,
    flags: "m",
  },
  sql: {
    comment: "--.*|/\\*[\\s\\S]*?\\*/",
    string: "'(?:''|[^'])*'",
    keyword: words(
      "select from where and or not in between like is null order by group having limit offset as join left inner on insert into values update set delete create table index view drop alter primary key foreign references unique check default integer text real case when then else end distinct union all exists with recursive over partition begin commit rollback transaction pragma asc desc if",
    ),
    flags: "i",
  },
  shell: {
    comment: "(?<=^|\\s)#.*",
    string: "\"(?:\\\\.|[^\"\\\\])*\"|'[^']*'",
    keyword: `\\$\\w+|\\$\\{[^}\\n]*\\}|\\$[#?@*]|${words("if then elif else fi for while until do done in case esac function return exit local read echo printf set export shift trap")}`,
    flags: "m",
  },
  html: { comment: "<!--[\\s\\S]*?-->|/\\*[\\s\\S]*?\\*/", string: '(?<==)"[^"\\n]*"', number: "(?<![\\w#&-])\\d+(?:\\.\\d+)?(?:px|rem|em|%|fr|s|ms|vh|vw)?\\b", keyword: "</?[a-zA-Z][\\w-]*|(?<=[\\w\"'/ ])/?>|<!doctype" },
};

// Made when first needed. An iPhone from before iOS 16.4 cannot read (?<=...) and throws: there the
// code of that language stays plain, rather than the whole page failing to load.
const compiled: Partial<Record<Lang, RegExp | null>> = {};
function pattern(lang: Lang) {
  if (compiled[lang] === undefined) {
    const r = RULES[lang];
    try {
      compiled[lang] = new RegExp(`(?<comment>${r.comment})|(?<string>${r.string})|(?<number>${r.number ?? NUMBER})|(?<keyword>${r.keyword})`, `g${r.flags ?? ""}`);
    } catch {
      compiled[lang] = null;
    }
  }
  return compiled[lang];
}

// The code line by line, each line in coloured pieces.
export function highlight(code: string, lang: Lang): Token[][] {
  const lines: Token[][] = [[]];
  const add = (text: string, kind?: Token["kind"]) =>
    text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, kind });
    });
  let at = 0;
  const re = pattern(lang);
  for (const m of re ? code.matchAll(re) : []) {
    add(code.slice(at, m.index));
    const kind = (["comment", "string", "number", "keyword"] as const).find((k) => m.groups?.[k] !== undefined);
    add(m[0], kind);
    at = m.index + m[0].length;
  }
  add(code.slice(at));
  return lines;
}
