"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Registers the service worker (public/sw.js) and saves each page you open, so it still opens
// with no signal. In-app links fetch only page data, not the page, so the page is saved here.
const MAX_PAGES = 150; // the same limit as public/sw.js

export function OfflinePages() {
  const path = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("caches" in window) || !navigator.onLine) return;
    // Asking for `caches` itself can fail where storage is blocked: inside the function, so it is caught.
    (async () => {
      const c = await caches.open("pocketlearn-pages");
      const page = await fetch(path);
      if (!page.ok) return; // a page that does not exist is not worth keeping
      await c.put(path, page); // saving a page again moves it to the end, as the newest
      const keys = await c.keys();
      await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_PAGES)).map((k) => c.delete(k)));
    })().catch(() => {});
  }, [path]);
  return null;
}
