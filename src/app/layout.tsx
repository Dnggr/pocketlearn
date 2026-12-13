import type { Metadata } from "next";
import Link from "next/link";
import { Recursive } from "next/font/google";
import { AccountSync } from "@/components/AccountSync";
import { Nav } from "@/components/Nav";
import { SITE } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

// Recursive was drawn for code and interfaces: its MONO and CASL axes give the code, the headings
// and the body text from one family.
const recursive = Recursive({ variable: "--font-recursive", subsets: ["latin"], axes: ["CASL", "MONO"] });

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
    <html lang="en" suppressHydrationWarning className={`${recursive.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AccountSync />
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-5 sm:py-10">{children}</main>
        <footer className="border-t border-line px-5 py-6 text-center font-mono text-sm text-muted">
          <Link className="underline underline-offset-4" href="/progress">
            Your progress: saved in this browser, and on your account when you sign in.
          </Link>
        </footer>
      </body>
    </html>
  );
}
