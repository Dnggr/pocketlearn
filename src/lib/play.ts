import type { Block, Lang } from "@/content/types";
import { runsInBrowser } from "./labRunner";

// The playground (/play) and the "Try it" button on lesson examples.

// The program "Try it" opens: the example itself, or nothing when it cannot run on its own in the
// browser. An SQL example gets the tables the lesson made before it, since every run starts empty.
export function tryable(blocks: Block[], index: number): string | undefined {
  const block = blocks[index];
  if (typeof block !== "object" || !("code" in block) || block.plain || !runsInBrowser(block.lang)) return undefined;
  const { code } = block;
  if (block.lang === "javascript" && /\bdocument\.|\bfetch\(/.test(code)) return undefined; // needs a web page
  if (block.lang !== "sql" || /CREATE TABLE/i.test(code)) return code;
  const made = blocks.slice(0, index).flatMap((b) => (typeof b === "object" && "code" in b && b.lang === "sql" && !b.plain ? (b.code.match(/(?:CREATE TABLE|INSERT INTO)[^;]*;/gi) ?? []) : []));
  return made.length ? `${made.join("\n")}\n\n${code}` : code;
}

// The example travels in sessionStorage, not in the address: a link must not be able to put a
// stranger's program in front of someone, on this site's own origin.
const HANDOFF = "pocketlearn-try";
export function handOver(lang: Lang, code: string) {
  try {
    sessionStorage.setItem(HANDOFF, JSON.stringify({ lang, code }));
  } catch {
    // storage blocked: the playground opens with its own example
  }
}
export function takeOver(): { lang: Lang; code: string } | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF);
    sessionStorage.removeItem(HANDOFF);
    const { lang, code } = JSON.parse(raw ?? "null") ?? {};
    return typeof lang === "string" && typeof code === "string" && runsInBrowser(lang) ? { lang, code } : null;
  } catch {
    return null;
  }
}
