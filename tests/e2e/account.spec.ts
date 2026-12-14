import { expect, test } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer, signIn } from "./helpers";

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
