import assert from "node:assert/strict";
import { test } from "node:test";
import { sameCode, straighten, straightenEdit } from "../src/lib/typed";

test("a phone's curly quotes and dashes count as the keys they stand for", () => {
  assert.equal(straighten("print(\u201CHi\u201D) # it\u2019s"), "print(\"Hi\") # it's");
  assert.equal(straighten("git log \u2014oneline"), "git log --oneline");
  assert.ok(sameCode("\u201Chi\u201D", '"hi"', "python"));
});

test("spacing that means nothing is ignored, spacing that matters is not", () => {
  assert.ok(sameCode("x>5", "x > 5", "python"));
  assert.ok(sameCode("range(1,4)", "range(1, 4)", "python"));
  assert.ok(sameCode("not x", "not  x", "python"));
  assert.ok(!sameCode("notx", "not x", "python"));
  assert.ok(!sameCode('"a b"', '"ab"', "python"));
  assert.ok(!sameCode('"a, b"', '"a,b"', "javascript"));
  assert.ok(!sameCode("x = 5", "x=5", "shell"));
  assert.ok(!sameCode(".a.b", ".a .b", "html"));
});

test("SQL keywords may be in any case, text values may not", () => {
  assert.ok(sameCode("Order By name", "ORDER BY name", "sql"));
  assert.ok(!sameCode("'ana'", "'Ana'", "sql"));
  assert.ok(!sameCode("Print", "print", "python"));
});

test("only what was just typed is straightened", () => {
  assert.equal(straightenEdit('print("a…")', 'print("a…")\nprint(\u201C'), 'print("a…")\nprint("');
  assert.equal(straightenEdit("ab", "a\u2019b"), "a'b");
  assert.equal(straightenEdit("same", "same"), "same");
  assert.equal(straightenEdit("x = 1\n", ""), "");
});
