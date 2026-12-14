// How two copies of a learner's progress combine. Run: npx -y tsx --test tests/*.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { clean, merge, same } from "../src/lib/progress";

const p = (done: string[], reset = 0, quiz: Record<string, number> = {}) => clean({ done, quiz, days: ["2026-12-01"], reset });

test("copies cleared at the same time are combined", () => {
  const both = merge(p(["python/loops"], 0, { python: 40 }), p(["lab/py-greeting"], 0, { python: 80 }));
  assert.deepEqual(both.done.sort(), ["lab/py-greeting", "python/loops"]);
  assert.equal(both.quiz.python, 80);
});

test("the copy cleared more recently wins, whichever side it is on", () => {
  const old = p(["python/loops", "python/functions"], 0);
  const cleared = p([], 1_700_000_000_000);
  assert.deepEqual(merge(old, cleared).done, []);
  assert.deepEqual(merge(cleared, old).done, []);
  assert.equal(merge(old, cleared).reset, 1_700_000_000_000);
});

test("ticks made after a reset survive the merge", () => {
  const afterReset = p(["sql/select"], 1_700_000_000_000);
  const stale = p(["python/loops"], 1_600_000_000_000);
  assert.deepEqual(merge(stale, afterReset).done, ["sql/select"]);
});

test("same() sees a different reset", () => {
  assert.equal(same(p([], 0), p([], 5)), false);
  assert.equal(same(p(["a/b"], 5), p(["a/b"], 5)), true);
});

test("clean() refuses a bad reset value", () => {
  for (const reset of [-1, 1.5, "123", Number.NaN, null]) assert.equal(clean({ done: [], quiz: {}, days: [], reset }).reset, 0);
});
