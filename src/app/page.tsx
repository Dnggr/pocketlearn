import Link from "next/link";
import { ContinueButton } from "@/components/Continue";
import { CourseList } from "@/components/CourseList";
import { HomeAccount } from "@/components/HomeAccount";
import { courses } from "@/content";
import { labs } from "@/content/labs";
import { SITE } from "@/lib/site";
import { WidgetView } from "@/widgets";
import { HelloEditor } from "@/components/HelloEditor";

const courseData = {
  "@context": "https://schema.org",
  "@type": "Course",
  name: `${SITE.name}: ${SITE.tagline}`,
  description: SITE.description,
  url: SITE.url,
  inLanguage: "en",
  isAccessibleForFree: true,
  teaches: courses.map((c) => c.title),
  provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
};

const demo = courses[0].lessons.find((l) => l.slug === "variables")?.body.find((b) => typeof b === "object" && "widget" in b);

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseData) }} />
      <section className="grid items-end gap-8 md:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
        <HelloEditor />
        <div>
          <p className="max-w-[46ch] text-xl">
            Seven languages, from your first <code className="font-mono">print</code> to tables, loops and functions. Every lesson has code to step
            through, predict or fix. Then open a Pocket Lab in PocketCode and write the real thing on your phone.
          </p>
          <div className="mt-6 flex flex-col items-start gap-4">
            <ContinueButton />
            <HomeAccount />
          </div>
        </div>
      </section>

      {demo && typeof demo === "object" && "widget" in demo && (
        <section className="mt-16">
          <h2 className="text-4xl">Try it now</h2>
          <p className="mt-3 mb-5 max-w-[58ch]">Step through a four-line program and watch what the computer keeps in memory.</p>
          <WidgetView w={demo.widget} />
        </section>
      )}

      <section className="mt-20">
        <h2 className="mb-6 text-4xl">Pick a language</h2>
        <CourseList compact />
      </section>

      <section className="mt-20 grid items-center gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-4xl">Learn here, build in PocketCode</h2>
          <p className="mt-4 text-xl">
            {labs.length} Pocket Labs turn each lesson into a task. Tap <strong>Open in PocketCode</strong>: the app makes the file, you write the
            code, and its <strong>Check</strong> button runs the tests. Pass them all and PocketLearn ticks the lab off on your account.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/labs" className="btn">
              See the labs
            </Link>
            <Link href="/pocketcode" className="btn btn-quiet">
              Get PocketCode
            </Link>
          </div>
        </div>
        <ol className="space-y-3">
          {["Read a short lesson and try its examples.", "Answer the quick check.", "Open the Pocket Lab in PocketCode.", "Tap Check until every test is green.", "Back to PocketLearn: solved."].map(
            (step, i) => (
              <li key={step} className="flex items-center gap-4 rounded-lg border-[1.5px] border-line bg-surface p-3">
                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-ink font-mono font-bold text-on-ink">{i + 1}</span>
                {step}
              </li>
            ),
          )}
        </ol>
      </section>
    </>
  );
}
