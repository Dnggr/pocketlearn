"use client";
import { useState } from "react";
import type { Widget } from "@/content/types";
import { Rich } from "@/components/Rich";
import { Tokens } from "@/components/Tokens";
import { highlight } from "@/lib/highlight";

// Spot the bug: tap the line that is wrong. A wrong tap is marked and can be tried again;
// the right one shows the corrected line and why.
export function Bug({ w }: { w: Extract<Widget, { kind: "bug" }> }) {
  const lines = highlight(w.code.replace(/\n$/, ""), w.lang);
  const [missed, setMissed] = useState<number[]>([]);
  const [found, setFound] = useState(false);
  const [shown, setShown] = useState(false);
  const done = found || shown;

  return (
    <div className="card space-y-4 p-4 sm:p-5">
      <p>
        <Rich text={w.prompt} />
      </p>
      <p className="text-sm font-bold text-muted">Tap the line with the bug.</p>
      <pre tabIndex={0} className="overflow-x-auto rounded-lg border-2 border-ink bg-[var(--code-bg)] py-2 font-mono text-[0.95rem] text-[var(--code-ink)]">
        {lines.map((text, i) => {
          const n = i + 1;
          const isBug = n === w.line;
          const wrong = missed.includes(n);
          let tone = "hover:bg-[#2a3a52]";
          if (done && isBug) tone = "bg-pair-brown/40";
          else if (wrong) tone = "bg-[#3a2a2a] opacity-60 shake";
          return (
            <div key={i}>
              <button
                disabled={done || wrong}
                onClick={() => (isBug ? setFound(true) : setMissed([...missed, n]))}
                className={`flex w-full cursor-pointer px-2 text-left transition-colors disabled:cursor-default ${tone}`}
              >
                <span className="mr-3 w-5 flex-none text-right text-[#6b7d96] select-none">
                  <span className="sr-only">Line </span>
                  {n}
                </span>
                <span className={`whitespace-pre ${done && isBug ? "line-through decoration-[#ff8a8a]" : ""}`}>
                  <Tokens line={text} />
                </span>
              </button>
              {done && isBug && (
                <div className="pop flex bg-pair-green/25 px-2">
                  <span className="mr-3 w-5 flex-none text-right text-[#b9f7c6] select-none">✓</span>
                  <span className="whitespace-pre text-[#b9f7c6]">{w.fix}</span>
                </div>
              )}
            </div>
          );
        })}
      </pre>
      {!done && missed.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-muted">That line is fine. Look again.</p>
          {missed.length >= 2 && (
            <button className="btn btn-quiet" onClick={() => setShown(true)}>
              Show me
            </button>
          )}
        </div>
      )}
      <p role="status" className="min-h-[1.5em]">
        {done && (
          <>
            <strong>{found ? (missed.length === 0 ? "Found it first time." : "Found it.") : `It was line ${w.line}.`}</strong> <Rich text={w.why} />
          </>
        )}
      </p>
    </div>
  );
}
