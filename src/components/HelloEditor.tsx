"use client";
import { useEffect, useState } from "react";

const LINE = 'print("Code in your pocket.")';
const OUTPUT = "Code in your pocket.";

// The hero: a program types itself, runs, and its output is the page's headline.
// Reduced motion, or no JavaScript, shows the finished state.
export function HelloEditor() {
  const [typed, setTyped] = useState(LINE.length);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the typing once, on load
    setTyped(0);
    const timer = setInterval(() => {
      n += 1;
      setTyped(n);
      if (n >= LINE.length) clearInterval(timer);
    }, 55);
    return () => clearInterval(timer);
  }, []);
  const done = typed >= LINE.length;
  const shown = LINE.slice(0, typed);
  const open = shown.indexOf('"');
  const close = shown.indexOf('"', open + 1);

  return (
    <div className="overflow-hidden rounded-lg bg-[var(--code-bg)] text-[var(--code-ink)]">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 font-mono text-sm text-[#9aa2b4]">
        <span className="h-2 w-2 rounded-full bg-[#2f6fd0]" aria-hidden />
        hello.py
        <span className={`ml-auto grid h-7 w-7 place-items-center rounded-full transition-colors ${done ? "bg-[#2c8a4b] text-white" : "bg-white/10"}`} aria-hidden>
          ▶
        </span>
      </div>
      <pre className="px-3 py-4 font-mono text-base sm:text-lg" aria-hidden>
        <span className="mr-4 text-[#5d6576] select-none">1</span>
        <span className="text-[#82aaff]">{shown.slice(0, Math.min(5, shown.length))}</span>
        <span>{shown.slice(5, open < 0 ? undefined : open)}</span>
        {open >= 0 && <span className="text-[#9ad07c]">{shown.slice(open, close < 0 ? undefined : close + 1)}</span>}
        {close >= 0 && <span>{shown.slice(close + 1)}</span>}
        {!done && <span className="caret" />}
      </pre>
      <div className="border-t border-white/10 px-3 pt-3 pb-5">
        <p className="mb-2 font-mono text-sm text-[#9aa2b4]">Output</p>
        <h1
          className={`text-[2.6rem] leading-[1.02] text-white transition-opacity duration-300 sm:text-7xl ${done ? "opacity-100" : "opacity-0"}`}
        >
          {OUTPUT}
        </h1>
      </div>
    </div>
  );
}
