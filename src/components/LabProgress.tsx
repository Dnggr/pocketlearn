"use client";
import { useCatalog } from "./CatalogProvider";
import { useProgress } from "@/lib/progress";

export function LabProgress() {
  const { done } = useProgress();
  const labs = useCatalog().flatMap((c) => c.labs);
  const solved = labs.filter((l) => done.includes(`lab/${l.id}`)).length;
  return (
    <div className="mt-6 flex max-w-xl items-center gap-3">
      <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-panel">
        <div className="h-full bg-pair-orange transition-[width] duration-700" style={{ width: `${(solved / labs.length) * 100}%` }} />
      </div>
      <span className="font-bold whitespace-nowrap">
        {solved} of {labs.length} solved
      </span>
    </div>
  );
}
