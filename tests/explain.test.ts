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

test("the usual mistakes get their own words, not a general or a wrong hint", () => {
  const python: [string, RegExp][] = [
    ["NameError: name 'true' is not defined. Did you mean: 'True'?", /start with a capital/],
    ["NameError: name 'Print' is not defined. Did you mean: 'print'?", /write print, not Print/],
    ["TypeError: 'NoneType' object is not subscriptable", /None: nothing/],
    ["AttributeError: 'NoneType' object has no attribute 'append'", /None: nothing/],
    ["TypeError: f() takes 1 positional argument but 2 were given", /too many values/],
    ["TypeError: 'int' object is not iterable", /range/],
    ["TypeError: can only concatenate list (not \"int\") to list", /append/],
    ["json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)", /not correct JSON/],
    ["SyntaxError: invalid character '\u201c' (U+201C)", /straight quotes/],
    ['  File "main.py", line 3\n    else if x:\n         ^^\nSyntaxError: expected \':\'', /elif/],
    ['  File "main.py", line 2\n    x++\n       ^\nSyntaxError: invalid syntax', /\+= 1/],
    ['  File "main.py", line 1\n    if a && b:\n         ^\nSyntaxError: invalid syntax', /and, or/],
    ['  File "main.py", line 1\n    if a > 1\n            ^\nSyntaxError: expected \':\'', /colon/],
  ];
  const javascript: [string, RegExp][] = [
    ["SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)", /The program is fine/],
    ["SyntaxError: Identifier 'a' has already been declared", /made twice/],
    ["TypeError: 5 is not iterable", /Object\.keys/],
    ["ReferenceError: print is not defined", /console\.log/],
    ["ReferenceError: True is not defined", /true, false/],
  ];
  for (const [text, words] of python) assert.match(explain("python", text), words, text);
  for (const [text, words] of javascript) assert.match(explain("javascript", text), words, text);
});

test("an error it does not know, or no error, says nothing", () => {
  assert.equal(explain("python", "MyOwnError: hello"), "");
  assert.equal(explain("python", ""), "");
  assert.equal(explain("sql", "no such table"), "");
});
