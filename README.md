# PocketLearn

Free, hands-on lessons in the fundamentals of Python, JavaScript, C, C++, SQL, Shell, HTML/CSS and Git,
and in how computers work, thinking like a programmer, algorithms for interviews, web APIs, safe code and
working with data in Python, with **Pocket Labs**: tasks you solve in [PocketCode](https://github.com/dnggr/pocketcode), the code
editor for Android phones.

Live: <https://pocketlearn.vercel.app>

## How the site and PocketCode connect

1. A lab page (`/labs/<id>`) has **Open in PocketCode**: on Android it is the link
   `pocketcode://lab/<id>` (sent as an `intent://` address with a fallback to `/pocketcode`).
2. The app opens the editor at `#lab=<id>`. The editor's server downloads the lab from
   `GET /api/labs/<id>` on this site (never from the link), creates `~/projects/labs/<id>/<file>`
   once, and shows a lab bar with **Task** and **Check**.
3. **Check** runs the lab's tests on the phone. When all pass, **Back to PocketLearn** opens
   `/labs/<id>?result=pass` in the browser, which marks the lab solved.

### Labs in the browser (Python, JavaScript, SQL)

Labs in Python, JavaScript and SQL can also be done on the lab page itself (iPhone, laptop):
`src/components/LabRunner.tsx` is a plain textarea editor (`CodeEditor.tsx`: indents, straightens a
phone keyboard's curly quotes, a row of code keys on touch screens) with **Run** (with an input box)
and **Check**. An error gets a plain-English line under it (`src/lib/explain.ts`). It gets the starter and tests from `GET /api/labs/<id>`, like PocketCode (never from
`src/content`, which has the solutions), keeps the code in `localStorage` (`pocketlab-code:<id>`),
and a pass marks the lab solved exactly as a PocketCode pass does. C, C++, Shell and HTML labs need
PocketCode. On Android, **Open in PocketCode** still comes first.

- **Same verdicts as PocketCode.** `src/lib/labCheck.ts` ports PocketCode's checker
  (`lite/server.py`: `check_lab`, `run_lab_test`, `sql_lab_test`, `split_sql`, `cell_text`; and
  `lite/web/labdiff.js`): trailing spaces and blank lines ignored, a non-zero exit fails, 10 s per
  test and the rest skipped after a timeout or Stop, 1 MB of output, SQL rows compared after
  running the file on a fresh empty database, `contains` patterns case-insensitive.
- **Runs in Web Workers** (`public/runner/*.js`, `src/lib/labRunner.ts`), terminated on timeout
  and Stop. Python is Pyodide (stdin comes from the input box up front: no cross-origin isolation,
  which would break the Google sign-in pop-up), with an event loop of our own so `asyncio.run` works in
  every browser; no threads and no other programs. JavaScript runs with a small Node shim
  (`require("fs").readFileSync(0)`, `readline`, `assert`, `process.argv`, `import` and top-level `await`,
  `console.log` formatting close to Node's: `tests/jsrunner.test.ts` runs the same programs in both); SQL is sql.js.
- **Self-hosted runtimes.** `scripts/copy-runtimes.mjs` (run by `postinstall`, `predev` and
  `prebuild`) copies Pyodide (~13 MB) and sql.js (~0.7 MB) from `node_modules` into
  `public/runtimes/<package>-<version>/` (git-ignored), served with a one-year immutable
  `Cache-Control`. They load only when Run or Check is first pressed.
- **CSP.** Pages keep their policy. Only the three worker scripts get their own
  `Content-Security-Policy` (`next.config.ts`): `'wasm-unsafe-eval'` for the Python and SQL
  workers, `'unsafe-eval'` for the JavaScript one (it evaluates the learner's program), and
  nothing but this site to fetch from.
- **Playground** (`/play`): the same runner for any program. **Try it** on a lesson example opens it
  there; the code travels in `sessionStorage`, never in the address, so a link cannot put someone
  else's program on this origin. Mark an example that is not a program of its own `plain: true`.
- **Offline.** The service worker (`public/sw.js`) keeps the pages, labs and runtimes you have opened,
  so a lab that ran once also runs with no signal.
- Tests: `tests/labCheck.test.ts` (against values from PocketCode's own functions) and
  `tests/e2e/runner.spec.ts` (every Python, JavaScript and SQL lab: starter fails, solution passes).

Sign-in is Google only, through Firebase Auth, on the site. Google does not allow sign-in inside
an app's WebView, so PocketCode leaves the account to the browser. Progress is kept in
`localStorage` and, when signed in, in Firestore at `users/{uid}` (see `firestore.rules`).
A save is always a transaction that adds to what the account has (`src/lib/account.ts`): never write
`users/{uid}` plainly, or a write made offline goes out later over another device's progress.

## Content

- Courses: `src/content/courses/*.ts`, labs: `src/content/labs/*.ts` (schema in `src/content/types.ts`).
- Check every lab with PocketCode's own checker (solutions must pass, starters must fail):

```bash
npx -y tsx scripts/export-labs.ts > /tmp/labs.json
python3 scripts/check-labs.py /tmp/labs.json ../pocketcode/lite/server.py
```

- Run every program in the lessons and check that it does what the lesson says (the Predict answer, the
  Investigate output, that *Try it* examples run, that a bug's fix changes something). A program that
  needs input, or is meant to fail, is listed at the top of the script:

```bash
npx -y tsx scripts/export-content.ts > /tmp/content.json
python3 scripts/check-content.py /tmp/content.json          # or only: ... git/branches
```

CI (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request: type check, lint,
`npm test` (`tests/*.test.ts`), build, and both content checks above against PocketCode's `main` (run it by
hand with another PocketCode branch from the Actions tab).

## Review, classes and course completion

- **Review** (`/review`): a question answered wrong in a lesson check, a practice round, a course
  quiz or interview practice ("Not yet") goes into `progress.review` and comes back after 1, 3 and
  7 days (Leitner boxes, `src/lib/review.ts`). Questions have no ids, so the key is
  `<course>~<where>~<hash of the question text>`; editing a question's text retires its entries.
  The page fetches question text per course from `GET /api/review/<course>`, only for the courses
  in the queue. The queue is part of progress: synced (per key, the entry seen last wins), cleared
  by *Clear my progress* and on sign-out, at most 300 entries.
- **Quizzes**: a course quiz asks 20 questions (`QUIZ_LENGTH`) picked from the course's `quiz`, the ones
  not asked yet first, then those asked longest ago (`src/lib/draw.ts`; the list is in this browser only,
  `pocketlearn-asked`). So a question must stand on its own and never follow on from another. The mixed
  quiz (`/quiz`) takes practice and quiz questions from the courses you pick, through the same
  `GET /api/review/<course>`; its score is not kept, wrong answers go into the review queue.
- **Class mode** (`/teach`, `/join?code=...`): a signed-in teacher makes a class and shares an
  8-character code. A learner who joins shares only the name they type and, per started course,
  lessons done, labs solved and best quiz score (`classes/{code}/members/{uid}`, written only by
  them, readable by them and the class owner; leaving deletes it). Nobody can read anyone else's
  `users/{uid}`. A teacher can have 20 classes (`teachers/{uid}`); the rules cannot count members,
  so a class has no member limit.
- **Course completion** (`/learn/<course>/complete`): worked out in the browser from the learner's
  progress, never from the address; sharing shares the course link, and the page says it is not a
  verified certificate.

## Badges and backup

- **Badges** (`src/lib/badges.ts`) are worked out from progress and then written down in
  `progress.done` as `badge/<id>`, so adding lessons to a course never takes a badge away.
- **Backup** (`/progress`): progress can be saved to a file and brought back, without an account.
  Bringing one back only adds; it never removes anything.

## Analytics

Vercel Web Analytics (`src/components/Measure.tsx`): page views plus *lesson done*, *lab solved*,
*quiz finished*, *interview question got* and *open in PocketCode*. No cookies and nothing about the
person (no account id, name, email, class code or query string). It loads only on the production
deployment. Switch it on once in the Vercel dashboard (project → Analytics → Enable); custom events
need a Pro plan, page views do not.

## Develop

```bash
cp .env.example .env.local   # Firebase web config; without it, progress stays local
npm install
npm run dev
```

Firestore rules: `npx firebase-tools deploy --only firestore:rules`. Deploy the rules **before** the
site whenever a change to the stored record needs them (for example `progress.reset`, which lets
*Clear my progress* reach every signed-in device): the old rules refuse the new field, so syncing
stops until they are deployed. The review queue (`progress.review`) and class mode
(`classes`, `teachers`, `users/{uid}.classes`) need the current rules.

To test sign-in and sync without touching the real project, run the Firebase emulators (Auth on
port 9099, Firestore on 8181) and build against them. Their sign-in page lets you make fake Google
accounts:

```bash
npx firebase-tools@15.40.0 emulators:start --only auth,firestore --project demo-pocketlearn
NEXT_PUBLIC_FIREBASE_EMULATORS=1 NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-pocketlearn \
  NEXT_PUBLIC_FIREBASE_API_KEY=fake NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost NEXT_PUBLIC_FIREBASE_APP_ID=fake \
  npm run build && npm start
```
