// Runs a Pocket Lab's Python program with Pyodide, in a module Web Worker started by
// src/lib/labRunner.ts. Pyodide loads once, the first time; each run then gets fresh globals,
// a fresh folder, the test's input as stdin and its arguments in sys.argv, like `python3 -u ./file`.
// Messages in:  { type: "run", runtime, code, file, stdin, args }
// Messages out: { type: "ready" } (Pyodide loaded, the program starts), { type: "out", stream, text },
//               { type: "overflow" } (stdout passed maxOutput), { type: "exit", code }, { type: "error", message }.
// The page ends a program that runs too long by terminating this worker.

let pyodide = null;
let runProgram = null;
let run = 0;
let stdinBytes = new Uint8Array(0);
let stdinAt = 0;
const streams = {};

function stream(name, limit) {
  const s = { name, limit, size: 0, pending: "", decoder: new TextDecoder(), last: 0, over: false };
  streams[name] = s;
  return {
    write(buffer) {
      if (s.over) return buffer.length;
      s.size += buffer.length;
      if (s.size > s.limit) {
        s.over = true;
        if (name === "stdout") {
          flush(s);
          postMessage({ type: "overflow" });
          return buffer.length;
        }
        buffer = buffer.subarray(0, Math.max(0, buffer.length - (s.size - s.limit)));
      }
      s.pending += s.decoder.decode(buffer, { stream: true });
      const now = Date.now();
      if (s.pending.length > 65536 || now - s.last > 50) flush(s);
      return buffer.length;
    },
    isatty: false,
  };
}

function flush(s, end) {
  if (end) s.pending += s.decoder.decode();
  if (s.pending) postMessage({ type: "out", stream: s.name, text: s.pending });
  s.pending = "";
  s.last = Date.now();
}

const DRIVER = `
import io, os, sys, traceback, types

def __pocketlab_run(src, name, args, folder):
    # A fresh sys.stdin each run: the last one may still hold input it read ahead.
    sys.stdin = io.TextIOWrapper(io.BufferedReader(io.FileIO(0, "r", closefd=False)), encoding="utf-8")
    os.makedirs(folder, exist_ok=True)
    os.chdir(folder)
    sys.argv = ["./" + name] + list(args)
    main = types.ModuleType("__main__")
    main.__file__ = os.path.join(folder, name)
    saved = sys.modules.get("__main__")
    sys.modules["__main__"] = main
    code = 0
    try:
        exec(compile(src, "./" + name, "exec"), main.__dict__)
    except SystemExit as e:
        c = e.code
        if c is None:
            code = 0
        elif isinstance(c, int):
            code = c
        else:
            print(c, file=sys.stderr)
            code = 1
    except BaseException as e:
        traceback.print_exception(type(e), e, e.__traceback__.tb_next)
        code = 1
    finally:
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
        sys.modules["__main__"] = saved
    return code
`;

async function load(runtime) {
  const { loadPyodide } = await import(runtime + "pyodide.mjs");
  pyodide = await loadPyodide({ indexURL: runtime });
  pyodide.setStdin({
    read(buffer) {
      const n = Math.min(buffer.length, stdinBytes.length - stdinAt);
      buffer.set(stdinBytes.subarray(stdinAt, stdinAt + n));
      stdinAt += n;
      return n;
    },
    isatty: false,
  });
  pyodide.runPython(DRIVER);
  runProgram = pyodide.globals.get("__pocketlab_run");
  // Unbuffered, like python3 -u: what was printed before a Stop is still shown.
  pyodide.runPython("import sys\nfor s in (sys.stdout, sys.stderr):\n    try:\n        s.reconfigure(line_buffering=True, write_through=True)\n    except Exception:\n        pass");
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (msg.type !== "run") return;
  try {
    if (!pyodide) await load(msg.runtime);
  } catch (error) {
    postMessage({ type: "error", message: "Python could not start in this browser: " + (error && error.message ? error.message : error) });
    return;
  }
  run += 1;
  stdinBytes = new TextEncoder().encode(msg.stdin || "");
  stdinAt = 0;
  pyodide.setStdout(stream("stdout", msg.maxOutput));
  pyodide.setStderr(stream("stderr", msg.maxStderr));
  postMessage({ type: "ready" });
  let code;
  try {
    const args = pyodide.toPy(msg.args || []);
    code = runProgram(msg.code, msg.file, args, "/home/pyodide/run" + run);
    args.destroy();
  } catch (error) {
    streams.stderr.write(new TextEncoder().encode(String(error && error.message ? error.message : error)));
    code = 1;
  }
  flush(streams.stdout, true);
  flush(streams.stderr, true);
  postMessage({ type: "exit", code: typeof code === "number" ? code : 1 });
};
