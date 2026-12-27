import { expect, type Page } from "@playwright/test";
import type { Question } from "../../src/content/types";

// The text a button shows for an option: **bold** and `code` marks are not shown as characters.
export const plain = (text: string) => text.replaceAll("**", "").replaceAll("`", "");

export async function answer(page: Page, question: Question, scope = page.locator("body")) {
  const right = plain(question.options[question.answer]);
  await scope.getByRole("button", { name: right, exact: true }).first().click();
}

// A quiz picks its questions at random: waits for the counter ("Question 3 of 20"), finds which
// question is on the page and answers it, right or wrong. Gives the question's text.
export async function answerShown(page: Page, counter: string, bank: Question[], right = true) {
  await expect(page.getByText(counter, { exact: true })).toBeVisible();
  const options = await page.locator("main .grid > button").allInnerTexts();
  const key = (texts: string[]) => texts.map((t) => plain(t).replace(/\s+/g, " ").trim()).sort().join("|");
  const found = bank.filter((q) => key(q.options) === key(options));
  const heading = plain(await page.locator("main .font-bold").allInnerTexts().then((t) => t.join("\n"))).replace(/\s+/g, " ");
  const question = found.length > 1 ? found.find((q) => heading.includes(plain(q.q).replace(/\s+/g, " ").trim())) : found[0];
  expect(question, `no such question: ${options.join(" | ")}`).toBeDefined();
  await answer(page, { ...question!, answer: right ? question!.answer : (question!.answer + 1) % question!.options.length });
  return question!.q;
}

// Two requests Google's own scripts make now and then, on any page, and the site's connect-src blocks.
// Nothing on the page depends on them. Only the blocked request is let through, not other errors about it.
const BLOCKED_BY_DESIGN = ["https://apis.google.com/js/gen_204", "https://www.google.com/images/cleardot.gif"];
const blockedByDesign = (text: string) =>
  text.includes("Content Security Policy") && BLOCKED_BY_DESIGN.some((url) => text.includes(url));

// Fails the test on any other script error or console error the page reports.
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !blockedByDesign(m.text())) errors.push(m.text());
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
