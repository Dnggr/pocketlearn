"use client";
import { useSyncExternalStore } from "react";
import type { Unsubscribe } from "firebase/firestore";
import { firebaseApp, firebaseReady } from "./firebase";
import { clean, merge, readProgress, replaceProgress, same, type Progress } from "./progress";

// Sign-in is Google only. Progress lives in localStorage as before; when someone is signed in it is
// also kept in Firestore at users/{uid}, so a phone and a laptop share it. Firebase is loaded only
// in the browser and only when it is configured.

export type Account =
  | { state: "off" } // Firebase is not configured for this deployment
  | { state: "loading" }
  | { state: "out"; error?: string }
  | { state: "in"; uid: string; name: string; email: string; photo: string | null; synced: boolean };

let account: Account = firebaseReady ? { state: "loading" } : { state: "off" };
const listeners = new Set<() => void>();
const set = (next: Account) => {
  account = next;
  listeners.forEach((l) => l());
};

let started = false;
let stopRemote: Unsubscribe | null = null;
let stopLocal: (() => void) | null = null;

async function modules() {
  const [auth, store] = await Promise.all([import("firebase/auth"), import("firebase/firestore")]);
  return { auth, store };
}

// Called once, from <AccountSync /> in the layout.
export async function startAccount() {
  if (started || !firebaseReady) return;
  started = true;
  const app = firebaseApp()!;
  const { auth, store } = await modules();
  const a = auth.getAuth(app);
  const db = store.getFirestore(app);

  auth.onAuthStateChanged(a, (user) => {
    stopRemote?.();
    stopLocal?.();
    stopRemote = stopLocal = null;
    if (!user) {
      set({ state: "out" });
      return;
    }
    const base = { state: "in" as const, uid: user.uid, name: user.displayName ?? user.email ?? "You", email: user.email ?? "", photo: user.photoURL };
    set({ ...base, synced: false });
    const ref = store.doc(db, "users", user.uid);
    let lastSaved: Progress | null = null;

    const save = (p: Progress) => {
      lastSaved = p;
      store
        .setDoc(ref, { progress: p, name: base.name, updated: store.serverTimestamp() }, { merge: true })
        .catch(() => set({ ...base, synced: false }));
    };

    // Another device saved: fold it into this browser. This browser has more: save the union.
    stopRemote = store.onSnapshot(
      ref,
      (snap) => {
        const remote = clean(snap.data()?.progress);
        const local = readProgress();
        const both = merge(local, remote);
        if (!same(both, local)) replaceProgress(both);
        if (!same(both, remote) && !(lastSaved && same(both, lastSaved))) save(both);
        set({ ...base, synced: true });
      },
      () => set({ ...base, synced: false }),
    );

    let timer: ReturnType<typeof setTimeout> | undefined;
    const onLocal = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const p = readProgress();
        if (!lastSaved || !same(p, lastSaved)) save(p);
      }, 800);
    };
    window.addEventListener("progress", onLocal);
    stopLocal = () => {
      clearTimeout(timer);
      window.removeEventListener("progress", onLocal);
    };
  });
}

export async function signIn() {
  if (!firebaseReady) return;
  const { auth } = await modules();
  const provider = new auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    await auth.signInWithPopup(auth.getAuth(firebaseApp()!), provider);
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return;
    const why: Record<string, string> = {
      "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
      "auth/unauthorized-domain": "Sign-in is not set up for this address yet.",
      "auth/operation-not-allowed": "Google sign-in is not switched on for PocketLearn yet.",
      "auth/configuration-not-found": "Google sign-in is not switched on for PocketLearn yet.",
      "auth/network-request-failed": "No connection. Check you are online and try again.",
    };
    set({ state: "out", error: why[code] ?? `Sign-in did not work (${code || "unknown error"}).` });
  }
}

export async function signOut() {
  if (!firebaseReady) return;
  const { auth } = await modules();
  await auth.signOut(auth.getAuth(firebaseApp()!));
}

export function useAccount() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => account,
    () => (firebaseReady ? ({ state: "loading" } as Account) : ({ state: "off" } as Account)),
  );
}
