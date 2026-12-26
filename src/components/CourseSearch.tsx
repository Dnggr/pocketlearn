"use client";
import Link from "next/link";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import type { Entry } from "@/lib/searchIndex";
import { ALSO, finder, wordPattern, wordsOf } from "@/lib/words";
import { Badge } from "./Badge";
import { useCatalog } from "./CatalogProvider";
import { CourseList } from "./CourseList";

// The words around the first match, so you can see why a result came up.
function snippet(text: string, word: string) {
  const at = word ? text.search(finder(word)) : -1;
  if (at < 0) return text.slice(0, 110) + (text.length > 110 ? "..." : "");
  const back = Math.max(0, at - 45);
  const start = back === 0 ? 0 : text.indexOf(" ", back) + 1 || back; // begin on a whole word
  return (start > 0 ? "..." : "") + text.slice(start, at + 75).trim() + (at + 75 < text.length ? "..." : "");
}

function Marked({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return text;
  const re = new RegExp(`(${words.map(wordPattern).join("|")})`, "gi");
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i} className="rounded-sm bg-pair-orange/25 text-inherit">{part}</mark> : part));
}

export function CourseSearch() {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const catalog = useCatalog();
  const [index, setIndex] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);
  // Fetched when a search starts, so nobody downloads it who does not search.
  const load = async () => {
    if (index || loading.current) return;
    loading.current = true;
    try {
      const res = await fetch("/api/search");
      if (!res.ok) throw new Error(String(res.status));
      setIndex(await res.json());
      setFailed(false);
    } catch {
      setFailed(true);
    }
    loading.current = false;
  };
  const deferred = useDeferredValue(query);
  const words = useMemo(() => wordsOf(deferred), [deferred]);

  const results = useMemo(() => {
    if (words.length === 0) return [];
    const found = words.map(finder);
    const course = new Map(catalog.map((c) => [c.slug, c]));
    return (index ?? [])
      .flatMap((e) => {
        const c = course.get(e.course); // missing when a new version went online since the page was opened
        return c ? [{ ...e, course: c }] : [];
      })
      .filter((e) => {
        const hay = `${e.title} ${e.course.title} ${ALSO[e.course.lang] ?? ""} ${e.text}`;
        return found.every((re) => re.test(hay));
      })
      .map((e) => ({ e, score: found.filter((re) => re.test(e.title)).length * 2 + words.filter((w) => e.course.title.toLowerCase() === w).length }))
      .sort((a, b) => b.score - a.score)
      .map(({ e }) => e);
  }, [words, index, catalog]);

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
                              text={snippet(r.text, words.find((w) => !finder(w).test(r.title) && finder(w).test(r.text)) ?? "")}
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
