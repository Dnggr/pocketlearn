// The review queue (src/lib/review.ts) and how it travels with progress. Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { clean, merge, same } from "../src/lib/progress";
import { cleanReview, dueOn, hash, localDate, MASTERED, MAX_REVIEW, mergeReview, missed, retire, reviewKey, reviewed, type ReviewEntry } from "../src/lib/review";
import { questionsFor } from "../src/lib/reviewItems";
import { courses } from "../src/content";
import { interviewFor } from "../src/content/interviews";

const DAY = 86_400_000;
const T = Date.UTC(2026, 11, 1, 12); // noon on 1 December 2026
const local = (ms: number) => localDate(new Date(ms));
const e = (key: string, box: number, seen: number): ReviewEntry => ({ key, box, seen });
const A = "python~quiz~abc";
const B = "sql~check-select~def";

test("a date is written year-month-day by the learner's own clock", () => {
  assert.equal(localDate(new Date(2026, 0, 5, 0, 1)), "2026-01-05");
  assert.equal(localDate(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
});

test("keys are stable and only use safe characters", () => {
  assert.equal(hash("What does print(1) show?"), hash("What does print(1) show?"));
  assert.notEqual(hash("a"), hash("b"));
  assert.match(reviewKey("python-2", "practice-loops", "Q?"), /^python-2~practice-loops~[0-9a-z]+$/);
});

test("merge keeps, per question, the entry seen last, whichever side it is on", () => {
  const phone = [e(A, 1, T), e(B, 3, T + 5)];
  const laptop = [e(A, 2, T + 10), e(B, 1, T)];
  const both = mergeReview(phone, laptop);
  assert.deepEqual(both, [e(A, 2, T + 10), e(B, 3, T + 5)]);
  assert.deepEqual(mergeReview(laptop, phone), both);
  assert.deepEqual(mergeReview(both, both), both);
});

test("merge breaks a tie on seen the same way on both sides", () => {
  assert.deepEqual(mergeReview([e(A, 2, T)], [e(A, 3, T)]), mergeReview([e(A, 3, T)], [e(A, 2, T)]));
});

test("a mastered or retired question is not brought back by an older copy", () => {
  let list = missed([], A, T);
  const old = list;
  list = reviewed(list, A, true, T + DAY); // box 2
  list = reviewed(list, A, true, T + 4 * DAY); // box 3
  list = reviewed(list, A, true, T + 11 * DAY); // mastered
  assert.equal(list[0].box, MASTERED);
  assert.equal(mergeReview(old, list)[0].box, MASTERED);
  const gone = retire(old, [A], T + DAY);
  assert.equal(mergeReview(old, gone)[0].box, 0);
});

test("boxes come due after 1, 3 and 7 days; a wrong answer starts again", () => {
  let list = missed([], A, T);
  assert.equal(dueOn(list, local(T)).length, 0);
  assert.equal(dueOn(list, local(T + DAY)).length, 1);
  list = reviewed(list, A, true, T + DAY);
  assert.equal(dueOn(list, local(T + 3 * DAY)).length, 0);
  assert.equal(dueOn(list, local(T + 4 * DAY)).length, 1);
  list = reviewed(list, A, false, T + 4 * DAY);
  assert.equal(list[0].box, 1);
});

test("the queue is capped, dropping retired and mastered questions first", () => {
  const many = Array.from({ length: MAX_REVIEW + 20 }, (_, i) => e(`python~quiz~q${i}`, i < 10 ? 0 : i < 20 ? MASTERED : 1, T + i));
  const kept = cleanReview(many);
  assert.equal(kept.length, MAX_REVIEW);
  assert.ok(kept.every((x) => x.box === 1));
});

test("clean() drops entries with a bad shape", () => {
  const bad = [{ key: "no tildes", box: 1, seen: T }, { key: A, box: 9, seen: T }, { key: A, box: 1, seen: -1 }, null, "x", e(B, 1, T)];
  assert.deepEqual(cleanReview(bad), [e(B, 1, T)]);
});

test("progress merge carries the queue, and the copy cleared more recently wins", () => {
  const a = clean({ done: [], quiz: {}, days: [], reset: 0, review: [e(A, 1, T)] });
  const b = clean({ done: [], quiz: {}, days: [], reset: 0, review: [e(B, 1, T)] });
  assert.equal(merge(a, b).review.length, 2);
  assert.equal(same(a, b), false);
  const cleared = clean({ done: [], quiz: {}, days: [], reset: T + 1 });
  assert.deepEqual(merge(a, cleared).review, []);
  assert.deepEqual(merge(cleared, a).review, []);
});

test("every course question has a key, and the keys are unique within a course", () => {
  for (const c of courses) {
    const items = questionsFor(c, interviewFor(c.slug));
    const expected = c.lessons.length + c.lessons.reduce((n, l) => n + (l.practice?.quiz.length ?? 0), 0) + c.quiz.length + interviewFor(c.slug).length;
    assert.equal(Object.keys(items).length, expected, `${c.slug}: two questions share a key`);
    for (const key of Object.keys(items)) assert.deepEqual(cleanReview([e(key, 1, T)]).length, 1, key);
  }
});
