import type { Block, Lab } from "@/content/types";

// What PocketCode downloads for a lab: everything but the solution. The brief is flattened to
// paragraphs and code, because the editor shows it as plain text. scripts/lab_json.py mirrors this.
function briefBlocks(blocks: Block[]) {
  return blocks.flatMap((b) => {
    if (typeof b === "string") return [{ type: "p", text: b.replaceAll("**", "") }];
    if ("code" in b) return [{ type: "code", text: b.code }];
    if ("tip" in b) return [{ type: "tip", text: b.tip }];
    if ("real" in b) return [{ type: "p", text: b.real }];
    return [];
  });
}

export function labForApp(lab: Lab) {
  return {
    id: lab.id,
    title: lab.title,
    course: lab.course,
    file: lab.file,
    starter: lab.starter,
    brief: briefBlocks(lab.brief),
    hints: lab.hints,
    tests: lab.tests,
  };
}
