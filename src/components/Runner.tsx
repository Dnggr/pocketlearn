"use client";
import { useEffect, useRef, useState } from "react";
import { pyFloat, type RawCell } from "@/lib/labCheck";
import { explain } from "@/lib/explain";
import { runProgram, runSql, type RunLang, type SqlRunResult } from "@/lib/labRunner";

// Running a program in this browser and showing what it prints: shared by the lab pages
// (LabRunner) and the playground (Playground).
type Chunk = { stream: "stdout" | "stderr" | "note"; text: string };

const LOADING: Record<RunLang, string> = {
  python: "Starting Python… The first time it downloads about 12 MB; after that it is quick.",
  javascript: "Starting…",
  sql: "Starting SQLite…",
};
const MAX_SHOWN = 200_000; // characters of output kept on screen

export function useRunner(lang: RunLang) {
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("");
  const [output, setOutput] = useState<Chunk[] | null>(null);
  const [sqlOut, setSqlOut] = useState<SqlRunResult[] | null>(null);
  const [help, setHelp] = useState(""); // an error, in plain words
  const stop = useRef<AbortController | null>(null);
  useEffect(() => () => stop.current?.abort(), []);

  const begin = () => {
    stop.current?.abort();
    const controller = new AbortController();
    stop.current = controller;
    setBusy(true);
    setOutput(null);
    setSqlOut(null);
    setHelp("");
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

  const run = async (code: string, file: string, input = "", args: string[] = []) => {
    const controller = begin();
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
      const outcome = await runProgram(lang, { code, file, stdin: input, args }, { ...hooks, onOutput: append });
      if (outcome.kind === "exit") {
        setPhase(outcome.code === 0 ? "Finished." : `Ended with error code ${outcome.code}.`);
        if (outcome.code !== 0) setHelp(explain(lang, outcome.stderr));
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
    setBusy(false);
  };

  return { busy, phase, output, sqlOut, help, begin, run, setPhase, setBusy, stop: () => stop.current?.abort() };
}

export function RunOutput({ busy, output, sqlOut, help }: Pick<ReturnType<typeof useRunner>, "output" | "sqlOut" | "help"> & { busy: boolean }) {
  return (
    <>
      {output && (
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
          {help && (
            <p className="mt-2 border-l-8 border-pair-orange bg-panel px-4 py-2 text-base">
              <strong>What this means:</strong> {help}
            </p>
          )}
        </div>
      )}

      {sqlOut && <SqlResults results={sqlOut} />}
    </>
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
