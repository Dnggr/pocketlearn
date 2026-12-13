"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Registers the service worker (public/sw.js) and saves each page you open, so it still opens
// with no signal. In-app links fetch only page data, not the page, so the page is saved here.
export function OfflinePages() {
  const path = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("caches" in window) || !navigator.onLine) return;
    caches.open("pocketlearn-pages").then((c) => c.add(path)).catch(() => {});
  }, [path]);
  return null;
}
