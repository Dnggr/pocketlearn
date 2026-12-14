import type { InterviewQuestion } from "../types";

export const thinkingInterview: InterviewQuestion[] = [
  // Level 1: warm-up
  {
    id: "where-to-start",
    level: 1,
    lesson: "breaking-down",
    q: "You are given a programming task and you do not know where to start. What do you do?",
    listen: ["Find the inputs and the exact outputs first", "Work an example by hand", "Split the work into small steps and build one at a time, running as you go"],
    answer: [
      "First I read the task carefully and pin down the **inputs**, what comes in and in what form, and the **outputs**, exactly what must be printed or returned. If anything is unclear, that is the moment to ask.",
      "Then I work one example **by hand**. The steps I take on paper become my plan, and the answer I get becomes my first test.",
      "Then I split the plan into small steps, each one a line or two of code, and build them one at a time, running the program after each step so a mistake shows up while it is still small.",
    ],
    trap: "Saying you would start typing and see what happens. With no plan, you cannot tell whether the code is getting closer to the answer, and the interviewer hears guessing.",
    followUp: { q: "What if you cannot work the example by hand?", answer: "Then I do not understand the problem yet, and code will not fix that. I would reread the task, try a smaller example, or ask a question." },
  },
  {
    id: "what-is-pseudocode",
    level: 1,
    lesson: "pseudocode",
    q: "What is **pseudocode**, and why would you write it?",
    listen: ["A plan in plain words, laid out like code, that nobody runs", "It separates what to do from how to write it in a language", "Each line of the plan becomes a line or two of real code"],
    answer: [
      "Pseudocode is the steps of a program written in plain words but laid out like code, with indentation for loops and ifs. It has no rules and nobody runs it.",
      "It lets me solve the problem before I worry about a language's syntax. If the plan is wrong, I find out in a minute instead of after an hour of code. Then I turn each line into real code, and the plan often stays behind as comments.",
      { code: "set best to the first score\nfor each score:\n    if it is bigger than best:\n        best becomes this score\nprint best", lang: "python" },
    ],
    trap: "Saying it is a waste of time for small tasks. On a whiteboard in an interview, a spoken plan is exactly what the interviewer wants to hear before any code.",
  },
  {
    id: "read-a-traceback",
    level: 1,
    lesson: "error-messages",
    q: "Your Python program stops with this. How do you read it?",
    code: { code: 'Traceback (most recent call last):\n  File "shop.py", line 9, in <module>\n    print(average(prices))\n  File "shop.py", line 3, in average\n    return total / len(nums)\nZeroDivisionError: division by zero', lang: "python" },
    listen: ["Start at the last line: the error type and message", "The lowest File line is where it stopped; the ones above are how it got there", "Then think about why: here the list was empty"],
    answer: [
      "From the bottom up. The last line says **what** happened: a `ZeroDivisionError`, dividing by zero. The line above shows **where**: line 3, inside `average`, at `total / len(nums)`. The `File` line above that shows how it got there: line 9 called `average`.",
      "So `len(nums)` was 0: `average` was given an empty list. The fix might be in either place: check for an empty list in `average`, or find out why line 9 passed an empty list.",
    ],
    trap: "Reading only the top line, or only looking at line 3. The error is where Python noticed the problem; the cause, an empty list, came from the caller.",
  },

  // Level 2: core
  {
    id: "debug-walkthrough",
    level: 2,
    lesson: "debugging",
    q: "Walk me through how you would debug a program that runs without errors but gives the wrong answer.",
    listen: ["Reproduce it with a specific input; write down expected versus actual", "Form a guess about which value goes wrong", "Look inside: debug prints, a debugger, or tracing by hand", "Change one thing at a time and rerun; keep the failing case as a test"],
    answer: [
      "First I **reproduce** it: I find the smallest input that gives the wrong answer every time, and I write down what I expected and what I got.",
      "Then I make a **guess**: which variable ends up wrong, and which lines change it? I check the guess by **looking inside**: print statements that show the variables at each step, or a debugger that pauses the program, or tracing the code by hand for that small input. I look for the first point where a value differs from what I expect.",
      "When I find it, I change **one thing**, rerun, and check that the failing case now works and the old cases still do. I keep that input as a test so the bug cannot come back unnoticed.",
    ],
    trap: "Saying you would read through the code until you spot it, or change things until the output looks right. That works on ten lines; on a real program it is slow, and random changes add new bugs.",
    followUp: { q: "What is rubber duck debugging?", answer: "Explaining the code line by line, out loud, to anyone or anything. Having to say what each line does makes you notice the line that does not do what you assumed." },
  },
  {
    id: "spot-off-by-one",
    level: 2,
    lesson: "debugging",
    q: "This should print the biggest number. With `[4, 2, 9]` it prints 4. Find the bug.",
    code: { code: "nums = [4, 2, 9]\ni = 0\nbiggest = nums[0]\nwhile i < len(nums) - 1:\n    if nums[i] > biggest:\n        biggest = nums[i]\n    i = i + 1\nprint(biggest)", lang: "python" },
    listen: ["It is an off-by-one: the loop stops before the last position", "Trace it: i takes 0 and 1, never 2", "Fix with `i < len(nums)`, or loop over the list directly"],
    answer: [
      "It is an **off-by-one**. `len(nums) - 1` is 2, so the loop runs while `i < 2`: i is 0, then 1, and the loop ends before it ever looks at position 2, the 9. The bug only shows when the biggest number is last, which is why a quick test might miss it.",
      "The fix is `while i < len(nums):`. Better still, I would loop over the items themselves, which cannot be off by one:",
      { code: "biggest = nums[0]\nfor n in nums:\n    if n > biggest:\n        biggest = n", lang: "python" },
    ],
    trap: "Changing it to `i <= len(nums)`. That goes one too far and stops with an IndexError at `nums[3]`.",
  },
  {
    id: "edge-cases-average",
    level: 2,
    lesson: "testing",
    q: "You wrote a function that returns the average of a list of numbers. What would you test it with?",
    listen: ["A normal case with an answer worked out by hand", "The empty list, and a decision on what it should do", "One item, negatives, zero, a non-whole result", "Write the expected value before running"],
    answer: [
      "First a normal case where I have worked the answer out by hand, such as `[2, 4, 6]` giving 4. Then the **edges**: an **empty list**, which divides by zero, so I have to decide what the function should do there; **one item**, `[5]` gives 5; **negatives** and zero, `[-3, 3]` gives 0; and a list whose average is not a whole number, `[1, 2]` gives 1.5.",
      "I write the expected answer before I run anything, and I keep the tests, for example as `assert` lines, so I can rerun them after every change.",
      { code: "assert average([2, 4, 6]) == 4\nassert average([5]) == 5\nassert average([-3, 3]) == 0\nassert average([1, 2]) == 1.5", lang: "python" },
    ],
    trap: "Testing only `[2, 4, 6]` and a couple of similar lists. They all test the same path; the empty list is the case that actually breaks it.",
    followUp: { q: "So what should `average([])` do?", answer: "It depends on who uses it: return 0, return a special value, or stop with a clear error. What matters is choosing on purpose and having a test that shows the choice." },
  },
  {
    id: "type-vs-value-error",
    level: 2,
    lesson: "error-messages",
    q: "What is the difference between a **TypeError** and a **ValueError**? Give an example of each.",
    listen: ["TypeError: the operation does not work with that type of value", "ValueError: the type is right but this value makes no sense", "A concrete example of each"],
    answer: [
      "A **TypeError** means the operation cannot work with that **type** at all. `\"Age: \" + 15` is one: `+` can join two strings or add two numbers, but not a string and a number.",
      "A **ValueError** means the type is fine but the **value** is not. `int(\"ten\")` passes a string, which is what `int()` accepts, but that particular string is not a number. `int(\"10\")` works.",
    ],
    trap: "Saying they are the same thing: *the value is wrong*. The difference tells you where to look: for a TypeError, which variable holds the wrong kind of thing; for a ValueError, where the bad data came from, often user input.",
  },
  {
    id: "linear-vs-binary",
    level: 2,
    lesson: "search-sort",
    q: "What is the difference between **linear search** and **binary search**? When can you use each?",
    listen: ["Linear checks every item in turn: O(n)", "Binary halves the range each step: O(log n)", "Binary search needs sorted data", "Concrete numbers: a million items is up to a million looks versus about 20"],
    answer: [
      "Linear search checks the items one by one from the start. It works on any list, but the worst case looks at every item, so the time grows in step with the size: **O(n)**.",
      "Binary search needs the data **sorted**. It looks at the middle item and, depending on whether that is too small or too big, throws away half of the list, then repeats on the half that is left. The time grows with the number of halvings: **O(log n)**. On a million items that is about 20 looks instead of up to a million.",
      "So if I search once in unsorted data, linear is fine. If I search the same data many times, it can pay to sort it once and use binary search.",
    ],
    trap: "Saying binary search is always better. On unsorted data it gives wrong answers, and sorting first costs more than one linear search.",
    followUp: { q: "Which one does Python's `in` use on a list?", answer: "Linear search. A list does not know whether it is sorted, so `x in my_list` checks the items one by one." },
  },

  // Level 3: stretch
  {
    id: "what-is-n-squared",
    level: 3,
    lesson: "search-sort",
    q: "What does **O(n²)** mean? Give an example of code that is O(n²).",
    listen: ["The steps grow with the square of the input size", "Double the data, about four times the work; ten times the data, a hundred times", "A loop inside a loop over the same data, such as selection sort or comparing every pair"],
    answer: [
      "Big-O describes how the number of steps grows as the input grows. **O(n²)** means it grows with the square: double the data and the work goes up about four times; ten times the data, a hundred times. For 10 items that is nothing, but for a million it is about a million million steps.",
      "The usual cause is a loop inside a loop over the same data. Checking a list for duplicates by comparing every pair is O(n²):",
      { code: "def has_duplicates(items):\n    for i in range(len(items)):\n        for j in range(i + 1, len(items)):\n            if items[i] == items[j]:\n                return True\n    return False", lang: "python" },
      "Selection sort is another: for each position it searches the rest of the list for the smallest item, which is about n² / 2 comparisons.",
    ],
    trap: "Saying O(n²) means the program takes n² seconds. Big-O says how the time **grows**, not how long one run takes.",
    followUp: { q: "How could you check for duplicates faster?", answer: "Keep a dictionary (or a set) of the items seen so far. Looking a key up takes about the same time however big it is, so one pass over the list is enough: O(n)." },
  },
  {
    id: "plan-out-loud",
    level: 3,
    lesson: "pseudocode",
    q: "Plan out loud, before any code: read a list of exam scores and print how many passed (50 or more), the average, and the top score.",
    listen: ["Names the patterns: a counter, an accumulator, find the best", "Starts the best at the first score, not 0", "Thinks of the empty list before being asked", "Says how they would test it"],
    answer: [
      "The input is a list of whole numbers; the output is three lines. Each line is a pattern I know: *how many passed* is a **counter**, the average needs an **accumulator** for the total, and the top score is **find the best**.",
      "So: start passed and total at 0, and best at the **first** score, not at 0. Loop once over the scores: add each to total, add 1 to passed when it is 50 or more, and replace best when a score beats it. After the loop, the average is total divided by the number of scores.",
      "Before coding I would ask what to print for an **empty list**, because both the average and `scores[0]` break there. Then I would test with a score of exactly 50, a single score, and a tie for top.",
    ],
    trap: "Jumping straight into code, or starting best at 0. The interviewer wants the plan. And a best that starts at 0 only happens to work because scores are never negative: the same habit gives a wrong answer for temperatures.",
  },
];
