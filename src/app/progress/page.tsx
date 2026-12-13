import { ProgressPanel } from "@/components/ProgressPanel";

export const metadata = {
  title: "Your progress",
  description: "Your lessons, quizzes and Pocket Labs, and your account.",
};

export default function ProgressPage() {
  return (
    <>
      <h1 className="mb-6 text-4xl sm:text-5xl">Your progress</h1>
      <ProgressPanel />
    </>
  );
}
