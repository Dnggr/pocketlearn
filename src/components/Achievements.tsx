"use client";
import { useState, useSyncExternalStore } from "react";
import { BADGES, hasBadge, shift, streak } from "@/lib/badges";
import { useCatalog } from "./CatalogProvider";
import { today, useProgress } from "@/lib/progress";
import { disableReminder, enableReminder, reminderOn } from "@/lib/reminder";

const why = {
  blocked: "Notifications are blocked for this site. Allow them in your browser's site settings, then try again.",
  install:
    "Install PocketLearn first: in Chrome's menu tap Add to Home screen, open PocketLearn from your home screen, and turn the reminder on there.",
  unsupported:
    "This browser can't send reminders while PocketLearn is closed. Chrome on Android can, once PocketLearn is installed. You'll still get a reminder here when you open the site.",
};

// The 14 days up to and including the given one, oldest first.
const fortnight = (last: string) => Array.from({ length: 14 }, (_, i) => shift(last, i - 13));
const noop = () => () => {};

function Reminder() {
  const stored = useSyncExternalStore(noop, reminderOn, () => false);
  const [status, setStatus] = useState<"on" | "off" | keyof typeof why | null>(null);
  const on = status === null ? stored : status === "on";
  return (
    <div className="card space-y-3 p-5">
      <h3 className="text-xl">Daily reminder</h3>
      <p className="text-base">
        {on
          ? "On. On a day you haven't learned anything yet, your phone gets one notification to keep your streak."
          : "Get one notification a day, only on days you haven't learned anything yet."}
      </p>
      {status && status !== "on" && status !== "off" && <p className="text-base font-bold">{why[status]}</p>}
      {on ? (
        <button className="btn btn-quiet" onClick={() => disableReminder().then(() => setStatus("off"))}>
          Turn the reminder off
        </button>
      ) : (
        <button className="btn" onClick={() => enableReminder().then(setStatus)}>
          Turn on the daily reminder
        </button>
      )}
    </div>
  );
}

export function Achievements() {
  const progress = useProgress();
  const s = streak(progress.days);
  const days = new Set(progress.days);
  const now = useSyncExternalStore(noop, today, () => ""); // dates only in the browser
  const cat = useCatalog();
  const earned = BADGES.filter((b) => hasBadge(b, progress, cat)).length;

  return (
    <>
      <section>
        <h2 className="text-3xl">Streak</h2>
        <p className="mt-2 text-xl">
          <strong className="text-3xl">{s.current}</strong> {s.current === 1 ? "day" : "days"} in a row
          {s.best > s.current && <span className="text-muted">, best {s.best}</span>}.{" "}
          {s.current > 0 && !s.doneToday && <span className="font-bold">Learn something today to keep it.</span>}
          {s.current === 0 && <span className="text-muted">Finish a lesson, a lab or a quiz to start one.</span>}
        </p>
        <ol className="mt-4 flex gap-1.5" aria-label="The last 14 days">
          {(now ? fortnight(now) : []).map((d) => (
            <li
              key={d}
              title={d}
              className={`h-7 flex-1 rounded ${days.has(d) ? "bg-pair-orange" : "border-[1.5px] border-line"} ${d === now ? "outline-2 outline-offset-2 outline-ink" : ""}`}
            >
              <span className="sr-only">
                {d}: {days.has(d) ? "learned" : "nothing"}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-5">
          <Reminder />
        </div>
      </section>

      <section>
        <h2 className="text-3xl">Badges</h2>
        <p className="mt-2 text-muted">
          {earned} of {BADGES.length} earned.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {BADGES.map((b) => {
            const got = hasBadge(b, progress, cat);
            return (
              <li key={b.id} className={`flex items-center gap-3 rounded-lg p-3 ${got ? "card" : "border-[1.5px] border-dashed border-line"}`}>
                <span className={`badge-mark h-12 w-12 text-sm ${got ? "" : "badge-locked"}`} aria-hidden>
                  {b.mark}
                </span>
                <span className="min-w-0">
                  <span className={`block font-bold ${got ? "" : "text-muted"}`}>
                    {b.name}
                    {!got && <span className="sr-only"> (not earned yet)</span>}
                  </span>
                  <span className="block text-base text-muted">{b.how}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
