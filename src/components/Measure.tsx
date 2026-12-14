"use client";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { useEffect, useState } from "react";
import type { Progress } from "@/lib/progress";
import { SITE } from "@/lib/site";

// Vercel Web Analytics: page views and a few events, to see where learners stop. No cookies, and
// nothing about the person: no account id, name or email, no class codes, no query strings.
// It only loads on the live site's own address (SITE.url): not in development, on preview
// deployments or in local test builds, where its script does not exist. Decided in the browser, so
// it does not depend on which build variables Vercel passes on.
const live = () => typeof location !== "undefined" && location.host === new URL(SITE.url).host;

// /class/AB12CD34 and similar: class codes are private, so every one is reported as ":code".
const PRIVATE_SEGMENT = /^\/(class|classes|join|teach)\/[^/]+/;

function scrub(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  url.search = "";
  url.hash = "";
  url.pathname = url.pathname.replace(PRIVATE_SEGMENT, (_, kind) => `/${kind}/:code`);
  return { ...event, url: url.toString() };
}

// What was just finished, from the "earned" event progress.ts sends: a lesson, a lab, an interview
// question. The course or lab id only.
function onEarned(event: Event) {
  const { before, after } = (event as CustomEvent<{ before: Progress; after: Progress }>).detail;
  for (const id of after.done.filter((d) => !before.done.includes(d))) {
    if (id.startsWith("lab/")) track("lab solved", { lab: id.slice(4) });
    else if (id.startsWith("interview/")) track("interview question got", { course: id.split("/")[1] ?? "" });
    else track("lesson done", { course: id.split("/")[0], lesson: id });
  }
  for (const [course, score] of Object.entries(after.quiz))
    if (score !== before.quiz[course]) track("quiz finished", { course, best: score >= 70 ? "70+" : "under 70" });
}

// "Open in PocketCode": the app link on Android, the editor on a computer.
function onClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.("a[href]");
  const href = link?.getAttribute("href") ?? "";
  const lab = /(?:pocketcode:\/\/lab\/|#lab=|intent:\/\/lab\/)([a-z0-9-]+)/.exec(href)?.[1];
  if (lab) track("open in pocketcode", { lab, how: href.startsWith("http") ? "computer" : "phone app" });
}

export function Measure() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!live()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is known only in the browser
    setOn(true);
    window.addEventListener("earned", onEarned);
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      window.removeEventListener("earned", onEarned);
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, []);
  return on ? <Analytics mode="production" beforeSend={scrub} /> : null;
}
