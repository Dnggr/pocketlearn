// The browser lab checker against PocketCode's (lite/server.py). The expected values below were
// produced by server.py's own split_sql / strip_sql_comments and Python's str(float).
// Run: npx -y tsx --test tests/*.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { cellText, compare, containsTest, judgeOutput, judgeRows, pyFloat, splitSql, sqlComplete, sqlToRun } from "../src/lib/labCheck";

test("SQL files split into statements as split_sql does", () => {
  const cases: [string, string[], string[]][] = [
    ["CREATE TABLE t (a TEXT);\nINSERT INTO t VALUES ('x;y'); SELECT 1;\n", ["CREATE TABLE t (a TEXT);", "INSERT INTO t VALUES ('x;y');", "SELECT 1;"], ["CREATE TABLE t (a TEXT);", "INSERT INTO t VALUES ('x;y');", "SELECT 1;"]],
    ["-- a comment; with semicolon\nSELECT 1;\n.tables\nSELECT 2;", ["-- a comment; with semicolon\nSELECT 1;", ".tables", "SELECT 2;"], ["-- a comment; with semicolon\nSELECT 1;", "SELECT 2;"]],
    ["CREATE TRIGGER tr AFTER INSERT ON t BEGIN\n  UPDATE t SET a = 1;\n  DELETE FROM t;\nEND;\nSELECT 3;", ["CREATE TRIGGER tr AFTER INSERT ON t BEGIN\n  UPDATE t SET a = 1;\n  DELETE FROM t;\nEND;", "SELECT 3;"], ["CREATE TRIGGER tr AFTER INSERT ON t BEGIN\n  UPDATE t SET a = 1;\n  DELETE FROM t;\nEND;", "SELECT 3;"]],
    ["/* multi; line */ SELECT \"a;b\" FROM [x;y];\nSELECT 4", ["/* multi; line */ SELECT \"a;b\" FROM [x;y];", "SELECT 4"], ["/* multi; line */ SELECT \"a;b\" FROM [x;y];", "SELECT 4"]],
    ["SELECT 1; -- trailing\n", ["SELECT 1;", "-- trailing"], ["SELECT 1;"]],
    ["-- only a comment\n.headers on\nSELECT 5;", [".headers on", "SELECT 5;"], ["SELECT 5;"]],
    ["CREATE TEMP TRIGGER t2 BEFORE DELETE ON t BEGIN SELECT 1; END; SELECT 6;", ["CREATE TEMP TRIGGER t2 BEFORE DELETE ON t BEGIN SELECT 1; END;", "SELECT 6;"], ["CREATE TEMP TRIGGER t2 BEFORE DELETE ON t BEGIN SELECT 1; END;", "SELECT 6;"]],
  ];
  for (const [text, statements, run] of cases) {
    assert.deepEqual(splitSql(text), statements, text);
    assert.deepEqual(sqlToRun(text), run, text);
  }
  assert.equal(sqlComplete("SELECT 'a;"), false);
  assert.equal(sqlComplete("CREATE TRIGGER t AFTER INSERT ON x BEGIN SELECT 1;"), false);
});

test("floats show as Python's str() shows them", () => {
  assert.equal(pyFloat(2.0), "2.0");
  assert.equal(pyFloat(0.5), "0.5");
  assert.equal(pyFloat(1e+16), "1e+16");
  assert.equal(pyFloat(1.5e-05), "1.5e-05");
  assert.equal(pyFloat(123456789.125), "123456789.125");
  assert.equal(pyFloat(-0), "-0.0");
  assert.equal(pyFloat(0.0001), "0.0001");
  assert.equal(pyFloat(1.2345678901234568e+16), "1.2345678901234568e+16");
  assert.equal(pyFloat(0.3333333333333333), "0.3333333333333333");
  assert.equal(pyFloat(1e+22), "1e+22");
  assert.equal(pyFloat(100.0), "100.0");
});

test("output lines: trailing spaces and blank lines at the end do not count", () => {
  assert.equal(compare("a\nb", "a  \r\nb\n\n\n").same, true);
  assert.deepEqual({ ...compare("a\nb", "a\nc"), expected: [], got: [] }, { same: false, line: 2, kind: "differs", expected: [], got: [] });
  assert.equal(compare("a\nb", "a").kind, "missing");
  assert.equal(compare("a", "a\nb").kind, "extra");
  assert.equal(compare(" a", "a").same, false); // leading spaces count
});

test("a program that fails is not passed, even when its output matches", () => {
  assert.deepEqual(judgeOutput("hi", { kind: "exit", code: 1, stdout: "hi\n", stderr: "  boom\n" }), { pass: false, got: "hi\n", note: "boom" });
  assert.equal(judgeOutput("hi", { kind: "exit", code: 3, stdout: "hi", stderr: "" }).note, "The program ended with error code 3.");
  assert.equal(judgeOutput("hi", { kind: "timeout", stdout: "h", stderr: "" }).pass, false);
});

test("SQL rows compare like Python lists of cell_text values", () => {
  const rows = (r: (bigint | number | string | null)[][]) => ({ kind: "rows" as const, rows: r });
  assert.equal(judgeRows([[1, "a", null]], rows([[BigInt(1), "a", null]])).pass, true);
  assert.equal(judgeRows([[2]], rows([[2.0]])).pass, true); // 2 == 2.0
  assert.equal(judgeRows([["1"]], rows([[BigInt(1)]])).pass, false); // text is not a number
  assert.equal(judgeRows([[2]], rows([[2.0]])).got, "2.0");
  assert.equal(cellText(BigInt("9007199254740993")), "9007199254740993");
  assert.equal(cellText(new Uint8Array(3)), "<3 bytes>");
  assert.match(judgeRows([], { kind: "timeout" }).note, /Still running after 10 seconds.*WITH RECURSIVE/);
  assert.deepEqual(judgeRows([], { kind: "sqlerror", message: "no such table: t" }), { pass: false, got: "", note: "SQLite error: no such table: t" });
});

test("contains tests ignore case and let . match line ends", () => {
  assert.equal(containsTest("for .* in", "FOR x\n in y", "use a loop").pass, true);
  assert.deepEqual(containsTest("while", "for", "use while"), { pass: false, got: "", note: "use while" });
});
