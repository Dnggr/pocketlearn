"use client";
import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import type { Entry } from "@/lib/searchIndex";
import { Badge } from "./Badge";
import { CourseList } from "./CourseList";

// The words around the first match, so you can see why a result came up.
function snippet(text: string, word: string) {
  const at = word ? text.search(new RegExp(pattern(word), "i")) : -1;
  if (at < 0) return text.slice(0, 110) + (text.length > 110 ? "..." : "");
  const back = Math.max(0, at - 45);
  const start = back === 0 ? 0 : text.indexOf(" ", back) + 1 || back; // begin on a whole word
  return (start > 0 ? "..." : "") + text.slice(start, at + 75).trim() + (at + 75 < text.length ? "..." : "");
}

// A short word ("c", "if", "js") must be a word of its own: every text has a letter c somewhere.
const pattern = (w: string) => {
  const safe = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return w.length > 2 || !/^\w/.test(w) ? safe : `\\b${safe}(?![a-z0-9+#])`; // no lookbehind: older iPhones cannot read it
};

function Marked({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return text;
  const re = new RegExp(`(${words.map(pattern).join("|")})`, "gi");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-pair-orange/25 text-inherit">{part}</mark> : part));
}

export function CourseSearch() {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    if (!index)
      import("@/lib/searchIndex").then(
        (m) => (setIndex(m.INDEX), setFailed(false)),
        () => setFailed(true),
      );
  };
  const deferred = useDeferredValue(query);
  // "loops" should find "loop" too: a plural s is dropped (the shorter word still matches "loops").
  const words = useMemo(
    () =>
      deferred
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w)),
    [deferred],
  );

  const results = useMemo(() => {
    if (words.length === 0) return [];
    const found = words.map((w) => new RegExp(pattern(w), "i"));
    return (index ?? [])
      .filter((e) => {
        const hay = `${e.title} ${e.course.title} ${e.text}`;
        return found.every((re) => re.test(hay));
      })
      .map((e) => ({ e, score: found.filter((re) => re.test(e.title)).length * 2 + words.filter((w) => e.course.title.toLowerCase() === w).length }))
      .sort((a, b) => b.score - a.score)
      .map(({ e }) => e);
  }, [words, index]);

  const kinds = ["Lesson", "Pocket Lab", "Interview question"] as const;
  return (
    <>
      <form role="search" className="mb-6" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="course-search" className="block font-bold">
          Search lessons, labs and interview questions
        </label>
        <div className="mt-2 flex max-w-xl items-center gap-2">
          <input
            ref={input}
            id="course-search"
            type="search"
            value={query}
            onFocus={load}
            onChange={(e) => (load(), setQuery(e.target.value))}
            placeholder="for example: loops, pointers, JOIN, flexbox"
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 rounded-lg border-2 border-ink bg-surface px-3 py-2.5 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query && (
            <button type="button" className="btn btn-quiet" onClick={() => (setQuery(""), input.current?.focus())}>
              Clear
            </button>
          )}
        </div>
      </form>

      {words.length === 0 ? (
        <CourseList />
      ) : (
        <div aria-live="polite">
          <p className="mb-4 text-muted">
            {!index
              ? failed
                ? "The search could not be loaded. Check you are online, then type again."
                : "Searching..."
              : results.length === 0
              ? `Nothing matches "${deferred.trim()}". Try one word, or a simpler one, like "loop" instead of "looping".`
              : `${results.length} ${results.length === 1 ? "match" : "matches"} for "${deferred.trim()}"`}
          </p>
          {kinds.map((kind) => {
            const list = results.filter((r) => r.kind === kind);
            if (list.length === 0) return null;
            return (
              <section key={kind} className="mb-8">
                <h2 className="mb-3 text-2xl">
                  {kind === "Interview question" ? "Interview questions" : `${kind}s`} ({list.length})
                </h2>
                <ul className="divide-y divide-line overflow-hidden rounded-lg border-[1.5px] border-line bg-surface">
                  {list.slice(0, 20).map((r) => (
                    <li key={r.kind + r.href + r.title}>
                      <Link href={r.href} className="flex gap-3 px-3 py-3 hover:bg-panel sm:px-4">
                        <span className="flex w-14 flex-none pt-0.5">
                          <Badge course={r.course} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold">
                            <Marked text={r.title} words={words} />
                          </span>
                          <span className="block text-base break-words text-muted">
                            <Marked
                              text={snippet(r.text, words.find((w) => !r.title.toLowerCase().includes(w) && r.text.toLowerCase().includes(w)) ?? "")}
                              words={words}
                            />
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                {list.length > 20 && <p className="mt-2 text-base text-muted">Showing the first 20. Add a word to narrow it down.</p>}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
