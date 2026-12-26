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
  {
    id: "sql-sports-day",
    course: "sql",
    title: "Sports day",
    level: 3,
    brief: [
      "This is a **project**: it combines *Making a table*, *Adding rows*, *Finding rows*, *Counting and adding up*, *Changing rows and joining tables*, *Better filters* and *Picking groups with HAVING*.",
      "It is **sports day**, and the four houses are collecting points. The starter makes the `houses` table (1 Red, 2 Blue, 3 Green, 4 Yellow) and has every result ready to add, but the `results` table does not exist yet. Do five things:",
      "1. Make `results` with four columns, in this order: `id`, a **primary key** that numbers itself; `event`, TEXT that can **never be empty**; `house_id`, a whole number that can **never be empty**; and `points`, a whole number.",
      "2. Green came third in the tug of war: add a result for `Tug of war`, house 3, 1 point.",
      "3. Blue tied for second in the long jump: change Blue's `Long jump` points from 1 to 3. Then Green was disqualified from the relay: delete Green's `Relay` result.",
      "4. Make a view `leaderboard`: each house's **name** and **total points**, most points first.",
      "5. Make a view `race_stars`: counting only the events whose name **ends in** `race`, each house's name and race points, keeping houses with **8 or more**, most first.",
      { code: "leaderboard:      race_stars:\nYellow | 15       Red  | 9\nBlue   | 14       ...\n...", lang: "sql" },
      { tip: "Each fix needs two conditions joined with AND, such as the event and the house, so it changes only one row. Do the fixes before the views: a view always shows the table as it is now." },
    ],
    file: "sports_day.sql",
    starter:
      "DROP VIEW IF EXISTS leaderboard;\nDROP VIEW IF EXISTS race_stars;\nDROP TABLE IF EXISTS results;\nDROP TABLE IF EXISTS houses;\n\nCREATE TABLE houses (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO houses (name) VALUES ('Red'), ('Blue'), ('Green'), ('Yellow');\n\n-- 1. Make the results table: id, event, house_id, points.\n\n\nINSERT INTO results (event, house_id, points) VALUES\n  ('Sack race', 1, 5), ('Sack race', 2, 3), ('Sack race', 3, 1),\n  ('Egg and spoon race', 3, 5), ('Egg and spoon race', 4, 3), ('Egg and spoon race', 1, 1),\n  ('Three-legged race', 2, 5), ('Three-legged race', 1, 3), ('Three-legged race', 4, 1),\n  ('Relay', 3, 5), ('Relay', 2, 3), ('Relay', 4, 1),\n  ('Long jump', 4, 5), ('Long jump', 3, 3), ('Long jump', 2, 1),\n  ('Tug of war', 4, 5), ('Tug of war', 1, 3);\n\n-- 2. Green came third in the tug of war: 1 point.\n\n-- 3. Blue's long jump points go from 1 to 3.\n\n-- 4. Green's relay result is deleted.\n\n-- 5. View leaderboard: house name and total points, most first.\n\n-- 6. View race_stars: house name and points from races only, 8 or more, most first.\n\n\nSELECT * FROM leaderboard;\n",
    tests: [
      { name: "results: columns, types and keys", query: "SELECT name, upper(type), \"notnull\", pk FROM pragma_table_info('results') ORDER BY cid", rows: [["id", "INTEGER", 0, 1], ["event", "TEXT", 1, 0], ["house_id", "INTEGER", 1, 0], ["points", "INTEGER", 0, 0]] },
      { name: "17 results, 51 points in all", query: "SELECT COUNT(*), SUM(points) FROM results", rows: [[17, 51]] },
      { name: "the three fixes", query: "SELECT event, house_id, points FROM results WHERE event IN ('Long jump', 'Relay', 'Tug of war') ORDER BY event, house_id", rows: [["Long jump", 2, 3], ["Long jump", 3, 3], ["Long jump", 4, 5], ["Relay", 2, 3], ["Relay", 4, 1], ["Tug of war", 1, 3], ["Tug of war", 3, 1], ["Tug of war", 4, 5]] },
      { name: "leaderboard: every house's total", query: "SELECT * FROM leaderboard ORDER BY 1", rows: [["Blue", 14], ["Green", 10], ["Red", 12], ["Yellow", 15]] },
      { name: "leaderboard: most points first", query: "SELECT * FROM leaderboard", rows: [["Yellow", 15], ["Blue", 14], ["Red", 12], ["Green", 10]] },
      { name: "race_stars: races only, 8 or more, most first", query: "SELECT * FROM race_stars", rows: [["Red", 9], ["Blue", 8]] },
    ],
    hints: [
      "Go through the steps in order: the table must exist before the INSERTs run, and the fixes must happen before you check the views.",
      "CREATE TABLE results (id INTEGER PRIMARY KEY, event TEXT NOT NULL, house_id INTEGER NOT NULL, points INTEGER); and for the fixes: UPDATE results SET points = 3 WHERE event = 'Long jump' AND house_id = 2; then DELETE FROM results WHERE event = 'Relay' AND house_id = 3;",
      "Both views use FROM results JOIN houses ON results.house_id = houses.id with GROUP BY houses.name and ORDER BY SUM(results.points) DESC. For race_stars, put WHERE results.event LIKE '%race' before GROUP BY and HAVING SUM(results.points) >= 8 after it.",
    ],
    solution:
      "DROP VIEW IF EXISTS leaderboard;\nDROP VIEW IF EXISTS race_stars;\nDROP TABLE IF EXISTS results;\nDROP TABLE IF EXISTS houses;\n\nCREATE TABLE houses (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO houses (name) VALUES ('Red'), ('Blue'), ('Green'), ('Yellow');\n\nCREATE TABLE results (\n  id INTEGER PRIMARY KEY,\n  event TEXT NOT NULL,\n  house_id INTEGER NOT NULL,\n  points INTEGER\n);\n\nINSERT INTO results (event, house_id, points) VALUES\n  ('Sack race', 1, 5), ('Sack race', 2, 3), ('Sack race', 3, 1),\n  ('Egg and spoon race', 3, 5), ('Egg and spoon race', 4, 3), ('Egg and spoon race', 1, 1),\n  ('Three-legged race', 2, 5), ('Three-legged race', 1, 3), ('Three-legged race', 4, 1),\n  ('Relay', 3, 5), ('Relay', 2, 3), ('Relay', 4, 1),\n  ('Long jump', 4, 5), ('Long jump', 3, 3), ('Long jump', 2, 1),\n  ('Tug of war', 4, 5), ('Tug of war', 1, 3);\n\nINSERT INTO results (event, house_id, points) VALUES ('Tug of war', 3, 1);\nUPDATE results SET points = 3 WHERE event = 'Long jump' AND house_id = 2;\nDELETE FROM results WHERE event = 'Relay' AND house_id = 3;\n\nCREATE VIEW leaderboard AS\nSELECT houses.name, SUM(results.points) AS total\nFROM results\nJOIN houses ON results.house_id = houses.id\nGROUP BY houses.name\nORDER BY total DESC;\n\nCREATE VIEW race_stars AS\nSELECT houses.name, SUM(results.points) AS race_points\nFROM results\nJOIN houses ON results.house_id = houses.id\nWHERE results.event LIKE '%race'\nGROUP BY houses.name\nHAVING SUM(results.points) >= 8\nORDER BY race_points DESC;\n\nSELECT * FROM leaderboard;\nSELECT * FROM race_stars;\n",
  },
  {
    id: "sql-pet-clinic",
    course: "sql",
    title: "Pet clinic",
    level: 3,
    brief: [
      "This is a **project**: it combines *Making a table*, *Adding rows*, *Finding rows*, *Counting and adding up*, *Changing rows and joining tables*, *Better filters* and *Picking groups with HAVING*.",
      "A small **pet clinic** wants a database of its owners and their pets. The starter has the pets ready to add, but neither table exists yet. Do six things:",
      "1. Make `owners` with three columns, in this order: `id`, a **primary key** that numbers itself; `name`, TEXT that can **never be empty**; and `phone`, TEXT.",
      "2. Add three owners, in this order so they get ids 1, 2 and 3: Mika (phone `0917 111 2222`), Juan (phone `0918 333 4444`) and Lea, who has no phone yet, so hers must be **NULL**.",
      "3. Make `pets` so the starter's INSERTs work, with five columns in this order: `id`, a primary key that numbers itself; `name`, TEXT that can never be empty; `animal`, TEXT; `age`, a whole number; and `owner_id`, a whole number, the `id` of the pet's owner.",
      "4. Bantay had a birthday: add 1 to his age.",
      "5. Make three views. `no_phone`: the **name** of every owner with no phone. `pet_list`: the pet's **name**, **animal**, **age** and **owner's name** for the **cats and dogs** only, sorted by pet name. `busy_owners`: each owner's name and **how many pets** they have, keeping owners with **2 or more**, most first.",
      { code: "pet_list:\nBantay   | dog | 5    | Mika\nChoco    | dog | 7    | Juan\nMingming | cat | NULL | Mika\n...", lang: "sql" },
      { tip: "Nobody knows Mingming's age, so it stays NULL. To find a missing phone, write `phone IS NULL`, because `phone = NULL` never matches anything." },
    ],
    file: "pet_clinic.sql",
    starter:
      "DROP VIEW IF EXISTS no_phone;\nDROP VIEW IF EXISTS pet_list;\nDROP VIEW IF EXISTS busy_owners;\nDROP TABLE IF EXISTS pets;\nDROP TABLE IF EXISTS owners;\n\n-- 1. Make the owners table: id, name, phone.\n\n\n-- 2. Add Mika, Juan and Lea, in that order. Lea has no phone yet.\n\n\n-- 3. Make the pets table so these INSERTs work: id, name, animal, age, owner_id.\n\n\nINSERT INTO pets (name, animal, age, owner_id) VALUES\n  ('Bantay', 'dog', 4, 1),\n  ('Muning', 'cat', 2, 1),\n  ('Choco', 'dog', 7, 2),\n  ('Kiwi', 'bird', 1, 3),\n  ('Bubbles', 'fish', 1, 2);\nINSERT INTO pets (name, animal, owner_id) VALUES ('Mingming', 'cat', 1);\n\n-- 4. Bantay had a birthday: add 1 to his age.\n\n-- 5. View no_phone: names of owners with no phone.\n\n-- 6. View pet_list: pet, animal, age and owner of the cats and dogs, by pet name.\n\n-- 7. View busy_owners: owner and number of pets, 2 or more, most first.\n\n\nSELECT * FROM pet_list;\n",
    tests: [
      { name: "owners: columns, types and keys", query: "SELECT name, upper(type), \"notnull\", pk FROM pragma_table_info('owners') ORDER BY cid", rows: [["id", "INTEGER", 0, 1], ["name", "TEXT", 1, 0], ["phone", "TEXT", 0, 0]] },
      { name: "pets: columns, types and keys", query: "SELECT name, upper(type), \"notnull\", pk FROM pragma_table_info('pets') ORDER BY cid", rows: [["id", "INTEGER", 0, 1], ["name", "TEXT", 1, 0], ["animal", "TEXT", 0, 0], ["age", "INTEGER", 0, 0], ["owner_id", "INTEGER", 0, 0]] },
      { name: "owners in order, Lea has no phone", query: "SELECT id, name, phone FROM owners ORDER BY id", rows: [[1, "Mika", "0917 111 2222"], [2, "Juan", "0918 333 4444"], [3, "Lea", null]] },
      { name: "no_phone: only Lea", query: "SELECT * FROM no_phone ORDER BY 1", rows: [["Lea"]] },
      { name: "pet_list: cats and dogs by name, Bantay is 5", query: "SELECT * FROM pet_list", rows: [["Bantay", "dog", 5, "Mika"], ["Choco", "dog", 7, "Juan"], ["Mingming", "cat", null, "Mika"], ["Muning", "cat", 2, "Mika"]] },
      { name: "busy_owners: 2 or more pets, most first", query: "SELECT * FROM busy_owners", rows: [["Mika", 3], ["Juan", 2]] },
    ],
    hints: [
      "Make each table before you add rows to it. Leave the id out of your INSERTs so SQLite numbers the rows itself, and leave the phone out for Lea so it is NULL.",
      "CREATE TABLE owners (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT); and the birthday is UPDATE pets SET age = age + 1 WHERE name = 'Bantay';",
      "no_phone uses WHERE phone IS NULL. pet_list and busy_owners both use FROM pets JOIN owners ON pets.owner_id = owners.id. Add WHERE pets.animal IN ('cat', 'dog') to pet_list, and GROUP BY owners.name HAVING COUNT(*) >= 2 ORDER BY COUNT(*) DESC to busy_owners.",
    ],
    solution:
      "DROP VIEW IF EXISTS no_phone;\nDROP VIEW IF EXISTS pet_list;\nDROP VIEW IF EXISTS busy_owners;\nDROP TABLE IF EXISTS pets;\nDROP TABLE IF EXISTS owners;\n\nCREATE TABLE owners (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  phone TEXT\n);\n\nINSERT INTO owners (name, phone) VALUES ('Mika', '0917 111 2222'), ('Juan', '0918 333 4444');\nINSERT INTO owners (name) VALUES ('Lea');\n\nCREATE TABLE pets (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  animal TEXT,\n  age INTEGER,\n  owner_id INTEGER\n);\n\nINSERT INTO pets (name, animal, age, owner_id) VALUES\n  ('Bantay', 'dog', 4, 1),\n  ('Muning', 'cat', 2, 1),\n  ('Choco', 'dog', 7, 2),\n  ('Kiwi', 'bird', 1, 3),\n  ('Bubbles', 'fish', 1, 2);\nINSERT INTO pets (name, animal, owner_id) VALUES ('Mingming', 'cat', 1);\n\nUPDATE pets SET age = age + 1 WHERE name = 'Bantay';\n\nCREATE VIEW no_phone AS\nSELECT name FROM owners WHERE phone IS NULL;\n\nCREATE VIEW pet_list AS\nSELECT pets.name AS pet, pets.animal, pets.age, owners.name AS owner\nFROM pets\nJOIN owners ON pets.owner_id = owners.id\nWHERE pets.animal IN ('cat', 'dog')\nORDER BY pets.name;\n\nCREATE VIEW busy_owners AS\nSELECT owners.name, COUNT(*) AS pets\nFROM pets\nJOIN owners ON pets.owner_id = owners.id\nGROUP BY owners.name\nHAVING COUNT(*) >= 2\nORDER BY COUNT(*) DESC;\n\nSELECT * FROM no_phone;\nSELECT * FROM pet_list;\nSELECT * FROM busy_owners;\n",
  },
  {
    id: "sql-name-tags",
    course: "sql",
    title: "Name tags",
    level: 2,
    brief: [
      "A small resort asks its guests to type in their own names, and it shows: there are spaces and capitals everywhere. The starter makes the `guests` table with `id`, `first`, `last`, `town`, `spent` (whole pesos) and `visits`. Do not change the table. Make two views:",
      "1. `tags`: the **id** and one **text** per guest, in the order of the id. The text is the first name in capitals, a space, the first letter of the last name in capitals, a full stop, a space, and the first three letters of the town in capitals in brackets. Tidy the spaces with `trim`.",
      "2. `per_visit`: the **first name** without spaces and in small letters, and what the guest **spent per visit**, rounded to 2 decimals, sorted by that name.",
      { code: "tags:                  per_visit:\n1 | ANA C. (CEB)       ana  | 166.67\n2 | BEN R. (DAV)       ben  | 47.5\n...                    ...", lang: "sql" },
      { tip: "`spent` and `visits` are both whole numbers. 95 / 2 is 47 in SQLite, so make one of them a decimal number first." },
    ],
    file: "name_tags.sql",
    starter: "DROP VIEW IF EXISTS tags;\nDROP VIEW IF EXISTS per_visit;\nDROP TABLE IF EXISTS guests;\n\nCREATE TABLE guests (id INTEGER PRIMARY KEY, first TEXT, last TEXT, town TEXT, spent INTEGER, visits INTEGER);\nINSERT INTO guests (first, last, town, spent, visits) VALUES\n  ('  ana', 'cruz', 'Cebu', 500, 3),\n  ('Ben ', 'REYES', 'davao', 95, 2),\n  ('MIKA', ' tan', 'cebu', 1200, 7),\n  ('lito', 'Santos ', 'Iloilo', 60, 1);\n\n-- 1. View tags: id and a text such as ANA C. (CEB), by id.\n\n-- 2. View per_visit: tidy first name and spent per visit, 2 decimals, by name.\n\n",
    tests: [
      { name: "tags: one text per guest", query: "SELECT * FROM tags", rows: [[1, "ANA C. (CEB)"], [2, "BEN R. (DAV)"], [3, "MIKA T. (CEB)"], [4, "LITO S. (ILO)"]] },
      { name: "per_visit: the tidy names, sorted", query: "SELECT * FROM per_visit", rows: [["ana", 166.67], ["ben", 47.5], ["lito", 60.0], ["mika", 171.43]] },
      { name: "the guests table is unchanged", query: "SELECT COUNT(*), SUM(length(first)) FROM guests", rows: [[4, 17]] },
    ],
    hints: [
      "Build the tag piece by piece and look at it after each one. Start with SELECT id, upper(trim(first)) || ' ' FROM guests;",
      "The first letter of the last name is upper(substr(trim(last), 1, 1)), and the town is upper(substr(town, 1, 3)). Put the full stop and the brackets in as texts: '. (' and ')'.",
      "For per_visit: SELECT lower(trim(first)) AS name, round(spent * 1.0 / visits, 2) FROM guests ORDER BY name;",
    ],
    solution: "DROP VIEW IF EXISTS tags;\nDROP VIEW IF EXISTS per_visit;\nDROP TABLE IF EXISTS guests;\n\nCREATE TABLE guests (id INTEGER PRIMARY KEY, first TEXT, last TEXT, town TEXT, spent INTEGER, visits INTEGER);\nINSERT INTO guests (first, last, town, spent, visits) VALUES\n  ('  ana', 'cruz', 'Cebu', 500, 3),\n  ('Ben ', 'REYES', 'davao', 95, 2),\n  ('MIKA', ' tan', 'cebu', 1200, 7),\n  ('lito', 'Santos ', 'Iloilo', 60, 1);\n\nCREATE VIEW tags AS\nSELECT id, upper(trim(first)) || ' ' || upper(substr(trim(last), 1, 1)) || '. (' || upper(substr(town, 1, 3)) || ')' AS tag\nFROM guests\nORDER BY id;\n\nCREATE VIEW per_visit AS\nSELECT lower(trim(first)) AS name, round(spent * 1.0 / visits, 2) AS each_visit\nFROM guests\nORDER BY name;\n\nSELECT * FROM tags;\nSELECT * FROM per_visit;\n",
  },
  {
    id: "sql-song-chart",
    course: "sql",
    title: "Song chart",
    level: 2,
    brief: [
      "A school radio station keeps its songs in a table `songs` with `title`, `artist`, `genre`, `plays` and the `day` each song came out. Make four views:",
      "1. `genres`: every **genre** once, A to Z.",
      "2. `chart`: the **genre**, **title** and **plays** of every song. Genres go A to Z, the most played song comes first in each genre, and songs with equal plays go by title, A to Z.",
      "3. `newest`: the **title** and **day** of the 3 newest songs, newest first. Songs from the same day go by title.",
      "4. `artist_count`: one number, how many **different** artists there are.",
      { code: "genres:   newest:\nfolk      Payday     | 2026-03-14\npop       Night Bus  | 2026-03-02\nrock      Rain Again | 2026-03-02", lang: "sql" },
      { tip: "DESC goes only with the column right before it. The days are written year first, so they sort in the right order as text." },
    ],
    file: "song_chart.sql",
    starter: "DROP VIEW IF EXISTS genres;\nDROP VIEW IF EXISTS chart;\nDROP VIEW IF EXISTS newest;\nDROP VIEW IF EXISTS artist_count;\nDROP TABLE IF EXISTS songs;\n\nCREATE TABLE songs (title TEXT, artist TEXT, genre TEXT, plays INTEGER, day TEXT);\nINSERT INTO songs VALUES\n  ('Sunny Road', 'Lia', 'pop', 420, '2026-01-15'),\n  ('Night Bus', 'The Tricycles', 'rock', 310, '2026-03-02'),\n  ('Mango Tree', 'Lia', 'folk', 150, '2025-11-30'),\n  ('Blue Jeep', 'Kiko', 'pop', 500, '2026-02-20'),\n  ('Loud Shoes', 'The Tricycles', 'rock', 310, '2025-12-24'),\n  ('Rain Again', 'Kiko', 'folk', 275, '2026-03-02'),\n  ('Payday', 'Dora', 'pop', 420, '2026-03-14');\n\n-- 1. View genres: each genre once, A to Z.\n\n-- 2. View chart: genre, title, plays. Sort by three columns.\n\n-- 3. View newest: title and day of the 3 newest songs.\n\n-- 4. View artist_count: how many different artists.\n\n",
    tests: [
      { name: "genres: once each, A to Z", query: "SELECT * FROM genres", rows: [["folk"], ["pop"], ["rock"]] },
      { name: "chart: sorted by genre, plays and title", query: "SELECT * FROM chart", rows: [["folk", "Rain Again", 275], ["folk", "Mango Tree", 150], ["pop", "Blue Jeep", 500], ["pop", "Payday", 420], ["pop", "Sunny Road", 420], ["rock", "Loud Shoes", 310], ["rock", "Night Bus", 310]] },
      { name: "newest: three songs, newest first", query: "SELECT * FROM newest", rows: [["Payday", "2026-03-14"], ["Night Bus", "2026-03-02"], ["Rain Again", "2026-03-02"]] },
      { name: "artist_count: different artists", query: "SELECT * FROM artist_count", rows: [[4]] },
    ],
    hints: [
      "DISTINCT stands right after SELECT: SELECT DISTINCT genre FROM songs ORDER BY genre;",
      "In the chart, say which column decides first: ORDER BY genre, plays DESC, title. In newest: ORDER BY day DESC, title LIMIT 3.",
      "CREATE VIEW artist_count AS SELECT COUNT(DISTINCT artist) FROM songs;",
    ],
    solution: "DROP VIEW IF EXISTS genres;\nDROP VIEW IF EXISTS chart;\nDROP VIEW IF EXISTS newest;\nDROP VIEW IF EXISTS artist_count;\nDROP TABLE IF EXISTS songs;\n\nCREATE TABLE songs (title TEXT, artist TEXT, genre TEXT, plays INTEGER, day TEXT);\nINSERT INTO songs VALUES\n  ('Sunny Road', 'Lia', 'pop', 420, '2026-01-15'),\n  ('Night Bus', 'The Tricycles', 'rock', 310, '2026-03-02'),\n  ('Mango Tree', 'Lia', 'folk', 150, '2025-11-30'),\n  ('Blue Jeep', 'Kiko', 'pop', 500, '2026-02-20'),\n  ('Loud Shoes', 'The Tricycles', 'rock', 310, '2025-12-24'),\n  ('Rain Again', 'Kiko', 'folk', 275, '2026-03-02'),\n  ('Payday', 'Dora', 'pop', 420, '2026-03-14');\n\nCREATE VIEW genres AS\nSELECT DISTINCT genre FROM songs ORDER BY genre;\n\nCREATE VIEW chart AS\nSELECT genre, title, plays FROM songs\nORDER BY genre, plays DESC, title;\n\nCREATE VIEW newest AS\nSELECT title, day FROM songs\nORDER BY day DESC, title\nLIMIT 3;\n\nCREATE VIEW artist_count AS\nSELECT COUNT(DISTINCT artist) AS artists FROM songs;\n\nSELECT * FROM genres;\nSELECT * FROM chart;\nSELECT * FROM newest;\nSELECT * FROM artist_count;\n",
  },
  {
    id: "sql-fun-run",
    course: "sql",
    title: "Fun run results",
    level: 3,
    brief: [
      "This is a **project**: it combines *Changing rows and joining tables*, *Picking groups with HAVING*, *Functions for text and numbers* and *Sorting by several columns, and DISTINCT*.",
      "The barangay **fun run** is over and the results must go on the wall. The starter makes `teams` (`id`, `name`) and `runners` (`id`, `name`, `town`, `team_id`, and the time as `minutes` and `seconds`). The names and towns were typed in a hurry. Do five things:",
      "1. Clean the table itself with an **UPDATE**: every runner's `name` and `town` without spaces at the ends, and in **small letters**.",
      "2. Make a view `results`: the runner's **name**, the **team's name** and the whole time in **seconds** (24 minutes and 30 seconds is 1470). Fastest first; equal times go by name, A to Z.",
      "3. Make a view `team_averages`: the **team's name** and its **average time in minutes**, rounded to 1 decimal. Keep only the teams with **2 or more** runners, fastest team first.",
      "4. Make a view `towns`: each different **town** once, in capitals, A to Z.",
      "5. Make a view `badges`: one text per runner such as `ANA of Agila`, sorted by the team's name and then the runner's name.",
      { code: "results:              team_averages:   towns:\nben | Tamaraw | 1385  Tamaraw | 23.1   CEBU\ndan | Tamaraw | 1385  ...              ...\n...", lang: "sql" },
      { tip: "Do the UPDATE first, then the views need no `trim`. One UPDATE can set both columns: `SET name = ..., town = ...`. It has no WHERE, because here every row really should change." },
    ],
    file: "fun_run.sql",
    starter: "DROP VIEW IF EXISTS results;\nDROP VIEW IF EXISTS team_averages;\nDROP VIEW IF EXISTS towns;\nDROP VIEW IF EXISTS badges;\nDROP TABLE IF EXISTS runners;\nDROP TABLE IF EXISTS teams;\n\nCREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO teams (name) VALUES ('Agila'), ('Tamaraw'), ('Pawikan');\n\nCREATE TABLE runners (id INTEGER PRIMARY KEY, name TEXT, town TEXT, team_id INTEGER, minutes INTEGER, seconds INTEGER);\nINSERT INTO runners (name, town, team_id, minutes, seconds) VALUES\n  (' ana', 'Cebu', 1, 24, 30),\n  ('Ben  ', 'cebu ', 2, 23, 5),\n  ('CARLA', 'Mandaue', 1, 27, 0),\n  ('dan', 'mandaue', 2, 23, 5),\n  ('Ella ', 'Toledo', 3, 31, 45),\n  ('  fe', 'CEBU', 1, 24, 0);\n\n-- 1. Clean name and town in every row.\n\n-- 2. View results: name, team name, time in seconds. Fastest first, then by name.\n\n-- 3. View team_averages: team name, average minutes (1 decimal), teams of 2 or more.\n\n-- 4. View towns: each town once, in capitals, A to Z.\n\n-- 5. View badges: ANA of Agila, by team name, then runner name.\n\n",
    tests: [
      { name: "names and towns are clean", query: "SELECT name, town FROM runners ORDER BY id", rows: [["ana", "cebu"], ["ben", "cebu"], ["carla", "mandaue"], ["dan", "mandaue"], ["ella", "toledo"], ["fe", "cebu"]] },
      { name: "results: fastest first, ties by name", query: "SELECT * FROM results", rows: [["ben", "Tamaraw", 1385], ["dan", "Tamaraw", 1385], ["fe", "Agila", 1440], ["ana", "Agila", 1470], ["carla", "Agila", 1620], ["ella", "Pawikan", 1905]] },
      { name: "team_averages: 2 or more runners, in minutes", query: "SELECT * FROM team_averages", rows: [["Tamaraw", 23.1], ["Agila", 25.2]] },
      { name: "towns: once each, in capitals", query: "SELECT * FROM towns", rows: [["CEBU"], ["MANDAUE"], ["TOLEDO"]] },
      { name: "badges: by team, then by name", query: "SELECT * FROM badges", rows: [["ANA of Agila"], ["CARLA of Agila"], ["FE of Agila"], ["ELLA of Pawikan"], ["BEN of Tamaraw"], ["DAN of Tamaraw"]] },
    ],
    hints: [
      "UPDATE runners SET name = lower(trim(name)), town = lower(trim(town)); and check it with a SELECT before you go on.",
      "The whole time in seconds is minutes * 60 + seconds. Three of the views need FROM runners JOIN teams ON runners.team_id = teams.id, and names that are in both tables must be written as runners.name or teams.name.",
      "For team_averages: SELECT teams.name, round(AVG(minutes * 60 + seconds) / 60, 1) AS average ... GROUP BY teams.name HAVING COUNT(*) >= 2 ORDER BY average. For the badges: upper(runners.name) || ' of ' || teams.name.",
    ],
    solution: "DROP VIEW IF EXISTS results;\nDROP VIEW IF EXISTS team_averages;\nDROP VIEW IF EXISTS towns;\nDROP VIEW IF EXISTS badges;\nDROP TABLE IF EXISTS runners;\nDROP TABLE IF EXISTS teams;\n\nCREATE TABLE teams (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO teams (name) VALUES ('Agila'), ('Tamaraw'), ('Pawikan');\n\nCREATE TABLE runners (id INTEGER PRIMARY KEY, name TEXT, town TEXT, team_id INTEGER, minutes INTEGER, seconds INTEGER);\nINSERT INTO runners (name, town, team_id, minutes, seconds) VALUES\n  (' ana', 'Cebu', 1, 24, 30),\n  ('Ben  ', 'cebu ', 2, 23, 5),\n  ('CARLA', 'Mandaue', 1, 27, 0),\n  ('dan', 'mandaue', 2, 23, 5),\n  ('Ella ', 'Toledo', 3, 31, 45),\n  ('  fe', 'CEBU', 1, 24, 0);\n\nUPDATE runners SET name = lower(trim(name)), town = lower(trim(town));\n\nCREATE VIEW results AS\nSELECT runners.name AS runner, teams.name AS team, minutes * 60 + seconds AS total\nFROM runners\nJOIN teams ON runners.team_id = teams.id\nORDER BY total, runners.name;\n\nCREATE VIEW team_averages AS\nSELECT teams.name AS team, round(AVG(minutes * 60 + seconds) / 60, 1) AS average\nFROM runners\nJOIN teams ON runners.team_id = teams.id\nGROUP BY teams.name\nHAVING COUNT(*) >= 2\nORDER BY average;\n\nCREATE VIEW towns AS\nSELECT DISTINCT upper(town) AS town FROM runners ORDER BY town;\n\nCREATE VIEW badges AS\nSELECT upper(runners.name) || ' of ' || teams.name AS badge\nFROM runners\nJOIN teams ON runners.team_id = teams.id\nORDER BY teams.name, runners.name;\n\nSELECT * FROM results;\nSELECT * FROM team_averages;\nSELECT * FROM towns;\nSELECT * FROM badges;\n",
  },
];
