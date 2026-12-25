// Runs a Pocket Lab's JavaScript program in a Web Worker started by src/lib/labRunner.ts, one
// fresh worker per run, made to look like `node ./file` for lab programs:
//   require("fs").readFileSync(0 or "/dev/stdin") gives the test's input; require("readline") reads it
//   line by line; process.argv holds the arguments; console.log and process.stdout.write are captured;
//   the program ends when nothing is left to do (no timers waiting), with process.exit() or with an
//   uncaught error (exit code 1), as in Node.
// Messages in:  { type: "run", code, file, stdin, args, maxOutput, maxStderr }
// Messages out: { type: "ready" }, { type: "out", stream, text }, { type: "overflow" }, { type: "exit", code }.
// This file is served with its own Content-Security-Policy (next.config.ts) that allows eval here only.
"use strict";

const real = {
  setTimeout: self.setTimeout.bind(self),
  clearTimeout: self.clearTimeout.bind(self),
  setInterval: self.setInterval.bind(self),
  clearInterval: self.clearInterval.bind(self),
  post: self.postMessage.bind(self),
};

let done = false;
let exiting = null; // the code process.exit() was called with
const live = new Set(); // timers still waiting

// ---- output ----
const encoder = new TextEncoder();
const out = {
  stdout: { size: 0, pending: "", last: 0, over: false, limit: 0 },
  stderr: { size: 0, pending: "", last: 0, over: false, limit: 0 },
};
function write(name, text) {
  const s = out[name];
  if (done || s.over) return;
  text = String(text);
  const bytes = encoder.encode(text).length;
  s.size += bytes;
  if (s.size > s.limit) {
    s.over = true;
    if (name === "stdout") {
      flush(s, name);
      real.post({ type: "overflow" });
      return;
    }
    text = text.slice(0, Math.max(0, text.length - (s.size - s.limit)));
  }
  s.pending += text;
  const now = Date.now();
  if (s.pending.length > 65536 || now - s.last > 50) flush(s, name);
}
function flush(s, name) {
  if (s.pending) real.post({ type: "out", stream: name, text: s.pending });
  s.pending = "";
  s.last = Date.now();
}

// ---- util.inspect and util.format, close to Node's for what lab programs print ----
const IDENT = /^[A-Za-z_$][\w$]*$/;
function quote(str) {
  const q = !str.includes("'") ? "'" : !str.includes('"') ? '"' : !str.includes("`") && !str.includes("${") ? "`" : "'";
  const escaped = str.replace(/[\\\n\t\r\b\f\v]/g, (c) => ({ "\\": "\\\\", "\n": "\\n", "\t": "\\t", "\r": "\\r", "\b": "\\b", "\f": "\\f", "\v": "\\v" })[c]);
  return q + (q === "'" ? escaped.replace(/'/g, "\\'") : escaped) + q;
}
function key(k) {
  return typeof k === "symbol" ? "[" + k.toString() + "]" : IDENT.test(k) ? k : quote(k);
}
function inspect(value, opts) {
  const depth = opts && typeof opts.depth === "number" ? opts.depth : opts && opts.depth === null ? Infinity : 2;
  return show(value, depth, [], 0);
}
function show(v, depth, seen, indent) {
  if (v === null) return "null";
  switch (typeof v) {
    case "undefined":
      return "undefined";
    case "string":
      return quote(v);
    case "number":
      return Object.is(v, -0) ? "-0" : String(v);
    case "bigint":
      return v + "n";
    case "boolean":
      return String(v);
    case "symbol":
      return v.toString();
    case "function": {
      const isClass = /^class\b/.test(Function.prototype.toString.call(v));
      return isClass ? "[class " + (v.name || "(anonymous)") + "]" : "[Function: " + (v.name || "(anonymous)") + "]";
    }
  }
  if (seen.includes(v)) return "[Circular *1]";
  if (v instanceof Error) return v.stack || String(v);
  if (v instanceof Date) return isNaN(v) ? "Invalid Date" : v.toISOString();
  if (v instanceof RegExp) return String(v);
  if (v instanceof Promise) return "Promise { <pending> }";
  if (v instanceof Number || v instanceof String || v instanceof Boolean) return "[" + v.constructor.name + ": " + show(v.valueOf(), depth, seen, indent) + "]";
  const inner = seen.concat([v]);
  const level = seen.length;
  // Empty ones are shown as they are, however deep.
  const empty = Array.isArray(v) ? !v.length && !Object.keys(v).length : v instanceof Map || v instanceof Set ? !v.size : !Object.keys(v).length && !Object.getOwnPropertySymbols(v).length;
  if (empty && depth < 0) depth = 0;
  if (!empty && depth >= 0) deepest = level;
  const sub = (x) => show(x, depth - 1, inner, indent + 2);
  let start;
  let items;
  let brackets = ["{", "}"];
  if (Array.isArray(v)) {
    if (depth < 0) return "[Array]";
    brackets = ["[", "]"];
    items = [];
    let holes = 0;
    const shown = Math.min(v.length, 100);
    for (let i = 0; i < shown; i++) {
      if (!(i in v)) {
        holes++;
        continue;
      }
      if (holes) items.push("<" + holes + " empty item" + (holes > 1 ? "s" : "") + ">");
      holes = 0;
      items.push(sub(v[i]));
    }
    if (holes) items.push("<" + holes + " empty item" + (holes > 1 ? "s" : "") + ">");
    if (v.length > 100) items.push("... " + (v.length - 100) + " more item" + (v.length - 100 > 1 ? "s" : ""));
    for (const k of Object.keys(v)) if (!/^\d+$/.test(k)) items.push(key(k) + ": " + sub(v[k]));
    start = v.constructor && v.constructor !== Array ? v.constructor.name + "(" + v.length + ") " : "";
  } else if (v instanceof Map) {
    if (depth < 0) return "[Map]";
    items = [...v].map(([k, x]) => sub(k) + " => " + sub(x));
    start = "Map(" + v.size + ") ";
  } else if (v instanceof Set) {
    if (depth < 0) return "[Set]";
    items = [...v].map(sub);
    start = "Set(" + v.size + ") ";
  } else {
    const proto = Object.getPrototypeOf(v);
    const name = proto === null ? "[Object: null prototype]" : proto.constructor && proto.constructor.name !== "Object" ? proto.constructor.name : "";
    if (depth < 0) return "[" + (name || "Object") + "]";
    items = [];
    for (const k of Object.keys(v)) {
      const d = Object.getOwnPropertyDescriptor(v, k);
      items.push(key(k) + ": " + (d.get ? (d.set ? "[Getter/Setter]" : "[Getter]") : d.set ? "[Setter]" : sub(v[k])));
    }
    for (const s of Object.getOwnPropertySymbols(v)) if (Object.getOwnPropertyDescriptor(v, s).enumerable) items.push(key(s) + ": " + sub(v[s]));
    start = name ? name + " " : "";
  }
  if (!items.length) return start + brackets[0] + brackets[1];
  // Node's own rules (lib/internal/util/inspect.js, reduceToSingleString): more than 6 array items go
  // in columns; otherwise one line, when it holds at most 3 levels and fits in about 72 characters.
  const count = items.length;
  if (Array.isArray(v) && count > 6) items = columns(items, v, indent);
  if (deepest - level < 3 && items.length === count) {
    const open = start + brackets[0];
    const room = items.reduce((n, x) => n + x.length, 0) + count + (count + indent + open.length + 10);
    const line = items.join(", ");
    if (room <= 80 && !line.includes("\n")) return open + " " + line + " " + brackets[1];
  }
  const pad = " ".repeat(indent + 2);
  return start + brackets[0] + "\n" + pad + items.join(",\n" + pad) + "\n" + " ".repeat(indent) + brackets[1];
}
let deepest = 0; // the level of the last value shown inside the current one
// Node's groupArrayElements: numbers line up on the right, everything else on the left.
function columns(items, value, indent) {
  const extra = value.length > 100 ? 1 : 0; // the "... more items" line
  const n = items.length - extra;
  const lengths = items.slice(0, n).map((x) => x.length);
  const widest = Math.max(...lengths);
  const total = lengths.reduce((a, b) => a + b + 2, 0);
  const max = widest + 2;
  if (max * 3 + indent >= 80 || !(total / max > 5 || widest <= 6)) return items;
  const biased = Math.max(max - 3 - Math.sqrt(max - total / items.length), 1);
  const across = Math.min(Math.round(Math.sqrt(2.5 * biased * n) / biased), Math.floor((80 - indent) / max), 12, 15);
  if (across <= 1) return items;
  const widths = [];
  for (let i = 0; i < across; i++) {
    let w = 0;
    for (let j = i; j < n; j += across) w = Math.max(w, lengths[j]);
    widths.push(w + 2);
  }
  const numbers = value.slice(0, items.length).every((x) => typeof x === "number" || typeof x === "bigint");
  const rows = [];
  for (let i = 0; i < n; i += across) {
    const last = Math.min(i + across, n) - 1;
    let row = "";
    for (let j = i; j < last; j++) row += numbers ? (items[j] + ", ").padStart(widths[j - i]) : (items[j] + ", ").padEnd(widths[j - i]);
    rows.push(row + (numbers ? items[last].padStart(widths[last - i] - 2) : items[last]));
  }
  if (extra) rows.push(items[n]);
  return rows;
}

// console.table, for an array or an object of rows.
function table(data) {
  if (data === null || typeof data !== "object") return format(data);
  const isRow = (x) => x !== null && typeof x === "object";
  const cell = (x) => (isRow(x) ? inspect(x, { depth: 0 }) : inspect(x));
  const rows = Object.entries(data);
  const keys = [];
  for (const [, row] of rows) if (isRow(row)) for (const k of Object.keys(row)) if (!keys.includes(k)) keys.push(k);
  const values = rows.some(([, row]) => !isRow(row));
  const head = ["(index)", ...keys, ...(values ? ["Values"] : [])];
  const body = rows.map(([i, row]) => [i, ...keys.map((k) => (isRow(row) && Object.prototype.hasOwnProperty.call(row, k) ? cell(row[k]) : "")), ...(values ? [isRow(row) ? "" : cell(row)] : [])]);
  const widths = head.map((h, c) => Math.max(h.length, ...body.map((r) => r[c].length)) + 2);
  const line = (l, m, r) => l + widths.map((w) => "─".repeat(w)).join(m) + r;
  const show = (r) => "│" + r.map((x, c) => (" " + x).padEnd(widths[c])).join("│") + "│";
  return [line("┌", "┬", "┐"), show(head), line("├", "┼", "┤"), ...body.map(show), line("└", "┴", "┘")].join("\n");
}

function format(...args) {
  let first = args[0];
  let rest = args.slice(1);
  let text = "";
  if (typeof first === "string" && rest.length) {
    let i = 0;
    first = first.replace(/%([sdifjoOc%])/g, (m, f) => {
      if (f === "%") return "%";
      if (i >= rest.length) return m;
      const a = rest[i++];
      switch (f) {
        case "s":
          return typeof a === "string" ? a : typeof a === "bigint" ? a + "n" : typeof a === "object" && a !== null ? inspect(a, { depth: 1 }) : typeof a === "number" && Object.is(a, -0) ? "-0" : String(a);
        case "d":
        case "i": {
          if (typeof a === "bigint") return a + "n";
          const n = f === "i" ? parseInt(a) : Number(a);
          return typeof a === "object" && a !== null ? "NaN" : String(n);
        }
        case "f":
          return String(parseFloat(a));
        case "j":
          try {
            return JSON.stringify(a);
          } catch {
            return "[Circular]";
          }
        case "o":
        case "O":
          return inspect(a, { depth: f === "o" ? 4 : 2 });
        case "c":
          return "";
      }
      return m;
    });
    rest = rest.slice(i);
    text = first;
  } else if (args.length) {
    text = typeof first === "string" ? first : inspect(first);
  }
  for (const a of rest) text += " " + (typeof a === "string" ? a : inspect(a));
  return text;
}

// ---- a small EventEmitter, for readline and process.stdin ----
class EventEmitter {
  constructor() {
    this._events = {};
  }
  on(name, fn) {
    (this._events[name] = this._events[name] || []).push(fn);
    return this;
  }
  addListener(name, fn) {
    return this.on(name, fn);
  }
  once(name, fn) {
    const wrap = (...a) => {
      this.off(name, wrap);
      fn.apply(this, a);
    };
    return this.on(name, wrap);
  }
  off(name, fn) {
    this._events[name] = (this._events[name] || []).filter((f) => f !== fn);
    return this;
  }
  removeListener(name, fn) {
    return this.off(name, fn);
  }
  removeAllListeners(name) {
    if (name) delete this._events[name];
    else this._events = {};
    return this;
  }
  emit(name, ...a) {
    const list = (this._events[name] || []).slice();
    for (const fn of list) fn.apply(this, a);
    return list.length > 0;
  }
  listenerCount(name) {
    return (this._events[name] || []).length;
  }
}

// ---- timers: the program ends when none is waiting ----
function guard(fn) {
  try {
    fn();
  } catch (error) {
    fail(error);
  }
}
function wrappedTimeout(fn, ms, ...a) {
  if (typeof fn !== "function") throw new TypeError('The "callback" argument must be of type function');
  const id = real.setTimeout(() => {
    live.delete(id);
    guard(() => fn(...a));
    settle();
  }, ms);
  live.add(id);
  return id;
}
function wrappedInterval(fn, ms, ...a) {
  if (typeof fn !== "function") throw new TypeError('The "callback" argument must be of type function');
  const id = real.setInterval(() => {
    guard(() => fn(...a));
    settle();
  }, ms);
  live.add(id);
  return id;
}
function clear(id) {
  if (live.delete(id)) {
    real.clearTimeout(id);
    real.clearInterval(id);
  }
}

function settle() {
  if (done) return;
  if (exiting !== null) return finish(exiting);
  // Twice through the task queue, so promise callbacks and unhandled rejections come first.
  real.setTimeout(() => {
    if (done || live.size) return;
    real.setTimeout(() => {
      if (!done && !live.size) finish(exiting !== null ? exiting : Number(process.exitCode) || 0);
    }, 0);
  }, 0);
}

class Exit {
  constructor(code) {
    this.code = code;
  }
}

function stack(error, file) {
  if (!(error instanceof Error)) return "Uncaught " + inspect(error);
  // Lines inside the program are counted from the top of the file (new Function adds 2 lines).
  const text = String(error.stack || error).replace(/(?:eval at [^\n]*?)?<anonymous>:(\d+):(\d+)\)?/g, (m, line, col) => "./" + file + ":" + (Number(line) - 2) + ":" + col + (m.endsWith(")") ? ")" : ""));
  // The runner's own lines mean nothing to the learner.
  const own = text
    .split("\n")
    .filter((l) => !l.includes("/runner/javascript.js"))
    .join("\n");
  return own.startsWith(error.name) ? own : error.name + ": " + error.message + "\n" + own;
}

let file = "main.js";
function fail(error) {
  if (done) return;
  if (error instanceof Exit) return finish(error.code);
  write("stderr", stack(error, file) + "\n");
  finish(1);
}

function finish(code) {
  if (done) return;
  flush(out.stdout, "stdout");
  flush(out.stderr, "stderr");
  done = true;
  for (const id of live) clear(id);
  real.post({ type: "exit", code: Number(code) | 0 });
}

self.addEventListener("unhandledrejection", (event) => {
  event.preventDefault();
  fail(event.reason);
});
self.addEventListener("error", (event) => {
  event.preventDefault();
  fail(event.error || new Error(event.message));
});

function makeProcess(args, stdin) {
  const stdinStream = new EventEmitter();
  let encoding = null;
  let flowing = false;
  stdinStream.setEncoding = (e) => {
    encoding = e;
    return stdinStream;
  };
  stdinStream.isTTY = false;
  stdinStream.resume = () => {
    if (flowing) return stdinStream;
    flowing = true;
    wrappedTimeout(() => {
      if (stdin) stdinStream.emit("data", encoding ? stdin : bufferOf(stdin));
      stdinStream.emit("end");
      stdinStream.emit("close");
    }, 0);
    return stdinStream;
  };
  stdinStream.pause = () => stdinStream;
  const on = stdinStream.on.bind(stdinStream);
  stdinStream.on = (name, fn) => {
    on(name, fn);
    if (name === "data" || name === "end" || name === "readable") stdinStream.resume();
    return stdinStream;
  };
  stdinStream[Symbol.asyncIterator] = async function* () {
    if (stdin) yield encoding ? stdin : bufferOf(stdin);
  };
  return {
    argv: ["/usr/bin/node", "/lab/" + file].concat(args),
    argv0: "node",
    env: {},
    exitCode: undefined,
    platform: "linux",
    version: "v22.0.0",
    versions: { node: "22.0.0" },
    pid: 1,
    cwd: () => "/lab",
    exit(code) {
      exiting = code === undefined ? Number(this.exitCode) || 0 : Number(code) || 0;
      throw new Exit(exiting);
    },
    nextTick: (fn, ...a) => queueMicrotask(() => guard(() => fn(...a))),
    hrtime: Object.assign(
      (prev) => {
        const t = performance.now();
        const s = Math.floor(t / 1000);
        const ns = Math.floor((t % 1000) * 1e6);
        return prev ? [s - prev[0], ns - prev[1]] : [s, ns];
      },
      { bigint: () => BigInt(Math.floor(performance.now() * 1e6)) },
    ),
    memoryUsage: () => ({ rss: 0, heapTotal: 0, heapUsed: 0, external: 0 }),
    on: () => {},
    once: () => {},
    stdout: { write: (s, ...rest) => (write("stdout", typeof s === "string" ? s : new TextDecoder().decode(s)), callback(rest), true), isTTY: false, columns: 80 },
    stderr: { write: (s, ...rest) => (write("stderr", typeof s === "string" ? s : new TextDecoder().decode(s)), callback(rest), true), isTTY: false },
    stdin: stdinStream,
  };
}
function callback(rest) {
  const fn = rest.find((r) => typeof r === "function");
  if (fn) queueMicrotask(fn);
}
function bufferOf(text) {
  const bytes = encoder.encode(text);
  bytes.toString = () => text;
  return bytes;
}

function makeReadline(stdin) {
  // Lines as Node's readline gives them: a last line without "\n" counts; "\r\n" ends a line too.
  const lines = stdin.split(/\r?\n/);
  if (lines[lines.length - 1] === "") lines.pop();
  return {
    createInterface(options) {
      const output = options && options.output;
      const rl = new EventEmitter();
      let closed = false;
      let started = false;
      const waiting = []; // question() callbacks
      const next = () => (lines.length ? lines.shift() : null);
      const pump = () => {
        if (started) return;
        started = true;
        wrappedTimeout(function step() {
          if (closed) return;
          if (waiting.length) {
            const line = next();
            if (line === null) return rl.close();
            waiting.shift()(line);
          } else if (rl.listenerCount("line")) {
            const line = next();
            if (line === null) return rl.close();
            rl.emit("line", line);
          } else if (!lines.length) {
            return rl.close();
          } else {
            started = false;
            return;
          }
          wrappedTimeout(step, 0);
        }, 0);
      };
      rl.close = () => {
        if (closed) return;
        closed = true;
        rl.emit("close");
      };
      rl.question = (query, opts, cb) => {
        cb = typeof opts === "function" ? opts : cb;
        if (output && output.write) output.write(query);
        if (typeof cb === "function") {
          waiting.push(cb);
          started = false;
          pump();
          return;
        }
        return new Promise((resolve) => {
          waiting.push(resolve);
          started = false;
          pump();
        });
      };
      rl.setPrompt = () => {};
      rl.prompt = () => {};
      rl.write = () => {};
      rl.pause = () => rl;
      rl.resume = () => rl;
      const on = rl.on.bind(rl);
      rl.on = (name, fn) => {
        on(name, fn);
        if (name === "line") pump();
        return rl;
      };
      rl[Symbol.asyncIterator] = async function* () {
        let line;
        while (!closed && (line = next()) !== null) yield line;
        rl.close();
      };
      return rl;
    },
  };
}

function makeRequire(stdin) {
  const notHere = (what) => {
    const e = new Error(what + " is not available when the program runs in the browser. Use PocketCode for programs that need it.");
    e.code = "ERR_NOT_AVAILABLE";
    return e;
  };
  const fs = {
    readFileSync(path, options) {
      if (path === 0 || path === "/dev/stdin") {
        const encoding = typeof options === "string" ? options : options && options.encoding;
        return encoding ? stdin : bufferOf(stdin);
      }
      const e = new Error("ENOENT: no such file or directory, open '" + path + "'");
      e.code = "ENOENT";
      throw e;
    },
    writeFileSync() {
      throw notHere("Writing files");
    },
    existsSync: () => false,
  };
  const modules = {
    fs,
    readline: makeReadline(stdin),
    util: { format, inspect, promisify: (fn) => (...a) => new Promise((ok, no) => fn(...a, (e, v) => (e ? no(e) : ok(v)))) },
    events: Object.assign(EventEmitter, { EventEmitter }),
    process: null,
    "timers/promises": { setTimeout: (ms, value) => new Promise((ok) => wrappedTimeout(() => ok(value), ms)) },
  };
  return (name) => {
    const bare = String(name).replace(/^node:/, "");
    if (bare === "process") return self.process;
    if (bare === "readline/promises") {
      const rl = modules.readline;
      return { createInterface: (o) => rl.createInterface(o) };
    }
    if (Object.prototype.hasOwnProperty.call(modules, bare)) return modules[bare];
    const e = new Error("Cannot find module '" + name + "'. In the browser a lab program can use fs (to read its input), readline, util and events.");
    e.code = "MODULE_NOT_FOUND";
    throw e;
  };
}

self.onmessage = (event) => {
  const msg = event.data;
  if (msg.type !== "run" || done) return;
  self.onmessage = null;
  out.stdout.limit = msg.maxOutput;
  out.stderr.limit = msg.maxStderr;
  file = msg.file || "main.js";
  const stdin = msg.stdin || "";
  const process = makeProcess(msg.args || [], stdin);
  let margin = ""; // console.group
  const say = (name, text) => write(name, (margin ? margin + text.replace(/\n/g, "\n" + margin) : text) + "\n");
  const counts = {};
  const consoleShim = {
    log: (...a) => say("stdout", format(...a)),
    info: (...a) => say("stdout", format(...a)),
    debug: (...a) => say("stdout", format(...a)),
    error: (...a) => say("stderr", format(...a)),
    warn: (...a) => say("stderr", format(...a)),
    trace: (...a) => say("stderr", "Trace: " + format(...a)),
    dir: (v, o) => say("stdout", inspect(v, o)),
    table: (data) => say("stdout", table(data)),
    assert: (ok, ...a) => {
      if (!ok) say("stderr", "Assertion failed" + (a.length ? ": " + format(...a) : ""));
    },
    count: (label = "default") => say("stdout", label + ": " + (counts[label] = (counts[label] || 0) + 1)),
    countReset: (label = "default") => void delete counts[label],
    group: (...a) => {
      if (a.length) say("stdout", format(...a));
      margin += "  ";
    },
    groupCollapsed: (...a) => consoleShim.group(...a),
    groupEnd: () => {
      margin = margin.slice(2);
    },
    time: () => {},
    timeLog: () => {},
    timeEnd: () => {},
  };
  Object.assign(self, {
    process,
    console: consoleShim,
    global: self,
    setTimeout: wrappedTimeout,
    setInterval: wrappedInterval,
    setImmediate: (fn, ...a) => wrappedTimeout(fn, 0, ...a),
    clearTimeout: clear,
    clearInterval: clear,
    clearImmediate: clear,
  });
  const cjs = { exports: {} };
  real.post({ type: "ready" });
  try {
    // A CommonJS module, as Node runs a .js file.
    const program = new Function("exports", "require", "module", "__filename", "__dirname", msg.code);
    program.call(cjs.exports, cjs.exports, makeRequire(stdin), cjs, "/lab/" + file, "/lab");
  } catch (error) {
    fail(error);
  }
  settle();
};
