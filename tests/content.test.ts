// Checks on the lesson content that the type checker cannot make. Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { courses } from "../src/content";
import { interviewFor } from "../src/content/interviews";
import { labs } from "../src/content/labs";
import { PATHS } from "../src/components/Paths";

const widgets = courses.flatMap((c) =>
  c.lessons.flatMap((l) => [l.modify, ...l.body.flatMap((b) => (typeof b === "object" && "widget" in b ? [b.widget] : []))].map((w) => ({ where: `${c.slug}/${l.slug}`, w }))),
);

test("every fill-in-the-gaps has exactly one gap per answer, numbered from 0", () => {
  for (const { where, w } of widgets) {
    if (w.kind !== "fill") continue;
    const gaps = [...w.code.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
    assert.deepEqual(gaps, w.answers.map((_, i) => i), `${where}: gaps ${gaps.join(",")} but ${w.answers.length} answers (a nested array like [[1]] in the code looks like a gap)`);
  }
});

test("every multiple-choice answer points at an option", () => {
  for (const c of courses) {
    const qs = [...c.quiz, ...c.lessons.flatMap((l) => [l.check, ...(l.practice?.quiz ?? [])])];
    for (const q of qs) assert.ok(q.answer >= 0 && q.answer < q.options.length, `${c.slug}: "${q.q.slice(0, 50)}"`);
    for (const l of c.lessons) assert.ok(l.predict.answer < l.predict.options.length, `${c.slug}/${l.slug} predict`);
  }
});

test("lesson slugs are unique within a course", () => {
  for (const c of courses) assert.equal(new Set(c.lessons.map((l) => l.slug)).size, c.lessons.length, c.slug);
});

test("no question offers the same option twice, or is asked twice in a course", () => {
  for (const c of courses) {
    const qs = [...c.quiz, ...c.lessons.flatMap((l) => [l.check, ...(l.practice?.quiz ?? [])])];
    for (const q of qs) assert.equal(new Set(q.options).size, q.options.length, `${c.slug}: "${q.q.slice(0, 60)}" repeats an option`);
    for (const l of c.lessons) assert.equal(new Set(l.predict.options).size, l.predict.options.length, `${c.slug}/${l.slug} predict repeats an option`);
    const asked = qs.map((q) => q.q);
    assert.deepEqual(asked.filter((q, i) => asked.indexOf(q) !== i), [], c.slug);
  }
});

test("every lesson leads to a lab that exists, in its own course, and lab ids are unique", () => {
  assert.equal(new Set(labs.map((l) => l.id)).size, labs.length);
  for (const c of courses)
    for (const l of c.lessons) {
      if (!l.make.lab) continue;
      assert.equal(labs.find((x) => x.id === l.make.lab)?.course, c.slug, `${c.slug}/${l.slug}: lab ${l.make.lab}`);
    }
});

test("every course has a quiz and interview questions, and is on a learning path", () => {
  const onPath = new Set(PATHS.flatMap((p) => [...p.courses, ...(p.extra ?? [])]));
  for (const c of courses) {
    assert.ok(c.quiz.length >= 10, `${c.slug} quiz`);
    assert.ok(interviewFor(c.slug).length >= 5, `${c.slug} interview`);
    assert.ok(onPath.has(c.slug), `${c.slug} is on no path in src/components/Paths.tsx`);
  }
  for (const slug of onPath) assert.ok(courses.some((c) => c.slug === slug), `path names ${slug}, which does not exist`);
});

test("no explanation counts the options: the page shows them in another order", () => {
  const counts = /\b(first|second|third|fourth|last) (option|answer)\b|\boption [A-D1-4]\b|\b(all|none) of (the above|these)\b/i;
  for (const c of courses)
    for (const q of [...c.quiz, ...c.lessons.flatMap((l) => [l.check, l.predict, ...(l.practice?.quiz ?? [])])])
      for (const text of [q.why, ...q.options]) assert.ok(!counts.test(text), `${c.slug}: "${text}"`);
});
