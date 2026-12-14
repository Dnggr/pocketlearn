import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import { AccountSync } from "@/components/AccountSync";
import { Measure } from "@/components/Measure";
import { Nav } from "@/components/Nav";
import { CatalogProvider } from "@/components/CatalogProvider";
import { OfflinePages } from "@/components/OfflinePages";
import { catalog } from "@/content/catalog";
import { Toasts } from "@/components/Toasts";
import { SITE } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

// Plex Sans for reading, JetBrains Mono for code: both drawn for screens, plain at small sizes.
const sans = IBM_Plex_Sans({ variable: "--font-sans-face", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const mono = JetBrains_Mono({ variable: "--font-mono-face", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, title: `${SITE.name}: ${SITE.tagline}`, description: SITE.description, url: SITE.url },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <CatalogProvider catalog={catalog}>
        <a href="#main" className="sr-only z-30 rounded-md bg-ink px-4 py-2 font-bold text-on-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <AccountSync />
        <Nav />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-5 sm:py-10">{children}</main>
        <footer className="border-t border-line px-5 py-6 text-center font-mono text-sm text-muted">
          <Link className="underline underline-offset-4" href="/progress">
            Your progress: saved in this browser, and on your account when you sign in.
          </Link>{" "}
          ·{" "}
          <Link className="underline underline-offset-4" href="/privacy">
            Privacy
          </Link>
        </footer>
        <div className="h-16 sm:hidden" aria-hidden />
        <Toasts />
        <Measure />
        <Suspense>
          <OfflinePages />
        </Suspense>
        </CatalogProvider>
      </body>
    </html>
  );
}
