"use client";
import { useAccount } from "@/lib/account";
import { SignInButton } from "./AccountButton";

export function HomeAccount() {
  const account = useAccount();
  if (account.state === "off" || account.state === "loading") return null;
  if (account.state === "in")
    return <p className="font-bold">Signed in as {account.name}. Your progress follows you to every device.</p>;
  return (
    <div className="space-y-2">
      <SignInButton label="Sign in with Google to save your progress" />
      {account.error && <p className="font-bold text-warn">{account.error}</p>}
    </div>
  );
}
