import Link from "next/link";
import { TeachClasses } from "@/components/Teach";

export const metadata = { title: "Teach a class", description: "Make a class, share its code, and see your learners' progress.", robots: { index: false } };

export default function TeachPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-4xl sm:text-5xl">Teach a class</h1>
      <p className="mb-8 max-w-[62ch]">
        Make a class and give your learners its code or link. When they join, you see their name and, for each course, how many lessons they
        have done, how many labs they have solved and their best quiz score. Nothing else, and they can leave whenever they like.
      </p>
      <p className="mb-8 max-w-[62ch]">
        Teaching children? Follow your school&apos;s rules, tell parents, and delete the class when the course ends. See{" "}
        <Link className="underline" href="/privacy#classes">
          classes and privacy
        </Link>
        .
      </p>
      <TeachClasses />
    </div>
  );
}
