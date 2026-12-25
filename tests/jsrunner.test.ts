// The JavaScript lab runner (public/runner/javascript.js) prints what Node prints: the same program
// runs in both and the output must be identical.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../public/runner/javascript.js", import.meta.url), "utf8");

function inRunner(code: string): Promise<string> {
  return new Promise((resolve) => {
    let out = "";
    const self: Record<string, unknown> = {
      setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, TextEncoder, TextDecoder, performance,
      addEventListener() {},
      postMessage(m: { type: string; stream?: string; text?: string }) {
        if (m.type === "out" && m.stream === "stdout") out += m.text;
        if (m.type === "exit") resolve(out);
      },
    };
    self.self = self;
    vm.runInNewContext(source, self);
    (self.onmessage as (e: unknown) => void)({ data: { type: "run", code, file: "a.js", stdin: "", args: [], maxOutput: 1e6, maxStderr: 1e6 } });
  });
}

const programs = {
  "short and long arrays": "console.log([1,2,3]); console.log([1,2,3,4,5,6,7]); console.log(Array.from({length:30},(_, i)=>i*i)); console.log(['apple','fig','banana','kiwi','mango','pear','plum','grape'])",
  "an array over 100 long": "console.log(Array.from({length:120},(_, i)=>i))",
  "mixed and negative numbers": "console.log([1.5,-2,300,4,5,6,7,8,9,10]); console.log([1,'a',null,undefined,true,2,3,4])",
  "an object that fits, one that does not": "console.log({a:1,b:'x'}); console.log({name:'Ana Maria Reyes',city:'Quezon City',scores:[90,85,70],active:true,email:'ana@example.com'})",
  "nested levels": "console.log({a:{b:{c:{}}}}); console.log({a:{b:{c:{d:1}}}}); console.log([[1,2],[3,4]]); console.log([[[1]]]); console.log([{a:1,b:2},{a:3,b:4}])",
  "rows of objects": "console.log([{name:'Ana',score:90,team:'Red'},{name:'Ben',score:72,team:'Blue'},{name:'Cy',score:88,team:'Red'}])",
  "Map and Set": "console.log(new Map([['a',1],['b',[1,2]]]), new Set([1,2,3])); console.log(new Set(Array.from({length:12},(_, i)=>i)))",
  "classes": "class P{constructor(){this.x=1;this.list=[1,2,3,4,5,6,7,8]}} console.log(new P(), P, [new P()])",
  "groups": "console.group('Team'); console.log('Ana\\nBen'); console.group(); console.log({a:1}); console.groupEnd(); console.groupEnd(); console.log('end')",
  "tables": "console.table([{a:1,b:'x'},{a:22,c:true}]); console.table(['p','q']); console.table({one:{v:1}}); console.table(5)",
  "count": "console.count(); console.count('x'); console.count(); console.countReset(); console.count()",
};

for (const [name, code] of Object.entries(programs))
  test(`prints like Node: ${name}`, async () => {
    const node = spawnSync(process.execPath, ["-e", code], { encoding: "utf8", env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: undefined } });
    assert.equal(await inRunner(code), node.stdout);
  });
