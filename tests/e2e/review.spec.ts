import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer, plain } from "./helpers";

const lesson = python.lessons[0];
const wrong = plain(lesson.check.options.find((_, i) => i !== lesson.check.answer)!);

// A wrong answer in a lesson check goes into the review queue, comes back a day later on /review,
// and "Clear my progress" empties the queue too.
test("a question answered wrong comes back for review the next day", async ({ page }) => {
  await page.goto(`/learn/python/${lesson.slug}`);
  await page.getByRole("button", { name: wrong, exact: true }).first().click();
  await expect(page.getByText("Not quite.")).toBeVisible();

  // Not due today.
  await page.goto("/review");
  await expect(page.getByText("Nothing to review today.")).toBeVisible();
  await expect(page.getByText(/1 question is waiting/)).toBeVisible();

  // Two days later (the entry's time is moved back rather than the clock forward).
  await page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem("pocketlearn-progress")!);
    for (const e of p.review) e.seen -= 2 * 86_400_000;
    localStorage.setItem("pocketlearn-progress", JSON.stringify(p));
  });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "1 question to review" })).toBeVisible();
  await expect(page.getByRole("link", { name: "1 to review" })).toBeVisible(); // the top bar

  await page.goto("/review");
  await expect(page.getByText("Question 1 of 1")).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze(); // with the top bar's count
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  await answer(page, lesson.check, page.locator("main"));
  await expect(page.getByText("Correct.")).toBeVisible();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByText("1 of 1")).toBeVisible();
  await expect(page.getByRole("link", { name: "1 to review" })).toBeHidden();

  // Box 2 now, waiting. Clearing progress empties the queue.
  await page.goto("/progress");
  await expect(page.getByText(/0 to review today, 1 waiting/)).toBeVisible();
  await page.getByRole("button", { name: "Clear my progress" }).click();
  await page.getByRole("button", { name: "Yes, clear it" }).click();
  await expect(page.getByText(/0 to review today, 0 waiting, 0 mastered/)).toBeVisible();
});
