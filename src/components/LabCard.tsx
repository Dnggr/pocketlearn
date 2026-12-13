"use client";
import Link from "next/link";
import type { Lab } from "@/content/types";
import { useProgress } from "@/lib/progress";

const levels = { 1: "Starter", 2: "Practice", 3: "Challenge" };

// Callers pass only these four fields: a client component's props are written into the page,
// so passing a whole Lab would publish its solution.
export function LabCard({ lab, project = false }: { lab: Pick<Lab, "id" | "title" | "level" | "file">; project?: boolean }) {
  const solved = useProgress().done.includes(`lab/${lab.id}`);
  return (
    <Link href={`/labs/${lab.id}`} className="card flex items-center gap-3 p-4">
      <span className={`led ${solved ? "led-on" : ""} ring-2 ring-ink`} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{lab.title}</span>
        <span className="block font-mono text-sm text-muted">
          {project && <span className="mr-2 rounded border border-ink px-1.5 font-sans font-bold text-ink">Project</span>}
          {lab.file}
        </span>
      </span>
      <span className="flex items-center gap-0.5" title={levels[lab.level]} aria-label={`${levels[lab.level]} level`}>
        {[1, 2, 3].map((n) => (
          <span key={n} className={`h-3 w-2 rounded-sm border border-ink ${n <= lab.level ? "bg-pair-orange" : "bg-panel"}`} />
        ))}
      </span>
      {solved && <span className="sr-only">(solved)</span>}
    </Link>
  );
}
