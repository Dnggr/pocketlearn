import { ReviewSession } from "@/components/ReviewSession";

export const metadata = {
  title: "Review",
  description: "The questions you got wrong, back after 1, 3 and 7 days until you know them.",
  robots: { index: false },
};

export default function ReviewPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 text-4xl sm:text-5xl">Review</h1>
      <p className="mb-8 max-w-[60ch] text-muted">
        Questions you got wrong in lessons, practice rounds, quizzes and interview practice come back here after 1 day, then 3, then 7. A right
        answer moves a question on; a wrong one starts it again tomorrow.
      </p>
      <ReviewSession />
    </div>
  );
}
