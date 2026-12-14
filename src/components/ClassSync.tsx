"use client";
import { useEffect } from "react";
import { useAccount } from "@/lib/account";
import { scheduleClassSync, useJoined } from "@/lib/classes";
import { useCatalog } from "./CatalogProvider";

// Keeps the learner's counts up to date in the classes they joined (src/lib/classes.ts).
// Does nothing for anyone not in a class.
export function ClassSync() {
  const catalog = useCatalog();
  const joined = useJoined();
  const account = useAccount();
  const synced = account.state === "in" && account.synced;
  useEffect(() => {
    if (!synced || joined.length === 0) return;
    scheduleClassSync(catalog, 300);
    const onProgress = () => scheduleClassSync(catalog);
    window.addEventListener("progress", onProgress);
    return () => window.removeEventListener("progress", onProgress);
  }, [synced, joined, catalog]);
  return null;
}
