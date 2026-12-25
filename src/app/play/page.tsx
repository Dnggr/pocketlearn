import { Playground } from "@/components/Playground";

export const metadata = {
  title: "Playground",
  description: "Write and run Python, JavaScript and SQL in your browser. Nothing to install, no account, and it works on a phone.",
};

export default function PlayPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-4xl sm:text-5xl">Playground</h1>
      <p className="mt-3 mb-6 text-xl">Write any program and run it, right here. It is kept in this browser until you change it.</p>
      <Playground />
    </div>
  );
}
