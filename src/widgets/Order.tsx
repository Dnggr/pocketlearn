"use client";
import { useMemo, useState } from "react";
import type { Widget } from "@/content/types";

// The same shuffle on the server and in the browser, so the page never jumps after loading.
function shuffled(lines: string[]) {
  let seed = [...lines.join("\n")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rand = () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
  const idx = lines.map((_, i) => i);
  for (let round = 0; round < 5; round++) {
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    if (idx.some((v, i) => v !== i)) break;
  }
  return idx;
}

export function Order({ w }: { w: Extract<Widget, { kind: "order" }> }) {
  const pool = useMemo(() => shuffled(w.lines), [w.lines]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const full = chosen.length === w.lines.length;
  // Lines that read the same (two "}" lines, say) are interchangeable.
  const right = full && chosen.every((line, i) => w.lines[line] === w.lines[i]);

  return (
    <div className="visual card space-y-4 p-4 sm:p-5">
      <p className="font-display text-xl font-bold">Put the lines in order</p>
      <p>{w.prompt}</p>
      <div>
        <p className="mb-1 text-sm font-bold text-muted">Your program (tap a line to send it back)</p>
        <ol className="min-h-16 space-y-1 rounded-lg border-2 border-dashed border-ink bg-[var(--code-bg)] p-2 font-mono text-[0.95rem] text-[var(--code-ink)]">
          {chosen.map((line, i) => (
            <li key={line}>
              <button
                className={`w-full cursor-pointer rounded px-2 py-1 text-left whitespace-pre hover:bg-[#2a3a52] ${checked && w.lines[line] !== w.lines[i] ? "bg-pair-brown/40" : ""}`}
                onClick={() => {
                  setChosen(chosen.filter((c) => c !== line));
                  setChecked(false);
                }}
              >
                <span className="mr-3 text-[#6b7d96] select-none">{i + 1}</span>
                {w.lines[line]}
              </button>
            </li>
          ))}
          {chosen.length === 0 && <li className="px-2 py-1 text-[#6b7d96]">Tap the lines below, first line first.</li>}
        </ol>
      </div>
      <div className="flex flex-col gap-1.5">
        {pool
          .filter((line) => !chosen.includes(line))
          .map((line) => (
            <button
              key={line}
              className="cursor-pointer rounded-lg border-2 border-line bg-surface px-3 py-1.5 text-left font-mono text-[0.95rem] whitespace-pre transition-transform hover:translate-x-1 hover:border-ink"
              onClick={() => {
                setChosen([...chosen, line]);
                setChecked(false);
              }}
            >
              {w.lines[line].trimStart() || " "}
            </button>
          ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" disabled={!full} onClick={() => setChecked(true)}>
          Check
        </button>
        <button className="btn btn-quiet" disabled={chosen.length === 0} onClick={() => (setChosen([]), setChecked(false))}>
          Start over
        </button>
      </div>
      <p role="status" className="min-h-[1.5em]">
        {checked && (right ? <><strong>That runs.</strong> {w.why}</> : <><strong>Not yet.</strong> The lines in red are in the wrong place.</>)}
      </p>
    </div>
  );
}
