"use client";
import { useAccount } from "@/lib/account";
import { SignInButton } from "./AccountButton";

// Shows its children only to someone signed in; otherwise says why, and offers Google sign-in.
// heading: shown above, when the children (which have their own) are not.
export function SignedIn({ why, heading, children }: { why: string; heading?: React.ReactNode; children: React.ReactNode }) {
  const account = useAccount();
  if (account.state === "off")
    return (
      <>
        {heading}
        <p className="card p-5">Accounts are not switched on for this copy of PocketLearn, so classes are not available.</p>
      </>
    );
  if (account.state === "loading")
    return (
      <>
        {heading}
        <p className="text-muted">Checking your account...</p>
      </>
    );
  if (account.state === "out")
    return (
      <>
        {heading}
        <div className="card max-w-xl space-y-3 p-5">
          <p>{why}</p>
          <SignInButton />
          {account.error && <p className="font-bold text-warn">{account.error}</p>}
        </div>
      </>
    );
  return <>{children}</>;
}
