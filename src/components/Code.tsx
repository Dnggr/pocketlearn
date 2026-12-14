"use client";
import { useState } from "react";
import type { Lang } from "@/content/types";
import { LANGS } from "@/lib/langs";

// A code listing as PocketCode shows it: file tab, line numbers, copy.
export function Code({ code, lang, caption, copy = true }: { code: string; lang: Lang; caption?: string; copy?: boolean }) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, "").split("\n");
  return (
    <figure className="overflow-hidden rounded-lg bg-[var(--code-bg)] text-[var(--code-ink)]">
      <figcaption className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5 font-mono text-sm text-[#9aa2b4]">
        <span className="h-2 w-2 rounded-full" style={{ background: LANGS[lang].color }} aria-hidden />
        {caption ?? LANGS[lang].name}
        {copy && (
          <button
            className="ml-auto cursor-pointer rounded px-2 py-0.5 hover:bg-white/10 hover:text-white"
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
      </figcaption>
      <pre tabIndex={0} className="overflow-x-auto py-3 font-mono text-[0.95rem] leading-relaxed">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            <span className="w-10 flex-none pr-3 text-right text-[#5d6576] select-none" aria-hidden>
              {i + 1}
            </span>
            <code className="pr-4 whitespace-pre">{line || " "}</code>
          </div>
        ))}
      </pre>
    </figure>
  );
}
