import type { Token } from "@/lib/highlight";

// Colours for the dark code background, which every theme has: 4.5:1 or more on each.
const COLOR = { comment: "text-[#a3acbf]", string: "text-[#a5d88a]", number: "text-[#f5a56c]", keyword: "text-[#8fb4ff]" };

export function Tokens({ line }: { line: Token[] }) {
  if (line.length === 0) return " ";
  return line.map((t, i) =>
    t.kind ? (
      <span key={i} className={COLOR[t.kind]}>
        {t.text}
      </span>
    ) : (
      t.text
    ),
  );
}
