import type { LabTest } from "@/content/types";

// How a Pocket Lab's tests are judged, ported from PocketCode's checker (lite/server.py:
// check_lab, run_lab_test, sql_lab_test, output_lines, split_sql, cell_text) and its result view
// (lite/web/labdiff.js), so a lab passes in the browser exactly when it passes in PocketCode.
// Only the comparing lives here; src/lib/labRunner.ts runs the programs in Web Workers.

export const LAB_SECONDS = 10; // longest one test may run
export const LAB_MAX_OUTPUT = 1024 * 1024; // bytes of output read per test
export const LAB_MAX_STDERR = 64 * 1024;

// ---- Output (stdout tests) ----

// Spaces at line ends and empty lines at the end do not count.
export function outputLines(text: string) {
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""));
  while (lines.length && !lines[lines.length - 1]) lines.pop();
  return lines;
}

export type Diff = { same: boolean; line: number; kind: "" | "missing" | "extra" | "differs"; expected: string[]; got: string[] };

export function compare(expected: string, got: string): Diff {
  const want = outputLines(expected);
  const have = outputLines(got);
  const n = Math.max(want.length, have.length);
  for (let i = 0; i < n; i++) {
    if (i >= have.length) return { same: false, line: i + 1, kind: "missing", expected: want, got: have };
    if (i >= want.length) return { same: false, line: i + 1, kind: "extra", expected: want, got: have };
    if (want[i] !== have[i]) return { same: false, line: i + 1, kind: "differs", expected: want, got: have };
  }
  return { same: true, line: 0, kind: "", expected: want, got: have };
}

export function diffMessage(diff: Diff) {
  if (diff.kind === "missing") return `Line ${diff.line} is missing: your program stopped printing too early.`;
  if (diff.kind === "extra") return `Line ${diff.line} is extra: your program printed more than expected.`;
  if (diff.kind === "differs") return `Line ${diff.line} is different.`;
  return "";
}

// ---- One test's result, shaped like the server's ----

export type TestResult = {
  name: string;
  pass: boolean;
  got: string;
  note: string;
  skipped?: boolean;
  stdin?: string;
  args?: string[];
  expected?: string;
};

// What running a program gave (see labRunner.ts).
export type ProgramOutcome =
  | { kind: "exit"; code: number; stdout: string; stderr: string }
  | { kind: "timeout" | "stopped" | "overflow"; stdout: string; stderr: string }
  | { kind: "error"; message: string };

export const TIMEOUT_NOTE = `Still running after ${LAB_SECONDS} seconds. Is there a loop that never ends, or an input() too many?`;
export const SQL_TIMEOUT_NOTE = `Still running after ${LAB_SECONDS} seconds. Does a WITH RECURSIVE have a WHERE that ends it? Does every JOIN have its ON?`;
export const OVERFLOW_NOTE = "The program printed far more than expected. Is there a loop that never ends?";
export const SKIP_TIMEOUT = "Not run: the test before it ran too long.";
export const SKIP_STOPPED = "Not run: the check was stopped.";

// run_lab_test's verdict on one program run.
export function judgeOutput(expected: string, outcome: ProgramOutcome): { pass: boolean; got: string; note: string } {
  if (outcome.kind === "error") return { pass: false, got: "", note: outcome.message };
  if (outcome.kind !== "exit") return { pass: false, got: outcome.stdout.slice(0, 2000), note: { timeout: TIMEOUT_NOTE, stopped: "Stopped.", overflow: OVERFLOW_NOTE }[outcome.kind] };
  let pass = compare(expected, outcome.stdout).same;
  let note = "";
  if (outcome.code !== 0) {
    pass = false;
    note = outcome.stderr.trim().slice(-1500) || `The program ended with error code ${outcome.code}.`;
  }
  return { pass, got: outcome.stdout.slice(0, 20000), note };
}

// ---- contains tests ----

// Python's re.search(pattern, text, re.I | re.S). The patterns the labs use are written in the
// syntax both share; one that only Python understands is reported, not silently passed.
export function containsTest(pattern: string, code: string, hint: string) {
  let re: RegExp;
  try {
    re = new RegExp(pattern, "is");
  } catch {
    return { pass: false, got: "", note: "This test cannot be checked in the browser. Check it in PocketCode." };
  }
  const ok = re.test(code.replace(/^﻿/, ""));
  return { pass: ok, got: "", note: ok ? "" : hint };
}

// ---- SQL ----

// A port of SQLite's sqlite3_complete() (src/complete.c), which Python's
// sqlite3.complete_statement() calls: is this text one or more whole statements?
const Tk = { SEMI: 0, WS: 1, OTHER: 2, EXPLAIN: 3, CREATE: 4, TEMP: 5, TRIGGER: 6, END: 7 } as const;
type Tk = (typeof Tk)[keyof typeof Tk];
const TRANS = [
  /* 0 INVALID */ [1, 0, 2, 3, 4, 2, 2, 2],
  /* 1   START */ [1, 1, 2, 3, 4, 2, 2, 2],
  /* 2  NORMAL */ [1, 2, 2, 2, 2, 2, 2, 2],
  /* 3 EXPLAIN */ [1, 3, 3, 2, 4, 2, 2, 2],
  /* 4  CREATE */ [1, 4, 2, 2, 2, 4, 5, 2],
  /* 5 TRIGGER */ [6, 5, 5, 5, 5, 5, 5, 5],
  /* 6    SEMI */ [6, 6, 5, 5, 5, 5, 5, 7],
  /* 7     END */ [1, 7, 5, 5, 5, 5, 5, 5],
];
const isIdChar = (c: string) => /[A-Za-z0-9_$]/.test(c) || c.charCodeAt(0) >= 0x80;
const KEYWORDS: Record<string, Tk> = { create: Tk.CREATE, trigger: Tk.TRIGGER, temp: Tk.TEMP, temporary: Tk.TEMP, end: Tk.END, explain: Tk.EXPLAIN };

export function sqlComplete(sql: string) {
  let state = 0;
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    let token: Tk;
    if (c === ";") {
      token = Tk.SEMI;
      i++;
    } else if (" \r\t\n\f".includes(c)) {
      token = Tk.WS;
      i++;
    } else if (c === "/" && sql[i + 1] === "*") {
      const end = sql.indexOf("*/", i + 2);
      if (end < 0) return false;
      i = end + 2;
      token = Tk.WS;
    } else if (c === "-" && sql[i + 1] === "-") {
      const end = sql.indexOf("\n", i);
      if (end < 0) return state === 1;
      i = end + 1;
      token = Tk.WS;
    } else if (c === "[" || c === "`" || c === '"' || c === "'") {
      const end = sql.indexOf(c === "[" ? "]" : c, i + 1);
      if (end < 0) return false;
      i = end + 1;
      token = Tk.OTHER;
    } else if (isIdChar(c)) {
      let j = i;
      while (j < sql.length && isIdChar(sql[j])) j++;
      token = KEYWORDS[sql.slice(i, j).toLowerCase()] ?? Tk.OTHER;
      i = j;
    } else {
      token = Tk.OTHER;
      i++;
    }
    state = TRANS[state][token];
  }
  return state === 1;
}

// Python's str.splitlines(keepends=True).
const splitLinesKeep = (text: string) => text.match(/[^\n\r\v\f\x1c-\x1e\x85\u2028\u2029]*(?:\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]|$)/g)?.filter((l) => l !== "") ?? [];

// split_sql: statements in order; a line starting with a dot (.tables) between statements is one on its own.
export function splitSql(text: string) {
  const statements: string[] = [];
  let current = "";
  for (const line of splitLinesKeep(text)) {
    // Comments before a dot command are not a statement: without this, both and everything up to
    // the next semicolon would count as one.
    if (line.trimStart().startsWith(".") && !stripSqlComments(current)) {
      statements.push(line.trim());
      current = "";
      continue;
    }
    const pieces = line.split(";");
    pieces.forEach((piece, index) => {
      const last = index === pieces.length - 1;
      current += piece + (last ? "" : ";");
      if (!last && sqlComplete(current)) {
        if (current.trim()) statements.push(current.trim());
        current = "";
      }
    });
  }
  if (current.trim()) statements.push(current.trim());
  return statements;
}

export function stripSqlComments(statement: string) {
  const text = statement.replace(/\/\*[\s\S]*?\*\//g, " ");
  return text
    .split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .trim();
}

// The statements sql_lab_test runs: no dot commands, nothing that is only comments.
export const sqlToRun = (text: string) =>
  splitSql(text).filter((s) => {
    const bare = stripSqlComments(s);
    return bare && !bare.startsWith(".");
  });

// A cell as sql.js gives it (with useBigInt: integers are BigInt, reals are numbers).
export type RawCell = null | bigint | number | string | Uint8Array;
export type Cell = null | number | string;

const MAX_CELL = 2000;

// Python's str() of a float, which shows 2.0 where JavaScript shows 2.
export function pyFloat(x: number) {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
  const [digits, exp] = x.toExponential().split("e");
  const e = Number(exp);
  const mantissa = digits.replace(".", "").replace("-", "");
  const sign = x < 0 ? "-" : "";
  if (e < -4 || e >= 16) {
    const m = mantissa.length > 1 ? `${mantissa[0]}.${mantissa.slice(1)}` : mantissa;
    return `${sign}${m}e${e < 0 ? "-" : "+"}${String(Math.abs(e)).padStart(2, "0")}`;
  }
  if (e < 0) return `${sign}0.${"0".repeat(-e - 1)}${mantissa}`;
  const whole = mantissa.slice(0, e + 1).padEnd(e + 1, "0");
  return `${sign}${whole}.${mantissa.slice(e + 1) || "0"}`;
}

// cell_text: how the server turns a value into JSON before comparing.
export function cellText(value: RawCell | boolean | undefined): Cell {
  if (value === null || value === undefined) return null;
  if (value instanceof Uint8Array) return `<${value.length} bytes>`;
  // Past 2**53 the page's numbers lose digits: the server sends those as text.
  if (typeof value === "bigint") return Number.isSafeInteger(Number(value)) ? Number(value) : String(value);
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : pyFloat(value);
  const chars = [...value];
  return chars.length > MAX_CELL ? `${chars.slice(0, MAX_CELL).join("")} … (${chars.length} characters in all)` : value;
}

// Python's list equality on cell_text values: numbers equal numbers (1 == 1.0), text equals text.
const cellEqual = (a: Cell, b: Cell) => (a === null || b === null ? a === b : typeof a === typeof b && a === b);
export const rowsEqual = (a: Cell[][], b: Cell[][]) => a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((c, j) => cellEqual(c, b[i][j])));

// " | ".join("NULL" if c is None else str(c)): the raw cells, so a REAL shows as 2.0 like Python.
const showCell = (c: RawCell | Cell) =>
  c === null ? "NULL" : typeof c === "number" ? pyFloat(c) : c instanceof Uint8Array ? `b'…'` : typeof c === "bigint" ? String(c) : c;
export const showRows = (rows: RawCell[][]) => rows.map((row) => row.map(showCell).join(" | ")).join("\n");
// The expected rows come from JSON, where 2.0 and 2 are the same number: whole numbers show as ints.
export const showExpected = (rows: Cell[][]) => rows.map((row) => row.map((c) => (c === null ? "NULL" : typeof c === "number" && Number.isInteger(c) ? String(c) : typeof c === "number" ? pyFloat(c) : c)).join(" | ")).join("\n");

export type SqlOutcome = { kind: "rows"; rows: RawCell[][] } | { kind: "sqlerror"; message: string } | { kind: "timeout" | "stopped" } | { kind: "error"; message: string };

export function judgeRows(expectedRows: Cell[][], outcome: SqlOutcome) {
  if (outcome.kind === "sqlerror") return { pass: false, got: "", note: `SQLite error: ${outcome.message}` };
  // The server's progress handler interrupts a statement that runs too long.
  if (outcome.kind === "error") return { pass: false, got: "", note: outcome.message };
  if (outcome.kind !== "rows") return { pass: false, got: "", note: outcome.kind === "timeout" ? SQL_TIMEOUT_NOTE : "Stopped." };
  const rows = outcome.rows.map((row) => row.map(cellText));
  const expected = expectedRows.map((row) => row.map((c) => cellText(c)));
  return { pass: rowsEqual(rows, expected), got: showRows(outcome.rows), note: "" };
}

// The fields of each test the server echoes back with its result.
export function shown(test: LabTest): Pick<TestResult, "name" | "stdin" | "args" | "expected"> {
  if ("stdout" in test) return { name: test.name, stdin: test.stdin ?? "", args: test.args ?? [], expected: test.stdout };
  if ("rows" in test) return { name: test.name, expected: showExpected(test.rows) };
  return { name: test.name };
}
