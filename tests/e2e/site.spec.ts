import { expect, test } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer, watchErrors } from "./helpers";

const lesson = python.lessons[0];

test("the main pages load without script errors", async ({ page }) => {
  const errors = watchErrors(page);
  for (const path of ["/", "/courses", "/labs", "/learn/python", `/learn/python/${lesson.slug}`, "/labs/py-greeting", "/progress", "/pocketcode"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  errors.check();
});

test("answering a lesson's check finishes the lesson, and progress shows it", async ({ page }) => {
  await page.goto(`/learn/python/${lesson.slug}`);
  await answer(page, lesson.check);
  await expect(page.getByText("Lesson complete")).toBeVisible();
  await page.goto("/progress");
  await expect(page.locator("p", { hasText: / of \d+ lessons/ }).first()).toContainText(/^\s*1 of \d+ lessons/);
});

test("PocketCode's 'all tests passed' address ticks the lab off and is cleaned up", async ({ page }) => {
  await page.goto("/labs/py-greeting?result=pass");
  await expect(page.getByText("Solved in PocketCode")).toBeVisible();
  await expect(page).toHaveURL(/\/labs\/py-greeting$/);
  await page.reload();
  await expect(page.getByText("You solved this lab")).toBeVisible();
});

test("the lab download has no solution in it", async ({ request }) => {
  const lab = await (await request.get("/api/labs/py-greeting")).json();
  expect(lab.id).toBe("py-greeting");
  expect(lab).not.toHaveProperty("solution");
});
