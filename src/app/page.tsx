import Link from "next/link";
import { ContinueButton } from "@/components/Continue";
import { CourseList } from "@/components/CourseList";
import { HomeAccount } from "@/components/HomeAccount";
import { courses } from "@/content";
import { labs } from "@/content/labs";
import { STAGES } from "@/lib/primm";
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

const demo = courses[0].lessons.find((l) => l.slug === "variables")?.investigate;

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseData) }} />
      <section className="grid items-end gap-8 md:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
        <HelloEditor />
        <div>
          <p className="max-w-[46ch] text-xl">
            Seven languages, from your first <code className="font-mono">print</code> to tables, loops and functions. Every lesson goes predict, run,
            investigate, modify, make. Then open a Pocket Lab in PocketCode and write the real thing on your phone.
          </p>
          <div className="mt-6 flex flex-col items-start gap-4">
            <ContinueButton />
            <HomeAccount />
          </div>
        </div>
      </section>

      {demo && (
        <section className="mt-16">
          <h2 className="text-4xl">Try it now</h2>
          <p className="mt-3 mb-5 max-w-[58ch]">Step through a four-line program and watch what the computer keeps in memory.</p>
          <WidgetView w={demo} />
        </section>
      )}

      <section className="mt-20">
        <h2 className="mb-6 text-4xl">Pick a language</h2>
        <CourseList compact />
      </section>

      <section className="mt-20">
        <h2 className="text-4xl">How every lesson teaches</h2>
        <p className="mt-3 max-w-[62ch] text-xl">
          Lessons follow <strong>PRIMM</strong>, a method made for teaching programming. You read and run code before you write it, and take a
          little more of it into your own hands at each step.
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STAGES.map((stage, i) => (
            <li key={stage.id} className="rounded-lg border-[1.5px] border-line bg-surface p-4">
              <p className="font-display text-2xl">
                <span className="mr-2 font-mono text-lg text-pair-blue">{i + 1}</span>
                {stage.name}
              </p>
              <p className="mt-2 text-base">{stage.why}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-[62ch]">
          The last step happens on your phone. {labs.length} Pocket Labs open in PocketCode, which runs the tests and tells PocketLearn when you
          pass.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/labs" className="btn">
            See the labs
          </Link>
          <Link href="/pocketcode" className="btn btn-quiet">
            Get PocketCode
          </Link>
        </div>
      </section>
    </>
  );
}
