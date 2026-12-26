import type { InterviewQuestion } from "../types";

export const sqlInterview: InterviewQuestion[] = [
  {
    id: "select-star",
    level: 1,
    lesson: "tables",
    q: "What is the difference between `SELECT * FROM pets` and `SELECT name, age FROM pets`, and which would you use in real code?",
    listen: [
      "The star means every column, and with no WHERE every row",
      "Naming the columns fetches only what you need",
      "The result keeps the same shape when someone adds a column",
    ],
    answer: [
      "`SELECT * FROM pets` shows **every column** of the table, and because there is no `WHERE`, every row too. It is handy for a quick look at a table while I am exploring.",
      "In real code I name the columns I need, like `SELECT name, age FROM pets`. That way the database sends back only the data I use, and the reader can see what the query returns. If someone later adds a column to the table, a `SELECT *` suddenly returns an extra column, but a query that names its columns gives the same result as before.",
    ],
    trap: "Saying the star means everything, so it is always fine. It works, but it hides what the code depends on and fetches columns you never use.",
  },
  {
    id: "primary-key",
    level: 1,
    lesson: "create-table",
    q: "What is a **primary key**, and why does a table need one?",
    listen: [
      "It tells rows apart: no two rows can share it",
      "Other tables use it to point at a row",
      "An `INTEGER PRIMARY KEY` numbers itself in SQLite",
    ],
    answer: [
      "A primary key is the column that **tells rows apart**: no two rows can have the same value in it. Without one, two rows with the same data look identical, and I have no safe way to change or delete just one of them. It is also what other tables store when they point at a row, like an `owner_id` in a pets table.",
      "In SQLite an `INTEGER PRIMARY KEY` fills itself with 1, 2, 3 when I leave it out, and the database refuses a repeat:",
      {
        code: "CREATE TABLE books\n  (id INTEGER PRIMARY KEY, title TEXT);\nINSERT INTO books (title)\n  VALUES ('Dune'), ('Emma');\n-- Dune gets id 1, Emma gets id 2\nINSERT INTO books VALUES (1, 'Ulysses');\n-- UNIQUE constraint failed: books.id",
        lang: "sql",
      },
    ],
    trap: "Saying it is just the first column, or a row number. It is a rule the database enforces: every value must be different.",
    followUp: {
      q: "Why not use the book's title as the primary key?",
      answer: "Two books can share a title, and a title can change. An id is unique and never needs to change, so links to it stay right.",
    },
  },
  {
    id: "insert-missing-quotes",
    level: 1,
    lesson: "insert",
    q: "Spot the bug. This fails with *no such column: dog*. Why?",
    code: {
      code: "INSERT INTO pets (name, animal, age)\nVALUES ('Rex', dog, 3);",
      lang: "sql",
    },
    listen: [
      "Text values need single quotes",
      "Without quotes, SQL reads a word as a column name",
      "Numbers need no quotes",
    ],
    answer: [
      "`dog` has no quotes. In SQL a bare word is read as the **name of a column**, so the database looks for a column called dog, finds none and stops. Text values go in **single quotes**: `'dog'`. The `3` is fine, because numbers have no quotes.",
      "If the text itself has an apostrophe, I write it twice: `'It''s mine'` is stored as *It's mine*.",
    ],
    trap: "Saying dog should be in double quotes. In SQL double quotes are for names such as columns. SQLite may accept `\"dog\"` as text when no column has that name, but other databases do not, so single quotes are the right habit.",
    followUp: {
      q: "Why list the column names at all, when `INSERT INTO pets VALUES (...)` also works?",
      answer: "Without the list, the values must follow the table's column order exactly. Get it wrong and SQLite may store them in the wrong columns with no error: `VALUES ('Tom', 5, 'cat')` puts 5 in animal and 'cat' in age.",
    },
  },
  {
    id: "delete-vs-drop",
    level: 1,
    lesson: "change-and-join",
    q: "What is the difference between `DELETE FROM pets` and `DROP TABLE pets`?",
    listen: [
      "DELETE removes rows, the table stays",
      "DROP removes the table itself and all its rows",
      "DELETE can take a WHERE to remove only some rows",
    ],
    answer: [
      "`DELETE` removes **rows**. With a `WHERE` it removes only the rows that match; without one it empties the table. The table is still there afterwards with its columns, so `SELECT COUNT(*) FROM pets` gives 0 and I can insert new rows straight away.",
      "`DROP TABLE` removes the **table itself**, its columns and all its rows. After it, `SELECT * FROM pets` fails with *no such table: pets*, and I would need `CREATE TABLE` again before I could store anything.",
    ],
    trap: "Saying both just delete the data. The point is what is left afterwards: an empty table, or no table at all.",
  },
  {
    id: "sort-two-columns",
    level: 1,
    lesson: "sorting-distinct",
    q: "How would you list students by class, and inside each class from the best score to the worst? Which column does DESC belong to?",
    listen: [
      "`ORDER BY class, score DESC`",
      "The first column decides, the next one breaks ties",
      "DESC goes with one column only",
    ],
    answer: [
      "I give ORDER BY both columns: `ORDER BY class, score DESC`. The rows are sorted by class first. Inside one class the values are equal, so the score decides.",
      "DESC goes only with the column it follows. Here the classes run A to Z and the scores from high to low. To turn both round I would write it twice: `ORDER BY class DESC, score DESC`.",
      "I would add the name at the end too. Two students with the same class and score could otherwise change places from one run to the next.",
    ],
    trap: "Writing `ORDER BY score DESC, class`. That sorts everyone by score and uses the class only for equal scores, so the classes end up mixed.",
  },
  {
    id: "null-equals",
    level: 2,
    lesson: "select",
    q: "Some pets have no age stored. Why does this query return no rows at all?",
    code: {
      code: "SELECT name FROM pets\nWHERE age = NULL;",
      lang: "sql",
    },
    listen: [
      "NULL means unknown, not 0 or empty text",
      "Comparing with NULL gives NULL, not true",
      "WHERE keeps only rows where the condition is true",
      "Use `IS NULL`",
    ],
    answer: [
      "**NULL** means *unknown*. Comparing anything with an unknown value gives an unknown answer, so `age = NULL` is NULL for every row, even the rows where age is NULL. `WHERE` keeps only rows where the condition is **true**, so it keeps none.",
      "To find missing values I use `IS NULL`, which is made for exactly this:",
      { code: "SELECT name FROM pets\nWHERE age IS NULL;", lang: "sql" },
    ],
    trap: "Saying the syntax is wrong. It runs without an error, which is what makes it a nasty bug: it just quietly finds nothing.",
    followUp: {
      q: "Does `WHERE age <> 3` return the pets with no age?",
      answer: "No: `NULL <> 3` is also unknown, so those rows are dropped too. To include them, add `OR age IS NULL`.",
    },
  },
  {
    id: "group-by-output",
    level: 2,
    lesson: "aggregates",
    q: "What does this print, and why?",
    code: {
      code: "CREATE TABLE pets\n  (name TEXT, animal TEXT, age INTEGER);\nINSERT INTO pets VALUES\n  ('Rex', 'dog', 3), ('Tom', 'cat', 5),\n  ('Bubbles', 'fish', 1),\n  ('Luna', 'cat', 2), ('Max', 'dog', 8);\nSELECT animal, COUNT(*), MAX(age)\nFROM pets\nGROUP BY animal\nORDER BY animal;",
      lang: "sql",
    },
    listen: [
      "One row per animal, not one per pet",
      "COUNT and MAX run once inside each group",
      "ORDER BY sorts the groups by name",
    ],
    answer: [
      "It prints three rows: `cat | 2 | 5`, `dog | 2 | 8` and `fish | 1 | 1`.",
      "`GROUP BY animal` splits the five pets into **one group per animal**: two cats, two dogs and one fish. The aggregates then run once per group, so `COUNT(*)` counts the pets in that group and `MAX(age)` finds the oldest in it. `ORDER BY animal` sorts the groups alphabetically.",
    ],
    trap: "Expecting five rows, or expecting `MAX(age)` to be 8 on every row. With GROUP BY the aggregate works inside each group, not across the whole table.",
    followUp: {
      q: "What if you also selected `name`?",
      answer: "Each group has several names and the query does not say which one, so most databases refuse it with an error. SQLite allows it and quietly picks one, so I would add `name` to GROUP BY or leave it out.",
    },
  },
  {
    id: "where-vs-having",
    level: 2,
    lesson: "having",
    q: "Explain the difference between **WHERE** and **HAVING**.",
    listen: [
      "WHERE picks rows before grouping, HAVING picks groups after",
      "Only HAVING can use an aggregate such as `SUM`",
      "You can use both in one query",
    ],
    answer: [
      "Both filter, but at different times. **WHERE** picks **rows** before they are grouped, so it cannot use an aggregate: `WHERE SUM(amount) > 20` fails with *misuse of aggregate*. **HAVING** picks **groups** after `GROUP BY`, so its condition can use `SUM`, `COUNT` and the rest.",
      "I often use both. Here WHERE drops the pens first, then the totals are added up per seller, then HAVING keeps only the sellers whose total is over 20:",
      {
        code: "SELECT seller, SUM(amount)\nFROM sales\nWHERE item <> 'pen'\nGROUP BY seller\nHAVING SUM(amount) > 20;",
        lang: "sql",
      },
      "With the sales from the lesson that gives only `Cleo | 32`: Ben's total without his pens is exactly 20, which is not over 20.",
    ],
    trap: "Saying HAVING is just WHERE for GROUP BY, without the order. The key is that WHERE runs on rows before grouping and HAVING on groups after, which is why only HAVING can use aggregates.",
  },
  {
    id: "like-patterns",
    level: 2,
    lesson: "filters",
    q: "The pets are Rex, Tom, Bubbles, Luna, Max and Milo. What does each query return?",
    code: {
      code: "SELECT name FROM pets\nWHERE name LIKE '%o';\n\nSELECT name FROM pets\nWHERE name LIKE '_o%';",
      lang: "sql",
    },
    listen: [
      "`%` is any number of characters, even none",
      "`_` is exactly one character",
      "Read the pattern position by position",
    ],
    answer: [
      "The first returns **Milo** and the second returns **Tom**.",
      "In a LIKE pattern `%` stands for any number of characters, even none, and `_` stands for exactly one. So `'%o'` means *anything, then an o at the very end*: only Milo ends in o. `'_o%'` means *one character, then o, then anything*: the second letter must be o, and only Tom fits. Milo has an o, but its second letter is i.",
    ],
    trap: "Reading `'%o'` as *contains an o*, which would also give Tom. Without a `%` after the o, the o has to be the last character.",
    followUp: {
      q: "Does `LIKE 'm%'` find Max?",
      answer: "In SQLite, yes: LIKE ignores the difference between capital and small English letters, so it finds Max and Milo. Some databases, such as PostgreSQL, do not ignore it, so I would not rely on that.",
    },
  },
  {
    id: "not-in-null",
    level: 2,
    lesson: "filters",
    q: "Spot the bug. You want every pet that is not a cat, including pets whose animal is unknown. The pets are Rex (dog), Tom (cat) and Spot (animal NULL). Why is only Rex returned?",
    code: {
      code: "SELECT name FROM pets\nWHERE animal NOT IN ('cat');",
      lang: "sql",
    },
    listen: [
      "NULL never matches IN, and never matches NOT IN either",
      "The condition is unknown for Spot, so WHERE drops the row",
      "Fix with `OR animal IS NULL`",
    ],
    answer: [
      "Spot's animal is **NULL**, which means unknown. The database cannot say whether an unknown animal is a cat, so `animal NOT IN ('cat')` is unknown for Spot rather than true. WHERE keeps only rows where the condition is true, so Spot is dropped. `animal <> 'cat'` has the same problem.",
      "If I want the unknown ones too, I ask for them myself:",
      {
        code: "SELECT name FROM pets\nWHERE animal NOT IN ('cat')\n   OR animal IS NULL;",
        lang: "sql",
      },
      "That returns Rex and Spot.",
    ],
    trap: "Assuming NOT turns everything round, so the rows IN misses are the rows NOT IN finds. Rows with NULL are missed by both.",
  },
  {
    id: "whole-number-division",
    level: 2,
    lesson: "text-number-functions",
    q: "A team won 3 of its 4 games. This should show 75 percent, but it shows 0. Why, and how do you fix it?",
    code: { code: "CREATE TABLE teams (name TEXT, won INTEGER, played INTEGER);\nINSERT INTO teams VALUES ('Agila', 3, 4);\nSELECT name, won / played * 100 FROM teams;", lang: "sql" },
    listen: [
      "Whole number divided by whole number gives a whole number in SQLite",
      "3 / 4 is 0, and 0 * 100 is still 0",
      "Make one side a decimal number before dividing",
      "`round` for showing the result",
    ],
    answer: [
      "`won` and `played` are both whole numbers, so SQLite gives a whole answer: 3 / 4 is 0, and the rest is thrown away. Then 0 * 100 is 0.",
      "I make one of the numbers a decimal before the division. Multiplying by `100.0` first does both jobs at once:",
      { code: "CREATE TABLE teams (name TEXT, won INTEGER, played INTEGER);\nINSERT INTO teams VALUES ('Agila', 3, 4);\nSELECT name, round(won * 100.0 / played, 1) FROM teams;", lang: "sql", caption: "Shows Agila | 75.0" },
      "PostgreSQL and SQL Server divide the same way, but MySQL gives 0.75, so I write the `.0` to be safe in all of them.",
    ],
    trap: "Putting `round` around the old sum. `round(3 / 4 * 100, 1)` is 0.0: the rest was lost before round could see it.",
    followUp: { q: "What if a team has played 0 games?", answer: "Dividing by 0 gives NULL in SQLite, with no error. Some other databases stop with an error, so I would leave those teams out with `WHERE played > 0`." },
  },
  {
    id: "messy-towns",
    level: 2,
    lesson: "text-number-functions",
    q: "Customers typed their town as `Cebu`, `cebu` and ` CEBU`. How would you count the customers per town?",
    listen: [
      "Clean the text with `lower` and `trim`",
      "Group by the cleaned text, not by the raw column",
      "Better: clean it once when it is stored",
    ],
    answer: [
      "If I group by the column as it is, those three are three different towns. So I clean the text first and group by the clean version:",
      { code: "CREATE TABLE customers (name TEXT, town TEXT);\nINSERT INTO customers VALUES ('Ana', 'Cebu'), ('Ben', 'cebu'), ('Cy', ' CEBU'), ('Dina', 'Davao');\nSELECT lower(trim(town)) AS place, COUNT(*)\nFROM customers\nGROUP BY place\nORDER BY place;", lang: "sql", caption: "Shows cebu | 3 and davao | 1" },
      "That works for one report. In the long run I would clean the stored data with an UPDATE, and let the form offer a list of towns, so the mess does not come back. No function can repair a spelling mistake such as `Cebo`.",
    ],
    trap: "Using `trim` and `lower` in the SELECT but still writing `GROUP BY town`. The groups are then made from the messy text, and cebu shows up three times.",
  },
  {
    id: "count-different-customers",
    level: 2,
    lesson: "sorting-distinct",
    q: "Three orders came in: two from customer 1 and one from customer 2. How do you count how many different customers bought something, and why is `COUNT(*)` wrong?",
    listen: [
      "`COUNT(*)` counts orders, not customers",
      "`COUNT(DISTINCT customer_id)`",
      "DISTINCT goes inside the brackets",
    ],
    answer: [
      "`COUNT(*)` counts rows, and each row is an order, so it says 3. I want each customer once:",
      { code: "CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER);\nINSERT INTO orders (customer_id) VALUES (1), (1), (2);\nSELECT COUNT(*), COUNT(DISTINCT customer_id) FROM orders;", lang: "sql", caption: "Shows 3 | 2" },
      "DISTINCT has to be inside the brackets. If I also want to see who they are, `SELECT DISTINCT customer_id FROM orders` lists each one once.",
    ],
    trap: "Writing `SELECT DISTINCT COUNT(customer_id)`. That counts first and then removes repeats from a result of one row, so it still says 3.",
    followUp: { q: "How is DISTINCT different from GROUP BY here?", answer: "Both can list each customer once. I use GROUP BY when I also want something per customer, such as the number of orders, and DISTINCT when I only want the list." },
  },
  {
    id: "count-with-null",
    level: 3,
    lesson: "aggregates",
    q: "What does this print? Tom's age is unknown.",
    code: {
      code: "CREATE TABLE pets (name TEXT, age INTEGER);\nINSERT INTO pets VALUES\n  ('Rex', 3), ('Tom', NULL), ('Luna', 5);\nSELECT COUNT(*), COUNT(age), AVG(age)\nFROM pets;",
      lang: "sql",
    },
    listen: [
      "`COUNT(*)` counts rows, whatever they hold",
      "`COUNT(age)` counts only the values that are not NULL",
      "AVG skips NULL, so it divides by 2, not 3",
    ],
    answer: [
      "It prints `3 | 2 | 4.0`.",
      "`COUNT(*)` counts **rows**, and there are three. `COUNT(age)`, with a column name inside, counts only the rows where age is **not NULL**, so Tom is not counted: 2. `AVG` also skips NULL values, so it adds 3 and 5 and divides by 2, giving 4.0. It does not treat the missing age as 0, which would give 8 divided by 3.",
      "So I pick on purpose: `COUNT(*)` for *how many rows*, `COUNT(column)` for *how many have a value*.",
    ],
    trap: "Answering `3 | 3 | 2.67`, as if NULL were 0. NULL is no value at all, and aggregates on a column skip it.",
  },
  {
    id: "join-missing-row",
    level: 3,
    lesson: "change-and-join",
    q: "`owners` has an `id INTEGER PRIMARY KEY` and a `name`. `pets` has a `name` and an `owner_id`. What does the SELECT print, and where is Bubbles?",
    code: {
      code: "INSERT INTO owners (name)\n  VALUES ('Mika'), ('Juan');\nINSERT INTO pets VALUES ('Rex', 1),\n  ('Tom', 2), ('Bubbles', NULL);\nSELECT pets.name, owners.name\nFROM pets\nJOIN owners\n  ON pets.owner_id = owners.id\nORDER BY pets.name;",
      lang: "sql",
    },
    listen: [
      "JOIN pairs rows where the ON condition is true",
      "A row with no match is left out",
      "`table.column` because both tables have a `name`",
    ],
    answer: [
      "It prints `Rex | Mika` and `Tom | Juan`. Bubbles is **not there at all**.",
      "A JOIN keeps only the pairs of rows where the `ON` condition is true. Mika got id 1 and Juan id 2, so Rex and Tom each find their owner. Bubbles has a NULL `owner_id`, and NULL equals no id, so Bubbles has no partner and is dropped. I write `pets.name` and `owners.name` because both tables have a `name` column; plain `name` would fail with *ambiguous column name*.",
    ],
    trap: "Saying Bubbles shows up with an empty owner. A plain JOIN drops rows that have no match, which is easy to miss when you count the results.",
    followUp: {
      q: "How would you keep Bubbles in the result?",
      answer: "Use `LEFT JOIN owners` instead of `JOIN owners`. A LEFT JOIN keeps every row of the first table, and fills the owner's columns with NULL when there is no match, so you get `Bubbles | NULL`.",
    },
  },
  {
    id: "top-seller-query",
    level: 3,
    lesson: "having",
    q: "How would you find the seller with the biggest total sales, counting only sellers who made at least 2 sales?",
    listen: [
      "Group by seller and SUM the amounts",
      "The *at least 2 sales* rule goes in HAVING, not WHERE",
      "ORDER BY the total DESC, then LIMIT 1",
      "Mentions that LIMIT 1 hides a tie",
    ],
    answer: [
      "I build it in steps. First one row per seller with `GROUP BY seller` and `SUM(amount)`. The rule *at least 2 sales* is about a group, so it goes in **HAVING** with `COUNT(*)`; in WHERE it would fail with *misuse of aggregate*. Then I sort by the total, biggest first, and keep the top row.",
      {
        code: "SELECT seller, SUM(amount)\nFROM sales\nGROUP BY seller\nHAVING COUNT(*) >= 2\nORDER BY SUM(amount) DESC\nLIMIT 1;",
        lang: "sql",
      },
      "With the sales from the lesson that gives `Cleo | 34`. One thing I would check with the interviewer: if two sellers tie for the top, `LIMIT 1` quietly shows only one of them.",
    ],
    trap: "Using LIMIT 1 without ORDER BY. Without a sort, the first row is just whichever row the database happens to give first, not the biggest.",
    followUp: {
      q: "Why must ORDER BY come before LIMIT?",
      answer: "The parts always go in the order SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. LIMIT keeps the first rows of the sorted result, so the sort has to happen first.",
    },
  },
];
