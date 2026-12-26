import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { getCourse } from "../../src/content";
import { labs } from "../../src/content/labs";

// The in-page lab runner (src/components/LabRunner.tsx): every Python, JavaScript and SQL lab, as it
// exists when the tests run, must fail with its starter and pass with its solution, checked in the
// browser. The solutions are read here, in Node; the page itself never gets them.
const runnable = labs.filter((lab) => ["python", "javascript", "sql"].includes(getCourse(lab.course)?.lang ?? ""));

const runner = (page: Page) => page.getByRole("region", { name: "Do it here" });
const editor = (page: Page) => page.getByRole("textbox", { name: /Your code/ });
const button = (page: Page, name: string) => runner(page).getByRole("button", { name, exact: true });
const summary = (page: Page) => page.locator("#runner-summary");
const status = (page: Page) => runner(page).getByRole("status");
const output = (page: Page) => runner(page).getByLabel("Output", { exact: true });

// Script errors and console errors, except the Google sign-in library's beacon (apis.google.com/js/gen_204),
// which the site's connect-src blocks now and then on every page: not the runner's doing.
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("apis.google.com/js/gen_204")) errors.push(m.text());
  });
  return { check: () => expect(errors, errors.join("\n")).toEqual([]) };
}

async function open(page: Page, id: string) {
  await page.goto(`/labs/${id}`);
  await expect(editor(page)).toBeEditable(); // the lab's JSON has arrived
}

async function check(page: Page) {
  await button(page, "Check").click();
  await expect(summary(page)).toBeVisible({ timeout: 90_000 });
  const [, passed, total] = (await summary(page).innerText()).match(/(\d+) of (\d+) tests pass/) ?? [];
  return { passed: Number(passed), total: Number(total) };
}

test.describe("every lab that runs in the browser", () => {
  test("there are Python, JavaScript and SQL labs to check", () => {
    expect(runnable.length).toBeGreaterThanOrEqual(30);
  });
  for (const lab of runnable) {
    test(`${lab.id}: the starter fails, the solution passes`, async ({ page }) => {
      test.setTimeout(180_000);
      const errors = watchErrors(page);
      await open(page, lab.id);
      await expect(editor(page)).toHaveValue(lab.starter);

      const starter = await check(page);
      expect(starter.total).toBe(lab.tests.length);
      expect(starter.passed, "the starter must fail at least one test").toBeLessThan(starter.total);

      await editor(page).fill(lab.solution);
      const solution = await check(page);
      const failing = await runner(page).locator("li", { hasText: "(fails)" }).allInnerTexts();
      expect(solution, failing.join("\n---\n")).toEqual({ passed: lab.tests.length, total: lab.tests.length });
      // Saved as solved, the same as a pass in PocketCode.
      await expect(page.getByText("Solved: every test passes")).toBeVisible();
      errors.check();
    });
  }
});

test.describe("running and stopping", () => {
  test("Run feeds the input box to the program (Python)", async ({ page }) => {
    await open(page, "py-greeting");
    await editor(page).fill('name = input()\nprint(f"Hello, {name}!")\nprint(input("more? "))\n');
    await runner(page).getByRole("textbox", { name: "Input for Run" }).fill("Ada\nyes");
    await button(page, "Run").click();
    await expect(status(page)).toHaveText("Finished.", { timeout: 90_000 });
    await expect(output(page)).toHaveText("Hello, Ada!\nmore? yes\n");
  });

  test("Run feeds the input box to the program (JavaScript), and errors show", async ({ page }) => {
    await open(page, "js-greeting");
    await editor(page).fill('const lines = require("fs").readFileSync(0, "utf8").split("\\n");\nconsole.log(lines[0].toUpperCase(), [1, 2], { a: "b" });\nnull.x;\n');
    await runner(page).getByRole("textbox", { name: "Input for Run" }).fill("ada");
    await button(page, "Run").click();
    await expect(status(page)).toHaveText("Ended with error code 1.");
    await expect(output(page)).toContainText("ADA [ 1, 2 ] { a: 'b' }");
    await expect(output(page)).toContainText("TypeError");
  });

  test("Run shows what each SQL statement gives", async ({ page }) => {
    await open(page, "sql-first-table");
    await editor(page).fill("CREATE TABLE t (n INTEGER, s TEXT);\nINSERT INTO t VALUES (1, 'a'), (2, NULL);\nSELECT n, s, n / 2.0 FROM t;\n.tables\nSELECT nope FROM t;\n");
    await button(page, "Run").click();
    await expect(status(page)).toHaveText("Stopped at an error.");
    const table = runner(page).getByRole("table");
    await expect(table).toContainText("1a0.5");
    await expect(table).toContainText("2NULL1.0");
    await expect(runner(page)).toContainText("Dot commands such as .tables only work in the sqlite3 program");
    await expect(runner(page)).toContainText("SQLite error: no such column: nope");
  });

  test("Stop ends a loop that never ends, and the next Run works", async ({ page }) => {
    await open(page, "py-greeting");
    await editor(page).fill('print("start")\nwhile True:\n    pass\n');
    await button(page, "Run").click();
    await expect(output(page)).toHaveText("start\n", { timeout: 90_000 });
    await button(page, "Stop").click();
    await expect(status(page)).toHaveText("Stopped.");
    await editor(page).fill('print("again")\n');
    await button(page, "Run").click();
    await expect(status(page)).toHaveText("Finished.", { timeout: 90_000 });
    await expect(output(page)).toHaveText("again\n");
  });

  test("a program still running after 10 seconds is stopped; Check skips the tests after it", async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, "js-greeting");
    await editor(page).fill("while (true) {}\n");
    await button(page, "Run").click();
    await expect(status(page)).toHaveText("Running…");
    await expect(status(page)).toHaveText("Not finished.", { timeout: 15_000 });
    await expect(output(page)).toContainText("Still running after 10 seconds");

    const result = await check(page);
    expect(result.passed).toBe(0);
    await expect(runner(page).getByText("Still running after 10 seconds. Is there a loop that never ends")).toBeVisible();
    await expect(runner(page).getByText("Not run: the test before it ran too long.")).toBeVisible();
  });

  test("SQL that never ends is stopped once, and says what to look for", async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, "sql-first-table");
    await editor(page).fill("CREATE VIEW endless AS WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n) SELECT i FROM n;\nCREATE TABLE stuck AS SELECT count(*) FROM endless;\n");
    const result = await check(page);
    expect(result.passed).toBe(0);
    await expect(runner(page).getByText("Does a WITH RECURSIVE have a WHERE that ends it?")).toBeVisible();
    await expect(runner(page).getByText("Not run: the test before it ran too long.").first()).toBeVisible();
  });

  test("output past 1 MB stops the program", async ({ page }) => {
    await open(page, "py-greeting");
    await editor(page).fill('while True:\n    print("x" * 1000)\n');
    await button(page, "Run").click();
    await expect(status(page)).toHaveText("Not finished.", { timeout: 90_000 });
    await expect(output(page)).toContainText("printed more than 1 MB");
  });

  test("a failing test shows expected and got, and the first line that differs", async ({ page }) => {
    await open(page, "js-greeting");
    await editor(page).fill('console.log("Hello, Mika")\n');
    await check(page);
    const first = runner(page).locator("li").first();
    await expect(first).toContainText("Line 1 is different.");
    await expect(first).toContainText("Expected");
    await expect(first).toContainText("Hello, Mika!");
    await first.getByRole("button", { name: "Run with this input" }).click();
    await expect(runner(page).getByRole("textbox", { name: "Input for Run" })).toHaveValue("Mika\n");
    await expect(output(page)).toHaveText("Hello, Mika\n");
  });
});

test.describe("the editor", () => {
  test("keeps the code across a reload, and Reset to starter (with undo)", async ({ page }) => {
    const lab = runnable.find((l) => l.id === "py-greeting")!;
    await open(page, lab.id);
    await editor(page).fill("print('mine')\n");
    await page.reload();
    await expect(editor(page)).toHaveValue("print('mine')\n");
    await runner(page).getByRole("button", { name: "Reset to starter" }).click();
    await expect(editor(page)).toHaveValue(lab.starter);
    await page.reload();
    await expect(editor(page)).toHaveValue(lab.starter);
    await runner(page).getByRole("button", { name: "Undo reset" }).waitFor({ state: "detached" });
    await editor(page).fill("print('mine')\n");
    await runner(page).getByRole("button", { name: "Reset to starter" }).click();
    await runner(page).getByRole("button", { name: "Undo reset" }).click();
    await expect(editor(page)).toHaveValue("print('mine')\n");
  });

  test("Tab indents; Esc then Tab leaves the editor", async ({ page }) => {
    await open(page, "py-greeting");
    await editor(page).fill("");
    await editor(page).focus();
    await page.keyboard.type("if True:");
    await page.keyboard.press("Enter");
    await page.keyboard.type("x = 1");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(editor(page)).toHaveValue("if True:\n    x = 1\n        ");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Tab");
    await expect(editor(page)).not.toBeFocused();
  });
});

test("on Android PocketCode comes first; elsewhere the editor does", async ({ page }) => {
  await open(page, "py-greeting");
  if (/Android/.test(await page.evaluate(() => navigator.userAgent))) {
    // The phone project is a Pixel 7.
    const app = page.getByText("Do it in PocketCode", { exact: true }).locator("visible=true");
    await expect(app).toBeVisible();
    const [a, r] = [await app.boundingBox(), await runner(page).boundingBox()];
    expect(a!.y).toBeLessThan(r!.y);
  } else {
    await expect(page.getByText("Or do it in PocketCode", { exact: true }).locator("visible=true")).toBeVisible();
  }
});

test("C, C++, Shell and HTML labs stay PocketCode only", async ({ page }) => {
  const other = labs.find((l) => getCourse(l.course)?.lang === "c")!;
  await page.goto(`/labs/${other.id}`);
  await expect(page.getByRole("heading", { name: "Start from this" })).toBeVisible();
  await expect(runner(page)).toHaveCount(0);
});

for (const theme of ["light", "dark"] as const) {
  test(`the runner with failing results has no serious accessibility problems (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await open(page, "js-greeting");
    await editor(page).fill('console.log("Hello")\n');
    await check(page);
    await button(page, "Run").click();
    await expect(status(page)).toHaveText(/Finished|Ended/);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
}

test("fits a 393 px wide phone with results open (nothing scrolls sideways but code and tables)", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  await open(page, "js-greeting");
  await editor(page).fill(`console.log("${"a very long line of output ".repeat(12)}")\n`);
  await check(page);
  await button(page, "Run").click();
  await expect(status(page)).toHaveText("Finished.");
  expect(await fits()).toBe(true);
  await open(page, "sql-first-table");
  await editor(page).fill(`CREATE TABLE t (${Array.from({ length: 12 }, (_, i) => `column_${i} TEXT`).join(", ")});\nINSERT INTO t (column_0) VALUES ('${"x".repeat(200)}');\nSELECT * FROM t;\n`);
  expect(await fits()).toBe(true);
  await check(page);
  expect(await fits()).toBe(true);
  await button(page, "Run").click();
  await expect(runner(page).getByRole("table")).toBeVisible();
  expect(await fits()).toBe(true);
});
