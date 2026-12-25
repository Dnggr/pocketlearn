import { expect, test, type Page } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer, plain, signIn } from "./helpers";

// Two devices signed in to one account: progress made on one appears on the other, and
// "Clear my progress" on one clears the other too (progress.reset, see src/lib/progress.ts).
test("progress syncs between two signed-in devices, and clearing it reaches both", async ({ browser }, info) => {
  const name = `Learner ${info.project.name} ${Date.now()}`;
  const phone = await (await browser.newContext()).newPage();
  const laptop = await (await browser.newContext()).newPage();

  await phone.goto("/progress");
  await signIn(phone, name);
  await expect(phone.getByText("Progress saved to your account")).toBeVisible();

  const lesson = python.lessons[0];
  await phone.goto(`/learn/python/${lesson.slug}`);
  await answer(phone, lesson.check);
  await expect(phone.getByText("Lesson complete")).toBeVisible();

  await laptop.goto("/progress");
  await signIn(laptop, name);
  const lessons = (page: typeof phone) => page.locator("p", { hasText: / of \d+ lessons/ }).first();
  await expect(lessons(laptop)).toContainText(/^\s*1 of/);

  await phone.goto("/progress");
  await phone.getByRole("button", { name: "Clear my progress" }).click();
  await phone.getByRole("button", { name: "Yes, clear it" }).click();
  await expect(lessons(phone)).toContainText(/^\s*0 of/);
  // The laptop, still open, drops its copy instead of adding the lesson back.
  await expect(lessons(laptop)).toContainText(/^\s*0 of/, { timeout: 15_000 });
  await laptop.reload();
  await expect(lessons(laptop)).toContainText(/^\s*0 of/);
  await phone.reload();
  await expect(lessons(phone)).toContainText(/^\s*0 of/);
});

const finish = async (page: Page, n: number) => {
  await page.goto(`/learn/python/${python.lessons[n].slug}`);
  await answer(page, python.lessons[n].check);
  await expect(page.getByText("Lesson complete")).toBeVisible();
};
const count = (page: Page) => page.locator("p", { hasText: / of \d+ lessons/ }).first();

// A phone learns with no signal while a laptop, since signed out, saved something else: the phone's
// late save must add to the account, not replace what the laptop put there.
test("lessons done offline are added to the account, never written over it", async ({ browser }, info) => {
  test.setTimeout(120_000);
  const name = `Offline ${info.project.name} ${Date.now()}`;
  const phoneBrowser = await browser.newContext();
  const phone = await phoneBrowser.newPage();
  await phone.goto("/progress");
  await signIn(phone, name);
  await expect(phone.getByText("Progress saved to your account")).toBeVisible();
  await phone.goto(`/learn/python/${python.lessons[0].slug}`);
  await expect(phone.getByRole("button", { name: plain(python.lessons[0].check.options[0]), exact: true }).first()).toBeVisible();
  await phone.waitForTimeout(1500); // signed in and connected on this page too
  await phoneBrowser.setOffline(true);

  const laptop = await (await browser.newContext()).newPage();
  await laptop.goto("/progress");
  await signIn(laptop, name);
  await expect(laptop.getByText("Progress saved to your account")).toBeVisible();
  await finish(laptop, 1);
  await laptop.goto("/progress");
  await expect(laptop.getByText("Progress saved to your account")).toBeVisible();
  await laptop.waitForTimeout(1500);
  await laptop.getByRole("button", { name: "Sign out" }).click();
  await expect(laptop.getByText("Keep your progress everywhere")).toBeVisible();

  await answer(phone, python.lessons[0].check);
  await expect(phone.getByText("Lesson complete")).toBeVisible();
  await phone.waitForTimeout(2000); // its save was tried, and could not go out
  await phoneBrowser.setOffline(false);
  // The page stays open and reconnects by itself: a reload would hide the problem.
  await phone.getByRole("link", { name: "Progress", exact: true }).filter({ visible: true }).first().click();
  await expect(phone.getByText("Progress saved to your account")).toBeVisible({ timeout: 45_000 });
  await phone.waitForTimeout(3000);
  const another = await (await browser.newContext()).newPage();
  await another.goto("/progress");
  await signIn(another, name);
  await expect(count(another)).toContainText(/^\s*2 of/, { timeout: 15_000 });
});

test("signing out with no signal warns before unsaved lessons are lost", async ({ browser }, info) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto("/progress");
  await signIn(page, `Leaving ${info.project.name} ${Date.now()}`);
  await expect(page.getByText("Progress saved to your account")).toBeVisible();
  await context.setOffline(true);
  await page.evaluate(() => {
    localStorage.setItem("pocketlearn-progress", JSON.stringify({ done: ["python/variables"], quiz: {}, days: [], reset: 0 }));
    window.dispatchEvent(new Event("progress"));
  });
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText(/not saved to your account yet/)).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Stay signed in" }).click();
  await expect(count(page)).toContainText(/^\s*1 of/);
  await context.setOffline(false);
  await expect(page.getByText("Progress saved to your account")).toBeVisible({ timeout: 45_000 });
});
