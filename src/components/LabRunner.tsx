"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { LabTest } from "@/content/types";
import { compare, diffMessage, pyFloat, type RawCell, type TestResult } from "@/lib/labCheck";
import { checkLab, runProgram, runSql, type RunLang, type SqlRunResult } from "@/lib/labRunner";
import { markDone } from "@/lib/progress";

// Do a Pocket Lab right on the page: edit the file, Run it with some input, and Check it against
// the lab's tests, all in this browser (see src/lib/labRunner.ts). The starter and the tests come
// from /api/labs/<id>, the same JSON PocketCode downloads: never from src/content, whose labs carry
// their solutions. The code is kept in this browser (localStorage) until the learner resets it.

type AppLab = { id: string; file: string; starter: string; tests: LabTest[] };
type Chunk = { stream: "stdout" | "stderr" | "note"; text: string };
type Check = { passed: number; total: number; results: TestResult[]; stopped: boolean };

const LOADING: Record<RunLang, string> = {
  python: "Starting Python… The first time it downloads about 12 MB; after that it is quick.",
  javascript: "Starting…",
  sql: "Starting SQLite…",
};
const MAX_SHOWN = 200_000; // characters of output kept on screen

const storageKey = (id: string) => `pocketlab-code:${id}`;
const readSaved = (id: string) => {
  try {
    return localStorage.getItem(storageKey(id));
  } catch {
    return null;
  }
};
const save = (id: string, code: string, starter: string) => {
  try {
    if (code === starter) localStorage.removeItem(storageKey(id));
    else localStorage.setItem(storageKey(id), code);
  } catch {
    // Private mode or full storage: the code just is not kept.
  }
};

export function LabRunner({ id, lang, next }: { id: string; lang: RunLang; next?: { id: string; title: string } }) {
  const [lab, setLab] = useState<AppLab | null>(null);
  const [loadError, setLoadError] = useState("");
  const [code, setCode] = useState("");
  const [stdin, setStdin] = useState("");
  const [busy, setBusy] = useState<"" | "run" | "check">("");
  const [phase, setPhase] = useState("");
  const [output, setOutput] = useState<Chunk[] | null>(null);
  const [sqlOut, setSqlOut] = useState<SqlRunResult[] | null>(null);
  const [check, setCheck] = useState<Check | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  const stop = useRef<AbortController | null>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const escaped = useRef(false);
  const summary = useRef<HTMLParagraphElement>(null);
  const indent = lang === "python" ? "    " : "  ";

  useEffect(() => {
    let live = true;
    fetch(`/api/labs/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<AppLab>;
      })
      .then((data) => {
        if (!live) return;
        setLab(data);
        setCode(readSaved(id) ?? data.starter);
      })
      .catch(() => live && setLoadError("The lab's tests could not be loaded. Check your connection and reload the page."));
    return () => {
      live = false;
      stop.current?.abort();
    };
  }, [id]);

  useEffect(() => {
    if (check && summary.current) summary.current.focus();
  }, [check]);

  const edit = (value: string) => {
    setCode(value);
    setUndo(null);
    if (lab) save(id, value, lab.starter);
  };

  // Types text at the cursor through the browser, so Undo still works; otherwise sets the value.
  const insert = (text: string, from?: number, to?: number) => {
    const area = editor.current;
    if (!area) return;
    if (from !== undefined && to !== undefined) area.setSelectionRange(from, to);
    if (!document.execCommand?.("insertText", false, text)) {
      const start = area.selectionStart;
      const value = area.value.slice(0, start) + text + area.value.slice(area.selectionEnd);
      edit(value);
      requestAnimationFrame(() => area.setSelectionRange(start + text.length, start + text.length));
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const area = e.currentTarget;
    if (e.key === "Escape") {
      escaped.current = true;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!busy) void run();
      return;
    }
    if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Esc, then Tab, leaves the editor: Tab is not a trap.
      if (escaped.current) {
        escaped.current = false;
        return;
      }
      e.preventDefault();
      const { value, selectionStart: start, selectionEnd: end } = area;
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      if (!e.shiftKey && start === end) return insert(indent);
      // Indent or unindent every line the selection touches.
      const block = value.slice(lineStart, end);
      const lines = block.split("\n");
      const changed = lines.map((l) => (e.shiftKey ? l.replace(new RegExp(`^( {1,${indent.length}}|\\t)`), "") : indent + l)).join("\n");
      if (changed === block) return;
      insert(changed, lineStart, end);
      requestAnimationFrame(() => area.setSelectionRange(lineStart, lineStart + changed.length));
      return;
    }
    escaped.current = false;
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Keep the line's indentation, one more after a ":" (Python) or an opening bracket.
      const { value, selectionStart: start } = area;
      const line = value.slice(value.lastIndexOf("\n", start - 1) + 1, start);
      const lead = line.match(/^[ \t]*/)?.[0] ?? "";
      const more = lang === "python" ? /:\s*(#.*)?$/.test(line) : /[{[(]\s*$/.test(line);
      e.preventDefault();
      insert("\n" + lead + (more ? indent : ""));
    }
  };

  const begin = (kind: "run" | "check") => {
    stop.current?.abort();
    const controller = new AbortController();
    stop.current = controller;
    setBusy(kind);
    setCheck(null);
    setOutput(null);
    setSqlOut(null);
    setPhase(LOADING[lang]);
    return controller;
  };

  const append = (stream: Chunk["stream"], text: string) =>
    setOutput((list) => {
      const chunks = list ? [...list] : [];
      const last = chunks[chunks.length - 1];
      if (last && last.stream === stream) chunks[chunks.length - 1] = { stream, text: (last.text + text).slice(-MAX_SHOWN) };
      else chunks.push({ stream, text });
      return chunks;
    });

  const run = async (input = stdin, args: string[] = []) => {
    if (!lab) return;
    const controller = begin("run");
    const hooks = { signal: controller.signal, onReady: () => setPhase("Running…") };
    if (lang === "sql") {
      const outcome = await runSql(code, hooks);
      if (outcome.kind === "results") {
        setSqlOut(outcome.results);
        setPhase(outcome.results.some((r) => r.error) ? "Stopped at an error." : "Done.");
      } else {
        setOutput([{ stream: "note", text: outcome.kind === "error" ? outcome.message : outcome.kind === "timeout" ? "Still running after 10 seconds, so it was stopped." : "Stopped." }]);
        setPhase(outcome.kind === "stopped" ? "Stopped." : "Not finished.");
      }
    } else {
      setOutput([]);
      const outcome = await runProgram(lang, { code, file: lab.file, stdin: input, args }, { ...hooks, onOutput: append });
      if (outcome.kind === "exit") {
        setPhase(outcome.code === 0 ? "Finished." : `Ended with error code ${outcome.code}.`);
      } else {
        const note = {
          timeout: "Still running after 10 seconds, so it was stopped. Is there a loop that never ends, or an input() with no input left?",
          stopped: "Stopped.",
          overflow: "Stopped: the program printed more than 1 MB. Is there a loop that never ends?",
          error: outcome.kind === "error" ? outcome.message : "",
        }[outcome.kind];
        append("note", (outcome.kind === "error" ? "" : "\n") + note);
        setPhase(outcome.kind === "stopped" ? "Stopped." : "Not finished.");
      }
    }
    setBusy("");
  };

  const runCheck = async () => {
    if (!lab) return;
    const controller = begin("check");
    const result = await checkLab(lang, lab, code, {
      signal: controller.signal,
      onTest: (i) => setPhase(`Checking test ${i + 1} of ${lab.tests.length}…`),
    });
    setCheck(result);
    setBusy("");
    setPhase("");
    if (result.passed === result.total && !result.stopped) {
      markDone(`lab/${id}`);
      window.dispatchEvent(new CustomEvent("pocketlab:solved", { detail: id }));
    }
  };

  const reset = () => {
    if (!lab) return;
    const before = code;
    edit(lab.starter);
    setUndo(before);
    editor.current?.focus();
  };

  const all = check && check.passed === check.total && !check.stopped;

  return (
    <section aria-labelledby="runner-title" className="card space-y-4 p-4 sm:p-5">
      <div>
        <h2 id="runner-title" className="text-3xl">
          Do it here
        </h2>
        <p className="mt-1 text-base text-muted">
          Write your code, <strong className="text-ink">Run</strong> it, then <strong className="text-ink">Check</strong> runs every test. It all runs in this browser.
        </p>
      </div>

      {loadError && (
        <p role="alert" className="font-bold text-warn">
          {loadError}
        </p>
      )}

      <div>
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="runner-code" className="font-bold">
            Your code: <span className="font-mono">{lab?.file ?? ""}</span>
          </label>
          <span className="flex items-center gap-3">
            {undo !== null && (
              <button type="button" className="text-base font-bold underline" onClick={() => (edit(undo), editor.current?.focus())}>
                Undo reset
              </button>
            )}
            <button type="button" className="text-base font-bold underline disabled:opacity-40" onClick={reset} disabled={!lab || !!busy || code === lab.starter}>
              Reset to starter
            </button>
          </span>
        </div>
        <textarea
          id="runner-code"
          ref={editor}
          value={lab ? code : "Loading the lab…"}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={onKey}
          onFocus={() => (escaped.current = false)}
          readOnly={!lab}
          aria-describedby="runner-keys"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          rows={Math.min(22, Math.max(10, code.split("\n").length + 1))}
          className="block w-full resize-y rounded-md border-[1.5px] border-line bg-[var(--code-bg)] p-3 font-mono text-base leading-snug text-[var(--code-ink)] [tab-size:4]"
        />
        <p id="runner-keys" className="mt-1 text-sm text-muted">
          Tab indents. To leave the editor with the keyboard, press Esc, then Tab. Ctrl+Enter runs.
        </p>
      </div>

      {lang !== "sql" && (
        <div>
          <label htmlFor="runner-stdin" className="font-bold">
            Input for Run
          </label>
          <p id="runner-stdin-help" className="text-sm text-muted">
            What your program reads, one line per line. Check uses each test&apos;s own input.
          </p>
          <textarea
            id="runner-stdin"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            aria-describedby="runner-stdin-help"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={3}
            className="mt-1 block w-full resize-y rounded-md border-[1.5px] border-line bg-panel p-2 font-mono text-base"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-quiet" onClick={() => void run()} disabled={!lab || !!busy}>
          <span aria-hidden>▶ </span>
          Run
        </button>
        <button type="button" className="btn" onClick={() => void runCheck()} disabled={!lab || !!busy}>
          <span aria-hidden>✓ </span>
          Check
        </button>
        {busy && (
          <button type="button" className="btn btn-quiet border-warn text-warn" onClick={() => stop.current?.abort()}>
            <span aria-hidden>■ </span>
          Stop
          </button>
        )}
      </div>

      <p role="status" aria-live="polite" className="min-h-6 text-base text-muted">
        {phase}
      </p>

      {output && (output.length > 0 || busy === "run") && (
        <div>
          <p className="mb-1 font-bold">Output</p>
          <pre aria-label="Output" tabIndex={0} className="max-h-96 overflow-auto rounded-md bg-[var(--code-bg)] p-3 font-mono text-sm whitespace-pre text-[var(--code-ink)]">
            {output.map((c, i) =>
              c.stream === "stdout" ? (
                <span key={i}>{c.text}</span>
              ) : (
                <span key={i} className={c.stream === "stderr" ? "text-[#ff9a90]" : "text-[#9aa2b4] italic"}>
                  {c.text}
                </span>
              ),
            )}
            {output.length === 0 && <span className="text-[#9aa2b4] italic">{busy ? "" : "(no output)"}</span>}
          </pre>
        </div>
      )}

      {sqlOut && <SqlResults results={sqlOut} />}

      {check && (
        <div className="space-y-3">
          <p ref={summary} id="runner-summary" tabIndex={-1} className="font-display text-2xl font-bold">
            <span className={`led ${all ? "led-on" : ""} mr-2 align-middle ring-2 ring-ink`} aria-hidden />
            {check.stopped ? "Stopped: " : ""}
            {check.passed} of {check.total} tests pass
          </p>
          {all && (
            <p className="pop">
              Every test passes. Well done! It is saved as solved.{" "}
              {next && (
                <Link href={`/labs/${next.id}`} className="font-bold underline">
                  Next lab: {next.title}
                </Link>
              )}
            </p>
          )}
          <ol className="space-y-3">
            {check.results.map((r, i) => (
              <TestBox key={i} result={r} onRun={r.stdin !== undefined && !busy ? () => (setStdin(r.stdin ?? ""), void run(r.stdin ?? "", r.args ?? [])) : undefined} />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

function TestBox({ result: r, onRun }: { result: TestResult; onRun?: () => void }) {
  const mark = r.pass ? "✓" : r.skipped ? "–" : "✗";
  const state = r.pass ? "passes" : r.skipped ? "not run" : "fails";
  return (
    <li className={`rounded-lg border-2 bg-surface p-3 ${r.pass ? "border-line" : "border-ink"}`}>
      <p className="font-bold">
        <span aria-hidden>{mark} </span>
        {r.name}
        <span className="sr-only"> ({state})</span>
      </p>
      {r.skipped && <p className="mt-1 text-muted">{r.note}</p>}
      {!r.pass && !r.skipped && (
        <div className="mt-2 space-y-2">
          {!!r.stdin && (
            <div>
              <p className="text-sm text-muted">Input</p>
              <pre className="overflow-x-auto rounded bg-panel p-2 font-mono text-sm">{r.stdin}</pre>
            </div>
          )}
          {!!r.args?.length && (
            <p className="text-sm">
              <span className="text-muted">Arguments:</span> <code className="font-mono">{r.args.join(" ")}</code>
            </p>
          )}
          {r.expected !== undefined && <Diff expected={r.expected} got={r.got} />}
          {r.note && <pre className="overflow-x-auto rounded border-[1.5px] border-warn p-2 font-mono text-sm whitespace-pre-wrap text-warn">{r.note}</pre>}
          {onRun && (
            <button type="button" className="btn btn-quiet text-base" onClick={onRun}>
              Run with this input
            </button>
          )}
        </div>
      )}
    </li>
  );
}

// Expected and actual output line by line, the first line that differs marked in both (as in PocketCode).
function Diff({ expected, got }: { expected: string; got: string }) {
  const d = compare(expected, got);
  const column = (title: string, lines: string[]) => (
    <div className="min-w-0">
      <p className="text-sm text-muted">{title}</p>
      <div className="mt-1 overflow-x-auto rounded bg-panel p-2 font-mono text-sm">
        {lines.length === 0 && <span className="text-muted">(nothing)</span>}
        {lines.map((text, i) => (
          <div key={i} className={`flex gap-3 whitespace-pre ${i + 1 === d.line ? "rounded-sm bg-[color-mix(in_srgb,var(--warn)_18%,transparent)] font-bold" : ""}`}>
            <span className="w-6 shrink-0 text-right text-muted select-none">{i + 1}</span>
            <span>{text === "" ? "⏎" : text}</span>
            {i + 1 === d.line && <span className="sr-only">(first difference)</span>}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-2">
      {!d.same && <p className="font-bold">{diffMessage(d)}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {column("Expected", d.expected)}
        {column("Your program gave", d.got)}
      </div>
    </div>
  );
}

const cell = (c: RawCell) => (c === null ? "NULL" : typeof c === "number" ? pyFloat(c) : c instanceof Uint8Array ? `<${c.length} bytes>` : String(c));

function SqlResults({ results }: { results: SqlRunResult[] }) {
  if (!results.length) return <p className="text-muted">Nothing to run yet: the file has no statements.</p>;
  return (
    <div className="space-y-3">
      <p className="font-bold">What each statement gave (on a fresh, empty database)</p>
      {results.map((r, i) => (
        <div key={i} className="rounded-md border-[1.5px] border-line p-2">
          <pre className="overflow-x-auto font-mono text-sm whitespace-pre-wrap text-muted">{r.sql}</pre>
          {r.error && <p className="mt-1 font-mono text-sm text-warn">SQLite error: {r.error}</p>}
          {r.note && <p className="mt-1 text-sm text-muted">{r.note}</p>}
          {r.columns && r.columns.length > 0 && (
            <div className="mt-1 overflow-x-auto">
              <table className="font-mono text-sm">
                <thead>
                  <tr>
                    {r.columns.map((c, j) => (
                      <th key={j} scope="col" className="border-b border-line px-2 py-1 text-left">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {r.rows?.map((row, j) => (
                    <tr key={j}>
                      {row.map((c, k) => (
                        <td key={k} className={`px-2 py-0.5 whitespace-pre ${c === null ? "text-muted" : ""}`}>
                          {cell(c)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {r.rows?.length === 0 && <p className="text-sm text-muted">(no rows)</p>}
              {r.more && <p className="text-sm text-muted">Only the first 200 rows are shown.</p>}
            </div>
          )}
          {r.columns && r.columns.length === 0 && !!r.changes && <p className="mt-1 text-sm">{r.changes === 1 ? "1 row changed" : `${r.changes} rows changed`}</p>}
        </div>
      ))}
    </div>
  );
}
