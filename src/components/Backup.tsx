"use client";
import { useRef, useState } from "react";
import { clean, merge, readProgress, replaceProgress, today } from "@/lib/progress";

// Progress as a file, for people who do not sign in (a school computer, a new phone, a browser about
// to be cleaned). Restoring adds to what is here and never takes anything away.
const KIND = "pocketlearn-progress";

export function Backup() {
  const file = useRef<HTMLInputElement>(null);
  const [said, setSaid] = useState("");

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ kind: KIND, version: 1, saved: new Date().toISOString(), progress: readProgress() }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `pocketlearn-progress-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setSaid("Saved to your downloads.");
  };

  const restore = async (chosen: File | undefined) => {
    if (!chosen) return;
    try {
      if (chosen.size > 2_000_000) throw new Error("too big");
      const data = JSON.parse(await chosen.text());
      if (data?.kind !== KIND) throw new Error("another kind of file");
      const here = readProgress();
      // The file may be from before (or after) a "Clear my progress": bringing it back is on purpose.
      const both = merge(here, { ...clean(data.progress), reset: here.reset });
      replaceProgress(both);
      const added = both.done.filter((id) => !id.startsWith("badge/") && !here.done.includes(id)).length;
      setSaid(added > 0 ? `Restored: ${added} finished ${added === 1 ? "thing" : "things"} added.` : "Restored. Everything in the file was here already.");
    } catch {
      setSaid("That is not a PocketLearn progress file. Pick the one named pocketlearn-progress-….json.");
    }
  };

  return (
    <section>
      <h2 className="text-3xl">Keep a copy</h2>
      <p className="mt-2 max-w-[60ch]">
        Save your progress as a file, and bring it back in another browser or on a new phone. No account needed. Restoring only adds: nothing you have
        done here is lost.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="btn btn-quiet" onClick={save}>
          Save a copy
        </button>
        <button className="btn btn-quiet" onClick={() => file.current?.click()}>
          Restore from a copy
        </button>
        <input
          ref={file}
          type="file"
          accept=".json,application/json"
          aria-label="Progress file to restore"
          className="hidden"
          onChange={(e) => {
            void restore(e.target.files?.[0]);
            e.target.value = ""; // the same file can be picked again
          }}
        />
      </div>
      <p role="status" className="mt-2 min-h-[1.5em] font-bold">
        {said}
      </p>
    </section>
  );
}
