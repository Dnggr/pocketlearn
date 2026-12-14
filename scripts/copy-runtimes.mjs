// Copies the in-browser lab runtimes (Pyodide for Python, sql.js for SQL) from node_modules into
// public/runtimes/<package>-<version>/, where the lab runner's workers load them. They are copied
// at install and build time rather than checked in (about 13 MB), and served from this site rather
// than a CDN, so the Content-Security-Policy stays 'self'. The version is in the folder name, so
// next.config.ts can let browsers keep them for a year. RUNTIMES is also read by next.config.ts.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const version = (pkg) => JSON.parse(readFileSync(join(root, "node_modules", pkg, "package.json"), "utf8")).version;

export const RUNTIMES = [
  {
    pkg: "pyodide",
    from: "node_modules/pyodide",
    // What loadPyodide fetches for the standard library; no extra packages (numpy...) are needed.
    files: ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"],
  },
  { pkg: "sql.js", from: "node_modules/sql.js/dist", files: ["sql-wasm-browser.js", "sql-wasm-browser.wasm"] },
];

export const runtimeFolder = (pkg) => `${pkg.replace(/\W/g, "")}-${version(pkg)}`;

function copy() {
  const out = join(root, "public", "runtimes");
  mkdirSync(out, { recursive: true });
  const wanted = new Set(RUNTIMES.map((r) => runtimeFolder(r.pkg)));
  // Old versions left by an earlier install go.
  for (const name of readdirSync(out)) if (!wanted.has(name)) rmSync(join(out, name), { recursive: true, force: true });
  for (const r of RUNTIMES) {
    const to = join(out, runtimeFolder(r.pkg));
    mkdirSync(to, { recursive: true });
    for (const file of r.files) {
      const source = join(root, r.from, file);
      if (!existsSync(source)) throw new Error(`copy-runtimes: ${source} is missing. Run npm install.`);
      copyFileSync(source, join(to, file));
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) copy();
