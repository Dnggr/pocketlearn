// What a learner shares with a class (src/lib/classSummary.ts). Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { CODE, newCode, normalizeCode, parseSummary, summarize } from "../src/lib/classSummary";

const catalog = [
  { slug: "python", lessons: [{ slug: "a" }, { slug: "b" }], labs: [{ id: "py-1" }] },
  { slug: "sql", lessons: [{ slug: "select" }], labs: [] },
  { slug: "c", lessons: [{ slug: "x" }], labs: [] },
];

test("the summary has counts per started course, nothing else", () => {
  const s = summarize({ done: ["python/a", "lab/py-1", "python/zzz", "c/x"], quiz: { sql: 80 } }, catalog);
  assert.equal(s, "python:1,1,-;sql:0,0,80;c:1,0,-;");
  // The same pattern as validMember in firestore.rules.
  assert.match(s, /^([a-z0-9-]{1,30}:[0-9]{1,4},[0-9]{1,4},([0-9]{1,3}|-);){0,40}$/);
  assert.deepEqual(parseSummary(s), {
    python: { lessons: 1, labs: 1, quiz: null },
    sql: { lessons: 0, labs: 0, quiz: 80 },
    c: { lessons: 1, labs: 0, quiz: null },
  });
});

test("parseSummary ignores anything malformed", () => {
  assert.deepEqual(parseSummary("python:1,2,300;<b>:1,1,1;ok:1,1,"), { python: { lessons: 1, labs: 2, quiz: null } });
  assert.deepEqual(parseSummary(42), {});
});

test("codes are 8 unambiguous characters", () => {
  for (let i = 0; i < 200; i++) assert.match(newCode(), CODE);
  assert.equal(normalizeCode(" abcd-efgh "), "ABCDEFGH");
  assert.equal(CODE.test("ABCDEF0H"), false);
  assert.equal(CODE.test("ABCDEFIH"), false);
});
