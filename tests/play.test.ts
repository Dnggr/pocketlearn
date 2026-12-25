import assert from "node:assert/strict";
import { test } from "node:test";
import type { Block } from "../src/content/types";
import { tryable } from "../src/lib/play";

const sql = (code: string): Block => ({ code, lang: "sql" });

test("Try it brings the lesson's tables, and takes a trigger whole", () => {
  const blocks = [
    sql("CREATE TABLE items (name TEXT, price INTEGER);\nCREATE TABLE log (name TEXT);\nINSERT INTO items VALUES ('egg', 9);\nSELECT * FROM items;"),
    sql("CREATE TRIGGER note AFTER UPDATE ON items BEGIN\n  INSERT INTO log VALUES (NEW.name);\nEND;\nUPDATE items SET price = 10;"),
    sql("UPDATE items SET price = 11;\nSELECT * FROM log;"),
  ];
  assert.equal(
    tryable(blocks, 2),
    "CREATE TABLE items (name TEXT, price INTEGER);\nCREATE TABLE log (name TEXT);\nINSERT INTO items VALUES ('egg', 9);\nCREATE TRIGGER note AFTER UPDATE ON items BEGIN\n  INSERT INTO log VALUES (NEW.name);\nEND;\n\nUPDATE items SET price = 11;\nSELECT * FROM log;",
  );
});

test("an example that is not a program, or needs a web page, has no Try it", () => {
  assert.equal(tryable([{ code: "x", lang: "python", plain: true }], 0), undefined);
  assert.equal(tryable([{ code: "document.title", lang: "javascript" }], 0), undefined);
  assert.equal(tryable([{ code: "echo hi", lang: "shell" }], 0), undefined);
});
