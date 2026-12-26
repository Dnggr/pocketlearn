import assert from "node:assert/strict";
import { test } from "node:test";
import { courses } from "../src/content";
import { interviewFor } from "../src/content/interviews";
import { askedNow, draw, drawEvenly } from "../src/lib/draw";
import { mixedBank } from "../src/lib/mixed";
import { questionsFor } from "../src/lib/reviewItems";

const bank = Array.from({ length: 28 }, (_, i) => `q${i}`);

test("a quiz asks what it never asked first, then what it asked longest ago", () => {
  const first = draw(bank, 20, []);
  assert.equal(new Set(first).size, 20);
  let asked = askedNow([], first);
  const second = draw(bank, 20, asked);
  assert.equal(new Set(second).size, 20);
  for (const q of bank.filter((k) => !first.includes(k))) assert.ok(second.includes(q), q);
  asked = askedNow(asked, second);
  assert.equal(asked.length, 28);
  assert.deepEqual(draw(bank, 8, asked).sort(), asked.slice(0, 8).sort());
  // Questions taken out of the course since are never drawn; a small bank gives all it has.
  assert.deepEqual(draw(["a", "b"], 20, ["gone", "a"]).sort(), ["a", "b"]);
  assert.equal(askedNow(bank, ["x"], 10).length, 10);
});

test("a mixed quiz takes from every course in turn", () => {
  const banks = [["a1", "a2", "a3", "a4", "a5", "a6"], ["b1", "b2", "b3", "b4", "b5", "b6"], ["c1"]];
  const drawn = drawEvenly(banks, 9, []);
  assert.equal(new Set(drawn).size, 9);
  assert.equal(drawn.filter((k) => k.startsWith("a")).length, 4);
  assert.equal(drawn.filter((k) => k.startsWith("b")).length, 4);
  assert.deepEqual(drawEvenly([[], []], 10, []), []);
});

test("the questions of a mixed quiz: finished lessons only when asked for, never interview questions", () => {
  for (const c of courses) {
    const items = questionsFor(c, interviewFor(c.slug));
    const all = mixedBank(c, items);
    assert.ok(all.length >= 30, `${c.slug}: ${all.length}`);
    assert.ok(all.every((k) => items[k].kind === "question" && !k.includes("~check-")));
    const one = mixedBank(c, items, [`${c.slug}/${c.lessons[0].slug}`]);
    assert.ok(one.length >= 3 && one.every((k) => k.includes(`~practice-${c.lessons[0].slug}~`)), c.slug);
    assert.deepEqual(mixedBank(c, items, []), []);
    assert.equal(mixedBank(c, items, c.lessons.map((l) => `${c.slug}/${l.slug}`)).length, all.length);
  }
});
