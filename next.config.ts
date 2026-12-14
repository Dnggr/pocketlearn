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
  `connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com https://www.googleapis.com${emulators}`,
  `frame-src https://accounts.google.com${authDomain ? ` https://${authDomain}` : ""}${emulators}`,
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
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
