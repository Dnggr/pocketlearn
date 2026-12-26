"use client";

// The daily streak reminder. There is no server: public/sw.js is woken by the browser about once
// a day (Periodic Background Sync) and reads the learner's recent days from this cache entry.
// Chrome on Android only offers that to sites installed as an app.
const CACHE = "pocketlearn-reminder";
const KEY = "pocketlearn-reminder";
const TAG = "streak-reminder";

export function saveReminderState(days: string[]) {
  if (!("caches" in window)) return;
  // Asking for `caches` itself can fail where storage is blocked: inside the function, so it is caught.
  (async () => {
    const c = await caches.open(CACHE);
    // Keep the day the last reminder went out (public/sw.js), so opening the site does not bring a second one.
    const saved = await c.match("/__reminder");
    const reminded: unknown = saved && (await saved.json().catch(() => ({}))).reminded;
    await c.put("/__reminder", new Response(JSON.stringify({ days: days.slice(-60), reminded })));
  })().catch(() => {});
}

type Registration = ServiceWorkerRegistration & { periodicSync?: { register(tag: string, o: { minInterval: number }): Promise<void>; unregister(tag: string): Promise<void> } };

export const reminderOn = () => {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false; // storage blocked
  }
};

// Returns what happened, in words the page can show.
export async function enableReminder(): Promise<"on" | "blocked" | "install" | "unsupported"> {
  if (!("serviceWorker" in navigator) || !("Notification" in window)) return "unsupported";
  if ((await Notification.requestPermission()) !== "granted") return "blocked";
  const reg = (await navigator.serviceWorker.register("/sw.js")) as Registration;
  await navigator.serviceWorker.ready;
  if (!reg.periodicSync) return "unsupported";
  try {
    await reg.periodicSync.register(TAG, { minInterval: 12 * 60 * 60 * 1000 });
  } catch {
    return "install"; // the browser allows it only once the site is installed
  }
  try {
    localStorage.setItem(KEY, "on");
  } catch {
    // storage blocked: the reminder is on, this page just cannot remember that it is
  }
  return "on";
}

export async function disableReminder() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked: there was nothing to remove
  }
  const reg = (await navigator.serviceWorker?.getRegistration()) as Registration | undefined;
  await reg?.periodicSync?.unregister(TAG).catch(() => {});
}
