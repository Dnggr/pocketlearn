// Checks on the lesson content that the type checker cannot make. Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { courses } from "../src/content";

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
