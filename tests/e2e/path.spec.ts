import { expect, test } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer } from "./helpers";

test("the learning paths show where to start, then where to carry on", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Tell us what you want to do" }).click();
  await expect(page).toHaveURL(/\/path$/);
  const newcomer = page.locator("section#new");
  await expect(newcomer.getByRole("link").first()).toContainText("Python");
  await expect(newcomer.getByRole("link").first()).toContainText("start here");

  const lesson = python.lessons[0];
  await page.goto(`/learn/python/${lesson.slug}`);
  await answer(page, lesson.check);
  await expect(page.getByText("Lesson complete")).toBeVisible();
  await page.goto("/path");
  await expect(page.locator("section#new").getByRole("link").first()).toContainText("carry on");
});
