import Link from "next/link";
import { ContinueButton } from "@/components/Continue";
import { CourseList } from "@/components/CourseList";
import { HomeAccount } from "@/components/HomeAccount";
import { ReviewNudge } from "@/components/ReviewCount";
import { courses } from "@/content";
import { interviewFor } from "@/content/interviews";
import { labs } from "@/content/labs";
import { STAGES } from "@/lib/primm";
import { QUIZ_LENGTH } from "@/lib/draw";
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

// How much of the program is the learner's at each PRIMM step: g is given code, y is code you
// write, s is the line being stepped through.
const OWNED: Record<(typeof STAGES)[number]["id"], string> = { predict: "gggg", run: "gggg", investigate: "gsgg", modify: "gygy", make: "yyyy" };
const WIDTHS = ["70%", "90%", "50%", "78%"];

function MiniEditor({ lines, output }: { lines: string; output: boolean }) {
  return (
    <div className="w-24 flex-none space-y-1.5 self-start rounded-md bg-[var(--code-bg)] p-2.5 lg:w-full" aria-hidden>
      {[...lines].map((kind, i) => (
        <div key={i} className={`h-1.5 rounded-full ${kind === "y" ? "bg-pair-orange" : kind === "s" ? "bg-[#82aaff]" : "bg-white/20"}`} style={{ width: WIDTHS[i] }} />
      ))}
      <div className={`mt-2.5 h-1.5 w-2/5 rounded-full ${output ? "bg-pair-green" : "bg-transparent"}`} />
    </div>
  );
}

// "20 questions", or "20 questions, picked from 28".
const bank = courses[0].quiz.length;
const asks = bank > QUIZ_LENGTH ? `${QUIZ_LENGTH} questions on the whole course, picked from ${bank} so each try is different` : `${bank} questions on the whole course`;

const JOURNEY = [
  ["The lessons", `${courses[0].lessons.length} short lessons that take you from reading code to writing it.`],
  ["The Pocket Labs", "One per lesson: a real program you write yourself, checked by tests."],
  ["The course quiz", `${asks}, with every wrong answer explained.`],
  ["Interview practice", `${interviewFor(courses[0].slug).length} questions a junior developer is asked in interviews, each with a strong answer to compare yours with.`],
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseData).replaceAll("<", "\\u003c") }} />
      <section className="grid items-end gap-8 md:grid-cols-[1.35fr_1fr] [&>*]:min-w-0">
        <HelloEditor />
        <div>
          <p className="max-w-[46ch] text-xl">
            Seven languages, from your first <code className="font-mono">print</code> to classes, databases and Git. Every lesson goes predict, run,
            investigate, modify, make. Write the real thing in a Pocket Lab, then answer the questions a junior developer is asked
            in a job interview.
          </p>
          <div className="mt-6 flex flex-col items-start gap-4">
            <ContinueButton />
            <ReviewNudge />
            <HomeAccount />
          </div>
        </div>
      </section>

      {demo && (
        <section className="mt-16">
          <h2 className="text-4xl">Try it now</h2>
          <p className="mt-3 mb-5 max-w-[58ch]">Step through a short program and watch what the computer keeps in memory.</p>
          <WidgetView w={demo} />
          <p className="mt-4">
            Rather write your own?{" "}
            <Link href="/play" className="font-bold underline">
              Open the playground
            </Link>{" "}
            and run Python, JavaScript or SQL right here.
          </p>
        </section>
      )}

      <section className="mt-20">
        <h2 className="text-4xl">Pick a language</h2>
        <p className="mt-3 mb-6 max-w-[58ch]">
          Not sure which?{" "}
          <Link href="/path" className="font-bold underline">
            Tell us what you want to do
          </Link>{" "}
          and follow the courses in order.
        </p>
        <CourseList compact />
      </section>

      <section className="mt-20">
        <h2 className="text-4xl">How every lesson teaches</h2>
        <p className="mt-3 max-w-[62ch] text-xl">
          Lessons follow <strong>PRIMM</strong>, a method made for teaching programming. You read and run code before you write it, and take a
          little more of it into your own hands at each step.
        </p>
        <ol className="mt-6 divide-y-[1.5px] divide-line rounded-lg border-[1.5px] border-line bg-surface lg:grid lg:grid-cols-5 lg:divide-x-[1.5px] lg:divide-y-0">
          {STAGES.map((stage, i) => (
            <li key={stage.id} className="flex gap-4 p-4 lg:flex-col">
              <MiniEditor lines={OWNED[stage.id]} output={stage.id === "run"} />
              <div>
                <p className="font-display text-2xl">
                  <span className="mr-2 font-mono text-lg text-pair-blue">{i + 1}</span>
                  {stage.name}
                </p>
                <p className="mt-2 text-base">{stage.why}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-3 flex items-center gap-2 text-base text-muted">
          <span className="inline-block h-2 w-6 rounded-full bg-pair-orange" aria-hidden />
          Code you write
        </p>
        <p className="mt-6 max-w-[62ch]">
          The last step is yours. {labs.length} Pocket Labs each give you a task and tests to pass. Python, JavaScript and SQL labs run right in your
          browser; every lab runs in PocketCode, the free editor for Android phones.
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

      <section className="mt-20">
        <h2 className="text-4xl">Where a course takes you</h2>
        <p className="mt-3 max-w-[62ch] text-xl">Each course ends where real work starts: explaining your code to someone who might hire you.</p>
        <ol className="mt-6 grid max-w-4xl gap-x-8 gap-y-5 sm:grid-cols-2">
          {JOURNEY.map(([name, what], i) => (
            <li key={name} className="flex gap-4">
              <span className="font-mono text-lg text-pair-blue">{i + 1}</span>
              <div>
                <p className="font-display text-2xl">{name}</p>
                <p className="mt-1 text-base">{what}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
