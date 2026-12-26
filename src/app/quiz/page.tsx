import { MixedQuiz } from "@/components/MixedQuiz";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "Mixed quiz",
  description: "Quick coding questions from the courses you pick, in one mixed quiz: Python, JavaScript, C, C++, SQL, Shell, HTML and more. Every wrong answer is explained.",
  alternates: { canonical: `${SITE.url}/quiz` },
};

export default function MixedQuizPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 text-4xl sm:text-5xl">Mixed quiz</h1>
      <p className="mb-8 max-w-[60ch] text-muted">
        Questions from several courses, in any order. Switching subject is harder than going through one topic, and it makes what you learned stay
        longer. Every round brings other questions.
      </p>
      <MixedQuiz />
    </div>
  );
}
