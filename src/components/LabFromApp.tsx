"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useCatalog } from "./CatalogProvider";

const labParam = () => new URLSearchParams(window.location.search).get("lab") ?? "";

// Android sends people here (the intent's fallback address) when the app is not installed.
export function LabFromApp() {
  const id = useSyncExternalStore(() => () => {}, labParam, () => "");
  const labs = useCatalog().flatMap((c) => c.labs);
  const lab = id ? labs.find((l) => l.id === id) : undefined;
  if (!lab) return null;
  return (
    <p className="pop rounded-lg border-[1.5px] border-line bg-surface p-4">
      <strong>The PocketCode app is not on this phone yet.</strong> Install it with the steps below, then go back to{" "}
      <Link href={`/labs/${lab.id}`} className="font-bold underline">
        {lab.title}
      </Link>{" "}
      and tap the button again.
    </p>
  );
}
