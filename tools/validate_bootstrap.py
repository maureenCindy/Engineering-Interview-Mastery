#!/usr/bin/env python3
"""Verify the initial syllabus baseline and preserved prototype; not a full coverage validator."""
from pathlib import Path
import hashlib
import json
import re

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "curriculum/syllabus-manifest.json").read_text())
pdf = root / "curriculum" / manifest["path"]
data = pdf.read_bytes()
assert data.startswith(b"%PDF-")
assert len(data) == manifest["bytes"]
assert hashlib.sha256(data).hexdigest() == manifest["sha256"]
expected_ids = [f"{pillar}.{i:02}" for pillar in range(1, 9) for i in range(1, (12 if pillar == 2 else 8) + 1)]
ids = [m["module_id"] for m in manifest["modules"]]
assert ids == expected_ids and len(ids) == 68
catalogue = (root / "curriculum/syllabus-modules.md").read_text()
assert re.findall(r"^### Module (\d\.\d{2}) —", catalogue, re.M) == expected_ids
assert catalogue.count("**Outcome:**") == 68 and catalogue.count("**Practical evidence:**") == 68
deck = json.loads((root / "cards/prototype/prototype.json").read_text())
assert deck["status"] == "illustrative_unreviewed"
cards = deck["cards"]
assert len(cards) == 20 and len({c["id"] for c in cards}) == 20
assert all(0 < len(c["front"]) <= 120 and 0 < len(c["back"]) <= 120 for c in cards)
print("PASS: frozen PDF digest, 68 modules and 20 prototype cards. Coverage NOT yet assessed.")
