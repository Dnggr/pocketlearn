import type { InterviewQuestion } from "../types";

export const sql2Interview: InterviewQuestion[] = [
  {
    id: "above-average",
    level: 1,
    lesson: "subqueries",
    q: "You want the players who scored more than the average. Why does this fail with *misuse of aggregate function AVG()*, and how would you fix it?",
    code: {
      code: "SELECT name, points\nFROM players\nWHERE points > AVG(points);",
      lang: "sql",
    },
    listen: [
      "WHERE looks at one row at a time",
      "An aggregate such as AVG needs all the rows at once",
      "A **subquery** works out the average first: `(SELECT AVG(points) FROM players)`",
      "A subquery that gives one value can go wherever a value can",
    ],
    answer: [
      "WHERE decides about **one row at a time**: keep this row or not. AVG needs **all** the rows before it has an answer, so it cannot be worked out inside a WHERE, and SQLite refuses it.",
      "The fix is to ask the other question first, in a **subquery**: a whole SELECT in brackets. SQLite runs it once, and its one value takes its place:",
      {
        code: "SELECT name, points\nFROM players\nWHERE points >\n  (SELECT AVG(points) FROM players)\nORDER BY points DESC;",
        lang: "sql",
      },
      "With the players from the lesson, the inner query gives 66 / 6 = 11, so the outer one reads as `WHERE points > 11` and shows Cy 20, Dina 15 and Ana 12.",
    ],
    trap: "Reaching for HAVING: `HAVING points > AVG(points)`. HAVING is for filtering groups after a GROUP BY. The question needs one number from the whole table first, and that is what a subquery gives.",
    followUp: {
      q: "How would you find the player with the most points, keeping ties?",
      answer: "`WHERE points = (SELECT MAX(points) FROM players)`. Every player who shares the top score is kept, where `ORDER BY points DESC LIMIT 1` would quietly keep only one of them.",
    },
  },
  {
    id: "average-with-null",
    level: 1,
    lesson: "null-values",
    q: "The scores are Ana 80, Ben NULL (he missed the test), Cy 60 and Dina 100. What do these give, and which one is right?",
    code: {
      code: "SELECT AVG(score),\n  AVG(COALESCE(score, 0))\nFROM students;",
      lang: "sql",
    },
    listen: [
      "AVG skips NULL: (80 + 60 + 100) / 3 = 80.0",
      "**COALESCE** gives the first value that is not NULL, so Ben counts as 0: 240 / 4 = 60.0",
      "Which is right depends on what NULL means here: unknown, or zero",
    ],
    answer: [
      "The first gives `80.0` and the second `60.0`.",
      "Every aggregate **skips NULL**, so `AVG(score)` adds the three known scores, 240, and divides by 3. Ben is left out, not counted as 0. **COALESCE** gives the first value in its list that is not NULL, so `COALESCE(score, 0)` turns Ben's NULL into 0, and that AVG divides 240 by 4.",
      "Neither is wrong; they answer different questions. If NULL means *we don't know yet*, 80 is the fair average of the tests that were marked. If a missed test counts as zero, 60 is right. SQLite cannot know which one I mean, so I decide and write it down in the query.",
    ],
    trap: "Saying the average is 60 because there are four students. AVG never sees Ben's row as a 0; it skips it.",
    followUp: {
      q: "What is `score + 5` for Ben?",
      answer: "NULL. Any sum with NULL in it is NULL, because unknown plus 5 is still unknown. `COALESCE(score, 0) + 5` gives 5.",
    },
  },
  {
    id: "case-wrong-order",
    level: 1,
    lesson: "case-expressions",
    q: "Ana scored 92, but this gives her a C. Spot the bug.",
    code: {
      code: "SELECT name,\n  CASE\n    WHEN score >= 60 THEN 'C'\n    WHEN score >= 70 THEN 'B'\n    WHEN score >= 80 THEN 'A'\n    ELSE 'F'\n  END AS grade\nFROM results;",
      lang: "sql",
    },
    listen: [
      "CASE goes through the WHENs from the top",
      "It gives the value of the **first** WHEN that is true and stops",
      "92 >= 60 is true, so every pass is a C",
      "Put the biggest limit first",
    ],
    answer: [
      "**CASE** checks its WHENs from the top, and gives the value next to the **first** one that is true. 92 is at least 60, so the first WHEN already matches and she gets C; the B and A lines are never reached for anyone. Everybody who passes gets a C, and only Cy, with 58, gets F.",
      "The fix is to put the biggest limit first:",
      {
        code: "CASE\n  WHEN score >= 80 THEN 'A'\n  WHEN score >= 70 THEN 'B'\n  WHEN score >= 60 THEN 'C'\n  ELSE 'F'\nEND",
        lang: "sql",
      },
    ],
    trap: "Saying CASE picks the WHEN that fits best. It does no comparing between WHENs at all: the first true one wins, so the order is the logic.",
    followUp: {
      q: "What does a row get if no WHEN matches and there is no ELSE?",
      answer: "NULL. ELSE is the catch-all; without it, the rows nobody planned for quietly come out empty.",
    },
  },
  {
    id: "equals-vs-in",
    level: 2,
    lesson: "subqueries",
    q: "Red and Green are both Manila teams, but this only shows the Red players. Why is there no error?",
    code: {
      code: "SELECT name FROM players\nWHERE team = (SELECT name FROM teams\n              WHERE city = 'Manila');",
      lang: "sql",
    },
    listen: [
      "The subquery gives two rows, Red and Green",
      "After `=` SQLite expects one value, and quietly uses the first row",
      "A subquery that gives a **list** goes after **IN**",
      "Other databases stop with an error instead",
    ],
    answer: [
      "The inner query gives **two rows**: Red and Green. After `=`, a subquery must give one value. SQLite does not complain; it quietly takes the **first row**, Red, and the query becomes `WHERE team = 'Red'`. So Ana and Cy show up, and Eli and Fay from Green are lost without a word.",
      "When the answer is a list, the subquery goes after **IN**:",
      {
        code: "SELECT name FROM players\nWHERE team IN (SELECT name FROM teams\n               WHERE city = 'Manila');",
        lang: "sql",
      },
      "Now it shows Ana, Cy, Eli and Fay. Databases such as PostgreSQL stop with an error when a subquery after `=` gives more than one row, which is safer; SQLite leaves it to me.",
    ],
    trap: "Saying the query is right and the data must be wrong. The query runs, which is exactly why this bug is easy to miss.",
  },
  {
    id: "count-with-case",
    level: 2,
    lesson: "case-expressions",
    q: "In one query, with one row of output, how would you count how many students passed (60 or more) and how many failed?",
    listen: [
      "A plain WHERE can only keep one of the two groups",
      "Put a CASE inside SUM: 1 for a row that counts, 0 for one that does not",
      "One SUM per thing you count",
      "`COUNT(CASE WHEN ... THEN 1 END)` also works, because COUNT skips NULL",
    ],
    answer: [
      "WHERE would keep only the passes or only the fails, so I count inside the aggregate instead. A **CASE** gives 1 for a row that counts and 0 for one that does not, and SUM adds them up:",
      {
        code: "SELECT\n  SUM(CASE WHEN score >= 60\n      THEN 1 ELSE 0 END) AS passed,\n  SUM(CASE WHEN score < 60\n      THEN 1 ELSE 0 END) AS failed\nFROM results;",
        lang: "sql",
      },
      "With the lesson's five results that gives `4 | 1`. CASE can go anywhere a value can, and inside SUM it turns *count the rows where...* into adding up ones.",
      "Another way is `COUNT(CASE WHEN score >= 60 THEN 1 END)`: with no ELSE, a failing row gets NULL, and COUNT skips NULL.",
    ],
    trap: "Running two queries with two WHEREs. It works, but the question asked for one row, and two queries read the table twice.",
    followUp: {
      q: "How would you get one row per result, pass and retake, with a count each?",
      answer: "Name the CASE with AS and group by it: `SELECT CASE WHEN score >= 70 THEN 'pass' ELSE 'retake' END AS result, COUNT(*) FROM results GROUP BY result;`",
    },
  },
  {
    id: "left-join-where",
    level: 2,
    lesson: "left-join",
    q: "You want **every** student, with the Chess club (id 1) shown for those in it. Why does this give only Ana?",
    code: {
      code: "SELECT s.name, m.club_id\nFROM students s\nLEFT JOIN members m\n  ON m.student_id = s.id\nWHERE m.club_id = 1;",
      lang: "sql",
    },
    listen: [
      "The LEFT JOIN keeps every student, with NULL where there is no match",
      "WHERE runs after the join, and `NULL = 1` is not true",
      "So the WHERE drops the NULL rows again and undoes the LEFT",
      "Move the condition into the ON",
    ],
    answer: [
      "The LEFT JOIN does its job: every student is kept, and the ones with no match get NULL. But **WHERE runs after the join**. For a row where `m.club_id` is NULL, `NULL = 1` is not true, so WHERE drops it. Ben's Drama row and Dina's Robotics row are dropped too, because their club_id is not 1. Only Ana's Chess row is left, and the LEFT has been quietly undone.",
      "The condition belongs in the **ON**, where it decides which members count as a match, not which students are shown:",
      {
        code: "SELECT s.name, m.club_id\nFROM students s\nLEFT JOIN members m\n  ON m.student_id = s.id\n AND m.club_id = 1;",
        lang: "sql",
      },
      "Now it gives Ana 1, and Ben, Cy and Dina with NULL.",
    ],
    trap: "Saying LEFT JOIN is broken, or switching to a plain JOIN. A plain JOIN would give the same single row; the fix is where the condition sits.",
    followUp: {
      q: "When is a WHERE on the right table what you want?",
      answer: "When you are looking for the missing rows: `WHERE m.student_id IS NULL` after a LEFT JOIN keeps exactly the students who have no club, here Cy.",
    },
  },
  {
    id: "left-join-count",
    level: 2,
    lesson: "left-join",
    q: "Nobody has joined Music, but this says Music has 1 member. Why, and what is the fix?",
    code: {
      code: "SELECT clubs.name, COUNT(*)\nFROM clubs\nLEFT JOIN members\n  ON members.club_id = clubs.id\nGROUP BY clubs.name;",
      lang: "sql",
    },
    listen: [
      "A LEFT JOIN keeps Music, with NULL in the members columns",
      "`COUNT(*)` counts rows, and Music still has one row",
      "Count a column of the right table: `COUNT(members.student_id)`",
      "COUNT skips NULL, so Music gets 0",
    ],
    answer: [
      "The LEFT JOIN is right: it keeps Music even though no member matches, as **one row** with NULL in the members columns. But `COUNT(*)` counts **rows**, whatever is in them, so Music's row of NULLs counts as 1.",
      "I count a column from the right table instead. COUNT with a column skips NULL, so a club with no match gets 0:",
      {
        code: "SELECT clubs.name,\n  COUNT(members.student_id)\nFROM clubs\nLEFT JOIN members\n  ON members.club_id = clubs.id\nGROUP BY clubs.id, clubs.name;",
        lang: "sql",
      },
      "Now it gives Chess 1, Drama 1, Robotics 2 and Music 0. I also group by `clubs.id` as well as the name, so two clubs that happen to share a name are not added together.",
    ],
    trap: "Saying Music should not appear at all. Keeping it is the whole point of the LEFT JOIN; a plain JOIN would drop it, and the report would never show the empty club.",
  },
  {
    id: "constraint-inserts",
    level: 2,
    lesson: "constraints-indexes",
    q: "Ana is already in this table. Which of the three INSERTs work, and what is in the table afterwards?",
    code: {
      code: "CREATE TABLE users (\n  id INTEGER PRIMARY KEY,\n  email TEXT NOT NULL UNIQUE,\n  name TEXT NOT NULL,\n  age INTEGER CHECK (age >= 10),\n  club TEXT DEFAULT 'none'\n);\nINSERT INTO users (email, name, age)\n  VALUES ('ana@mail.ph', 'Ana', 14);\n\nINSERT INTO users (email, name, age)\n  VALUES ('ana@mail.ph', 'Ann', 15);\nINSERT INTO users (email, name, age)\n  VALUES ('ben@mail.ph', 'Ben', 9);\nINSERT INTO users (email, name)\n  VALUES ('cy@mail.ph', 'Cy');",
      lang: "sql",
    },
    listen: [
      "The first fails: **UNIQUE** on email",
      "The second fails: **CHECK** (age >= 10)",
      "The third works: age is NULL, and a CHECK that gives NULL does not count as broken",
      "Cy's club gets the **DEFAULT**, 'none'",
    ],
    answer: [
      "The first fails with *UNIQUE constraint failed: users.email*: ana@mail.ph is already taken. The second fails with *CHECK constraint failed*, because 9 is less than 10.",
      "The third works, which surprises people. It leaves age out, so age is NULL, and `NULL >= 10` is unknown, not false. A CHECK only refuses a row when its condition is **false**, so the row goes in. Cy's club was left out too, so it gets the **DEFAULT**: 'none'.",
      "So the table ends up with two rows, Ana and Cy. If age must always be there, the column needs `NOT NULL` as well as the CHECK.",
    ],
    trap: "Saying the third fails the CHECK because there is no age. A CHECK lets NULL through; only NOT NULL refuses a missing value.",
    followUp: {
      q: "How would you load a file of users and skip the ones that break a rule?",
      answer: "`INSERT OR IGNORE`: the rows that break UNIQUE, NOT NULL, CHECK or the primary key are skipped, and the rest are added. A broken foreign key still stops it with an error.",
    },
  },
  {
    id: "not-in-null-list",
    level: 3,
    lesson: "null-values",
    q: "This should list the students in no club, and it gave Cy yesterday. Today it gives nothing at all. A sign-up bug saved one row in `members` with `student_id` NULL. Why does that one row break the query?",
    code: {
      code: "SELECT name FROM students\nWHERE id NOT IN\n  (SELECT student_id FROM members);",
      lang: "sql",
    },
    listen: [
      "The list now holds a NULL",
      "`3 NOT IN (1, 2, 4, NULL)` cannot be true: 3 might be the unknown value",
      "So the result is NULL for every student, and WHERE keeps none",
      "Fix with `WHERE student_id IS NOT NULL` in the subquery, or a LEFT JOIN with IS NULL",
    ],
    answer: [
      "`NOT IN` means *different from every value in the list*. The list now has a NULL in it, an unknown value. For Cy, id 3, SQLite can check that 3 is not 1, 2 or 4, but it cannot say that 3 is different from *unknown*, so the answer is NULL rather than true. That is true of every id, so WHERE keeps no rows at all.",
      "One bad row empties the whole result, which is why I guard a NOT IN subquery whenever the column can be NULL:",
      {
        code: "SELECT name FROM students\nWHERE id NOT IN\n  (SELECT student_id FROM members\n   WHERE student_id IS NOT NULL);",
        lang: "sql",
      },
      "A LEFT JOIN has no such trap: join members on, and keep the students where `members.student_id IS NULL`. Both give Cy again.",
    ],
    trap: "Saying the NULL row is just ignored, since it is not a student. NULL in a NOT IN list is not ignored; it turns every answer into unknown.",
    followUp: {
      q: "Does the same happen with `IN`?",
      answer: "No. `1 IN (1, NULL)` is true, because 1 is found. A NULL in the list only stops IN from being sure about a value it does not find, and those rows were not going to be kept anyway.",
    },
  },
  {
    id: "average-team-total",
    level: 3,
    lesson: "subqueries",
    q: "How would you find the average of the team totals? Why doesn't `SELECT AVG(SUM(points)) FROM players GROUP BY team` work?",
    listen: [
      "Aggregates cannot be put inside each other",
      "First make one row per team with its total",
      "Use that query as a table after FROM, named with AS",
      "Then AVG over those rows",
    ],
    answer: [
      "Aggregates cannot be put inside each other: SQLite stops with *misuse of aggregate function SUM()*. GROUP BY gives one SUM per team, and there is no second level of grouping for the AVG to work on.",
      "So I do it in two steps. The inner query makes **one row per team** with its total, and because a query's result is itself a table, it can stand after FROM. I give it a name with AS, and the outer query averages it:",
      {
        code: "SELECT AVG(total)\nFROM (SELECT team,\n        SUM(points) AS total\n      FROM players\n      GROUP BY team) AS team_totals;",
        lang: "sql",
      },
      "With the lesson's players the totals are Red 32, Blue 22 and Green 12, so it gives `22.0`. I build it inside out: run the inner query on its own first, check the three rows, then wrap it.",
    ],
    trap: "Answering `SELECT AVG(points) FROM players`. That is the average per player, 11, not the average per team.",
    followUp: {
      q: "Which teams are above that average?",
      answer: "Group by team and compare in HAVING with the same subquery: `HAVING SUM(points) > (SELECT AVG(total) FROM (...))`. Only Red, with 32, is above 22.",
    },
  },
  {
    id: "foreign-key-off",
    level: 3,
    lesson: "constraints-indexes",
    q: "`pets.owner_id` is declared `REFERENCES owners (id)`, but this INSERT works even though there is no owner 7. Why?",
    code: {
      code: "CREATE TABLE owners\n  (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE pets (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  owner_id INTEGER REFERENCES owners (id)\n);\nINSERT INTO owners (name) VALUES ('Mika');\nINSERT INTO pets (name, owner_id)\n  VALUES ('Tom', 7);",
      lang: "sql",
    },
    listen: [
      "A **foreign key** says every owner_id must be the id of a real owner",
      "SQLite only checks foreign keys after `PRAGMA foreign_keys = ON;`",
      "It is off by default for backward compatibility",
      "With it on, the INSERT fails with *FOREIGN KEY constraint failed*",
    ],
    answer: [
      "The **foreign key** is declared, but SQLite does not check it. For backward compatibility with old databases, SQLite only enforces foreign keys after `PRAGMA foreign_keys = ON;`, and the setting is per connection, so every program that opens the database has to say it.",
      {
        code: "PRAGMA foreign_keys = ON;\nINSERT INTO pets (name, owner_id)\n  VALUES ('Rex', 1);  -- works\nINSERT INTO pets (name, owner_id)\n  VALUES ('Tom', 7);  -- FOREIGN KEY\n  -- constraint failed",
        lang: "sql",
      },
      "With it on, Tom's row is refused, so no pet can point at an owner who does not exist. Without it, a join from pets to owners would quietly drop Tom, and nobody would know why.",
    ],
    trap: "Saying the REFERENCES was written wrong. The declaration is fine; it is the PRAGMA that is missing, which is a SQLite habit other databases do not share.",
    followUp: {
      q: "Would you add an index on `pets.owner_id`, and what does it cost?",
      answer: "Yes, if I often search or join on it: `CREATE INDEX idx_pets_owner ON pets (owner_id);` lets SQLite jump to one owner's pets instead of reading every row. It never changes what a query shows. It costs some space, and every INSERT has to update the index too, so I add them where queries need them, not on every column.",
    },
  },
];
