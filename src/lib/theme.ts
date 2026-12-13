"use client";
import { useSyncExternalStore } from "react";

export const THEME_KEY = "pocketlearn-theme";

// colors: the swatch in the theme menu (background, then accent).
export const themes = [
  { id: "light", name: "Paper", colors: ["#f3f5f2", "#6a4bd6"] },
  { id: "dark", name: "Night", colors: ["#171b24", "#a28cff"] },
  { id: "cyber", name: "Cyberpunk", colors: ["#0c0a17", "#ff2a6d"] },
  { id: "swiss", name: "Swiss", colors: ["#ffffff", "#e30613"] },
  { id: "brutal", name: "Brutalist", colors: ["#ffe970", "#2b50ff"] },
];
// Runs in <head> before the page paints, so the saved theme never flashes in late.
// Only an id we know is written to the DOM, whatever happens to be in storage.
export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}document.documentElement.dataset.theme=${JSON.stringify(themes.map((t) => t.id))}.indexOf(t)<0?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t`;

function subscribe(cb: () => void) {
  window.addEventListener("theme", cb);
  return () => window.removeEventListener("theme", cb);
}

export function useTheme() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme ?? "light",
    () => "light",
  );
}

export function setTheme(id: string) {
  if (!themes.some((t) => t.id === id)) return;
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    // Not saved, but the theme still applies for this visit.
  }
  document.documentElement.dataset.theme = id;
  window.dispatchEvent(new Event("theme"));
}
