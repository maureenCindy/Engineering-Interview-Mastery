#!/usr/bin/env python3
"""Build only the owner-authorized fixed draft preview, even in a Git-free Docker context."""
import hashlib
from pathlib import Path
from export_development_preview import ROOT, SOURCE_COMMIT, SOURCE_TREE, materialize_snapshot
from export_content_release import coverage_report, practice_payload, envelope, FIXTURE_DIGEST, PDF_DIGEST

MANIFEST = "4dce26340004b20d90c305a2ba43835f2c822ccecc9ed1b61b5c1eb8ec5aad3d"
ENVELOPE = "786a0a22884aac595272c5d97e569d0b41e5c3f34a69372997dc831a344f48b4"


def digest(value):
    return hashlib.sha256(value).hexdigest()


def main():
    if digest((ROOT / "curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf").read_bytes()) != PDF_DIGEST:
        raise SystemExit("Frozen syllabus digest mismatch")
    materialize_snapshot()
    projection = (ROOT / "apps/api/generated/dev-fixture.json").read_bytes()
    if digest(projection) != FIXTURE_DIGEST:
        raise SystemExit("Pinned projection mismatch")
    data, manifest = envelope("DEV_FIXTURE", "staging-preview-2026-12-21", projection,
        SOURCE_COMMIT, SOURCE_TREE, ("1.01", "1.02"), None, coverage_report(), practice_payload())
    if manifest != MANIFEST or digest(data) != ENVELOPE:
        raise SystemExit("Unrecognized fixed staging envelope; owner review required")
    output = ROOT / "apps/api/generated/staging-release.json"
    output.write_bytes(data)
    print(f"Verified fixed staging envelope: {manifest}")


if __name__ == "__main__":
    main()
