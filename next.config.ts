import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

// Defence in depth: these headers limit what a page could do if anything ever got injected.
// Scripts need 'unsafe-inline' because Next.js streams its own inline scripts. The Google and
// Firebase addresses are what Google sign-in (a pop-up plus a hidden frame on the project's auth
// domain) and Firestore need. No upgrade-insecure-requests: the labs link to PocketCode on
// http://127.0.0.1, which must stay http.
const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "";
// A local test build against the Firebase emulators (see src/lib/account.ts) must reach them.
const emulators = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1" ? " http://127.0.0.1:9099 http://127.0.0.1:8181" : "";
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://lh3.googleusercontent.com",
  "font-src 'self'",
  `connect-src 'self' https://apis.google.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://www.googleapis.com${emulators}`,
  `frame-src https://accounts.google.com${authDomain ? ` https://${authDomain}` : ""}${emulators}`,
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
].join("; ");

// The lab runner (src/lib/labRunner.ts) runs learners' code in Web Workers served from /runner/.
// A dedicated worker follows the Content-Security-Policy sent with its own script, not the page's,
// so only these three files may compile WebAssembly (Pyodide, sql.js) or, for JavaScript, eval the
// learner's program; the pages themselves keep the policy above. The workers may fetch only this site.
const runnerCsp = (script: string) =>
  ["default-src 'none'", `script-src 'self' ${script}`, "connect-src 'self'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join("; ");
const runnerHeaders = (file: string, script: string) => ({
  source: `/runner/${file}`,
  headers: [{ key: "Content-Security-Policy", value: runnerCsp(script) }],
});

// The runtimes are copied from node_modules into public/runtimes/<package>-<version>/ by
// scripts/copy-runtimes.mjs (same folder names). The version in the path lets browsers keep them.
const runtimeFolder = (pkg: string) =>
  `/runtimes/${pkg.replace(/\W/g, "")}-${JSON.parse(readFileSync(`node_modules/${pkg}/package.json`, "utf8")).version}/`;

const nextConfig: NextConfig = {
  env: {
    PYODIDE_URL: runtimeFolder("pyodide"),
    SQLJS_URL: runtimeFolder("sql.js"),
    // "production" on the live deployment (Vercel sets VERCEL_ENV in every build), so analytics loads
    // there only (src/components/Measure.tsx). Does not rely on exposing system variables to the browser.
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? "",
  },
  // The browser tests build into their own folder (playwright.config.ts).
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    // Later entries win for the same header.
    runnerHeaders("python.js", "'wasm-unsafe-eval'"),
    runnerHeaders("sql.js", "'wasm-unsafe-eval'"),
    runnerHeaders("javascript.js", "'unsafe-eval'"),
    {
      source: "/runtimes/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
