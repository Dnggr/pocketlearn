#!/usr/bin/env python3
"""Run the programs in the lessons and check that they do what the lessons say.

    npx -y tsx scripts/export-content.ts > /tmp/content.json
    python3 scripts/check-content.py /tmp/content.json [course/lesson...]

  Predict      the program must print exactly the option marked as right
  Learn        an example with a "Try it" button must run on its own (see ENDS_IN_ERROR for those meant to stop)
  Investigate  the program must print exactly what the steps print, in order
  Modify       the finished program (gaps filled in, or lines in order) must be valid code
  Spot the bug the corrected program must be valid, and must not do the same as the broken one

Needs python3, node, gcc, g++ and bash. HTML is not run. A program that reads input or arguments
says so in a comment near its top ("# the user types 5"); those that say it another way are in INPUT
below. SKIP lists the few that cannot be run here, each with its reason.
"""
import json, os, re, shutil, sqlite3, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

RUN = {
    "python": (".py", ["python3", "{f}"], ["python3", "-c", "import ast,sys; ast.parse(open(sys.argv[1]).read())", "{f}"]),
    "javascript": (".js", ["node", "{f}"], ["node", "--check", "{f}"]),
    "shell": (".sh", ["bash", "{f}"], ["bash", "-n", "{f}"]),
    "c": (".c", None, ["gcc", "-fsyntax-only", "-std=gnu17", "{f}"]),
    "cpp": (".cpp", None, ["g++", "-fsyntax-only", "-std=c++17", "{f}"]),
}
# "<course>/<lesson>/<step>": what the learner types, when no comment in the program says it.
INPUT = {
    "c/input/investigate": "14\n",
    "c/input/bug": "2.5\n",
    "c-2/strings/investigate": "Ana\n",
    "c-2/strings/bug": "yes\n",
    "cpp/first-program/investigate": "14\n",
    "cpp/decisions/bug": "50\n",
    "cpp/maps/bug": "hi yo hi\n",
    "shell/input-arguments/bug": "Mika\n",
}
# "<course>/<lesson>/<step>": why it is not checked.
SKIP = {}
# "<course>/<lesson>/<n>", the nth block of Learn: an example whose error is the point of it.
ENDS_IN_ERROR = {
    "thinking/error-messages/2": "IndexError",
    "python-2/errors/1": "KeyError",
    "sql-2/constraints-indexes/5": "FOREIGN KEY constraint failed",
    "sql-2/transactions/7": "CHECK constraint failed",
}


def tidy(text):
    return "\n".join(line.rstrip() for line in text.rstrip().split("\n"))


def sql_out(script):
    db, out = sqlite3.connect(":memory:", isolation_level=None), []
    rest = ""
    for piece in re.split(r"(;)", script):
        rest += piece
        if not sqlite3.complete_statement(rest):
            continue
        try:
            rows = db.execute(rest).fetchall()
        except sqlite3.Error as error:
            out.append("Error: %s" % error)
            break
        out += [" | ".join("NULL" if c is None else str(c) for c in row) for row in rows]
        rest = ""
    return "\n".join(out)


def run(lang, code, stdin="", args=()):
    """(what it printed, the errors, the exit code)"""
    if lang == "sql":
        return sql_out(code), "", 0
    ext, command, _ = RUN[lang]
    with tempfile.TemporaryDirectory() as folder:
        name = os.path.join(folder, "main" + ext)
        with open(name, "w") as f:
            f.write(code + "\n")
        if command is None:
            exe = os.path.join(folder, "main")
            built = subprocess.run([*(["gcc", "-std=gnu17"] if lang == "c" else ["g++", "-std=c++17"]), "-o", exe, name, "-lm"], capture_output=True, text=True)
            if built.returncode:
                return "", built.stderr, 1
            command = [exe]
        try:
            done = subprocess.run([c.replace("{f}", name) for c in command] + list(args), input=stdin, capture_output=True, text=True, timeout=20, cwd=folder,
                                  env={**os.environ, "LC_ALL": "C.UTF-8", "NO_COLOR": "1"})
        except subprocess.TimeoutExpired:
            return "", "still running after 20 seconds", 1
        return done.stdout, done.stderr, done.returncode


def valid(lang, code):
    """The error a syntax check gives, or an empty string."""
    if lang not in RUN:
        return ""
    ext, _, check = RUN[lang]
    with tempfile.TemporaryDirectory() as folder:
        name = os.path.join(folder, "main" + ext)
        with open(name, "w") as f:
            f.write(code + "\n")
        done = subprocess.run([c.replace("{f}", name) for c in check], capture_output=True, text=True)
        return done.stderr[-600:] if done.returncode else ""


def statements(code):
    """The whole statements of an SQL script (a trigger's own semicolons do not end it)."""
    found, rest = [], ""
    for piece in re.split(r"(;)", code):
        rest += piece
        if sqlite3.complete_statement(rest) and rest.strip(" \n;"):
            found.append(rest.strip())
            rest = ""
    return found


MAKES = re.compile(r"(?:\s|--.*\n)*(?:CREATE\s+(?:TABLE|VIEW|TRIGGER|INDEX|UNIQUE)|INSERT\s+INTO)\b", re.I)


def context(lesson, lang, code):
    """SQL examples build on the tables made earlier in the lesson ("-- the players table from above")."""
    if lang != "sql" or "from above" not in code:
        return ""
    made = []
    for block in lesson["body"]:
        if isinstance(block, dict) and block.get("lang") == "sql" and "code" in block:
            made += [s for s in statements(block["code"]) if MAKES.match(s)]
    return "\n".join(made) + "\n"


def stops_as_said(w, out, said, err):
    """A program meant to end in an error: "then a ValueError on line 4", or a step's note that quotes it."""
    told = re.search(r"\n?then an? (\w+) on line (\d+)$", said)
    if told:
        return out == said[: told.start()] and told.group(1) in err and "line %s" % told.group(2) in err
    if w["kind"] == "trace":
        head, _, error = ("\n" + out).rpartition("\nError: ")
        return bool(error) and head.strip() == said and error in w["steps"][-1].get("note", "")
    return False


def tryable(blocks, index):
    """What the "Try it" button opens, or None: the same rules as tryable() in src/lib/play.ts."""
    block = blocks[index]
    if not isinstance(block, dict) or "code" not in block or block.get("plain") or block["lang"] not in ("python", "javascript", "sql"):
        return None
    code = block["code"]
    if block["lang"] == "javascript" and re.search(r"\bdocument\.|\bfetch\(", code):
        return None
    if block["lang"] != "sql" or re.search("CREATE TABLE", code, re.I):
        return code
    made = [m for b in blocks[:index] if isinstance(b, dict) and b.get("lang") == "sql" and "code" in b and not b.get("plain")
            for m in statements(b["code"]) if MAKES.match(m)]
    return "\n".join(made + [code])


def check_example(where, lesson, index):
    code = tryable(lesson["body"], index)
    if code is None:
        return None
    lang = lesson["body"][index]["lang"]
    out, err, exit_code = run(lang, code, "5\nquit\n" if lang == "python" else "")
    failed = err.strip() if exit_code else "\n".join(line for line in out.split("\n") if line.startswith("Error: ")) if lang == "sql" else ""
    meant = ENDS_IN_ERROR.get(where)
    if meant:
        return None if meant in failed else "should stop with %s, but: %r" % (meant, failed[-300:])
    return "does not run on its own (fix it, or mark it plain: true): " + failed[-300:] if failed else None


def given(where, code):
    if where in INPUT:
        return INPUT[where], ()
    started = re.search(r"started as: \S+ \S+ (.*)", code)
    typed = re.search(r"(?:the user types|you type|input)\s*:?\s*(.+)", code, re.I)
    args = ()
    if started:
        import shlex
        args = shlex.split(started.group(1))
    stdin = ""
    if typed:
        stdin = "\n".join(re.split(r",? then | and then ", typed.group(1).strip().rstrip("*/").strip())) + "\n"
    return stdin, args


def check(job):
    where, lesson, step = job
    if where in SKIP:
        return None
    if isinstance(step, int):
        return check_example(where, lesson, step)
    w = lesson[step] if step != "bug" else lesson.get("practice", {}).get("bug")
    if not w or w["lang"] == "html":
        return None
    lang, kind = w["lang"], w["kind"]
    if kind in ("predict", "trace"):
        before = context(lesson, lang, w["code"])
        stdin, args = given(where, w["code"])
        out, err, code = run(lang, before + w["code"], stdin, args)
        said = w["options"][w["answer"]] if kind == "predict" else "\n".join(s["out"] for s in w["steps"] if "out" in s)
        if tidy(out) == tidy(said) or stops_as_said(w, tidy(out), tidy(said), err):
            return None
        return "says %r\n     but it prints %r %s" % (said, tidy(out), ("(exit %d) " % code if code else "") + err.strip()[-300:])
    if kind == "bug":
        lines = w["code"].rstrip("\n").split("\n")
        fixed = "\n".join(lines[: w["line"] - 1] + [w["fix"]] + lines[w["line"]:])
        problem = valid(lang, fixed)
        if problem:
            return "the corrected program is not valid: " + problem
        stdin, args = given(where, w["code"])
        before = context(lesson, lang, w["code"])
        if run(lang, before + "\n".join(lines), stdin, args) == run(lang, before + fixed, stdin, args):
            return "the broken and the corrected program do the same: " + repr(run(lang, before + fixed, stdin, args)[:2])
        return None
    whole = "\n".join(w["lines"]) if kind == "order" else re.sub(r"\[\[(\d+)\]\]", lambda m: w["answers"][int(m.group(1))][0], w["code"])
    problem = valid(lang, whole)
    return "the finished program is not valid: " + problem if problem else None


def main():
    content, *only = sys.argv[1:]
    missing = [t for t in ("python3", "node", "gcc", "g++", "bash") if not shutil.which(t)]
    if missing:
        sys.exit("needs " + ", ".join(missing))
    jobs = [("%s/%s/%s" % (c["slug"], l["slug"], step), l, step)
            for c in json.load(open(content)) for l in c["lessons"] for step in (*(i for i in range(len(l["body"])) if tryable(l["body"], i) is not None), "predict", "investigate", "modify", "bug")]
    if only:
        jobs = [j for j in jobs if any(j[0].startswith(o) for o in only)]
    with ThreadPoolExecutor(os.cpu_count()) as pool:
        results = list(pool.map(check, jobs))
    bad = [(j[0], r) for j, r in zip(jobs, results) if r]
    for where, problem in bad:
        print("FAIL %s\n     %s" % (where, problem))
    print("%d of %d programs do not do what the lesson says" % (len(bad), len(jobs)) if bad else "all %d programs do what the lessons say" % len(jobs))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
