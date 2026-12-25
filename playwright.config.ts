import { defineConfig, devices } from "@playwright/test";

// Browser tests against a production build (the service worker only runs there), signed in through
// the Firebase emulators' fake Google accounts, never the real project. `npm run e2e`.
const PORT = 3100;
const firebase = {
  NEXT_PUBLIC_FIREBASE_EMULATORS: "1",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-pocketlearn",
  NEXT_PUBLIC_FIREBASE_API_KEY: "fake",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
  NEXT_PUBLIC_FIREBASE_APP_ID: "fake",
};

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  // Python in the browser and the Firebase emulators both use a lot of CPU: more browsers at once
  // than this makes the sign-in tests time out on a busy machine. CI keeps Playwright's default.
  workers: process.env.CI ? undefined : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      // Pinned: version 16 needs Java 25, and CI and most computers have 21.
      command: "npx -y firebase-tools@15.40.0 emulators:start --only auth,firestore --project demo-pocketlearn",
      url: "http://127.0.0.1:9099",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      // Lets firebase-tools stop its Java emulators too, so no port is left taken.
      gracefulShutdown: { signal: "SIGINT", timeout: 15_000 },
    },
    {
      // Its own build folder, so a running `next dev` is never disturbed.
      command: `npm run build && npm start -- -p ${PORT}`,
      url: `http://127.0.0.1:${PORT}`,
      env: { ...firebase, NEXT_DIST_DIR: ".next-e2e" },
      reuseExistingServer: !process.env.CI,
      timeout: 600_000,
    },
  ],
});
