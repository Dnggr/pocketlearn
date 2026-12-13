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
  {
    id: "sh-receipt",
    course: "shell",
    title: "Snack bar receipt",
    level: 1,
    brief: [
      "You run a snack bar. Write a script that prints a **receipt** for 3 apples at 20p each and 2 juices at 75p each.",
      "Print exactly these four lines. Do not work the prices out yourself: let bash do every sum with **arithmetic expansion**, `$(( ))`.",
      { code: "Output:\nSnack bar receipt\n3 apples at 20p = 60p\n2 juices at 75p = 150p\nTotal: 210p", lang: "shell" },
      { tip: "The script reads no input. `$(( ))` can sit inside the text of an `echo`: `echo \"Answer: $((6 * 7))\"` prints `Answer: 42`." },
    ],
    file: "receipt.sh",
    starter: '# A receipt for 3 apples at 20p and 2 juices at 75p.\n# Let bash work out every price with $(( )).\necho "Snack bar receipt"\n# your three lines here\n',
    tests: [
      { name: "prints the receipt", stdout: "Snack bar receipt\n3 apples at 20p = 60p\n2 juices at 75p = 150p\nTotal: 210p" },
      { name: "bash does the sums", contains: "\\$\\(\\(", hint: "Work the prices out with $(( )), for example $((3 * 20)), instead of typing 60." },
      { name: "bash works out the total too", contains: "Total: \\$\\(\\(", hint: "The total line needs a sum as well: echo \"Total: $((3 * 20 + 2 * 75))p\"" },
    ],
    hints: [
      'echo "3 apples at 20p = $((3 * 20))p" prints the second line. The p after the brackets is just text.',
      "For the total, add both sums in one go: $((3 * 20 + 2 * 75)). Bash does the times before the plus.",
    ],
    solution:
      'echo "Snack bar receipt"\necho "3 apples at 20p = $((3 * 20))p"\necho "2 juices at 75p = $((2 * 75))p"\necho "Total: $((3 * 20 + 2 * 75))p"\n',
  },
  {
    id: "sh-battery",
    course: "shell",
    title: "Battery check",
    level: 2,
    brief: [
      "Your phone shows its battery as a number from 0 to 100. Read that number and print one word or phrase about it.",
      "`100` is `Full`. 50 to 99 is `Fine`. 20 to 49 is `Low`. 0 to 19 is `Charge now!`. A number below 0 or above 100 is `Not a battery level`.",
      { code: "Input:   35\nOutput:  Low", lang: "shell" },
      { tip: "Mind the edges: 50 is `Fine` and 20 is `Low`. Test the strange numbers first, then go from the top down with `elif`." },
    ],
    file: "battery.sh",
    starter:
      'read -r level\n# 100: Full. 50 to 99: Fine. 20 to 49: Low. 0 to 19: Charge now!\n# Below 0 or above 100: Not a battery level\nif [ "$level" -eq 100 ]; then\n  echo "Full"\nfi\n',
    tests: [
      { name: "full", stdin: "100\n", stdout: "Full" },
      { name: "exactly 50", stdin: "50\n", stdout: "Fine" },
      { name: "exactly 20", stdin: "20\n", stdout: "Low" },
      { name: "empty", stdin: "0\n", stdout: "Charge now!" },
      { name: "too high", stdin: "101\n", stdout: "Not a battery level" },
    ],
    hints: [
      'Join two tests with ||: if [ "$level" -lt 0 ] || [ "$level" -gt 100 ]; then echo "Not a battery level"',
      'Then go down: elif [ "$level" -eq 100 ], elif [ "$level" -ge 50 ], elif [ "$level" -ge 20 ], and else for the rest.',
      "Only the first test that succeeds runs, so 75 never reaches the -ge 20 test.",
    ],
    solution:
      'read -r level\nif [ "$level" -lt 0 ] || [ "$level" -gt 100 ]; then\n  echo "Not a battery level"\nelif [ "$level" -eq 100 ]; then\n  echo "Full"\nelif [ "$level" -ge 50 ]; then\n  echo "Fine"\nelif [ "$level" -ge 20 ]; then\n  echo "Low"\nelse\n  echo "Charge now!"\nfi\n',
  },
  {
    id: "sh-file-sorter",
    course: "shell",
    title: "File sorter",
    level: 3,
    brief: [
      "Your downloads folder is a mess. Read **file names**, one per line, until the input ends, and count what kind each one is. There may be none at all.",
      "A name ending in `.sh` is a script. One ending in `.jpg` or `.png` is a picture. One ending in `.txt` is text. Anything else is other. Capitals count: `photo.JPG` is other.",
      "Print four lines: `Scripts: `, `Pictures: `, `Text: ` and `Other: `, each with its count.",
      { code: "Input:\nbackup.sh\nholiday.jpg\nnotes.txt\ncat.png\nsong.mp3\nOutput:\nScripts: 1\nPictures: 2\nText: 1\nOther: 1", lang: "shell" },
      { tip: "Use `case` with patterns like `*.sh)`. In PocketCode, send the names, then tap End." },
    ],
    file: "sorter.sh",
    starter:
      'scripts=0\npictures=0\ntext=0\nother=0\n\nwhile read -r name; do\n  case "$name" in\n    *.sh) scripts=$((scripts + 1)) ;;\n    # add choices for pictures and text here\n    *) other=$((other + 1)) ;;\n  esac\ndone\n\necho "Scripts: $scripts"\n# print the other three counts\n',
    tests: [
      { name: "a mixed folder", stdin: "backup.sh\nholiday.jpg\nnotes.txt\ncat.png\nsong.mp3\n", stdout: "Scripts: 1\nPictures: 2\nText: 1\nOther: 1" },
      { name: "tricky names", stdin: "photo.JPG\nsh\nnotes.txt.sh\nreadme\n", stdout: "Scripts: 1\nPictures: 0\nText: 0\nOther: 3" },
      { name: "names with spaces", stdin: "my notes.txt\nsummer trip.png\n", stdout: "Scripts: 0\nPictures: 1\nText: 1\nOther: 0" },
      { name: "an empty folder", stdin: "", stdout: "Scripts: 0\nPictures: 0\nText: 0\nOther: 0" },
    ],
    hints: [
      "Join two patterns with | so they share one choice: *.jpg|*.png) pictures=$((pictures + 1)) ;;",
      "Keep *) as the last choice. A choice placed after it never runs.",
      "notes.txt.sh ends in .sh, so it is a script. The pattern only looks at the end because * matches everything before it.",
    ],
    solution:
      'scripts=0\npictures=0\ntext=0\nother=0\nwhile read -r name; do\n  case "$name" in\n    *.sh) scripts=$((scripts + 1)) ;;\n    *.jpg|*.png) pictures=$((pictures + 1)) ;;\n    *.txt) text=$((text + 1)) ;;\n    *) other=$((other + 1)) ;;\n  esac\ndone\necho "Scripts: $scripts"\necho "Pictures: $pictures"\necho "Text: $text"\necho "Other: $other"\n',
  },
  {
    id: "sh-progress-bars",
    course: "shell",
    title: "Progress bars",
    level: 3,
    brief: [
      "Draw **progress bars**. Read percentages, whole numbers from 0 to 100, one per line until the input ends. For each one, print a bar 10 characters wide in square brackets, a space, and the percentage.",
      "The bar has one `#` for each full 10%, and `-` for the rest. So 35 gives 3 `#` and 7 `-`.",
      "Write a **function** called `bar` that takes the percentage as its argument and echoes the bar. Catch what it echoes with `$( )`.",
      { code: "Input:\n35\n80\nOutput:\n[###-------] 35%\n[########--] 80%", lang: "shell" },
      { tip: "`$(($1 / 10))` drops the part after the point, so 35 / 10 is 3 and 9 / 10 is 0." },
    ],
    file: "bars.sh",
    starter:
      '# bar takes a percentage and echoes a bar of 10 characters:\n# one # for each full 10%, then - for the rest, inside [ ].\nbar() {\n  local filled=$(($1 / 10))\n  # build the bar here\n  echo "[]"\n}\n\nwhile read -r p; do\n  # catch the bar with $( ) and print it, a space and the percentage\n  :\ndone\n',
    tests: [
      { name: "35 and 80", stdin: "35\n80\n", stdout: "[###-------] 35%\n[########--] 80%" },
      { name: "empty and full", stdin: "0\n100\n", stdout: "[----------] 0%\n[##########] 100%" },
      { name: "nearly there", stdin: "9\n99\n", stdout: "[----------] 9%\n[#########-] 99%" },
      { name: "a function called bar", contains: "bar\\s*\\(\\)\\s*\\{", hint: "Define the function at the top: bar() { ... }" },
      { name: "uses $( ) to catch the bar", contains: "\\$\\(\\s*bar", hint: "Call the function inside $( ), like $(bar \"$p\"), to catch the bar it echoes." },
    ],
    hints: [
      'Start with local s="", then loop for i in {1..10}. If i is at most filled, add a # with s="$s#", otherwise add a - with s="$s-".',
      'After the loop: echo "[$s]". In the main loop: echo "$(bar "$p") $p%"',
    ],
    solution:
      'bar() {\n  local filled=$(($1 / 10))\n  local s=""\n  for i in {1..10}; do\n    if [ "$i" -le "$filled" ]; then\n      s="$s#"\n    else\n      s="$s-"\n    fi\n  done\n  echo "[$s]"\n}\n\nwhile read -r p; do\n  echo "$(bar "$p") $p%"\ndone\n',
  },
];
