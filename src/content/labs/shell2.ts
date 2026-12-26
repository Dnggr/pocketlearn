import type { Lab } from "../types";

const notesSetup =
  "# Build the notes folder fresh on every run.\nrm -rf notes\nmkdir -p notes/school notes/home\nprintf 'TODO read chapter 3\\nmaths done\\n' > notes/school/maths.txt\nprintf 'todo: buy glue\\nart is fun\\nTODO draw a cat\\n' > notes/school/art.txt\nprintf 'call grandma\\n' > notes/home/family.txt\nprintf 'TODO fix bike\\n' > notes/home/jobs.md\nprintf 'echo todo later\\n' > notes/home/run.sh\n";

const backupSetup =
  "set -euo pipefail\n\n# Build the work folder fresh on every run.\nrm -rf work\nmkdir -p work/backup\necho \"flour, eggs\" > \"work/recipe.txt\"\necho \"call Ana\" > \"work/my notes.txt\"\necho \"fix bike\" > \"work/to do.txt\"\n\nlock=\"work/backup.lock\"\ntouch \"$lock\"\n";

const contactsInput =
  "# name;phone;email\n  Ana   Reyes ; 0917-111-2222 ; Ana@Mail.com\nMika  Santos;(0918) 333 4444;mika@school.edu\n\nJo Ann Lim;0919 555 6666; JO@MAIL.COM \n";

export const shell2Labs: Lab[] = [
  {
    id: "sh2-todo-finder",
    course: "shell-2",
    title: "TODO finder",
    level: 2,
    brief: [
      "The starter builds a folder `notes` with a few files in it, some in `notes/school` and some in `notes/home`. Search it with find and grep.",
      "The word to look for is the first **argument**, or `TODO` when there is none. Print, in this order:",
      "1. `Text files:`, then every `.txt` file under notes, one per line, sorted.",
      "2. `Files with <word>:`, then every file under notes (any kind) that contains the word, **ignoring capitals**, sorted.",
      "3. `Lines: ` and how many lines in all those files contain the word, ignoring capitals.",
      { code: "Run:     bash todos.sh\nOutput:\nText files:\nnotes/home/family.txt\nnotes/school/art.txt\nnotes/school/maths.txt\nFiles with TODO:\nnotes/home/jobs.md\nnotes/home/run.sh\nnotes/school/art.txt\nnotes/school/maths.txt\nLines: 5", lang: "shell" },
      { tip: "Keep the lines that build the folder: they remove it and make it again, so every run starts the same. `${1:-TODO}` gives the first argument, or TODO when there is none." },
    ],
    file: "todos.sh",
    starter:
      notesSetup +
      "\nword=${1:-TODO}\n\necho \"Text files:\"\nfind notes -name '*.txt'\n\n# Files with the word (any capitals), sorted.\n\n# Lines: how many lines contain the word (any capitals).\n",
    tests: [
      {
        name: "no argument: TODO",
        stdout: "Text files:\nnotes/home/family.txt\nnotes/school/art.txt\nnotes/school/maths.txt\nFiles with TODO:\nnotes/home/jobs.md\nnotes/home/run.sh\nnotes/school/art.txt\nnotes/school/maths.txt\nLines: 5",
      },
      {
        name: "the word cat",
        args: ["cat"],
        stdout: "Text files:\nnotes/home/family.txt\nnotes/school/art.txt\nnotes/school/maths.txt\nFiles with cat:\nnotes/school/art.txt\nLines: 1",
      },
      {
        name: "capitals are ignored",
        args: ["DONE"],
        stdout: "Text files:\nnotes/home/family.txt\nnotes/school/art.txt\nnotes/school/maths.txt\nFiles with DONE:\nnotes/school/maths.txt\nLines: 1",
      },
      {
        name: "a word nobody wrote",
        args: ["FIXME"],
        stdout: "Text files:\nnotes/home/family.txt\nnotes/school/art.txt\nnotes/school/maths.txt\nFiles with FIXME:\nLines: 0",
      },
    ],
    hints: [
      "find notes -type f -name '*.txt' | sort lists the text files in a fixed order.",
      "grep -r -l -i \"$word\" notes | sort lists the files that contain the word. Remember the double quotes round $word.",
      "grep -r -h -i \"$word\" notes | wc -l counts the matching lines: -h leaves out the file names, and wc -l counts what is left.",
    ],
    solution:
      notesSetup +
      "\nword=${1:-TODO}\n\necho \"Text files:\"\nfind notes -type f -name '*.txt' | sort\n\necho \"Files with $word:\"\ngrep -r -l -i \"$word\" notes | sort\n\necho \"Lines: $(grep -r -h -i \"$word\" notes | wc -l)\"\n",
  },
  {
    id: "sh2-date-fixer",
    course: "shell-2",
    title: "Date fixer",
    level: 2,
    brief: [
      "A travel plan was typed in a hurry. Read the text until the input ends and print it tidied up, with **sed**:",
      "1. Delete every line that **starts with** `#`: those are notes to yourself.",
      "2. Turn every date like `2024-03-15` into `15/03/2024`. A line can have more than one date.",
      "3. Squeeze every run of spaces into one space.",
      { code: "Input:\n# trip plan\nLeave on 2024-03-15\nBack on   2024-03-20\nOutput:\nLeave on 15/03/2024\nBack on 20/03/2024", lang: "shell" },
      { tip: "One sed can do all three: give it each command after its own `-e`. With no file name, sed reads the input, so the script can be a single line." },
    ],
    file: "dates.sh",
    starter: "# 1. delete lines starting with #\n# 2. 2024-03-15 becomes 15/03/2024, every date on the line\n# 3. squeeze runs of spaces into one\nsed '/^#/d'\n",
    tests: [
      { name: "a trip plan", stdin: "# trip plan\nLeave on 2024-03-15\nBack on   2024-03-20\n", stdout: "Leave on 15/03/2024\nBack on 20/03/2024" },
      { name: "two dates on one line", stdin: "From 2023-12-30 to 2024-01-02\n", stdout: "From 30/12/2023 to 02/01/2024" },
      { name: "a # that is not at the start", stdin: "#comment\nRoom  #4 is   free\nno dates here\n", stdout: "Room #4 is free\nno dates here" },
      { name: "no input", stdin: "", stdout: "" },
      { name: "uses sed", contains: "sed\\s", hint: "Do the changes with sed." },
    ],
    hints: [
      "sed -E -e '/^#/d' deletes the comment lines. Add more commands, each after its own -e.",
      "Brackets remember: -e 's|([0-9]{4})-([0-9]{2})-([0-9]{2})|\\3/\\2/\\1|g'. The g changes every date on the line, and | instead of / means the slashes need no backslash.",
      "With -E, ' +' is one or more spaces: -e 's/ +/ /g'.",
    ],
    solution: "sed -E -e '/^#/d' -e 's|([0-9]{4})-([0-9]{2})-([0-9]{2})|\\3/\\2/\\1|g' -e 's/ +/ /g'\n",
  },
  {
    id: "sh2-name-tags",
    course: "shell-2",
    title: "Name tags",
    level: 2,
    brief: [
      "Make **name tags** for a school trip. Read full names, one per line, until the input ends. Skip blank lines. The **last word** of a name is the surname.",
      "A tag is the surname in capitals, a comma, then the first letter of every other word as a capital with a dot after it. A name of one word is just that word in capitals.",
      "Keep the tags in an **array**. When the input has ended, print `Tags: ` and how many there are, then every tag, in the order they came.",
      { code: "Input:\nmika santos\njo ann reyes\ncher\nOutput:\nTags: 3\nSANTOS, M.\nREYES, J. A.\nCHER", lang: "shell" },
      { tip: "`read -ra parts` splits each line into the array parts and skips extra spaces. `${parts[@]:0:n-1}` is every item except the last." },
    ],
    file: "tags.sh",
    starter:
      "tags=()\nwhile read -ra parts; do\n  n=${#parts[@]}\n  # skip blank lines (n is 0)\n  # the last item is the surname: ${parts[$((n - 1))]}\n  # build the tag, then add it with tags+=(\"$tag\")\n  :\ndone\n\necho \"Tags: ${#tags[@]}\"\n# print every tag\n",
    tests: [
      { name: "three names", stdin: "mika santos\njo ann reyes\ncher\n", stdout: "Tags: 3\nSANTOS, M.\nREYES, J. A.\nCHER" },
      { name: "spaces, capitals and a blank line", stdin: "  ana   cruz  \n\nLEA ong\n", stdout: "Tags: 2\nCRUZ, A.\nONG, L." },
      { name: "a long name", stdin: "maria clara de la paz\n", stdout: "Tags: 1\nPAZ, M. C. D. L." },
      { name: "nobody", stdin: "", stdout: "Tags: 0" },
      { name: "keeps the tags in an array", contains: "\\+=\\s*\\(", hint: "Add each tag to the array with tags+=(\"$tag\") and print them after the loop." },
    ],
    hints: [
      "if [ \"$n\" -eq 0 ]; then continue; fi skips a blank line. last=${parts[$((n - 1))]} is the surname, and ${last^^} is it in capitals.",
      "For the other words: for p in \"${parts[@]:0:n-1}\"; do first=${p:0:1}; tag=\"$tag ${first^^}.\"; done. Put the comma after the surname only when n is more than 1.",
      "After done: echo \"Tags: ${#tags[@]}\", then for t in \"${tags[@]}\"; do echo \"$t\"; done.",
    ],
    solution:
      "tags=()\nwhile read -ra parts; do\n  n=${#parts[@]}\n  if [ \"$n\" -eq 0 ]; then\n    continue\n  fi\n  last=${parts[$((n - 1))]}\n  tag=\"${last^^}\"\n  if [ \"$n\" -gt 1 ]; then\n    tag=\"$tag,\"\n    for p in \"${parts[@]:0:n-1}\"; do\n      first=${p:0:1}\n      tag=\"$tag ${first^^}.\"\n    done\n  fi\n  tags+=(\"$tag\")\ndone\n\necho \"Tags: ${#tags[@]}\"\nfor t in \"${tags[@]}\"; do\n  echo \"$t\"\ndone\n",
  },
  {
    id: "sh2-repeat-tool",
    course: "shell-2",
    title: "Repeat tool",
    level: 3,
    brief: [
      "Write a small command, `repeat.sh`, that prints its words several times. It reads no input; everything comes in as **arguments**.",
      "`-n times` says how many times to print the words (1 when it is not given), and `-u` prints them in capitals. After the options come the words, printed on one line with one space between them.",
      "If there are no words, or an option the script does not know, or `-n` without a value, print a **usage message to stderr** and stop with **exit code 2**.",
      { code: "Run:     bash repeat.sh -u -n 2 go team\nOutput:\nGO TEAM\nGO TEAM", lang: "shell" },
      { tip: "The check runs the working cases and compares what they print. It cannot see stderr, and a non-zero exit fails a test, so the error cases are checked by reading your script for `>&2` and `exit 2`. Try them yourself with ✎ → **Run with arguments**." },
    ],
    file: "repeat.sh",
    starter:
      "times=1\nwhile getopts \"n:\" opt; do\n  case \"$opt\" in\n    n) times=$OPTARG ;;\n  esac\ndone\nshift $((OPTIND - 1))\n\n# add -u, a usage message to stderr and exit 2 for bad use\n\ni=0\nwhile [ \"$i\" -lt \"$times\" ]; do\n  echo \"$1\"\n  i=$((i + 1))\ndone\n",
    tests: [
      { name: "one word, once", args: ["hi"], stdout: "hi" },
      { name: "-n 3 with two words", args: ["-n", "3", "hip", "hip"], stdout: "hip hip\nhip hip\nhip hip" },
      { name: "-u and -n", args: ["-u", "-n", "2", "go", "team"], stdout: "GO TEAM\nGO TEAM" },
      { name: "joined options -un 2", args: ["-un", "2", "yes"], stdout: "YES\nYES" },
      { name: "-- ends the options", args: ["-n", "2", "--", "-u"], stdout: "-u\n-u" },
      { name: "-n 0 prints nothing", args: ["-n", "0", "quiet"], stdout: "" },
      { name: "reads options with getopts", contains: "getopts\\s+[\"']?:?n:u|getopts\\s+[\"']?:?un:", hint: "List both options for getopts: while getopts \":n:u\" opt; do" },
      { name: "errors go to stderr", contains: ">&2", hint: "Print the usage message with echo \"Usage: ...\" >&2." },
      { name: "wrong use exits with 2", contains: "exit\\s+2", hint: "After the usage message, stop with exit 2." },
    ],
    hints: [
      "while getopts \":n:u\" opt; do with the choices n) times=$OPTARG ;; and u) upper=yes ;;. The leading : lets you print your own errors.",
      "Add \\?) and :) choices that echo a message >&2, call usage and exit 2. After the shift, if [ \"$#\" -eq 0 ], do the same.",
      "text=\"$*\" joins the words with spaces. If upper is yes, text=${text^^}. Then print text times times.",
    ],
    solution:
      "usage() {\n  echo \"Usage: repeat.sh [-n times] [-u] word...\" >&2\n}\n\ntimes=1\nupper=no\nwhile getopts \":n:u\" opt; do\n  case \"$opt\" in\n    n) times=$OPTARG ;;\n    u) upper=yes ;;\n    \\?) echo \"Unknown option: -$OPTARG\" >&2; usage; exit 2 ;;\n    :) echo \"-$OPTARG needs a value\" >&2; usage; exit 2 ;;\n  esac\ndone\nshift $((OPTIND - 1))\n\nif [ \"$#\" -eq 0 ]; then\n  usage\n  exit 2\nfi\n\ntext=\"$*\"\nif [ \"$upper\" = yes ]; then\n  text=${text^^}\nfi\n\ni=0\nwhile [ \"$i\" -lt \"$times\" ]; do\n  echo \"$text\"\n  i=$((i + 1))\ndone\n",
  },
  {
    id: "sh2-safe-backup",
    course: "shell-2",
    title: "Safe backup",
    level: 3,
    brief: [
      "The starter makes a folder `work` with three files, two of them with a **space** in the name, an empty `work/backup` folder and a lock file, `work/backup.lock`, that says a backup is running.",
      "The **arguments** are the names of the files to back up. For each one: if `work/<name>` is a file, copy it into `work/backup` and print `saved: <name>`; otherwise print `missing: <name>`.",
      "Then print `Saved <n> of <how many>`, `Backup:` and the names in `work/backup`, sorted. However the script ends, a **trap** must remove the lock file and print `Lock removed`.",
      { code: "Run:     bash backup.sh \"my notes.txt\" ghost.txt\nOutput:\nsaved: my notes.txt\nmissing: ghost.txt\nSaved 1 of 2\nBackup:\nmy notes.txt\nLock removed", lang: "shell" },
      { tip: "The starter's loop has no quotes, so `my notes.txt` falls apart into two names. Keep `set -euo pipefail` at the top. In PocketCode, tap ✎ → **Run with arguments** and type `\"my notes.txt\" ghost.txt`, quotes included." },
    ],
    file: "backup.sh",
    starter:
      backupSetup +
      "\n# Remove the lock and print Lock removed however the script ends.\n\nsaved=0\nfor f in $@; do\n  if [ -f work/$f ]; then\n    cp work/$f work/backup/\n    echo \"saved: $f\"\n    saved=$((saved + 1))\n  else\n    echo \"missing: $f\"\n  fi\ndone\necho \"Saved $saved of $#\"\necho \"Backup:\"\nls work/backup | sort\n",
    tests: [
      { name: "one file", args: ["recipe.txt"], stdout: "saved: recipe.txt\nSaved 1 of 1\nBackup:\nrecipe.txt\nLock removed" },
      {
        name: "names with spaces and a missing file",
        args: ["my notes.txt", "to do.txt", "ghost.txt"],
        stdout: "saved: my notes.txt\nsaved: to do.txt\nmissing: ghost.txt\nSaved 2 of 3\nBackup:\nmy notes.txt\nto do.txt\nLock removed",
      },
      { name: "the backup list is sorted", args: ["to do.txt", "recipe.txt"], stdout: "saved: to do.txt\nsaved: recipe.txt\nSaved 2 of 2\nBackup:\nrecipe.txt\nto do.txt\nLock removed" },
      { name: "nothing to back up", stdout: "Saved 0 of 0\nBackup:\nLock removed" },
      { name: "strict mode", contains: "set\\s+-euo\\s+pipefail", hint: "Keep set -euo pipefail at the top of the script." },
      { name: "a trap on EXIT", contains: "trap\\s.*EXIT", hint: "trap 'rm -f \"$lock\"; echo \"Lock removed\"' EXIT" },
    ],
    hints: [
      "Quote every variable: for f in \"$@\", [ -f \"work/$f\" ] and cp \"work/$f\" work/backup/.",
      "Set the trap right after the lock is made: trap 'rm -f \"$lock\"; echo \"Lock removed\"' EXIT. The single quotes keep $lock until the trap runs.",
    ],
    solution:
      backupSetup +
      "trap 'rm -f \"$lock\"; echo \"Lock removed\"' EXIT\n\nsaved=0\nfor f in \"$@\"; do\n  if [ -f \"work/$f\" ]; then\n    cp \"work/$f\" work/backup/\n    echo \"saved: $f\"\n    saved=$((saved + 1))\n  else\n    echo \"missing: $f\"\n  fi\ndone\necho \"Saved $saved of $#\"\necho \"Backup:\"\nls work/backup | sort\n",
  },
  {
    id: "sh2-shop-till",
    course: "shell-2",
    title: "Shop till",
    level: 2,
    brief: [
      "A small shop saves its sales as a CSV file: one line of column names, then one line per sale with the **item**, the **quantity** and the **price**. Read it from the input and print a receipt with **awk**:",
      "1. Skip the first line, whatever it says.",
      "2. Skip every sale with a quantity of 0.",
      "3. For each other sale print the item, the quantity and the cost (quantity times price) in columns: `%-10s` for the item, `%3d` for the quantity and `%8.2f` for the cost, with one space between them.",
      "4. At the end print `Sales: ` and how many sales were printed, then `Total: ` and the sum of the costs with two decimals.",
      { code: "Input:\nitem,qty,price\nrice,3,55\ngum,0,1.25\neggs,12,9.5\nOutput:\nrice         3   165.00\neggs        12   114.00\nSales: 2\nTotal: 279.00", lang: "shell" },
      { tip: "With no file name after it, awk reads the input. A `%d` in printf shows 0 for a variable that was never set, where a plain print would show nothing." },
    ],
    file: "till.sh",
    starter: 
      "# Skip the first line and the sales with quantity 0.\n# Print item, quantity and cost in columns, then the totals.\nawk -F, '\n{\n  print $1, $2, $3\n}\nEND {\n  print \"Sales:\"\n}\n'\n",
    tests: [
      { name: "three sales, one of them 0", stdin: "item,qty,price\nrice,3,55\ngum,0,1.25\neggs,12,9.5\n", stdout: "rice         3   165.00\neggs        12   114.00\nSales: 2\nTotal: 279.00" },
      { name: "an item with a space in its name", stdin: "item,qty,price\nice candy,20,2.5\nsoap,1,38\n", stdout: "ice candy   20    50.00\nsoap         1    38.00\nSales: 2\nTotal: 88.00" },
      { name: "only the header", stdin: "item,qty,price\n", stdout: "Sales: 0\nTotal: 0.00" },
      { name: "a header with numbers in it", stdin: "2024,1,1\ntea,4,12.25\n", stdout: "tea          4    49.00\nSales: 1\nTotal: 49.00" },
      { name: "uses awk", contains: "\\bawk\\s", hint: "Do the work with awk: awk -F, '...'" },
    ],
    hints: [
      "Put a condition in front of the first block. Two conditions go together with &&: the line number must be more than 1, and the quantity must be more than 0.",
      'Inside the block: cost = $2 * $3, then printf "%-10s %3d %8.2f\\n", $1, $2, cost, then add 1 to a count and add the cost to a total.',
      'NR > 1 && $2 > 0 { ... } picks the lines. The END block is END { printf "Sales: %d\\nTotal: %.2f\\n", n, total }.',
    ],
    solution: 
      'awk -F, \'\nNR > 1 && $2 > 0 {\n  cost = $2 * $3\n  printf "%-10s %3d %8.2f\\n", $1, $2, cost\n  n++\n  total += cost\n}\nEND {\n  printf "Sales: %d\\nTotal: %.2f\\n", n, total\n}\n\'\n',
  },
  {
    id: "sh2-top-sellers",
    course: "shell-2",
    title: "Top sellers",
    level: 2,
    brief: [
      "A shop writes down every order as `customer;item`. Some people type the items with capitals. Read the orders from the input and print a report. An item is always one word, and a customer's name is always written the same way.",
      "1. `Orders: ` and how many lines there are.",
      "2. `Customers: ` and how many **different** customers there are.",
      "3. `Top ` with the number of places and a colon, like `Top 3:`. The number is the first argument, or 3 when there is none.",
      "4. The items that were ordered most often, as `1. rice x3`: the place, the item in small letters, and its count. `Rice` and `rice` are the same item. Items with the same count go in alphabetical order.",
      { code: "Input:\nAna;rice\nBen;Eggs\nMika;RICE\nOutput (bash top.sh 2):\nOrders: 3\nCustomers: 3\nTop 2:\n1. rice x2\n2. eggs x1", lang: "shell" },
      { tip: "The starter saves the input in a file, so that you can read it more than once. Build the chain for the items one command at a time, and look at what it prints after each one." },
    ],
    file: "top.sh",
    starter: 'top=${1:-3}\ncat > orders.txt   # save the input in a file\n\necho "Orders: $(wc -l < orders.txt)"\n\n# Customers: how many different names are in field 1?\necho "Customers: 0"\n\n# Top: field 2, in small letters, sorted, counted, biggest count first.\necho "Top $top:"\ncut -d\';\' -f2 orders.txt\n',
    tests: [
      { name: "the default is three places", stdin: "Ana;rice\nBen;Eggs\nMika;rice\nAna;soap\nBen;RICE\nCy;eggs\nAna;gum\n", stdout: "Orders: 7\nCustomers: 4\nTop 3:\n1. rice x3\n2. eggs x2\n3. gum x1" },
      { name: "only the best", stdin: "Ana;rice\nBen;Eggs\nMika;rice\nAna;soap\nBen;RICE\nCy;eggs\nAna;gum\n", args: ["1"], stdout: "Orders: 7\nCustomers: 4\nTop 1:\n1. rice x3" },
      { name: "more places than items", stdin: "Lea;tea\nLea;Kape\nLea;kape\n", args: ["10"], stdout: "Orders: 3\nCustomers: 1\nTop 10:\n1. kape x2\n2. tea x1" },
      { name: "same count: alphabetical order", stdin: "A;soap\nB;milk\nC;eggs\nD;soap\nE;eggs\nF;milk\n", stdout: "Orders: 6\nCustomers: 6\nTop 3:\n1. eggs x2\n2. milk x2\n3. soap x2" },
      { name: "ten is more than nine", stdin: "A;gum\nA;gum\nA;gum\nA;gum\nA;gum\nA;gum\nA;gum\nA;gum\nA;gum\nB;pen\nB;pen\nB;pen\nB;pen\nB;pen\nB;pen\nB;pen\nB;pen\nB;pen\nB;pen\n", args: ["2"], stdout: "Orders: 19\nCustomers: 2\nTop 2:\n1. pen x10\n2. gum x9" },
      { name: "no orders", stdin: "", stdout: "Orders: 0\nCustomers: 0\nTop 3:" },
    ],
    hints: [
      "Customers: cut out field 1, then sort | uniq leaves each name once, and wc -l counts them. Put it all in $( ... ) inside the echo.",
      "The items: cut -d';' -f2 orders.txt | tr 'A-Z' 'a-z' | sort | uniq -c. Then sort by the count, biggest first, and by the name when the counts are equal: sort -k1,1nr -k2,2.",
      'Add | head -n "$top" to keep the first places, and let awk write each line: awk \'{ print NR ". " $2 " x" $1 }\'. NR is the number of the line, so it is also the place.',
    ],
    solution: 'top=${1:-3}\ncat > orders.txt   # save the input in a file\n\necho "Orders: $(wc -l < orders.txt)"\necho "Customers: $(cut -d\';\' -f1 orders.txt | sort | uniq | wc -l)"\necho "Top $top:"\ncut -d\';\' -f2 orders.txt |\n  tr \'A-Z\' \'a-z\' |\n  sort | uniq -c |\n  sort -k1,1nr -k2,2 |\n  head -n "$top" |\n  awk \'{ print NR ". " $2 " x" $1 }\'\n',
  },
  {
    id: "sh2-all-at-once",
    course: "shell-2",
    title: "All at once",
    level: 3,
    brief: [
      "Each argument is a job, written as `name:code`. The function `job` in the starter works for one second and then ends with that exit code. The starter runs the jobs one after the other. Run them **all at the same time**.",
      "1. Before the jobs, start `sleep 100` in the background. It stands for a server that never ends by itself. Remember its PID.",
      "2. Start every job in the background and keep the PIDs in an array.",
      "3. Wait for the jobs **in the order of the arguments**. Print `wash: ok` when the exit code is 0, and `cook: failed (3)` when it is not.",
      "4. Stop the server with `kill`, wait for it, and print `Server: ` and its exit code.",
      "5. Print `Failed: ` with how many failed, ` of ` and how many jobs there were. The last line of the starter then shows how many jobs had started before the first one ended.",
      { code: "Run:     bash jobs.sh wash:0 cook:3\nOutput:\nwash: ok\ncook: failed (3)\nServer: 143\nFailed: 1 of 2\nStarted together: 2", lang: "shell" },
      { tip: "If the server is still running at the end, the check waits for it and says that the script took too long. In PocketCode, tap ✎ → **Run with arguments** to try your own jobs." },
    ],
    file: "jobs.sh",
    starter: '# One job: it works for a second and ends with the exit code $2.\njob() {\n  echo "start" >> log.txt\n  sleep 1\n  echo "end" >> log.txt\n  return "$2"\n}\nrm -f log.txt\ntouch log.txt\n\n# 1. Start the server, sleep 100, in the background.\n\n# 2. Start every job in the background and keep the PIDs.\nfor task in "$@"; do\n  name=${task%:*}\n  code=${task#*:}\n  job "$name" "$code"\ndone\n\n# 3. Wait for each job and say how it ended.\nfailed=0\n\n# 4. Stop the server.\n\necho "Failed: $failed of $#"\necho "Started together: $(head -n $# log.txt | grep -c start)"\n',
    tests: [
      { name: "one works, one fails", args: ["wash:0", "cook:3"], stdout: "wash: ok\ncook: failed (3)\nServer: 143\nFailed: 1 of 2\nStarted together: 2" },
      { name: "four jobs", args: ["a:0", "b:1", "c:0", "d:42"], stdout: "a: ok\nb: failed (1)\nc: ok\nd: failed (42)\nServer: 143\nFailed: 2 of 4\nStarted together: 4" },
      { name: "a name with a space", args: ["feed the cat:0"], stdout: "feed the cat: ok\nServer: 143\nFailed: 0 of 1\nStarted together: 1" },
      { name: "no jobs", stdout: "Server: 143\nFailed: 0 of 0\nStarted together: 0" },
      { name: "the server is stopped with kill", contains: "(^|\\n)[^#\\n]*\\bkill\\s", hint: 'Save the PID with server=$! and stop it with kill "$server".' },
    ],
    hints: [
      'The server is sleep 100 & and then server=$! on the next line. In the loop, put & after job "$name" "$code", and then pids+=("$!"). Make the array before the loop with pids=().',
      'The second loop goes over the arguments again. Count with i to find the right PID: wait "${pids[$i]}", then code=$? straight away, before any other command changes it. At the end of the round, i=$((i + 1)).',
      'The server: kill "$server", then wait "$server" 2> /dev/null, then echo "Server: $?". In the second loop you need the name again: name=${task%:*}.',
    ],
    solution: '# One job: it works for a second and ends with the exit code $2.\njob() {\n  echo "start" >> log.txt\n  sleep 1\n  echo "end" >> log.txt\n  return "$2"\n}\nrm -f log.txt\ntouch log.txt\n\nsleep 100 &\nserver=$!\n\npids=()\nfor task in "$@"; do\n  name=${task%:*}\n  code=${task#*:}\n  job "$name" "$code" &\n  pids+=("$!")\ndone\n\nfailed=0\ni=0\nfor task in "$@"; do\n  name=${task%:*}\n  wait "${pids[$i]}"\n  code=$?\n  if [ "$code" -eq 0 ]; then\n    echo "$name: ok"\n  else\n    echo "$name: failed ($code)"\n    failed=$((failed + 1))\n  fi\n  i=$((i + 1))\ndone\n\nkill "$server"\nwait "$server" 2> /dev/null\necho "Server: $?"\n\necho "Failed: $failed of $#"\necho "Started together: $(head -n $# log.txt | grep -c start)"\n',
  },
  {
    id: "sh2-contact-cleaner",
    course: "shell-2",
    title: "Contact cleaner",
    level: 3,
    brief: [
      "This is a **project**: it combines *Changing text with sed*, *Arrays and string tricks*, *Options and usage messages* and *Safer scripts*.",
      "Your class phone list is a mess. Read lines of `name;phone;email` until the input ends. Skip blank lines and lines that start with `#`. Clean each contact:",
      "The **name** loses the spaces at its start and end, and every run of spaces inside becomes one. The **phone** keeps only its digits. The **email** loses every space and is turned into small letters.",
      "Keep each contact as `name | phone | email` in an **array**. Then print them, and last `Contacts: ` and how many there are.",
      "Options: `-d domain` keeps only the contacts whose email ends in `@domain` (capitals ignored). `-s` prints the contacts sorted by name. `-c` prints only the `Contacts:` line. A bad option or `-d` without a value prints a usage message to stderr and exits with 2.",
      { code: "Input:\n# name;phone;email\n  Ana   Reyes ; 0917-111-2222 ; Ana@Mail.com\nMika  Santos;(0918) 333 4444;mika@school.edu\nOutput (bash contacts.sh -d mail.com):\nAna Reyes | 09171112222 | ana@mail.com\nContacts: 1", lang: "shell" },
      { tip: "Start with `set -euo pipefail`. `IFS=';' read -r name phone email <<< \"$line\"` splits one line at the semicolons. Print the array only when it has items: `printf '%s\\n'` with an empty array still prints one empty line." },
    ],
    file: "contacts.sh",
    starter:
      "set -euo pipefail\n\ncount_only=no\nwhile getopts \"c\" opt; do\n  case \"$opt\" in\n    c) count_only=yes ;;\n  esac\ndone\nshift $((OPTIND - 1))\n# add -d domain, -s, and a usage message to stderr with exit 2\n\nrows=()\nwhile IFS= read -r line; do\n  # skip blank lines and # lines\n  # split the line, clean name, phone and email, check the domain\n  rows+=(\"$line\")\ndone\n\nif [ \"$count_only\" = no ] && [ \"${#rows[@]}\" -gt 0 ]; then\n  printf '%s\\n' \"${rows[@]}\"\nfi\necho \"Contacts: ${#rows[@]}\"\n",
    tests: [
      {
        name: "clean every contact",
        stdin: contactsInput,
        stdout: "Ana Reyes | 09171112222 | ana@mail.com\nMika Santos | 09183334444 | mika@school.edu\nJo Ann Lim | 09195556666 | jo@mail.com\nContacts: 3",
      },
      {
        name: "-s sorts by name",
        stdin: contactsInput,
        args: ["-s"],
        stdout: "Ana Reyes | 09171112222 | ana@mail.com\nJo Ann Lim | 09195556666 | jo@mail.com\nMika Santos | 09183334444 | mika@school.edu\nContacts: 3",
      },
      {
        name: "-d Mail.com -s",
        stdin: contactsInput,
        args: ["-d", "Mail.com", "-s"],
        stdout: "Ana Reyes | 09171112222 | ana@mail.com\nJo Ann Lim | 09195556666 | jo@mail.com\nContacts: 2",
      },
      { name: "-c with -d school.edu", stdin: contactsInput, args: ["-c", "-d", "school.edu"], stdout: "Contacts: 1" },
      { name: "a domain nobody has", stdin: contactsInput, args: ["-sd", "nowhere.org"], stdout: "Contacts: 0" },
      { name: "gmail.com is not mail.com", stdin: "Lee;1;lee@gmail.com\nBo;2;bo@mail.com\n", args: ["-d", "mail.com"], stdout: "Bo | 2 | bo@mail.com\nContacts: 1" },
      { name: "no input", stdin: "", stdout: "Contacts: 0" },
      { name: "strict mode", contains: "set\\s+-euo\\s+pipefail", hint: "Keep set -euo pipefail at the top of the script." },
      { name: "reads options with getopts", contains: "getopts\\s+[\"']?:?[dsc:]+", hint: "while getopts \":d:sc\" opt; do" },
      { name: "errors go to stderr", contains: ">&2", hint: "Print the usage message with echo \"Usage: ...\" >&2." },
      { name: "uses sed to clean", contains: "sed\\s", hint: "Clean the name and the phone with sed, for example sed 's/[^0-9]//g' for the digits." },
    ],
    hints: [
      "Options first: while getopts \":d:sc\" opt; with d) domain=${OPTARG,,} ;;, s) sorted=yes ;;, c) count_only=yes ;;, and \\?) and :) choices that echo to >&2 and exit 2.",
      "In the loop: case \"$line\" in \"\" | \"#\"*) continue ;; esac skips blank and # lines. IFS=';' read -r name phone email <<< \"$line\" splits it. name=$(echo \"$name\" | sed -E 's/^ +//; s/ +$//; s/ +/ /g') and phone=$(echo \"$phone\" | sed 's/[^0-9]//g').",
      "email=${email// /} drops the spaces and email=${email,,} makes small letters. For the domain: if [ -n \"$domain\" ], use case \"$email\" in *\"@$domain\") ;; *) continue ;; esac. At the end, printf '%s\\n' \"${rows[@]}\" | sort when -s was given.",
    ],
    solution:
      "set -euo pipefail\n\nusage() {\n  echo \"Usage: contacts.sh [-d domain] [-s] [-c]\" >&2\n}\n\ndomain=\"\"\nsorted=no\ncount_only=no\nwhile getopts \":d:sc\" opt; do\n  case \"$opt\" in\n    d) domain=${OPTARG,,} ;;\n    s) sorted=yes ;;\n    c) count_only=yes ;;\n    \\?) echo \"Unknown option: -$OPTARG\" >&2; usage; exit 2 ;;\n    :) echo \"-$OPTARG needs a value\" >&2; usage; exit 2 ;;\n  esac\ndone\nshift $((OPTIND - 1))\n\nrows=()\nwhile IFS= read -r line; do\n  case \"$line\" in\n    \"\" | \"#\"*) continue ;;\n  esac\n  IFS=';' read -r name phone email <<< \"$line\"\n  name=$(echo \"$name\" | sed -E 's/^ +//; s/ +$//; s/ +/ /g')\n  phone=$(echo \"$phone\" | sed 's/[^0-9]//g')\n  email=${email// /}\n  email=${email,,}\n  if [ -n \"$domain\" ]; then\n    case \"$email\" in\n      *\"@$domain\") ;;\n      *) continue ;;\n    esac\n  fi\n  rows+=(\"$name | $phone | $email\")\ndone\n\nif [ \"$count_only\" = no ] && [ \"${#rows[@]}\" -gt 0 ]; then\n  if [ \"$sorted\" = yes ]; then\n    printf '%s\\n' \"${rows[@]}\" | sort\n  else\n    printf '%s\\n' \"${rows[@]}\"\n  fi\nfi\necho \"Contacts: ${#rows[@]}\"\n",
  },
  {
    id: "sh2-tidy-inbox",
    course: "shell-2",
    title: "Tidy inbox",
    level: 2,
    brief: [
      "The starter builds a folder `inbox` with six files, two of them in `inbox/old stuff`. Nearly all the names have a **space** in them, so `for f in $(find ...)` will not work here.",
      "The word to look for is the first argument, or `rice` when there is none. Do these four things:",
      "1. Print `Files with <word>:`, then every `.txt` file that contains the word, sorted.",
      "2. Print `Words:`, then for each `.txt` file, sorted, its name **without the folder**, a colon and how many words it has: `calls.txt: 5`.",
      "3. Make a copy of every `.txt` file next to it, with `.bak` behind the name.",
      "4. Delete every `.tmp` file.",
      "The report at the end of the starter shows what is left.",
      {
        code: "Run:     bash tidy.sh\nOutput:\nFiles with rice:\ninbox/calls.txt\ninbox/shopping list.txt\nWords:\ncalls.txt: 5\nour trip.txt: 1\nshopping list.txt: 3\nIn the inbox now:\ninbox/calls.txt\ninbox/calls.txt.bak\ninbox/my cat.jpg\ninbox/old stuff/our trip.txt\ninbox/old stuff/our trip.txt.bak\ninbox/shopping list.txt\ninbox/shopping list.txt.bak",
        lang: "shell",
      },
      { tip: "`done | sort` sorts everything that a loop prints. In PocketCode, tap ✎ → **Run with arguments** to try another word." },
    ],
    file: "tidy.sh",
    starter: '# Build the inbox fresh on every run.\nrm -rf inbox\nmkdir -p "inbox/old stuff"\necho "rice and eggs" > "inbox/shopping list.txt"\necho "call Ana about the rice" > inbox/calls.txt\necho "sea" > "inbox/old stuff/our trip.txt"\necho "junk" > "inbox/draft 1.tmp"\necho "junk" > "inbox/old stuff/draft 2.tmp"\necho "photo" > "inbox/my cat.jpg"\n\nword=${1:-rice}\n\necho "Files with $word:"\n# 1. The .txt files with the word, sorted.\n\necho "Words:"\n# 2. Each .txt file without its folder, and how many words it has, sorted.\n\n# 3. A copy with .bak behind the name, for every .txt file.\n\n# 4. Delete the .tmp files.\n\n# The report: keep these lines at the end.\necho "In the inbox now:"\nfind inbox -type f | sort\n',
    tests: [
      { name: "no argument: rice", stdout: "Files with rice:\ninbox/calls.txt\ninbox/shopping list.txt\nWords:\ncalls.txt: 5\nour trip.txt: 1\nshopping list.txt: 3\nIn the inbox now:\ninbox/calls.txt\ninbox/calls.txt.bak\ninbox/my cat.jpg\ninbox/old stuff/our trip.txt\ninbox/old stuff/our trip.txt.bak\ninbox/shopping list.txt\ninbox/shopping list.txt.bak" },
      { name: "another word", args: ["sea"], stdout: "Files with sea:\ninbox/old stuff/our trip.txt\nWords:\ncalls.txt: 5\nour trip.txt: 1\nshopping list.txt: 3\nIn the inbox now:\ninbox/calls.txt\ninbox/calls.txt.bak\ninbox/my cat.jpg\ninbox/old stuff/our trip.txt\ninbox/old stuff/our trip.txt.bak\ninbox/shopping list.txt\ninbox/shopping list.txt.bak" },
      { name: "two words, in no file", args: ["rice cake"], stdout: "Files with rice cake:\nWords:\ncalls.txt: 5\nour trip.txt: 1\nshopping list.txt: 3\nIn the inbox now:\ninbox/calls.txt\ninbox/calls.txt.bak\ninbox/my cat.jpg\ninbox/old stuff/our trip.txt\ninbox/old stuff/our trip.txt.bak\ninbox/shopping list.txt\ninbox/shopping list.txt.bak" },
      { name: "lets find or xargs do the work", contains: "(^|\\n)[^#\\n]*(\\s-exec\\s|\\bxargs\\s)", hint: "Use find with -exec, or find -print0 | xargs -0, for at least one of the four jobs." },
    ],
    hints: [
      "Job 1: find inbox -name '*.txt' -print0 | xargs -0 grep -l \"$word\" | sort. Job 4 is the shortest: find inbox -name '*.tmp' -exec rm {} +.",
      "Job 2 needs a loop, because each file needs its name and its number: find inbox -name '*.txt' -print0 | while IFS= read -r -d '' f; do ... done | sort. The name without the folder is ${f##*/}, and wc -w < \"$f\" counts the words.",
      "In the loop: echo \"${f##*/}: $(wc -w < \"$f\")\". Job 3: find inbox -name '*.txt' -print0 | xargs -0 -I {} cp {} {}.bak.",
    ],
    solution: '# Build the inbox fresh on every run.\nrm -rf inbox\nmkdir -p "inbox/old stuff"\necho "rice and eggs" > "inbox/shopping list.txt"\necho "call Ana about the rice" > inbox/calls.txt\necho "sea" > "inbox/old stuff/our trip.txt"\necho "junk" > "inbox/draft 1.tmp"\necho "junk" > "inbox/old stuff/draft 2.tmp"\necho "photo" > "inbox/my cat.jpg"\n\nword=${1:-rice}\n\necho "Files with $word:"\nfind inbox -name \'*.txt\' -print0 | xargs -0 grep -l "$word" | sort\n\necho "Words:"\nfind inbox -name \'*.txt\' -print0 | while IFS= read -r -d \'\' f; do\n  echo "${f##*/}: $(wc -w < "$f")"\ndone | sort\n\nfind inbox -name \'*.txt\' -print0 | xargs -0 -I {} cp {} {}.bak\n\nfind inbox -name \'*.tmp\' -exec rm {} +\n\n# The report: keep these lines at the end.\necho "In the inbox now:"\nfind inbox -type f | sort\n',
  },
];
