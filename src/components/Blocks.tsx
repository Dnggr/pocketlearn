import type { Block } from "@/content/types";
import { tryable } from "@/lib/play";
import { WidgetView } from "@/widgets";
import { Code } from "./Code";
import { Rich } from "./Rich";

// tryIt: give each example that can run in the browser a "Try it" button (lessons).
export function Blocks({ blocks, tryIt = false }: { blocks: Block[]; tryIt?: boolean }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        if (typeof block === "string")
          return (
            <p key={i}>
              <Rich text={block} />
            </p>
          );
        if ("widget" in block) return <WidgetView key={i} w={block.widget} />;
        if ("code" in block) return <Code key={i} code={block.code} lang={block.lang} caption={block.caption} plain={block.plain} tryIt={tryIt ? tryable(blocks, i) : undefined} />;
        const tip = "tip" in block;
        return (
          <aside key={i} className={`border-l-8 bg-surface px-5 py-4 ${tip ? "border-pair-green" : "border-pair-orange"}`}>
            <p className="font-bold">{tip ? "Tip" : "In real life"}</p>
            <p>
              <Rich text={tip ? block.tip : block.real} />
            </p>
          </aside>
        );
      })}
    </div>
  );
}
