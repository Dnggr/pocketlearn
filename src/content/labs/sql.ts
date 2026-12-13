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
      "1. Ben has moved: change his city to `Davao`. 2. Order 4 was cancelled: delete it. 3. Make a view `answer` that lists every order as the customer's **name**, the **item** and the **price**, sorted by order id. 4. Make a view `totals` with one row per customer who has orders: their **name** and the **total** they spent, sorted by name.",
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
];
