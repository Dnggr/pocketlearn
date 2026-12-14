import { Fragment } from "react";

// **term** becomes bold, *phrase* italic and `code` inline code.
export function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={i} className="rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[0.9em] whitespace-pre-wrap">
          {part.slice(1, -1)}
        </code>
      );
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

// For quiz questions and options, which may hold output over several lines or a ```fenced```
// listing: line breaks are kept, fences become a code block, the rest is Rich.
// Renders block content, so never put it inside a <p>.
export function RichLines({ text }: { text: string }) {
  return text.split(/```[a-z]*\n?([\s\S]*?)\n?```/).map((part, i) =>
    i % 2 ? (
      <pre key={i} tabIndex={0} className="my-2 overflow-x-auto rounded-md bg-[var(--code-bg)] px-3 py-2 font-mono text-[0.9rem] font-normal whitespace-pre text-[var(--code-ink)]">
        {part}
      </pre>
    ) : (
      part.trim() && (
        <span key={i} className="whitespace-pre-line">
          <Rich text={part.replace(/^\n+|\n+$/g, "")} />
        </span>
      )
    ),
  );
}
