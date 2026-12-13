import type { Course } from "../types";

export const sql: Course = {
  slug: "sql",
  lang: "sql",
  title: "SQL",
  badge: "SQL",
  summary: "Keep data in tables and ask it questions: create tables, add rows, find, sort, count and join, with SQLite on your phone.",
  lessons: [
    {
      slug: "tables",
      title: "Tables, rows and columns",
      body: [
        "A **database** keeps data in **tables**. A table looks like a spreadsheet: each **column** has a name and holds one kind of thing, and each **row** is one record. **SQL** is the language you use to make tables, fill them and ask them questions.",
        {
          code: "CREATE TABLE pets (name TEXT, animal TEXT, age INTEGER);\nINSERT INTO pets VALUES ('Rex', 'dog', 3);\nINSERT INTO pets VALUES ('Tom', 'cat', 5);\nSELECT * FROM pets;",
          lang: "sql",
          caption: "pets.sql",
        },
        "This makes a table with three columns (`name`, `animal` and `age`), adds two rows and shows them. `SELECT * FROM pets` means *show every column of every row*: the star stands for *all columns*. Each **statement** ends with a semicolon `;`.",
        {
          widget: {
            kind: "predict",
            lang: "sql",
            code: "CREATE TABLE pets (name TEXT, animal TEXT, age INTEGER);\nINSERT INTO pets VALUES ('Rex', 'dog', 3);\nINSERT INTO pets VALUES ('Tom', 'cat', 5);\nSELECT name FROM pets;",
            options: ["Rex\nTom", "name", "Rex | dog | 3\nTom | cat | 5", "An error"],
            answer: 0,
            why: "SELECT name asks for one column only, so you get a table with one column and one row per pet: Rex and Tom. The star would have given all three columns.",
          },
        },
        { tip: "In PocketCode, tap + to make a new SQL file called pets.sql and tap ▶. The data is kept in pets.db, a database file next to it, and every SELECT shows as a table under the code." },
        { real: "Your phone's contacts, messages and the settings of many apps are kept in SQLite databases. SQLite is the most used database in the world." },
      ],
      check: {
        q: "A table has the columns name, animal and age, and holds 4 pets. How many rows and columns does it have?",
        options: ["4 rows, 3 columns", "3 rows, 4 columns", "12 rows, 1 column", "1 row, 4 columns"],
        answer: 0,
        why: "Each pet is one row, so there are 4 rows. Each thing you know about a pet is a column: name, animal and age make 3.",
      },
      tricks: [
        "SQL does not care about capitals in its own words: `select` works as well as `SELECT`. Writing them in capitals makes them easy to tell apart from your table and column names.",
        "Select only the `SELECT` line and tap ▶ to run just that line, without making the table again.",
      ],
    },
    {
      slug: "create-table",
      title: "Making a table",
      body: [
        "`CREATE TABLE` makes a new, empty table. Give the table a name, then in brackets each column's name and **type**, with commas between them.",
        { code: "CREATE TABLE books (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL,\n  pages INTEGER,\n  price REAL\n);", lang: "sql", caption: "books.sql" },
        "The main types in SQLite are **INTEGER** (whole numbers), **REAL** (numbers with a decimal point) and **TEXT**. A column that has no value holds **NULL**, which means *unknown* or *empty*. NULL is not 0 and not an empty text: it is no value at all.",
        "A **PRIMARY KEY** tells rows apart: no two rows can have the same one. An `INTEGER PRIMARY KEY` fills itself with 1, 2, 3... when you leave it out. **NOT NULL** means the column must always have a value.",
        {
          widget: {
            kind: "fill",
            lang: "sql",
            prompt: "Complete the statement so it makes a table `songs` whose `id` numbers itself and whose `title` can never be empty.",
            code: "CREATE [[0]] songs (\n  id INTEGER PRIMARY [[1]],\n  title TEXT NOT [[2]],\n  seconds INTEGER\n);",
            answers: [["TABLE", "table"], ["KEY", "key"], ["NULL", "null"]],
            why: "CREATE TABLE makes the table. INTEGER PRIMARY KEY numbers the rows by itself, and NOT NULL refuses a row without a title.",
          },
        },
        { tip: "The database remembers. Run `CREATE TABLE books` twice and the second run fails with *table books already exists*. While you practise, start the file with `DROP TABLE IF EXISTS books;` so each run starts fresh. DROP deletes the table and all its rows, so do not use it on data you want to keep." },
        { tip: "PocketCode's **+ table** key opens the Create table form: type the table name and the columns, tick primary key or not empty, tap Create, and the `CREATE TABLE` is written into your file and run." },
      ],
      check: {
        q: "Which type fits a price like 4.99?",
        options: ["INTEGER", "REAL", "TEXT", "NULL"],
        answer: 1,
        why: "REAL holds numbers with a decimal point. INTEGER is for whole numbers only.",
      },
      tricks: [
        "Tap a `.db` file in PocketCode's files drawer to open the database browser: every table, its columns and its rows.",
        "Names without spaces are easiest: `first_name`, not `first name`.",
      ],
    },
    {
      slug: "insert",
      title: "Adding rows",
      body: [
        "`INSERT INTO` adds rows to a table. Name the table, list the columns you are filling, then give the values in the same order after `VALUES`.",
        {
          code: "CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, animal TEXT, age INTEGER);\nINSERT INTO pets (name, animal, age) VALUES ('Rex', 'dog', 3);\nINSERT INTO pets (name, animal, age) VALUES ('Tom', 'cat', 5), ('Bubbles', 'fish', 1);\nSELECT * FROM pets;",
          lang: "sql",
        },
        "Text goes in **single quotes**: `'Rex'`. Numbers have no quotes. One INSERT can add many rows: put each row in its own brackets, with commas between. The `id` was left out, so SQLite numbered the rows 1, 2 and 3 by itself.",
        "Step through the statements below and watch the rows of the table on the right.",
        {
          widget: {
            kind: "trace",
            lang: "sql",
            code: "CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, age INTEGER);\nINSERT INTO pets (name, age) VALUES ('Rex', 3);\nINSERT INTO pets (name) VALUES ('Tom');\nINSERT INTO pets (name, age) VALUES ('Bubbles', 1);\nSELECT name, age FROM pets;",
            steps: [
              { line: 1, vars: { pets: "empty" }, note: "The table exists, with three columns and no rows yet." },
              { line: 2, vars: { pets: "1 row", "row 1": "1 | Rex | 3" }, note: "id was left out, so SQLite gives the first row the number 1." },
              { line: 3, vars: { pets: "2 rows", "row 1": "1 | Rex | 3", "row 2": "2 | Tom | NULL" }, note: "Only the name was given. The age has no value, so it is NULL." },
              { line: 4, vars: { pets: "3 rows", "row 1": "1 | Rex | 3", "row 2": "2 | Tom | NULL", "row 3": "3 | Bubbles | 1" } },
              { line: 5, vars: { pets: "3 rows", "row 1": "1 | Rex | 3", "row 2": "2 | Tom | NULL", "row 3": "3 | Bubbles | 1" }, out: "Rex | 3\nTom | NULL\nBubbles | 1", note: "SELECT only reads. It shows the two columns you asked for and changes nothing." },
            ],
          },
        },
        { tip: "Text with an apostrophe in it needs the apostrophe twice: `'It''s mine'` is stored as *It's mine*." },
      ],
      check: {
        q: "Which INSERT is written correctly?",
        options: [
          "INSERT INTO pets (name, age) VALUES ('Rex', 3);",
          "INSERT INTO pets VALUES name = 'Rex', age = 3;",
          "INSERT INTO pets (name, age) VALUES (Rex, 3);",
          "ADD ROW pets ('Rex', 3);",
        ],
        answer: 0,
        why: "Columns in brackets, then VALUES with the values in the same order. Without quotes, Rex would be read as the name of a column, and SQLite would say there is no such column.",
      },
      tricks: [
        "List the columns in the INSERT even when you fill them all. The statement keeps working if a column is added to the table later.",
        "Every run of the file adds the rows again. Start practice files with `DROP TABLE IF EXISTS` so the table starts empty each time.",
      ],
    },
    {
      slug: "select",
      title: "Finding rows: WHERE and ORDER BY",
      body: [
        "`SELECT` asks the database a question. After it, list the columns you want; after `FROM`, the table. **WHERE** keeps only the rows where a condition is true, and **ORDER BY** sorts the result.",
        {
          code: "CREATE TABLE pets (name TEXT, animal TEXT, age INTEGER);\nINSERT INTO pets VALUES ('Rex', 'dog', 3), ('Tom', 'cat', 5), ('Bubbles', 'fish', 1), ('Luna', 'cat', 2);\n\nSELECT name, age FROM pets WHERE animal = 'cat' ORDER BY age;",
          lang: "sql",
          caption: "Shows Luna | 2 and Tom | 5",
        },
        "Conditions compare with `=` (one equals sign in SQL), `<>` or `!=` (not equal), `<`, `>`, `<=` and `>=`. Join them with `AND` and `OR`. `ORDER BY age DESC` sorts from biggest to smallest, and `LIMIT 3` keeps only the first 3 rows.",
        {
          widget: {
            kind: "predict",
            lang: "sql",
            code: "-- the pets table from above\nSELECT name FROM pets\nWHERE age > 1\nORDER BY age DESC\nLIMIT 2;",
            options: ["Tom\nRex", "Rex\nTom", "Tom\nRex\nLuna", "Bubbles\nLuna"],
            answer: 0,
            why: "WHERE keeps Rex (3), Tom (5) and Luna (2); Bubbles is 1, not more than 1. DESC puts the oldest first: Tom, Rex, Luna. LIMIT 2 keeps the first two.",
          },
        },
        {
          widget: {
            kind: "order",
            lang: "sql",
            prompt: "Put the parts of the query in the order SQL needs them: the names of the cats, youngest first, at most 2.",
            lines: ["SELECT name", "FROM pets", "WHERE animal = 'cat'", "ORDER BY age", "LIMIT 2;"],
            why: "The order is always SELECT, FROM, WHERE, ORDER BY, LIMIT. The rows are picked first, then sorted, then cut short.",
          },
        },
        { tip: "`WHERE name LIKE 'T%'` finds names that start with T: `%` stands for any number of characters. To find missing values write `WHERE age IS NULL`, because `age = NULL` never matches anything." },
      ],
      check: {
        q: "Which query lists the pets from oldest to youngest?",
        options: ["SELECT * FROM pets ORDER BY age DESC;", "SELECT * FROM pets ORDER BY age;", "SELECT * FROM pets WHERE age DESC;", "SELECT * FROM pets SORT age;"],
        answer: 0,
        why: "ORDER BY sorts from small to big; DESC turns it round so the biggest age comes first.",
      },
      tricks: [
        "Without ORDER BY, the order of the rows is not promised. If the order matters, say it.",
        "Put each part on its own line (SELECT, FROM, WHERE, ORDER BY). Long queries stay easy to read on a phone screen.",
      ],
    },
    {
      slug: "aggregates",
      title: "Counting and adding up",
      body: [
        "**Aggregate functions** turn many rows into one answer. `COUNT(*)` counts rows, `SUM(score)` adds the scores up, `AVG(score)` gives their average, and `MIN` and `MAX` give the smallest and the biggest.",
        {
          code: "CREATE TABLE scores (student TEXT, subject TEXT, score INTEGER);\nINSERT INTO scores VALUES\n  ('Ana', 'maths', 80), ('Ana', 'art', 85),\n  ('Ben', 'maths', 70), ('Ben', 'art', 90),\n  ('Ben', 'music', 65), ('Ben', 'science', 70);\n\nSELECT COUNT(*), SUM(score), MAX(score) FROM scores;",
          lang: "sql",
          caption: "Shows 6 | 460 | 90",
        },
        "**GROUP BY** splits the rows into groups, one for each value of a column, and the aggregate runs once per group. Here it makes one row per student.",
        {
          widget: {
            kind: "predict",
            lang: "sql",
            code: "-- the scores table from above\nSELECT student, COUNT(*), AVG(score)\nFROM scores\nGROUP BY student\nORDER BY student;",
            options: ["Ana | 2 | 82.5\nBen | 4 | 73.75", "Ana | 2 | 165\nBen | 4 | 295", "Ana | 82.5\nBen | 73.75", "6 | 76.67"],
            answer: 0,
            why: "There is one row per student. Ana has 2 scores averaging (80 + 85) / 2 = 82.5. Ben has 4 averaging 295 / 4 = 73.75. 165 and 295 would be SUM, not AVG.",
          },
        },
        {
          widget: {
            kind: "fill",
            lang: "sql",
            prompt: "Complete the query: how many scores there are for each subject, one row per subject.",
            code: "SELECT subject, [[0]](*)\nFROM scores\n[[1]] BY subject;",
            answers: [["COUNT", "count"], ["GROUP", "group"]],
            why: "COUNT(*) counts the rows, and GROUP BY subject makes it count once for each subject.",
          },
        },
        { tip: "To keep only some groups, use **HAVING** after GROUP BY: `HAVING COUNT(*) > 2`. WHERE picks rows before they are grouped; HAVING picks groups after." },
      ],
      check: {
        q: "With the scores table above, what does `SELECT COUNT(*) FROM scores WHERE score > 80;` show?",
        options: ["2", "3", "4", "6"],
        answer: 0,
        why: "Only 85 and 90 are more than 80. Ana's 80 is equal to 80, not more, so it is not counted.",
      },
      tricks: [
        "Give a result column a name with `AS`: `SELECT AVG(score) AS average FROM scores;`.",
        "`ROUND(AVG(score), 1)` rounds the average to one decimal place.",
      ],
    },
    {
      slug: "change-and-join",
      title: "Changing rows and joining tables",
      body: [
        "**UPDATE** changes values in rows that already exist, and **DELETE** removes rows. Both take a `WHERE` that picks the rows. Leave the WHERE out and **every** row changes.",
        {
          widget: {
            kind: "trace",
            lang: "sql",
            code: "CREATE TABLE pets (id INTEGER PRIMARY KEY, name TEXT, age INTEGER);\nINSERT INTO pets (name, age) VALUES ('Rex', 3), ('Tom', 5), ('Luna', 2);\nUPDATE pets SET age = age + 1 WHERE name = 'Rex';\nDELETE FROM pets WHERE age > 4;\nUPDATE pets SET age = 0;",
            steps: [
              { line: 1, vars: { pets: "empty" } },
              { line: 2, vars: { "row 1": "1 | Rex | 3", "row 2": "2 | Tom | 5", "row 3": "3 | Luna | 2" }, note: "One INSERT, three rows." },
              { line: 3, vars: { "row 1": "1 | Rex | 4", "row 2": "2 | Tom | 5", "row 3": "3 | Luna | 2" }, note: "Only the row where name is Rex changes. age + 1 uses the old age, 3." },
              { line: 4, vars: { "row 1": "1 | Rex | 4", "row 3": "3 | Luna | 2" }, note: "Only Tom is older than 4. Rex is 4, which is not more than 4, so he stays." },
              { line: 5, vars: { "row 1": "1 | Rex | 0", "row 3": "3 | Luna | 0" }, note: "No WHERE, so every row changed. This is the mistake to avoid." },
            ],
          },
        },
        "Real databases split data over several tables and link them by id. A **JOIN** puts matching rows of two tables side by side.",
        {
          code: "CREATE TABLE owners (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE pets (name TEXT, owner_id INTEGER);\nINSERT INTO owners (name) VALUES ('Mika'), ('Juan');\nINSERT INTO pets VALUES ('Rex', 1), ('Tom', 2), ('Luna', 1);\n\nSELECT pets.name, owners.name\nFROM pets\nJOIN owners ON pets.owner_id = owners.id\nORDER BY pets.name;",
          lang: "sql",
          caption: "Shows Luna | Mika, Rex | Mika and Tom | Juan",
        },
        "`ON` says which rows belong together: each pet goes with the owner whose `id` is the pet's `owner_id`. Both tables have a `name` column, so write `table.column` to say which one you mean.",
        { tip: "Before an UPDATE or DELETE, run the same WHERE in a SELECT first: `SELECT * FROM pets WHERE age > 4;`. You see exactly which rows are about to change." },
      ],
      check: {
        q: "What does `DELETE FROM pets;` do?",
        options: ["Deletes every row and keeps the empty table", "Deletes the table itself", "Asks which row to delete", "Nothing, because there is no WHERE"],
        answer: 0,
        why: "Without WHERE, DELETE removes all the rows. The table stays, empty. `DROP TABLE pets` is what removes the table itself.",
      },
      tricks: [
        "Short names save typing: `FROM pets p JOIN owners o ON p.owner_id = o.id` lets you write `p.name` and `o.name`.",
        "A JOIN without its ON pairs every row with every row. PocketCode stops a query that runs for too long.",
      ],
    },
  ],
  quiz: [
    { q: "What does `SELECT * FROM pets;` show?", options: ["The first row", "Every column of every row", "The column names only", "How many rows there are"], answer: 1, why: "The star means all columns, and without WHERE every row is kept." },
    { q: "Which type is for whole numbers?", options: ["TEXT", "REAL", "INTEGER", "NULL"], answer: 2, why: "INTEGER is for whole numbers. REAL has a decimal point, TEXT is for words." },
    { q: "How do you write the text Rex in SQL?", options: ["Rex", "'Rex'", "(Rex)", "[Rex]"], answer: 1, why: "Text goes in single quotes. Without them, SQL reads Rex as the name of a column." },
    { q: "Which part of a query keeps only some rows?", options: ["ORDER BY", "WHERE", "FROM", "GROUP BY"], answer: 1, why: "WHERE keeps the rows where its condition is true. ORDER BY only sorts." },
    { q: "The ages are 3, 5, 1 and 3. What does `SELECT COUNT(*) FROM pets WHERE age >= 3;` show?", options: ["2", "3", "4", "11"], answer: 1, why: "3, 5 and the second 3 are at least 3. That is three rows." },
    { q: "What does `GROUP BY student` do with `SUM(score)`?", options: ["Sorts the students", "Adds up the scores of each student separately", "Removes repeated students", "Adds all the scores together"], answer: 1, why: "GROUP BY makes one group per student, and SUM runs once for each group." },
    { q: "What does `UPDATE pets SET age = 1;` change?", options: ["The first row", "Nothing without WHERE", "Every row", "Only rows where age is NULL"], answer: 2, why: "There is no WHERE, so every row gets age 1." },
    { q: "In `JOIN owners ON pets.owner_id = owners.id`, what does ON do?", options: ["Sorts the result", "Says which rows of the two tables belong together", "Makes a new table", "Turns the owners table on"], answer: 1, why: "ON is the rule for matching: a pet is paired with the owner whose id equals the pet's owner_id." },
  ],
  tips: [
    "Start practice files with `DROP TABLE IF EXISTS name;` so every run begins with a fresh table.",
    "End every statement with a semicolon. Without it, the next line becomes part of the same statement and the error points at the wrong place.",
    "Try a WHERE in a SELECT before you use it in an UPDATE or DELETE.",
    "Error *no such column*? Check the spelling, and check that text values are in single quotes: `WHERE name = Rex` looks for a column called Rex.",
  ],
};
