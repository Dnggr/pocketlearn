import { expect, test, type Page } from "@playwright/test";
import { getCourse } from "../../src/content";
import { labs } from "../../src/content/labs";
import { python } from "../../src/content/courses/python";
import { shell } from "../../src/content/courses/shell";
import { QUIZ_LENGTH } from "../../src/lib/draw";
import { answer, answerShown, watchErrors } from "./helpers";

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

test("the home page goes on with the course worked on last, and with another one after a finished course", async ({ page }) => {
  const doing = (done: string[]) => page.evaluate((d) => localStorage.setItem("pocketlearn-progress", JSON.stringify({ done: d, quiz: {}, days: [] })), done);
  const sql = getCourse("sql")!;
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Start with Python" })).toBeVisible();
  await doing(["python/" + python.lessons[0].slug, "sql/" + sql.lessons[0].slug]);
  await page.reload();
  await expect(page.getByRole("link", { name: `Continue: ${sql.title}, ${sql.lessons[1].title}` })).toBeVisible();
  await doing(python.lessons.map((l) => `python/${l.slug}`));
  await page.reload();
  await page.getByRole("link", { name: "Next course: " + getCourse("python-2")!.title }).click();
  await expect(page).toHaveURL(/\/learn\/python-2\//);
});

test("the course search finds singular and plural, and a language by its short name", async ({ page }) => {
  await page.goto("/courses");
  const box = page.getByRole("searchbox", { name: /Search lessons/ });
  const results = page.getByRole("heading", { name: /^Lessons \(/ });
  await box.fill("dictionaries");
  await expect(results).toBeVisible();
  await expect(page.getByRole("link", { name: /Dictionaries/ }).first()).toBeVisible();
  await expect(page.locator("mark").first()).toHaveText(/^dictionar(y|ies)$/i);
  await box.fill("js loops");
  await expect(page.locator("main a[href^='/learn/javascript/']").first()).toBeVisible();
  await box.fill("zzzz");
  await expect(page.getByText('Nothing matches "zzzz"')).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(box).toHaveValue("");
});

test("the course search works without signal once it was used, and holds no lab solution", async ({ page, context }) => {
  await page.goto("/courses");
  await page.waitForFunction(() => navigator.serviceWorker?.controller);
  const box = page.getByRole("searchbox", { name: /Search lessons/ });
  const index = page.waitForResponse("**/api/search");
  await box.fill("greeting");
  const text = await (await index).text();
  expect(text).toContain("/labs/py-greeting");
  for (const lab of labs) expect(text.includes(JSON.stringify(lab.solution).slice(1, -1)), lab.id).toBe(false);
  await expect(page.getByRole("heading", { name: /^Pocket Labs \(/ })).toBeVisible();
  await page.waitForFunction(async () => (await caches.match("/api/search")) && (await caches.match("/courses")));
  await context.setOffline(true);
  await page.reload();
  await box.fill("greeting");
  await expect(page.getByRole("heading", { name: /^Pocket Labs \(/ })).toBeVisible();
});

for (const count of [1, 12, 120]) test(`the top bar fits every screen, with ${count} streak days and ${count} questions to review`, async ({ page }) => {
  await page.goto("/");
  await page.evaluate((count) => {
    const ago = (n: number) => new Date(Date.now() - n * 86_400_000);
    const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const each = Array.from({ length: count }, (_, i) => i);
    const review = each.map((i) => ({ key: `python~quiz~a${i}`, box: 1, seen: ago(5).getTime() }));
    localStorage.setItem("pocketlearn-progress", JSON.stringify({ done: ["python/variables"], quiz: {}, days: each.map((i) => day(ago(i))), review }));
  }, count);
  for (const width of [280, 320, 360, 393, 412, 430, 479, 480, 640, 768, 1023, 1024]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/path");
    await expect(page.locator("header a[href='/review']")).toBeVisible();
    const box = await page.locator("header").evaluate((h) => ({ over: h.scrollWidth - h.clientWidth, page: document.documentElement.scrollWidth - document.documentElement.clientWidth, high: h.getBoundingClientRect().height }));
    expect(box.over, `${width} px: header`).toBeLessThanOrEqual(0);
    expect(box.page, `${width} px: page`).toBeLessThanOrEqual(0);
    expect(box.high, `${width} px: height`).toBeLessThan(width >= 640 && width < 1024 ? 110 : 70); // one row, or two on a tablet
  }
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
  const all = Math.min(QUIZ_LENGTH, python.quiz.length);
  const asked: string[] = [];
  await page.goto("/learn/python/quiz");
  for (const n of [1, 2, 3]) {
    asked.push(await answerShown(page, `Question ${n} of ${all}`, python.quiz));
    if (n < 3) await page.getByRole("button", { name: "Next question" }).click();
  }
  await page.reload();
  for (let n = 4; n <= all; n++) {
    asked.push(await answerShown(page, `Question ${n} of ${all}`, python.quiz));
    await page.getByRole("button", { name: n === all ? "See my score" : "Next question" }).click();
  }
  await expect(page.getByText(`${all} of ${all}`)).toBeVisible(); // the first three still count
  expect(new Set(asked).size).toBe(all); // no question twice
  // Again: the questions that were left out come first in line.
  await page.getByRole("button", { name: /Take it again|Take the quiz again/ }).click();
  const second: string[] = [];
  for (let n = 1; n <= all; n++) {
    second.push(await answerShown(page, `Question ${n} of ${all}`, python.quiz));
    await page.getByRole("button", { name: n === all ? "See my score" : "Next question" }).click();
  }
  for (const q of python.quiz.map((x) => x.q).filter((x) => !asked.includes(x)).slice(0, all)) expect(second).toContain(q);
});

test("a mixed quiz asks about the lessons you finished, goes on after a reload and sends mistakes to the review page", async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => localStorage.getItem("pocketlearn-progress") ?? localStorage.setItem("pocketlearn-progress", JSON.stringify({ done: ["python/loops", "shell/loops"], quiz: {}, days: [], reset: 0 })));
  await page.goto("/quiz");
  await expect(page.getByRole("checkbox", { name: "Python", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "SQL", exact: true })).not.toBeChecked();
  await page.getByRole("button", { name: /^Start/ }).click();
  const bank = [python, shell].flatMap((c) => c.lessons.find((l) => l.slug === "loops")!.practice!.quiz);
  const all = Math.min(10, bank.length);
  await answerShown(page, `Question 1 of ${all}`, bank);
  await page.reload();
  for (let n = 2; n < all; n++) {
    await answerShown(page, `Question ${n} of ${all}`, bank);
    await page.getByRole("button", { name: "Next question" }).click();
  }
  await answerShown(page, `Question ${all} of ${all}`, bank, false);
  await page.getByRole("button", { name: "See my score" }).click();
  await expect(page.getByText(`${all - 1} of ${all}`)).toBeVisible();
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("pocketlearn-progress")!));
  expect(kept.review).toHaveLength(1);
  expect(kept.days).toHaveLength(1); // a quiz counts for the streak
  await page.getByRole("button", { name: "Choose other courses" }).click();
  await page.getByRole("button", { name: "Pick none" }).click();
  await page.getByRole("button", { name: /^Start/ }).click();
  await expect(page.getByText("Pick at least one course.")).toBeVisible();
  errors.check();
});

test("a Python program that crashes Python itself does not break the next run", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  const output = page.getByLabel("Output", { exact: true });
  await editor(page).fill("import sys\nsys.setrecursionlimit(10**8)\nsys.stdout = None\ndef f(n):\n    return f(n + 1) + 1\nf(0)\n");
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText(/^Ended with error code/)).toBeVisible({ timeout: 90_000 });
  await editor(page).fill('print("still here")\n');
  await page.getByRole("button", { name: "Run" }).click();
  await expect(output).toHaveText("still here\n", { timeout: 90_000 });
});

test("searching for a short word finds the word, not the letter", async ({ page }) => {
  await page.goto("/courses");
  const box = page.getByRole("searchbox");
  await box.fill("zip");
  await expect(page.getByText(/match(es)? for "zip"|Nothing matches/)).toBeVisible();
  await box.fill("js");
  await expect(page.locator("mark").first()).toHaveText(/^js$/i);
  await box.fill("c++");
  await expect(page.getByText(/matches for "c\+\+"/)).toBeVisible();
});

test("Python in the browser waits like on a computer: asyncio, atexit, and the lines an error names", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  const output = page.getByLabel("Output", { exact: true });
  await editor(page).fill(
    'import asyncio, atexit\natexit.register(print, "bye")\nasync def tea(n):\n    await asyncio.sleep(n / 20)\n    print("tea", n)\n    return n\nasync def main():\n    print(await asyncio.gather(tea(2), tea(1)))\nasyncio.run(main())\n',
  );
  await page.getByRole("button", { name: "Run" }).click();
  await expect(output).toHaveText("tea 1\ntea 2\n[2, 1]\nbye\n", { timeout: 90_000 });
});

test("interview practice goes on where it was after the phone reloads the page", async ({ page }) => {
  await page.goto("/learn/python/interview");
  const count = page.getByText(/^Question \d+ of \d+/);
  await expect(count).toContainText("Question 1 of");
  await page.getByRole("button", { name: "Show a strong answer" }).click();
  await page.getByRole("button", { name: "Yes, I got it" }).click();
  await page.getByRole("textbox").fill("A list keeps things in order");
  await page.reload();
  await expect(count).toContainText("Question 2 of");
  await expect(page.getByRole("textbox")).toHaveValue("A list keeps things in order");
  await page.getByRole("button", { name: "Show a strong answer" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Not yet, I will revise it" })).toBeVisible();
});

test("a lab that could not be loaded can be tried again on the page", async ({ browser }) => {
  // Without the service worker, whose own requests page.route does not see.
  const page = await (await browser.newContext({ serviceWorkers: "block" })).newPage();
  let refuse = true;
  await page.route("**/api/labs/py-greeting", (route) => (refuse ? route.abort() : route.continue()));
  await page.goto("/labs/py-greeting");
  await expect(page.getByText("The lab could not be loaded.")).toBeVisible();
  refuse = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(editor(page)).toBeEditable();
});

test("the next question starts on the screen and has the focus, however long the last answer was", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 600 }); // a phone with the browser's bars showing
  // At the start of the new question: not above the screen, and the next Tab goes into it.
  const atStart = async (text: string) => {
    const start = page.getByText(text);
    await expect(start).toBeInViewport({ ratio: 1 });
    await expect(page.locator("[tabindex='-1']:focus", { has: start })).toHaveCount(1);
  };
  await page.goto("/learn/c-2/interview");
  for (const n of [2, 3, 4]) {
    await page.getByRole("button", { name: "Show a strong answer" }).click();
    await page.getByRole("button", { name: "Yes, I got it" }).click();
    await atStart(`Question ${n} of`);
  }
  await page.goto("/learn/data-python/quiz");
  for (let n = 2; n <= 5; n++) {
    await page.locator(".grid > button").first().click();
    await page.getByRole("button", { name: "Next question" }).click();
    await atStart(`Question ${n} of`);
  }
  await page.goto("/learn/c/variables");
  for (const n of [2, 3]) {
    const card = page.locator(".card", { hasText: /Quick question \d/ });
    await card.locator(".grid > button").first().click();
    await card.getByRole("button", { name: "Next question" }).click();
    await atStart(`Quick question ${n} of`);
  }
});

test("Clear in the playground can be undone", async ({ page }) => {
  await page.goto("/play");
  await expect(editor(page)).toBeEditable();
  await editor(page).fill("print('mine')\n");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(editor(page)).toHaveValue("");
  await page.getByRole("button", { name: "Undo clear" }).click();
  await expect(editor(page)).toHaveValue("print('mine')\n");
});

test("the list of courses is short on a phone, and an open course leads to its page", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 727 });
  await page.goto("/courses");
  const python = page.locator("details", { hasText: "Python Part 2" });
  const summary = python.getByText(getCourse("python-2")!.summary);
  const lines = () => summary.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
  expect(await lines()).toBe(2);
  await python.getByText("Python Part 2", { exact: true }).click();
  expect(await lines()).toBeGreaterThan(4); // the whole text
  await python.getByRole("link", { name: "Labs, quiz and interview practice of Python Part 2" }).click();
  await expect(page).toHaveURL(/\/learn\/python-2$/);
});
