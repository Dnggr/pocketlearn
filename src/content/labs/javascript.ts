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
  {
    id: "js-pizza",
    course: "javascript",
    title: "Pizza party",
    level: 1,
    brief: [
      "Four friends order **3 pizzas**, and each pizza is cut into **8 slices**. Write a program that prints the party plan, and let JavaScript do the maths.",
      "There is **no input**. Print exactly these four lines. Work out `24` with `*` and `6` with `/` in your code: do not type the answers in yourself.",
      { code: "Input:   nothing\nOutput:\nPizza party!\nPizzas: 3\nSlices: 24\nSlices each: 6", lang: "javascript" },
      { tip: "`\"Slices: \" + 3 * 8` shows `Slices: 24`, because `*` is worked out before `+`. But `\"Slices: \" + 3 + 8` joins, one value at a time, and shows `Slices: 38`." },
    ],
    file: "pizza.js",
    starter:
      '// 3 pizzas, 8 slices each, shared by 4 friends.\n// Let JavaScript work out the numbers.\n\nconsole.log("Pizza party!");\nconsole.log("Pizzas: 3");\n// print the number of slices, then the slices each friend gets\n',
    tests: [
      { name: "the party plan", stdout: "Pizza party!\nPizzas: 3\nSlices: 24\nSlices each: 6" },
      { name: "JavaScript multiplies the slices", contains: "3\\s*\\*\\s*8|8\\s*\\*\\s*3", hint: "Let JavaScript multiply: 3 * 8, without quotes round it." },
      { name: "JavaScript shares them out", contains: "[0-9)]\\s*/\\s*4", hint: "Divide the slices between the 4 friends: 3 * 8 / 4." },
    ],
    hints: [
      'Outside the quotes, JavaScript works the sum out: console.log("Slices: " + 3 * 8);',
      "Or use a comma, which puts a space in for you: console.log(\"Slices each:\", 3 * 8 / 4);",
    ],
    solution:
      'console.log("Pizza party!");\nconsole.log("Pizzas: 3");\nconsole.log("Slices: " + 3 * 8);\nconsole.log("Slices each: " + 3 * 8 / 4);\n',
  },
  {
    id: "js-score",
    course: "javascript",
    title: "Game score",
    level: 1,
    brief: [
      "Keep the score of a short game in **variables**. The player starts with `0` points and `3` lives.",
      "Level 1 earns **120** points. Level 2 earns **200** points but costs **one life**. Finishing the game **doubles** the score. Print the score and lives at the start and after each level, then the final score, then the **type** of the score.",
      { code: "Input:   nothing\nOutput:\nScore: 0, lives: 3\nScore: 120, lives: 3\nScore: 320, lives: 2\nFinal score: 640\nnumber", lang: "javascript" },
      { tip: "Change a variable without `let`: `score = score + 120;`. The right side is worked out first, with the old score." },
    ],
    file: "score.js",
    starter:
      'let score = 0;\nlet lives = 3;\nconsole.log("Score: " + score + ", lives: " + lives);\n\n// level 1: add 120 points\n\n// level 2: add 200 points and lose a life\n\n// the end: double the score, print the final score and its type\n',
    tests: [
      { name: "the whole game", stdout: "Score: 0, lives: 3\nScore: 120, lives: 3\nScore: 320, lives: 2\nFinal score: 640\nnumber" },
      { name: "the score is a let variable", contains: "let\\s+score\\s*=\\s*0", hint: "Start with let score = 0; so the score can change later." },
      { name: "the score is changed, not typed in", contains: "score\\s*=\\s*score\\s*\\+", hint: "Add the points to the score: score = score + 120;" },
      { name: "typeof gives the type", contains: "typeof\\s*\\(?\\s*score", hint: "Print the type with console.log(typeof score);" },
    ],
    hints: [
      'After each change, print the same line again: console.log("Score: " + score + ", lives: " + lives);',
      "Losing a life is lives = lives - 1; and doubling is score = score * 2;",
    ],
    solution:
      'let score = 0;\nlet lives = 3;\nconsole.log("Score: " + score + ", lives: " + lives);\nscore = score + 120;\nconsole.log("Score: " + score + ", lives: " + lives);\nscore = score + 200;\nlives = lives - 1;\nconsole.log("Score: " + score + ", lives: " + lives);\nscore = score * 2;\nconsole.log("Final score: " + score);\nconsole.log(typeof score);\n',
  },
  {
    id: "js-email",
    course: "javascript",
    title: "Check an email address",
    level: 2,
    brief: [
      "Read **one line**: an email address someone typed into a form. Tidy it first: take away the spaces at the ends with `trim` and make it all lower case.",
      "The address is **valid** when it has an `@` that is not the first character, and the part **after** the `@` has a `.` in it. Then print `Email: <tidy address>` and `User: <the part before the @>`. Otherwise print `Not a valid email`.",
      { code: "Input:   Mika.Laine@Example.com\nOutput:\nEmail: mika.laine@example.com\nUser: mika.laine\n\nInput:   mika@example\nOutput:  Not a valid email", lang: "javascript" },
      { tip: "`indexOf(\"@\")` gives `-1` when there is no @, and `0` when the @ is the very first character. Both mean the address is not valid." },
    ],
    file: "email.js",
    starter:
      READ + "const email = lines[0];\n// tidy it: no spaces at the ends, all lower case\n// find the position of the @ with indexOf\n\nconsole.log(`Email: ${email}`);\n",
    tests: [
      { name: "capitals", stdin: "Mika.Laine@Example.com\n", stdout: "Email: mika.laine@example.com\nUser: mika.laine" },
      { name: "spaces at the ends", stdin: "   ana@mail.org  \n", stdout: "Email: ana@mail.org\nUser: ana" },
      { name: "no dot after the @", stdin: "mika.laine@example\n", stdout: "Not a valid email" },
      { name: "starts with @", stdin: "@example.com\n", stdout: "Not a valid email" },
      { name: "no @ at all", stdin: "mika.example.com\n", stdout: "Not a valid email" },
    ],
    hints: [
      "Methods can be chained: const email = lines[0].trim().toLowerCase();",
      "const at = email.indexOf(\"@\"); then email.slice(0, at) is the part before the @ and email.slice(at + 1) is the part after it.",
      "Join both tests with &&: if (at > 0 && after.includes(\".\")) { ... } else { ... }",
    ],
    solution:
      READ +
      'const email = lines[0].trim().toLowerCase();\nconst at = email.indexOf("@");\nconst after = email.slice(at + 1);\nif (at > 0 && after.includes(".")) {\n  console.log(`Email: ${email}`);\n  console.log(`User: ${email.slice(0, at)}`);\n} else {\n  console.log("Not a valid email");\n}\n',
  },
  {
    id: "js-steps",
    course: "javascript",
    title: "Step goal",
    level: 3,
    brief: [
      "Your phone counts your steps. Each line of input is the number of steps on one day, and there can be any number of days. The goal is **10000** steps a day; exactly 10000 counts as reaching it.",
      "Print three lines: how many days there are, the step counts of the days that reached the goal (in order, with `, ` between them, or `none`), and the total of all the steps.",
      { code: "Input:\n8200\n12000\n10000\n2000\n15250\nOutput:\nDays: 5\nGoal days: 12000, 10000, 15250\nTotal steps: 47450", lang: "javascript" },
      { tip: "The input usually ends with a line break, so the last item of `lines` is an empty string. Leave out empty lines with `filter` before you count the days." },
    ],
    file: "steps.js",
    starter:
      READ + "const goal = 10000;\n// 1. leave out empty lines and turn the rest into numbers\n// 2. keep the days that reached the goal\n// 3. add up all the steps\n\nconsole.log(`Days: ${lines.length}`);\n",
    tests: [
      { name: "five days", stdin: "8200\n12000\n10000\n2000\n15250\n", stdout: "Days: 5\nGoal days: 12000, 10000, 15250\nTotal steps: 47450" },
      { name: "goal never reached", stdin: "4000\n9999\n", stdout: "Days: 2\nGoal days: none\nTotal steps: 13999" },
      { name: "one day of exactly 10000", stdin: "10000\n", stdout: "Days: 1\nGoal days: 10000\nTotal steps: 10000" },
      { name: "no line break at the end", stdin: "11000\n500", stdout: "Days: 2\nGoal days: 11000\nTotal steps: 11500" },
    ],
    hints: [
      'const steps = lines.filter((line) => line !== "").map(Number); gives an array of numbers.',
      "steps.filter((s) => s >= goal) keeps the goal days. If its length is 0, print none; otherwise join it with \", \".",
      "Add up with forEach: let total = 0; steps.forEach((s) => { total = total + s; });",
    ],
    solution:
      READ +
      'const goal = 10000;\nconst steps = lines.filter((line) => line.trim() !== "").map(Number);\nconst goalDays = steps.filter((s) => s >= goal);\nlet total = 0;\nsteps.forEach((s) => {\n  total = total + s;\n});\nconsole.log(`Days: ${steps.length}`);\nif (goalDays.length === 0) {\n  console.log("Goal days: none");\n} else {\n  console.log(`Goal days: ${goalDays.join(", ")}`);\n}\nconsole.log(`Total steps: ${total}`);\n',
  },
  {
    id: "js-quiz-marker",
    course: "javascript",
    title: "Quiz marker",
    level: 3,
    brief: [
      "A project that combines **Strings and input**, **Making decisions**, **Loops**, **Functions, arrays and objects**, **String methods** and **Array methods**.",
      "Mark a class quiz. The first line is the **answer key**: one letter per question, with spaces between them. Every next line is one student: a name, a `:` and that student's answers in the same form.",
      "Print one line per student, in the order they are given: `name: score/total pass` or `name: score/total fail`. Then print `Top: name (score/total)`.",
      "Answers match **ignoring case**, so `b` is the same as `B`.",
      "Extra spaces anywhere do not matter, and blank lines are skipped.",
      "A missing answer counts as wrong, and answers beyond the last question are ignored.",
      "A student **passes** with at least half the questions right.",
      "On a tie for the top score, the student listed first wins.",
      "With no students at all, print only `No students`.",
      { code: "Input:\nA C B D\nMika: a c b d\nJuan: A B B D\nSara: d c a a\nOutput:\nMika: 4/4 pass\nJuan: 3/4 pass\nSara: 1/4 fail\nTop: Mika (4/4)", lang: "javascript" },
      { tip: "Write a function `mark(answers)` that takes a student's array of answers and returns the score. `split(\" \")` leaves empty strings where there were extra spaces: drop them with `filter`." },
    ],
    file: "quiz_marker.js",
    starter:
      READ +
      'const key = lines[0].split(" ");\n\n// 1. a function mark(answers) that counts the answers matching the key\n\nfunction mark(answers) {\n  let score = 0;\n  // compare answers[i] with key[i] for every question\n  return score;\n}\n\n// 2. for every student line: skip blank lines, cut the name from the answers at the ":"\n// 3. print the name, the score, and pass or fail\n// 4. remember the top student, then print Top: ... or No students\n',
    tests: [
      { name: "three students", stdin: "A C B D\nMika: a c b d\nJuan: A B B D\nSara: d c a a\n", stdout: "Mika: 4/4 pass\nJuan: 3/4 pass\nSara: 1/4 fail\nTop: Mika (4/4)" },
      { name: "a tie for the top", stdin: "B B A\nAna: B A A\nBen: b b c\nCy: c c c\n", stdout: "Ana: 2/3 pass\nBen: 2/3 pass\nCy: 0/3 fail\nTop: Ana (2/3)" },
      { name: "odd spacing and missing answers", stdin: "  C   A D B  \nLee:   c  a\n  Mo :D D D B\n\nKit: a\n", stdout: "Lee: 2/4 pass\nMo: 2/4 pass\nKit: 0/4 fail\nTop: Lee (2/4)" },
      { name: "no students", stdin: "A B C\n", stdout: "No students" },
      { name: "extra answers are ignored", stdin: "A\nZoe: B A A\n", stdout: "Zoe: 0/1 fail\nTop: Zoe (0/1)" },
      { name: "no line break at the end", stdin: "D A\nMary Ann: d a\nJo: D B", stdout: "Mary Ann: 2/2 pass\nJo: 1/2 pass\nTop: Mary Ann (2/2)" },
    ],
    hints: [
      "Tidy every list of answers the same way: text.toUpperCase().split(\" \").filter((a) => a !== \"\") gives an array like [\"A\", \"C\", \"B\", \"D\"].",
      "In mark, loop over the key, not the answers: for (let i = 0; i < key.length; i++) { if (answers[i] === key[i]) score++; } A missing answer is undefined, so it never matches.",
      "For each line, const colon = line.indexOf(\":\"); then line.slice(0, colon).trim() is the name and line.slice(colon + 1) the answers. Keep topName and topScore, and only replace them when score > topScore.",
    ],
    solution:
      READ +
      'function tidy(text) {\n  return text.toUpperCase().split(" ").filter((a) => a !== "");\n}\n\nconst key = tidy(lines[0]);\n\nfunction mark(answers) {\n  let score = 0;\n  for (let i = 0; i < key.length; i++) {\n    if (answers[i] === key[i]) score++;\n  }\n  return score;\n}\n\nlet topName = "";\nlet topScore = -1;\nfor (let i = 1; i < lines.length; i++) {\n  const line = lines[i].trim();\n  if (line !== "") {\n    const colon = line.indexOf(":");\n    const name = line.slice(0, colon).trim();\n    const score = mark(tidy(line.slice(colon + 1)));\n    let result = "fail";\n    if (score * 2 >= key.length) result = "pass";\n    console.log(`${name}: ${score}/${key.length} ${result}`);\n    if (score > topScore) {\n      topName = name;\n      topScore = score;\n    }\n  }\n}\nif (topScore === -1) {\n  console.log("No students");\n} else {\n  console.log(`Top: ${topName} (${topScore}/${key.length})`);\n}\n',
  },
  {
    id: "js-leaderboard",
    course: "javascript",
    title: "Game leaderboard",
    level: 3,
    brief: [
      "A project that combines **Strings and input**, **Making decisions**, **Loops**, **Functions, arrays and objects**, **String methods** and **Array methods**.",
      "Build the **leaderboard** for a game night. Each line of input is the result of one round: a player's name, a space and the points they scored. A player can play many rounds; add up their points.",
      "Print one line per player, `place. name total`, with the **biggest total first**. Then print `Rounds: n`, the number of rounds played.",
      "Names match **ignoring case**: `ana` and `Ana` are the same player. Show each name the way it was **first written**.",
      "Points can be negative (a penalty).",
      "Extra spaces do not matter, and blank lines are skipped.",
      "Players with the same total **share a place** and keep the order in which they first appeared. The next place skips: `1`, `1`, `3`.",
      "With no rounds at all, print only `No scores yet`.",
      { code: "Input:\nAna 120\nBen 90\nana 30\nCy 200\nBen 60\nOutput:\n1. Cy 200\n2. Ana 150\n2. Ben 150\nRounds: 5", lang: "javascript" },
      { tip: "Keep an array of player objects like `{ name: \"Ana\", total: 150 }`. `find` tells you whether a player is already on the board. `sort((a, b) => b.total - a.total)` puts the biggest total first and keeps players with equal totals in their order." },
    ],
    file: "leaderboard.js",
    starter:
      READ +
      'const players = [];  // objects like { name: "Ana", total: 150 }\nlet rounds = 0;\n\n// 1. for every line that is not blank: split it into the name and the points\n// 2. find the player (ignoring case) or add a new one, then add the points\n// 3. sort the players, biggest total first\n// 4. print each place, then the rounds, or No scores yet\n\nfor (let i = 0; i < players.length; i++) {\n  console.log(`${i + 1}. ${players[i].name} ${players[i].total}`);\n}\nconsole.log(`Rounds: ${rounds}`);\n',
    tests: [
      { name: "five rounds, a shared place", stdin: "Ana 120\nBen 90\nana 30\nCy 200\nBen 60\n", stdout: "1. Cy 200\n2. Ana 150\n2. Ben 150\nRounds: 5" },
      { name: "names in any case", stdin: "mo 10\nMO 15\nLi 30\nmO 10\n", stdout: "1. mo 35\n2. Li 30\nRounds: 4" },
      { name: "three share first place", stdin: "Ana 5\nBen 5\nCy 1\nDev 5\n", stdout: "1. Ana 5\n1. Ben 5\n1. Dev 5\n4. Cy 1\nRounds: 4" },
      { name: "spaces, blank lines and penalties", stdin: "  Zed   40 \n\nYan -10\n zed -50\n", stdout: "1. Zed -10\n1. Yan -10\nRounds: 3" },
      { name: "no rounds", stdin: "\n", stdout: "No scores yet" },
      { name: "one round, no line break at the end", stdin: "Kai 7", stdout: "1. Kai 7\nRounds: 1" },
    ],
    hints: [
      "Split each line into words and drop the empty ones: const parts = line.split(\" \").filter((p) => p !== \"\"); Skip the line when parts.length is 0.",
      "let player = players.find((p) => p.name.toLowerCase() === name.toLowerCase()); gives undefined for a new player: then push { name: name, total: 0 } and use that. Add with player.total += Number(parts[1]);",
      "After sorting, keep a place variable. For player i, if i is 0 or their total differs from players[i - 1].total, set place = i + 1; otherwise keep the old place.",
    ],
    solution:
      READ +
      'const players = [];\nlet rounds = 0;\n\nfunction findPlayer(name) {\n  return players.find((p) => p.name.toLowerCase() === name.toLowerCase());\n}\n\nfor (const line of lines) {\n  const parts = line.split(" ").filter((p) => p !== "");\n  if (parts.length > 0) {\n    const name = parts[0];\n    let player = findPlayer(name);\n    if (player === undefined) {\n      player = { name: name, total: 0 };\n      players.push(player);\n    }\n    player.total += Number(parts[1]);\n    rounds++;\n  }\n}\n\nif (rounds === 0) {\n  console.log("No scores yet");\n} else {\n  players.sort((a, b) => b.total - a.total);\n  let place = 1;\n  for (let i = 0; i < players.length; i++) {\n    if (i === 0 || players[i].total !== players[i - 1].total) {\n      place = i + 1;\n    }\n    console.log(`${place}. ${players[i].name} ${players[i].total}`);\n  }\n  console.log(`Rounds: ${rounds}`);\n}\n',
  },
  {
    id: "js-canteen",
    course: "javascript",
    title: "Canteen stock",
    level: 2,
    brief: [
      "The school canteen keeps its stock in an object. Each item has its own small object with a `price`, how many are `left` and how many were `sold`. The starter has it ready.",
      "Each line of input is a sale: an item and how many, such as `turon 3`. Skip blank lines. If the canteen does not sell the item, print `No <item>`. If there are not enough left, print `Only <left> <item> left` and sell nothing. Otherwise move that many from `left` to `sold`.",
      "At the end, go through **all** the items in the object and print one line for each: `item: left (sold n)`. Then print `Earned: ` and the money from everything sold.",
      { code: "Input:\nturon 3\nhalo-halo 1\njuice 20\npandesal 10\nOutput:\nNo halo-halo\nOnly 8 juice left\npandesal: 20 (sold 10)\nturon: 9 (sold 3)\njuice: 8 (sold 0)\nEarned: 95", lang: "javascript" },
      { tip: "The name of the item is in a variable, so use square brackets: `stock[item].left`. An item that is not there gives `undefined`." },
    ],
    file: "canteen.js",
    starter: 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\n\nconst stock = {\n  pandesal: { price: 5, left: 30, sold: 0 },\n  turon: { price: 15, left: 12, sold: 0 },\n  juice: { price: 20, left: 8, sold: 0 },\n};\n\nfor (const line of lines) {\n  const words = line.trim().split(" ");\n  // skip a blank line, check the item and the stock, then sell\n}\n\n// one line per item, then the money earned\n',
    tests: [
      { name: "the example", stdin: "turon 3\nhalo-halo 1\njuice 20\npandesal 10\n", stdout: "No halo-halo\nOnly 8 juice left\npandesal: 20 (sold 10)\nturon: 9 (sold 3)\njuice: 8 (sold 0)\nEarned: 95" },
      { name: "sold out to the last one", stdin: "juice 5\njuice 3\njuice 1\n", stdout: "Only 0 juice left\npandesal: 30 (sold 0)\nturon: 12 (sold 0)\njuice: 0 (sold 8)\nEarned: 160" },
      { name: "nothing sold", stdin: "\n", stdout: "pandesal: 30 (sold 0)\nturon: 12 (sold 0)\njuice: 8 (sold 0)\nEarned: 0" },
      { name: "blank lines and one refused sale", stdin: "pandesal 31\n\npandesal 30\n  turon 1\n", stdout: "Only 30 pandesal left\npandesal: 0 (sold 30)\nturon: 11 (sold 1)\njuice: 8 (sold 0)\nEarned: 165" },
    ],
    hints: [
      'words[0] is the item and Number(words[1]) is how many. A blank line gives words[0] === "".',
      "const thing = stock[item]; leads to the small object. Test thing === undefined first, then count > thing.left, and only then sell: thing.left -= count; thing.sold += count;",
      "For the report: for (const [item, thing] of Object.entries(stock)) { ... } prints `${item}: ${thing.left} (sold ${thing.sold})` and adds thing.sold * thing.price to a total that starts at 0 before the loop.",
    ],
    solution: 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\n\nconst stock = {\n  pandesal: { price: 5, left: 30, sold: 0 },\n  turon: { price: 15, left: 12, sold: 0 },\n  juice: { price: 20, left: 8, sold: 0 },\n};\n\nfor (const line of lines) {\n  const words = line.trim().split(" ");\n  const item = words[0];\n  if (item !== "") {\n    const count = Number(words[1]);\n    const thing = stock[item];\n    if (thing === undefined) {\n      console.log(`No ${item}`);\n    } else if (count > thing.left) {\n      console.log(`Only ${thing.left} ${item} left`);\n    } else {\n      thing.left = thing.left - count;\n      thing.sold = thing.sold + count;\n    }\n  }\n}\n\nlet earned = 0;\nfor (const [item, thing] of Object.entries(stock)) {\n  console.log(`${item}: ${thing.left} (sold ${thing.sold})`);\n  earned = earned + thing.sold * thing.price;\n}\nconsole.log(`Earned: ${earned}`);\n',
  },
  {
    id: "js-split-bill",
    course: "javascript",
    title: "Split the bill",
    level: 2,
    brief: [
      "Friends share a bill at a carinderia. The first line of input is the **bill** in pesos, such as `100` or `85.50`. The second line is the number of **people**.",
      "Work in whole **centavos**. Everyone pays the same whole number of centavos, rounded **down**, so a few centavos may be left over. Print `Each: ` and what one person pays, then `Left over: ` and the rest, both in pesos with exactly 2 decimals.",
      "If a line is not a number, or if the bill or the number of people is not more than 0, print only `Check the numbers`.",
      { code: "Input:\n100\n3\nOutput:\nEach: 33.33\nLeft over: 0.01", lang: "javascript" },
      { tip: "`bill * 100` can come out a tiny bit off, such as 1998.9999999999998. `Math.round` puts that right before you share it out." },
    ],
    file: "split_bill.js",
    starter: 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\nconst bill = Number(lines[0]);\nconst people = Number(lines[1]);\n\n// 1. check both numbers\n// 2. turn the bill into whole centavos and share them out\n// 3. print the two amounts with toFixed(2)\n',
    tests: [
      { name: "100 for 3", stdin: "100\n3\n", stdout: "Each: 33.33\nLeft over: 0.01" },
      { name: "nothing left over", stdin: "85.50\n2\n", stdout: "Each: 42.75\nLeft over: 0.00" },
      { name: "19.99 for 2", stdin: "19.99\n2\n", stdout: "Each: 9.99\nLeft over: 0.01" },
      { name: "a big group", stdin: "1000\n7\n", stdout: "Each: 142.85\nLeft over: 0.05" },
      { name: "text instead of a number", stdin: "ten\n3\n", stdout: "Check the numbers" },
      { name: "no people", stdin: "50\n0\n", stdout: "Check the numbers" },
      { name: "an empty bill", stdin: "\n4\n", stdout: "Check the numbers" },
    ],
    hints: [
      "Test with Number.isNaN(bill) || Number.isNaN(people) || bill <= 0 || people <= 0. An empty line becomes 0, so it is caught too.",
      "const cents = Math.round(bill * 100); const each = Math.floor(cents / people); const left = cents - each * people;",
      "Divide by 100 only when you print: `Each: ${(each / 100).toFixed(2)}`. Do the same with left.",
    ],
    solution: 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\nconst bill = Number(lines[0]);\nconst people = Number(lines[1]);\n\nif (Number.isNaN(bill) || Number.isNaN(people) || bill <= 0 || people <= 0) {\n  console.log("Check the numbers");\n} else {\n  const cents = Math.round(bill * 100);\n  const each = Math.floor(cents / people);\n  const left = cents - each * people;\n  console.log(`Each: ${(each / 100).toFixed(2)}`);\n  console.log(`Left over: ${(left / 100).toFixed(2)}`);\n}\n',
  },
  {
    id: "js-trip-fund",
    course: "javascript",
    title: "Trip fund",
    level: 3,
    brief: [
      "A project that combines **Strings and input**, **Making decisions**, **Loops**, **String methods**, **Array methods**, **Objects: keys, nesting and sharing** and **Numbers: rounding, reading and NaN**.",
      "Friends went to the beach together. Some paid for the van, some for the food. Work out who still **owes** money and who gets some **back**, so that everyone has paid the same in the end.",
      "Each line of input is one payment: a name, a space and an amount in pesos. A person can be on many lines, and an amount of `0` is fine: that person came along but paid nothing yet.",
      "Skip blank lines. If a line does not have exactly two words, or the amount is not a number, or it is less than 0, print `Bad line: ` and the line without the spaces at its ends, and go on.",
      "If there was no good line, print `Nobody paid`. Otherwise print, in this order:",
      "One line per person, in the order they first appear: `name: amount (n payments)`. When n is 1, write `1 payment`.",
      "`Total: ` and all the money, then `Each: ` and the share of one person, rounded to the nearest centavo.",
      "One line per person again: `name gets back amount`, `name owes amount` or `name is even`.",
      "Every amount has exactly 2 decimals.",
      { code: "Input:\nAna 1200\nBen 300.50\nCy 0\nBen 99.50\nDina free\nOutput:\nBad line: Dina free\nAna: 1200.00 (1 payment)\nBen: 400.00 (2 payments)\nCy: 0.00 (1 payment)\nTotal: 1600.00\nEach: 533.33\nAna gets back 666.67\nBen owes 133.33\nCy owes 533.33", lang: "javascript" },
      { tip: "Keep the people in one object, with a small object for each: `people[name] = { cents: 0, times: 0 }`. Count in whole centavos and divide by 100 only when you print." },
    ],
    file: "trip_fund.js",
    starter: 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\n\nconst people = {};  // { Ana: { cents: 120000, times: 1 } }\n\nfunction pesos(cents) {\n  // turn whole centavos into text such as 533.33\n  return cents;\n}\n\n// 1. for every line: skip a blank one, check it, then add it to the person\n// 2. nobody: print Nobody paid\n// 3. one line per person, and add up the total\n// 4. the total and the share\n// 5. who gets money back, and who owes some\n',
    tests: [
      { name: "the example", stdin: "Ana 1200\nBen 300.50\nCy 0\nBen 99.50\nDina free\n", stdout: "Bad line: Dina free\nAna: 1200.00 (1 payment)\nBen: 400.00 (2 payments)\nCy: 0.00 (1 payment)\nTotal: 1600.00\nEach: 533.33\nAna gets back 666.67\nBen owes 133.33\nCy owes 533.33" },
      { name: "all even", stdin: "Mo 50\nLi 25\nLi 25\n", stdout: "Mo: 50.00 (1 payment)\nLi: 50.00 (2 payments)\nTotal: 100.00\nEach: 50.00\nMo is even\nLi is even" },
      { name: "nobody", stdin: "\n\n", stdout: "Nobody paid" },
      { name: "only bad lines", stdin: "Ana\nBen -5\n  Cy 5 pesos \n", stdout: "Bad line: Ana\nBad line: Ben -5\nBad line: Cy 5 pesos\nNobody paid" },
      { name: "decimals that do not fit", stdin: "Ana 0.10\nAna 0.20\nBen 19.99\n", stdout: "Ana: 0.30 (2 payments)\nBen: 19.99 (1 payment)\nTotal: 20.29\nEach: 10.15\nAna owes 9.85\nBen gets back 9.84" },
      { name: "extra spaces, one person", stdin: "  Kai    80.5  ", stdout: "Kai: 80.50 (1 payment)\nTotal: 80.50\nEach: 80.50\nKai is even" },
    ],
    hints: [
      '`line.trim().split(" ").filter((w) => w !== "")` gives the words of a line however many spaces there are. A good line has `words.length === 2`, and `Number(words[1])` is not NaN and not below 0.',
      "If `people[name] === undefined`, start with `people[name] = { cents: 0, times: 0 };`. Then add `Math.round(amount * 100)` to its cents and 1 to its times.",
      "The number of people is `Object.keys(people).length` and the share is `Math.round(total / count)`. Go through `Object.entries(people)` twice: once for the payments, once to compare each person's cents with the share.",
    ],
    solution: 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\n\nconst people = {};\n\nfunction pesos(cents) {\n  return (cents / 100).toFixed(2);\n}\n\nfor (const line of lines) {\n  const words = line.trim().split(" ").filter((w) => w !== "");\n  if (words.length > 0) {\n    const amount = Number(words[1]);\n    if (words.length !== 2 || Number.isNaN(amount) || amount < 0) {\n      console.log(`Bad line: ${line.trim()}`);\n    } else {\n      const name = words[0];\n      if (people[name] === undefined) {\n        people[name] = { cents: 0, times: 0 };\n      }\n      people[name].cents += Math.round(amount * 100);\n      people[name].times++;\n    }\n  }\n}\n\nconst count = Object.keys(people).length;\nif (count === 0) {\n  console.log("Nobody paid");\n} else {\n  let total = 0;\n  for (const [name, person] of Object.entries(people)) {\n    let word = "payments";\n    if (person.times === 1) word = "payment";\n    console.log(`${name}: ${pesos(person.cents)} (${person.times} ${word})`);\n    total += person.cents;\n  }\n  const share = Math.round(total / count);\n  console.log(`Total: ${pesos(total)}`);\n  console.log(`Each: ${pesos(share)}`);\n  for (const [name, person] of Object.entries(people)) {\n    if (person.cents > share) {\n      console.log(`${name} gets back ${pesos(person.cents - share)}`);\n    } else if (person.cents < share) {\n      console.log(`${name} owes ${pesos(share - person.cents)}`);\n    } else {\n      console.log(`${name} is even`);\n    }\n  }\n}\n',
  },
];
