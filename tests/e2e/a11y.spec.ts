import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Every kind of page, checked with axe for the problems that stop someone using it
// (serious and critical): missing labels, unreadable contrast, broken landmarks...
const pages = ["/", "/courses", "/learn/python", "/learn/python/first-program", "/learn/python/quiz", "/learn/python/interview", "/labs", "/labs/py-greeting", "/progress", "/play", "/quiz", "/pocketcode", "/privacy", "/path", "/review", "/learn/python/complete", "/teach", "/teach/class?code=ABCDEFGH", "/join", "/join?code=ABCDEFGH", "/no-such-page"];

for (const path of pages) {
  for (const theme of ["light", "dark"] as const) {
    test(`${path} (${theme}) has no serious accessibility problems`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(path);
      await page.locator("h1").first().waitFor();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });
  }
}
