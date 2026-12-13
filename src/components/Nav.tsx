"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lessonIds } from "@/content";
import { useProgress } from "@/lib/progress";
import { setTheme, themes, useTheme } from "@/lib/theme";
import { AccountButton } from "./AccountButton";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Courses" },
  { href: "/labs", label: "Pocket Labs" },
  { href: "/pocketcode", label: "App" },
];

export function Nav() {
  const path = usePathname();
  const theme = useTheme();
  const done = useProgress().done.filter((id) => lessonIds.includes(id)).length;
  const here = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/courses" && path.startsWith("/learn")));

  return (
    <header className="top-0 z-10 border-b-2 border-ink bg-surface sm:sticky">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:px-5 sm:py-2.5">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <Logo />
          PocketLearn
        </Link>
        <nav className="order-3 -mx-1 flex w-full items-center gap-1 overflow-x-auto text-base font-bold whitespace-nowrap sm:order-2 sm:mx-0 sm:ml-auto sm:w-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={here(link.href) ? "page" : undefined}
              className={`rounded-md px-2 py-2 transition-colors sm:px-3 sm:py-1 ${here(link.href) ? "bg-ink text-on-ink" : "hover:bg-panel"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <span className="order-2 flex items-center gap-3 sm:order-3">
          <span className="flex items-center gap-2 sm:gap-1.5" role="group" aria-label="Theme">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                aria-pressed={theme === t.id}
                aria-label={`${t.name} theme`}
                title={`${t.name} theme`}
                className={`h-7 w-7 cursor-pointer rounded-full border-2 border-ink transition-transform hover:scale-125 sm:h-6 sm:w-6 ${theme === t.id ? "outline-2 outline-offset-2 outline-pair-orange" : ""}`}
                style={{ background: `linear-gradient(135deg, ${t.colors[0]} 50%, ${t.colors[1]} 50%)` }}
              />
            ))}
          </span>
          <AccountButton />
        </span>
      </div>
      <div className="h-1.5 bg-panel" role="img" aria-label={`${done} of ${lessonIds.length} lessons done`}>
        <div className="h-full bg-pair-green transition-[width] duration-700" style={{ width: `${lessonIds.length ? (done / lessonIds.length) * 100 : 0}%` }} />
      </div>
    </header>
  );
}
