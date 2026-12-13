import Link from "next/link";
import { Code } from "@/components/Code";
import { LabFromApp } from "@/components/LabFromApp";
import { POCKETCODE } from "@/lib/site";

export const metadata = {
  title: "Get PocketCode",
  description: "PocketCode is a small code editor for Android phones. Install it once and every Pocket Lab opens in it with a tap.",
};

const install = `pkg update -y && pkg install -y git
git clone https://github.com/dnggr/pocketcode.git
bash pocketcode/installer/install-termux.sh
pocketcode start`;

export default function PocketCodePage() {
  return (
    <div className="max-w-3xl space-y-10">
      <header>
        <h1 className="text-4xl sm:text-6xl">Get PocketCode</h1>
        <p className="mt-4 text-xl">
          PocketCode is the editor the Pocket Labs open in. It runs Python, JavaScript, C, C++, SQL, Shell and HTML on your phone, with a key row
          for the symbols a phone keyboard hides. Install it once; it takes about ten minutes.
        </p>
      </header>
      <LabFromApp />

      <ol className="space-y-8">
        <li className="card p-5">
          <h2 className="text-2xl">1. Install Termux</h2>
          <p className="mt-2">
            PocketCode runs its languages inside Termux, a free Linux terminal for Android. Get it from F-Droid, <strong>not</strong> the Play Store
            (that version is too old):
          </p>
          <a href={POCKETCODE.termux} className="btn btn-quiet mt-3">
            Termux on F-Droid
          </a>
        </li>
        <li className="card p-5">
          <h2 className="text-2xl">2. Install PocketCode inside Termux</h2>
          <p className="mt-2 mb-3">Open Termux, paste these four lines and wait until it says it is done:</p>
          <Code code={install} lang="shell" caption="Termux" />
        </li>
        <li className="card p-5">
          <h2 className="text-2xl">3. Install the PocketCode app</h2>
          <p className="mt-2">
            The app gives PocketCode an icon and is what the <strong>Open in PocketCode</strong> buttons on this site open. On first start, allow
            &quot;Run commands in Termux environment&quot;.
          </p>
          <a href={POCKETCODE.apk} className="btn mt-3">
            Download the app (APK)
          </a>
          <p className="mt-3 text-base text-muted">
            Already have PocketCode? Run <code className="font-mono">pocketcode update</code> in Termux and install the newest app, so the lab
            buttons work.
          </p>
        </li>
      </ol>

      <section>
        <h2 className="text-3xl">How the two fit together</h2>
        <ul className="mt-4 list-disc space-y-3 pl-6">
          <li>
            A lab&apos;s <strong>Open in PocketCode</strong> button sends only the lab&apos;s name to the app. PocketCode downloads the lab from
            PocketLearn, makes <code className="font-mono">~/projects/labs/&lt;lab&gt;/</code> with the starting file, and opens it. Opening the same
            lab again keeps your work.
          </li>
          <li>
            <strong>Check</strong> runs the tests on your phone. When they all pass, <strong>Back to PocketLearn</strong> opens the lab here in your
            browser, which ticks it off.
          </li>
          <li>
            You sign in once, here, with Google. Google does not allow signing in inside an app&apos;s built-in web page, so PocketCode leaves your
            account to the browser: the lab is saved to whichever account is signed in on PocketLearn.
          </li>
          <li>
            No Android phone? PocketCode also runs on Linux and on Windows with WSL. See the{" "}
            <a href={POCKETCODE.repo} className="font-bold underline">
              PocketCode instructions
            </a>
            ; the labs&apos; <em>Open in PocketCode on this computer</em> button then works too.
          </li>
        </ul>
        <Link href="/labs" className="btn mt-6">
          Pick a lab
        </Link>
      </section>
    </div>
  );
}
