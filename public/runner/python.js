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
import asyncio, atexit, io, linecache, os, selectors, sys, time, traceback, types

__pocketlab_depth = sys.getrecursionlimit()

# asyncio with an event loop that simply waits, as on a computer. Pyodide's own needs a browser that
# can pause Python halfway, and not every one can.
class _PocketSelector(selectors._BaseSelectorImpl):
    def select(self, timeout=None):
        if timeout is None:
            raise RuntimeError("the program waits for something that never comes")
        if timeout > 0:
            time.sleep(timeout)
        return []

class _PocketLoop(asyncio.base_events.BaseEventLoop):
    def __init__(self):
        super().__init__()
        self._selector = _PocketSelector()
    def _process_events(self, events):
        pass
    def _write_to_self(self):
        pass

def _pocket_asyncio_run(main, *, debug=None, loop_factory=None):
    with asyncio.Runner(debug=debug, loop_factory=loop_factory or _PocketLoop) as runner:
        return runner.run(main)

asyncio.run = _pocket_asyncio_run

def __pocketlab_tidy():
    # What a program leaves behind in Python's own modules would change the next one.
    log = sys.modules.get("logging")
    if log:
        for handler in list(log.root.handlers):
            log.root.removeHandler(handler)
        log.root.setLevel(log.WARNING)
        log.disable(log.NOTSET)

def __pocketlab_run(src, name, args, folder):
    # A fresh sys.stdin each run: the last one may still hold input it read ahead.
    # And the real output, in case the last program put something else in its place.
    sys.stdout, sys.stderr = sys.__stdout__, sys.__stderr__
    sys.setrecursionlimit(__pocketlab_depth)
    sys.stdin = io.TextIOWrapper(io.BufferedReader(io.FileIO(0, "r", closefd=False)), encoding="utf-8")
    os.makedirs(folder, exist_ok=True)
    os.chdir(folder)
    sys.argv = ["./" + name] + list(args)
    main = types.ModuleType("__main__")
    main.__file__ = os.path.join(folder, name)
    # The program's own file is there, for open(__file__) and for the lines an error quotes.
    with open(name, "w", encoding="utf-8", newline="") as f:
        f.write(src)
    linecache.clearcache()
    sys.path.insert(0, folder)
    loop = asyncio._get_running_loop()
    asyncio._set_running_loop(None)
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
            code = int(c) & 255
        else:
            print(c, file=sys.stderr)
            code = 1
    except BaseException as e:
        traceback.print_exception(type(e), e, e.__traceback__.tb_next)
        code = 1
    finally:
        try:
            atexit._run_exitfuncs()
        except BaseException:
            pass
        __pocketlab_tidy()
        asyncio._set_running_loop(loop)
        if folder in sys.path:
            sys.path.remove(folder)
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
  let broken = false;
  try {
    const args = pyodide.toPy(msg.args || []);
    code = runProgram(msg.code, msg.file, args, "/home/pyodide/run" + run);
    args.destroy();
  } catch (error) {
    // The driver catches every Python error, so this is Python itself giving up (a recursion far too
    // deep, or no memory left): it cannot run anything any more, so the next run starts a new one.
    postMessage({ type: "out", stream: "stderr", text: "Python stopped: " + String(error && error.message ? error.message : error).split("\n")[0] + "\n" });
    code = 1;
    broken = true;
  }
  flush(streams.stdout, true);
  flush(streams.stderr, true);
  postMessage({ type: "exit", code: typeof code === "number" ? code : 1, broken });
};
