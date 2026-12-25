"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { CatalogCourse } from "@/content/types";
import { firestore, getJoined, subscribeJoined, useAccount } from "./account";
import { CODE, newCode, parseSummary, summarize, type CourseCounts } from "./classSummary";
import { clean, merge, readProgress } from "./progress";

// Class mode (opt-in). A teacher makes a class and shares its code; a learner who joins shares
// their name and their counts per course (src/lib/classSummary.ts), nothing else. Who can read and
// write what is decided by firestore.rules:
//   classes/{code}                 { owner, name, created }       made and deleted by the teacher
//   classes/{code}/members/{uid}   { name, summary, updated }     written only by that learner,
//                                                                 read by them and the teacher
//   teachers/{uid}                 { classes: [codes] }           the teacher's classes, at most 20
//   users/{uid}.classes            [codes]                        the classes a learner joined

export const MAX_CLASSES = 20;
export const MAX_JOINED = 10;

export type ClassInfo = { code: string; name: string; owner: string };
export type Member = { uid: string; name: string; courses: Record<string, CourseCounts>; updated: Date | null };

function need() {
  const f = firestore();
  if (!f) throw new Error("Sign in with Google first.");
  return f;
}

const errorCode = (e: unknown) => (e as { code?: string }).code ?? "";

export function explain(e: unknown) {
  const code = errorCode(e);
  if (code === "permission-denied") return "You do not have access to this class.";
  if (code === "unavailable") return "No connection. Check you are online and try again.";
  return e instanceof Error && !code ? e.message : `Something went wrong (${code || "unknown error"}).`;
}

// --- Teacher ---

export async function createClass(name: string) {
  const { store, db, uid } = need();
  const clean = name.trim().slice(0, 60);
  if (!clean) throw new Error("Give the class a name.");
  const teacher = store.doc(db, "teachers", uid);
  const had = (await store.getDoc(teacher)).data()?.classes;
  if (Array.isArray(had) && had.length >= MAX_CLASSES) throw new Error(`You can have up to ${MAX_CLASSES} classes. Delete one to make another.`);
  // A code that is taken makes the write an update, which the rules refuse: try another.
  for (let attempt = 0; ; attempt++) {
    const code = newCode();
    const batch = store.writeBatch(db);
    batch.set(teacher, { classes: store.arrayUnion(code) }, { merge: true });
    batch.set(store.doc(db, "classes", code), { owner: uid, name: clean, created: store.serverTimestamp() });
    try {
      await batch.commit();
      return code;
    } catch (e) {
      if (errorCode(e) !== "permission-denied" || attempt >= 3) throw e;
    }
  }
}

export function useMyClasses() {
  const account = useAccount();
  const uid = account.state === "in" ? account.uid : null;
  const [state, setState] = useState<{ uid: string | null; classes: ClassInfo[] | null; error?: string }>({ uid: null, classes: null });
  useEffect(() => {
    const f = firestore();
    if (!uid || !f) return;
    const { store, db } = f;
    return store.onSnapshot(
      store.query(store.collection(db, "classes"), store.where("owner", "==", uid)),
      (snap) =>
        setState({
          uid,
          classes: snap.docs
            .map((d) => ({ code: d.id, name: String(d.data().name ?? ""), owner: uid, created: d.data().created?.toMillis?.() ?? 0 }))
            .sort((a, b) => b.created - a.created),
        }),
      (e) => setState({ uid, classes: [], error: explain(e) }),
    );
  }, [uid]);
  return state.uid === uid ? state : { uid, classes: null };
}

// The class and its members, live. Refused by the rules unless you own the class.
export function useClassMembers(code: string) {
  const account = useAccount();
  const uid = account.state === "in" ? account.uid : null;
  const [state, setState] = useState<{ key: string; info?: ClassInfo | null; members?: Member[]; error?: string }>({ key: "" });
  const key = `${uid}/${code}`;
  useEffect(() => {
    const f = firestore();
    if (!uid || !f || !CODE.test(code)) return;
    const { store, db } = f;
    let stop = () => {};
    let live = true;
    store
      .getDoc(store.doc(db, "classes", code))
      .then((snap) => {
        if (!live) return;
        if (!snap.exists()) return setState({ key, info: null });
        const info = { code, name: String(snap.data().name ?? ""), owner: String(snap.data().owner ?? "") };
        if (info.owner !== uid) return setState({ key, info, error: "This class belongs to someone else. Only its teacher can see who is in it." });
        stop = store.onSnapshot(
          store.collection(db, "classes", code, "members"),
          (members) =>
            setState({
              key,
              info,
              members: members.docs.map((d) => ({
                uid: d.id,
                name: String(d.data().name ?? "").slice(0, 60),
                courses: parseSummary(d.data().summary),
                updated: d.data().updated?.toDate?.() ?? null,
              })),
            }),
          (e) => setState({ key, info, error: explain(e) }),
        );
      })
      .catch((e) => live && setState({ key, error: explain(e) }));
    return () => {
      live = false;
      stop();
    };
  }, [uid, code, key]);
  return state.key === key ? state : { key };
}

export async function removeMember(code: string, member: string) {
  const { store, db } = need();
  await store.deleteDoc(store.doc(db, "classes", code, "members", member));
}

// Members first (the rules check the class to let the owner delete them), then the class itself
// and its code in teachers/{uid}, together.
export async function deleteClass(code: string) {
  const { store, db, uid } = need();
  const members = await store.getDocs(store.collection(db, "classes", code, "members"));
  for (let i = 0; i < members.docs.length; i += 400) {
    const batch = store.writeBatch(db);
    members.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  const batch = store.writeBatch(db);
  batch.delete(store.doc(db, "classes", code));
  batch.update(store.doc(db, "teachers", uid), { classes: store.arrayRemove(code) });
  await batch.commit();
}

// --- Learner ---

export async function getClass(code: string): Promise<ClassInfo | null> {
  const { store, db } = need();
  const snap = await store.getDoc(store.doc(db, "classes", code));
  return snap.exists() ? { code, name: String(snap.data().name ?? ""), owner: String(snap.data().owner ?? "") } : null;
}

export async function joinClass(code: string, name: string, catalog: CatalogCourse[]) {
  const { store, db, uid, name: accountName, synced } = need();
  // Until the account's progress has arrived, this browser's copy may be empty: writing it now
  // would replace the account's.
  if (!synced) throw new Error("Still connecting to your account. Try again in a moment.");
  const shown = name.trim().slice(0, 60);
  if (!shown) throw new Error("Write the name your teacher will see.");
  const joined = getJoined();
  if (!joined.includes(code) && joined.length >= MAX_JOINED) throw new Error(`You can be in up to ${MAX_JOINED} classes. Leave one first.`);
  const summary = summarize(readProgress(), catalog);
  // Both or neither: the record in the class, and the class in the learner's list (so /join can
  // always offer to leave it). Someone who has not done anything yet has no users/{uid} record:
  // this makes it (the rules need the whole record). Progress here is already merged with the
  // account's (src/lib/account.ts), checked by `synced` above.
  // A transaction, not a batch: a batch made without a connection is sent later, over whatever
  // another device has saved in the meantime (see src/lib/account.ts).
  const user = store.doc(db, "users", uid);
  await store.runTransaction(db, async (t) => {
    const progress = merge(readProgress(), clean((await t.get(user)).data()?.progress));
    t.set(store.doc(db, "classes", code, "members", uid), { name: shown, summary, updated: store.serverTimestamp() });
    t.set(user, { progress, name: accountName.slice(0, 100), updated: store.serverTimestamp(), classes: store.arrayUnion(code) }, { merge: true });
  });
  written.set(`${uid}:${code}`, summary);
}

// Leaving deletes the learner's record in the class: the teacher no longer sees anything.
export async function leaveClass(code: string) {
  const { store, db, uid } = need();
  try {
    await store.deleteDoc(store.doc(db, "classes", code, "members", uid));
  } catch (e) {
    if (errorCode(e) !== "permission-denied") throw e; // the class is already gone
  }
  written.delete(`${uid}:${code}`);
  await forget(code);
}

async function forget(code: string) {
  const { store, db, uid } = need();
  await store.updateDoc(store.doc(db, "users", uid), { classes: store.arrayRemove(code), updated: store.serverTimestamp() });
}

export const useJoined = () => useSyncExternalStore(subscribeJoined, getJoined, () => NONE);
const NONE: string[] = [];

// Keeps each class the learner is in up to date with their counts, a moment after progress changes.
// Only ever updates an existing record: a learner the teacher removed is not put back. Mounted once,
// from <Nav /> (src/components/ClassSync.tsx).
const written = new Map<string, string>(); // "uid:code" -> summary last saved this session
let timer: ReturnType<typeof setTimeout> | undefined;

export function scheduleClassSync(catalog: CatalogCourse[], delay = 1500) {
  clearTimeout(timer);
  timer = setTimeout(() => void syncClasses(catalog), delay);
}

async function syncClasses(catalog: CatalogCourse[]) {
  const f = firestore();
  if (!f) return;
  const { store, db, uid } = f;
  const summary = summarize(readProgress(), catalog);
  for (const code of getJoined()) {
    const ref = store.doc(db, "classes", code, "members", uid);
    const k = `${uid}:${code}`;
    try {
      if (!written.has(k)) {
        const snap = await store.getDoc(ref);
        if (!snap.exists()) throw Object.assign(new Error("removed"), { code: "not-found" });
        written.set(k, String(snap.data().summary ?? ""));
      }
      if (written.get(k) === summary) continue;
      await store.updateDoc(ref, { summary, updated: store.serverTimestamp() });
      written.set(k, summary);
    } catch (e) {
      // Removed by the teacher, or the class was deleted: stop sharing with it.
      if (errorCode(e) === "not-found" || errorCode(e) === "permission-denied") {
        written.delete(k);
        await forget(code).catch(() => {});
      }
    }
  }
}

// --- Deleting an account (src/lib/account.ts, deleteAccount) ---

// Everything class mode keeps about this person: their record in every class they joined, and
// every class they made (with its learners' records). Left behind: teachers/{uid} with an empty
// list, which holds nothing about anyone.
export async function deleteClassData() {
  const { store, db, uid } = need();
  for (const code of getJoined()) {
    try {
      await store.deleteDoc(store.doc(db, "classes", code, "members", uid));
    } catch (e) {
      if (errorCode(e) !== "permission-denied") throw e; // the class is already gone
    }
  }
  const teacher = await store.getDoc(store.doc(db, "teachers", uid));
  const made: unknown = teacher.data()?.classes;
  for (const code of Array.isArray(made) ? made : []) if (typeof code === "string" && CODE.test(code)) await deleteClass(code);
}
