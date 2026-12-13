import type { Lab } from "../types";

const READ = 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\n';

export const javascriptLabs: Lab[] = [
  {
    id: "js-greeting",
    course: "javascript",
    title: "Say hello",
    level: 1,
    brief: [
      "Write a program that reads a name and greets that person.",
      "The input is **one line**: a name. Print `Hello, <name>!` on one line.",
      { code: "Input:   Mika\nOutput:  Hello, Mika!", lang: "javascript" },
      { tip: "The first line of the starter reads the input for you. Print only the greeting: the check compares every character, so a prompt like \"Your name:\" would make it fail. In PocketCode, type the name, tap Send, then tap End." },
    ],
    file: "greeting.js",
    starter: '// Read a name, then greet that person.\n// Example: Mika  ->  Hello, Mika!\n\n' + READ + "const name = lines[0];\n// your code here\n",
    tests: [
      { name: "Mika", stdin: "Mika\n", stdout: "Hello, Mika!" },
      { name: "Juan dela Cruz", stdin: "Juan dela Cruz\n", stdout: "Hello, Juan dela Cruz!" },
    ],
    hints: ['Join strings with +: "Hello, " + name + "!"', "Or use a template literal: console.log(`Hello, ${name}!`);"],
    solution: READ + "const name = lines[0];\nconsole.log(`Hello, ${name}!`);\n",
  },
  {
    id: "js-bigger",
    course: "javascript",
    title: "The bigger number",
    level: 1,
    brief: [
      "Read two whole numbers, one per line, and print the bigger one.",
      "If the two numbers are the same, print `equal` instead. Negative numbers can appear too.",
      { code: "Input:\n10\n2\nOutput:\n10", lang: "javascript" },
      { tip: "Lines of input are text. As text, \"10\" comes before \"2\", just like in a dictionary. Turn them into numbers with Number() before you compare." },
    ],
    file: "bigger.js",
    starter: READ + "const a = lines[0];\nconst b = lines[1];\n// print the bigger number, or equal\n",
    tests: [
      { name: "3 and 8", stdin: "3\n8\n", stdout: "8" },
      { name: "10 and 2", stdin: "10\n2\n", stdout: "10" },
      { name: "-4 and -9", stdin: "-4\n-9\n", stdout: "-4" },
      { name: "5 and 5", stdin: "5\n5\n", stdout: "equal" },
    ],
    hints: ["const a = Number(lines[0]); does the same for b.", "Check a === b first, then use if (a > b) ... else ..."],
    solution:
      READ + 'const a = Number(lines[0]);\nconst b = Number(lines[1]);\nif (a === b) {\n  console.log("equal");\n} else if (a > b) {\n  console.log(a);\n} else {\n  console.log(b);\n}\n',
  },
  {
    id: "js-fizzbuzz",
    course: "javascript",
    title: "FizzBuzz",
    level: 2,
    brief: [
      "Read a whole number n and print every number from 1 to n, one per line, with three changes:",
      "For a multiple of 3 print `Fizz`, for a multiple of 5 print `Buzz`, and for a multiple of both print `FizzBuzz`.",
      { code: "Input:   15\nOutput:\n1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", lang: "javascript" },
      { tip: "Test for both first. If you test for 3 first, 15 never reaches the FizzBuzz case." },
    ],
    file: "fizzbuzz.js",
    starter: READ + "const n = Number(lines[0]);\n// loop from 1 to n\n// a multiple of 3 leaves remainder 0: i % 3 === 0\n",
    tests: [
      { name: "up to 15", stdin: "15\n", stdout: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz" },
      { name: "up to 1", stdin: "1\n", stdout: "1" },
      { name: "up to 5", stdin: "5\n", stdout: "1\n2\nFizz\n4\nBuzz" },
    ],
    hints: ["for (let i = 1; i <= n; i++) { ... } goes from 1 to n.", "A multiple of both 3 and 5 is a multiple of 15: i % 15 === 0."],
    solution:
      READ + 'const n = Number(lines[0]);\nfor (let i = 1; i <= n; i++) {\n  if (i % 15 === 0) {\n    console.log("FizzBuzz");\n  } else if (i % 3 === 0) {\n    console.log("Fizz");\n  } else if (i % 5 === 0) {\n    console.log("Buzz");\n  } else {\n    console.log(i);\n  }\n}\n',
  },
  {
    id: "js-votes",
    course: "javascript",
    title: "Count the votes",
    level: 3,
    brief: [
      "The first line says how many votes follow. Each next line is one vote: the name of a person.",
      "Print one line per person, `name: votes`, in the order each name **first appears**. Then print `Winner: name` for the person with the most votes. If there is a tie, the winner is the one whose name appeared first.",
      { code: "Input:\n5\nAna\nBen\nAna\nCy\nBen\nOutput:\nAna: 2\nBen: 2\nCy: 1\nWinner: Ana", lang: "javascript" },
      { tip: "Keep an object for the counts (`votes[name]`) and an array of names in the order you first met them. A name not counted yet gives `undefined`. Print nothing else, no prompts." },
    ],
    file: "votes.js",
    starter:
      READ + "const count = Number(lines[0]);\nconst votes = {};  // name -> number of votes\nconst order = [];  // names, in the order they first appear\n\n// read lines[1] up to lines[count] and count each vote\n\n// print each name with its votes, then the winner\n",
    tests: [
      { name: "five votes, a tie", stdin: "5\nAna\nBen\nAna\nCy\nBen\n", stdout: "Ana: 2\nBen: 2\nCy: 1\nWinner: Ana" },
      { name: "clear winner", stdin: "4\nCy\nAna\nAna\nAna\n", stdout: "Cy: 1\nAna: 3\nWinner: Ana" },
      { name: "one vote", stdin: "1\nBen\n", stdout: "Ben: 1\nWinner: Ben" },
      { name: "names with spaces", stdin: "3\nMary Ann\nJo\nMary Ann\n", stdout: "Mary Ann: 2\nJo: 1\nWinner: Mary Ann" },
    ],
    hints: [
      "In the loop: if (votes[name] === undefined) { votes[name] = 0; order.push(name); } then votes[name]++;",
      "Start with winner = order[0] and only replace it when votes[name] > votes[winner]. Using > (not >=) keeps the first name on a tie.",
    ],
    solution:
      READ +
      "const count = Number(lines[0]);\nconst votes = {};\nconst order = [];\nfor (let i = 1; i <= count; i++) {\n  const name = lines[i].trim();\n  if (votes[name] === undefined) {\n    votes[name] = 0;\n    order.push(name);\n  }\n  votes[name]++;\n}\nlet winner = order[0];\nfor (const name of order) {\n  console.log(`${name}: ${votes[name]}`);\n  if (votes[name] > votes[winner]) winner = name;\n}\nconsole.log(`Winner: ${winner}`);\n",
  },
];
