import type { Block, Course } from "./types";
import { c } from "./courses/c";
import { cpp } from "./courses/cpp";
import { html } from "./courses/html";
import { javascript } from "./courses/javascript";
import { python } from "./courses/python";
import { shell } from "./courses/shell";
import { sql } from "./courses/sql";

export const courses: Course[] = [python, javascript, c, cpp, sql, shell, html];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);

export const lessonIds = courses.flatMap((c) => c.lessons.map((l) => `${c.slug}/${l.slug}`));

// The first paragraph of a lesson, without markup, for page descriptions.
export function summarise(body: Block[]) {
  const first = body.find((b): b is string => typeof b === "string") ?? "";
  const plain = first.replaceAll("**", "").replaceAll("`", "");
  return plain.length > 155 ? plain.slice(0, 152).trimEnd() + "..." : plain;
}
