import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { python } from "../../src/content/courses/python";

// The "You finished" page is worked out from the learner's own progress, never from the address.
test("the course completion page shows what is left, then the finish", async ({ page }) => {
  await page.goto("/learn/python/complete?name=Mallory");
  await expect(page.getByRole("heading", { name: "Not finished yet" })).toBeVisible();
  await expect(page.getByText("Mallory")).toHaveCount(0);

  await page.evaluate((ids) => localStorage.setItem("pocketlearn-progress", JSON.stringify({ done: ids, quiz: {}, days: [], reset: 0 })), python.lessons.map((l) => `python/${l.slug}`));
  await page.goto("/learn/python");
  await page.getByRole("link", { name: "You finished this course" }).click();
  await expect(page.getByRole("heading", { name: "You finished Python" })).toBeVisible();
  await expect(page.getByText("not a verified certificate")).toBeVisible();
  await expect(page.getByRole("button", { name: "Share it" })).toBeVisible();
  await page.goto("/progress"); // with the "finished" link in the table
  await expect(page.getByRole("link", { name: "finished Python" })).toBeVisible();
  for (const path of ["/learn/python/complete", "/progress"]) {
    await page.goto(path);
    await page.locator("h1").first().waitFor();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`), path).toEqual([]);
  }
});
