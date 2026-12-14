import { expect, type Page } from "@playwright/test";
import type { Question } from "../../src/content/types";

// The text a button shows for an option: **bold** and `code` marks are not shown as characters.
export const plain = (text: string) => text.replaceAll("**", "").replaceAll("`", "");

export async function answer(page: Page, question: Question, scope = page.locator("body")) {
  const right = plain(question.options[question.answer]);
  await scope.getByRole("button", { name: right, exact: true }).first().click();
}

// Fails the test on any script error or console error the page reports.
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return { check: () => expect(errors, errors.join("\n")).toEqual([]) };
}

// Signs in with a fresh fake Google account on the Firebase Auth emulator's own sign-in pop-up.
export async function signIn(page: Page, name: string) {
  const popup = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Sign in with Google" }).first().click();
  const p = await popup;
  await p.waitForLoadState("networkidle");
  await p.getByRole("button", { name: "Add new account" }).waitFor();
  // The emulator keeps accounts made earlier in the run: a second device picks the same one.
  const existing = p.getByText(name, { exact: true });
  if (await existing.isVisible()) {
    await existing.click();
    await p.waitForEvent("close");
    return;
  }
  await p.getByRole("button", { name: "Add new account" }).click();
  await p.getByRole("button", { name: /auto-generate user information/i }).click();
  await p.getByRole("textbox").nth(1).fill(name); // Display name
  await p.getByRole("button", { name: "Sign in with Google.com" }).click();
  await p.waitForEvent("close");
}
