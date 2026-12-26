// PocketLearn's service worker: pages you have opened keep working offline, and the daily
// streak reminder (see src/lib/reminder.ts).
//   Pages: network first, so you always get the newest version when you have signal; the saved
//          copy is used only when the network fails. src/components/OfflinePages.tsx saves each
//          page you open, including ones reached by in-app links.
//   /_next/static, /runtimes: these addresses change with their content, so a saved copy is never
//          stale. /runtimes (Python, about 12 MB, and SQLite) is saved the first time it is used.
//   /runner, /api/labs, /api/review, /api/search: network first, the saved copy without signal, so
//          a lab you have opened can be run and checked offline, and the search works.

const PAGES = "pocketlearn-pages";
const MAX_PAGES = 150; // about 150 lessons and labs, a few MB; the oldest go first (OfflinePages.tsx uses the same number)
const STATIC = "pocketlearn-static";
const RUNTIMES = "pocketlearn-runtimes";
const DATA = "pocketlearn-data";
const SLOW = 6000; // with a saved copy at hand, do not wait longer than this for a bad connection

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const OFFLINE = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Offline | PocketLearn</title><body style="font-family:system-ui,sans-serif;max-width:34rem;margin:3rem auto;padding:0 1rem;line-height:1.5"><h1>You are offline</h1><p>This page has not been saved on this phone yet. Pages you have opened before still work without signal.</p><p><a href="/">Go to the home page</a></p></body></html>`;

async function page(request) {
  const cache = await caches.open(PAGES);
  const { origin, pathname } = new URL(request.url); // one copy per page, whatever its query
  const keep = (response) => response.ok && cache.put(origin + pathname, response.clone()).then(() => trim(cache, MAX_PAGES));
  try {
    const response = await fresh(request, () => cache.match(request, { ignoreSearch: true }), keep);
    keep(response);
    return response;
  } catch {
    return (await cache.match(request, { ignoreSearch: true })) ?? new Response(OFFLINE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

// The network's answer. When it takes too long and there is a saved copy, gives up so the copy is used.
// `late` gets the answer that comes after that, so the next visit has it.
async function fresh(request, saved, late) {
  const answer = fetch(request);
  let waiting = true;
  answer.then((response) => waiting || late(response)).catch(() => {}); // it may still fail after we stopped waiting
  const slow = new Promise((resolve) => setTimeout(resolve, SLOW));
  const first = await Promise.race([answer, slow]);
  if (first) return first;
  if (await saved()) {
    waiting = false;
    throw new Error("too slow");
  }
  return answer;
}

async function data(request) {
  const cache = await caches.open(DATA);
  const keep = (response) => response.ok && cache.put(request, response.clone()).then(() => trim(cache, 200));
  try {
    const response = await fresh(request, () => cache.match(request), keep);
    keep(response);
    return response;
  } catch (error) {
    const saved = await cache.match(request);
    if (saved) return saved;
    throw error;
  }
}

// One version of each runtime: saving a file of a new version drops the old version's.
async function runtime(request) {
  const cache = await caches.open(RUNTIMES);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    const [, , folder] = new URL(request.url).pathname.split("/");
    const kind = folder.split("-")[0];
    cache
      .put(request, copy)
      .then(() => cache.keys())
      .then((keys) => Promise.all(keys.filter((k) => new URL(k.url).pathname.startsWith(`/runtimes/${kind}-`) && !k.url.includes(`/${folder}/`)).map((k) => cache.delete(k))))
      .catch(() => {}); // no room: it is downloaded again next time
  }
  return response;
}

async function asset(request) {
  const cache = await caches.open(STATIC);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone()).then(() => trim(cache, 400));
  return response;
}

// Keep a cache from growing without end (each deploy brings new file names; every page opened adds
// one): drop the oldest once there are too many. A page saved again moves to the end.
async function trim(cache, max) {
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - max)).map((k) => cache.delete(k)));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(page(request));
  else if (url.pathname.startsWith("/_next/static/")) event.respondWith(asset(request));
  else if (url.pathname.startsWith("/runtimes/")) event.respondWith(runtime(request));
  else if (/^\/((runner|api\/labs|api\/review)\/|api\/search$)/.test(url.pathname)) event.respondWith(data(request));
});

const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

async function remind() {
  const cache = await caches.open("pocketlearn-reminder");
  const saved = await cache.match("/__reminder");
  if (!saved) return;
  const { days = [], reminded } = await saved.json();
  const now = new Date();
  const today = day(now);
  if (days.includes(today) || reminded === today) return;

  let streak = 0;
  const d = new Date(now);
  d.setHours(12);
  d.setDate(d.getDate() - 1);
  while (days.includes(day(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }

  await self.registration.showNotification(streak > 0 ? `Keep your ${streak}-day streak` : "Time for a little code", {
    body: streak > 0 ? "One lesson today keeps it going." : "Five minutes on PocketLearn: pick up where you left off.",
    icon: "/icon-192.png",
    tag: "streak",
  });
  await cache.put("/__reminder", new Response(JSON.stringify({ days, reminded: today })));
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "streak-reminder") event.waitUntil(remind());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((open) => (open.length ? open[0].focus() : self.clients.openWindow("/"))),
  );
});
