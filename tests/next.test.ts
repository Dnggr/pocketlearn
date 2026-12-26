// The home page's button, and the words of the course search. Run: npx -y tsx --test tests/*.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CatalogCourse } from "../src/content/types";
import { nextLesson } from "../src/lib/next";
import { finder, wordsOf } from "../src/lib/words";

const course = (slug: string, lessons: string[], labs: string[] = []): CatalogCourse => ({
  slug, title: slug, lang: "python", summary: "", interview: [],
  lessons: lessons.map((l) => ({ slug: l, title: l })),
  labs: labs.map((id) => ({ id, title: id })),
});
const catalog = [course("python", ["a", "b"], ["py-a"]), course("thinking", ["a"]), course("python-2", ["a", "b"]), course("sql", ["a", "b"], ["sql-a"])];
const next = (done: string[]) => {
  const n = nextLesson(catalog, done);
  return n && `${n.kind} ${n.course.slug}/${n.lesson.slug}`;
};

test("the home page goes on with the course worked on last, not the first one started", () => {
  assert.equal(next([]), "start python/a");
  assert.equal(next(["python/a"]), "continue python/b");
  assert.equal(next(["python/a", "sql/a"]), "continue sql/b");
  assert.equal(next(["sql/b", "python/a"]), "continue python/b");
  assert.equal(next(["python/a", "sql/a", "lab/py-a", "badge/first-lab", "lab/gone", "old/lesson"]), "continue python/b", "a solved lab counts, unknown ids do not");
});

test("one course finished is not everything finished", () => {
  assert.equal(next(["python/a", "python/b"]), "new python-2/a", "Part 2 comes next");
  assert.equal(next(["sql/a", "sql/b"]), "new python/a", "without a Part 2, the first course not finished");
  assert.equal(next(["python/a", "sql/a", "sql/b"]), "continue python/b", "a course started earlier comes before a new one");
  assert.equal(next(catalog.flatMap((c) => c.lessons.map((l) => `${c.slug}/${l.slug}`))), undefined);
});

test("the search finds one when you type many, and the other way round", () => {
  const finds = (typed: string, text: string) => wordsOf(typed).every((w) => finder(w).test(text));
  for (const [many, one] of [["loops", "loop"], ["classes", "class"], ["dictionaries", "dictionary"], ["queries", "query"], ["branches", "branch"], ["indexes", "index"], ["caches", "cache"], ["types", "type"]]) {
    assert.ok(finds(many, `a ${one} here`), `${many} finds ${one}`);
    assert.ok(finds(many, `two ${many} here`), `${many} finds itself`);
    assert.ok(finds(one, `two ${many} here`), `${one} finds ${many}`);
  }
  assert.ok(finds("api", "an API") && finds("api", "two APIs") && !finds("api", "a capital letter"));
  assert.ok(finds("array", "two arrays") && finds("key", "two keys") && finds("keys", "a key"));
  assert.ok(!finds("series", "a user"));
  assert.ok(finds("series", "a series"));
  assert.ok(finds("class", "a class") && !finds("class", "a clasp"));
  assert.ok(finds("C", "in C, a string") && !finds("c", "in C++, code") && finds("c++", "in C++, code"));
  assert.ok(finds("this.x (a", "this.x = (a)"), "signs are plain text");
});
