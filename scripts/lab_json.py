"""Mirror of what src/lib/labJson.ts sends to the app, for check-labs.py."""


def brief_blocks(blocks):
    out = []
    for b in blocks:
        if isinstance(b, str):
            out.append({"type": "p", "text": b.replace("**", "")})
        elif "code" in b:
            out.append({"type": "code", "text": b["code"]})
        elif "tip" in b:
            out.append({"type": "tip", "text": b["tip"]})
        elif "real" in b:
            out.append({"type": "p", "text": b["real"]})
    return out


def for_app(lab):
    return {
        "id": lab["id"], "title": lab["title"], "course": lab["course"], "file": lab["file"],
        "starter": lab["starter"], "brief": brief_blocks(lab["brief"]), "hints": lab["hints"], "tests": lab["tests"],
    }
