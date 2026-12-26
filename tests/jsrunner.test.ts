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
  "functions and classes": "console.log([function foo(){}, ()=>{}, async()=>{}, function*g(){}, async function h(){}]); class A{} class B extends A{static s=3} console.log(A, B, [B], class{}, Object.assign(()=>{}, {p:1}), Object.assign([1],{k:2}))",
  "values that hold themselves": "const a={name:'x'}; a.self=a; console.log(a); const b=[1]; b.push(b); console.log(b, {b}); const p={kids:[]}; p.kids.push({parent:p}); console.log(p)",
  "other built-in objects": "console.log(new WeakMap(), (function*(){})(), [1].entries(), Math, new (class Foo{get [Symbol.toStringTag](){return 'bar'}})(), Object.create(null), new Uint8Array([1,2]))",
  "errors": "class NotFoundError extends Error{} class E2 extends Error{constructor(m){super(m);this.name='E2'}} class V extends Error{constructor(m){super(m);this.name='ValError';this.field='age'}} for(const e of [new NotFoundError('gone'),new E2('m'),new V('bad'),new Error(''),Object.assign(new TypeError('c'),{code:'X'}),new Error('a\\nb')]){const s=require('util').inspect({e}).split('\\n').filter(l=>!/^ +at /.test(l)).join('|').replace(/ at .*?[)0-9](?= \\{)/g,''); console.log(s)} try{null.x}catch(e){console.log(e.name, e.message, `${e}`)}",
  "a table of some columns": "console.table([{a:1,b:2},{a:3,b:4}],['b'])",
  "exit handlers": "process.on('exit',c=>console.log('exit',c)); console.log('a')",
  "what assert says": `const a = require('assert/strict'); const loose = require('assert');
    const say = (f) => { try { f(); console.log('fine'); } catch (e) { console.log(e.message, e.code, e.operator); } };
    const values = [[1], [2], [1, 2], [], {}, { a: 1 }, { b: 2, a: 1 }, { a: { b: [1, 3] } }, ['x', 'z'], 'a', 1, null, undefined, [1, 5, 7, 9], [1, 3, 5, 7], new Map([['a', 1]]), new Set([2]), 'a long text, over the limit'];
    for (const x of values) for (const y of values) for (const how of ['equal', 'deepEqual', 'notEqual', 'notDeepEqual']) for (const m of [undefined, 'own']) say(() => a[how](x, y, m));
    const none = () => {}; const bad = () => { throw new Error('x y'); };
    for (const more of [[], ['own'], [TypeError], [TypeError, 'own'], [/z/], [/z/, 'own']]) { say(() => a.throws(none, ...more)); say(() => a.throws(bad, ...more)); say(() => a.doesNotThrow(bad, ...more.slice(0, 1).filter((x) => x === 'own'))); }
    say(() => a.doesNotMatch('abc', /b/)); say(() => a.match('abc', /x/)); say(() => a.fail()); say(() => a.fail('no')); say(() => loose.equal(1, 2)); say(() => loose.equal(1, '1')); say(() => a.equal(1, 2, new Error('own')));
    (async () => { for (const f of [() => a.rejects(async () => 1), () => a.rejects(async () => 1, Error, 'own'), () => a.doesNotReject(async () => bad()), () => a.doesNotReject(async () => 1)]) try { await f(); console.log('fine'); } catch (e) { console.log(e.message); } })();`,
  "assert": "const assert=require('assert'); assert(1); assert.strictEqual(1,1); assert.deepStrictEqual({a:[1,{b:2}]},{a:[1,{b:2}]}); for(const f of [()=>assert.strictEqual(1,2),()=>assert.deepStrictEqual([1],[2]),()=>assert.equal(1,'1'),()=>assert.throws(()=>{}),()=>assert.throws(()=>{throw new TypeError('x')},RangeError),()=>assert.throws(()=>{throw new TypeError('x')},TypeError),()=>assert.throws(()=>{throw new TypeError('x')},/x/),()=>assert.throws(()=>{throw new TypeError('x')},{message:'x'}),()=>assert(0,'zero')]) try{f();console.log('fine')}catch(e){console.log(e.name,e.code)}; console.log(require('util').isDeepStrictEqual({a:1},{a:'1'}))",
  "count": "console.count(); console.count('x'); console.count(); console.countReset(); console.count()",
};

const modules = {
  "import": "import fs, { existsSync } from 'node:fs';\nimport * as util from \"util\";\nimport {\n  format as f,\n  inspect,\n} from 'util';\nimport 'events';\nconst text = \"import x from 'y'\";\nexport const n = 1;\nexport default function hi() { return n }\nconsole.log(typeof fs.readFileSync, typeof existsSync, f('%s!', 'a'), util.inspect([1]), inspect('q'), text, hi(), this)",
  "top-level await": "const x = await Promise.resolve(4);\nconsole.log(x);\nawait new Promise((r) => setTimeout(r, 5));\nconsole.log('later')",
};

for (const [name, code] of Object.entries(modules))
  test(`runs as a module, like Node: ${name}`, async () => {
    const node = spawnSync(process.execPath, ["--input-type=module"], { input: code, encoding: "utf8", env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: undefined } });
    assert.equal(node.stderr, "");
    assert.equal(await inRunner(code), node.stdout);
  });

test("console.time says how long something took", async () => {
  assert.match(await inRunner("console.time('sum'); console.timeEnd('sum'); console.timeEnd('sum')"), /^sum: [\d.]+ms\n$/);
});

for (const [name, code] of Object.entries(programs))
  test(`prints like Node: ${name}`, async () => {
    const node = spawnSync(process.execPath, ["-e", code], { encoding: "utf8", env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: undefined } });
    assert.equal(await inRunner(code), node.stdout);
  });
