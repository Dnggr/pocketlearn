import type { Lab } from "../types";

const READ = 'const lines = require("fs").readFileSync(0, "utf8").split("\\n");\n';

const WAIT = "function wait(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n";

export const javascript2Labs: Lab[] = [
  {
    id: "js2-ages",
    course: "javascript-2",
    title: "Check the ages",
    level: 2,
    brief: [
      "A web form asked people for their age, and some typed strange things. The first line says how many answers follow; each next line is one answer.",
      "Write a function `parseAge(text)` that takes away the spaces at the ends and gives back the age as a number. It **throws an `Error`** in two cases:",
      "1. The answer is not a whole number (empty, letters, or something like `12.5`): the message is `\"<answer>\" is not a whole number`, with the tidied answer in double quotes.",
      "2. The number is below 0 or above 130: the message is `<number> is out of range`.",
      "For each answer print `Line n: age <age>`, or `Line n: <the error's message>` when `parseAge` throws. Count the lines from 1. At the end print `Valid: <how many were ages> of <how many answers>`.",
      { code: 'Input:\n4\n15\nabc\n200\n 42 \nOutput:\nLine 1: age 15\nLine 2: "abc" is not a whole number\nLine 3: 200 is out of range\nLine 4: age 42\nValid: 2 of 4', lang: "javascript" },
      { tip: "`Number(\"\")` is 0, not NaN, so test for an empty answer yourself. `Number.isInteger(n)` is false for NaN and for 12.5, which covers the rest." },
    ],
    file: "ages.js",
    starter:
      READ +
      'const count = Number(lines[0]);\n\nfunction parseAge(text) {\n  const age = Number(text);\n  // 1. throw an Error when the answer is not a whole number\n  // 2. throw an Error when the age is below 0 or above 130\n  return age;\n}\n\n// call parseAge inside try, and print the message in catch\nfor (let i = 1; i <= count; i++) {\n  console.log(`Line ${i}: age ${parseAge(lines[i])}`);\n}\n',
    tests: [
      { name: "four answers", stdin: "4\n15\nabc\n200\n 42 \n", stdout: 'Line 1: age 15\nLine 2: "abc" is not a whole number\nLine 3: 200 is out of range\nLine 4: age 42\nValid: 2 of 4' },
      { name: "an empty answer and a half", stdin: "3\n\n12.5\n0\n", stdout: 'Line 1: "" is not a whole number\nLine 2: "12.5" is not a whole number\nLine 3: age 0\nValid: 1 of 3' },
      { name: "the edges of the range", stdin: "4\n130\n131\n-1\n  7  \n", stdout: "Line 1: age 130\nLine 2: 131 is out of range\nLine 3: -1 is out of range\nLine 4: age 7\nValid: 2 of 4" },
      { name: "nothing valid", stdin: "1\nten\n", stdout: 'Line 1: "ten" is not a whole number\nValid: 0 of 1' },
      { name: "parseAge throws an Error", contains: "throw\\s+new\\s+Error\\s*\\(", hint: "In parseAge, throw new Error(`...`) when the answer is no good." },
      { name: "the errors are caught", contains: "\\btry\\s*\\{.*\\bcatch\\s*\\(", hint: "Put the call to parseAge in a try block, and print error.message in the catch block." },
    ],
    hints: [
      "Start parseAge with const tidy = text.trim(); then if (tidy === \"\" || !Number.isInteger(Number(tidy))) throw new Error(`\"${tidy}\" is not a whole number`);",
      "Keep a counter, let valid = 0;, and add 1 to it in the try block, right after the console.log of the age. When parseAge throws, that line is skipped.",
    ],
    solution:
      READ +
      'const count = Number(lines[0]);\n\nfunction parseAge(text) {\n  const tidy = text.trim();\n  const age = Number(tidy);\n  if (tidy === "" || !Number.isInteger(age)) {\n    throw new Error(`"${tidy}" is not a whole number`);\n  }\n  if (age < 0 || age > 130) {\n    throw new Error(`${age} is out of range`);\n  }\n  return age;\n}\n\nlet valid = 0;\nfor (let i = 1; i <= count; i++) {\n  try {\n    const age = parseAge(lines[i]);\n    console.log(`Line ${i}: age ${age}`);\n    valid++;\n  } catch (error) {\n    console.log(`Line ${i}: ${error.message}`);\n  }\n}\nconsole.log(`Valid: ${valid} of ${count}`);\n',
  },
  {
    id: "js2-bank",
    course: "javascript-2",
    title: "Bank account",
    level: 2,
    brief: [
      "Write a class `Account` for a small bank account. The first line of input is the owner's name. Every next line is a command: `deposit <amount>` or `withdraw <amount>`. Blank lines are skipped.",
      "The constructor keeps the owner and starts the `balance` at 0. `deposit(amount)` adds the amount and `withdraw(amount)` takes it away, but both **throw an `Error`** instead when something is wrong:",
      "1. The amount is not more than 0: `Amount must be positive`.",
      "2. `withdraw` is asked for more than the balance: `Not enough money`.",
      "After each command that worked, print `Deposited <amount>, balance <balance>` or `Withdrew <amount>, balance <balance>`. When a method throws, print `Error: <message>` and go on with the next line. At the end print `<owner> has <balance>`.",
      { code: "Input:\nAna\ndeposit 50\nwithdraw 20\nwithdraw 100\ndeposit -5\nOutput:\nDeposited 50, balance 50\nWithdrew 20, balance 30\nError: Not enough money\nError: Amount must be positive\nAna has 30", lang: "javascript" },
      { tip: "A method that throws before it changes anything leaves the balance as it was. Check first, then change." },
    ],
    file: "bank.js",
    starter:
      READ +
      'class Account {\n  constructor(owner) {\n    this.owner = owner;\n    // start the balance at 0\n  }\n\n  deposit(amount) {\n    // throw an Error when the amount is not more than 0, otherwise add it\n  }\n\n  withdraw(amount) {\n    // throw an Error when the amount is not more than 0, or more than the balance\n  }\n}\n\nconst account = new Account(lines[0].trim());\nfor (let i = 1; i < lines.length; i++) {\n  const parts = lines[i].trim().split(" ");\n  const amount = Number(parts[1]);\n  // catch the errors: print Error: and the message\n  if (parts[0] === "deposit") {\n    account.deposit(amount);\n    console.log(`Deposited ${amount}, balance ${account.balance}`);\n  } else if (parts[0] === "withdraw") {\n    account.withdraw(amount);\n    console.log(`Withdrew ${amount}, balance ${account.balance}`);\n  }\n}\nconsole.log(`${account.owner} has ${account.balance}`);\n',
    tests: [
      { name: "four commands", stdin: "Ana\ndeposit 50\nwithdraw 20\nwithdraw 100\ndeposit -5\n", stdout: "Deposited 50, balance 50\nWithdrew 20, balance 30\nError: Not enough money\nError: Amount must be positive\nAna has 30" },
      { name: "take out everything", stdin: "Ben\ndeposit 100\nwithdraw 100\nwithdraw 1\n", stdout: "Deposited 100, balance 100\nWithdrew 100, balance 0\nError: Not enough money\nBen has 0" },
      { name: "zero and blank lines", stdin: "Mary Ann\n\ndeposit 0\nwithdraw 0\n\ndeposit 7\n", stdout: "Error: Amount must be positive\nError: Amount must be positive\nDeposited 7, balance 7\nMary Ann has 7" },
      { name: "no commands", stdin: "Cy\n", stdout: "Cy has 0" },
      { name: "a class called Account", contains: "class\\s+Account\\b", hint: "Keep the class Account { ... } from the starter and fill in its methods." },
      { name: "the methods throw", contains: "throw\\s+new\\s+Error\\s*\\(", hint: 'Inside a method: throw new Error("Not enough money");' },
      { name: "the errors are caught", contains: "\\btry\\s*\\{.*\\bcatch\\s*\\(", hint: "Wrap the if / else if in the loop in try { ... } catch (error) { ... }." },
    ],
    hints: [
      "In the constructor: this.balance = 0;. In deposit: if (amount <= 0) throw new Error(\"Amount must be positive\"); then this.balance += amount;",
      "withdraw needs two checks before it changes the balance: amount <= 0, then amount > this.balance.",
      "Blank lines give parts[0] === \"\", which is neither deposit nor withdraw, so the if / else if already skips them.",
    ],
    solution:
      READ +
      'class Account {\n  constructor(owner) {\n    this.owner = owner;\n    this.balance = 0;\n  }\n\n  deposit(amount) {\n    if (amount <= 0) throw new Error("Amount must be positive");\n    this.balance += amount;\n  }\n\n  withdraw(amount) {\n    if (amount <= 0) throw new Error("Amount must be positive");\n    if (amount > this.balance) throw new Error("Not enough money");\n    this.balance -= amount;\n  }\n}\n\nconst account = new Account(lines[0].trim());\nfor (let i = 1; i < lines.length; i++) {\n  const parts = lines[i].trim().split(" ");\n  const amount = Number(parts[1]);\n  try {\n    if (parts[0] === "deposit") {\n      account.deposit(amount);\n      console.log(`Deposited ${amount}, balance ${account.balance}`);\n    } else if (parts[0] === "withdraw") {\n      account.withdraw(amount);\n      console.log(`Withdrew ${amount}, balance ${account.balance}`);\n    }\n  } catch (error) {\n    console.log(`Error: ${error.message}`);\n  }\n}\nconsole.log(`${account.owner} has ${account.balance}`);\n',
  },
  {
    id: "js2-receipt",
    course: "javascript-2",
    title: "Shop receipt",
    level: 2,
    brief: [
      "Print the receipt for a trip to the sari-sari store. Each line of input is one thing bought: a name, its price and how many, with spaces between. Extra spaces do not matter and blank lines are skipped.",
      "Print one line per thing, `name xqty = cost`, where the cost is price times quantity, with the **biggest cost first**. Things with the same cost keep the order they were bought in. Then print `Total: <total>`, worked out with `reduce`.",
      "If nothing was bought, print only `Nothing bought`.",
      { code: "Input:\negg 8 12\nrice 50 2\nsoap 35 1\nOutput:\nrice x2 = 100\negg x12 = 96\nsoap x1 = 35\nTotal: 231", lang: "javascript" },
      { tip: "Turn every line into an object like `{ name: \"egg\", price: 8, qty: 12 }` first. Then `sort` and `reduce` can work on the objects." },
    ],
    file: "receipt.js",
    starter:
      READ +
      "const items = []; // objects like { name: \"egg\", price: 8, qty: 12 }\n\n// 1. for every line that is not blank, push an object into items\n// 2. sort the items, the biggest price * qty first\n// 3. print each one, then the total, added up with reduce\n",
    tests: [
      { name: "three things", stdin: "egg 8 12\nrice 50 2\nsoap 35 1\n", stdout: "rice x2 = 100\negg x12 = 96\nsoap x1 = 35\nTotal: 231" },
      { name: "the same cost keeps its order", stdin: "candy 1 20\nbread 10 2\nmilk 45 1\n", stdout: "milk x1 = 45\ncandy x20 = 20\nbread x2 = 20\nTotal: 85" },
      { name: "spaces and blank lines", stdin: "  noodles   15  3\n\nwater 20 1  \n", stdout: "noodles x3 = 45\nwater x1 = 20\nTotal: 65" },
      { name: "nothing bought", stdin: "\n", stdout: "Nothing bought" },
      { name: "one thing, no line break at the end", stdin: "pencil 12 1", stdout: "pencil x1 = 12\nTotal: 12" },
      { name: "sorted with a callback", contains: "\\.sort\\s*\\(\\s*(?:\\(|function|[\\w$]+\\s*=>|[a-z_$][\\w$]*\\s*\\))", hint: "Sort with a callback: items.sort((a, b) => b.price * b.qty - a.price * a.qty);" },
      { name: "the total uses reduce", contains: "\\.reduce\\s*\\(", hint: "Add up with items.reduce((sum, item) => sum + item.price * item.qty, 0)." },
    ],
    hints: [
      'For each line: const parts = line.split(" ").filter((p) => p !== ""); then, if parts.length > 0, push { name: parts[0], price: Number(parts[1]), qty: Number(parts[2]) }.',
      "A function cost(item) that returns item.price * item.qty keeps the sort and the reduce short: items.sort((a, b) => cost(b) - cost(a));",
      "Check items.length === 0 before you print anything, and print Nothing bought in that case.",
    ],
    solution:
      READ +
      'const items = [];\nfor (const line of lines) {\n  const parts = line.split(" ").filter((p) => p !== "");\n  if (parts.length > 0) {\n    items.push({ name: parts[0], price: Number(parts[1]), qty: Number(parts[2]) });\n  }\n}\n\nfunction cost(item) {\n  return item.price * item.qty;\n}\n\nif (items.length === 0) {\n  console.log("Nothing bought");\n} else {\n  items.sort((a, b) => cost(b) - cost(a));\n  for (const item of items) {\n    console.log(`${item.name} x${item.qty} = ${cost(item)}`);\n  }\n  const total = items.reduce((sum, item) => sum + cost(item), 0);\n  console.log(`Total: ${total}`);\n}\n',
  },
  {
    id: "js2-nested",
    course: "javascript-2",
    title: "Nested lists",
    level: 2,
    brief: [
      "Each line of input is a list of whole numbers that may hold lists inside lists, written the way JavaScript writes arrays, like `[1, [2, 3], [[4]], 5]`. Blank lines are skipped. The starter already turns each line into a real nested array with `JSON.parse`, adds up the numbers and prints the line.",
      "Write the two functions it uses. Both are **recursive**: they call themselves for every array they find inside.",
      "1. `flatten(items)` gives back one flat array with every number, in the order they appear, however deep they are.",
      "2. `depth(items)` gives back how deep the arrays go: an array with no arrays inside is 1, `[1, [2]]` is 2, and `[[[]]]` is 3.",
      "For each line the program prints the numbers with spaces between them (or `empty` when there are none), then `| sum` and their total, then `| depth` and the depth.",
      { code: "Input:\n[1, [2, 3], [[4]], 5]\n[7]\n[[], [[]]]\nOutput:\n1 2 3 4 5 | sum 15 | depth 3\n7 | sum 7 | depth 1\nempty | sum 0 | depth 3", lang: "javascript" },
      { tip: "`Array.isArray(item)` tells an inner array from a number. Write the base case in your head first: an array with no arrays inside makes no more calls." },
    ],
    file: "nested.js",
    starter:
      READ +
      "\n// One flat array with every number in items, in order, however deep they are.\nfunction flatten(items) {\n  const flat = [];\n  for (const item of items) {\n    // when item is an array, flatten it too and push every number that comes back\n    flat.push(item);\n  }\n  return flat;\n}\n\n// How deep the arrays go: [1, 2] is 1, [1, [2]] is 2, [[[]]] is 3.\nfunction depth(items) {\n  // find the deepest array inside (0 if there is none), and add 1 for this one\n  return 1;\n}\n\nfor (const line of lines) {\n  if (line.trim() === \"\") continue;\n  const items = JSON.parse(line); // turns the text [1, [2, 3]] into a real nested array\n  const flat = flatten(items);\n  const sum = flat.reduce((total, n) => total + n, 0);\n  const shown = flat.length === 0 ? \"empty\" : flat.join(\" \");\n  console.log(`${shown} | sum ${sum} | depth ${depth(items)}`);\n}\n",
    tests: [
      { name: "one line", stdin: "[1, [2, 3], [[4]], 5]\n", stdout: "1 2 3 4 5 | sum 15 | depth 3" },
      { name: "two lines and a blank one", stdin: "[7]\n\n[[1, 2], [3, [4, [5, 6]]]]\n", stdout: "7 | sum 7 | depth 1\n1 2 3 4 5 6 | sum 21 | depth 4" },
      { name: "empty arrays", stdin: "[]\n[[], [[]]]\n", stdout: "empty | sum 0 | depth 1\nempty | sum 0 | depth 3" },
      { name: "negative numbers, no line break at the end", stdin: "[-1, [2, [-3]], 10]", stdout: "-1 2 -3 10 | sum 8 | depth 3" },
      { name: "flatten calls itself", contains: "\\bfunction\\s+flatten\\s*\\([^)]*\\)\\s*\\{(?:(?!\\n\\S).)*?\\bflatten\\s*\\(|\\b(?:const|let|var)\\s+flatten\\s*=(?:(?!\\n\\S).)*?\\bflatten\\s*\\(", hint: "Inside flatten, when an item is an array, call flatten(item) and push every number it gives back: flat.push(...flatten(item));" },
      { name: "depth calls itself", contains: "\\bfunction\\s+depth\\s*\\([^)]*\\)\\s*\\{(?:(?!\\n\\S).)*?\\bdepth\\s*\\(|\\b(?:const|let|var)\\s+depth\\s*=(?:(?!\\n\\S).)*?\\bdepth\\s*\\(", hint: "Inside depth, call depth(item) for every item that is an array, and keep the biggest answer." },
    ],
    hints: [
      "In flatten: if (Array.isArray(item)) { flat.push(...flatten(item)); } else { flat.push(item); }. The ... spreads the numbers that come back into flat one by one.",
      "In depth: let deepest = 0; then for every item that is an array, deepest = Math.max(deepest, depth(item)); and at the end return 1 + deepest;",
      "Keep the bodies indented, as in the starter, so the checker can see that each function calls itself.",
    ],
    solution:
      READ +
      "\nfunction flatten(items) {\n  const flat = [];\n  for (const item of items) {\n    if (Array.isArray(item)) {\n      flat.push(...flatten(item));\n    } else {\n      flat.push(item);\n    }\n  }\n  return flat;\n}\n\nfunction depth(items) {\n  let deepest = 0;\n  for (const item of items) {\n    if (Array.isArray(item)) {\n      deepest = Math.max(deepest, depth(item));\n    }\n  }\n  return 1 + deepest;\n}\n\nfor (const line of lines) {\n  if (line.trim() === \"\") continue;\n  const items = JSON.parse(line);\n  const flat = flatten(items);\n  const sum = flat.reduce((total, n) => total + n, 0);\n  const shown = flat.length === 0 ? \"empty\" : flat.join(\" \");\n  console.log(`${shown} | sum ${sum} | depth ${depth(items)}`);\n}\n",
  },
  {
    id: "js2-kitchen",
    course: "javascript-2",
    title: "Kitchen orders",
    level: 3,
    brief: [
      "A carinderia kitchen gets a list of orders. Each line of input is a dish and how many minutes it takes, like `adobo 60`. Blank lines are skipped.",
      "The starter has an `async` function `cook(dish, minutes)`. It prints `<dish> ready` when the dish is done and gives back the dish's name. (In this kitchen a minute lasts 1 millisecond, so you are not kept waiting.)",
      "The kitchen has enough cooks to make **every dish at the same time**. In `main`:",
      "1. Print `Orders: <how many>`.",
      "2. Start cooking all of them at once, and wait for them all with `Promise.all`. The dishes will be ready in order of their time, shortest first.",
      "3. Then print `Served: ` and the dishes in the order they were **ordered**, with `, ` between them, and `Total time: <minutes> minutes`: as they cook at the same time, that is the time of the slowest dish.",
      "With no orders at all, print only `No orders`.",
      { code: "Input:\nadobo 60\nrice 20\nsoup 40\nOutput:\nOrders: 3\nrice ready\nsoup ready\nadobo ready\nServed: adobo, rice, soup\nTotal time: 60 minutes", lang: "javascript" },
      { tip: "`orders.map((o) => cook(o.dish, o.minutes))` starts every dish and gives an array of promises. Do not `await` each one in a loop: then they cook one after another, and the ready lines come out in the wrong order." },
    ],
    file: "kitchen.js",
    starter:
      READ +
      WAIT +
      '\n// Cooks one dish: 1 millisecond for every minute. Do not change this function.\nasync function cook(dish, minutes) {\n  await wait(minutes);\n  console.log(`${dish} ready`);\n  return dish;\n}\n\nasync function main() {\n  const orders = []; // objects like { dish: "adobo", minutes: 60 }\n  // 1. read every line that is not blank into orders\n  // 2. print Orders: and how many\n  // 3. cook them all at the same time, and wait for them with Promise.all\n  // 4. print Served: ... and Total time: ... minutes\n}\n\nmain();\n',
    tests: [
      { name: "three dishes", stdin: "adobo 60\nrice 20\nsoup 40\n", stdout: "Orders: 3\nrice ready\nsoup ready\nadobo ready\nServed: adobo, rice, soup\nTotal time: 60 minutes" },
      { name: "already in order", stdin: "lumpia 10\npancit 40\nlechon 80\n", stdout: "Orders: 3\nlumpia ready\npancit ready\nlechon ready\nServed: lumpia, pancit, lechon\nTotal time: 80 minutes" },
      { name: "spaces and blank lines", stdin: "\n  halo-halo   50 \n\nturon 15\n", stdout: "Orders: 2\nturon ready\nhalo-halo ready\nServed: halo-halo, turon\nTotal time: 50 minutes" },
      { name: "no orders", stdin: "\n", stdout: "No orders" },
      { name: "Promise.all is awaited", contains: "await\\s+Promise\\.all\\s*\\(", hint: "const served = await Promise.all(orders.map((o) => cook(o.dish, o.minutes)));" },
    ],
    hints: [
      'Read the orders like the receipt lab: const parts = line.split(" ").filter((p) => p !== ""); then push { dish: parts[0], minutes: Number(parts[1]) }.',
      "Promise.all gives back the values of cook, the dish names, in the order of the orders: join them with \", \".",
      "The slowest dish: Math.max(...orders.map((o) => o.minutes)), or a reduce that keeps the biggest.",
    ],
    solution:
      READ +
      WAIT +
      '\nasync function cook(dish, minutes) {\n  await wait(minutes);\n  console.log(`${dish} ready`);\n  return dish;\n}\n\nasync function main() {\n  const orders = [];\n  for (const line of lines) {\n    const parts = line.split(" ").filter((p) => p !== "");\n    if (parts.length > 0) {\n      orders.push({ dish: parts[0], minutes: Number(parts[1]) });\n    }\n  }\n  if (orders.length === 0) {\n    console.log("No orders");\n    return;\n  }\n  console.log(`Orders: ${orders.length}`);\n  const served = await Promise.all(orders.map((o) => cook(o.dish, o.minutes)));\n  const longest = orders.reduce((most, o) => Math.max(most, o.minutes), 0);\n  console.log(`Served: ${served.join(", ")}`);\n  console.log(`Total time: ${longest} minutes`);\n}\n\nmain();\n',
  },
  {
    id: "js2-todo",
    course: "javascript-2",
    title: "To-do list page",
    level: 2,
    brief: [
      "The starter is a to-do list page with a text box, an Add button, an empty list and a count. Nothing happens yet when you tap Add. Write the script at the bottom of the body so that a tap on **Add**:",
      "1. Reads what is typed in the box (its `value`), with the spaces at the ends taken away. If that is empty, it does nothing more.",
      "2. Makes a new `<li>` with `document.createElement`, puts the text in it, and `append`s it to the list.",
      "3. Empties the box, by setting its `value` to `\"\"`.",
      "4. Updates the count paragraph's `textContent` to the number of tasks and the words `to do`, for example `3 to do`.",
      { code: 'const item = document.createElement("li");\nitem.textContent = text;\nlist.append(item);', lang: "javascript" },
      { tip: "Tap ▶ to open the page, then try it: type a task, tap Add, and check the list and the count. Then tap Add with the box empty: nothing should be added." },
    ],
    file: "todo.html",
    starter:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>To do</title>\n  <style>\n    body { font-family: sans-serif; padding: 0 16px; }\n    li { padding: 4px 0; }\n  </style>\n</head>\n<body>\n  <h1>To do</h1>\n  <label for="task">New task</label>\n  <input type="text" id="task">\n  <button id="add" type="button">Add</button>\n  <ul id="list"></ul>\n  <p id="left">0 to do</p>\n  <script>\n    const box = document.querySelector("#task");\n    const list = document.querySelector("#list");\n    const left = document.querySelector("#left");\n    let count = 0;\n\n    // when the Add button is tapped:\n    // 1. read the text in the box, trimmed; stop if it is empty\n    // 2. make a new list item with that text and add it to the list\n    // 3. empty the box\n    // 4. add 1 to count and show it in the paragraph\n  </script>\n</body>\n</html>\n',
    tests: [
      { name: "listens for a click", contains: "addEventListener\\s*\\(\\s*[\"'`]click[\"'`]", hint: 'Find the button and listen: document.querySelector("#add").addEventListener("click", () => { ... });' },
      { name: "reads the box", contains: "\\.value\\b(?!\\s*=[^=])", hint: "Read what was typed: const text = box.value.trim();" },
      { name: "makes a list item", contains: "createElement\\s*\\(\\s*[\"'`]li[\"'`]\\s*\\)", hint: 'Make a new item: const item = document.createElement("li");' },
      { name: "adds it to the list", contains: "\\.(?:append|appendChild)\\s*\\(", hint: "Put the item at the end of the list: list.append(item);" },
      { name: "empties the box", contains: "\\.value\\s*=\\s*(?:\"\"|''|``)", hint: 'Empty the box: box.value = "";' },
      { name: "updates the count", contains: "\\.(?:textContent|innerText)\\s*=(?!=)[^;]*\\bto do\\b", hint: "Show the count: left.textContent = `${count} to do`;" },
    ],
    hints: [
      "Everything happens inside the click callback, so all four steps go between its { and }.",
      'To stop early when the box is empty: if (text === "") return; at the top of the callback.',
      "Set item.textContent = text before you append it, then count++ and left.textContent = `${count} to do`;",
    ],
    solution:
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>To do</title>\n  <style>\n    body { font-family: sans-serif; padding: 0 16px; }\n    li { padding: 4px 0; }\n  </style>\n</head>\n<body>\n  <h1>To do</h1>\n  <label for="task">New task</label>\n  <input type="text" id="task">\n  <button id="add" type="button">Add</button>\n  <ul id="list"></ul>\n  <p id="left">0 to do</p>\n  <script>\n    const box = document.querySelector("#task");\n    const list = document.querySelector("#list");\n    const left = document.querySelector("#left");\n    let count = 0;\n\n    document.querySelector("#add").addEventListener("click", () => {\n      const text = box.value.trim();\n      if (text === "") return;\n      const item = document.createElement("li");\n      item.textContent = text;\n      list.append(item);\n      box.value = "";\n      count++;\n      left.textContent = `${count} to do`;\n    });\n  </script>\n</body>\n</html>\n',
  },
  {
    id: "js2-delivery-labels",
    course: "javascript-2",
    title: "Delivery labels",
    level: 2,
    brief: [
      "A milk tea shop prints a label for every order. Each line of input is one order, written as an object. Blank lines are skipped. The starter already turns the lines into an array of real objects, called `orders`.",
      "Every order has a `name` and a `drink`. The rest may be missing:",
      "1. `size` is `medium` when it is missing.",
      "2. `sugar` is a number from 0 up. It is `2` when it is missing **or `null`**. Careful: 0 is a real answer and must stay 0.",
      "3. `address` is an object with a `city`. When there is no address, or no city in it, the label says `pick up` in its place.",
      "For each order print the name, a colon, then the drink, the size, the sugar and the city, separated by a comma and a space, like `Ana: latte, medium, sugar 0, Bohol`.",
      "Then print a last line with the names: `First: Ana | Then: Ben, Cy`. When there is only one order, the end is `Then: nobody`. When there are no orders at all, print only `No orders`.",
      { code: 'Input:\n{"name": "Ana", "drink": "latte", "sugar": 0, "address": {"city": "Bohol"}}\n{"name": "Ben", "drink": "taro", "size": "large", "sugar": null}\nOutput:\nAna: latte, medium, sugar 0, Bohol\nBen: taro, large, sugar 2, pick up\nFirst: Ana | Then: Ben', lang: "javascript" },
      { tip: "Destructure each order with a default for the size. For the sugar and the city, think about which values should count as missing." },
    ],
    file: "labels.js",
    starter:
      READ +
      '\n// Turns each line into a real object. You will see how in the lesson on JSON.\nconst orders = lines.filter((line) => line.trim() !== "").map((line) => JSON.parse(line));\n\nfunction label(order) {\n  // take the parts out of the order, with defaults for the ones that may be missing\n  return `${order.name}: ${order.drink}, ${order.size}, sugar ${order.sugar}, ${order.address.city}`;\n}\n\nfor (const order of orders) {\n  console.log(label(order));\n}\n// then the last line: the first name, and all the others\n',
    tests: [
      { name: "two orders", stdin: '{"name": "Ana", "drink": "latte", "sugar": 0, "address": {"city": "Bohol"}}\n{"name": "Ben", "drink": "taro", "size": "large", "sugar": null}\n', stdout: "Ana: latte, medium, sugar 0, Bohol\nBen: taro, large, sugar 2, pick up\nFirst: Ana | Then: Ben" },
      { name: "an address with no city, a blank line", stdin: '{"drink": "matcha", "name": "Cy", "address": {"street": "Rizal"}}\n\n{"name": "Dee", "drink": "tea", "sugar": 1, "address": null}\n{"name": "Eli", "drink": "tea", "size": "small", "sugar": 5, "address": {"city": "Cebu"}}\n', stdout: "Cy: matcha, medium, sugar 2, pick up\nDee: tea, medium, sugar 1, pick up\nEli: tea, small, sugar 5, Cebu\nFirst: Cy | Then: Dee, Eli" },
      { name: "one order", stdin: '{"name": "Mika", "drink": "latte", "sugar": 0}\n', stdout: "Mika: latte, medium, sugar 0, pick up\nFirst: Mika | Then: nobody" },
      { name: "no orders", stdin: "", stdout: "No orders" },
      { name: "uses ?. for the address", contains: "\\?\\.\\s*[A-Za-z_$\\[]", hint: "Read the city with address?.city, which gives undefined when there is no address." },
      { name: "uses ?? for a default", contains: "\\?\\?", hint: "Use ?? for the sugar: sugar ?? 2 keeps a 0." },
    ],
    hints: [
      "Start the function with const { name, drink, size = \"medium\", sugar, address } = order; so you can use the short names.",
      "`sugar ?? 2` covers both a missing sugar and null, and keeps 0. `address?.city ?? \"pick up\"` covers a missing address and a missing city.",
      "For the last line: `const [first, ...others] = orders;` then `others.map((o) => o.name).join(\", \")`. Check `others.length === 0` for nobody, and `orders.length === 0` before all of it.",
    ],
    solution:
      READ +
      '\nconst orders = lines.filter((line) => line.trim() !== "").map((line) => JSON.parse(line));\n\nfunction label({ name, drink, size = "medium", sugar, address }) {\n  return `${name}: ${drink}, ${size}, sugar ${sugar ?? 2}, ${address?.city ?? "pick up"}`;\n}\n\nif (orders.length === 0) {\n  console.log("No orders");\n} else {\n  for (const order of orders) {\n    console.log(label(order));\n  }\n  const [first, ...others] = orders;\n  const names = others.length === 0 ? "nobody" : others.map((o) => o.name).join(", ");\n  console.log(`First: ${first.name} | Then: ${names}`);\n}\n',
  },
  {
    id: "js2-sales-tally",
    course: "javascript-2",
    title: "Sales tally",
    level: 2,
    brief: [
      "A shop's phone app writes one sale per line, as JSON with a `buyer`, an `item` and a `qty` (a whole number). Some lines were damaged on the way.",
      "Blank lines are skipped, but they still count as lines. When a line is not valid JSON, print `Line n: not JSON`, counting from 1, and carry on. Every line that is valid JSON is a complete sale.",
      "After the last line, print how many of each item were sold, like `egg: 8`, most first. Items with the same count stay in the order they were first sold.",
      "Then print `Buyers: `, the number of different buyers, and their names in the order they first bought, like `Buyers: 2 (Ana, Ben)`.",
      "If there was no good sale, print `No sales` in place of the items and the buyers.",
      { code: 'Input:\n{"buyer": "Ana", "item": "rice", "qty": 2}\n{"buyer": "Ben", "item": "egg", "qty": 6}\n{"buyer": "Ana", "item": \n{"buyer": "Ana", "item": "egg", "qty": 2}\nOutput:\nLine 3: not JSON\negg: 8\nrice: 2\nBuyers: 2 (Ana, Ben)', lang: "javascript" },
      { tip: "Add up the items in a Map and keep the buyers in a Set. One test sells an item called `constructor`, which is why a plain object is risky here." },
    ],
    file: "tally.js",
    starter:
      READ +
      '\n// make something to add up the items in, and something to keep each buyer once\n\nfor (let i = 0; i < lines.length; i++) {\n  if (lines[i].trim() === "") continue;\n  const sale = JSON.parse(lines[i]);\n  // catch the error when the line is not JSON\n  // otherwise add the sale\n  console.log(sale.item, sale.qty);\n}\n\n// print the items, most first, then the buyers\n',
    tests: [
      { name: "four lines, one damaged", stdin: '{"buyer": "Ana", "item": "rice", "qty": 2}\n{"buyer": "Ben", "item": "egg", "qty": 6}\n{"buyer": "Ana", "item": \n{"buyer": "Ana", "item": "egg", "qty": 2}\n', stdout: "Line 3: not JSON\negg: 8\nrice: 2\nBuyers: 2 (Ana, Ben)" },
      { name: "a tie and a blank line", stdin: '{"buyer": "Cy", "item": "soap", "qty": 3}\n\noops\n{"item": "candle", "qty": 1, "buyer": "Mika"}\n{"buyer": "Cy", "item": "candle", "qty": 2}\n', stdout: "Line 3: not JSON\nsoap: 3\ncandle: 3\nBuyers: 2 (Cy, Mika)" },
      { name: "strange item names", stdin: '{"buyer": "Dee", "item": "7", "qty": 1}\n{"buyer": "Dee", "item": "constructor", "qty": 1}\n{"buyer": "Dee", "item": "2", "qty": 1}\n', stdout: "7: 1\nconstructor: 1\n2: 1\nBuyers: 1 (Dee)" },
      { name: "nothing good", stdin: "{'buyer': 'Ana'}\n", stdout: "Line 1: not JSON\nNo sales" },
      { name: "no lines at all", stdin: "", stdout: "No sales" },
      { name: "a Map and a Set", contains: "(?=.*new\\s+Map\\s*\\()(?=.*new\\s+Set\\s*\\()", hint: "Before the loop: const sold = new Map(); and const buyers = new Set();" },
    ],
    hints: [
      "Put JSON.parse in a try. In the catch, print the message with i + 1 and then write continue; so the loop goes on to the next line.",
      "For a good sale: `sold.set(sale.item, (sold.get(sale.item) ?? 0) + sale.qty);` and `buyers.add(sale.buyer);`.",
      "`[...sold].sort((a, b) => b[1] - a[1])` gives the pairs, most first, and keeps ties in order. `[...buyers].join(\", \")` gives the names, and `sold.size === 0` means no sales.",
    ],
    solution:
      READ +
      '\nconst sold = new Map();\nconst buyers = new Set();\n\nfor (let i = 0; i < lines.length; i++) {\n  if (lines[i].trim() === "") continue;\n  let sale;\n  try {\n    sale = JSON.parse(lines[i]);\n  } catch (error) {\n    console.log(`Line ${i + 1}: not JSON`);\n    continue;\n  }\n  sold.set(sale.item, (sold.get(sale.item) ?? 0) + sale.qty);\n  buyers.add(sale.buyer);\n}\n\nif (sold.size === 0) {\n  console.log("No sales");\n} else {\n  for (const [item, qty] of [...sold].sort((a, b) => b[1] - a[1])) {\n    console.log(`${item}: ${qty}`);\n  }\n  console.log(`Buyers: ${buyers.size} (${[...buyers].join(", ")})`);\n}\n',
  },
  {
    id: "js2-match-results",
    course: "javascript-2",
    title: "Match results",
    level: 2,
    brief: [
      "Helpers type in the results of a school tournament, one match per line, like `Red 12 - 9 Blue`. Some add hashtags, and some lines are not results at all. Read them with regular expressions.",
      "For each line:",
      "1. Take out every **hashtag**: a `#` with letters, digits or underscores right after it. Then `trim` the line. If nothing is left, skip the line.",
      "2. The **whole** rest of the line must be: a team, a space, a score, a dash, a score, a space, a team. A team is one word. A score is one or more digits. There may be spaces around the dash, or none. If it does not fit, print `Line N: not a result`, counting **all** lines from 1.",
      "3. For a good line, print who won and by how much, like `Red beat Blue by 3`, or `Red and Blue drew at 5`.",
      "At the end print `Points: ` and all the points of the good lines together, then `Tags: ` and how many hashtags there were in all lines.",
      { code: "Input:\nRed 12 - 9 Blue #final\nGreen 5-5 Gold\nrain stopped play #rain #sad\nBlue 3 - 10 Green\nOutput:\nRed beat Blue by 3\nGreen and Gold drew at 5\nLine 3: not a result\nGreen beat Blue by 7\nPoints: 44\nTags: 3", lang: "javascript" },
      { tip: "`match` with the `g` flag gives `null` when a line has no hashtag, not an empty array. `(line.match(/#\\w+/g) ?? []).length` is safe." },
    ],
    file: "results.js",
    starter: READ + '\nlet points = 0;\nlet tags = 0;\n\nfor (let i = 0; i < lines.length; i++) {\n  // 1. count the hashtags and take them out, then trim\n  const line = lines[i].trim();\n  if (line === "") continue;\n\n  // 2. match the whole line: team, score, dash, score, team\n  // 3. print who won, or that the line is not a result\n  console.log(line);\n}\n\nconsole.log(`Points: ${points}`);\nconsole.log(`Tags: ${tags}`);\n',
    tests: [
      { name: "the example", stdin: "Red 12 - 9 Blue #final\nGreen 5-5 Gold\nrain stopped play #rain #sad\nBlue 3 - 10 Green\n", stdout: "Red beat Blue by 3\nGreen and Gold drew at 5\nLine 3: not a result\nGreen beat Blue by 7\nPoints: 44\nTags: 3" },
      { name: "almost a result", stdin: "The Red 4 - 2 Blue\nRed 4 - 2\nRed 4 - 2 Blue!\nRed four - 2 Blue\n", stdout: "Line 1: not a result\nLine 2: not a result\nLine 3: not a result\nLine 4: not a result\nPoints: 0\nTags: 0" },
      { name: "9 is less than 10", stdin: "Ants 9-10 Bees\nBees 100-20 Cats\n", stdout: "Bees beat Ants by 1\nBees beat Cats by 80\nPoints: 139\nTags: 0" },
      { name: "tags anywhere, and an empty line", stdin: "#day_1 #hot\n\n#wow Reds 7 -7 Blues\nReds 1- 0 Blues #end\n", stdout: "Reds and Blues drew at 7\nReds beat Blues by 1\nPoints: 15\nTags: 4" },
      { name: "no lines at all", stdin: "", stdout: "Points: 0\nTags: 0" },
      { name: "replace with the g flag", contains: "\\.(replace|replaceAll)\\(\\s*/[^\\n]*/[a-z]*g", hint: 'Take out the hashtags with line.replace(/#\\w+/g, "").' },
    ],
    hints: [
      'Hashtags: `tags += (lines[i].match(/#\\w+/g) ?? []).length;` and then `const line = lines[i].replace(/#\\w+/g, "").trim();`.',
      "The pattern in pieces: `^` then `(\\w+)`, a space, `(\\d+)`, then ` *- *` for a dash with or without spaces, `(\\d+)`, a space, `(\\w+)` and `$`.",
      '`const m = line.match(/^(\\w+) (\\d+) *- *(\\d+) (\\w+)$/);` When m is null, print the message with i + 1. Otherwise turn m[2] and m[3] into numbers before you compare them: as text, "9" comes after "10".',
    ],
    solution: READ + '\nlet points = 0;\nlet tags = 0;\n\nfor (let i = 0; i < lines.length; i++) {\n  tags += (lines[i].match(/#\\w+/g) ?? []).length;\n  const line = lines[i].replace(/#\\w+/g, "").trim();\n  if (line === "") continue;\n\n  const m = line.match(/^(\\w+) (\\d+) *- *(\\d+) (\\w+)$/);\n  if (m === null) {\n    console.log(`Line ${i + 1}: not a result`);\n    continue;\n  }\n  const home = Number(m[2]);\n  const away = Number(m[3]);\n  points += home + away;\n  if (home === away) {\n    console.log(`${m[1]} and ${m[4]} drew at ${home}`);\n  } else if (home > away) {\n    console.log(`${m[1]} beat ${m[4]} by ${home - away}`);\n  } else {\n    console.log(`${m[4]} beat ${m[1]} by ${away - home}`);\n  }\n}\n\nconsole.log(`Points: ${points}`);\nconsole.log(`Tags: ${tags}`);\n',
  },
  {
    id: "js2-library-desk",
    course: "javascript-2",
    title: "Library desk",
    level: 2,
    brief: [
      "The school library lends a book for **14 days**. Each line of input has a title, the day it was borrowed and the day it came back, with commas between them: `Noli,2026-02-20,2026-03-10`. Empty lines are skipped.",
      "For each book:",
      "1. If one of the two dates is not a date, like `soon`, print the title and `: bad date`. (An Invalid Date.) Then go on with the next line.",
      "2. The book is due 14 days after it was borrowed. The library is closed on **Sunday**, so if that day is a Sunday, the book is due on the Monday after it.",
      "3. Print the title, the due date as a day and a short month, and then `on time`, or how many days late it was: `Noli: due 6 Mar, 4 days late`. One day is `1 day late`.",
      "The fine is 5 pesos for each day. At the end print `Fines: ` and the total.",
      { code: "Input:\nNoli,2026-02-20,2026-03-10\nAtlas,2026-05-17,2026-06-01\nPoems,2026-06-01,soon\nOutput:\nNoli: due 6 Mar, 4 days late\nAtlas: due 1 Jun, on time\nPoems: bad date\nFines: 20", lang: "javascript" },
      { tip: "Use the UTC methods everywhere: `getUTCDate`, `getUTCDay`, `getUTCMonth`, `setUTCDate`. Then the program gives the same answer in every country." },
    ],
    file: "library.js",
    starter: READ + '\nconst MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];\nconst DAY = 24 * 60 * 60 * 1000;\nlet fines = 0;\n\nfor (const line of lines) {\n  if (line.trim() === "") continue;\n  const [title, out, back] = line.split(",");\n  const due = new Date(out);\n  const returned = new Date(back);\n  // 1. a bad date?\n  // 2. add 14 days, and one more if that is a Sunday\n  // 3. how many days late?\n  console.log(`${title}: due ${due.getUTCDate()} ${MONTHS[due.getUTCMonth()]}, on time`);\n}\n\nconsole.log(`Fines: ${fines}`);\n',
    tests: [
      { name: "the example", stdin: "Noli,2026-02-20,2026-03-10\nAtlas,2026-05-17,2026-06-01\nPoems,2026-06-01,soon\n", stdout: "Noli: due 6 Mar, 4 days late\nAtlas: due 1 Jun, on time\nPoems: bad date\nFines: 20" },
      { name: "one day late, and early", stdin: "Maps,2026-07-01,2026-07-16\nStars,2026-07-01,2026-07-03\n", stdout: "Maps: due 15 Jul, 1 day late\nStars: due 15 Jul, on time\nFines: 5" },
      { name: "into the next year", stdin: "Birds,2026-12-22,2027-01-15\n", stdout: "Birds: due 5 Jan, 10 days late\nFines: 50" },
      { name: "a leap year", stdin: "Fish,2028-02-15,2028-03-01\nFrogs,2027-02-15,2027-03-01\n", stdout: "Fish: due 29 Feb, 1 day late\nFrogs: due 1 Mar, on time\nFines: 5" },
      { name: "a Sunday moves to Monday", stdin: "Trees,2026-08-02,2026-08-18\n\nRocks,unknown,2026-08-18\n", stdout: "Trees: due 17 Aug, 1 day late\nRocks: bad date\nFines: 5" },
      { name: "no books", stdin: "", stdout: "Fines: 0" },
      { name: "UTC methods", contains: "setUTCDate\\s*\\(", hint: "Move the date with due.setUTCDate(due.getUTCDate() + 14)." },
    ],
    hints: [
      "A bad date: `if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime()))`, print the message and `continue`.",
      "`due.setUTCDate(due.getUTCDate() + 14);` and then `if (due.getUTCDay() === 0) due.setUTCDate(due.getUTCDate() + 1);`. Day 0 of the week is Sunday.",
      '`const late = (returned - due) / DAY;` is 0 or less when the book is on time. Otherwise add `late * 5` to fines, and use `late === 1 ? "day" : "days"` in the text.',
    ],
    solution: READ + '\nconst MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];\nconst DAY = 24 * 60 * 60 * 1000;\nlet fines = 0;\n\nfor (const line of lines) {\n  if (line.trim() === "") continue;\n  const [title, out, back] = line.split(",");\n  const due = new Date(out);\n  const returned = new Date(back);\n  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {\n    console.log(`${title}: bad date`);\n    continue;\n  }\n  due.setUTCDate(due.getUTCDate() + 14);\n  if (due.getUTCDay() === 0) due.setUTCDate(due.getUTCDate() + 1);\n\n  const late = (returned - due) / DAY;\n  let result = "on time";\n  if (late > 0) {\n    fines += late * 5;\n    result = `${late} ${late === 1 ? "day" : "days"} late`;\n  }\n  console.log(`${title}: due ${due.getUTCDate()} ${MONTHS[due.getUTCMonth()]}, ${result}`);\n}\n\nconsole.log(`Fines: ${fines}`);\n',
  },
  {
    id: "js2-two-lockers",
    course: "javascript-2",
    title: "Two lockers",
    level: 2,
    brief: [
      "A gym has two lockers, A and B. Each has its own PIN, its own things inside, and its own count of wrong tries. Write the function `makeLocker(pin)` that makes one. It keeps everything in **private variables** and returns an object with four functions. Each of them returns a text.",
      "1. `open(pin)`: with the right PIN the locker opens and the text is `open`. With a wrong PIN it is `wrong PIN, tries left: 2`, then `wrong PIN, tries left: 1`, and the third wrong try gives `blocked`. A blocked locker stays blocked: from then on `open` always gives `blocked`. The right PIN before that sets the tries back to 3. A wrong PIN never shuts a locker that is already open.",
      "2. `put(thing)`: when the locker is open, it goes in, and the text is `added ` and the thing. Otherwise the text is `closed`.",
      "3. `look()`: when the locker is open, the things in the order they went in, with a comma and a space between them, or `empty`. Otherwise `closed`.",
      "4. `shut()`: closes the locker and gives `shut`. The things stay inside.",
      "The rest of the program is finished. The first line of input has the two PINs, and each line after it a locker, a command and sometimes a value.",
      { code: "Input:\n1234 9999\nA put book\nA open 1234\nA put book\nB open 1234\nA look\nOutput:\nA: closed\nA: open\nA: added book\nB: wrong PIN, tries left: 2\nA: book", lang: "javascript" },
      { tip: "You need four variables inside makeLocker, before the `return`: the PIN is already there as the parameter, and `isOpen`, `tries` and `things` are new. If both lockers get mixed up, you made one of them outside the function." },
    ],
    file: "lockers.js",
    starter: READ + '\nfunction makeLocker(pin) {\n  // private variables: is it open, how many tries are left, what is inside\n\n  return {\n    open(guess) {\n      return "open";\n    },\n    put(thing) {\n      return `added ${thing}`;\n    },\n    look() {\n      return "empty";\n    },\n    shut() {\n      return "shut";\n    },\n  };\n}\n\n// The main part: do not change it.\nconst [pinA, pinB] = lines[0].trim().split(" ");\nconst lockers = { A: makeLocker(pinA), B: makeLocker(pinB) };\nfor (const line of lines.slice(1)) {\n  if (line.trim() === "") continue;\n  const [name, command, value] = line.trim().split(" ");\n  console.log(`${name}: ${lockers[name][command](value)}`);\n}\n',
    tests: [
      { name: "the example", stdin: "1234 9999\nA put book\nA open 1234\nA put book\nB open 1234\nA look\n", stdout: "A: closed\nA: open\nA: added book\nB: wrong PIN, tries left: 2\nA: book" },
      { name: "three wrong tries", stdin: "1111 2222\nA open 0\nA open 0\nA open 0\nA open 1111\nA look\nB open 2222\n", stdout: "A: wrong PIN, tries left: 2\nA: wrong PIN, tries left: 1\nA: blocked\nA: blocked\nA: closed\nB: open" },
      { name: "the right PIN gives three new tries", stdin: "5 6\nB open 1\nB open 2\nB open 6\nB shut\nB open 3\nB open 6\n", stdout: "B: wrong PIN, tries left: 2\nB: wrong PIN, tries left: 1\nB: open\nB: shut\nB: wrong PIN, tries left: 2\nB: open" },
      { name: "the lockers do not share their things", stdin: "10 20\nA open 10\nB open 20\nA put shoes\nA put towel\nB look\nA shut\nA look\nA open 10\nA look\nB put cap\nB look\n", stdout: "A: open\nB: open\nA: added shoes\nA: added towel\nB: empty\nA: shut\nA: closed\nA: open\nA: shoes, towel\nB: added cap\nB: cap" },
      { name: "a wrong PIN does not shut an open locker", stdin: "7 8\nA open 7\nA open 9\nA put bag\nA look\n", stdout: "A: open\nA: wrong PIN, tries left: 2\nA: added bag\nA: bag" },
      { name: "two lockers from one function", contains: "function\\s+makeLocker\\s*\\(\\s*\\w+\\s*\\)\\s*\\{[^}]*\\b(let|const)\\b[^}]*\\breturn\\b.*makeLocker\\(pinA\\).*makeLocker\\(pinB\\)", hint: "Keep makeLocker(pin) as a function, and make its private variables inside it, before the return." },
    ],
    hints: [
      'At the top of makeLocker: let isOpen = false; let tries = 3; const things = [];. In put and look, begin with if (!isOpen) return "closed";.',
      'open checks three things in this order: if tries is 0, return "blocked". If the guess is right, set isOpen to true and tries to 3, and return "open". Otherwise take one try away.',
      'After tries--, return tries === 0 ? "blocked" : `wrong PIN, tries left: ${tries}`. look returns things.length === 0 ? "empty" : things.join(", ").',
    ],
    solution: READ + '\nfunction makeLocker(pin) {\n  let isOpen = false;\n  let tries = 3;\n  const things = [];\n\n  return {\n    open(guess) {\n      if (tries === 0) return "blocked";\n      if (guess === pin) {\n        isOpen = true;\n        tries = 3;\n        return "open";\n      }\n      tries--;\n      return tries === 0 ? "blocked" : `wrong PIN, tries left: ${tries}`;\n    },\n    put(thing) {\n      if (!isOpen) return "closed";\n      things.push(thing);\n      return `added ${thing}`;\n    },\n    look() {\n      if (!isOpen) return "closed";\n      return things.length === 0 ? "empty" : things.join(", ");\n    },\n    shut() {\n      isOpen = false;\n      return "shut";\n    },\n  };\n}\n\n// The main part: do not change it.\nconst [pinA, pinB] = lines[0].trim().split(" ");\nconst lockers = { A: makeLocker(pinA), B: makeLocker(pinB) };\nfor (const line of lines.slice(1)) {\n  if (line.trim() === "") continue;\n  const [name, command, value] = line.trim().split(" ");\n  console.log(`${name}: ${lockers[name][command](value)}`);\n}\n',
  },
  {
    id: "js2-coffee-cart",
    course: "javascript-2",
    title: "Coffee cart",
    level: 3,
    brief: [
      "A project that combines **Errors: throw, try and catch**, **Objects and classes**, **Functions as values: callbacks, sort and reduce** and **Promises, async and await**.",
      "Run the till of a coffee cart for one morning. The starter has the menu, with a price and the cups in stock for each drink, and an `async` function `brew(drink, qty)` that takes a moment and then gives back the text `<qty> <drink>`.",
      "Each line of input is one order: a customer's name, a drink and how many cups, like `Ana latte 2`. Extra spaces do not matter and blank lines are skipped. Take the orders **one at a time, in order**: for each one, check it, `await brew(...)`, take the cups out of stock and print `<name>: <what brew gave back> = <price times cups>`.",
      "An order that cannot be served changes nothing, and prints `Error: ` and one of these messages instead:",
      "1. `No such drink: <drink>` when the drink is not on the menu.",
      "2. `Bad amount: <amount>` when the cups are not a whole number of at least 1.",
      "3. `Only <stock> <drink> left` when there are not enough cups in stock.",
      "When all the orders are done, print `Sales:`, then one line per customer who bought something, `<name> <total they spent>`, **biggest total first** (on a tie, the one who bought first comes first), then `Total: <all the money>`. If nobody bought anything, print `No sales` instead of all three parts.",
      { code: "Input:\nAna latte 2\nBen tea 1\nCy mocha 1\nBen coffee 2\nDev latte 1\nOutput:\nAna: 2 latte = 180\nBen: 1 tea = 40\nError: No such drink: mocha\nBen: 2 coffee = 120\nError: Only 0 latte left\nSales:\nAna 180\nBen 160\nTotal: 340", lang: "javascript" },
      { tip: "Write a class, for example `Till`, with a method `order(name, drink, qty)` that throws for a bad order and a method that gives the sales sorted. Then main only reads lines, awaits, and catches." },
    ],
    file: "coffee.js",
    starter:
      READ +
      WAIT +
      '\n// The menu: price of one cup, and cups in stock this morning.\nconst MENU = [\n  { drink: "coffee", price: 60, stock: 5 },\n  { drink: "latte", price: 90, stock: 2 },\n  { drink: "tea", price: 40, stock: 4 },\n];\n\n// Brews the cups: takes a moment, then gives back a text like "2 latte". Do not change it.\nasync function brew(drink, qty) {\n  await wait(5);\n  return `${qty} ${drink}`;\n}\n\n// 1. a class (for example Till) to keep the stock and what each customer spent; it throws for a bad order\n\nasync function main() {\n  // 2. for each order, in order: check it, await brew, print the line, or print Error: ...\n  // 3. print the sales, biggest spender first, and the total\n}\n\nmain();\n',
    tests: [
      { name: "a morning of orders", stdin: "Ana latte 2\nBen tea 1\nCy mocha 1\nBen coffee 2\nDev latte 1\n", stdout: "Ana: 2 latte = 180\nBen: 1 tea = 40\nError: No such drink: mocha\nBen: 2 coffee = 120\nError: Only 0 latte left\nSales:\nAna 180\nBen 160\nTotal: 340" },
      { name: "bad amounts", stdin: "Kai tea 0\nKai tea two\nKai tea 1.5\nKai tea 4\nLia tea 1\n", stdout: "Error: Bad amount: 0\nError: Bad amount: two\nError: Bad amount: 1.5\nKai: 4 tea = 160\nError: Only 0 tea left\nSales:\nKai 160\nTotal: 160" },
      { name: "a tie for the top", stdin: "  Mo   coffee  3 \n\nJo latte 2\nMo coffee 3\nZed tea 3\n", stdout: "Mo: 3 coffee = 180\nJo: 2 latte = 180\nError: Only 2 coffee left\nZed: 3 tea = 120\nSales:\nMo 180\nJo 180\nZed 120\nTotal: 480" },
      { name: "no sales", stdin: "Ana mocha 1\n", stdout: "Error: No such drink: mocha\nNo sales" },
      { name: "no orders at all", stdin: "", stdout: "No sales" },
      { name: "a class", contains: "\\bclass\\s+[A-Za-z_$][\\w$]*", hint: "Keep the stock and the sales in a class, for example class Till { ... }." },
      { name: "errors are thrown and caught", contains: "(?=.*throw\\s+new\\s+Error\\s*\\()(?=.*\\btry\\s*\\{.*\\bcatch\\s*\\()", hint: "Throw new Error(...) for a bad order, and catch it in main to print Error: and the message." },
      { name: "sort and reduce", contains: "(?=.*\\.sort\\s*\\()(?=.*\\.reduce\\s*\\()", hint: "Sort the customers with sort((a, b) => b.total - a.total), and add up the total with reduce." },
      { name: "brew is awaited", contains: "await\\s+brew\\s*\\(", hint: "const cups = await brew(drink, qty); inside main, which is async." },
    ],
    hints: [
      "Split each line into words with split(\" \") and filter out the empty ones. Skip the line when there are no words; otherwise the words are name, drink and amount.",
      "In the class, find the drink with MENU.find((m) => m.drink === drink). Check the drink, then Number.isInteger(qty) && qty >= 1, then the stock, and only then change anything.",
      "Keep the customers in an array of objects like { name: \"Ana\", total: 180 }, in the order they first bought. Sort a copy at the end: [...customers].sort((a, b) => b.total - a.total) keeps ties in that order.",
    ],
    solution:
      READ +
      WAIT +
      '\nconst MENU = [\n  { drink: "coffee", price: 60, stock: 5 },\n  { drink: "latte", price: 90, stock: 2 },\n  { drink: "tea", price: 40, stock: 4 },\n];\n\nasync function brew(drink, qty) {\n  await wait(5);\n  return `${qty} ${drink}`;\n}\n\nclass Till {\n  constructor(menu) {\n    this.menu = menu;\n    this.customers = []; // { name, total }, in the order they first bought\n  }\n\n  check(drink, amount) {\n    const item = this.menu.find((m) => m.drink === drink);\n    if (item === undefined) throw new Error(`No such drink: ${drink}`);\n    const qty = Number(amount);\n    if (!Number.isInteger(qty) || qty < 1) throw new Error(`Bad amount: ${amount}`);\n    if (qty > item.stock) throw new Error(`Only ${item.stock} ${drink} left`);\n    return { item, qty };\n  }\n\n  sell(name, item, qty) {\n    item.stock -= qty;\n    const cost = item.price * qty;\n    let customer = this.customers.find((c) => c.name === name);\n    if (customer === undefined) {\n      customer = { name: name, total: 0 };\n      this.customers.push(customer);\n    }\n    customer.total += cost;\n    return cost;\n  }\n\n  sales() {\n    return [...this.customers].sort((a, b) => b.total - a.total);\n  }\n}\n\nasync function main() {\n  const till = new Till(MENU);\n  for (const line of lines) {\n    const words = line.split(" ").filter((w) => w !== "");\n    if (words.length === 0) continue;\n    const [name, drink, amount] = words;\n    try {\n      const { item, qty } = till.check(drink, amount);\n      const cups = await brew(drink, qty);\n      const cost = till.sell(name, item, qty);\n      console.log(`${name}: ${cups} = ${cost}`);\n    } catch (error) {\n      console.log(`Error: ${error.message}`);\n    }\n  }\n  const sales = till.sales();\n  if (sales.length === 0) {\n    console.log("No sales");\n    return;\n  }\n  console.log("Sales:");\n  for (const c of sales) {\n    console.log(`${c.name} ${c.total}`);\n  }\n  const total = sales.reduce((sum, c) => sum + c.total, 0);\n  console.log(`Total: ${total}`);\n}\n\nmain();\n',
  },
];
