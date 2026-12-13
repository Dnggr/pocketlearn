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
  {
    id: "sh-log-report",
    course: "shell",
    title: "Log report",
    level: 3,
    brief: [
      "A project that combines **Input and arguments**, **Variables and quoting**, **Tests and exit codes**, **Loops**, **Choosing with case** and **Functions**.",
      "Apps and servers keep a **log**: one line per event, starting with its **level**. Write a script that reads log lines until the input ends and reports on them. The first word of a line is the level and the rest is the message.",
      "`info`, `warn` or `warning`, and `error` or `err` are the levels, in any mix of capitals. Any other first word is **other**. Skip blank lines.",
      "With **no argument**, print `Lines: `, `INFO: `, `WARN: `, `ERROR: ` and `Other: `, each with its count. Then `Status: all good` if there were no errors, or `Status: check the errors` if there were.",
      "With a level as the **argument**, like `bash logreport.sh error`, print only the messages of that level, numbered `1. `, `2. ` and so on, then `Found: ` and how many.",
      "With an argument that is not a level, print `Unknown level: ` and the argument, then `Use info, warn or error`.",
      { code: "Input:\nINFO started\nERROR disk full\nwarning battery low\nerr no network\nOutput (no argument):\nLines: 4\nINFO: 1\nWARN: 1\nERROR: 2\nOther: 0\nStatus: check the errors\nOutput (bash logreport.sh error):\n1. disk full\n2. no network\nFound: 2", lang: "shell" },
      { tip: "Write one function, `level_of`, that turns a word into `INFO`, `WARN`, `ERROR` or `OTHER`, and use it for the log lines and for the argument. `read -r level message` puts the first word in level and the rest in message. In PocketCode, tap ✎ → **Run with arguments**, send the lines, then tap End." },
    ],
    file: "logreport.sh",
    starter:
      '# level_of turns a word into INFO, WARN, ERROR or OTHER.\n# Small letters first with ${1,,}, so Error and ERROR match too.\nlevel_of() {\n  case "${1,,}" in\n    info) echo "INFO" ;;\n    # add warn|warning and error|err here\n    *) echo "OTHER" ;;\n  esac\n}\n\n# 1. If there is an argument, turn it into a level with level_of.\n#    OTHER means it is not a level: print the two error lines and stop.\nwant=""\n\n# 2. Read every line: the first word is the level, the rest the message.\n#    Skip blank lines, count each level, and in filter mode print the\n#    matching messages numbered 1., 2., ...\ninfo=0\nwarn=0\nerror=0\nother=0\nwhile read -r level message; do\n  kind=$(level_of "$level")\n  case "$kind" in\n    INFO) info=$((info + 1)) ;;\n    *) other=$((other + 1)) ;;\n  esac\ndone\n\n# 3. With no argument, print the summary. With one, print Found: and the count.\necho "Lines: $((info + warn + error + other))"\necho "INFO: $info"\n# the other lines of the summary here\n',
    tests: [
      { name: "a summary", stdin: "INFO started\nWARN disk 80% full\nERROR disk full\nINFO stopped\n", stdout: "Lines: 4\nINFO: 2\nWARN: 1\nERROR: 1\nOther: 0\nStatus: check the errors" },
      { name: "capitals, spaces and blank lines", stdin: "info   backup started\n\n  Warning battery at 15%\nDEBUG x=5\nINFO backup done\n", stdout: "Lines: 4\nINFO: 2\nWARN: 1\nERROR: 0\nOther: 1\nStatus: all good" },
      { name: "only the errors", stdin: "INFO started\nerr no   network\nWARN slow\nError disk full\n", args: ["ERROR"], stdout: "1. no   network\n2. disk full\nFound: 2" },
      { name: "no warnings to show", stdin: "INFO hi\nerror oops\n", args: ["warn"], stdout: "Found: 0" },
      { name: "an empty log", stdin: "", stdout: "Lines: 0\nINFO: 0\nWARN: 0\nERROR: 0\nOther: 0\nStatus: all good" },
      { name: "not a level", stdin: "INFO hi\n", args: ["debug"], stdout: "Unknown level: debug\nUse info, warn or error" },
    ],
    hints: [
      'Start with the function. Inside it, case "${1,,}" in turns the word into small letters, so warn|warning) echo "WARN" ;; catches Warn and WARNING too.',
      'Before the loop: want="", and if [ "$#" -gt 0 ]; then want=$(level_of "$1"); fi. If want is OTHER, print the two error lines; put everything else in the else part.',
      "In the loop, if [ \"$level\" != \"\" ] skips blank lines. kind=$(level_of \"$level\"), add 1 to that level's count with case, and if [ \"$kind\" = \"$want\" ] add 1 to found and echo \"$found. $message\". After done: if [ -z \"$want\" ] print the summary, else echo \"Found: $found\".",
    ],
    solution:
      '# level_of turns a word into INFO, WARN, ERROR or OTHER.\nlevel_of() {\n  case "${1,,}" in\n    info) echo "INFO" ;;\n    warn|warning) echo "WARN" ;;\n    error|err) echo "ERROR" ;;\n    *) echo "OTHER" ;;\n  esac\n}\n\nwant=""\nif [ "$#" -gt 0 ]; then\n  want=$(level_of "$1")\nfi\n\nif [ "$want" = "OTHER" ]; then\n  echo "Unknown level: $1"\n  echo "Use info, warn or error"\nelse\n  info=0\n  warn=0\n  error=0\n  other=0\n  found=0\n  while read -r level message; do\n    if [ "$level" != "" ]; then\n      kind=$(level_of "$level")\n      case "$kind" in\n        INFO) info=$((info + 1)) ;;\n        WARN) warn=$((warn + 1)) ;;\n        ERROR) error=$((error + 1)) ;;\n        *) other=$((other + 1)) ;;\n      esac\n      if [ "$kind" = "$want" ]; then\n        found=$((found + 1))\n        echo "$found. $message"\n      fi\n    fi\n  done\n\n  if [ -z "$want" ]; then\n    echo "Lines: $((info + warn + error + other))"\n    echo "INFO: $info"\n    echo "WARN: $warn"\n    echo "ERROR: $error"\n    echo "Other: $other"\n    if [ "$error" -eq 0 ]; then\n      echo "Status: all good"\n    else\n      echo "Status: check the errors"\n    fi\n  else\n    echo "Found: $found"\n  fi\nfi\n',
  },
  {
    id: "sh-grade-report",
    course: "shell",
    title: "Grade report",
    level: 3,
    brief: [
      "A project that combines **Input and arguments**, **Variables and quoting**, **Tests and exit codes**, **Loops**, **Choosing with case** and **Functions**.",
      "A teacher has marked a test and wants a **report**. Read lines of `score name` until the input ends, like `36 Mika`. The name can have spaces in it. The **argument** is what the test was out of, like `bash grades.sh 40`. With no argument, it is out of 100.",
      "For each student, print `name: percent% (letter)`. The percentage is `score * 100 / maximum`, a whole number with the part after the point dropped. Skip blank lines.",
      "The letter is `A` from 80%, `B` from 65%, `C` from 50%, and `F` below that. Everyone without an `F` has passed.",
      "Then print `Students: ` and how many, `Average: ` and the average percentage (also a whole number), `Passed: <passed> of <students>`, and `Top: name (percent%)`. If two share the top mark, the first one stays top.",
      "With no students at all, print only `No students`.",
      "If the argument is not a whole number from 1 to 999, print `Bad maximum: ` and the argument, then `Give a whole number from 1 to 999`.",
      { code: "Run:     bash grades.sh 40\nInput:\n36 Mika\n22 Jo Ann\n15 Sam\nOutput:\nMika: 90% (A)\nJo Ann: 55% (C)\nSam: 37% (F)\nStudents: 3\nAverage: 60%\nPassed: 2 of 3\nTop: Mika (90%)", lang: "shell" },
      { tip: "`read -r score name` puts the first word in score and all the rest, spaces included, in name. Write a function `grade` that echoes the letter for a percentage. In PocketCode, tap ✎ → **Run with arguments**, send the lines, then tap End." },
    ],
    file: "grades.sh",
    starter:
      '# grade turns a percentage into a letter: A from 80, B from 65, C from 50, else F.\ngrade() {\n  if [ "$1" -ge 80 ]; then\n    echo "A"\n  else\n    echo "F"\n  fi\n}\n\n# 1. The maximum score is $1, or 100 when there is no argument.\n#    Check it is a whole number from 1 to 999 (case with [1-9] patterns helps).\nmax=100\n\n# 2. Read "score name" lines until the input ends, skipping blank ones.\n#    For each: work out the percentage, print "name: percent% (letter)",\n#    and keep the count, the total, how many passed and the top student.\nstudents=0\nwhile read -r score name; do\n  percent=$((score * 100 / max))\n  echo "$name: $percent% ($(grade "$percent"))"\n  students=$((students + 1))\ndone\n\n# 3. Print the summary, or "No students" if there were none.\necho "Students: $students"\n',
    tests: [
      { name: "a test out of 40", stdin: "36 Mika\n22 Jo Ann\n15 Sam\n", args: ["40"], stdout: "Mika: 90% (A)\nJo Ann: 55% (C)\nSam: 37% (F)\nStudents: 3\nAverage: 60%\nPassed: 2 of 3\nTop: Mika (90%)" },
      { name: "no argument means out of 100", stdin: "72 Mika\n85 Priya\n", stdout: "Mika: 72% (B)\nPriya: 85% (A)\nStudents: 2\nAverage: 78%\nPassed: 2 of 2\nTop: Priya (85%)" },
      { name: "a shared top mark", stdin: "60 Ana\n60 Ben\n40 Cy\n", args: ["80"], stdout: "Ana: 75% (B)\nBen: 75% (B)\nCy: 50% (C)\nStudents: 3\nAverage: 66%\nPassed: 3 of 3\nTop: Ana (75%)" },
      { name: "odd spacing and a blank line", stdin: "  9   Jo Ann\n\n10 Lee\n", args: ["10"], stdout: "Jo Ann: 90% (A)\nLee: 100% (A)\nStudents: 2\nAverage: 95%\nPassed: 2 of 2\nTop: Lee (100%)" },
      { name: "no students", stdin: "", args: ["40"], stdout: "No students" },
      { name: "a bad maximum", stdin: "5 Mika\n", args: ["ten"], stdout: "Bad maximum: ten\nGive a whole number from 1 to 999" },
    ],
    hints: [
      "Do it in three parts: check the argument, read and print each student, then print the summary after done.",
      'To check the maximum, use case with square brackets: [1-9]|[1-9][0-9]|[1-9][0-9][0-9]) matches 1 to 999, and *) catches everything else. Put the case in a function good_max that does return 0 or return 1, then write if good_max "$max"; then.',
      'Before the loop set students, total and passed to 0, top="" and best=-1. In the loop: percent=$((score * 100 / max)), letter=$(grade "$percent"), add to the counts, and if [ "$percent" -gt "$best" ] keep best and top. After done, divide total by students only if students is not 0.',
    ],
    solution:
      '# grade turns a percentage into a letter.\ngrade() {\n  if [ "$1" -ge 80 ]; then\n    echo "A"\n  elif [ "$1" -ge 65 ]; then\n    echo "B"\n  elif [ "$1" -ge 50 ]; then\n    echo "C"\n  else\n    echo "F"\n  fi\n}\n\n# good_max succeeds for a whole number from 1 to 999.\ngood_max() {\n  case "$1" in\n    [1-9]|[1-9][0-9]|[1-9][0-9][0-9]) return 0 ;;\n    *) return 1 ;;\n  esac\n}\n\nmax=100\nif [ "$#" -gt 0 ]; then\n  max=$1\nfi\n\nif good_max "$max"; then\n  students=0\n  total=0\n  passed=0\n  top=""\n  best=-1\n  while read -r score name; do\n    if [ "$score" != "" ]; then\n      percent=$((score * 100 / max))\n      letter=$(grade "$percent")\n      echo "$name: $percent% ($letter)"\n      students=$((students + 1))\n      total=$((total + percent))\n      if [ "$letter" != "F" ]; then\n        passed=$((passed + 1))\n      fi\n      if [ "$percent" -gt "$best" ]; then\n        best=$percent\n        top=$name\n      fi\n    fi\n  done\n\n  if [ "$students" -eq 0 ]; then\n    echo "No students"\n  else\n    echo "Students: $students"\n    echo "Average: $((total / students))%"\n    echo "Passed: $passed of $students"\n    echo "Top: $top ($best%)"\n  fi\nelse\n  echo "Bad maximum: $max"\n  echo "Give a whole number from 1 to 999"\nfi\n',
  },

];
