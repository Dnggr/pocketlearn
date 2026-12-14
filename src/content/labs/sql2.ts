import type { Lab } from "../types";

export const sql2Labs: Lab[] = [
  {
    id: "sql2-fun-run",
    course: "sql-2",
    title: "Fun run",
    level: 2,
    brief: [
      "The school held a **fun run**. The starter makes two tables: `runners` (name, club, minutes) and `clubs` (name, city). Make three views, each with a **subquery**:",
      "1. `fast`: the **name** and **minutes** of every runner who was faster than the average, so fewer minutes than the average, fastest first.",
      "2. `fastest`: the **name** and **minutes** of the fastest runner. Find the smallest time with a subquery; do not use LIMIT.",
      "3. `davao`: the **name** of every runner whose club is in Davao, sorted by name.",
      { code: "fast:          fastest:     davao:\nDina | 26      Dina | 26    Ana\nAna  | 28                   Cy\n...                         ...", lang: "sql" },
      { tip: "Do not type the average yourself: a new runner would change it. Let `(SELECT AVG(minutes) FROM runners)` work it out." },
    ],
    file: "fun_run.sql",
    starter:
      "DROP VIEW IF EXISTS fast;\nDROP VIEW IF EXISTS fastest;\nDROP VIEW IF EXISTS davao;\nDROP TABLE IF EXISTS runners;\nDROP TABLE IF EXISTS clubs;\n\nCREATE TABLE clubs (name TEXT, city TEXT);\nINSERT INTO clubs VALUES ('Sunrise', 'Davao'), ('Bayside', 'Cebu'), ('Hilltop', 'Davao');\n\nCREATE TABLE runners (name TEXT, club TEXT, minutes INTEGER);\nINSERT INTO runners VALUES\n  ('Ana', 'Sunrise', 28),\n  ('Ben', 'Bayside', 35),\n  ('Cy', 'Hilltop', 31),\n  ('Dina', 'Bayside', 26),\n  ('Eli', 'Sunrise', 40),\n  ('Fay', 'Hilltop', 30);\n\n-- 1. View fast: name and minutes, faster than the average, fastest first.\n\n-- 2. View fastest: name and minutes of the fastest runner (no LIMIT).\n\n-- 3. View davao: names of the runners whose club is in Davao, by name.\n\n",
    tests: [
      { name: "fast: under the average, fastest first", query: "SELECT * FROM fast", rows: [["Dina", 26], ["Ana", 28], ["Fay", 30], ["Cy", 31]] },
      { name: "fastest: Dina", query: "SELECT * FROM fastest", rows: [["Dina", 26]] },
      { name: "davao: Sunrise and Hilltop runners", query: "SELECT * FROM davao", rows: [["Ana"], ["Cy"], ["Eli"], ["Fay"]] },
      { name: "uses a subquery for the average", contains: "\\(\\s*SELECT\\s+AVG", hint: "Work the average out with a subquery: WHERE minutes < (SELECT AVG(minutes) FROM runners)" },
    ],
    hints: [
      "CREATE VIEW fast AS SELECT name, minutes FROM runners WHERE minutes < (SELECT AVG(minutes) FROM runners) ORDER BY minutes;",
      "For fastest, compare with (SELECT MIN(minutes) FROM runners). For davao, the subquery lists clubs: WHERE club IN (SELECT name FROM clubs WHERE city = 'Davao').",
    ],
    solution:
      "DROP VIEW IF EXISTS fast;\nDROP VIEW IF EXISTS fastest;\nDROP VIEW IF EXISTS davao;\nDROP TABLE IF EXISTS runners;\nDROP TABLE IF EXISTS clubs;\n\nCREATE TABLE clubs (name TEXT, city TEXT);\nINSERT INTO clubs VALUES ('Sunrise', 'Davao'), ('Bayside', 'Cebu'), ('Hilltop', 'Davao');\n\nCREATE TABLE runners (name TEXT, club TEXT, minutes INTEGER);\nINSERT INTO runners VALUES\n  ('Ana', 'Sunrise', 28),\n  ('Ben', 'Bayside', 35),\n  ('Cy', 'Hilltop', 31),\n  ('Dina', 'Bayside', 26),\n  ('Eli', 'Sunrise', 40),\n  ('Fay', 'Hilltop', 30);\n\nCREATE VIEW fast AS\nSELECT name, minutes\nFROM runners\nWHERE minutes < (SELECT AVG(minutes) FROM runners)\nORDER BY minutes;\n\nCREATE VIEW fastest AS\nSELECT name, minutes\nFROM runners\nWHERE minutes = (SELECT MIN(minutes) FROM runners);\n\nCREATE VIEW davao AS\nSELECT name\nFROM runners\nWHERE club IN (SELECT name FROM clubs WHERE city = 'Davao')\nORDER BY name;\n\nSELECT * FROM fast;\nSELECT * FROM fastest;\nSELECT * FROM davao;\n",
  },
  {
    id: "sql2-class-contacts",
    course: "sql-2",
    title: "Class contacts",
    level: 2,
    brief: [
      "The class adviser keeps a table `members` with each student's name, email, phone and age. Lots of it is missing: NULL. Make three views:",
      "1. `no_contact`: the **name** of every member with **no email and no phone**, by name. The starter has a try at it, but it shows nobody. Fix it.",
      "2. `reach`: every member's **name** and **how to reach them**: their email, or their phone if there is no email, or `ask in person` if there is neither. Sort by name.",
      "3. `ages`: **one row** with three numbers: how many members there are, how many have a known age, and the **average of the known ages**.",
      { code: "reach:                      ages:\nAna  | ana@mail.ph          5 | 3 | 14.0\nBen  | 0918 333 4444\nCy   | ask in person\n...", lang: "sql" },
    ],
    file: "class_contacts.sql",
    starter:
      "DROP VIEW IF EXISTS no_contact;\nDROP VIEW IF EXISTS reach;\nDROP VIEW IF EXISTS ages;\nDROP TABLE IF EXISTS members;\n\nCREATE TABLE members (name TEXT, email TEXT, phone TEXT, age INTEGER);\nINSERT INTO members VALUES\n  ('Ana', 'ana@mail.ph', '0917 111 2222', 12),\n  ('Ben', NULL, '0918 333 4444', 14),\n  ('Cy', NULL, NULL, NULL),\n  ('Dina', 'dina@mail.ph', NULL, 16),\n  ('Eli', NULL, NULL, NULL);\n\n-- 1. Fix this view: it should show Cy and Eli.\nCREATE VIEW no_contact AS\nSELECT name FROM members\nWHERE email = NULL AND phone = NULL\nORDER BY name;\n\n-- 2. View reach: name and email, else phone, else 'ask in person', by name.\n\n-- 3. View ages: number of members, number of known ages, average known age.\n\n\nSELECT * FROM no_contact;\n",
    tests: [
      { name: "no_contact: Cy and Eli", query: "SELECT * FROM no_contact", rows: [["Cy"], ["Eli"]] },
      { name: "reach: email, else phone, else ask", query: "SELECT * FROM reach", rows: [["Ana", "ana@mail.ph"], ["Ben", "0918 333 4444"], ["Cy", "ask in person"], ["Dina", "dina@mail.ph"], ["Eli", "ask in person"]] },
      { name: "ages: 5 members, 3 known ages, average 14", query: "SELECT * FROM ages", rows: [[5, 3, 14.0]] },
    ],
    hints: [
      "`= NULL` is never true. A missing value is found with IS NULL.",
      "COALESCE takes as many values as you like and gives the first that is not NULL: COALESCE(email, phone, 'ask in person').",
      "COUNT(*) counts the rows, COUNT(age) only the known ages, and AVG(age) skips the NULLs by itself.",
    ],
    solution:
      "DROP VIEW IF EXISTS no_contact;\nDROP VIEW IF EXISTS reach;\nDROP VIEW IF EXISTS ages;\nDROP TABLE IF EXISTS members;\n\nCREATE TABLE members (name TEXT, email TEXT, phone TEXT, age INTEGER);\nINSERT INTO members VALUES\n  ('Ana', 'ana@mail.ph', '0917 111 2222', 12),\n  ('Ben', NULL, '0918 333 4444', 14),\n  ('Cy', NULL, NULL, NULL),\n  ('Dina', 'dina@mail.ph', NULL, 16),\n  ('Eli', NULL, NULL, NULL);\n\nCREATE VIEW no_contact AS\nSELECT name FROM members\nWHERE email IS NULL AND phone IS NULL\nORDER BY name;\n\nCREATE VIEW reach AS\nSELECT name, COALESCE(email, phone, 'ask in person') AS contact\nFROM members\nORDER BY name;\n\nCREATE VIEW ages AS\nSELECT COUNT(*), COUNT(age), AVG(age)\nFROM members;\n\nSELECT * FROM no_contact;\nSELECT * FROM reach;\nSELECT * FROM ages;\n",
  },
  {
    id: "sql2-ticket-prices",
    course: "sql-2",
    title: "Ticket prices",
    level: 2,
    brief: [
      "A museum charges by age. Under 4 is a `baby` ticket and free. Under 12 is `child`, 50 pesos. 60 and over is `senior`, 70 pesos. Everyone else is `adult`, 100 pesos.",
      "1. Make a view `tickets` with each visitor's **name**, ticket **type** and **price**, sorted by name. Use **CASE** for the type and for the price.",
      "2. Make a view `takings` with one row per ticket type: the **type**, **how many** were sold and **how much** they made, sorted by type.",
      { code: "tickets:                  takings:\nAna  | child  | 50        adult  | 3 | 300\nBen  | adult  | 100       baby   | 1 | 0\n...                       ...", lang: "sql" },
      { tip: "Mind the edges: Ben is exactly 12, so he is an adult, and Dina is exactly 60, so she is a senior. A view can be built on another view: `FROM tickets` works." },
    ],
    file: "tickets.sql",
    starter:
      "DROP VIEW IF EXISTS takings;\nDROP VIEW IF EXISTS tickets;\nDROP TABLE IF EXISTS visitors;\n\nCREATE TABLE visitors (name TEXT, age INTEGER);\nINSERT INTO visitors VALUES\n  ('Ana', 8), ('Ben', 12), ('Cy', 35), ('Dina', 60),\n  ('Eli', 59), ('Fay', 3), ('Gino', 71);\n\n-- 1. View tickets: name, type and price. Finish both CASEs.\nCREATE VIEW tickets AS\nSELECT name,\n  CASE\n    WHEN age < 12 THEN 'child'\n    ELSE 'adult'\n  END AS type,\n  CASE\n    WHEN age < 12 THEN 50\n    ELSE 100\n  END AS price\nFROM visitors\nORDER BY name;\n\n-- 2. View takings: type, number sold and total, by type.\n\n\nSELECT * FROM tickets;\n",
    tests: [
      {
        name: "tickets: type and price for everyone",
        query: "SELECT * FROM tickets",
        rows: [["Ana", "child", 50], ["Ben", "adult", 100], ["Cy", "adult", 100], ["Dina", "senior", 70], ["Eli", "adult", 100], ["Fay", "baby", 0], ["Gino", "senior", 70]],
      },
      { name: "takings: one row per type", query: "SELECT * FROM takings", rows: [["adult", 3, 300], ["baby", 1, 0], ["child", 1, 50], ["senior", 2, 140]] },
    ],
    hints: [
      "Put the youngest first: WHEN age < 4 THEN 'baby', then WHEN age < 12 THEN 'child', then WHEN age >= 60 THEN 'senior', and ELSE 'adult'.",
      "CREATE VIEW takings AS SELECT type, COUNT(*), SUM(price) FROM tickets GROUP BY type ORDER BY type;",
    ],
    solution:
      "DROP VIEW IF EXISTS takings;\nDROP VIEW IF EXISTS tickets;\nDROP TABLE IF EXISTS visitors;\n\nCREATE TABLE visitors (name TEXT, age INTEGER);\nINSERT INTO visitors VALUES\n  ('Ana', 8), ('Ben', 12), ('Cy', 35), ('Dina', 60),\n  ('Eli', 59), ('Fay', 3), ('Gino', 71);\n\nCREATE VIEW tickets AS\nSELECT name,\n  CASE\n    WHEN age < 4 THEN 'baby'\n    WHEN age < 12 THEN 'child'\n    WHEN age >= 60 THEN 'senior'\n    ELSE 'adult'\n  END AS type,\n  CASE\n    WHEN age < 4 THEN 0\n    WHEN age < 12 THEN 50\n    WHEN age >= 60 THEN 70\n    ELSE 100\n  END AS price\nFROM visitors\nORDER BY name;\n\nCREATE VIEW takings AS\nSELECT type, COUNT(*) AS sold, SUM(price) AS total\nFROM tickets\nGROUP BY type\nORDER BY type;\n\nSELECT * FROM tickets;\nSELECT * FROM takings;\n",
  },
  {
    id: "sql2-corner-shop",
    course: "sql-2",
    title: "Corner shop report",
    level: 3,
    brief: [
      "The corner shop keeps three tables: `customers` (id, name), `products` (id, name, price) and `orders` (id, customer_id, product_id, qty). Each order links one customer to one product. Make three views:",
      "1. `order_lines`: for every order, the **customer's name**, the **product's name**, the **qty** and the **cost** (qty times price), sorted by order id. This joins all three tables.",
      "2. `no_orders`: the **name** of every customer who has **never ordered**.",
      "3. `product_sales`: **every product**, even one nobody bought, with the **total qty** sold, sorted by product name. A product nobody bought shows **0**, not NULL.",
      { code: "order_lines:                     product_sales:\nAna  | Pandesal | 10 | 50        Eggs     | 18\nBen  | Milk     | 1  | 40        Milk     | 1\n...                              ...\n                                 Rice     | 0", lang: "sql" },
      { tip: "A plain JOIN drops the customer and the product that have no orders. LEFT JOIN keeps them, with NULL in the orders columns; COALESCE turns a NULL total into 0." },
    ],
    file: "corner_shop.sql",
    starter:
      "DROP VIEW IF EXISTS order_lines;\nDROP VIEW IF EXISTS no_orders;\nDROP VIEW IF EXISTS product_sales;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS customers;\nDROP TABLE IF EXISTS products;\n\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO customers VALUES (1, 'Ana'), (2, 'Ben'), (3, 'Cy'), (4, 'Dina');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);\nINSERT INTO products VALUES (1, 'Pandesal', 5), (2, 'Milk', 40), (3, 'Eggs', 9), (4, 'Rice', 55);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO orders VALUES\n  (1, 1, 1, 10),\n  (2, 2, 2, 1),\n  (3, 1, 3, 6),\n  (4, 4, 1, 4),\n  (5, 2, 3, 12);\n\n-- 1. View order_lines: customer, product, qty, cost, by order id.\n\n-- 2. View no_orders: customers who never ordered.\n\n-- 3. View product_sales: every product and its total qty, 0 if none. Fix this one.\nCREATE VIEW product_sales AS\nSELECT products.name, SUM(orders.qty)\nFROM products\nJOIN orders ON orders.product_id = products.id\nGROUP BY products.name\nORDER BY products.name;\n\n\nSELECT * FROM product_sales;\n",
    tests: [
      { name: "order_lines: three tables joined", query: "SELECT * FROM order_lines", rows: [["Ana", "Pandesal", 10, 50], ["Ben", "Milk", 1, 40], ["Ana", "Eggs", 6, 54], ["Dina", "Pandesal", 4, 20], ["Ben", "Eggs", 12, 108]] },
      { name: "no_orders: Cy", query: "SELECT * FROM no_orders", rows: [["Cy"]] },
      { name: "product_sales: every product, 0 for Rice", query: "SELECT * FROM product_sales", rows: [["Eggs", 18], ["Milk", 1], ["Pandesal", 14], ["Rice", 0]] },
    ],
    hints: [
      "FROM orders JOIN customers ON customers.id = orders.customer_id JOIN products ON products.id = orders.product_id, and the cost is orders.qty * products.price.",
      "no_orders: FROM customers LEFT JOIN orders ON orders.customer_id = customers.id WHERE orders.id IS NULL.",
      "product_sales: make the JOIN a LEFT JOIN, and wrap the sum: COALESCE(SUM(orders.qty), 0).",
    ],
    solution:
      "DROP VIEW IF EXISTS order_lines;\nDROP VIEW IF EXISTS no_orders;\nDROP VIEW IF EXISTS product_sales;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS customers;\nDROP TABLE IF EXISTS products;\n\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO customers VALUES (1, 'Ana'), (2, 'Ben'), (3, 'Cy'), (4, 'Dina');\n\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER);\nINSERT INTO products VALUES (1, 'Pandesal', 5), (2, 'Milk', 40), (3, 'Eggs', 9), (4, 'Rice', 55);\n\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER, qty INTEGER);\nINSERT INTO orders VALUES\n  (1, 1, 1, 10),\n  (2, 2, 2, 1),\n  (3, 1, 3, 6),\n  (4, 4, 1, 4),\n  (5, 2, 3, 12);\n\nCREATE VIEW order_lines AS\nSELECT customers.name AS customer, products.name AS product, orders.qty, orders.qty * products.price AS cost\nFROM orders\nJOIN customers ON customers.id = orders.customer_id\nJOIN products ON products.id = orders.product_id\nORDER BY orders.id;\n\nCREATE VIEW no_orders AS\nSELECT customers.name\nFROM customers\nLEFT JOIN orders ON orders.customer_id = customers.id\nWHERE orders.id IS NULL;\n\nCREATE VIEW product_sales AS\nSELECT products.name, COALESCE(SUM(orders.qty), 0) AS sold\nFROM products\nLEFT JOIN orders ON orders.product_id = products.id\nGROUP BY products.name\nORDER BY products.name;\n\nSELECT * FROM order_lines;\nSELECT * FROM no_orders;\nSELECT * FROM product_sales;\n",
  },
  {
    id: "sql2-sign-up-sheet",
    course: "sql-2",
    title: "Sign-up sheet",
    level: 2,
    brief: [
      "Students signed up for clubs on a paper sheet, and it was typed in with mistakes. The starter loads it with `INSERT OR IGNORE`, so any row that breaks a rule of the table is skipped. But the `signups` table has no rules yet, so every bad row gets in. Rewrite its CREATE TABLE, keeping the five columns in order:",
      "`id`, a primary key that numbers itself; `email`, TEXT that can **never be empty** and is **unique**; `name`, TEXT that can **never be empty**; `age`, a whole number that must be **from 10 to 18** (use CHECK); and `club_id`, a whole number that is a **foreign key** to `clubs (id)`.",
      "Then add an **index** on `club_id`, and turn foreign keys on at the top of the file.",
      "Only Ana, Ben and Eli should get in. The second Ana uses an email that is already taken, Cy is too young, the fourth row has no name and Fay is too old.",
      { tip: "OR IGNORE skips rows that break UNIQUE, NOT NULL or CHECK. It does not skip a broken foreign key: that stops the file, which is why every club_id in the starter is a real club." },
    ],
    file: "sign_up.sql",
    starter:
      "PRAGMA foreign_keys = OFF;\nDROP TABLE IF EXISTS signups;\nDROP TABLE IF EXISTS clubs;\n\nCREATE TABLE clubs (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nINSERT INTO clubs (name) VALUES ('Chess'), ('Drama'), ('Robotics');\n\n-- Add the rules: UNIQUE, NOT NULL, CHECK and REFERENCES.\nCREATE TABLE signups (\n  id INTEGER PRIMARY KEY,\n  email TEXT,\n  name TEXT,\n  age INTEGER,\n  club_id INTEGER\n);\n\n-- Add an index on club_id here.\n\n\nINSERT OR IGNORE INTO signups (email, name, age, club_id) VALUES\n  ('ana@mail.ph', 'Ana', 12, 1),\n  ('ben@mail.ph', 'Ben', 15, 2),\n  ('ana@mail.ph', 'Ana again', 13, 3),\n  ('cy@mail.ph', 'Cy', 9, 1),\n  ('dina@mail.ph', NULL, 14, 3),\n  ('eli@mail.ph', 'Eli', 18, 3),\n  ('fay@mail.ph', 'Fay', 19, 2);\n\nSELECT * FROM signups;\n",
    tests: [
      { name: "only the good rows got in", query: "SELECT name, age, club_id FROM signups ORDER BY id", rows: [["Ana", 12, 1], ["Ben", 15, 2], ["Eli", 18, 3]] },
      { name: "email and name can never be empty", query: "SELECT name FROM pragma_table_info('signups') WHERE \"notnull\" = 1 ORDER BY cid", rows: [["email"], ["name"]] },
      { name: "club_id is a foreign key to clubs (id)", query: "SELECT \"table\", \"from\", \"to\" FROM pragma_foreign_key_list('signups')", rows: [["clubs", "club_id", "id"]] },
      { name: "an index on club_id", query: "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = 'signups' AND sql LIKE '%club_id%'", rows: [[1]] },
      { name: "foreign keys are turned on", contains: "PRAGMA\\s+foreign_keys\\s*=\\s*(ON|1|TRUE)", hint: "Change the first line to PRAGMA foreign_keys = ON;" },
    ],
    hints: [
      "email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, age INTEGER CHECK (age BETWEEN 10 AND 18), club_id INTEGER REFERENCES clubs (id)",
      "CREATE INDEX idx_signups_club ON signups (club_id); goes after the CREATE TABLE and before the INSERT.",
    ],
    solution:
      "PRAGMA foreign_keys = ON;\nDROP TABLE IF EXISTS signups;\nDROP TABLE IF EXISTS clubs;\n\nCREATE TABLE clubs (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);\nINSERT INTO clubs (name) VALUES ('Chess'), ('Drama'), ('Robotics');\n\nCREATE TABLE signups (\n  id INTEGER PRIMARY KEY,\n  email TEXT NOT NULL UNIQUE,\n  name TEXT NOT NULL,\n  age INTEGER CHECK (age BETWEEN 10 AND 18),\n  club_id INTEGER REFERENCES clubs (id)\n);\n\nCREATE INDEX idx_signups_club ON signups (club_id);\n\nINSERT OR IGNORE INTO signups (email, name, age, club_id) VALUES\n  ('ana@mail.ph', 'Ana', 12, 1),\n  ('ben@mail.ph', 'Ben', 15, 2),\n  ('ana@mail.ph', 'Ana again', 13, 3),\n  ('cy@mail.ph', 'Cy', 9, 1),\n  ('dina@mail.ph', NULL, 14, 3),\n  ('eli@mail.ph', 'Eli', 18, 3),\n  ('fay@mail.ph', 'Fay', 19, 2);\n\nSELECT * FROM signups;\n",
  },
  {
    id: "sql2-canteen",
    course: "sql-2",
    title: "School canteen",
    level: 3,
    brief: [
      "This is a **project**: it combines *Queries inside queries*, *Missing values: NULL*, *Choosing values with CASE*, *LEFT JOIN and three tables* and *Keys, rules and indexes*.",
      "The school canteen wants to know who buys what. The starter makes `students` (id, name) and `items` (id, name, price) and has the orders ready to load, but the `orders` table does not exist yet. Do five things:",
      "1. Turn foreign keys on, then make `orders` with four columns in this order: `id`, a primary key that numbers itself; `student_id`, a whole number that can **never be empty** and is a **foreign key** to `students (id)`; `item_id`, the same for `items (id)`; and `qty`, a whole number that can never be empty and must be **more than 0**. Add an **index** on `student_id`. The starter's `INSERT OR IGNORE` then skips the two bad orders.",
      "2. `menu`: every item's **name**, **price** and **band**, cheapest first. The band is `cheap` under 20 pesos, `regular` from 20 to 39 and `meal` from 40.",
      "3. `spending`: **every student**, even one who bought nothing, with the **total** they spent (qty times price), `0` for a student who bought nothing, most first, then by name.",
      "4. `big_spenders`: the **name** and **total** of the students who spent **more than the average** total, most first. Work the average out of `spending` with a subquery.",
      "5. `unsold`: the **name** of every item nobody ordered.",
      { code: "menu:                      spending:     big_spenders:\nTuron      | 12 | cheap    Dina | 102    Dina | 102\nBanana cue | 15 | cheap    Ana  | 85     Ana  | 85\nJuice      | 20 | regular  ...\n...                        Cy   | 0", lang: "sql" },
      { tip: "The average of the totals counts Cy's 0, so it is 252 / 5 = 50.4. A view can be used in another view: `FROM spending` works in big_spenders." },
    ],
    file: "canteen.sql",
    starter:
      "DROP VIEW IF EXISTS menu;\nDROP VIEW IF EXISTS big_spenders;\nDROP VIEW IF EXISTS spending;\nDROP VIEW IF EXISTS unsold;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS students;\nDROP TABLE IF EXISTS items;\n\nCREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO students (name) VALUES ('Ana'), ('Ben'), ('Cy'), ('Dina'), ('Eli');\n\nCREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, price INTEGER NOT NULL);\nINSERT INTO items (name, price) VALUES\n  ('Rice meal', 45), ('Banana cue', 15), ('Juice', 20), ('Turon', 12), ('Siopao', 30);\n\n-- 1. Foreign keys on, the orders table, and an index on student_id.\n\n\nINSERT OR IGNORE INTO orders (student_id, item_id, qty) VALUES\n  (1, 1, 1),\n  (1, 3, 2),\n  (2, 2, 3),\n  (4, 1, 2),\n  (4, 4, 1),\n  (5, 3, 1),\n  (2, 3, 0),\n  (3, NULL, 1);\n\n-- 2. View menu: name, price and band, cheapest first.\n\n-- 3. View spending: every student and their total, 0 if nothing, most first.\n\n-- 4. View big_spenders: students above the average total, most first.\n\n-- 5. View unsold: items nobody ordered.\n\n",
    tests: [
      { name: "orders: columns and rules", query: "SELECT name, upper(type), \"notnull\", pk FROM pragma_table_info('orders') ORDER BY cid", rows: [["id", "INTEGER", 0, 1], ["student_id", "INTEGER", 1, 0], ["item_id", "INTEGER", 1, 0], ["qty", "INTEGER", 1, 0]] },
      { name: "orders: the two bad rows were skipped", query: "SELECT COUNT(*), SUM(qty) FROM orders", rows: [[6, 10]] },
      { name: "orders: two foreign keys", query: "SELECT \"table\", \"from\", \"to\" FROM pragma_foreign_key_list('orders') ORDER BY \"from\"", rows: [["items", "item_id", "id"], ["students", "student_id", "id"]] },
      { name: "orders: an index on student_id", query: "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = 'orders' AND sql LIKE '%student_id%'", rows: [[1]] },
      { name: "menu: bands, cheapest first", query: "SELECT * FROM menu", rows: [["Turon", 12, "cheap"], ["Banana cue", 15, "cheap"], ["Juice", 20, "regular"], ["Siopao", 30, "regular"], ["Rice meal", 45, "meal"]] },
      { name: "spending: every student, most first", query: "SELECT * FROM spending", rows: [["Dina", 102], ["Ana", 85], ["Ben", 45], ["Eli", 20], ["Cy", 0]] },
      { name: "big_spenders: above the average", query: "SELECT * FROM big_spenders", rows: [["Dina", 102], ["Ana", 85]] },
      { name: "unsold: Siopao", query: "SELECT * FROM unsold", rows: [["Siopao"]] },
    ],
    hints: [
      "PRAGMA foreign_keys = ON; then CREATE TABLE orders (id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES students (id), item_id INTEGER NOT NULL REFERENCES items (id), qty INTEGER NOT NULL CHECK (qty > 0)); and CREATE INDEX idx_orders_student ON orders (student_id);",
      "menu needs CASE WHEN price < 20 THEN 'cheap' WHEN price < 40 THEN 'regular' ELSE 'meal' END. spending starts FROM students LEFT JOIN orders ON orders.student_id = students.id LEFT JOIN items ON items.id = orders.item_id, then GROUP BY students.id with COALESCE(SUM(orders.qty * items.price), 0) AS total.",
      "big_spenders: SELECT * FROM spending WHERE total > (SELECT AVG(total) FROM spending) ORDER BY total DESC. unsold: FROM items LEFT JOIN orders ON orders.item_id = items.id WHERE orders.id IS NULL.",
    ],
    solution:
      "DROP VIEW IF EXISTS menu;\nDROP VIEW IF EXISTS big_spenders;\nDROP VIEW IF EXISTS spending;\nDROP VIEW IF EXISTS unsold;\nDROP TABLE IF EXISTS orders;\nDROP TABLE IF EXISTS students;\nDROP TABLE IF EXISTS items;\n\nCREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO students (name) VALUES ('Ana'), ('Ben'), ('Cy'), ('Dina'), ('Eli');\n\nCREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, price INTEGER NOT NULL);\nINSERT INTO items (name, price) VALUES\n  ('Rice meal', 45), ('Banana cue', 15), ('Juice', 20), ('Turon', 12), ('Siopao', 30);\n\nPRAGMA foreign_keys = ON;\nCREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  student_id INTEGER NOT NULL REFERENCES students (id),\n  item_id INTEGER NOT NULL REFERENCES items (id),\n  qty INTEGER NOT NULL CHECK (qty > 0)\n);\nCREATE INDEX idx_orders_student ON orders (student_id);\n\nINSERT OR IGNORE INTO orders (student_id, item_id, qty) VALUES\n  (1, 1, 1),\n  (1, 3, 2),\n  (2, 2, 3),\n  (4, 1, 2),\n  (4, 4, 1),\n  (5, 3, 1),\n  (2, 3, 0),\n  (3, NULL, 1);\n\nCREATE VIEW menu AS\nSELECT name, price,\n  CASE\n    WHEN price < 20 THEN 'cheap'\n    WHEN price < 40 THEN 'regular'\n    ELSE 'meal'\n  END AS band\nFROM items\nORDER BY price;\n\nCREATE VIEW spending AS\nSELECT students.name, COALESCE(SUM(orders.qty * items.price), 0) AS total\nFROM students\nLEFT JOIN orders ON orders.student_id = students.id\nLEFT JOIN items ON items.id = orders.item_id\nGROUP BY students.id\nORDER BY total DESC, students.name;\n\nCREATE VIEW big_spenders AS\nSELECT name, total\nFROM spending\nWHERE total > (SELECT AVG(total) FROM spending)\nORDER BY total DESC;\n\nCREATE VIEW unsold AS\nSELECT items.name\nFROM items\nLEFT JOIN orders ON orders.item_id = items.id\nWHERE orders.id IS NULL;\n\nSELECT * FROM menu;\nSELECT * FROM spending;\nSELECT * FROM big_spenders;\nSELECT * FROM unsold;\n",
  },
];
