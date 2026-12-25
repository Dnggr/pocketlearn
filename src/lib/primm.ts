// PRIMM, the teaching method every lesson follows. Shown on the lesson pages and explained on the
// home page, so learners know why each step is there.
export const STAGES = [
  { id: "predict", name: "Predict", why: "Read a program and decide what it prints. Guessing first makes you read every line." },
  { id: "run", name: "Run", why: "Run it and compare. A wrong guess is the most useful kind: it shows exactly what to look at." },
  { id: "investigate", name: "Investigate", why: "Step through it a line at a time and watch the variables change, then answer a question about it." },
  { id: "modify", name: "Modify", why: "Change working code: fill a gap or put lines in order. You only change what you understand." },
  { id: "make", name: "Make", why: "Write a program of your own, in your browser or in PocketCode on your phone. A Pocket Lab checks it for you." },
] as const;
