"use client";
import { useState } from "react";
import type { Lang } from "@/content/types";
import { highlight } from "@/lib/highlight";
import { LANGS } from "@/lib/langs";
import { Tokens } from "./Tokens";
import { TryIt } from "./TryIt";

// A code listing as PocketCode shows it: file tab, line numbers, colours, copy.
// tryIt: the program (this one, with whatever it needs in front) that "Try it" opens in the playground.
export function Code({ code, lang, caption, copy = true, plain = false, tryIt }: { code: string; lang: Lang; caption?: string; copy?: boolean; plain?: boolean; tryIt?: string }) {
  const [copied, setCopied] = useState(false);
  const text = code.replace(/\n$/, "");
  // "Input: ... Output: ..." in a lab's brief is a sample of what a program reads and prints, not code.
  const sample = /^(Input|Output)\b.*:\n/.test(text);
  const lines = plain || sample ? text.split("\n").map((line) => (line ? [{ text: line }] : [])) : highlight(text, lang);
  return (
    <figure className="overflow-hidden rounded-lg bg-[var(--code-bg)] text-[var(--code-ink)]">
      <figcaption className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5 font-mono text-sm text-[#9aa2b4]">
        <span className="h-2 w-2 rounded-full" style={{ background: LANGS[lang].color }} aria-hidden />
        <span className="min-w-0">{caption ?? (sample ? "Example" : LANGS[lang].name)}</span>
        <span className="ml-auto flex flex-none items-center">
        {tryIt !== undefined && <TryIt code={tryIt} lang={lang} />}
        {copy && (
          <button
            className="cursor-pointer rounded px-2 py-0.5 hover:bg-white/10 hover:text-white"
            onClick={() =>
              navigator.clipboard.writeText(code).then(
                () => (setCopied(true), setTimeout(() => setCopied(false), 1500)),
                () => {},
              )
            }
          >
            {copied ? "Copied" : "Copy"}
          </button>
        )}
        </span>
      </figcaption>
      <pre tabIndex={0} className="overflow-x-auto py-3 font-mono text-[0.95rem] leading-relaxed">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            <span className={`flex-none text-right text-[#5d6576] select-none ${sample ? "w-3" : "w-10 pr-3"}`} aria-hidden>
              {!sample && i + 1}
            </span>
            <code className="pr-4 whitespace-pre"><Tokens line={line} /></code>
          </div>
        ))}
      </pre>
    </figure>
  );
}
