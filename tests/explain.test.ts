import assert from "node:assert/strict";
import { test } from "node:test";
import { explain } from "../src/lib/explain";

test("common errors are explained in plain words", () => {
  assert.match(explain("python", "Traceback (most recent call last):\n  File \"./a.py\", line 1\nNameError: name 'pritn' is not defined. Did you mean: 'print'?"), /the name pritn\./);
  assert.match(explain("python", 'TypeError: can only concatenate str (not "int") to str'), /str\(\.\.\.\)/);
  assert.match(explain("python", "EOFError: EOF when reading a line"), /input box/);
  assert.match(explain("javascript", "ReferenceError: nmae is not defined\n    at ./a.js:1:1"), /the name nmae/);
  assert.match(explain("javascript", "TypeError: Cannot read properties of undefined (reading 'x')"), /is undefined/);
});

test("an error it does not know, or no error, says nothing", () => {
  assert.equal(explain("python", "MyOwnError: hello"), "");
  assert.equal(explain("python", ""), "");
  assert.equal(explain("sql", "no such table"), "");
});
