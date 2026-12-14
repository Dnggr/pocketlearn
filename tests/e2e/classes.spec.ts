import AxeBuilder from "@axe-core/playwright";
import { expect as base, test, type Page } from "@playwright/test";
import { python } from "../../src/content/courses/python";
import { answer, signIn } from "./helpers";

// Every step waits on the Firestore emulator, which is slow when the whole suite runs at once.
const expect = base.configure({ timeout: 20_000 });
test.setTimeout(120_000);

const DB = "projects/demo-pocketlearn/databases/(default)/documents";
const FIRESTORE = `http://127.0.0.1:8181/v1/${DB}`;

// A write the way the site makes it, with the server's time in `updated` or `created` (the rules
// require it), so a refusal is about who writes, not about the shape.
const write = (path: string, fields: Record<string, string>, time: string) => ({
  writes: [
    {
      update: { name: `${DB}/${path}`, fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, { stringValue: v }])) },
      updateTransforms: [{ fieldPath: time, setToServerValue: "REQUEST_TIME" }],
    },
  ],
});

async function serious(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
}

// The signed-in user's id and ID token, as Firebase Auth keeps them in the page's IndexedDB.
function whoAmI(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ uid: string; token: string }>((resolve, reject) => {
        const open = indexedDB.open("firebaseLocalStorageDb");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const all = open.result.transaction("firebaseLocalStorage", "readonly").objectStore("firebaseLocalStorage").getAll();
          all.onsuccess = () => {
            const user = all.result.find((r: { fbase_key: string }) => r.fbase_key.startsWith("firebase:authUser"))?.value;
            if (user) resolve({ uid: user.uid, token: user.stsTokenManager.accessToken });
            else reject(new Error("not signed in"));
          };
        };
      }),
  );
}

test("a teacher's class: join, see counts, keep strangers out, leave, remove, delete", async ({ browser, request }, info) => {
  const run = `${info.project.name} ${Date.now()}`;
  const open = async () => (await browser.newContext()).newPage();
  const teacher = await open();
  const learner = await open();
  const stranger = await open();
  const second = await open();
  const learnerName = `Ada ${run}`;
  const secondName = `Grace ${run}`;

  // The teacher makes a class.
  await teacher.goto("/teach");
  await signIn(teacher, `Teacher ${run}`);
  await teacher.getByLabel("Class name, as your learners will see it").fill("Year 9 Python");
  await teacher.getByRole("button", { name: "Make the class" }).click();
  await expect(teacher).toHaveURL(/\/teach\/class\?code=[2-9A-HJKMNP-Z]{8}$/);
  const code = new URL(teacher.url()).searchParams.get("code")!;
  await expect(teacher.getByTestId("class-code")).toHaveText(code);
  await expect(teacher.getByText("Nobody has joined yet")).toBeVisible();

  // A learner opens the link, sees exactly what is shared, and joins.
  await learner.goto(`/join?code=${code}`);
  await signIn(learner, `Learner ${run}`);
  await expect(learner.getByText("If you join, the teacher of this class sees:")).toBeVisible();
  await learner.getByLabel("Your name, as the teacher will see it").fill(learnerName);
  await learner.getByRole("button", { name: "Join Year 9 Python" }).click();
  await expect(learner.getByText("You are in Year 9 Python")).toBeVisible();

  const row = (name: string) => teacher.getByRole("row").filter({ hasText: name });
  await expect(row(learnerName)).toBeVisible();

  // The learner finishes a lesson: the teacher's table shows it.
  const lesson = python.lessons[0];
  await learner.goto(`/learn/python/${lesson.slug}`);
  await answer(learner, lesson.check);
  await expect(learner.getByText("Lesson complete")).toBeVisible();
  await expect(row(learnerName)).toContainText(`1/${python.lessons.length}`);
  await serious(teacher); // the table, filled in

  // Someone else signed in cannot see who is in the class: not in the site...
  await stranger.goto(`/teach/class?code=${code}`);
  await signIn(stranger, `Stranger ${run}`);
  await expect(stranger.getByText("Only its teacher can see who is in it")).toBeVisible();
  // ...and not by asking Firestore directly, where the rules refuse it.
  const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });
  const s = await whoAmI(stranger);
  const t = await whoAmI(teacher);
  const l = await whoAmI(learner);
  expect((await request.get(`${FIRESTORE}/classes/${code}/members`, auth(s.token))).status()).toBe(403);
  expect((await request.get(`${FIRESTORE}/classes/${code}/members/${l.uid}`, auth(s.token))).status()).toBe(403);
  expect((await request.get(`${FIRESTORE}/classes/${code}/members`, auth(t.token))).status()).toBe(200); // the owner can
  expect((await request.get(`${FIRESTORE}/users/${l.uid}`, auth(t.token))).status()).toBe(403); // nobody reads a learner's record
  expect((await request.get(`${FIRESTORE}/classes`, auth(s.token))).status()).toBe(403); // no listing of classes
  // A stranger cannot write into the class as the learner, nor take the code over; the same member
  // write from the learner is accepted.
  const commit = (token: string, body: object) => request.post(`${FIRESTORE}:commit`, { ...auth(token), data: body });
  const asLearner = write(`classes/${code}/members/${l.uid}`, { name: learnerName, summary: "" }, "updated");
  expect((await commit(s.token, asLearner)).status()).toBe(403);
  expect((await commit(l.token, asLearner)).status()).toBe(200);
  expect((await commit(s.token, write(`classes/${code}`, { owner: s.uid, name: "Mine" }, "created"))).status()).toBe(403);
  expect((await commit(s.token, write(`classes/${code}/members/${s.uid}`, { name: `Spy ${run}`, summary: "python:1,1,-;" }, "updated"))).status()).toBe(200); // anyone with the code may join
  expect((await request.get(`${FIRESTORE}/classes/${code}/members/${l.uid}`, auth(s.token))).status()).toBe(403); // but still sees nobody else
  expect((await request.delete(`${FIRESTORE}/classes/${code}/members/${s.uid}`, auth(s.token))).status()).toBe(200); // and leave
  await expect(row(`Spy ${run}`)).toBeHidden();

  // The learner leaves: their record is deleted.
  await learner.goto("/join");
  await learner.getByRole("button", { name: "Leave Year 9 Python" }).click();
  await expect(learner.getByText("Your classes")).toBeHidden();
  await expect(row(learnerName)).toBeHidden();

  // Another learner joins, and the teacher removes them.
  await second.goto(`/join?code=${code}`);
  await signIn(second, `Second ${run}`);
  await second.getByLabel("Your name, as the teacher will see it").fill(secondName);
  await second.getByRole("button", { name: "Join Year 9 Python" }).click();
  await expect(row(secondName)).toBeVisible();
  await row(secondName).getByRole("button", { name: `Remove ${secondName}` }).click();
  await teacher.getByRole("button", { name: `Yes, remove ${secondName}` }).click();
  await expect(row(secondName)).toBeHidden();
  // Their site notices, and stops sharing with the class.
  await second.goto("/join");
  await expect(second.getByText("Your classes")).toBeHidden({ timeout: 15_000 });

  // The teacher deletes the class: the code stops working.
  await teacher.getByRole("button", { name: "Delete this class" }).click();
  await teacher.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(teacher).toHaveURL(/\/teach$/);
  await expect(teacher.getByText("None yet.")).toBeVisible();
  await learner.goto(`/join?code=${code}`);
  await expect(learner.getByText(`There is no class with the code ${code}`)).toBeVisible();
});
