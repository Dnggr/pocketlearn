"use client";
import { useState } from "react";
import type { Widget } from "@/content/types";
import { Code } from "@/components/Code";

export function Predict({ w }: { w: Extract<Widget, { kind: "predict" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === w.answer;
  return (
    <div className="visual card space-y-4 p-4 sm:p-5">
      <p className="font-display text-xl font-bold">What does it print?</p>
      <Code code={w.code} lang={w.lang} copy={false} />
      <div className="grid gap-2 sm:grid-cols-2">
        {w.options.map((option, i) => {
          let tone = "border-line";
          if (picked !== null && i === w.answer) tone = "border-pair-green bg-pair-green/10 pop";
          else if (picked === i) tone = "border-pair-brown shake";
          return (
            <button
              key={i}
              disabled={picked !== null && right}
              onClick={() => setPicked(i)}
              className={`cursor-pointer rounded-lg border-2 bg-surface px-3 py-2 text-left font-mono text-[0.95rem] whitespace-pre-wrap transition-transform hover:border-ink ${tone}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      <p role="status" className="min-h-[1.5em]">
        {picked !== null && (right ? <><strong>Right.</strong> {w.why}</> : <><strong>Not that one.</strong> Read it line by line and try again.</>)}
      </p>
    </div>
  );
}
