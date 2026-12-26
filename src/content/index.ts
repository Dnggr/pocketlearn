import type { Block, Course } from "./types";
import { c } from "./courses/c";
import { cpp } from "./courses/cpp";
import { html } from "./courses/html";
import { javascript } from "./courses/javascript";
import { python } from "./courses/python";
import { shell } from "./courses/shell";
import { sql } from "./courses/sql";
import { thinking } from "./courses/thinking";
import { python2 } from "./courses/python2";
import { javascript2 } from "./courses/javascript2";
import { c2 } from "./courses/c2";
import { cpp2 } from "./courses/cpp2";
import { sql2 } from "./courses/sql2";
import { shell2 } from "./courses/shell2";
import { html2 } from "./courses/html2";
import { git } from "./courses/git";
import { algorithms } from "./courses/algorithms";
import { webApis } from "./courses/webapis";
import { safeCode } from "./courses/safecode";
import { computers } from "./courses/computers";
import { dataPython } from "./courses/data";

// Each Part 2 course follows its first course.
// A course with no lessons yet is left out, so a half-written one never reaches the site.
export const courses: Course[] = [python, thinking, python2, algorithms, javascript, javascript2, c, c2, cpp, cpp2, sql, sql2, shell, shell2, git, html, html2, webApis, safeCode, dataPython, computers].filter((c) => c.lessons.length > 0);

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);

export const lessonIds = courses.flatMap((c) => c.lessons.map((l) => `${c.slug}/${l.slug}`));

// The first paragraph of a lesson, without markup, for page descriptions.
export function summarise(body: Block[]) {
  const first = body.find((b): b is string => typeof b === "string") ?? "";
  const plain = first.replaceAll("**", "").replaceAll("`", "");
  return plain.length > 155 ? plain.slice(0, 152).trimEnd() + "..." : plain;
}
