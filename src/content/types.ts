// The languages PocketCode runs. Every course and every Pocket Lab is in one of them.
export type Lang = "python" | "javascript" | "c" | "cpp" | "sql" | "shell" | "html";

export type Question = { q: string; options: string[]; answer: number; why: string };

// Interactive pieces inside a lesson. Each is checked by the reader, nothing runs code in the browser.
export type Widget =
  // Read the code, pick what it prints.
  | { kind: "predict"; lang: Lang; code: string; options: string[]; answer: number; why: string }
  // Tap the lines into the right order. `lines` is the correct order; the page shuffles them.
  | { kind: "order"; lang: Lang; prompt: string; lines: string[]; why: string }
  // Step through a program one line at a time and watch the variables and the output.
  // `line` is 1-based and points into `code`. `vars` is the state after that line ran.
  | {
      kind: "trace";
      lang: Lang;
      code: string;
      steps: { line: number; vars: Record<string, string>; out?: string; note?: string }[];
    }
  // Fill the gaps. In `code`, [[0]], [[1]]... mark the gaps; answers[i] lists every accepted text for gap i.
  | { kind: "fill"; lang: Lang; prompt: string; code: string; answers: string[][]; why: string }
  // Spot the bug: the program has exactly one wrong line. The reader taps it, then sees the fix.
  // `line` is 1-based and points into `code`; `fix` is that line, corrected.
  | { kind: "bug"; lang: Lang; prompt: string; code: string; line: number; fix: string; why: string };

// A plain string is a paragraph; **double stars** mark a key term and `backticks` mark code.
export type Block =
  | string
  // `plain`: not a program to run on its own (pseudocode, an error message, a piece of one).
  | { code: string; lang: Lang; caption?: string; plain?: boolean }
  | { tip: string }
  | { real: string }
  | { widget: Widget };

// Every lesson follows PRIMM (Predict, Run, Investigate, Modify, Make), a method for teaching
// programming: read code before writing it, and take more ownership of it at each step.
//   body         Learn: the idea, explained with short code examples (no widgets here)
//   predict      Predict + Run: guess what a program prints, then run it and compare
//   investigate  Investigate: step through a program and watch its variables
//   check        Investigate: a question about how the code works
//   modify       Modify: change working code (fill the gaps, or put lines in order)
//   practice     After Modify: a short round of questions and a spot-the-bug, to fix the idea in memory
//   make         Make: write your own program; `lab` links the Pocket Lab that checks it
export type Lesson = {
  slug: string;
  title: string;
  body: Block[];
  predict: Extract<Widget, { kind: "predict" }>;
  investigate: Extract<Widget, { kind: "trace" }>;
  check: Question;
  modify: Extract<Widget, { kind: "fill" | "order" }>;
  practice?: { quiz: Question[]; bug: Extract<Widget, { kind: "bug" }> };
  make: { task: string; lab?: string };
  tricks?: string[];
};

export type Course = {
  slug: string;
  lang: Lang;
  title: string;
  // Two or three letters for the course badge, for example "PY".
  badge: string;
  summary: string;
  lessons: Lesson[];
  quiz: Question[];
  tips: string[];
};

// How PocketCode checks a lab. The program is run once per test.
export type LabTest =
  // Run the file (Python, JavaScript, C, C++, Shell), feed it stdin, compare everything it prints.
  // Trailing spaces on each line and blank lines at the end are ignored.
  | { name: string; stdin?: string; args?: string[]; stdout: string }
  // SQL: run the file on a fresh, empty database, then run `query` and compare the rows.
  | { name: string; query: string; rows: (string | number | null)[][] }
  // Any language: the file's text must match this regular expression (case is ignored).
  | { name: string; contains: string; hint: string };

export type Lab = {
  id: string;
  course: string; // a course slug
  title: string;
  level: 1 | 2 | 3;
  brief: Block[];
  file: string; // the file name PocketCode creates, for example "greet.py"
  starter: string;
  tests: LabTest[];
  hints: string[];
  solution: string; // never sent to the app; used to check the lab itself
};

// A question a junior developer could be asked in a job interview, on what the course teaches.
// Nothing grades free text in the browser: the learner answers (out loud or typed), then compares
// with a strong answer and marks themselves.
export type InterviewQuestion = {
  id: string; // unique within the course, kebab-case
  level: 1 | 2 | 3; // 1 warm-up, 2 core, 3 stretch
  lesson: string; // the slug of the lesson it draws on, for "revise this"
  q: string;
  code?: { code: string; lang: Lang };
  listen: string[]; // what the interviewer listens for: two to four key points
  answer: Block[]; // a strong answer, the way you would say it
  trap?: string; // the usual weak or wrong answer, and why it falls short
  followUp?: { q: string; answer: string }; // what they might ask next
};

// The little the browser needs about every course: names and ids, none of the lesson text.
// Built on the server (src/content/catalog.ts) and handed to client components through
// CatalogProvider, so pages do not ship all the content to the phone.
export type CatalogCourse = {
  slug: string;
  title: string;
  lang: Lang;
  summary: string;
  lessons: { slug: string; title: string }[];
  labs: { id: string; title: string }[];
  interview: string[]; // question ids
};
