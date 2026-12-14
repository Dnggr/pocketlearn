"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { POCKETCODE, SITE } from "@/lib/site";

const isAndroid = () => /Android/i.test(navigator.userAgent);
export const useAndroid = () => useSyncExternalStore(() => () => {}, isAndroid, () => false);

// The app registers pocketcode://lab/<id>. In Chrome and Brave on Android an intent:// address
// works more reliably than the bare scheme, and falls back to the install page when the app is
// missing. Only the lab id travels in the link: PocketCode downloads the lab from this site itself.
export function appLink(id: string) {
  const fallback = encodeURIComponent(`${SITE.url}/pocketcode?lab=${id}`);
  return `intent://lab/${id}#Intent;scheme=pocketcode;package=${POCKETCODE.appPackage};S.browser_fallback_url=${fallback};end`;
}
// PocketCode in a browser tab (Linux, WSL, or Chrome on the phone without the app).
export const editorLink = (id: string) => `${POCKETCODE.editor}#lab=${id}`;

// here: the lab also runs on this page (Python, JavaScript, SQL), so off Android PocketCode is the other way.
export function OpenInPocketCode({ id, file, here = false }: { id: string; file: string; here?: boolean }) {
  const android = useAndroid();
  return (
    <div className="card space-y-3 p-5">
      <p className="font-display text-2xl font-bold">{here && !android ? "Or do it in PocketCode" : "Do it in PocketCode"}</p>
      {android ? (
        <>
          <a href={appLink(id)} className="btn block w-full text-center whitespace-normal text-lg">
            ▶ Open in PocketCode
          </a>
          <p className="text-base">
            The app makes <code className="font-mono">labs/{id}/{file}</code>, opens it, and gives you a <strong>Check</strong> button that runs the tests.
            When they all pass, tap <strong>Back to PocketLearn</strong> to save it.
          </p>
          <p className="text-base text-muted">
            No app yet? <Link href="/pocketcode" className="font-bold underline">Get PocketCode</Link>. Using PocketCode in Chrome instead?{" "}
            <a href={editorLink(id)} className="font-bold underline">
              Open it in the editor tab
            </a>
            .
          </p>
        </>
      ) : (
        <>
          <p className="text-base">
            {here
              ? "PocketCode is the editor for your Android phone, with files that stay and a Check button too. Open this page on your phone and tap the button there, or run PocketCode on this computer (Linux or Windows with WSL):"
              : "Pocket Labs open in PocketCode, the editor on your Android phone. Open this page on your phone and tap the button there, or run PocketCode on this computer (Linux or Windows with WSL):"}
          </p>
          <a href={editorLink(id)} className="btn btn-quiet block w-full text-center whitespace-normal">
            Open in PocketCode on this computer
          </a>
          <p className="text-base text-muted">
            <Link href="/pocketcode" className="font-bold underline">
              How to install PocketCode
            </Link>
          </p>
        </>
      )}
    </div>
  );
}
