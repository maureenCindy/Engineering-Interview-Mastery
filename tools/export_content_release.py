#!/usr/bin/env python3
"""Deterministic, single-file release envelope for the local content importer.

The manifest digest is a trust input, not an approval. An authorized maintainer
must independently verify scope, review evidence and artifact provenance.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

from export_development_preview import ROOT, SOURCE_COMMIT, SOURCE_TREE, git, main as export_fixture
from validate_coverage import approved, read

VERSION = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}\Z")
DIGEST = lambda b: hashlib.sha256(b).hexdigest()
PDF_DIGEST = "6256d98a78125064b939d3b6b8d9fb90c581da74d93b384c278eac74051c878b"
FIXTURE_DIGEST = "3a5a155a7af44f08eafa6bde742c1fde7b98d1c4cee05a72335839c5147c1ecc"
PRACTICE_PATHS = {
    "candidate": "scenarios/practical/1.01/calibration/CANDIDATE.md",
    "starter": "scenarios/practical/1.01/calibration/CounterStarter.java",
    "reference-guide": "scenarios/practical/1.01/README.md",
    "reference-code": "scenarios/practical/1.01/LostUpdate.java",
    "interviewer": "cards/01-concurrency/1.01/INTERVIEWER-GUIDE.md",
    "star": "cards/01-concurrency/1.01/STAR-practice.md",
}
SOURCE_PATHS = ("curriculum", "coverage", "notes", "cards", "scenarios", "schemas", "tools", "docs")


def encoded(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n").encode("utf-8")


def coverage_report():
    result = json.loads(subprocess.check_output(
        [sys.executable, str(ROOT / "tools/validate_coverage.py"), "--json"], cwd=ROOT))
    if not result["valid"]:
        raise ValueError("Canonical validation failed")
    return result


def approved_projection(report, scopes, commit, tree):
    rows = {r["module_id"]: r for r in report["modules"]}
    if not scopes or not all(mid in rows and rows[mid]["complete"] for mid in scopes):
        raise ValueError("Every selected module must have complete approved teaching, assessment and contextual linkage")
    records = {}
    for kind in ("notes", "cards"):
        latest = {}
        for path in sorted((ROOT / kind).rglob("*.json")):
            if path.is_symlink():
                raise ValueError("Symlink source not allowed")
            obj = read(path)
            if obj.get("module_id") not in scopes:
                continue
            id_, rev = obj["id"], obj["revision"]
            if id_ not in latest or rev > latest[id_][0]["revision"]:
                latest[id_] = (obj, path)
        records[kind] = []
        for id_, (obj, path) in sorted(latest.items()):
            if obj["status"] == "retired":
                continue
            if not approved(obj):
                raise ValueError(f"Current artifact is not approved: {id_}")
            raw = path.read_bytes()
            records[kind].append(dict(id=id_, revision=obj["revision"], moduleId=obj["module_id"],
                status=obj["status"], sha256=DIGEST(raw), raw=raw.decode("utf-8"),
                path=path.relative_to(ROOT).as_posix()))
    modules, links = [], {}
    for m in read(ROOT / "curriculum/syllabus-manifest.json")["modules"]:
        mid = m["module_id"]
        r = rows[mid]
        if mid in scopes:
            for card in r["eligible_card_links"]:
                links[card["card_id"]] = sorted({n["note_id"] for n in card["links"]})
        modules.append(dict(id=mid, title=m["title"], pillar=int(mid.split(".")[0]),
            availability="released" if mid in scopes else "unavailable",
            notes=sum(n["moduleId"] == mid for n in records["notes"]),
            cards=sum(c["moduleId"] == mid for c in records["cards"]),
            taught=r["approved_taught"] if mid in scopes else 0,
            assessed=r["approved_covered"] if mid in scopes else 0,
            objectives=r["objectives"] if mid in scopes else 0))
    return encoded(dict(schemaVersion=1, sourceTree=tree, catalogue=dict(
        baseline=report["baseline"], sourceCommit=commit, modules=modules,
        noteCount=len(records["notes"]), cardCount=len(records["cards"]),
        provisionalTaught=sum(m["taught"] for m in modules),
        provisionalAssessed=sum(m["assessed"] for m in modules),
        objectiveCount=sum(m["objectives"] for m in modules)), links=links, **records))


def practice_payload():
    # export_fixture() already checks all canonical source trees, including scenarios.
    records = []
    for id_, path in sorted(PRACTICE_PATHS.items()):
        source = ROOT / path
        if source.is_symlink():
            raise ValueError("Symlink companion not allowed")
        raw = source.read_bytes()
        records.append(dict(id=id_, moduleId="1.01", path=path, sha256=DIGEST(raw), raw=raw.decode("utf-8")))
    return encoded(dict(schemaVersion=1, sourceTree=SOURCE_TREE, companions=records))


def envelope(profile, version, projection, commit, tree, scopes, approval_ref, report, practice=None):
    if not VERSION.fullmatch(version):
        raise ValueError("Invalid release version")
    parsed = json.loads(projection)
    validation = encoded(report)
    manifest_fields = dict(schemaVersion=1, profile=profile, version=version,
        sourceCommit=commit, sourceTree=tree, baseline=parsed["catalogue"]["baseline"],
        baselinePdfSha256=PDF_DIGEST,
        projectionSha256=DIGEST(projection), validationSha256=DIGEST(validation),
        scope=sorted(scopes), approvalRef=approval_ref)
    payload = dict(projection=projection.decode(), validation=validation.decode())
    if practice is not None:
        manifest_fields["practiceSha256"] = DIGEST(practice)
        payload["practice"] = practice.decode()
    manifest = encoded(manifest_fields)
    payload["manifest"] = manifest.decode()
    return encoded(payload), DIGEST(manifest)


def build(profile, version, scopes, approval_ref, with_practice=False):
    if DIGEST((ROOT / "curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf").read_bytes()) != PDF_DIGEST:
        raise ValueError("Frozen syllabus digest mismatch")
    if profile == "DEV_FIXTURE":
        if scopes or approval_ref:
            raise ValueError("Development scope is fixed and cannot claim approval")
        export_fixture()
        projection = (ROOT / "apps/api/generated/dev-fixture.json").read_bytes()
        if DIGEST(projection) != FIXTURE_DIGEST:
            raise ValueError("Development snapshot digest mismatch")
        return envelope(profile, version, projection, SOURCE_COMMIT, SOURCE_TREE,
                        ("1.01", "1.02"), None, coverage_report(), practice_payload() if with_practice else None)
    if with_practice:
        raise ValueError("Practice companions are permitted only for the pinned draft development snapshot")
    if git("status", "--porcelain", "--untracked-files=all", "--", *SOURCE_PATHS):
        raise ValueError("Approved release requires a clean canonical and validator checkout")
    if not approval_ref or not re.fullmatch(r"docs/[a-zA-Z0-9_./-]+\.md", approval_ref):
        raise ValueError("A checked-in independent approval reference is required")
    path = ROOT / approval_ref
    if ".." in Path(approval_ref).parts or path.is_symlink() or not path.is_file():
        raise ValueError("Missing or invalid approval reference")
    git("ls-files", "--error-unmatch", approval_ref)
    if len(set(scopes)) != len(scopes):
        raise ValueError("Duplicate module scope")
    report = coverage_report()
    commit, tree = git("rev-parse", "HEAD"), git("rev-parse", "HEAD^{tree}")
    projection = approved_projection(report, set(scopes), commit, tree)
    return envelope(profile, version, projection, commit, tree, scopes, approval_ref, report)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", required=True, choices=("DEV_FIXTURE", "APPROVED_RELEASE"))
    parser.add_argument("--version", required=True)
    parser.add_argument("--module", action="append", default=[])
    parser.add_argument("--approval-ref")
    parser.add_argument("--with-practice", action="store_true", help="Include exact draft lab and interviewer companion files; use a new version label")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        data, digest = build(args.profile, args.version, args.module, args.approval_ref, args.with_practice)
        # Use only the ignored runtime directory, not content source paths.
        dest = args.output.resolve()
        generated = (ROOT / "apps/api/generated").resolve()
        if generated not in dest.parents or dest.suffix != ".json":
            raise ValueError("Output must be a JSON file under apps/api/generated/")
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        print(f"Manifest SHA-256: {digest}")
        print(f"Envelope SHA-256: {DIGEST(data)}")
    except (ValueError, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
