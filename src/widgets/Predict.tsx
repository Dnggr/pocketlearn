"use client";
import { useMemo, useState } from "react";
import type { Widget } from "@/content/types";
import { Code } from "@/components/Code";
import { Rich } from "@/components/Rich";
import { shuffled } from "@/lib/shuffle";

// PRIMM's first two steps: commit to a prediction, then run the program and compare.
export function Predict({ w }: { w: Extract<Widget, { kind: "predict" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [ran, setRan] = useState(false);
  const order = useMemo(() => shuffled(w.options), [w.options]);
  const right = picked === w.answer;
  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <Code code={w.code} lang={w.lang} copy={false} />
      <p className="font-bold">What will it print? Decide before you run it.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {order.map((i) => {
          const option = w.options[i];
          let tone = "border-line";
          if (ran && i === w.answer) tone = "border-pair-green bg-pair-green/10";
          else if (picked === i) tone = ran ? "border-pair-brown" : "border-pair-blue bg-pair-blue/10";
          return (
            <button
              key={i}
              disabled={ran}
              aria-pressed={picked === i}
              onClick={() => setPicked(i)}
              className={`cursor-pointer rounded-md border-[1.5px] bg-surface px-3 py-2 text-left font-mono text-[0.95rem] whitespace-pre-wrap hover:border-ink disabled:cursor-default ${tone}`}
            >
              {ran && (i === w.answer || picked === i) && (
                <span className={`float-right ml-2 font-bold ${i === w.answer ? "text-pair-green" : "text-pair-brown"}`} aria-hidden>
                  {i === w.answer ? "✓" : "✗"}
                </span>
              )}
              {option}
            </button>
          );
        })}
      </div>
      {!ran ? (
        <button className="btn" disabled={picked === null} onClick={() => setRan(true)}>
          ▶ Run it
        </button>
      ) : (
        <div className="pop space-y-3" role="status">
          <div className="overflow-hidden rounded-md bg-[var(--code-bg)]">
            <p className="border-b border-white/10 px-3 py-1 font-mono text-sm text-[#9aa2b4]">Output</p>
            <pre className="px-3 py-2 font-mono text-[0.95rem] whitespace-pre-wrap text-[#b9f7c6]">{w.options[w.answer]}</pre>
          </div>
          <p>
            <strong>{right ? "Your prediction was right." : "Not what you predicted."}</strong> <Rich text={w.why} />
          </p>
          {!right && (
            <button className="btn btn-quiet" onClick={() => (setRan(false), setPicked(null))}>
              Predict again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
