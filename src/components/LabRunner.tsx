"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LabTest } from "@/content/types";
import { compare, diffMessage, type TestResult } from "@/lib/labCheck";
import { checkLab, type RunLang } from "@/lib/labRunner";
import { markDone } from "@/lib/progress";
import { CodeEditor, type EditorHandle } from "./CodeEditor";
import { RunOutput, useRunner } from "./Runner";

// Do a Pocket Lab right on the page: edit the file, Run it with some input, and Check it against
// the lab's tests, all in this browser (see src/lib/labRunner.ts). The starter and the tests come
// from /api/labs/<id>, the same JSON PocketCode downloads: never from src/content, whose labs carry
// their solutions. The code is kept in this browser (localStorage) until the learner resets it.

type AppLab = { id: string; file: string; starter: string; tests: LabTest[] };
type Check = { passed: number; total: number; results: TestResult[]; stopped: boolean };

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
  const [loadError, setLoadError] = useState(false);
  const [tries, setTries] = useState(0);
  const [code, setCode] = useState("");
  const [stdin, setStdin] = useState("");
  const runner = useRunner(lang);
  const { busy, phase, output, sqlOut, help } = runner;
  const [checking, setChecking] = useState(false);
  const [check, setCheck] = useState<Check | null>(null);
  const [undo, setUndo] = useState<string | null>(null);
  const editor = useRef<EditorHandle>(null);
  const summary = useRef<HTMLParagraphElement>(null);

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
      .catch(() => live && setLoadError(true));
    return () => {
      live = false;
    };
  }, [id, tries]);
  // Try again by itself as soon as there is a connection.
  useEffect(() => {
    if (!loadError) return;
    const again = () => (setLoadError(false), setTries((n) => n + 1));
    window.addEventListener("online", again);
    return () => window.removeEventListener("online", again);
  }, [loadError]);

  useEffect(() => {
    if (check && summary.current) summary.current.focus();
  }, [check]);

  const edit = (value: string) => {
    setCode(value);
    setUndo(null);
    if (lab) save(id, value, lab.starter);
  };

  const run = (input = stdin, args: string[] = []) => {
    if (!lab || busy) return;
    setCheck(null);
    void runner.run(code, lab.file, input, args);
  };

  const runCheck = async () => {
    if (!lab) return;
    setCheck(null);
    setChecking(true);
    const controller = runner.begin();
    const result = await checkLab(lang, lab, code, {
      signal: controller.signal,
      onTest: (i) => runner.setPhase(`Checking test ${i + 1} of ${lab.tests.length}…`),
    });
    setCheck(result);
    setChecking(false);
    runner.setBusy(false);
    runner.setPhase("");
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
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="font-bold text-warn">The lab could not be loaded. Check your connection.</p>
          <button type="button" className="btn btn-quiet" onClick={() => (setLoadError(false), setTries((n) => n + 1))}>
            Try again
          </button>
        </div>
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
            <button type="button" className="text-base font-bold underline disabled:opacity-40" onClick={reset} disabled={!lab || busy || code === lab.starter}>
              Reset to starter
            </button>
          </span>
        </div>
        <CodeEditor ref={editor} id="runner-code" lang={lang} value={lab ? code : loadError ? "" : "Loading the lab…"} onChange={edit} onRun={() => run()} readOnly={!lab} />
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
        <button type="button" className="btn btn-quiet" onClick={() => run()} disabled={!lab || busy}>
          <span aria-hidden>▶ </span>
          Run
        </button>
        <button type="button" className="btn" onClick={() => void runCheck()} disabled={!lab || busy}>
          <span aria-hidden>✓ </span>
          Check
        </button>
        {busy && (
          <button type="button" className="btn btn-quiet border-warn text-warn" onClick={runner.stop}>
            <span aria-hidden>■ </span>
          Stop
          </button>
        )}
      </div>

      <p role="status" aria-live="polite" className="min-h-6 text-base text-muted">
        {phase}
      </p>

      <RunOutput busy={busy && !checking} output={output} sqlOut={sqlOut} help={help} />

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
              <TestBox key={i} result={r} onRun={r.stdin !== undefined && !busy ? () => (setStdin(r.stdin ?? ""), run(r.stdin ?? "", r.args ?? [])) : undefined} />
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
