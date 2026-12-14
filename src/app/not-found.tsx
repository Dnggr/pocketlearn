import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="max-w-2xl">
      <pre tabIndex={0} className="overflow-x-auto rounded-lg bg-[var(--code-bg)] p-4 font-mono text-base text-[var(--code-ink)]">
        <span className="text-[#ff8a80]">FileNotFoundError</span>: there is no page at this address
      </pre>
      <h1 className="mt-8 text-4xl sm:text-5xl">This page doesn&apos;t exist</h1>
      <p className="mt-4 text-xl">The address may have a typo, or the page has moved. Carry on from one of these:</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/courses" className="btn">
          See the courses
        </Link>
        <Link href="/labs" className="btn btn-quiet">
          See the labs
        </Link>
      </div>
    </div>
  );
}
