// Runs a Pocket Lab's SQL with sql.js (SQLite compiled to WebAssembly), in a Web Worker started by
// src/lib/labRunner.ts. Every request gets a fresh, empty database in memory, as PocketCode's checker does.
// The page splits the file into statements (src/lib/labCheck.ts) the way PocketCode does: a check
// gets no dot commands and no comment-only pieces; a run gets dot commands, to say they are skipped.
// Messages in:  { type: "check", runtime, statements, query }  run the statements, then the query
//               { type: "run", runtime, statements }           run them all and show what each gives
// Messages out: { type: "ready" }, then { type: "rows", rows } or { type: "sqlerror", message } (check),
//               or { type: "results", results: [{ sql, columns, rows, more, changes } | { sql, error } | { sql, note }] } (run);
//               { type: "error", message } when SQLite cannot start.
/* global initSqlJs */
"use strict";

let SQL = null;
const config = { useBigInt: true };
const MAX_ROWS = 200;

async function load(runtime) {
  importScripts(runtime + "sql-wasm-browser.js");
  SQL = await initSqlJs({ locateFile: (name) => runtime + name });
}

// Like Python's cursor.execute(): one statement, prepared and stepped once.
// Returns the statement (still open) so the caller can read more rows.
function execute(db, sql) {
  const it = db.iterateStatements(sql);
  const first = it.next();
  if (first.done) return null;
  const rest = it.getRemainingSQL();
  const after = db.iterateStatements(rest).next();
  if (!after.done) {
    after.value.free();
    first.value.free();
    throw new Error("You can only execute one statement at a time.");
  }
  return first.value;
}

function rowsOf(stmt, max) {
  const rows = [];
  while (rows.length < max && stmt.step()) rows.push(stmt.get(null, config));
  return rows;
}

const messageOf = (error) => String(error && error.message ? error.message : error);

self.onmessage = async (event) => {
  const msg = event.data;
  try {
    if (!SQL) await load(msg.runtime);
  } catch (error) {
    postMessage({ type: "error", message: "SQLite could not start in this browser: " + messageOf(error) });
    return;
  }
  postMessage({ type: "ready" });
  const db = new SQL.Database();
  try {
    if (msg.type === "check") {
      try {
        for (const sql of msg.statements) {
          const stmt = execute(db, sql);
          if (stmt) {
            stmt.step();
            stmt.free();
          }
        }
        const stmt = execute(db, msg.query);
        const rows = stmt ? rowsOf(stmt, MAX_ROWS) : [];
        if (stmt) stmt.free();
        postMessage({ type: "rows", rows });
      } catch (error) {
        postMessage({ type: "sqlerror", message: messageOf(error) });
      }
    } else if (msg.type === "run") {
      const results = [];
      for (const sql of msg.statements) {
        if (sql.startsWith(".")) {
          results.push({ sql, note: "Dot commands such as " + sql.split(/\s/)[0] + " only work in the sqlite3 program, not here." });
          continue;
        }
        try {
          const stmt = execute(db, sql);
          if (!stmt) continue;
          const columns = stmt.getColumnNames();
          const rows = columns.length ? rowsOf(stmt, MAX_ROWS + 1) : (stmt.step(), []);
          stmt.free();
          results.push({ sql, columns, rows: rows.slice(0, MAX_ROWS), more: rows.length > MAX_ROWS, changes: columns.length ? 0 : db.getRowsModified() });
        } catch (error) {
          results.push({ sql, error: messageOf(error) });
          break; // like the sqlite3 program with -bail: later statements would only add noise
        }
      }
      postMessage({ type: "results", results });
    }
  } finally {
    db.close();
  }
};
