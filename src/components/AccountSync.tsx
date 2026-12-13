"use client";
import { useEffect } from "react";
import { startAccount } from "@/lib/account";

// Starts Firebase Auth once for the whole site, after the page has loaded.
export function AccountSync() {
  useEffect(() => {
    startAccount();
  }, []);
  return null;
}
