"use client";
import { useState } from "react";
import type { Widget } from "@/content/types";
import { Rich } from "@/components/Rich";
import { Tokens } from "@/components/Tokens";
import { highlight } from "@/lib/highlight";

export function Trace({ w }: { w: Extract<Widget, { kind: "trace" }> }) {
  const [at, setAt] = useState(-1); // -1: not started
  const lines = highlight(w.code, w.lang);
  const step = at >= 0 ? w.steps[at] : null;
  const before = at > 0 ? w.steps[at - 1].vars : {};
  const output = w.steps.slice(0, at + 1).flatMap((s) => (s.out !== undefined ? [s.out] : []));
  const vars = step ? Object.entries(step.vars) : [];

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <pre tabIndex={0} className="overflow-x-auto rounded-lg border-2 border-ink bg-[var(--code-bg)] py-2 font-mono text-[0.95rem] text-[var(--code-ink)]">
          {lines.map((text, i) => {
            const here = step?.line === i + 1;
            return (
              <div key={i} className={`flex px-2 transition-colors ${here ? "bg-[#e8731a]/35" : ""}`}>
                <span className="mr-3 w-5 flex-none text-right text-[#6b7d96] select-none">{here ? "▶" : i + 1}</span>
                <span className="whitespace-pre">
                  <Tokens line={text} />
                </span>
              </div>
            );
          })}
        </pre>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-bold text-muted">Variables</p>
            <div className="mt-1 flex min-h-12 flex-wrap gap-2">
              {vars.length === 0 && <span className="text-muted">None yet.</span>}
              {vars.map(([name, value]) => {
                const changed = before[name] !== value;
                return (
                  <span key={name} className={`rounded-lg border-2 border-ink bg-surface px-2 py-1 font-mono text-[0.95rem] ${changed ? "pop" : ""}`}>
                    <span className="text-muted">{name}</span> {value}
                  </span>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-muted">Output</p>
            <pre className="mt-1 min-h-12 rounded-lg border-2 border-ink bg-[var(--code-bg)] p-2 font-mono text-[0.95rem] whitespace-pre-wrap text-[#b9f7c6]">
              {output.join("\n")}
            </pre>
          </div>
        </div>
      </div>
      <p role="status" className="min-h-[1.5em]">
        {step ? <Rich text={step.note ?? `Line ${step.line} ran.`} /> : "Press Start to run the first line."}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-quiet" disabled={at < 0} onClick={() => setAt(at - 1)}>
          Back
        </button>
        <button className="btn" disabled={at >= w.steps.length - 1} onClick={() => setAt(at + 1)}>
          {at < 0 ? "Start" : "Next"}
        </button>
        <span className="text-base text-muted">
          Step {Math.max(at + 1, 0)} of {w.steps.length}
        </span>
        {at === w.steps.length - 1 && (
          <button className="btn btn-quiet btn-flat underline" onClick={() => setAt(-1)}>
            Again
          </button>
        )}
      </div>
    </div>
  );
}
