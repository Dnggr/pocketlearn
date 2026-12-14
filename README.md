# PocketLearn

Free, hands-on lessons in the fundamentals of Python, JavaScript, C, C++, SQL, Shell and HTML/CSS,
with **Pocket Labs**: tasks you solve in [PocketCode](https://github.com/dnggr/pocketcode), the code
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

Sign-in is Google only, through Firebase Auth, on the site. Google does not allow sign-in inside
an app's WebView, so PocketCode leaves the account to the browser. Progress is kept in
`localStorage` and, when signed in, in Firestore at `users/{uid}` (see `firestore.rules`).

## Content

- Courses: `src/content/courses/*.ts`, labs: `src/content/labs/*.ts` (schema in `src/content/types.ts`).
- Check every lab with PocketCode's own checker (solutions must pass, starters must fail):

```bash
npx -y tsx scripts/export-labs.ts > /tmp/labs.json
python3 scripts/check-labs.py /tmp/labs.json ../pocketcode/lite/server.py
```

CI (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request: type check, lint,
`npm test` (`tests/*.test.ts`), build, and the lab check above against PocketCode's `main` (run it by
hand with another PocketCode branch from the Actions tab).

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
stops until they are deployed.

To test sign-in and sync without touching the real project, run the Firebase emulators (Auth on
port 9099, Firestore on 8181) and build against them. Their sign-in page lets you make fake Google
accounts:

```bash
npx firebase-tools emulators:start --only auth,firestore --project demo-pocketlearn
NEXT_PUBLIC_FIREBASE_EMULATORS=1 NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-pocketlearn \
  NEXT_PUBLIC_FIREBASE_API_KEY=fake NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost NEXT_PUBLIC_FIREBASE_APP_ID=fake \
  npm run build && npm start
```
