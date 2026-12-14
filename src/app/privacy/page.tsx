import Link from "next/link";

export const metadata = {
  title: "Privacy",
  description: "What PocketLearn keeps about you, who can see it, and how to delete it. Including classes, for teachers, learners and parents.",
};

// Keep this page true to the code: src/lib/progress.ts, src/lib/account.ts, src/lib/classes.ts,
// src/lib/classSummary.ts, src/components/Measure.tsx and firestore.rules.
export default function PrivacyPage() {
  return (
    <div className="max-w-3xl space-y-10">
      <header>
        <h1 className="text-4xl sm:text-6xl">Privacy</h1>
        <p className="mt-4 text-xl">
          PocketLearn keeps as little as it can. You can use every lesson and lab without an account, and everything you can share, you can also
          delete yourself.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-3xl">Without an account</h2>
        <p>
          Your progress (lessons done, labs solved, quiz scores, the days you learned, questions to review) is kept in this browser only. Nobody else
          sees it. <strong>Clear my progress</strong> on the{" "}
          <Link className="underline" href="/progress">
            Your progress
          </Link>{" "}
          page deletes it.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-3xl">With an account</h2>
        <p>
          Signing in with Google is optional. It keeps your progress on your account, so your phone and your laptop share it. PocketLearn then keeps:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>your sign-in: the name, email address and picture Google gives it (held by Firebase Authentication)</li>
          <li>your progress, as above, and the name on your Google account</li>
          <li>the codes of any classes you joined</li>
        </ul>
        <p>
          Only you can read your account record: not a teacher, not another learner. It is stored with Google Firebase, whose servers may be in
          another country. <strong>Delete my account</strong> on the Your progress page deletes all of it, including your sign-in.
        </p>
      </section>

      <section id="classes" className="space-y-4 scroll-mt-24">
        <h2 className="text-3xl">Classes</h2>
        <p>
          A teacher can make a class and give learners its code. Joining is always the learner&apos;s choice: the join page shows exactly what will
          be shared before anything is.
        </p>
        <div className="card space-y-2 p-5">
          <p className="font-bold">What the class teacher sees about a learner who joins</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>the name the learner types when joining (a first name is enough)</li>
            <li>for each course the learner started: how many lessons they finished, how many labs they solved, and their best quiz score</li>
            <li>when those numbers last changed</li>
          </ul>
          <p className="font-bold">What the teacher never sees</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>the learner&apos;s email address, Google name or picture</li>
            <li>their answers, their code, or which questions they got wrong</li>
            <li>when or how long they learn, their streak, or anything else in their account</li>
          </ul>
        </div>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Who else can see it:</strong> nobody. Other learners in the class cannot see each other. Someone who knows the code but is not the
            teacher sees only the class name and when it was made.
          </li>
          <li>
            <strong>How long it is kept:</strong> until the learner leaves the class, the teacher removes them, or the teacher deletes the class.
            Each of these deletes the learner&apos;s class record at once. Deleting an account deletes it too.
          </li>
          <li>
            <strong>Leaving:</strong> on the{" "}
            <Link className="underline" href="/join">
              Join a class
            </Link>{" "}
            page, under Your classes. It takes one tap and needs nobody&apos;s permission.
          </li>
          <li>
            <strong>Where it is stored:</strong> with Google Firebase, like accounts. PocketLearn does not sell, share or use it for anything else.
          </li>
        </ul>

        <h3 className="pt-2 text-2xl">For parents and guardians</h3>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            A class needs a Google account. In many countries Google lets children under 13 (the age differs by country) have one only through a
            parent, with Family Link, or through a school account.
          </li>
          <li>
            Younger learners should join a class only with your agreement or as part of their school. You can check what a class shares on its join
            page, and your child can leave at any time.
          </li>
          <li>
            Your child can use every lesson and lab without joining any class, and without an account at all.
          </li>
        </ul>

        <h3 className="pt-2 text-2xl">For teachers</h3>
        <ul className="list-disc space-y-2 pl-6">
          <li>Follow your school&apos;s rules on online tools, and tell parents when learners are children.</li>
          <li>Ask learners to join with a first name or a nickname you know them by. Never ask for more.</li>
          <li>Share the class code only with your learners. Anyone with it can ask to join.</li>
          <li>Delete the class when the course ends: that deletes every learner&apos;s record in it.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-3xl">Everything else</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Visit counts:</strong> Vercel Web Analytics counts page views and a few events (a lesson finished, a lab solved, a quiz finished, an
            interview question got, Open in PocketCode). It uses no cookies and records nothing about who you are: no account, name, email, class code or address details.
          </li>
          <li>
            <strong>Offline pages:</strong> pages you open are saved in this browser so they work without signal. They stay on your device.
          </li>
          <li>
            <strong>Daily reminder:</strong> if you turn it on, your browser shows the reminder itself. Nothing is sent anywhere.
          </li>
          <li>
            <strong>Labs in the browser:</strong> your code runs on your device and is saved in this browser only.
          </li>
          <li>
            <strong>PocketCode:</strong> the editor runs on your own phone or computer. It downloads labs from this site and sends nothing back:
            when every test passes it opens the lab here in your browser, which ticks it off.
          </li>
        </ul>
      </section>
    </div>
  );
}
