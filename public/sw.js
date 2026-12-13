// PocketLearn's service worker: only the daily streak reminder (see src/lib/reminder.ts).
// It caches nothing, so the site always loads fresh.

const day = (d) => d.toLocaleDateString("en-CA");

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
  event.waitUntil(self.clients.openWindow("/"));
});
