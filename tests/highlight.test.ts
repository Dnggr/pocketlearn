import assert from "node:assert/strict";
import { test } from "node:test";
import { courses } from "../src/content";
import { highlight } from "../src/lib/highlight";
import type { Lang } from "../src/content/types";

const kinds = (code: string, lang: Lang) => highlight(code, lang).map((l) => l.filter((t) => t.kind).map((t) => `${t.kind}:${t.text}`).join(" "));

test("colouring never changes a program", () => {
  for (const c of courses)
    for (const l of c.lessons)
      for (const { code, lang } of [l.predict, l.investigate, ...l.body.flatMap((b) => (typeof b === "object" && "code" in b ? [b] : []))])
        assert.equal(highlight(code, lang).map((line) => line.map((t) => t.text).join("")).join("\n"), code, `${c.slug}/${l.slug}`);
});

test("comments, text, numbers and keywords", () => {
  assert.deepEqual(kinds('if x > 10: # "ten"\n    print("# no")', "python"), ['keyword:if number:10 comment:# "ten"', 'string:"# no"']);
  assert.deepEqual(kinds("SELECT name -- all\nFROM t WHERE n = 'it''s'", "sql"), ["keyword:SELECT comment:-- all", "keyword:FROM keyword:WHERE string:'it''s'"]);
  assert.deepEqual(kinds('echo "$#" ${name#a} # end', "shell"), ['keyword:echo string:"$#" keyword:${name#a} comment:# end']);
  assert.deepEqual(kinds("/* a\nb */ int x;", "c"), ["comment:/* a", "comment:b */ keyword:int"]);
});

test("a browser that cannot read a pattern shows plain code instead of failing", async () => {
  const Real = globalThis.RegExp;
  // An iPhone from before iOS 16.4: no lookbehind.
  globalThis.RegExp = new Proxy(Real, {
    construct(target, args) {
      if (/\(\?<[=!]/.test(String(args[0]))) throw new SyntaxError("Invalid regular expression: invalid group specifier name");
      return Reflect.construct(target, args);
    },
  });
  try {
    const old: typeof import("../src/lib/highlight") = await import(`../src/lib/highlight?old=${1}`);
    assert.deepEqual(old.highlight("ls -l # all\necho hi", "shell"), [[{ text: "ls -l # all", kind: undefined }], [{ text: "echo hi", kind: undefined }]]);
    assert.equal(old.highlight("x = 1 # one", "python")[0].at(-1)?.kind, "comment", "the other languages keep their colours");
  } finally {
    globalThis.RegExp = Real;
  }
});
