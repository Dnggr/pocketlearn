import type { LabTest } from "@/content/types";
import {
  type ProgramOutcome,
  type RawCell,
  type SqlOutcome,
  type TestResult,
  LAB_MAX_OUTPUT,
  LAB_MAX_STDERR,
  LAB_SECONDS,
  SKIP_STOPPED,
  SKIP_TIMEOUT,
  containsTest,
  judgeOutput,
  judgeRows,
  shown,
  splitSql,
  sqlToRun,
  stripSqlComments,
} from "./labCheck";

// Runs Pocket Lab programs in the browser, each language in a Web Worker (public/runner/*.js), and
// checks them like PocketCode's Check button (see labCheck.ts). Python (Pyodide, about 12 MB) and
// SQLite (sql.js, about 0.7 MB) are downloaded only when Run or Check is first pressed, and their
// worker is kept for the next run; JavaScript gets a fresh worker every run, as Node is a fresh
// process. A program that runs too long, or is stopped, has its worker terminated.

export type RunLang = "python" | "javascript" | "sql";
export const runsInBrowser = (lang: string): lang is RunLang => lang === "python" || lang === "javascript" || lang === "sql";

// Where scripts/copy-runtimes.mjs put the runtimes (set by next.config.ts).
const RUNTIME: Record<RunLang, string> = {
  python: process.env.PYODIDE_URL ?? "",
  sql: process.env.SQLJS_URL ?? "",
  javascript: "",
};
const WORKER: Record<RunLang, { url: string; type: WorkerType }> = {
  python: { url: "/runner/python.js", type: "module" },
  javascript: { url: "/runner/javascript.js", type: "classic" },
  sql: { url: "/runner/sql.js", type: "classic" },
};

const kept: Partial<Record<RunLang, Worker>> = {};

function worker(lang: RunLang) {
  const saved = kept[lang];
  if (saved) return saved;
  const { url, type } = WORKER[lang];
  const w = new Worker(url, { type, name: `pocketlab-${lang}` });
  if (lang !== "javascript") kept[lang] = w;
  return w;
}

function kill(lang: RunLang, w: Worker) {
  w.terminate();
  if (kept[lang] === w) delete kept[lang];
}

export type Hooks = {
  signal?: AbortSignal;
  onReady?: () => void; // the runtime is loaded and the program starts
  onOutput?: (stream: "stdout" | "stderr", text: string) => void;
};

type Message = { type: string; [key: string]: unknown };

// Sends one request and waits for its answer. The time limit starts once the runtime is ready,
// so a slow first download never counts against the program.
function request<T>(lang: RunLang, body: object, hooks: Hooks, answer: (m: Message, out: { stdout: string; stderr: string }) => T | undefined, ended: (kind: "timeout" | "stopped" | "overflow" | "error", out: { stdout: string; stderr: string }, message?: string) => T): Promise<T> {
  return new Promise((resolve) => {
    const w = worker(lang);
    const out = { stdout: "", stderr: "" };
    let timer: ReturnType<typeof setTimeout> | undefined;
    let over = false;
    const finish = (value: T, terminate: boolean) => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      w.onmessage = null;
      w.onerror = null;
      hooks.signal?.removeEventListener("abort", onAbort);
      if (terminate || lang === "javascript") kill(lang, w);
      resolve(value);
    };
    const onAbort = () => finish(ended("stopped", out), true);
    if (hooks.signal?.aborted) return onAbort();
    hooks.signal?.addEventListener("abort", onAbort);
    w.onmessage = (event: MessageEvent<Message>) => {
      const m = event.data;
      if (m.type === "ready") {
        hooks.onReady?.();
        timer = setTimeout(() => finish(ended("timeout", out), true), LAB_SECONDS * 1000);
      } else if (m.type === "out") {
        const stream = m.stream === "stderr" ? "stderr" : "stdout";
        out[stream] += String(m.text);
        hooks.onOutput?.(stream, String(m.text));
      } else if (m.type === "overflow") {
        finish(ended("overflow", out), true);
      } else if (m.type === "error") {
        finish(ended("error", out, String(m.message)), true);
      } else {
        const value = answer(m, out);
        if (value !== undefined) finish(value, m.broken === true);
      }
    };
    w.onerror = (event) => {
      event.preventDefault();
      finish(ended("error", out, event.message || "The runner stopped unexpectedly."), true);
    };
    w.postMessage({ ...body, runtime: RUNTIME[lang] ? new URL(RUNTIME[lang], location.href).href : "" });
  });
}

export function runProgram(lang: "python" | "javascript", program: { code: string; file: string; stdin: string; args: string[] }, hooks: Hooks = {}) {
  return request<ProgramOutcome>(
    lang,
    { type: "run", ...program, maxOutput: LAB_MAX_OUTPUT, maxStderr: LAB_MAX_STDERR },
    hooks,
    (m, out) => (m.type === "exit" ? { kind: "exit", code: Number(m.code), ...out } : undefined),
    (kind, out, message) => (kind === "error" ? { kind, message: message ?? "" } : { kind, ...out }),
  );
}

export type SqlRunResult = { sql: string; columns?: string[]; rows?: RawCell[][]; more?: boolean; changes?: number; error?: string; note?: string };
export type SqlRunOutcome = { kind: "results"; results: SqlRunResult[] } | { kind: "timeout" | "stopped" } | { kind: "error"; message: string };

// Run: every statement on a fresh database, with what each one gives.
export function runSql(code: string, hooks: Hooks = {}) {
  const statements = splitSql(code).filter((s) => stripSqlComments(s));
  return request<SqlRunOutcome>(
    "sql",
    { type: "run", statements },
    hooks,
    (m) => (m.type === "results" ? { kind: "results", results: m.results as SqlRunResult[] } : undefined),
    (kind, _out, message) => (kind === "error" || kind === "overflow" ? { kind: "error", message: message ?? "" } : { kind }),
  );
}

function sqlTest(code: string, query: string, hooks: Hooks) {
  return request<SqlOutcome>(
    "sql",
    { type: "check", statements: sqlToRun(code), query },
    hooks,
    (m) => (m.type === "rows" ? { kind: "rows", rows: m.rows as RawCell[][] } : m.type === "sqlerror" ? { kind: "sqlerror", message: String(m.message) } : undefined),
    (kind, _out, message) => (kind === "error" || kind === "overflow" ? { kind: "error", message: message ?? "" } : { kind }),
  );
}

// check_lab: every test in order. After a test that ran too long, or a Stop, the rest are not run.
export async function checkLab(lang: RunLang, lab: { file: string; tests: LabTest[] }, code: string, hooks: Hooks & { onTest?: (index: number) => void } = {}) {
  const results: TestResult[] = [];
  let skip = "";
  for (const [index, test] of lab.tests.entries()) {
    hooks.onTest?.(index);
    let result: Pick<TestResult, "pass" | "got" | "note" | "skipped">;
    if (skip) {
      result = { pass: false, got: "", note: skip, skipped: true };
    } else if ("contains" in test) {
      result = containsTest(test.contains, code, test.hint);
    } else if ("query" in test) {
      const outcome = await sqlTest(code, test.query, hooks);
      if (outcome.kind === "timeout") skip = SKIP_TIMEOUT;
      if (outcome.kind === "stopped") skip = SKIP_STOPPED;
      result = judgeRows(test.rows, outcome);
    } else if (lang === "sql") {
      result = { pass: false, got: "", note: "This test needs PocketCode." };
    } else {
      const outcome = await runProgram(lang, { code, file: lab.file, stdin: test.stdin ?? "", args: test.args ?? [] }, hooks);
      if (outcome.kind === "timeout") skip = SKIP_TIMEOUT;
      if (outcome.kind === "stopped") skip = SKIP_STOPPED;
      result = judgeOutput(test.stdout, outcome);
    }
    results.push({ ...shown(test), ...result });
  }
  return { passed: results.filter((r) => r.pass).length, total: results.length, results, stopped: !!hooks.signal?.aborted };
}
