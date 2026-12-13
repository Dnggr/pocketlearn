import type { Lab } from "../types";

export const pythonLabs: Lab[] = [
  {
    id: "py-greeting",
    course: "python",
    title: "Say hello",
    level: 1,
    brief: [
      "Write a program that reads a name and greets that person.",
      "The program reads **one line**: a name. It prints `Hello, <name>!` on one line.",
      { code: "Input:   Mika\nOutput:  Hello, Mika!", lang: "python" },
      { tip: "Use `input()` with nothing inside the brackets. The check compares every character the program prints, so a prompt like \"Your name: \" would make it fail." },
    ],
    file: "greeting.py",
    starter: '# Read a name, then greet that person.\n# Example: Mika  ->  Hello, Mika!\n\nname = input()\n# your code here\n',
    tests: [
      { name: "Mika", stdin: "Mika\n", stdout: "Hello, Mika!" },
      { name: "Juan dela Cruz", stdin: "Juan dela Cruz\n", stdout: "Hello, Juan dela Cruz!" },
    ],
    hints: ['Join strings with +: "Hello, " + name + "!"', 'Or use an f-string: print(f"Hello, {name}!")'],
    solution: 'name = input()\nprint(f"Hello, {name}!")\n',
  },
  {
    id: "py-even-odd",
    course: "python",
    title: "Even or odd",
    level: 1,
    brief: [
      "Read one whole number and say whether it is even or odd.",
      "Print `even` or `odd`, in small letters, and nothing else. Zero counts as even, and so do negative numbers like -4.",
      { code: "Input:   7\nOutput:  odd", lang: "python" },
    ],
    file: "even_odd.py",
    starter: "n = int(input())\n# print even or odd\n",
    tests: [
      { name: "7 is odd", stdin: "7\n", stdout: "odd" },
      { name: "10 is even", stdin: "10\n", stdout: "even" },
      { name: "0 is even", stdin: "0\n", stdout: "even" },
      { name: "-3 is odd", stdin: "-3\n", stdout: "odd" },
    ],
    hints: ["n % 2 is the remainder after dividing by 2.", "Even numbers leave remainder 0. In Python, -3 % 2 is 1, so the same test works for negative numbers."],
    solution: 'n = int(input())\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")\n',
  },
  {
    id: "py-times-table",
    course: "python",
    title: "Times table",
    level: 2,
    brief: [
      "Read a whole number n and print its times table from 1 to 10, one line each, in the form `n x i = result`.",
      { code: "Input:   3\nOutput:\n3 x 1 = 3\n3 x 2 = 6\n...\n3 x 10 = 30", lang: "python" },
    ],
    file: "times_table.py",
    starter: "n = int(input())\n# print n x 1 up to n x 10\n",
    tests: [
      { name: "table of 3", stdin: "3\n", stdout: "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15\n3 x 6 = 18\n3 x 7 = 21\n3 x 8 = 24\n3 x 9 = 27\n3 x 10 = 30" },
      { name: "table of 7", stdin: "7\n", stdout: "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70" },
    ],
    hints: ["range(1, 11) gives 1 to 10.", 'Inside the loop: print(f"{n} x {i} = {n * i}")'],
    solution: 'n = int(input())\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")\n',
  },
  {
    id: "py-average",
    course: "python",
    title: "Class average",
    level: 3,
    brief: [
      "The first line says how many scores follow. Each next line is one whole-number score.",
      "Print three lines: the **highest** score, the **lowest** score, and the **average** rounded to 1 decimal place.",
      { code: "Input:\n3\n80\n95\n71\nOutput:\nHighest: 95\nLowest: 71\nAverage: 82.0", lang: "python" },
      { tip: "Write a function `average(scores)` that returns the average. `round(value, 1)` rounds to one decimal, and an f-string with `{value:.1f}` always shows one decimal." },
    ],
    file: "average.py",
    starter: "def average(scores):\n    # return the average of the list\n    pass\n\n\ncount = int(input())\nscores = []\n# read count scores into the list\n",
    tests: [
      { name: "three scores", stdin: "3\n80\n95\n71\n", stdout: "Highest: 95\nLowest: 71\nAverage: 82.0" },
      { name: "one score", stdin: "1\n50\n", stdout: "Highest: 50\nLowest: 50\nAverage: 50.0" },
      { name: "rounding", stdin: "3\n90\n85\n86\n", stdout: "Highest: 90\nLowest: 85\nAverage: 87.0" },
      { name: "four scores", stdin: "4\n1\n2\n2\n2\n", stdout: "Highest: 2\nLowest: 1\nAverage: 1.8" },
    ],
    hints: ["Read the scores with a for loop over range(count), appending int(input()) each time.", "max(scores), min(scores) and sum(scores) / len(scores) do the work."],
    solution:
      'def average(scores):\n    return sum(scores) / len(scores)\n\n\ncount = int(input())\nscores = []\nfor _ in range(count):\n    scores.append(int(input()))\nprint(f"Highest: {max(scores)}")\nprint(f"Lowest: {min(scores)}")\nprint(f"Average: {average(scores):.1f}")\n',
  },
];
