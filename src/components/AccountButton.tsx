"use client";
import Link from "next/link";
import { signIn, useAccount } from "@/lib/account";

export function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5 flex-none" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function SignInButton({ label = "Sign in with Google", className = "" }: { label?: string; className?: string }) {
  return (
    <button className={`btn btn-quiet inline-flex items-center gap-2 text-left whitespace-normal ${className}`} onClick={() => signIn()}>
      <GoogleMark />
      {label}
    </button>
  );
}

// Top bar: a sign-in button, or the signed-in person's picture linking to their progress.
// `short`: the bar is full, so a phone shows the picture without the words.
export function AccountButton({ short = false }: { short?: boolean }) {
  const words = short ? "max-[479px]:sr-only" : "max-[399px]:sr-only";
  const account = useAccount();
  if (account.state === "off") return null;
  if (account.state === "loading") return <span className="h-8 w-8 animate-pulse rounded-full bg-panel" aria-hidden />;
  if (account.state === "out")
    return (
      <>
        <button className="flex cursor-pointer items-center gap-1.5 rounded-md border-[1.5px] border-ink px-2 py-1 text-base font-bold whitespace-nowrap hover:bg-surface" onClick={() => signIn()}>
          <GoogleMark />
          <span className={words}>Sign in</span>
        </button>
        {account.error && (
          <p role="alert" className="pop fixed inset-x-4 bottom-20 z-40 mx-auto sm:bottom-4 max-w-md rounded-md bg-ink px-4 py-3 text-on-ink">
            {account.error}
          </p>
        )}
      </>
    );
  return (
    <Link href="/progress" className="flex items-center gap-2 rounded-full border-2 border-ink p-0.5 pr-3 text-base font-bold hover:bg-panel" title={account.email}>
      {account.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={account.photo} alt="" width={28} height={28} referrerPolicy="no-referrer" className="h-7 w-7 rounded-full" />
      ) : (
        <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-on-ink">{account.name[0]}</span>
      )}
      <span className={`max-w-[8rem] truncate ${words}`}>{account.name.split(" ")[0]}</span>
    </Link>
  );
}
