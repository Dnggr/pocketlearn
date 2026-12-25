"use client";
import { useState } from "react";
import type { Widget } from "@/content/types";
import { Rich } from "@/components/Rich";
import { sameCode } from "@/lib/typed";

export function Fill({ w }: { w: Extract<Widget, { kind: "fill" }> }) {
  const [values, setValues] = useState<string[]>(w.answers.map(() => ""));
  const [checked, setChecked] = useState(false);
  const ok = (i: number) => w.answers[i].some((a) => sameCode(values[i], a, w.lang));
  const allOk = w.answers.every((_, i) => ok(i));
  const parts = w.code.split(/(\[\[\d+\]\])/);

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <p>
        <Rich text={w.prompt} />
      </p>
      <pre tabIndex={0} className="overflow-x-auto rounded-lg border-2 border-ink bg-[var(--code-bg)] p-3 font-mono text-[0.95rem] leading-loose whitespace-pre text-[var(--code-ink)]">
        {parts.map((part, k) => {
          const m = /^\[\[(\d+)\]\]$/.exec(part);
          const i = m ? Number(m[1]) : -1;
          // Not a gap (or a nested array such as [[3]] in the code itself): plain text.
          if (!m || !w.answers[i]) return <span key={k}>{part}</span>;
          const width = Math.max(3, ...w.answers[i].map((a) => a.length)) + 1;
          return (
            <input
              key={k}
              aria-label={`Gap ${i + 1}`}
              aria-invalid={checked && !ok(i)}
              autoComplete="off"
              enterKeyHint="done"
              onKeyDown={(e) => e.key === "Enter" && !values.some((v) => !v.trim()) && setChecked(true)}
              value={values[i]}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => {
                setValues(values.map((v, j) => (j === i ? e.target.value : v)));
                setChecked(false);
              }}
              style={{ width: `${width}ch` }}
              className={`mx-0.5 rounded border-2 bg-[#1a2536] px-1 text-center font-mono text-[#ffd166] outline-none focus:border-[#e8731a] ${checked ? (ok(i) ? "border-pair-green" : "border-pair-brown shake") : "border-[#6b7d96]"}`}
            />
          );
        })}
      </pre>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" disabled={values.some((v) => !v.trim())} onClick={() => setChecked(true)}>
          Check
        </button>
        {checked && !allOk && (
          <button className="btn btn-quiet" onClick={() => (setValues(w.answers.map((a) => a[0])), setChecked(true))}>
            Show me
          </button>
        )}
      </div>
      <p role="status" className="min-h-[1.5em]">
        {checked && (allOk ? <><strong>Spot on.</strong> <Rich text={w.why} /></> : <><strong>Not quite.</strong> The gaps outlined in red need another look.</>)}
      </p>
    </div>
  );
}
