"use client";
import { useEffect, useState } from "react";
import { BADGES, badgeId, hasBadge, streak } from "@/lib/badges";
import { useCatalog } from "./CatalogProvider";
import { keepBadges, type Progress, readProgress } from "@/lib/progress";
import { saveReminderState } from "@/lib/reminder";

type Toast = { id: number; mark: string; title: string; body: string };
let nextId = 0;

const firstThisVisit = (key: string) => {
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {
    // storage blocked: say it, rather than crash
  }
  return true;
};

// In-app notifications: a badge earned, a streak extended, a streak about to end.
export function Toasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const cat = useCatalog();

  useEffect(() => {
    const push = (t: Omit<Toast, "id">) => {
      const id = ++nextId;
      setToasts((all) => [...all.slice(-2), { ...t, id }]);
      setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), 6000);
    };

    const onEarned = (e: Event) => {
      const { before, after } = (e as CustomEvent<{ before: Progress; after: Progress }>).detail;
      const s = streak(after.days);
      if (after.days.length > before.days.length && s.current > 1)
        push({ mark: `${s.current}d`, title: `${s.current}-day streak`, body: "You learned something today. Come back tomorrow to keep it going." });
      for (const b of BADGES) if (hasBadge(b, after, cat) && !hasBadge(b, before, cat)) push({ mark: b.mark, title: `Badge earned: ${b.name}`, body: b.how });
    };
    window.addEventListener("earned", onEarned);

    const s = streak(readProgress().days);
    if (s.current > 0 && !s.doneToday && firstThisVisit("streak-nudged")) {
      push({ mark: `${s.current}d`, title: `Keep your ${s.current}-day streak`, body: "Finish a lesson, a lab or a quiz today and it carries on." });
    }

    const onProgress = () => {
      const p = readProgress();
      saveReminderState(p.days);
      keepBadges(BADGES.filter((b) => b.earned(p, cat)).map((b) => badgeId(b.id)));
    };
    onProgress();
    window.addEventListener("progress", onProgress);
    return () => {
      window.removeEventListener("earned", onEarned);
      window.removeEventListener("progress", onProgress);
    };
  }, [cat]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-20 z-40 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="toast pop pointer-events-auto flex w-full max-w-sm items-start gap-3 p-3">
          <span className="badge-mark h-11 w-11 text-sm" aria-hidden>
            {t.mark}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{t.title}</p>
            <p className="text-base text-muted">{t.body}</p>
          </div>
          <button className="-m-1 cursor-pointer p-1 text-muted hover:text-ink" aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
