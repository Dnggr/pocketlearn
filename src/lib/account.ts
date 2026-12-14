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

const initial: Account = firebaseReady ? { state: "loading" } : { state: "off" };
let account: Account = initial;
const listeners = new Set<() => void>();
const set = (next: Account) => {
  account = next;
  listeners.forEach((l) => l());
};

// Whose progress this browser holds. On a shared phone or computer the next person must not
// inherit it: it is cleared on sign-out (it is safe in the account), and a different account
// signing in starts from nothing. Progress made before anyone signed in has no owner and is kept.
const OWNER = "pocketlearn-owner";
const owner = () => {
  try {
    return localStorage.getItem(OWNER);
  } catch {
    return null;
  }
};
const setOwner = (uid: string | null) => {
  try {
    if (uid) localStorage.setItem(OWNER, uid);
    else localStorage.removeItem(OWNER);
  } catch {
    // storage blocked: nothing was kept to leak either
  }
};

// The codes of the classes this person joined as a learner: users/{uid}.classes, kept outside
// `progress` (it is not merged or cleared with it). Read by src/lib/classes.ts.
let joined: string[] = [];
const joinedListeners = new Set<() => void>();
const setJoined = (value: unknown) => {
  const next = Array.isArray(value) ? value.filter((c): c is string => typeof c === "string" && /^[2-9A-HJKMNP-Z]{8}$/.test(c)).slice(0, 10) : [];
  if (next.length === joined.length && next.every((c, i) => c === joined[i])) return;
  joined = next;
  joinedListeners.forEach((l) => l());
};
export const getJoined = () => joined;
export function subscribeJoined(cb: () => void) {
  joinedListeners.add(cb);
  return () => joinedListeners.delete(cb);
}

type Store = typeof import("firebase/firestore");
let fs: { store: Store; db: ReturnType<Store["getFirestore"]> } | null = null;
// Firestore and the signed-in person, for src/lib/classes.ts. Null until signed in.
export function firestore() {
  return fs && account.state === "in" ? { ...fs, uid: account.uid, name: account.name, synced: account.synced } : null;
}

let started = false;
let flush: (() => Promise<void>) | null = null;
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
  fs = { store, db };
  // Local testing only (README): a build made with NEXT_PUBLIC_FIREBASE_EMULATORS=1 uses the Firebase
  // emulators, with their fake Google sign-in, instead of the real project.
  if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1") {
    auth.connectAuthEmulator(a, "http://127.0.0.1:9099", { disableWarnings: true });
    store.connectFirestoreEmulator(db, "127.0.0.1", 8181);
  }

  auth.onAuthStateChanged(a, (user) => {
    stopRemote?.();
    stopLocal?.();
    stopRemote = stopLocal = null;
    flush = null;
    setJoined([]);
    if (!user) {
      if (owner()) {
        replaceProgress({});
        setOwner(null);
      }
      set({ state: "out" });
      return;
    }
    // Progress made before signing in has no owner. It is added to the account even if the account
    // was cleared at some point: it belongs to the person signing in now, not to a time before that.
    let adopt = !owner();
    if (owner() && owner() !== user.uid) replaceProgress({});
    setOwner(user.uid);
    const base = { state: "in" as const, uid: user.uid, name: user.displayName ?? user.email ?? "You", email: user.email ?? "", photo: user.photoURL };
    set({ ...base, synced: false });
    const ref = store.doc(db, "users", user.uid);
    let lastSaved: Progress | null = null;

    const save = (p: Progress) => {
      lastSaved = p;
      return store
        .setDoc(ref, { progress: p, name: base.name.slice(0, 100), updated: store.serverTimestamp() }, { merge: true })
        .catch(() => set({ ...base, synced: false }));
    };
    flush = async () => {
      const p = readProgress();
      if (!lastSaved || !same(p, lastSaved)) await save(p);
    };

    // Another device saved: fold it into this browser. This browser has more: save the union.
    stopRemote = store.onSnapshot(
      ref,
      (snap) => {
        const remote = clean(snap.data()?.progress);
        setJoined(snap.data()?.classes);
        let local = readProgress();
        if (adopt && snap.exists()) {
          adopt = false;
          local = { ...local, reset: remote.reset };
        }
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
  if (inAppBrowser()) {
    set({ state: "out", error: "Google sign-in does not work inside this app's browser. Open PocketLearn in Chrome (menu, then Open in browser) and sign in there." });
    return;
  }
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

// "Delete my account": everything PocketLearn keeps about the signed-in person, then the sign-in
// itself. Firebase only deletes a sign-in made in the last few minutes, so it may ask for Google
// again first. The listeners stop first, so this browser does not save the progress back.
export async function deleteAccount() {
  const f = firestore();
  if (!f || !firebaseReady) return;
  const { auth } = await modules();
  const a = auth.getAuth(firebaseApp()!);
  const user = a.currentUser;
  if (!user) return;
  const { deleteClassData } = await import("./classes");
  await deleteClassData();
  stopRemote?.();
  stopLocal?.();
  stopRemote = stopLocal = null;
  flush = null;
  replaceProgress({}); // this browser's copy too, so nothing can be synced back
  await f.store.deleteDoc(f.store.doc(f.db, "users", f.uid));
  try {
    await auth.deleteUser(user);
  } catch (error) {
    if ((error as { code?: string }).code !== "auth/requires-recent-login") throw error;
    try {
      await auth.reauthenticateWithPopup(user, new auth.GoogleAuthProvider());
      await auth.deleteUser(user);
    } catch {
      // The progress and class records are gone already; only the sign-in itself is left. Sign out,
      // so this browser holds nothing, and say how to finish.
      await auth.signOut(a);
      throw new Error("Your progress and classes are deleted. To delete the sign-in too, sign in again and press Delete my account once more.");
    }
  }
  // onAuthStateChanged(null) clears this browser's copy, as on sign-out.
}

export async function signOut() {
  if (!firebaseReady) return;
  const { auth } = await modules();
  await Promise.race([flush?.(), new Promise((r) => setTimeout(r, 3000))]); // save the last tick first, but never hang
  await auth.signOut(auth.getAuth(firebaseApp()!));
}

// Google refuses to sign in inside apps' built-in browsers (Messenger, Facebook, Instagram...),
// with a confusing "disallowed_useragent" page. Say so before trying.
export const inAppBrowser = () =>
  typeof navigator !== "undefined" && /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|MicroMessenger|TikTok|Snapchat|; wv\)/i.test(navigator.userAgent);

export function useAccount() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => account,
    () => initial,
  );
}
