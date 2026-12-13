import type { Lab } from "../types";

export const shellLabs: Lab[] = [
  {
    id: "sh-greeting",
    course: "shell",
    title: "Say hello",
    level: 1,
    brief: [
      "Write a script that reads a name and greets that person.",
      "The input is **one line**: a name. Print `Hello, <name>!` on one line.",
      { code: "Input:   Mika\nOutput:  Hello, Mika!", lang: "shell" },
      { tip: "Use `read -r name` with no prompt. The check compares every character printed, so `read -p \"Name: \"` would make it fail." },
    ],
    file: "greeting.sh",
    starter: "# Read a name, then greet that person.\n# Example: Mika  ->  Hello, Mika!\n\nread -r name\n# your code here\n",
    tests: [
      { name: "Mika", stdin: "Mika\n", stdout: "Hello, Mika!" },
      { name: "Juan dela Cruz", stdin: "Juan dela Cruz\n", stdout: "Hello, Juan dela Cruz!" },
    ],
    hints: ["echo prints a line. Inside double quotes, $name is replaced by the name.", 'echo "Hello, $name!"'],
    solution: 'read -r name\necho "Hello, $name!"\n',
  },
  {
    id: "sh-arguments",
    course: "shell",
    title: "Count the arguments",
    level: 1,
    brief: [
      "This script reads no input. Instead it is started with **arguments**, for example `bash arguments.sh red green blue`. There is always at least one.",
      "Print two lines: `Arguments: ` and how many there are, then `First: ` and the first argument.",
      { code: "Run:     bash arguments.sh red green blue\nOutput:\nArguments: 3\nFirst: red", lang: "shell" },
      { tip: "The check passes the arguments for you. To try it yourself in PocketCode, tap ✎ → **Run with arguments** and type `red green blue`." },
    ],
    file: "arguments.sh",
    starter: "# $# is how many arguments there are, $1 is the first one.\n# Print:\n# Arguments: <how many>\n# First: <the first one>\n",
    tests: [
      { name: "three colours", args: ["red", "green", "blue"], stdout: "Arguments: 3\nFirst: red" },
      { name: "just one", args: ["hello"], stdout: "Arguments: 1\nFirst: hello" },
      { name: "an argument with a space", args: ["New York", "Paris"], stdout: "Arguments: 2\nFirst: New York" },
    ],
    hints: ['echo "Arguments: $#"', 'echo "First: $1" prints the first argument. Keep the double quotes so a space inside it stays.'],
    solution: 'echo "Arguments: $#"\necho "First: $1"\n',
  },
  {
    id: "sh-countdown",
    course: "shell",
    title: "Countdown",
    level: 2,
    brief: [
      "Read a whole number n. Count down from n to 1, one number per line, then print `Liftoff!`.",
      "If n is 0, there is nothing to count: print only `Liftoff!`.",
      { code: "Input:   3\nOutput:\n3\n2\n1\nLiftoff!", lang: "shell" },
      { tip: "Read with `read -r n` and print nothing but the numbers and `Liftoff!`." },
    ],
    file: "countdown.sh",
    starter: 'read -r n\n# while n is greater than 0: print n, then take 1 off it\n\necho "Liftoff!"\n',
    tests: [
      { name: "from 3", stdin: "3\n", stdout: "3\n2\n1\nLiftoff!" },
      { name: "from 1", stdin: "1\n", stdout: "1\nLiftoff!" },
      { name: "from 0", stdin: "0\n", stdout: "Liftoff!" },
      { name: "from 10", stdin: "10\n", stdout: "10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLiftoff!" },
    ],
    hints: ['while [ "$n" -gt 0 ]; do ... done repeats while n is more than 0.', "Inside the loop: echo \"$n\" then n=$((n - 1))."],
    solution: 'read -r n\nwhile [ "$n" -gt 0 ]; do\n  echo "$n"\n  n=$((n - 1))\ndone\necho "Liftoff!"\n',
  },
  {
    id: "sh-number-summary",
    course: "shell",
    title: "Number summary",
    level: 3,
    brief: [
      "Read whole numbers, one per line, until the input ends. You do not know in advance how many there are, and there may be none at all.",
      "Print three lines: `Count: ` and how many numbers there were, `Sum: ` and their total, and `Max: ` and the biggest one. With no numbers, the biggest is `none`.",
      { code: "Input:\n4\n9\n2\nOutput:\nCount: 3\nSum: 15\nMax: 9", lang: "shell" },
      { tip: "`while read -r n; do ... done` stops by itself when the input ends. In PocketCode, send the numbers, then tap End. Numbers can be negative, so do not start the biggest at 0." },
    ],
    file: "summary.sh",
    starter:
      'count=0\nsum=0\nmax=""   # empty until we have seen a number\n\nwhile read -r n; do\n  # add 1 to count and n to sum\n  # if max is empty or n is bigger, n becomes max\n  :\ndone\n\necho "Count: $count"\necho "Sum: $sum"\n# print Max: and the biggest, or Max: none\n',
    tests: [
      { name: "4, 9, 2", stdin: "4\n9\n2\n", stdout: "Count: 3\nSum: 15\nMax: 9" },
      { name: "negative numbers", stdin: "-5\n-2\n-8\n", stdout: "Count: 3\nSum: -15\nMax: -2" },
      { name: "one number", stdin: "7\n", stdout: "Count: 1\nSum: 7\nMax: 7" },
      { name: "no numbers", stdin: "", stdout: "Count: 0\nSum: 0\nMax: none" },
    ],
    hints: [
      'count=$((count + 1)) and sum=$((sum + n)) inside the loop. For the biggest: if [ -z "$max" ] || [ "$n" -gt "$max" ]; then max=$n; fi',
      'After the loop: if [ -z "$max" ]; then echo "Max: none"; else echo "Max: $max"; fi',
    ],
    solution:
      'count=0\nsum=0\nmax=""\nwhile read -r n; do\n  count=$((count + 1))\n  sum=$((sum + n))\n  if [ -z "$max" ] || [ "$n" -gt "$max" ]; then\n    max=$n\n  fi\ndone\necho "Count: $count"\necho "Sum: $sum"\nif [ -z "$max" ]; then\n  echo "Max: none"\nelse\n  echo "Max: $max"\nfi\n',
  },
];
