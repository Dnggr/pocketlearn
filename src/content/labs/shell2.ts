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
];
