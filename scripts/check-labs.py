#!/usr/bin/env python3
"""Check every Pocket Lab with PocketCode's own checker.

    npx -y tsx scripts/export-labs.ts > /tmp/labs.json
    python3 scripts/check-labs.py /tmp/labs.json ../pocketcode/lite/server.py [lab-id...]

For each lab: the solution must pass every test, and the starter must fail at least one.
"""
import importlib.util, json, os, sys, tempfile

labs_file, server_file, *only = sys.argv[1:]
spec = importlib.util.spec_from_file_location("pocketcode_server", server_file)
server = importlib.util.module_from_spec(spec)
spec.loader.exec_module(server)

# The lab as the site's /api/labs/<id> sends it (see src/app/api/labs/[id]/route.ts).
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lab_json import for_app  # noqa: E402

failed = 0
labs = json.load(open(labs_file))
for lab in labs:
    if only and lab["id"] not in only:
        continue
    with tempfile.TemporaryDirectory() as root:
        server.ROOT = os.path.realpath(root)
        folder = os.path.join(server.ROOT, "labs", lab["id"])
        os.makedirs(folder)
        try:
            clean = server.valid_lab(for_app(lab), lab["id"])
        except server.ApiError as error:
            print("FAIL %s: not accepted by PocketCode: %s" % (lab["id"], error)); failed += 1; continue
        json.dump(clean, open(os.path.join(folder, ".lab.json"), "w"))
        problems = []
        for which, text, want_all in (("solution", lab["solution"], True), ("starter", lab["starter"], False)):
            open(os.path.join(folder, lab["file"]), "w").write(text)
            try:
                result = server.check_lab(lab["id"])
            except server.ApiError as error:
                result = {"passed": 0, "total": len(lab["tests"]), "results": [{"name": "compile", "pass": False, "got": "", "note": str(error)}]}
            all_pass = result["passed"] == result["total"]
            if want_all and not all_pass:
                for r in result["results"]:
                    if not r["pass"]:
                        problems.append("solution fails '%s': expected %r got %r %s" % (r["name"], r.get("expected"), r["got"], r["note"]))
            if not want_all and all_pass:
                problems.append("starter already passes every test")
        if problems:
            failed += 1
            print("FAIL %s" % lab["id"])
            for p in problems:
                print("     " + p)
        else:
            print("ok   %s (%d tests)" % (lab["id"], len(lab["tests"])))
print("%d lab(s) failed" % failed if failed else "all labs ok")
sys.exit(1 if failed else 0)
