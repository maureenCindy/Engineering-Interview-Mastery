#!/usr/bin/env python3
"""Materialize the exact owner-reviewed, non-release development snapshot."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE_COMMIT = "bce19a4fc8578870c35ce8bb4121734b4eb2f278"
SOURCE_TREE = "cc66782fb659419f8e9b38338209bebacdfc2bf4"
TREES = {
    "cards": "d23ffb844d95c945fc6b2baf28eab5d9235b86c8",
    "coverage": "b0bc9f0928ffd1d00b64a48aec5ea7c8c6a4596d",
    "curriculum": "b5efa06968375de0d216c9006113232600d971ca",
    "notes": "4d8b54e4021919238f91fcf9341d5dd8280a6953",
    "scenarios": "3ba55723130d2e39ebfe55eed2bfc4cf89f8a384",
    "schemas": "f2da41ab532fd036e1033bf2ccc85a2b9c80e78d",
}


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def main():
    # Fail closed on content changes, even when the working tree is valid.
    if git("status", "--porcelain", "--untracked-files=all", "--", *TREES):
        raise SystemExit("Preview source paths have uncommitted changes.")
    for directory, tree in TREES.items():
        if git("rev-parse", f"HEAD:{directory}") != tree:
            raise SystemExit(f"Preview source differs from reviewed snapshot: {directory}")
    materialize_snapshot()


def materialize_snapshot():
    """Project checkout bytes. Callers without Git must verify the pinned digest."""
    report = json.loads(subprocess.check_output(
        [sys.executable, str(ROOT / "tools/validate_coverage.py"), "--json"], cwd=ROOT))
    if not report["valid"] or (report["current_notes"], report["current_cards"]) != (20, 26):
        raise SystemExit("Invalid or unexpected development snapshot.")
    manifest = json.loads((ROOT / "curriculum/syllabus-manifest.json").read_text())
    records = {}
    for kind in ("notes", "cards"):
        latest = {}
        for path in sorted((ROOT / kind / "01-concurrency").rglob("*.json")):
            raw = path.read_bytes()
            obj = json.loads(raw)
            if obj["id"] not in latest or obj["revision"] > latest[obj["id"]]["revision"]:
                latest[obj["id"]] = dict(id=obj["id"], revision=obj["revision"],
                    moduleId=obj["module_id"], status=obj["status"],
                    sha256=hashlib.sha256(raw).hexdigest(), raw=raw.decode("utf-8"))
        records[kind] = [r for _, r in sorted(latest.items()) if r["status"] != "retired"]
    modules, links = [], {}
    for mod, row in zip(manifest["modules"], report["modules"], strict=True):
        mid = mod["module_id"]
        assert mid == row["module_id"]
        for card in row.get("provisional_card_links", []):
            links[card["card_id"]] = sorted({target["note_id"] for target in card["links"]})
        modules.append(dict(id=mid, title=mod["title"], pillar=int(mid.split(".")[0]),
            availability={"1.01": "preview", "1.02": "partial-preview"}.get(mid, "unavailable"),
            notes=row.get("current_notes", 0), cards=row.get("provisional_card_denominator", 0),
            taught=row.get("provisionally_taught", 0), assessed=row.get("provisionally_mapped", 0),
            objectives=row.get("objectives", 0)))
    fixture = dict(schemaVersion=1, sourceTree=SOURCE_TREE, catalogue=dict(
        baseline=report["baseline"], sourceCommit=SOURCE_COMMIT, modules=modules,
        noteCount=len(records["notes"]), cardCount=len(records["cards"]),
        provisionalTaught=sum(m["taught"] for m in modules),
        provisionalAssessed=sum(m["assessed"] for m in modules),
        objectiveCount=sum(m["objectives"] for m in modules)), links=links, **records)
    output = ROOT / "apps/api/generated/dev-fixture.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    data = (json.dumps(fixture, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode()
    output.write_bytes(data)
    print(f"Generated {output.relative_to(ROOT)} ({len(data)} bytes)")
    print(f"SHA-256: {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
