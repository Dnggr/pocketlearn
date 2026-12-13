"use client";
import { getApps, initializeApp, type FirebaseApp } from "firebase/app";

// The web config is public by design: it names the project, it does not grant access.
// Access is decided by the Firestore rules (firestore.rules). Without the variables the site
// still works, with progress kept in this browser only.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey && config.projectId && config.authDomain && config.appId);

export function firebaseApp(): FirebaseApp | null {
  if (!firebaseReady || typeof window === "undefined") return null;
  return getApps()[0] ?? initializeApp(config);
}
