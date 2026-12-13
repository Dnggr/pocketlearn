import type { Lab } from "../types";

export const sqlLabs: Lab[] = [
  {
    id: "sql-first-table",
    course: "sql",
    title: "Your first table",
    level: 1,
    brief: [
      "Make a table called `friends` with three columns: `id` (an INTEGER PRIMARY KEY), `name` (TEXT that can never be empty) and `age` (INTEGER).",
      "Then add three friends, in this order: Ana who is 14, Ben who is 15 and Cy who is 13. Leave the `id` out so SQLite numbers them 1, 2 and 3.",
      { code: "id | name | age\n1  | Ana  | 14\n2  | Ben  | 15\n3  | Cy   | 13", lang: "sql" },
      { tip: "Keep the `DROP TABLE IF EXISTS friends;` line at the top. Then you can tap ▶ as often as you like, and each run starts with an empty table instead of adding the friends again." },
    ],
    file: "friends.sql",
    starter: "-- Start fresh on every run.\nDROP TABLE IF EXISTS friends;\n\n-- 1. Make the friends table: id, name, age.\n\n\n-- 2. Add Ana (14), Ben (15) and Cy (13), in that order.\n\n\n-- 3. Look at the result.\nSELECT * FROM friends;\n",
    tests: [
      { name: "three friends", query: "SELECT COUNT(*) FROM friends", rows: [[3]] },
      { name: "names and ages", query: "SELECT name, age FROM friends ORDER BY name", rows: [["Ana", 14], ["Ben", 15], ["Cy", 13]] },
      { name: "ids number themselves", query: "SELECT id, name FROM friends ORDER BY id", rows: [[1, "Ana"], [2, "Ben"], [3, "Cy"]] },
      { name: "name is NOT NULL", query: "SELECT \"notnull\" FROM pragma_table_info('friends') WHERE name = 'name'", rows: [[1]] },
    ],
    hints: [
      "CREATE TABLE friends (id INTEGER PRIMARY KEY, name TEXT NOT NULL, age INTEGER);",
      "INSERT INTO friends (name, age) VALUES ('Ana', 14), ('Ben', 15), ('Cy', 13);",
    ],
    solution:
      "DROP TABLE IF EXISTS friends;\n\nCREATE TABLE friends (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  age INTEGER\n);\n\nINSERT INTO friends (name, age) VALUES ('Ana', 14), ('Ben', 15), ('Cy', 13);\n\nSELECT * FROM friends;\n",
  },
  {
    id: "sql-old-books",
    course: "sql",
    title: "Old books",
    level: 1,
    brief: [
      "The starter makes a table `books` with six books. Find the **title** and **year** of every book published **before 2000**, oldest first.",
      "Write your query as a **view** called `answer`: `CREATE VIEW answer AS SELECT ...;`. A view is a saved query with a name. It lets PocketCode run your query by name to check it, and you can still see the result with `SELECT * FROM answer;`.",
      { code: "title           | year\nThe Hobbit      | 1937\nCharlotte's Web | 1952\n...", lang: "sql" },
    ],
    file: "old_books.sql",
    starter:
      "DROP VIEW IF EXISTS answer;\nDROP TABLE IF EXISTS books;\n\nCREATE TABLE books (title TEXT, author TEXT, year INTEGER, pages INTEGER);\nINSERT INTO books VALUES\n  ('The Hobbit', 'J. R. R. Tolkien', 1937, 310),\n  ('Matilda', 'Roald Dahl', 1988, 240),\n  ('Harry Potter and the Philosopher''s Stone', 'J. K. Rowling', 1997, 223),\n  ('The Hunger Games', 'Suzanne Collins', 2008, 374),\n  ('Wonder', 'R. J. Palacio', 2012, 310),\n  ('Charlotte''s Web', 'E. B. White', 1952, 192);\n\n-- Title and year of the books from before 2000, oldest first.\n-- CREATE VIEW answer AS SELECT ...\n\n\nSELECT * FROM answer;\n",
    tests: [
      {
        name: "titles and years, oldest first",
        query: "SELECT * FROM answer",
        rows: [["The Hobbit", 1937], ["Charlotte's Web", 1952], ["Matilda", 1988], ["Harry Potter and the Philosopher's Stone", 1997]],
      },
      { name: "four books", query: "SELECT COUNT(*) FROM answer", rows: [[4]] },
    ],
    hints: ["Before 2000 means WHERE year < 2000.", "CREATE VIEW answer AS SELECT title, year FROM books WHERE year < 2000 ORDER BY year;"],
    solution:
      "DROP VIEW IF EXISTS answer;\nDROP TABLE IF EXISTS books;\n\nCREATE TABLE books (title TEXT, author TEXT, year INTEGER, pages INTEGER);\nINSERT INTO books VALUES\n  ('The Hobbit', 'J. R. R. Tolkien', 1937, 310),\n  ('Matilda', 'Roald Dahl', 1988, 240),\n  ('Harry Potter and the Philosopher''s Stone', 'J. K. Rowling', 1997, 223),\n  ('The Hunger Games', 'Suzanne Collins', 2008, 374),\n  ('Wonder', 'R. J. Palacio', 2012, 310),\n  ('Charlotte''s Web', 'E. B. White', 1952, 192);\n\nCREATE VIEW answer AS\nSELECT title, year\nFROM books\nWHERE year < 2000\nORDER BY year;\n\nSELECT * FROM answer;\n",
  },
  {
    id: "sql-report-card",
    course: "sql",
    title: "Report card",
    level: 2,
    brief: [
      "The starter makes a table `scores` with one row per test: the student, the subject and the score.",
      "Make a view called `answer` with **one row per student**, sorted by name, and four columns: the student's name, how many scores they have, their **average** score and their **highest** score.",
      { code: "student | tests | average | best\nAna     | 3     | 85.0    | 90\nBen     | 2     | 82.5    | 95\n...", lang: "sql" },
      { tip: "The view lets PocketCode check your query by its name. Column names are up to you; only the values and their order are checked." },
    ],
    file: "report_card.sql",
    starter:
      "DROP VIEW IF EXISTS answer;\nDROP TABLE IF EXISTS scores;\n\nCREATE TABLE scores (student TEXT, subject TEXT, score INTEGER);\nINSERT INTO scores VALUES\n  ('Ana', 'maths', 80), ('Ana', 'art', 85), ('Ana', 'music', 90),\n  ('Ben', 'maths', 70), ('Ben', 'art', 95),\n  ('Cy', 'maths', 60), ('Cy', 'art', 75), ('Cy', 'music', 72), ('Cy', 'science', 81);\n\n-- One row per student: name, number of scores, average, highest.\n-- CREATE VIEW answer AS SELECT ...\n\n\nSELECT * FROM answer;\n",
    tests: [
      { name: "one row per student", query: "SELECT COUNT(*) FROM answer", rows: [[3]] },
      { name: "count, average and best", query: "SELECT * FROM answer", rows: [["Ana", 3, 85.0, 90], ["Ben", 2, 82.5, 95], ["Cy", 4, 72.0, 81]] },
    ],
    hints: ["COUNT(*), AVG(score) and MAX(score) do the sums. GROUP BY student makes them run once per student.", "CREATE VIEW answer AS SELECT student, COUNT(*), AVG(score), MAX(score) FROM scores GROUP BY student ORDER BY student;"],
    solution:
      "DROP VIEW IF EXISTS answer;\nDROP TABLE IF EXISTS scores;\n\nCREATE TABLE scores (student TEXT, subject TEXT, score INTEGER);\nINSERT INTO scores VALUES\n  ('Ana', 'maths', 80), ('Ana', 'art', 85), ('Ana', 'music', 90),\n  ('Ben', 'maths', 70), ('Ben', 'art', 95),\n  ('Cy', 'maths', 60), ('Cy', 'art', 75), ('Cy', 'music', 72), ('Cy', 'science', 81);\n\nCREATE VIEW answer AS\nSELECT student, COUNT(*) AS tests, AVG(score) AS average, MAX(score) AS best\nFROM scores\nGROUP BY student\nORDER BY student;\n\nSELECT * FROM answer;\n",
  },
  {
    id: "sql-shop-orders",
    course: "sql",
    title: "Shop orders",
    level: 3,
    brief: [
      "The starter makes two tables: `customers` (id, name, city) and `orders` (id, customer_id, item, price). Each order's `customer_id` is the `id` of the customer who placed it. Do four things:",
      "1. Ben has moved: change his city to `Davao`.",
      "2. Order 4 was cancelled: delete it.",
      "3. Make a view `answer` that lists every order as the customer's **name**, the **item** and the **price**, sorted by order id.",
      "4. Make a view `totals` with one row per customer who has orders: their **name** and the **total** they spent, sorted by name.",
      { code: "answer:                 totals:\nAna | Notebook | 45     Ana | 395\nBen | Pen      | 12     ...\n...", lang: "sql" },
      { tip: "Views let PocketCode check your queries by name. Do the UPDATE and DELETE before you look at the views: a view always shows the table as it is now." },
    ],
    file: "shop_orders.sql",
    starter:
      "DROP VIEW IF EXISTS answer;\nDROP VIEW IF EXISTS totals;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS customers;\n\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES (1, 'Ana', 'Manila'), (2, 'Ben', 'Cebu'), (3, 'Cy', 'Manila');\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, price INTEGER);\nINSERT INTO orders VALUES\n  (1, 1, 'Notebook', 45),\n  (2, 2, 'Pen', 12),\n  (3, 1, 'Bag', 350),\n  (4, 3, 'Ruler', 20),\n  (5, 3, 'Pencil case', 85);\n\n-- 1. Ben now lives in Davao.\n\n-- 2. Order 4 was cancelled.\n\n-- 3. View answer: name, item, price of every order, by order id.\n\n-- 4. View totals: name and total spent, one row per customer, by name.\n\n",
    tests: [
      { name: "Ben lives in Davao", query: "SELECT name, city FROM customers ORDER BY id", rows: [["Ana", "Manila"], ["Ben", "Davao"], ["Cy", "Manila"]] },
      { name: "order 4 is gone", query: "SELECT id FROM orders ORDER BY id", rows: [[1], [2], [3], [5]] },
      { name: "answer: orders with names", query: "SELECT * FROM answer", rows: [["Ana", "Notebook", 45], ["Ben", "Pen", 12], ["Ana", "Bag", 350], ["Cy", "Pencil case", 85]] },
      { name: "totals per customer", query: "SELECT * FROM totals", rows: [["Ana", 395], ["Ben", 12], ["Cy", 85]] },
    ],
    hints: [
      "UPDATE customers SET city = 'Davao' WHERE name = 'Ben'; and DELETE FROM orders WHERE id = 4;",
      "Join with FROM orders JOIN customers ON orders.customer_id = customers.id. For totals, add GROUP BY customers.name and use SUM(orders.price).",
    ],
    solution:
      "DROP VIEW IF EXISTS answer;\nDROP VIEW IF EXISTS totals;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS customers;\n\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);\nINSERT INTO customers VALUES (1, 'Ana', 'Manila'), (2, 'Ben', 'Cebu'), (3, 'Cy', 'Manila');\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, price INTEGER);\nINSERT INTO orders VALUES\n  (1, 1, 'Notebook', 45),\n  (2, 2, 'Pen', 12),\n  (3, 1, 'Bag', 350),\n  (4, 3, 'Ruler', 20),\n  (5, 3, 'Pencil case', 85);\n\nUPDATE customers SET city = 'Davao' WHERE name = 'Ben';\nDELETE FROM orders WHERE id = 4;\n\nCREATE VIEW answer AS\nSELECT customers.name, orders.item, orders.price\nFROM orders\nJOIN customers ON orders.customer_id = customers.id\nORDER BY orders.id;\n\nCREATE VIEW totals AS\nSELECT customers.name, SUM(orders.price) AS total\nFROM orders\nJOIN customers ON orders.customer_id = customers.id\nGROUP BY customers.name\nORDER BY customers.name;\n\nSELECT * FROM answer;\nSELECT * FROM totals;\n",
  },
  {
    id: "sql-sari-sari",
    course: "sql",
    title: "Sari-sari store",
    level: 1,
    brief: [
      "Your tita runs a **sari-sari store** and wants to keep track of her snacks. Make a table called `snacks` with three columns, in this order: `name` (TEXT), `price` (INTEGER, in pesos) and `stock` (INTEGER, how many are on the shelf).",
      "Then add three snacks, one `INSERT` each, in this order: Chippy for 10 pesos with 24 left, Skyflakes for 8 pesos with 30 left and Choc Nut for 2 pesos with 100 left. Finish with `SELECT * FROM snacks;` to see them.",
      { code: "name      | price | stock\nChippy    | 10    | 24\nSkyflakes | 8     | 30\nChoc Nut  | 2     | 100", lang: "sql" },
      { tip: "Keep the `DROP TABLE IF EXISTS snacks;` line at the top. It deletes the old table, so every run starts fresh instead of failing with *table snacks already exists*." },
    ],
    file: "snacks.sql",
    starter:
      "-- Start fresh on every run.\nDROP TABLE IF EXISTS snacks;\n\n-- 1. Make the snacks table: name, price, stock.\n\n\n-- 2. Add Chippy (10, 24), Skyflakes (8, 30) and Choc Nut (2, 100).\n\n\n-- 3. Show every column of every row.\n",
    tests: [
      { name: "columns name, price, stock", query: "SELECT name FROM pragma_table_info('snacks') ORDER BY cid", rows: [["name"], ["price"], ["stock"]] },
      { name: "three snacks", query: "SELECT COUNT(*) FROM snacks", rows: [[3]] },
      { name: "prices and stock", query: "SELECT name, price, stock FROM snacks ORDER BY name", rows: [["Chippy", 10, 24], ["Choc Nut", 2, 100], ["Skyflakes", 8, 30]] },
      { name: "added in order", query: "SELECT name FROM snacks ORDER BY rowid", rows: [["Chippy"], ["Skyflakes"], ["Choc Nut"]] },
    ],
    hints: [
      "CREATE TABLE snacks (name TEXT, price INTEGER, stock INTEGER);",
      "Text goes in single quotes, numbers do not: INSERT INTO snacks VALUES ('Chippy', 10, 24);",
    ],
    solution:
      "DROP TABLE IF EXISTS snacks;\n\nCREATE TABLE snacks (name TEXT, price INTEGER, stock INTEGER);\n\nINSERT INTO snacks VALUES ('Chippy', 10, 24);\nINSERT INTO snacks VALUES ('Skyflakes', 8, 30);\nINSERT INTO snacks VALUES ('Choc Nut', 2, 100);\n\nSELECT * FROM snacks;\n",
  },
  {
    id: "sql-game-shelf",
    course: "sql",
    title: "Game shelf",
    level: 1,
    brief: [
      "The starter adds three board games to a table called `games`, but the table does not exist yet. Write the `CREATE TABLE` so the INSERTs work. It needs four columns, in this order:",
      "`id`, a **primary key** that numbers itself; `name`, TEXT that can **never be empty**; `players`, a whole number; and `price`, a number with decimals. Pick the right **type** for each.",
      "Nobody knows what Snakes and ladders cost, so its price is left out and should come out as **NULL**.",
      { code: "id | name               | players | price\n1  | Uno                | 10      | 4.99\n2  | Chess              | 2       | 12.5\n3  | Snakes and ladders | 4       | NULL", lang: "sql" },
    ],
    file: "games.sql",
    starter:
      "DROP TABLE IF EXISTS games;\n\n-- Make the games table here: id, name, players, price.\n\n\nINSERT INTO games (name, players, price) VALUES ('Uno', 10, 4.99);\nINSERT INTO games (name, players, price) VALUES ('Chess', 2, 12.5);\nINSERT INTO games (name, players) VALUES ('Snakes and ladders', 4);\n\nSELECT * FROM games;\n",
    tests: [
      {
        name: "columns and types",
        query: "SELECT name, upper(type) FROM pragma_table_info('games') ORDER BY cid",
        rows: [["id", "INTEGER"], ["name", "TEXT"], ["players", "INTEGER"], ["price", "REAL"]],
      },
      { name: "id is the primary key", query: "SELECT name FROM pragma_table_info('games') WHERE pk > 0", rows: [["id"]] },
      { name: "only name is NOT NULL", query: "SELECT name FROM pragma_table_info('games') WHERE \"notnull\" = 1", rows: [["name"]] },
      {
        name: "ids number themselves, missing price is NULL",
        query: "SELECT id, name, players, price FROM games ORDER BY id",
        rows: [[1, "Uno", 10, 4.99], [2, "Chess", 2, 12.5], [3, "Snakes and ladders", 4, null]],
      },
    ],
    hints: [
      "Whole numbers are INTEGER, numbers with a decimal point are REAL, words are TEXT.",
      "CREATE TABLE games (id INTEGER PRIMARY KEY, name TEXT NOT NULL, players INTEGER, price REAL);",
    ],
    solution:
      "DROP TABLE IF EXISTS games;\n\nCREATE TABLE games (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  players INTEGER,\n  price REAL\n);\n\nINSERT INTO games (name, players, price) VALUES ('Uno', 10, 4.99);\nINSERT INTO games (name, players, price) VALUES ('Chess', 2, 12.5);\nINSERT INTO games (name, players) VALUES ('Snakes and ladders', 4);\n\nSELECT * FROM games;\n",
  },
  {
    id: "sql-film-night",
    course: "sql",
    title: "Film night",
    level: 2,
    brief: [
      "It is film night and the starter has a table `films` with each film's title, year, genre and stars (1 to 5). Make three views to help everyone choose:",
      "1. `noughties`: the **title** and **year** of the films from 2000 to 2009, using **BETWEEN**.",
      "2. `laughs`: the **title** and **genre** of the comedy and adventure films, using **IN**.",
      "3. `the_films`: the **title** of every film that starts with the word *The*, using **LIKE**.",
      { code: "noughties:              laughs:                  the_films:\nSpirited Away | 2001    Shrek | comedy           The Lion King\nFinding Nemo  | 2003    Holes | adventure        The Incredibles\n...                     ...                      ...", lang: "sql" },
      { tip: "Mind the ends: BETWEEN keeps both of them, so a film from 2000 or 2009 counts. Only the rows are checked, not their order." },
    ],
    file: "film_night.sql",
    starter:
      "DROP VIEW IF EXISTS noughties;\nDROP VIEW IF EXISTS laughs;\nDROP VIEW IF EXISTS the_films;\nDROP TABLE IF EXISTS films;\n\nCREATE TABLE films (title TEXT, year INTEGER, genre TEXT, stars INTEGER);\nINSERT INTO films VALUES\n  ('The Lion King', 1994, 'animation', 5),\n  ('Chicken Run', 2000, 'comedy', 4),\n  ('Spirited Away', 2001, 'animation', 5),\n  ('Shrek', 2001, 'comedy', 4),\n  ('Finding Nemo', 2003, 'animation', 4),\n  ('Holes', 2003, 'adventure', 3),\n  ('The Incredibles', 2004, 'animation', 5),\n  ('Up', 2009, 'adventure', 5),\n  ('Toy Story 3', 2010, 'animation', 4),\n  ('Paddington', 2014, 'comedy', 4),\n  ('Theodore Rex', 1995, 'comedy', 1),\n  ('The Wild Robot', 2024, 'animation', 5);\n\n-- 1. View noughties: title and year, 2000 to 2009 (BETWEEN).\n\n-- 2. View laughs: title and genre of the comedy and adventure films (IN).\n\n-- 3. View the_films: titles that start with the word The (LIKE).\n\n",
    tests: [
      {
        name: "noughties: 2000 to 2009, both ends",
        query: "SELECT * FROM noughties ORDER BY 1",
        rows: [["Chicken Run", 2000], ["Finding Nemo", 2003], ["Holes", 2003], ["Shrek", 2001], ["Spirited Away", 2001], ["The Incredibles", 2004], ["Up", 2009]],
      },
      {
        name: "laughs: comedy and adventure",
        query: "SELECT * FROM laughs ORDER BY 1",
        rows: [["Chicken Run", "comedy"], ["Holes", "adventure"], ["Paddington", "comedy"], ["Shrek", "comedy"], ["Theodore Rex", "comedy"], ["Up", "adventure"]],
      },
      {
        name: "the_films: starts with the word The",
        query: "SELECT * FROM the_films ORDER BY 1",
        rows: [["The Incredibles"], ["The Lion King"], ["The Wild Robot"]],
      },
    ],
    hints: [
      "WHERE year BETWEEN 2000 AND 2009 and WHERE genre IN ('comedy', 'adventure').",
      "'The%' also finds Theodore Rex. Put a space after The: WHERE title LIKE 'The %'.",
      "Each view starts like this: CREATE VIEW noughties AS SELECT title, year FROM films WHERE ...;",
    ],
    solution:
      "DROP VIEW IF EXISTS noughties;\nDROP VIEW IF EXISTS laughs;\nDROP VIEW IF EXISTS the_films;\nDROP TABLE IF EXISTS films;\n\nCREATE TABLE films (title TEXT, year INTEGER, genre TEXT, stars INTEGER);\nINSERT INTO films VALUES\n  ('The Lion King', 1994, 'animation', 5),\n  ('Chicken Run', 2000, 'comedy', 4),\n  ('Spirited Away', 2001, 'animation', 5),\n  ('Shrek', 2001, 'comedy', 4),\n  ('Finding Nemo', 2003, 'animation', 4),\n  ('Holes', 2003, 'adventure', 3),\n  ('The Incredibles', 2004, 'animation', 5),\n  ('Up', 2009, 'adventure', 5),\n  ('Toy Story 3', 2010, 'animation', 4),\n  ('Paddington', 2014, 'comedy', 4),\n  ('Theodore Rex', 1995, 'comedy', 1),\n  ('The Wild Robot', 2024, 'animation', 5);\n\nCREATE VIEW noughties AS\nSELECT title, year FROM films WHERE year BETWEEN 2000 AND 2009;\n\nCREATE VIEW laughs AS\nSELECT title, genre FROM films WHERE genre IN ('comedy', 'adventure');\n\nCREATE VIEW the_films AS\nSELECT title FROM films WHERE title LIKE 'The %';\n\nSELECT * FROM noughties;\nSELECT * FROM laughs;\nSELECT * FROM the_films;\n",
  },
  {
    id: "sql-library-loans",
    course: "sql",
    title: "Library loans",
    level: 3,
    brief: [
      "The school library keeps a table `loans` with one row per book borrowed: the **member**, the **book**, its **genre** and its **pages**. The librarian wants two lists:",
      "1. `regulars`: each member with **3 or more** loans and how many they have, **busiest first**.",
      "2. `big_readers`: each member's total pages, **not counting comics**, keeping only totals **over 500**, biggest first.",
      { code: "regulars:     big_readers:\nEli | 5       Eli  | 984\nAna | 4       Ana  | 822\nBen | 3       Dina | 502", lang: "sql" },
      { tip: "Comics are rows, so drop them with WHERE before grouping. A condition on COUNT(*) or SUM(pages) picks groups, so it goes in HAVING." },
    ],
    file: "library_loans.sql",
    starter:
      "DROP VIEW IF EXISTS regulars;\nDROP VIEW IF EXISTS big_readers;\nDROP TABLE IF EXISTS loans;\n\nCREATE TABLE loans (member TEXT, book TEXT, genre TEXT, pages INTEGER);\nINSERT INTO loans VALUES\n  ('Ana', 'Matilda', 'fiction', 240),\n  ('Ben', 'Dog Man', 'comics', 240),\n  ('Eli', 'Wonder', 'fiction', 310),\n  ('Ana', 'Wonder', 'fiction', 310),\n  ('Cy', 'Coraline', 'fiction', 162),\n  ('Dina', 'The Hobbit', 'fiction', 310),\n  ('Eli', 'Holes', 'fiction', 272),\n  ('Ben', 'Bone', 'comics', 1332),\n  ('Ana', 'Dog Man', 'comics', 240),\n  ('Eli', 'Matilda', 'fiction', 240),\n  ('Dina', 'Charlotte''s Web', 'fiction', 192),\n  ('Ben', 'The Hobbit', 'fiction', 310),\n  ('Eli', 'Dog Man', 'comics', 240),\n  ('Ana', 'Holes', 'fiction', 272),\n  ('Eli', 'Coraline', 'fiction', 162);\n\n-- 1. View regulars: member and number of loans, 3 or more, busiest first.\nCREATE VIEW regulars AS\nSELECT member, COUNT(*)\nFROM loans\nGROUP BY member;\n\n-- 2. View big_readers: member and pages without comics, over 500, biggest first.\n\n\nSELECT * FROM regulars;\n",
    tests: [
      { name: "regulars: 3 or more loans", query: "SELECT * FROM regulars ORDER BY 1", rows: [["Ana", 4], ["Ben", 3], ["Eli", 5]] },
      { name: "regulars: busiest first", query: "SELECT * FROM regulars", rows: [["Eli", 5], ["Ana", 4], ["Ben", 3]] },
      { name: "big_readers: no comics, over 500", query: "SELECT * FROM big_readers ORDER BY 1", rows: [["Ana", 822], ["Dina", 502], ["Eli", 984]] },
      { name: "big_readers: biggest first", query: "SELECT * FROM big_readers", rows: [["Eli", 984], ["Ana", 822], ["Dina", 502]] },
    ],
    hints: [
      "For regulars, add HAVING COUNT(*) >= 3 after GROUP BY, then ORDER BY COUNT(*) DESC.",
      "For big_readers: WHERE genre <> 'comics' comes before GROUP BY member, and HAVING SUM(pages) > 500 after it.",
      "The order is always SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY.",
    ],
    solution:
      "DROP VIEW IF EXISTS regulars;\nDROP VIEW IF EXISTS big_readers;\nDROP TABLE IF EXISTS loans;\n\nCREATE TABLE loans (member TEXT, book TEXT, genre TEXT, pages INTEGER);\nINSERT INTO loans VALUES\n  ('Ana', 'Matilda', 'fiction', 240),\n  ('Ben', 'Dog Man', 'comics', 240),\n  ('Eli', 'Wonder', 'fiction', 310),\n  ('Ana', 'Wonder', 'fiction', 310),\n  ('Cy', 'Coraline', 'fiction', 162),\n  ('Dina', 'The Hobbit', 'fiction', 310),\n  ('Eli', 'Holes', 'fiction', 272),\n  ('Ben', 'Bone', 'comics', 1332),\n  ('Ana', 'Dog Man', 'comics', 240),\n  ('Eli', 'Matilda', 'fiction', 240),\n  ('Dina', 'Charlotte''s Web', 'fiction', 192),\n  ('Ben', 'The Hobbit', 'fiction', 310),\n  ('Eli', 'Dog Man', 'comics', 240),\n  ('Ana', 'Holes', 'fiction', 272),\n  ('Eli', 'Coraline', 'fiction', 162);\n\nCREATE VIEW regulars AS\nSELECT member, COUNT(*)\nFROM loans\nGROUP BY member\nHAVING COUNT(*) >= 3\nORDER BY COUNT(*) DESC;\n\nCREATE VIEW big_readers AS\nSELECT member, SUM(pages)\nFROM loans\nWHERE genre <> 'comics'\nGROUP BY member\nHAVING SUM(pages) > 500\nORDER BY SUM(pages) DESC;\n\nSELECT * FROM regulars;\nSELECT * FROM big_readers;\n",
  },
];
