"use client";
import Link from "next/link";
import type { Lang } from "@/content/types";
import { handOver } from "@/lib/play";

// On a lesson's example: open it in the playground, to run it and change it.
export function TryIt({ code, lang }: { code: string; lang: Lang }) {
  return (
    <Link href="/play" prefetch={false} onClick={() => handOver(lang, code)} className="rounded px-2 py-0.5 font-bold text-white hover:bg-white/10">
      <span aria-hidden>▶ </span>Try it
    </Link>
  );
}
