import type { Lab } from "../types";

// Every lab makes its own repository in the folder demo, next to the script, with its own name and
// email. GIT_CEILING_DIRECTORIES stops git using a repository around the lab folder when a step
// that makes or enters one is missing or wrong: a half-done script must never commit there.
const setup =
  "export GIT_PAGER=cat\nrm -rf demo\ngit init -q -b main demo\ncd demo\ngit config user.name \"Mika\"\ngit config user.email \"mika@example.com\"\n";

// The file must use this git command outside a comment.
const uses = (command: string) => `(^|\\n)[^#\\n]*\\bgit\\b[^#\\n]*\\b${command}\\b`;

const commitsStart =
  "export GIT_PAGER=cat\nexport GIT_CEILING_DIRECTORIES=\"$PWD\"   # git must not use a repository outside this folder\nname=${1:-Mika}\nmessage=${2:-Add the shopping list}\n\nrm -rf demo\nmkdir demo\ncd demo\necho \"eggs\" > list.txt\necho \"call Ana\" > todo.txt\necho \"not ready\" > draft.txt\n";
const commitsReport = "\n# The report: keep these lines at the end.\ngit log --format='%an: %s'\ngit status --short\n";

const menuStart =
  setup +
  "\n# Three commits.\necho \"kape 15\" > menu.txt\ngit add menu.txt\ngit commit -q -m \"Add the menu\"\nprintf 'kape 15\\ntea 10\\n' > menu.txt\ngit commit -q -am \"Add tea\"\nprintf 'kape 18\\ntea 10\\n' > menu.txt\ngit commit -q -am \"Raise the price of kape\"\n\n# Today's work, not in a commit yet, and some files nobody needs.\nprintf 'kape 18\\ntea 12\\n' > menu.txt\necho \"noise\" > debug.log\nmkdir tmp\necho \"old\" > tmp/old.txt\n\nback=${1:-2}\n";

const undoStart =
  setup +
  "\nmessage=${1:-Add the scores}\n\necho \"call Ana\" > notes.txt\ngit add notes.txt\ngit commit -q -m \"Add notes\"\n\necho \"knock knock\" > joke.txt\ngit add joke.txt\ngit commit -q -m \"Add a joke\"      # already shared with the team\n\necho \"Ben 12\" > score.txt\ngit add score.txt\ngit commit -q -m \"Ad teh scroes\"    # not shared yet\n\necho \"1234\" > password.txt\ngit add password.txt\necho \"asdfgh\" > notes.txt\n";
const undoReport =
  "\n# The report: keep these lines at the end.\necho \"Git follows:\"\ngit ls-files\necho \"Notes: $(cat notes.txt)\"\necho \"Status:\"\ngit status --short\necho \"History:\"\ngit log --format=%s\n";

const dishesStart = setup + "\necho \"kape\" > menu.txt\ngit add menu.txt\ngit commit -q -m \"Start the menu\"\n";
const dishesReport =
  "\n# The report: keep these lines at the end.\necho \"Menu:\"\ncat menu.txt\necho \"Branches:\"\ngit branch\necho \"History:\"\ngit log --format=%s\n";

const priceStart =
  setup +
  "\nprintf 'kape 15\\ntea 10\\n' > menu.txt\ngit add menu.txt\ngit commit -q -m \"Add the menu\"\n\ngit switch -q -c ana\nprintf 'kape 18\\ntea 10\\n' > menu.txt\ngit commit -q -am \"Ana: kape is 18\"\n\ngit switch -q main\nprintf 'kape 16\\ntea 10\\n' > menu.txt\ngit commit -q -am \"Mika: kape is 16\"\n\ndeal=${1:-stop}\n";
const priceReport =
  "\n# The report: keep these lines at the end.\necho \"Now:\"\ncat menu.txt\ngit status --short\necho \"Last commit: $(git log -1 --format=%s)\"\necho \"Parents: $(git log -1 --format=%p | wc -w)\"\n";

const phonesStart =
  "export GIT_PAGER=cat\nexport GIT_CEILING_DIRECTORIES=\"$PWD\"   # git must not use a repository outside this folder\nrm -rf demo\nmkdir demo\ncd demo\ntop=$PWD\n\n# The server, and Ana's repository with one commit.\ngit init -q --bare -b main server.git\ngit init -q -b main ana\ncd ana\ngit config user.name \"Ana\"\ngit config user.email \"ana@example.com\"\necho \"rice\" > list.txt\ngit add list.txt\ngit commit -q -m \"Start the list\"\n";
const phonesReport =
  "\n# The report: keep these lines at the end.\ncd \"$top\"\necho \"Ana's list:\"\ncat ana/list.txt\necho \"On the server:\"\ngit -C server.git log --format='%an: %s'\n";

const recipesStart =
  "export GIT_PAGER=cat\nexport GIT_CEILING_DIRECTORIES=\"$PWD\"   # git must not use a repository outside this folder\nrm -rf demo\nmkdir demo\ncd demo\ngit init -q --bare -b main server.git\ngit init -q -b main book\ncd book\ngit config user.name \"Mika\"\ngit config user.email \"mika@example.com\"\necho \"half a thought\" > idea.tmp\n";

const urgentStart =
  setup +
  "\n# The shop, in one commit.\necho \"kape 15\" > menu.txt\necho \"Open 8 to 5\" > hours.txt\ngit add .\ngit commit -q -m \"Open the shop\"\n\n# Your half-done work, a secret and two logs. Nothing of this is in a commit.\necho \"Sunday ?\" >> hours.txt\necho \"ask Ben about Sunday\" > plan.txt\necho \"TOKEN=abc123\" > .env\necho \"noise\" > debug.log\necho \"sold 40 cups\" > sales.log\n\nprice=${1:-18}\nnote=${2:-Sunday hours}\n";
const urgentReport =
  "\n# The report: keep these lines at the end.\necho \"Git follows:\"\ngit ls-files\necho \"The fix changed: $(git show --format= --name-only HEAD)\"\necho \"Hours: $(tail -n 1 hours.txt)\"\necho \"Status:\"\ngit status --short\necho \"Left in the stash: $(git stash list | wc -l)\"\necho \"History:\"\ngit log --format=%s\n";

const releaseStart =
  setup +
  "\n# main, and a branch with two commits of your own. Nobody else has the branch.\necho \"kape 15\" > menu.txt\ngit add menu.txt\ngit commit -q -m \"Start the menu\"\ngit switch -q -c fries\necho \"fries 20\" > fries.txt\ngit add fries.txt\ngit commit -q -m \"Add fries\"\necho \"fries 25\" > fries.txt\ngit commit -q -am \"Raise the price of fries\"\n\n# Meanwhile, on main.\ngit switch -q main\necho \"tea 10\" > tea.txt\ngit add tea.txt\ngit commit -q -m \"Add tea\"\n\nversion=${1:-1.0}\ndish=${2:-soup}\n";
const releaseReport =
  "\n# The report: keep these lines at the end.\necho \"Branches:\"\ngit branch\necho \"Tags:\"\ngit tag --format='%(refname:short) (%(objecttype)): %(contents:subject)'\necho \"New since v$version:\"\ngit log --format=%s \"v$version..main\"\necho \"History:\"\ngit log --format=%s\necho \"Merge commits: $(git log --merges --format=%s | wc -l)\"\n";

const detectiveStart =
  "\nbug=${1:-6}\ndish=${2:-halo-halo}\nline=${3:-2}\n\n# The history: ten commits by three people. In commit number $bug the total breaks.\necho 'echo $((15 * 5))' > total.sh\ni=0\nwhile read -r person message; do\n  i=$((i + 1))\n  echo \"$message\" >> diary.txt\n  case $i in\n    2) printf 'kape 15\\ntea 10\\nhalo-halo 60\\nturon 12\\n' > menu.txt ;;\n    4) printf 'kape 15\\ntea 12\\nhalo-halo 60\\nturon 12\\n' > menu.txt ;;\n    7) printf 'kape 15\\ntea 12\\nturon 12\\n' > menu.txt ;;\n    9) printf 'kape 15\\ntea 12\\nturon 14\\nsoup 40\\n' > menu.txt ;;\n  esac\n  if [ \"$i\" -eq \"$bug\" ]; then echo 'echo $((15 + 5))' > total.sh; fi\n  git add .\n  git -c user.name=\"$person\" commit -q -m \"$message\"\n  if [ \"$i\" -eq 1 ]; then git tag opened; fi\ndone << 'END'\nMika Open the shop\nMika Add the menu\nAna Plan the week\nBen Tea costs more now\nAna Clean the tables\nBen Write to the baker\nAna Make the menu shorter\nMika Count the cups\nBen Get ready for the rain\nAna Close for the holiday\nEND\n";
const detectiveReport =
  '\n# The report: keep these lines at the end.\necho "The total broke in: $broke"\necho "Line $line was last changed by: $who"\necho "$dish last came or went in: $gone"\necho "Now on: $(git branch --show-current)"\n';

export const gitLabs: Lab[] = [
  {
    id: "git-first-commits",
    course: "git",
    title: "First commits",
    level: 1,
    brief: [
      "The starter makes a folder `demo` with three files in it. Turn it into a repository and save **two** of them.",
      "1. Make the folder you are in a repository, with a first branch called `main`.",
      "2. Set the name for this repository to `$name` and the email to any address. Do not use `--global`.",
      "3. Commit `list.txt`, on its own, with the message in `$message`.",
      "4. Commit `todo.txt` with the message `Add the to-do list`.",
      "5. Leave `draft.txt` alone: it is not ready, so it must not be in a commit.",
      "The last two lines print the report: every commit as `name: message`, newest first, and then what is not saved.",
      { code: "Run:     bash commits.sh\nOutput:\nMika: Add the to-do list\nMika: Add the shopping list\n?? draft.txt", lang: "shell" },
      { tip: "The first argument is the name and the second is the message; without them the script uses Mika and Add the shopping list. In PocketCode, tap ✎ → **Run with arguments** to try others." },
    ],
    file: "commits.sh",
    starter:
      commitsStart +
      "\n# 1. Make this folder a repository with the branch main.\n\n# 2. Set user.name and user.email for this repository.\n\n# 3. Commit list.txt with the message in $message.\n\n# 4. Commit todo.txt with the message: Add the to-do list\n" +
      commitsReport,
    tests: [
      { name: "no arguments", stdout: "Mika: Add the to-do list\nMika: Add the shopping list\n?? draft.txt" },
      { name: "another name", args: ["Jo Ann"], stdout: "Jo Ann: Add the to-do list\nJo Ann: Add the shopping list\n?? draft.txt" },
      { name: "another message", args: ["Ben", "Buy eggs for Sunday"], stdout: "Ben: Add the to-do list\nBen: Buy eggs for Sunday\n?? draft.txt" },
      { name: "uses git commit", contains: uses("commit"), hint: "Save the files with git add and git commit -q -m." },
    ],
    hints: [
      "You are already inside the folder, so git init needs no folder name: git init -q -b main. Then git config user.name and git config user.email.",
      "Put double quotes round the variables, because a name or a message can have spaces: git config user.name \"$name\". Use git add list.txt and not git add . so only one file goes in.",
      "git add list.txt, then git commit -q -m \"$message\". Then the same two commands for todo.txt, with its own message.",
    ],
    solution:
      commitsStart +
      "\ngit init -q -b main\ngit config user.name \"$name\"\ngit config user.email \"$name@example.com\"\n\ngit add list.txt\ngit commit -q -m \"$message\"\n\ngit add todo.txt\ngit commit -q -m \"Add the to-do list\"\n" +
      commitsReport,
  },
  {
    id: "git-menu-history",
    course: "git",
    title: "Menu history",
    level: 2,
    brief: [
      "The starter makes a repository with three commits of `menu.txt`. After that, somebody changed the menu without a commit, and left a log file and a `tmp` folder.",
      "1. Make a `.gitignore` that hides every file ending in `.log` and the whole folder `tmp`. Commit **only** .gitignore, with the message `Ignore logs and tmp`. The change in menu.txt must stay out of it.",
      "2. Print `Back $back:` and then menu.txt as it was that many commits ago. `$back` is the first argument, or 2.",
      "3. Print `Changed:` and then the diff of what is not staged, from its line 6 on.",
      "4. Print `Status:` and the short status.",
      "5. Print `History:` and the first line of every commit message, newest first.",
      { code: "Run:     bash menu.sh\nOutput:\nBack 2:\nkape 15\ntea 10\nChanged:\n kape 18\n-tea 10\n+tea 12\nStatus:\n M menu.txt\nHistory:\nIgnore logs and tmp\nRaise the price of kape\nAdd tea\nAdd the menu", lang: "shell" },
      { tip: "Count from the newest commit: after step 1 that is `Ignore logs and tmp`, so one commit ago is `Raise the price of kape`." },
    ],
    file: "menu.sh",
    starter:
      menuStart +
      "\n# 1. Write .gitignore (two patterns) and commit only that file.\n\n# 2. The menu as it was $back commits ago.\necho \"Back $back:\"\n\n# 3. What changed but is not staged, from line 6 on.\necho \"Changed:\"\n\n# 4. The short status.\necho \"Status:\"\n\n# 5. The messages, newest first.\necho \"History:\"\n",
    tests: [
      {
        name: "two commits ago",
        stdout: "Back 2:\nkape 15\ntea 10\nChanged:\n kape 18\n-tea 10\n+tea 12\nStatus:\n M menu.txt\nHistory:\nIgnore logs and tmp\nRaise the price of kape\nAdd tea\nAdd the menu",
      },
      {
        name: "three commits ago",
        args: ["3"],
        stdout: "Back 3:\nkape 15\nChanged:\n kape 18\n-tea 10\n+tea 12\nStatus:\n M menu.txt\nHistory:\nIgnore logs and tmp\nRaise the price of kape\nAdd tea\nAdd the menu",
      },
      {
        name: "the last commit itself (0)",
        args: ["0"],
        stdout: "Back 0:\nkape 18\ntea 10\nChanged:\n kape 18\n-tea 10\n+tea 12\nStatus:\n M menu.txt\nHistory:\nIgnore logs and tmp\nRaise the price of kape\nAdd tea\nAdd the menu",
      },
      { name: "reads the old menu with git show", contains: uses("show"), hint: "git show \"HEAD~$back:menu.txt\" prints the old file." },
      { name: "uses git diff", contains: uses("diff"), hint: "git diff shows what is changed but not staged." },
    ],
    hints: [
      "A .gitignore is a normal text file with one pattern per line: *.log and tmp/. Two echo lines can write it, the first with > and the second with >>.",
      "git add .gitignore, then git commit -q -m \"Ignore logs and tmp\". Do not use -a or git add . here, because they would take menu.txt along.",
      "git show \"HEAD~$back:menu.txt\" prints the old menu, git diff | tail -n +6 the change, git status --short the status and git log --format=%s the messages.",
    ],
    solution:
      menuStart +
      "\necho \"*.log\" > .gitignore\necho \"tmp/\" >> .gitignore\ngit add .gitignore\ngit commit -q -m \"Ignore logs and tmp\"\n\necho \"Back $back:\"\ngit show \"HEAD~$back:menu.txt\"\n\necho \"Changed:\"\ngit diff | tail -n +6\n\necho \"Status:\"\ngit status --short\n\necho \"History:\"\ngit log --format=%s\n",
  },
  {
    id: "git-undo-desk",
    course: "git",
    title: "Undo desk",
    level: 2,
    brief: [
      "The starter makes a repository with **four mistakes** in it. Undo each one the right way, in this order:",
      "1. `password.txt` was staged by mistake. Take it out of the staging area. The file stays in the folder.",
      "2. Somebody's cat walked over the keyboard: `notes.txt` holds nonsense. Bring back the saved text.",
      "3. The message of the last commit is full of typing mistakes, and nobody has it yet. Change it to the text in `$message`.",
      "4. The commit **before** it, `Add a joke`, turned out to be a bad joke. The team already has it, so take it back without erasing it.",
      "The report at the end shows the files Git follows, the notes, the status and the history.",
      { code: "Run:     bash undo.sh\nOutput:\nGit follows:\nnotes.txt\nscore.txt\nNotes: call Ana\nStatus:\n?? password.txt\nHistory:\nRevert \"Add a joke\"\nAdd the scores\nAdd a joke\nAdd notes", lang: "shell" },
      { tip: "The order matters. `--amend` also saves everything that is staged, so if password.txt is still staged at step 3, your password lands in the commit." },
    ],
    file: "undo.sh",
    starter:
      undoStart +
      "\n# 1. Take password.txt out of the staging area.\n\n# 2. Bring back the saved notes.txt.\n\n# 3. Give the last commit the message in $message.\n\n# 4. Undo the commit before it, in a new commit.\n" +
      undoReport,
    tests: [
      { name: "all four undone", stdout: "Git follows:\nnotes.txt\nscore.txt\nNotes: call Ana\nStatus:\n?? password.txt\nHistory:\nRevert \"Add a joke\"\nAdd the scores\nAdd a joke\nAdd notes" },
      {
        name: "another message",
        args: ["Add the scores of Friday"],
        stdout: "Git follows:\nnotes.txt\nscore.txt\nNotes: call Ana\nStatus:\n?? password.txt\nHistory:\nRevert \"Add a joke\"\nAdd the scores of Friday\nAdd a joke\nAdd notes",
      },
      { name: "uses git restore", contains: uses("restore"), hint: "Steps 1 and 2 are both git restore, one with --staged and one without." },
      { name: "uses git revert", contains: uses("revert"), hint: "A shared commit is undone with git revert." },
    ],
    hints: [
      "Steps 1 and 2 use git restore, step 3 uses git commit, and step 4 uses git revert.",
      "git restore --staged password.txt touches only the staging area. git restore notes.txt touches the file. For step 3 use git commit -q --amend -m \"$message\".",
      "The last commit is HEAD, so the one before it is HEAD~1: git revert --no-edit HEAD~1 > /dev/null. Without --no-edit Git opens a text editor.",
    ],
    solution:
      undoStart +
      "\ngit restore --staged password.txt\ngit restore notes.txt\ngit commit -q --amend -m \"$message\"\ngit revert --no-edit HEAD~1 > /dev/null\n" +
      undoReport,
  },
  {
    id: "git-dish-branches",
    course: "git",
    title: "A branch for every dish",
    level: 2,
    brief: [
      "A small eatery adds dishes to its menu. Every new dish gets **its own branch**, so main always has a menu that works.",
      "The dishes are the arguments of the script. For each one, in order:",
      "1. Make a branch with the name of the dish and go to it.",
      "2. Print `Working on ` and the name of the branch you are on. Ask Git for the name.",
      "3. Add the dish as a new line at the end of `menu.txt` and commit it with the message `Add ` and the dish.",
      "4. Go back to main, merge the branch, and delete it.",
      "The report at the end prints the menu, the branches that are left and the history.",
      { code: "Run:     bash dishes.sh fries lumpia\nOutput:\nWorking on fries\nWorking on lumpia\nMenu:\nkape\nfries\nlumpia\nBranches:\n* main\nHistory:\nAdd lumpia\nAdd fries\nStart the menu", lang: "shell" },
      { tip: "`for dish in \"$@\"; do` goes through the arguments. A branch name cannot have a space in it, so every dish here is one word." },
    ],
    file: "dishes.sh",
    starter:
      dishesStart +
      "\nfor dish in \"$@\"; do\n  # 1. make the branch and go to it\n  # 2. print Working on and the branch\n  # 3. change menu.txt and commit\n  # 4. go back to main, merge, delete the branch\n  echo \"$dish\"\ndone\n" +
      dishesReport,
    tests: [
      { name: "two dishes", args: ["fries", "lumpia"], stdout: "Working on fries\nWorking on lumpia\nMenu:\nkape\nfries\nlumpia\nBranches:\n* main\nHistory:\nAdd lumpia\nAdd fries\nStart the menu" },
      { name: "one dish", args: ["halo-halo"], stdout: "Working on halo-halo\nMenu:\nkape\nhalo-halo\nBranches:\n* main\nHistory:\nAdd halo-halo\nStart the menu" },
      { name: "no dishes", stdout: "Menu:\nkape\nBranches:\n* main\nHistory:\nStart the menu" },
      {
        name: "four dishes",
        args: ["tea", "cake", "rice", "soup"],
        stdout: "Working on tea\nWorking on cake\nWorking on rice\nWorking on soup\nMenu:\nkape\ntea\ncake\nrice\nsoup\nBranches:\n* main\nHistory:\nAdd soup\nAdd rice\nAdd cake\nAdd tea\nStart the menu",
      },
      { name: "asks Git for the branch", contains: uses("(show-current|abbrev-ref|symbolic-ref)"), hint: "echo \"Working on $(git branch --show-current)\"" },
      { name: "uses git merge", contains: uses("merge"), hint: "Bring the branch into main with git merge -q \"$dish\"." },
    ],
    hints: [
      "git switch -q -c \"$dish\" makes the branch and goes to it, and git switch -q main goes back.",
      "echo \"Working on $(git branch --show-current)\" prints the branch. Then echo \"$dish\" >> menu.txt and git commit -q -am \"Add $dish\".",
      "After the commit: git switch -q main, then git merge -q \"$dish\", then git branch -q -d \"$dish\". Take out the starter's echo \"$dish\".",
    ],
    solution:
      dishesStart +
      "\nfor dish in \"$@\"; do\n  git switch -q -c \"$dish\"\n  echo \"Working on $(git branch --show-current)\"\n  echo \"$dish\" >> menu.txt\n  git commit -q -am \"Add $dish\"\n  git switch -q main\n  git merge -q \"$dish\"\n  git branch -q -d \"$dish\"\ndone\n" +
      dishesReport,
  },
  {
    id: "git-settle-price",
    course: "git",
    title: "Settle the price",
    level: 3,
    brief: [
      "On the branch `ana` kape costs 18, and on `main` it costs 16. The starter makes both branches and leaves you on main. Merge ana, and settle the conflict.",
      "1. Merge the branch `ana`. Git stops with a conflict; send its report to `/dev/null`.",
      "2. Print `Conflict:` and then the short status.",
      "3. `$deal` is the first argument. If it is `stop` (or there is no argument), stop the merge and put everything back as it was.",
      "4. Otherwise `$deal` is the price they agreed on. Make menu.txt hold `kape ` and that price, with `tea 10` as the second line, and finish the merge with the message `Merge ana: kape is ` and the price.",
      "The report at the end prints the menu, the status, the last commit, and how many **parents** that commit has. A merge commit has two.",
      { code: "Run:     bash price.sh 17\nOutput:\nConflict:\nUU menu.txt\nNow:\nkape 17\ntea 10\nLast commit: Merge ana: kape is 17\nParents: 2\n\nRun:     bash price.sh stop\nOutput:\nConflict:\nUU menu.txt\nNow:\nkape 16\ntea 10\nLast commit: Mika: kape is 16\nParents: 1", lang: "shell" },
      { tip: "In real life you open the file in the editor and take out the markers by hand. A script cannot look, so it writes the whole file again." },
    ],
    file: "price.sh",
    starter:
      priceStart +
      "\n# 1. Merge ana (send the report to /dev/null).\n\n# 2. Print Conflict: and the short status.\necho \"Conflict:\"\n\n# 3. and 4. stop the merge, or write the agreed menu and finish it.\nif [ \"$deal\" = \"stop\" ]; then\n  echo \"no deal\"\nelse\n  echo \"deal: $deal\"\nfi\n" +
      priceReport,
    tests: [
      { name: "a deal at 17", args: ["17"], stdout: "Conflict:\nUU menu.txt\nNow:\nkape 17\ntea 10\nLast commit: Merge ana: kape is 17\nParents: 2" },
      { name: "no deal", args: ["stop"], stdout: "Conflict:\nUU menu.txt\nNow:\nkape 16\ntea 10\nLast commit: Mika: kape is 16\nParents: 1" },
      { name: "Ana gets her price", args: ["18"], stdout: "Conflict:\nUU menu.txt\nNow:\nkape 18\ntea 10\nLast commit: Merge ana: kape is 18\nParents: 2" },
      { name: "no argument means stop", stdout: "Conflict:\nUU menu.txt\nNow:\nkape 16\ntea 10\nLast commit: Mika: kape is 16\nParents: 1" },
      { name: "uses git merge", contains: uses("merge"), hint: "Start with git merge -q ana > /dev/null." },
    ],
    hints: [
      "git merge -q ana > /dev/null starts the merge. The script goes on after it, even though Git found a conflict.",
      "To stop: git merge --abort. To settle: write the file again with echo \"kape $deal\" > menu.txt and echo \"tea 10\" >> menu.txt.",
      "After writing the file: git add menu.txt, then git commit -q -m \"Merge ana: kape is $deal\". Take out the two echo lines of the starter's if.",
    ],
    solution:
      priceStart +
      "\ngit merge -q ana > /dev/null\n\necho \"Conflict:\"\ngit status --short\n\nif [ \"$deal\" = \"stop\" ]; then\n  git merge --abort\nelse\n  echo \"kape $deal\" > menu.txt\n  echo \"tea 10\" >> menu.txt\n  git add menu.txt\n  git commit -q -m \"Merge ana: kape is $deal\"\nfi\n" +
      priceReport,
  },
  {
    id: "git-two-phones",
    course: "git",
    title: "Two phones, one list",
    level: 3,
    brief: [
      "Ana and Ben share a shopping list. The starter makes the **server** (the bare repository `server.git`) and Ana's repository `ana` with one commit. You start inside `ana`.",
      "1. Give the server, `../server.git`, the name `origin`, and push Ana's main to it.",
      "2. Go up to the folder demo, and clone the server into a folder called `ben`. Go in, and set the name to `Ben` with any email.",
      "3. The arguments are the things Ben wants. For each one, add a line to `list.txt` and make **one commit** with the message `Add ` and the thing. Then push them all.",
      "4. Go to Ana's folder and get Ben's work.",
      "The report at the end prints Ana's list, and the commits on the server with who made them.",
      { code: "Run:     bash share.sh eggs milk\nOutput:\nAna's list:\nrice\neggs\nmilk\nOn the server:\nBen: Add milk\nBen: Add eggs\nAna: Start the list", lang: "shell" },
      { tip: "`cd ..` goes up one folder, and `cd ../ana` goes up and into ana. Add `> /dev/null` after the first push: older versions of Git print a line there." },
    ],
    file: "share.sh",
    starter:
      phonesStart +
      "\n# 1. Name the server origin and push main (with -u).\n\n# 2. Clone the server into ben, go in, set Ben's name and email.\n\n# 3. One commit for each argument, then push.\nfor thing in \"$@\"; do\n  echo \"$thing\"\ndone\n\n# 4. Ana gets Ben's work.\n" +
      phonesReport,
    tests: [
      { name: "eggs and milk", args: ["eggs", "milk"], stdout: "Ana's list:\nrice\neggs\nmilk\nOn the server:\nBen: Add milk\nBen: Add eggs\nAna: Start the list" },
      { name: "a thing with a space", args: ["brown sugar"], stdout: "Ana's list:\nrice\nbrown sugar\nOn the server:\nBen: Add brown sugar\nAna: Start the list" },
      { name: "Ben wants nothing", stdout: "Ana's list:\nrice\nOn the server:\nAna: Start the list" },
      { name: "uses git push", contains: uses("push"), hint: "Send commits to the server with git push." },
      { name: "uses git clone", contains: uses("clone"), hint: "Ben's copy is made with git clone -q server.git ben." },
    ],
    hints: [
      "git remote add origin ../server.git, then git push -q -u origin main > /dev/null. Now cd .. and git clone -q server.git ben.",
      "Inside ben: git config user.name \"Ben\" and git config user.email \"ben@example.com\". In the loop: echo \"$thing\" >> list.txt, then git commit -q -am \"Add $thing\".",
      "After done: git push -q. Then cd ../ana and git pull -q. Take out the starter's echo \"$thing\".",
    ],
    solution:
      phonesStart +
      "\ngit remote add origin ../server.git\ngit push -q -u origin main > /dev/null\n\ncd ..\ngit clone -q server.git ben\ncd ben\ngit config user.name \"Ben\"\ngit config user.email \"ben@example.com\"\n\nfor thing in \"$@\"; do\n  echo \"$thing\" >> list.txt\n  git commit -q -am \"Add $thing\"\ndone\ngit push -q\n\ncd ../ana\ngit pull -q\n" +
      phonesReport,
  },
  {
    id: "git-urgent-fix",
    course: "git",
    title: "Urgent fix",
    level: 2,
    brief: [
      "You are working on the Sunday hours when the price of kape must change at once. The folder also holds a secret and some logs. The starter makes all of this.",
      "1. Write a `.gitignore` that hides `.env` and every `.log` file **except** `sales.log`. Commit `.gitignore` and `sales.log` together, with the message `Ignore secrets and logs`. Your half-done work must stay out of it.",
      "2. Put your half-done work in the stash, the **new** file plan.txt too, with the message in `$note`.",
      "3. Print `In the stash:` and then the list of stashes.",
      "4. Write `kape ` and the price in `$price` to menu.txt, and commit it with the message `Kape is ` and the price.",
      "5. Take your half-done work back.",
      "The report at the end shows what Git follows, which file the fix changed, and what is not saved yet.",
      { code: "Run:     bash urgent.sh 18\nOutput:\nIn the stash:\nstash@{0}: On main: Sunday hours\nGit follows:\n.gitignore\nhours.txt\nmenu.txt\nsales.log\nThe fix changed: menu.txt\nHours: Sunday ?\nStatus:\n M hours.txt\n?? plan.txt\nLeft in the stash: 0\nHistory:\nKape is 18\nIgnore secrets and logs\nOpen the shop", lang: "shell" },
      { tip: 'In PocketCode, tap ✎ → **Run with arguments** to try another price, and another message in quotes: `20 "half a day"`.' },
    ],
    file: "urgent.sh",
    starter: urgentStart + '\n# 1. Write .gitignore (three lines), and commit it together with sales.log.\n\n# 2. Put the half-done work in the stash, new files too.\n\n# 3. Show the list.\necho "In the stash:"\n\n# 4. Fix the price in a commit of its own.\n\n# 5. Take your work back.\n' + urgentReport,
    tests: [
      { name: "kape is 18", args: ["18"], stdout: "In the stash:\nstash@{0}: On main: Sunday hours\nGit follows:\n.gitignore\nhours.txt\nmenu.txt\nsales.log\nThe fix changed: menu.txt\nHours: Sunday ?\nStatus:\n M hours.txt\n?? plan.txt\nLeft in the stash: 0\nHistory:\nKape is 18\nIgnore secrets and logs\nOpen the shop" },
      { name: "no arguments", stdout: "In the stash:\nstash@{0}: On main: Sunday hours\nGit follows:\n.gitignore\nhours.txt\nmenu.txt\nsales.log\nThe fix changed: menu.txt\nHours: Sunday ?\nStatus:\n M hours.txt\n?? plan.txt\nLeft in the stash: 0\nHistory:\nKape is 18\nIgnore secrets and logs\nOpen the shop" },
      { name: "another price and message", args: ["20", "half a day"], stdout: "In the stash:\nstash@{0}: On main: half a day\nGit follows:\n.gitignore\nhours.txt\nmenu.txt\nsales.log\nThe fix changed: menu.txt\nHours: Sunday ?\nStatus:\n M hours.txt\n?? plan.txt\nLeft in the stash: 0\nHistory:\nKape is 20\nIgnore secrets and logs\nOpen the shop" },
      { name: "uses git stash", contains: uses("stash"), hint: 'Put the work aside with git stash push -q -u -m "$note".' },
    ],
    hints: [
      "printf '*.log\\n!sales.log\\n.env\\n' > .gitignore writes three lines. The exception must come after *.log. Then git add .gitignore sales.log, and commit without -a, because -a would take hours.txt along.",
      'git stash push -q -u -m "$note" puts everything aside. The -u is for plan.txt, which Git does not follow yet. git stash list shows it.',
      'Now the folder is clean: echo "kape $price" > menu.txt, then git commit -q -am "Kape is $price". At the end, git stash pop -q brings hours.txt and plan.txt back.',
    ],
    solution: urgentStart + '\nprintf \'*.log\\n!sales.log\\n.env\\n\' > .gitignore\ngit add .gitignore sales.log\ngit commit -q -m "Ignore secrets and logs"\n\ngit stash push -q -u -m "$note"\necho "In the stash:"\ngit stash list\n\necho "kape $price" > menu.txt\ngit commit -q -am "Kape is $price"\n\ngit stash pop -q\n' + urgentReport,
  },
  {
    id: "git-release-day",
    course: "git",
    title: "Release day",
    level: 2,
    brief: [
      "Your branch `fries` is ready, and nobody else has it yet. In the meantime main got a new commit. The starter makes both branches and leaves you on main. Bring fries in with a **straight history**, and release it.",
      "1. Put the commits of `fries` on top of the newest main with a rebase.",
      "2. Merge fries into main. It must be a fast-forward, so there is no merge commit. Then delete the branch.",
      "3. Make an **annotated** tag called `v` plus the version in `$version`, with the message `Menu ` and the version.",
      "4. Work goes on: write any text to a new file for the dish in `$dish`, like `soup.txt`, and commit it with the message `Add ` and the dish. This commit is **not** part of the release.",
      "The report shows the branches, the tag, what is new since the tag, and the history.",
      { code: "Run:     bash release.sh 1.0 soup\nOutput:\nBranches:\n* main\nTags:\nv1.0 (tag): Menu 1.0\nNew since v1.0:\nAdd soup\nHistory:\nAdd soup\nRaise the price of fries\nAdd fries\nAdd tea\nStart the menu\nMerge commits: 0", lang: "shell" },
      { tip: "In the report, `(tag)` stands behind an annotated tag. A tag without `-a` would show `(commit)`." },
    ],
    file: "release.sh",
    starter: releaseStart + "\n# 1. Go to fries and rebase it on main.\n\n# 2. Go back to main, merge fries, delete the branch.\n\n# 3. Tag the release: v$version, with the message Menu $version.\n\n# 4. The next dish: a new file and a commit.\n" + releaseReport,
    tests: [
      { name: "version 1.0, then soup", args: ["1.0", "soup"], stdout: "Branches:\n* main\nTags:\nv1.0 (tag): Menu 1.0\nNew since v1.0:\nAdd soup\nHistory:\nAdd soup\nRaise the price of fries\nAdd fries\nAdd tea\nStart the menu\nMerge commits: 0" },
      { name: "no arguments", stdout: "Branches:\n* main\nTags:\nv1.0 (tag): Menu 1.0\nNew since v1.0:\nAdd soup\nHistory:\nAdd soup\nRaise the price of fries\nAdd fries\nAdd tea\nStart the menu\nMerge commits: 0" },
      { name: "version 2.3, then turon", args: ["2.3", "turon"], stdout: "Branches:\n* main\nTags:\nv2.3 (tag): Menu 2.3\nNew since v2.3:\nAdd turon\nHistory:\nAdd turon\nRaise the price of fries\nAdd fries\nAdd tea\nStart the menu\nMerge commits: 0" },
      { name: "uses git rebase", contains: uses("rebase"), hint: "On the branch fries, run git rebase -q main." },
    ],
    hints: [
      "A rebase changes the branch you are on. So git switch -q fries first, then git rebase -q main.",
      'Back on main, git merge -q fries only moves main forward. Then git branch -q -d fries. The tag is git tag -a "v$version" -m "Menu $version".',
      'After the tag: echo "$dish 30" > "$dish.txt", then git add "$dish.txt" and git commit -q -m "Add $dish".',
    ],
    solution: releaseStart + '\ngit switch -q fries\ngit rebase -q main\n\ngit switch -q main\ngit merge -q fries\ngit branch -q -d fries\n\ngit tag -a "v$version" -m "Menu $version"\n\necho "$dish 30" > "$dish.txt"\ngit add "$dish.txt"\ngit commit -q -m "Add $dish"\n' + releaseReport,
  },
  {
    id: "git-recipe-book",
    course: "git",
    title: "Recipe book",
    level: 3,
    brief: [
      "A project that combines the whole course: commits, history, .gitignore, revert, branches and a server.",
      "Mika keeps a **recipe book** in Git, one text file for each dish. The starter makes the server `server.git` and the empty repository `book`, and puts you inside `book`.",
      "1. Ignore every file that ends in `.tmp`. Commit the .gitignore on main with the message `Ignore temporary files`.",
      "2. Read lines until the input ends. The first word is the dish, the rest is what goes in it, like `adobo chicken, soy sauce`. Skip blank lines.",
      "3. For each line, make a branch with the name of the dish. Write what goes in it to the dish's file, like `adobo.txt`, and commit it. The message is `Add adobo` when the file is new, and `Update adobo` when it was there already. Then merge the branch into main and delete it.",
      "4. If the first argument is `undo` and at least one line was read, take back the last commit without erasing it.",
      "5. Push main to the server, and clone the server into a folder `friend` next to `book`.",
      "6. Print the report **from the friend's copy**: `Recipes: ` and how many, then every recipe as `dish: what goes in it` in alphabetical order, then `History:` and the messages, **oldest first**.",
      { code: "Run:     bash recipes.sh\nInput:\nsinigang pork, tamarind\nadobo chicken\nadobo chicken, soy sauce\nOutput:\nRecipes: 2\nadobo: chicken, soy sauce\nsinigang: pork, tamarind\nHistory:\nIgnore temporary files\nAdd sinigang\nAdd adobo\nUpdate adobo", lang: "shell" },
      { tip: "`read -r dish text` puts the first word in dish and the rest in text. `git ls-files '*.txt'` lists the .txt files Git follows, in order. In PocketCode, send the lines, then tap End." },
    ],
    file: "recipes.sh",
    starter:
      recipesStart +
      "\n# 1. Ignore *.tmp and commit .gitignore.\n\n# 2. and 3. One branch and one commit for each line.\ncount=0\nwhile read -r dish text; do\n  if [ \"$dish\" != \"\" ]; then\n    count=$((count + 1))\n    # is \"$dish.txt\" new (Add) or not (Update)?\n    # branch, write the file, commit, back to main, merge, delete\n  fi\ndone\n\n# 4. If $1 is undo and count is not 0, take back the last commit.\n\n# 5. Push main to ../server.git, then clone it into ../friend.\n\n# 6. The report, from inside friend.\necho \"Recipes: 0\"\necho \"History:\"\n",
    tests: [
      {
        name: "two dishes, one of them updated",
        stdin: "sinigang pork, tamarind\nadobo chicken\nadobo chicken, soy sauce\n",
        stdout: "Recipes: 2\nadobo: chicken, soy sauce\nsinigang: pork, tamarind\nHistory:\nIgnore temporary files\nAdd sinigang\nAdd adobo\nUpdate adobo",
      },
      {
        name: "undo an update",
        stdin: "adobo chicken\nadobo chocolate\n",
        args: ["undo"],
        stdout: "Recipes: 1\nadobo: chicken\nHistory:\nIgnore temporary files\nAdd adobo\nUpdate adobo\nRevert \"Update adobo\"",
      },
      {
        name: "undo a new dish",
        stdin: "turon banana, sugar\n\nsoup stones\n",
        args: ["undo"],
        stdout: "Recipes: 1\nturon: banana, sugar\nHistory:\nIgnore temporary files\nAdd turon\nAdd soup\nRevert \"Add soup\"",
      },
      { name: "undo with nothing to undo", stdin: "", args: ["undo"], stdout: "Recipes: 0\nHistory:\nIgnore temporary files" },
      { name: "no recipes", stdin: "\n\n", stdout: "Recipes: 0\nHistory:\nIgnore temporary files" },
      { name: "merges branches", contains: uses("merge"), hint: "Give each recipe its own branch and bring it in with git merge." },
      { name: "clones the server", contains: uses("clone"), hint: "The report comes from a copy made with git clone -q server.git friend." },
    ],
    hints: [
      "Before you make the branch, set word=Add, and if [ -f \"$dish.txt\" ] set word=Update. Then git switch -q -c \"$dish\", echo \"$text\" > \"$dish.txt\", git add \"$dish.txt\" and git commit -q -m \"$word $dish\".",
      "After the commit: git switch -q main, git merge -q \"$dish\", git branch -q -d \"$dish\". For step 4: if [ \"$1\" = \"undo\" ] && [ \"$count\" -gt 0 ], then git revert --no-edit HEAD > /dev/null. For step 5: git remote add origin ../server.git, git push -q -u origin main > /dev/null, cd .., git clone -q server.git friend, cd friend.",
      "The report: echo \"Recipes: $(git ls-files '*.txt' | wc -l)\". Then for file in $(git ls-files '*.txt'); do echo \"${file%.txt}: $(cat \"$file\")\"; done, where ${file%.txt} is the name without .txt. Last, git log --reverse --format=%s.",
    ],
    solution:
      recipesStart +
      "\necho \"*.tmp\" > .gitignore\ngit add .gitignore\ngit commit -q -m \"Ignore temporary files\"\n\ncount=0\nwhile read -r dish text; do\n  if [ \"$dish\" != \"\" ]; then\n    count=$((count + 1))\n    word=Add\n    if [ -f \"$dish.txt\" ]; then\n      word=Update\n    fi\n    git switch -q -c \"$dish\"\n    echo \"$text\" > \"$dish.txt\"\n    git add \"$dish.txt\"\n    git commit -q -m \"$word $dish\"\n    git switch -q main\n    git merge -q \"$dish\"\n    git branch -q -d \"$dish\"\n  fi\ndone\n\nif [ \"$1\" = \"undo\" ] && [ \"$count\" -gt 0 ]; then\n  git revert --no-edit HEAD > /dev/null\nfi\n\ngit remote add origin ../server.git\ngit push -q -u origin main > /dev/null\ncd ..\ngit clone -q server.git friend\ncd friend\n\necho \"Recipes: $(git ls-files '*.txt' | wc -l)\"\nfor file in $(git ls-files '*.txt'); do\n  echo \"${file%.txt}: $(cat \"$file\")\"\ndone\necho \"History:\"\ngit log --reverse --format=%s\n",
  },
  {
    id: "git-price-detective",
    course: "git",
    title: "Price detective",
    level: 2,
    brief: [
      "`bash total.sh` should print the price of five kape, **75**. In the first commit, with the tag `opened`, it did. Now it prints 20. The starter builds the ten commits in between. Let Git answer three questions:",
      "1. Which commit broke the total? Use **`git bisect`** with a `run`, between `HEAD` and `opened`, and put the message of the commit into `broke`. Go back to main afterwards.",
      "2. Who last changed line number `$line` of `menu.txt`, and in which commit? Use **`git blame`**, and put the name and the message into `who`, like this: `Ben: Tea costs more now`.",
      "3. Which commit was the last to add `$dish` to the files or take it away? Use **`git log -S`**, and put its message into `gone`.",
      {
        code: "Run:     bash detective.sh\nOutput:\nThe total broke in: Write to the baker\nLine 2 was last changed by: Ben: Tea costs more now\nhalo-halo last came or went in: Make the menu shorter\nNow on: main",
        lang: "shell",
      },
      { tip: "The three arguments are the number of the commit that breaks the total (2 to 10), a dish and a line number. In PocketCode, tap ✎ → **Run with arguments** and try `9 soup 3`." },
    ],
    file: "detective.sh",
    starter: setup + detectiveStart + "\n# 1. Bisect between HEAD and opened. Hide what it prints with > /dev/null 2>&1.\nbroke=\"?\"\n\n# 2. The commit that last changed line $line of menu.txt.\nwho=\"?\"\n\n# 3. The newest commit that added or removed $dish.\ngone=\"?\"\n" + detectiveReport,
    tests: [
      { name: "no arguments", stdout: "The total broke in: Write to the baker\nLine 2 was last changed by: Ben: Tea costs more now\nhalo-halo last came or went in: Make the menu shorter\nNow on: main" },
      { name: "another bug, dish and line", args: ["9", "soup", "3"], stdout: "The total broke in: Get ready for the rain\nLine 3 was last changed by: Ben: Get ready for the rain\nsoup last came or went in: Get ready for the rain\nNow on: main" },
      { name: "broken in the second commit", args: ["2", "kape", "1"], stdout: "The total broke in: Add the menu\nLine 1 was last changed by: Mika: Add the menu\nkape last came or went in: Add the menu\nNow on: main" },
      { name: "broken in the last commit", args: ["10", "tea", "4"], stdout: "The total broke in: Close for the holiday\nLine 4 was last changed by: Ben: Get ready for the rain\ntea last came or went in: Add the menu\nNow on: main" },
      { name: "uses git bisect", contains: uses("bisect"), hint: "Start with git bisect start HEAD opened, then git bisect run and the test." },
      { name: "uses git blame", contains: uses("blame"), hint: 'git blame -s -L "$line,$line" menu.txt prints one line that begins with the id of the commit.' },
    ],
    hints: [
      "The test for bisect is one command that fails when the total is wrong: sh -c 'test \"$(bash total.sh)\" = 75'. After the run, git show -s --format=%s refs/bisect/bad prints the message. Then git bisect reset.",
      "blame prints the id of the commit at the start of the line. Cut it off with cut -d' ' -f1 and give it to git show -s --format='%an: %s'. In %an is the name and in %s the message.",
      "id=$(git blame -s -L \"$line,$line\" menu.txt | cut -d' ' -f1), then who=$(git show -s --format='%an: %s' \"$id\"). The last one is a single line: gone=$(git log -1 -S\"$dish\" --format=%s -- menu.txt).",
    ],
    solution: setup + detectiveStart + "\ngit bisect start HEAD opened > /dev/null 2>&1\ngit bisect run sh -c 'test \"$(bash total.sh)\" = 75' > /dev/null 2>&1\nbroke=$(git show -s --format=%s refs/bisect/bad)\ngit bisect reset > /dev/null 2>&1\n\nid=$(git blame -s -L \"$line,$line\" menu.txt | cut -d' ' -f1)\nwho=$(git show -s --format='%an: %s' \"$id\")\n\ngone=$(git log -1 -S\"$dish\" --format=%s -- menu.txt)\n" + detectiveReport,
  },
];
