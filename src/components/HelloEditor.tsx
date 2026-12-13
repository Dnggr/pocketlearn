// The hero: a program types itself, runs, and its output is the page's headline.
// The whole sequence is CSS (.type-* in globals.css), so it starts with the first paint and the
// server HTML is already the finished state for reduced motion.
export function HelloEditor() {
  return (
    <div className="overflow-hidden rounded-lg bg-[var(--code-bg)] text-[var(--code-ink)]">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2 font-mono text-sm text-[#9aa2b4]">
        <span className="h-2 w-2 rounded-full bg-[#2f6fd0]" aria-hidden />
        hello.py
        <span className="type-run ml-auto grid h-7 w-7 place-items-center rounded-full bg-[#2c8a4b] text-white" aria-hidden>
          ▶
        </span>
      </div>
      <pre className="px-3 py-4 font-mono text-base sm:text-lg" aria-hidden>
        <span className="mr-4 text-[#5d6576] select-none">1</span>
        <span className="type-line">
          <span className="text-[#82aaff]">print</span>(<span className="text-[#9ad07c]">&quot;Code in your pocket.&quot;</span>)
        </span>
        <span className="caret type-caret" />
      </pre>
      <div className="border-t border-white/10 px-3 pt-3 pb-5">
        <p className="mb-2 font-mono text-sm text-[#9aa2b4]">Output</p>
        <h1 className="type-out text-[2.6rem] leading-[1.02] text-white sm:text-7xl">Code in your pocket.</h1>
      </div>
    </div>
  );
}
