import { expect, test, type Page } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { shell } from "../../src/content/courses/shell";
import { answer, watchErrors } from "./helpers";

const editor = (page: Page) => page.getByRole("textbox", { name: /Your code/ });

test("the playground runs Python, explains an error and keeps the program", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  await editor(page).fill('name = input()\nprint("Hi", name)\n');
  await page.getByLabel(/What the program reads/).fill("Ana");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByLabel("Output", { exact: true })).toHaveText("Hi Ana\n", { timeout: 90_000 });

  await editor(page).fill("print(nmae)\n");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("Python does not know the name nmae.")).toBeVisible();
  await page.reload();
  await expect(editor(page)).toHaveValue("print(nmae)\n");
  errors.check();
});

test("Try it opens a lesson's example in the playground and keeps your own program safe", async ({ page }) => {
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  await editor(page).fill("print('mine')\n");
  await page.goto("/learn/python/loops");
  await page.getByRole("link", { name: "Try it" }).first().click();
  await expect(page).toHaveURL(/\/play$/);
  await expect(editor(page)).toHaveValue(/for i in range\(1, 4\)/);
  await page.reload(); // still there on the next visit
  await page.getByRole("button", { name: "Bring back my own program" }).click();
  await expect(editor(page)).toHaveValue("print('mine')\n");
});

test("Try it on a later SQL example brings the lesson's tables with it", async ({ page }) => {
  await page.goto("/learn/sql-2/subqueries");
  await page.getByRole("link", { name: "Try it" }).nth(1).click();
  await expect(editor(page)).toHaveValue(/CREATE TABLE players[\s\S]*WHERE team IN/);
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByRole("table").last()).toContainText("AnaCyEliFay", { timeout: 60_000 });
});

test("shell and C examples have no Try it", async ({ page }) => {
  await page.goto(`/learn/shell/${shell.lessons[0].slug}`);
  await expect(page.getByRole("link", { name: "Try it" })).toHaveCount(0);
});

test("curly quotes from a phone keyboard become straight ones", async ({ page }) => {
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  await editor(page).fill("");
  await editor(page).pressSequentially("print(\u201Chi\u201D)");
  await expect(editor(page)).toHaveValue('print("hi")');
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.type("\u2019");
  await page.keyboard.type("x"); // the cursor stayed where the quote went
  await expect(editor(page)).toHaveValue("print(\"hi\"'x)");
});

test("a touch screen has a row of keys for code", async ({ page, isMobile }) => {
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  const keys = page.getByRole("group", { name: "Keys for code" });
  if (!isMobile) return expect(keys).toBeHidden();
  await editor(page).fill("");
  await keys.getByRole("button", { name: "Indent", exact: true }).tap();
  await keys.getByRole("button", { name: "[" }).tap();
  await expect(editor(page)).toHaveValue("    [");
  await expect(editor(page)).toBeFocused();
  await keys.getByRole("button", { name: "Unindent" }).tap();
  await expect(editor(page)).toHaveValue("[");
});

test("no lesson shows raw ** or ` marks", async ({ page }) => {
  for (const path of ["/learn/shell-2/find-grep", "/learn/sql-2/null-values", "/labs/sh2-todo-finder"]) {
    await page.goto(path);
    for (const d of await page.locator("details").all()) await d.evaluate((e) => e.setAttribute("open", ""));
    const text = await page.locator("main p, main li").allInnerTexts();
    expect(text.filter((t) => /\*\*|`/.test(t)), path).toEqual([]);
  }
});

test("a course page carries on where you were, and a finished lesson says so", async ({ page }) => {
  await page.goto("/learn/python");
  await expect(page.getByRole("link", { name: "Start the first lesson" })).toBeVisible();
  await page.goto(`/learn/python/${python.lessons[0].slug}`);
  await answer(page, python.lessons[0].check);
  await expect(page.getByText("Done", { exact: false }).first()).toBeVisible();
  await page.goto("/learn/python");
  await page.getByRole("link", { name: `Continue: ${python.lessons[1].title}` }).click();
  await expect(page.getByRole("link", { name: `Back: ${python.lessons[0].title}` })).toBeVisible();
});

test("progress can be saved to a file and brought back", async ({ page }) => {
  await page.goto("/labs/py-greeting?result=pass");
  await expect(page.getByText("Solved in PocketCode")).toBeVisible();
  await page.goto("/progress");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save a copy" }).click();
  const path = await (await download).path();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByText(/0 of \d+ Pocket Labs|and 0 of/).first()).toBeVisible();
  await page.getByLabel("Progress file to restore").setInputFiles(path);
  await expect(page.getByText(/Restored: \d+ finished/)).toBeVisible();
  await page.getByLabel("Progress file to restore").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByText("That is not a PocketLearn progress file")).toBeVisible();
});

test("a lab opened and run once works with no signal", async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.goto("/labs/sql-first-table");
  await expect(editor(page)).toBeEditable();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator("#runner-summary")).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(500); // the copies are being written
  await context.setOffline(true);
  await page.reload();
  await expect(editor(page)).toBeEditable();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator("#runner-summary")).toBeVisible({ timeout: 60_000 });
});

test("the progress page opens with the browser's storage blocked", async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, name, {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
  });
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: "Badges" })).toBeVisible();
  await expect(page.getByText("Something went wrong")).toHaveCount(0);
});

test("a quiz goes on where it was after the phone reloads the page", async ({ page }) => {
  await page.goto("/learn/python/quiz");
  for (const n of [0, 1, 2]) {
    await answer(page, python.quiz[n]);
    if (n < 2) await page.getByRole("button", { name: "Next question" }).click();
  }
  await page.reload();
  await expect(page.getByText(`Question 4 of ${python.quiz.length}`)).toBeVisible();
  for (let n = 3; n < python.quiz.length; n++) {
    await answer(page, python.quiz[n]);
    await page.getByRole("button", { name: n === python.quiz.length - 1 ? "See my score" : "Next question" }).click();
  }
  await expect(page.getByText(`${python.quiz.length} of ${python.quiz.length}`)).toBeVisible(); // the first three still count
  await page.reload();
  await expect(page.getByText(`Question 1 of ${python.quiz.length}`)).toBeVisible();
});
