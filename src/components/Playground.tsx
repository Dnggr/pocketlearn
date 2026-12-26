"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { RunLang } from "@/lib/labRunner";
import { takeOver } from "@/lib/play";
import { CodeEditor } from "./CodeEditor";
import { RunOutput, useRunner } from "./Runner";

const LANGUAGES: { id: RunLang; name: string; file: string; start: string }[] = [
  { id: "python", name: "Python", file: "play.py", start: 'name = "Mika"\nfor i in range(1, 4):\n    print(i, "Hello,", name)\n' },
  { id: "javascript", name: "JavaScript", file: "play.js", start: 'const name = "Mika";\nfor (let i = 1; i <= 3; i++) {\n  console.log(i, "Hello,", name);\n}\n' },
  {
    id: "sql",
    name: "SQL",
    file: "play.sql",
    start: "CREATE TABLE pets (name TEXT, age INTEGER);\nINSERT INTO pets VALUES ('Rex', 4), ('Tom', 2), ('Luna', 7);\n\nSELECT name, age\nFROM pets\nWHERE age > 3\nORDER BY age DESC;\n",
  },
];
const KEY = "pocketlearn-play";
// own: the learner's program, set aside when "Try it" put an example in its place.
type Programs = Partial<Record<RunLang, string>>;
type Saved = { lang: RunLang; code: Programs; own: Programs };

const starts = (): Saved => ({ lang: "python", code: {}, own: {} });
const programs = (value: unknown): Programs =>
  Object.fromEntries(LANGUAGES.flatMap(({ id }) => (typeof (value as Programs | undefined)?.[id] === "string" ? [[id, (value as Programs)[id]]] : [])));
function read(): Saved {
  try {
    const { lang, code, own } = JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {};
    return { lang: LANGUAGES.some((l) => l.id === lang) ? lang : "python", code: programs(code), own: programs(own) };
  } catch {
    return starts();
  }
}

function store(programs: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(programs));
  } catch {
    // Private mode or full storage: the code just is not kept.
  }
}

// Write and run anything, no lab and no tests. One program per language is kept in this browser.
export function Playground() {
  const [saved, setSaved] = useState<Saved>(starts);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mine = read();
    const example = takeOver();
    if (example) {
      const lang = example.lang as RunLang;
      const before = mine.code[lang];
      const start = LANGUAGES.find((l) => l.id === lang)?.start;
      if (before && before !== start && before !== example.code && mine.own[lang] === undefined) mine.own[lang] = before;
      mine.lang = lang;
      mine.code[lang] = example.code;
    }
    store(mine);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage exists only in the browser
    setSaved(mine);
    setReady(true);
  }, []);

  const keep = (next: Saved) => {
    setSaved(next);
    store(next);
  };

  const { id: lang, file, start } = LANGUAGES.find((l) => l.id === saved.lang)!;
  const code = saved.code[lang] ?? start;
  return (
    <div className="space-y-4">
      <div role="group" aria-label="Language" className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <button key={l.id} type="button" className={`btn ${l.id === lang ? "" : "btn-quiet"}`} aria-pressed={l.id === lang} onClick={() => keep({ ...saved, lang: l.id })}>
            {l.name}
          </button>
        ))}
      </div>
      {saved.own[lang] !== undefined && (
        <p className="text-base">
          This is an example from a lesson.{" "}
          <button type="button" className="cursor-pointer font-bold underline" onClick={() => keep({ ...saved, code: { ...saved.code, [lang]: saved.own[lang] }, own: { ...saved.own, [lang]: undefined } })}>
            Bring back my own program
          </button>
        </p>
      )}
      <Bench key={lang} lang={lang} file={file} start={start} code={code} ready={ready} onChange={(text) => keep({ ...saved, code: { ...saved.code, [lang]: text } })} />
    </div>
  );
}

function Bench({ lang, file, start, code, ready, onChange }: { lang: RunLang; file: string; start: string; code: string; ready: boolean; onChange: (code: string) => void }) {
  const runner = useRunner(lang);
  const [stdin, setStdin] = useState("");
  const [cleared, setCleared] = useState(""); // the program "Clear" took away, to undo a slip of the thumb
  const reads = lang === "python" ? /\binput\s*\(|sys\.stdin/.test(code) : lang === "javascript" ? /readFileSync\(\s*(0|["']\/dev\/stdin)|readline|process\.stdin/.test(code) : false;
  const run = () => {
    if (runner.busy) return;
    void runner.run(code, file, stdin);
  };
  return (
    <>
      <div>
        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="play-code" className="font-bold">
            Your code: <span className="font-mono">{file}</span>
          </label>
          <button type="button" className="cursor-pointer text-base font-bold underline disabled:opacity-40" disabled={code === ""} onClick={() => (setCleared(code), onChange(""))}>
            Clear
          </button>
        </div>
        <CodeEditor id="play-code" lang={lang} value={code} onChange={onChange} onRun={run} readOnly={!ready} />
        {code === "" && (
          <p className="mt-2 flex flex-wrap gap-x-5">
            {cleared && (
              <button type="button" className="cursor-pointer py-1 text-base font-bold underline" onClick={() => onChange(cleared)}>
                Undo clear
              </button>
            )}
            <button type="button" className="cursor-pointer py-1 text-base font-bold underline" onClick={() => onChange(start)}>
              Put the first example back
            </button>
          </p>
        )}
      </div>
      {lang !== "sql" && (
        <details open={reads || undefined}>
          <summary className="cursor-pointer font-bold">Input for the program{reads ? "" : " (it asks for none)"}</summary>
          <label htmlFor="play-stdin" className="mt-1 block text-base text-muted">
            What the program reads, one answer per line. Type it before you press Run.
          </label>
          <textarea
            id="play-stdin"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={3}
            className="mt-1 block w-full resize-y rounded-md border-[1.5px] border-line bg-surface p-2 font-mono text-base"
          />
        </details>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={run} disabled={!ready || runner.busy}>
          <span aria-hidden>▶ </span>
          Run
        </button>
        {runner.busy && (
          <button type="button" className="btn btn-quiet border-warn text-warn" onClick={runner.stop}>
            <span aria-hidden>■ </span>
            Stop
          </button>
        )}
        <p role="status" className="min-h-6 text-base text-muted">
          {runner.phase}
        </p>
      </div>
      <RunOutput busy={runner.busy} output={runner.output} sqlOut={runner.sqlOut} help={runner.help} />
      <p className="text-base text-muted">
        C, C++, Shell and web pages need{" "}
        <Link className="font-bold underline" href="/pocketcode">
          PocketCode
        </Link>
        . Want a task to solve?{" "}
        <Link className="font-bold underline" href="/labs">
          Pocket Labs
        </Link>
        .
      </p>
    </>
  );
}
