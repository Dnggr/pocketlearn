"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lessonId } from "@/content/ids";
import { useCatalog } from "./CatalogProvider";
import { streak } from "@/lib/badges";
import { useProgress } from "@/lib/progress";
import { setTheme, themes, useTheme } from "@/lib/theme";
import { AccountButton } from "./AccountButton";
import { ClassSync } from "./ClassSync";
import { useReview } from "./ReviewCount";
import { Logo } from "./Logo";

// Line icons for the phone tab bar, drawn on a 24px grid.
const icons: Record<string, string> = {
  "/": "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  "/courses": "M5 4h11l3 3v13H5zM9 10h6M9 14h6",
  "/labs": "M9 3h6M10 3v6l-5 10h14L14 9V3",
  "/progress": "M5 20V10M12 20V4M19 20v-7",
  "/pocketcode": "M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2",
};

const links = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/labs", label: "Pocket Labs", short: "Labs" },
  { href: "/progress", label: "Progress" },
  { href: "/pocketcode", label: "App" },
];

export function Nav() {
  const path = usePathname();
  const theme = useTheme();
  const progress = useProgress();
  const lessonIds = useCatalog().flatMap((c) => c.lessons.map((l) => lessonId(c.slug, l.slug)));
  const done = progress.done.filter((id) => lessonIds.includes(id)).length;
  const days = streak(progress.days);
  const { due } = useReview();
  const here = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/courses" && path.startsWith("/learn")));

  return (
    <>
      <ClassSync />
      <header className="site-header top-0 z-20 border-b-2 border-ink bg-surface lg:sticky">
        {/* On a tablet, or a phone held sideways, the links do not fit next to the rest: they get a row of their own. */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 sm:gap-x-3 sm:px-5 lg:py-2.5">
          <Link href="/" className="mr-auto flex items-center gap-2 font-display text-xl font-bold whitespace-nowrap">
            <Logo />
            <span className={`${days.current}${due}`.length > 3 ? "max-[399px]:sr-only" : "max-[359px]:sr-only"}>PocketLearn</span>
          </Link>
          <nav className="order-last -ml-3 hidden w-full items-center gap-1 text-base font-bold whitespace-nowrap sm:flex lg:order-none lg:ml-0 lg:w-auto">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={here(link.href) ? "page" : undefined}
                className={`nav-link rounded-md px-3 py-1 transition-colors ${here(link.href) ? "bg-ink text-on-ink" : "hover:bg-panel"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {days.current > 0 && (
            <Link
              href="/progress"
              className={`flex items-center gap-1 font-mono text-base font-bold whitespace-nowrap ${days.doneToday ? "text-pair-orange" : "text-muted"}`}
              title={days.doneToday ? `${days.current}-day streak` : `${days.current}-day streak: learn something today to keep it`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                <path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z" />
              </svg>
              {days.current}
              <span className="sr-only">-day streak</span>
            </Link>
          )}
          {due > 0 && (
            <Link
              href="/review"
              className="flex items-center gap-1 font-mono text-base font-bold whitespace-nowrap text-pair-blue"
              title={`${due} ${due === 1 ? "question" : "questions"} to review`}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 12a8 8 0 0113.7-5.7L20 8M20 4v4h-4M20 12a8 8 0 01-13.7 5.7L4 16M4 20v-4h4" />
              </svg>
              {due}
              <span className="sr-only"> to review</span>
            </Link>
          )}
          <button
            popoverTarget="theme-menu"
            aria-label="Choose a theme"
            title="Choose a theme"
            className="h-7 w-7 flex-none cursor-pointer rounded-full border-2 border-ink sm:h-6 sm:w-6"
            style={{ background: `linear-gradient(135deg, ${themes.find((t) => t.id === theme)?.colors.join(" 50%, ")} 50%)` }}
          />
          <div id="theme-menu" popover="auto" className="theme-menu card m-0 w-56 p-2">
            <p className="px-2 pb-1 text-sm text-muted">Theme</p>
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                aria-pressed={theme === t.id}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left font-bold hover:bg-panel ${theme === t.id ? "bg-panel" : ""}`}
              >
                <span
                  className="h-6 w-6 flex-none rounded-full border-2 border-ink"
                  style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[1]} 50%)` }}
                  aria-hidden
                />
                {t.name}
                {theme === t.id && <span className="ml-auto text-pair-green">✓</span>}
              </button>
            ))}
          </div>
          <AccountButton short={days.current > 0 && due > 0} />
        </div>
        <div className="h-1.5 bg-panel" role="img" aria-label={`${done} of ${lessonIds.length} lessons done`}>
          <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${lessonIds.length ? (done / lessonIds.length) * 100 : 0}%` }} />
        </div>
      </header>

      <nav aria-label="Main" className="tab-bar fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t-2 border-ink bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={here(link.href) ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 pt-2 pb-1.5 text-xs font-bold ${here(link.href) ? "text-pair-blue" : "text-muted"}`}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={icons[link.href]} />
            </svg>
            {link.short ?? link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
