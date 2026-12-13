import type { Course } from "../types";

export const shell: Course = {
  slug: "shell",
  lang: "shell",
  title: "Shell (bash)",
  badge: "SH",
  summary: "Talk to the computer in its own command language: echo, variables, input and arguments, tests, loops, pipes and the classic tools grep, wc and sort.",
  lessons: [
    {
      slug: "first-script",
      title: "What a shell is",
      body: [
        "A **shell** is a program that reads commands and runs them. You type a command, the shell runs it and shows what it printed. The most common shell is **bash**, and it is the one PocketCode uses.",
        "A **script** is a file of commands that bash runs from top to bottom. Script files end in `.sh`. PocketCode runs one as if you typed `bash ./hello.sh`.",
        { code: 'echo "Hello, world!"\necho I am learning bash', lang: "shell", caption: "hello.sh" },
        "`echo` prints its words on one line. The quotes are not printed; they keep the text together as one piece. Each `echo` starts a new line. A line that starts with `#` is a **comment** and is ignored.",
        {
          widget: {
            kind: "predict",
            lang: "shell",
            code: 'echo "Ready"\necho 3 + 4\necho $((3 + 4))',
            options: ["Ready\n3 + 4\n7", "Ready\n7\n7", "Ready\n3 + 4\n3 + 4", "An error"],
            answer: 0,
            why: "To echo, 3 + 4 is just three words, printed as they are. $(( )) is arithmetic: bash works out the sum inside and puts 7 in its place.",
          },
        },
        { tip: "In PocketCode, tap + to make a new file, give it a name that ends in `.sh`, type the commands and tap ▶. The output appears under the editor." },
        { real: "Servers, phones and build systems are full of shell scripts. Android itself runs on Linux, and Termux gives you a real bash on your phone." },
      ],
      check: {
        q: "What does `echo one     two` print?",
        options: ["one     two", "one two", "onetwo", "An error"],
        answer: 1,
        why: 'Without quotes, the shell splits the line into words and echo prints them with one space between. echo "one     two" would keep all the spaces.',
      },
      tricks: [
        "A first line `#!/bin/bash` (the **shebang**) says which program runs the script. PocketCode uses bash anyway, but it is a good habit.",
        "Commands are case sensitive: `echo` works, `Echo` does not.",
      ],
    },
    {
      slug: "variables",
      title: "Variables and quoting",
      body: [
        "A **variable** holds a value. Write the name, `=` and the value with **no spaces** around `=`. To use the value, put `$` in front of the name.",
        { code: 'name="Mika"\nage=15\necho "$name is $age"', lang: "shell", caption: "Prints: Mika is 15" },
        "Every value in the shell is text. For maths, use **arithmetic expansion**: `$(( ))`. Inside it you can leave out the `$` before names.",
        "**Double quotes** keep spaces and still replace `$name` with its value. **Single quotes** keep everything exactly as typed, `$` included. Step through and watch the difference.",
        {
          widget: {
            kind: "trace",
            lang: "shell",
            code: "count=3\ncount=$((count + 2))\nword=\"apples\"\necho \"$count $word\"\necho '$count $word'",
            steps: [
              { line: 1, vars: { count: "3" }, note: "count holds the text 3." },
              { line: 2, vars: { count: "5" }, note: "$(( )) works out 3 + 2, and the answer goes back into count." },
              { line: 3, vars: { count: "5", word: "apples" } },
              { line: 4, vars: { count: "5", word: "apples" }, out: "5 apples", note: "In double quotes, $count and $word are replaced by their values." },
              { line: 5, vars: { count: "5", word: "apples" }, out: "$count $word", note: "In single quotes nothing is replaced." },
            ],
          },
        },
        { tip: "`name = Mika` with spaces is an error: bash thinks `name` is a command and says `name: command not found`. Write `name=Mika`." },
      ],
      check: {
        q: "After `x=4` and `x=$((x * 3))`, what does `echo \"x is $x\"` print?",
        options: ["x is 4", "x is 12", "x is $x", "x is x * 3"],
        answer: 1,
        why: "$(( )) works out 4 * 3 = 12 and stores it in x. Double quotes then replace $x with 12.",
      },
      tricks: [
        "Put a variable in curly brackets when letters follow it: `\"${fruit}s\"`, not `\"$fruits\"`.",
        "Quote your variables: `\"$name\"`. A value with spaces then stays one piece.",
      ],
    },
    {
      slug: "input-arguments",
      title: "Input and arguments",
      body: [
        "`read` waits for the user to type a line and stores it in a variable. Use `read -r`: the `-r` keeps backslashes as they are typed.",
        { code: 'read -r name\necho "Hello, $name!"', lang: "shell", caption: "greet.sh" },
        { tip: "In PocketCode, type into the box under the output and tap **Send**. Tap **End** when there is nothing more to type." },
        "A script can also get **arguments**: words written after its name when it is started, like `bash args.sh red \"light blue\"`. Inside the script, `$1` is the first argument, `$2` the second, and `$#` is how many there are.",
        { code: 'echo "First: $1"\necho "Second: $2"\necho "Count: $#"', lang: "shell", caption: 'bash args.sh red "light blue" prints: First: red, Second: light blue, Count: 2' },
        {
          widget: {
            kind: "fill",
            lang: "shell",
            prompt: "Complete the script: read a name from input, greet it, then say how many arguments the script got.",
            code: '[[0]] -r name\necho "Hello, $name!"\necho "You gave [[1]] arguments"',
            answers: [["read"], ["$#"]],
            why: "read stores the typed line in name. $# is the number of arguments, so `bash s.sh a b` would print You gave 2 arguments.",
          },
        },
      ],
      check: {
        q: "The script is started with `bash s.sh apple pear plum`. What is `$#`?",
        options: ["1", "3", "4", "apple"],
        answer: 1,
        why: "$# counts the arguments after the script name: apple, pear and plum. The script name itself is not counted.",
      },
      tricks: [
        "`\"$@\"` means all the arguments, each kept as its own piece. Loop over them with `for a in \"$@\"`.",
        "`read -r a b` splits the line: the first word goes in a, the rest in b.",
      ],
    },
    {
      slug: "tests-exit-codes",
      title: "Tests and exit codes",
      body: [
        "Every command ends with an **exit code**, a number that says how it went. **0 means success**; anything else means something failed. `$?` holds the exit code of the last command.",
        {
          widget: {
            kind: "predict",
            lang: "shell",
            code: "true\necho $?\nfalse\necho $?\n[ 5 -lt 3 ]\necho $?",
            options: ["0\n1\n1", "1\n0\n0", "true\nfalse\nfalse", "0\n1\n0"],
            answer: 0,
            why: "true always succeeds (0) and false always fails (1). [ 5 -lt 3 ] is a test: 5 is not less than 3, so the test fails with 1.",
          },
        },
        "`if` runs a command and looks at its exit code: 0 runs the `then` part. The command is usually a **test** in square brackets. It needs spaces inside the brackets, and the block ends with `fi` (if backwards).",
        { code: 'read -r temp\nif [ "$temp" -gt 30 ]; then\n  echo "Hot"\nelif [ "$temp" -gt 20 ]; then\n  echo "Warm"\nelse\n  echo "Cool"\nfi', lang: "shell" },
        "Numbers are compared with `-eq` (equal), `-ne` (not equal), `-lt` (less than), `-le`, `-gt` (greater than) and `-ge`. Text is compared with `=` and `!=`. `-z \"$x\"` is true when x is empty.",
        { tip: "Do not write `[ \"$a\" > \"$b\" ]`. Inside a test, `>` sends output to a file named after `$b`. Use `-gt` for numbers." },
      ],
      check: {
        q: "Which test is true when the numbers in a and b are equal?",
        options: ['[ "$a" -eq "$b" ]', '[ "$a" -gt "$b" ]', '["$a" -eq "$b"]', '[ a -eq b ]'],
        answer: 0,
        why: "-eq compares numbers. The brackets need spaces inside, and the variables need $ in front.",
      },
      tricks: [
        "`exit 1` ends a script and tells whoever ran it that it failed. A lab check counts a non-zero exit as a fail, so end normally.",
        "Join tests with `&&` (and) and `||` (or): `[ \"$n\" -ge 1 ] && [ \"$n\" -le 9 ]`.",
      ],
    },
    {
      slug: "loops",
      title: "Loops",
      body: [
        "A `for` loop goes through a list of words, one at a time. The block sits between `do` and `done`.",
        {
          widget: {
            kind: "trace",
            lang: "shell",
            code: 'total=0\nfor n in 4 5 6; do\n  total=$((total + n))\ndone\necho "$total"',
            steps: [
              { line: 1, vars: { total: "0" } },
              { line: 2, vars: { total: "0", n: "4" }, note: "First time round, n is the first word: 4." },
              { line: 3, vars: { total: "4", n: "4" } },
              { line: 2, vars: { total: "4", n: "5" }, note: "Back to the top with the next word." },
              { line: 3, vars: { total: "9", n: "5" } },
              { line: 2, vars: { total: "9", n: "6" } },
              { line: 3, vars: { total: "15", n: "6" } },
              { line: 5, vars: { total: "15", n: "6" }, out: "15", note: "No words left, so the loop ends. In bash, n keeps its last value." },
            ],
          },
        },
        "`{1..5}` gives the numbers 1 to 5, so `for i in {1..5}` counts. A `while` loop repeats as long as its command succeeds.",
        { code: 'i=3\nwhile [ "$i" -gt 0 ]; do\n  echo "$i"\n  i=$((i - 1))\ndone\necho "Go!"', lang: "shell", caption: "Prints: 3, 2, 1, Go!" },
        "`while read -r line` reads input line by line. `read` fails when the input has ended, and that ends the loop.",
        { code: 'count=0\nwhile read -r line; do\n  count=$((count + 1))\n  echo "$count: $line"\ndone\necho "Lines: $count"', lang: "shell", caption: "numbered.sh" },
        { tip: "In PocketCode, send the lines one by one, then tap **End** to make `read` fail and the loop finish. A loop that never ends can be stopped with the red stop button." },
      ],
      check: {
        q: "How many times does `for i in {1..4}; do echo \"$i\"; done` run its block?",
        options: ["3", "4", "5", "1"],
        answer: 1,
        why: "{1..4} is 1 2 3 4, both ends included: four rounds.",
      },
      tricks: [
        "`{10..1}` counts down. `{0..20..5}` counts in fives: 0 5 10 15 20.",
        "Add up in a loop: start at 0 **before** the loop, add **inside**, print **after** `done`.",
      ],
    },
    {
      slug: "pipes",
      title: "Pipes and redirection",
      body: [
        "Most commands print to the screen. **Redirection** sends that output somewhere else: `>` writes it into a file (replacing what was there), `>>` adds it to the end of a file, and `<` feeds a file in as input.",
        { code: 'echo "pear" > fruit.txt\necho "apple" >> fruit.txt\necho "fig" >> fruit.txt\necho "apple" >> fruit.txt\nsort fruit.txt', lang: "shell", caption: "Prints: apple, apple, fig, pear" },
        "A **pipe** `|` sends the output of one command straight into the next one as its input. Small tools joined by pipes do big jobs.",
        { code: "grep apple fruit.txt\ngrep apple fruit.txt | wc -l\nsort fruit.txt | uniq\nsort fruit.txt | head -n 1", lang: "shell", caption: "Prints: apple, apple, then 2, then apple, fig, pear, then apple" },
        "`grep word` keeps only the lines that contain the word. `wc -l` counts lines (`wc -w` counts words). `sort` puts lines in order, `uniq` drops a line that repeats the one before it, and `head -n 3` keeps the first 3 lines.",
        {
          widget: {
            kind: "order",
            lang: "shell",
            prompt: "Put the commands in order: write Ana, Ben and Cara into names.txt in that order, print how many names contain a small a, then delete the file.",
            lines: ['echo "Ana" > names.txt', 'echo "Ben" >> names.txt', 'echo "Cara" >> names.txt', "grep a names.txt | wc -l", "rm names.txt"],
            why: "The first echo uses > to start a fresh file, the next ones use >> to add. Then grep keeps Ana and Cara and wc -l counts them, printing 2. The file is deleted only after it was used.",
          },
        },
        { tip: "grep cares about capitals: `grep a` does not match a line that only says ANNA. `grep -i a` ignores case." },
      ],
      check: {
        q: "What does `>` do in `echo hi > notes.txt`?",
        options: ["Compares echo and notes.txt", "Writes hi into notes.txt, replacing what was there", "Adds hi to the end of notes.txt", "Prints notes.txt"],
        answer: 1,
        why: "> sends the output into the file and empties it first. >> would add to the end instead.",
      },
      tricks: [
        "`sort | uniq -c` counts how often each line appears. Add `| sort -rn` to put the most common first.",
        "`sort -n` sorts numbers by size. Plain `sort` sorts as text, so 10 comes before 9.",
        "`cat file.txt` prints a whole file. `rm` deletes for good: there is no bin to get it back from.",
      ],
    },
  ],
  quiz: [
    { q: "Which line stores Mika in a variable called name?", options: ["name = Mika", "name=Mika", "$name=Mika", "set name Mika"], answer: 1, why: "No spaces around =, and no $ when you store. $ is only for reading the value." },
    { q: "What does echo '$HOME' print?", options: ["Your home folder", "$HOME", "HOME", "Nothing"], answer: 1, why: "Single quotes keep everything as typed, so $HOME is not replaced." },
    { q: "What does echo $((7 / 2)) print?", options: ["3.5", "3", "4", "7 / 2"], answer: 1, why: "Bash arithmetic uses whole numbers only, and the part after the point is dropped." },
    { q: "What is $1 inside a script?", options: ["The script's name", "The first argument", "The number of arguments", "The first line of input"], answer: 1, why: "$1 is the first argument. $# is how many there are; read gets input lines." },
    { q: "What exit code means success?", options: ["1", "0", "-1", "Any number"], answer: 1, why: "0 means the command went well. Any other number means it failed." },
    { q: "Which word ends an if block?", options: ["end", "done", "fi", "}"], answer: 2, why: "if ends with fi. Loops end with done." },
    { q: "What does `grep cat pets.txt | wc -l` print?", options: ["Every line with cat in it", "The number of lines with cat in them", "The number of words in pets.txt", "cat"], answer: 1, why: "grep keeps the matching lines and the pipe hands them to wc -l, which counts them." },
    { q: "Which adds a line to the end of log.txt without wiping it?", options: ["echo hi > log.txt", "echo hi >> log.txt", "echo hi < log.txt", "echo hi | log.txt"], answer: 1, why: ">> appends. > would empty the file first." },
  ],
  tips: [
    "Quote every variable: `\"$name\"`. Most strange shell bugs come from a value with a space in it.",
    "`command not found` means bash tried to run a word as a command. Check for a typo, or spaces around `=`.",
    "Run `bash -x script.sh` in a terminal to see every command printed just before it runs.",
    "Lab checks compare every character printed. Use `read -r name`, not `read -p \"Name: \" name`, and print only the answer.",
  ],
};
