import { expect as base, test, type Page } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer, signIn } from "./helpers";

// "Delete my account" deletes what /privacy says it does: the learner's record, their record in a
// class they joined, every class a teacher made, and the sign-in.
const expect = base.configure({ timeout: 20_000 });
test.setTimeout(120_000);

const DOCS = "http://127.0.0.1:8181/v1/projects/demo-pocketlearn/databases/(default)/documents";
// The Firestore emulator lets "Bearer owner" read past the rules, to see what is really stored.
const stored = async (page: Page, path: string) =>
  (await page.request.get(`${DOCS}/${path}`, { headers: { Authorization: "Bearer owner" } })).status();
const uidOf = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const open = indexedDB.open("firebaseLocalStorageDb");
        open.onsuccess = () => {
          const all = open.result.transaction("firebaseLocalStorage", "readonly").objectStore("firebaseLocalStorage").getAll();
          all.onsuccess = () => {
            const user = all.result.find((r: { fbase_key: string }) => r.fbase_key.startsWith("firebase:authUser"))?.value;
            if (user) resolve(user.uid);
            else reject(new Error("not signed in"));
          };
        };
      }),
  );

async function deleteAccount(page: Page) {
  await page.goto("/progress");
  await page.getByRole("button", { name: "Delete my account" }).click();
  await page.getByRole("button", { name: "Yes, delete everything" }).click();
  await expect(page.getByText("Keep your progress everywhere")).toBeVisible(); // signed out
  await expect(page.locator("p", { hasText: / of \d+ lessons/ }).first()).toContainText(/^\s*0 of/);
}

test("deleting an account deletes the learner's record, their class record, the teacher's classes and the sign-ins", async ({ browser }, info) => {
  const run = `${info.project.name} ${Date.now()}`;
  const teacher = await (await browser.newContext()).newPage();
  const learner = await (await browser.newContext()).newPage();

  await teacher.goto("/teach");
  await signIn(teacher, `Teacher ${run}`);
  await teacher.getByLabel("Class name, as your learners will see it").fill("Coding club");
  await teacher.getByRole("button", { name: "Make the class" }).click();
  await expect(teacher).toHaveURL(/code=/);
  const code = new URL(teacher.url()).searchParams.get("code")!;

  await learner.goto(`/join?code=${code}`);
  await signIn(learner, `Learner ${run}`);
  await learner.getByLabel("Your name, as the teacher will see it").fill(`Ada ${run}`);
  await learner.getByRole("button", { name: "Join Coding club" }).click();
  await expect(learner.getByText("You are in Coding club")).toBeVisible();
  await expect(teacher.getByRole("row").filter({ hasText: `Ada ${run}` })).toBeVisible();
  const lesson = python.lessons[0];
  await learner.goto(`/learn/python/${lesson.slug}`);
  await answer(learner, lesson.check);
  await expect(teacher.getByRole("row").filter({ hasText: `Ada ${run}` })).toContainText(`1/${python.lessons.length}`);

  const learnerUid = await uidOf(learner);
  const teacherUid = await uidOf(teacher);
  expect(await stored(learner, `users/${learnerUid}`)).toBe(200);
  expect(await stored(learner, `classes/${code}/members/${learnerUid}`)).toBe(200);

  // The learner deletes their account: gone from the class and from the database.
  await deleteAccount(learner);
  await expect(teacher.getByText("Nobody has joined yet")).toBeVisible();
  expect(await stored(learner, `users/${learnerUid}`)).toBe(404);
  expect(await stored(learner, `classes/${code}/members/${learnerUid}`)).toBe(404);

  // The teacher deletes theirs: the class goes with it.
  await deleteAccount(teacher);
  expect(await stored(teacher, `classes/${code}`)).toBe(404);
  expect(await stored(teacher, `users/${teacherUid}`)).toBe(404);
});

test("the privacy page describes classes, and the join page links to it", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("heading", { name: "Classes" })).toBeVisible();
  await expect(page.getByText("What the teacher never sees")).toBeVisible();
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
});
