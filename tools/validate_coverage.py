#!/usr/bin/env python3
"""Structural coverage audit. Semantic review is an independent release gate."""
import argparse
import collections
import json
from pathlib import Path
import re
import subprocess
import sys

from jsonschema import Draft202012Validator, FormatChecker

if __package__:
    from .note_coverage import audit_notes
else:
    from note_coverage import audit_notes

ROOT = Path(__file__).resolve().parents[1]
DIMENSIONS = {"understand", "design", "implement", "diagnose", "verify"}
LEVELS = {"Senior", "Staff", "Principal"}


def read(path):
    # JSON parsers normally silently overwrite duplicate keys.
    def pairs(items):
        result = {}
        for key, value in items:
            if key in result:
                raise ValueError(f"duplicate JSON key {key}")
            result[key] = value
        return result
    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=pairs)


def approved(record):
    review = record["review"]
    return (record["status"] == "approved" and review is not None
            and all(review[k]["decision"] == "pass" for k in ("technical", "editorial")))


def normalized(s):
    return re.sub(r"[^\w]+", " ", s.casefold()).strip()


def audit(root=ROOT):
    errors = []
    manifest = read(root / "curriculum/syllabus-manifest.json")
    modules = {m["module_id"]: m for m in manifest["modules"]}
    catalogue = (root / "curriculum/syllabus-modules.md").read_text()
    schemas = {name: Draft202012Validator(read(root / f"schemas/{name}.schema.json"),
                                          format_checker=FormatChecker())
               for name in ("inventory", "card", "note")}

    def fail(message):
        errors.append(message)

    def records(paths, schema):
        for p in sorted(paths):
            try:
                r = read(p)
                issues = list(schemas[schema].iter_errors(r))
                if issues:
                    for e in issues:
                        fail(f"{p.name}: {e.json_path}: {e.message}")
                else:
                    yield p, r
            except (ValueError, OSError) as e:
                fail(f"{p.name}: {e}")

    def check_review(r, label):
        if r["status"] == "approved" and not approved(r):
            fail(f"{label}: approval without both reviews")

    inventory = {}
    objectives = {}
    for p, inv in records((root / "coverage/inventories").glob("*.json"), "inventory"):
        m = inv["module_id"]
        if m not in modules or p.stem != m or m in inventory:
            fail(f"{p.name}: unknown/duplicate/misnamed module {m}")
            continue
        inventory[m] = inv
        check_review(inv, m)
        heading = f"### Module {m} — {modules[m]['title']}"
        if inv["catalogue_heading"] != heading or heading not in catalogue:
            fail(f"{m}: wrong catalogue heading")
        else:
            section = re.split(r"\n(?:### Module |## Pillar )", catalogue.split(heading, 1)[1], 1)[0]
            match = re.search(r"\*\*Outcome:\*\*(.*?)\*\*Topics:\*\*(.*?)\*\*Practical evidence:\*\*(.*)", section, re.S)
            if not match:
                fail(f"{m}: missing catalogue sections")
            else:
                for kind, source in zip(("outcome", "topic", "practical"), match.groups()):
                    ledger = " ".join(c["text"] for c in inv["source_clauses"] if c["kind"] == kind)
                    if normalized(ledger) != normalized(source):
                        fail(f"{m}: {kind} source ledger differs from catalogue")
        clauses = {c["id"]: c for c in inv["source_clauses"]}
        if len(clauses) != len(inv["source_clauses"]):
            fail(f"{m}: duplicate source clauses")
        for c in inv["source_clauses"]:
            if c["id"][0] != {"outcome":"O", "topic":"T", "practical":"P"}[c["kind"]]:
                fail(f"{m}: clause kind mismatch {c['id']}")
        used = set()
        seen = set()
        for o in inv["objectives"]:
            oid = o["id"]
            if not oid.startswith(f"LO-{m}-") or oid in seen or oid in objectives:
                fail(f"{oid}: duplicate or wrong module objective ID")
                continue
            seen.add(oid)
            objectives[oid] = o
            check_review(o, oid)
            refs = set(o["source_clause_ids"])
            if not refs <= clauses.keys():
                fail(f"{oid}: unknown source clause")
            if o["practical"] != any(clauses.get(c, {}).get("kind") == "practical" for c in refs):
                fail(f"{oid}: practical designation differs from clauses")
            if o["status"] != "retired":
                used |= refs
            if approved(inv) and o["status"] != "retired" and not approved(o):
                fail(f"{m}: approved inventory contains unapproved objective {oid}")
        if used != clauses.keys():
            fail(f"{m}: source gaps: {sorted(clauses.keys()-used)}")

    cards = {}
    invalid_cards = set()
    for p, c in records((root / "cards").glob("0[1-8]-*/**/*.json"), "card"):
        cid = c["id"]
        version = (cid, c["revision"])
        if version in cards:
            fail(f"{cid}: duplicate artifact revision")
            invalid_cards.add(version)
            continue
        start_errors = len(errors)
        cards[version] = c
        m = c["module_id"]
        prefix = f"P0{m[0]}-M{m[2:]}-{c['type']}-"
        if not cid.startswith(prefix) or c["pillar_id"] != f"0{m[0]}" or m not in inventory:
            fail(f"{cid}: wrong module, type, pillar or absent inventory")
        if p.relative_to(root / "cards").parts[0][:2] != c["pillar_id"]:
            fail(f"{cid}: wrong pillar directory")
        check_review(c, cid)
        if set(c["level_expectations"]) != set(c["target_levels"]):
            fail(f"{cid}: role anchors do not match target levels")
        if (c["type"] == "BEHAVIORAL") != (c["evidence_mode"] == "behavioral_self_report") and c["type"] != "LEADERSHIP":
            fail(f"{cid}: behavioral evidence mode mismatch")
        ids = {i["id"] for i in c["expected_indicators"]}
        if len(ids) != len(c["expected_indicators"]):
            fail(f"{cid}: duplicate indicator ID")
        for f in c["follow_ups"]:
            if not set(f["indicator_ids"]) <= ids:
                fail(f"{cid}: unknown follow-up indicator")
        if set(c["objective_ids"]) != {mp["objective_id"] for mp in c["mappings"]}:
            fail(f"{cid}: objective index mismatch")
        if c["evidence_mode"] == "practical":
            relative = Path(c.get("practical_artifact", ""))
            artifact = root / relative
            if relative.is_absolute() or not artifact.resolve().is_relative_to(root.resolve()) or not artifact.is_file():
                fail(f"{cid}: missing or unsafe practical artifact")
        if len(errors) != start_errors:
            invalid_cards.add(version)

    latest = {}
    for cid, rev in cards:
        latest[cid] = max(rev, latest.get(cid, 0))
    pairs = collections.defaultdict(set)
    proposed = collections.defaultdict(set)
    roles = collections.defaultdict(set)
    proposed_roles = collections.defaultdict(set)
    for (cid, rev), c in cards.items():
        current = rev == latest[cid] and c["status"] != "retired"
        indicator_ids = {i["id"] for i in c["expected_indicators"]}
        seen_mapping = set()
        for mp in c["mappings"]:
            start_errors = len(errors)
            oid = mp["objective_id"]
            o = objectives.get(oid)
            inv = inventory.get(c["module_id"])
            label = f"{cid}@{rev} -> {oid}"
            check_review(mp, label)
            if oid in seen_mapping:
                fail(f"{label}: duplicate objective mapping")
            seen_mapping.add(oid)
            if o is None:
                fail(f"{label}: unknown objective")
                continue
            if oid.split("-")[1] != c["module_id"]:
                fail(f"{label}: cross-module mapping unsupported in pilot")
            if mp["objective_revision"] != o["revision"]:
                fail(f"{label}: stale objective revision")
                continue
            if not set(mp["indicator_ids"]) <= indicator_ids:
                fail(f"{label}: unknown expected indicator")
            if not set(mp["dimensions"]) <= set(c["competency_dimensions"]) & set(o["required_dimensions"]):
                fail(f"{label}: dimension mismatch")
            if not set(mp["scope"]) <= set(c["technology_scope"]) & set(o["scope"]):
                fail(f"{label}: scope mismatch")
            if not set(mp["levels"]) <= set(c["target_levels"]):
                fail(f"{label}: level mismatch")
            if o["practical"] and c["evidence_mode"] != "practical":
                fail(f"{label}: practical objective mapped to non-practical card")
            if mp["status"] == "approved" and (not current or not approved(c) or not approved(o) or inv is None or not approved(inv)):
                fail(f"{label}: approved mapping has ineligible revision or inventory/artifact/objective")
            # Never accumulate a structurally invalid mapping or artifact, even provisionally.
            if len(errors) != start_errors or (cid, rev) in invalid_cards:
                continue
            if not current or o["status"] == "retired" or mp["status"] == "retired":
                continue
            coverage_pairs = {(d,s) for d in mp["dimensions"] for s in mp["scope"]}
            proposed[oid] |= coverage_pairs
            proposed_roles[c["module_id"]] |= set(mp["levels"])
            if approved(mp) and approved(c) and approved(o) and inv is not None and approved(inv):
                pairs[oid] |= coverage_pairs
                roles[c["module_id"]] |= set(mp["levels"])

    teaching = audit_notes(root, records, inventory, objectives, cards, latest,
                           approved, check_review, fail, errors)
    report = []
    for m in modules:
        inv = inventory.get(m)
        if inv is None:
            report.append({"module_id":m,"inventory_status":"missing","complete":False,"assessment_complete":False,"teaching_complete":False,"contextual_linkage_complete":False,"approved_percent":None})
            continue
        active = [o for o in inv["objectives"] if o["status"] != "retired"]
        gap = {}
        provisional_gap = {}
        for o in active:
            req = {(d,s) for d in o["required_dimensions"] for s in o["scope"]}
            oid = o["id"]
            if not req <= pairs[oid]:
                gap[oid] = sorted(req-pairs[oid])
            if not req <= proposed[oid]:
                provisional_gap[oid] = sorted(req-proposed[oid])
        denom_ready = approved(inv) and bool(active) and all(approved(o) for o in active)
        dimensions = {d for o in active for d,s in pairs[o["id"]]}
        provisional_dimensions = {d for o in active for d,s in proposed[o["id"]]}
        clauses = {c["id"] for c in inv["source_clauses"]}
        reviewed_clauses = {cl for o in active if approved(inv) and approved(o) for cl in o["source_clause_ids"]}
        num = len(active)-len(gap)
        complete = denom_ready and not gap and dimensions == DIMENSIONS and roles[m] == LEVELS and reviewed_clauses == clauses
        report.append({"module_id":m,"inventory_status":inv["status"],"source_clauses":len(clauses),"reviewed_source_clauses":len(reviewed_clauses) if not errors else None,"objectives":len(active),
                       "provisionally_mapped":len(active)-len(provisional_gap) if not errors else None,"provisional_gaps":provisional_gap,
                       "approved_covered":num if not errors else None,"approved_denominator":len(active) if denom_ready and not errors else None,
                       "approved_percent":100*num/len(active) if denom_ready and not errors else None,
                       "approved_gaps":gap,"missing_dimensions":sorted(DIMENSIONS-dimensions),
                       "provisional_dimensions":sorted(provisional_dimensions),"approved_roles":sorted(roles[m]),
                       "provisional_roles":sorted(proposed_roles[m]),"assessment_complete":bool(complete and not errors),
                       **teaching[m],
                       "complete":bool(complete and not errors and teaching[m]["teaching_complete"]
                                       and teaching[m]["contextual_linkage_complete"])})
    all_ready = not errors and all(r.get("approved_denominator") for r in report)
    denominator = sum(r["approved_denominator"] for r in report) if all_ready else None
    covered = sum(r.get("approved_covered",0) for r in report) if not errors else None
    taught = sum(r.get("approved_taught", 0) for r in report) if not errors else None
    eligible = sum(r.get("eligible_card_denominator", 0) for r in report) if not errors else None
    linked = sum(r.get("approved_linked_cards", 0) for r in report) if not errors else None
    return {"baseline":f"{manifest['baseline']} v{manifest['version']}", "valid":not errors, "errors":errors,
            "modules_total":len(modules),"inventories_present":len(inventory),
            "complete_modules":sum(r["complete"] for r in report),
            "assessment_complete_modules":sum(r["assessment_complete"] for r in report),
            "current_notes":sum(r.get("current_notes",0) for r in report) if not errors else None,
            "approved_taught":taught, "approved_teaching_denominator":denominator,
            "approved_teaching_percent":100*taught/denominator if denominator else None,
            "eligible_card_denominator":eligible, "approved_linked_cards":linked,
            "approved_linkage_percent":100*linked/eligible if eligible else None,"current_cards":sum(c["status"]!="retired" and rev==latest[cid] for (cid,rev),c in cards.items()),
            "lifecycle_counts":{"inventories":dict(collections.Counter(i["status"] for i in inventory.values())),
                                "objectives":dict(collections.Counter(o["status"] for o in objectives.values())),
                                "cards":dict(collections.Counter(c["status"] for c in cards.values())),
                                "mappings":dict(collections.Counter(mp["status"] for c in cards.values() for mp in c["mappings"]))},
            "approved_covered":covered if not errors else None,"approved_denominator":denominator,
            "approved_percent":100*covered/denominator if denominator else None,"modules":report,
            "release_complete":not errors and all(r["complete"] for r in report),
            "supplemental_scope":"not implemented; excluded from baseline coverage and release readiness"}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--json", action="store_true", help="emit machine-readable report instead of text")
    p.add_argument("--require-complete", action="store_true", help="fail unless all baseline release gates pass")
    args=p.parse_args()
    baseline=subprocess.run([sys.executable,str(ROOT/"tools/validate_bootstrap.py")],capture_output=True,text=True)
    if baseline.returncode:
        print(baseline.stdout+baseline.stderr,file=sys.stderr)
        return 1
    report=audit()
    if args.json:
        print(json.dumps(report,indent=2))
    else:
        print(f"{report['baseline']}: {report['inventories_present']}/{report['modules_total']} inventories; {report['complete_modules']} complete modules; {report['current_cards']} current cards")
        print("Approved assessment coverage:", report["approved_percent"] if report["approved_percent"] is not None else ("Not yet computable" if report["valid"] else "Invalid records — coverage not reportable"))
        print("Approved teaching coverage:", report["approved_teaching_percent"] if report["approved_teaching_percent"] is not None else ("Not yet computable" if report["valid"] else "Invalid records — coverage not reportable"))
        print("Approved contextual linkage:", report["approved_linkage_percent"] if report["approved_linkage_percent"] is not None else "Not reportable (no eligible cards or invalid records)")
        for m in report["modules"]:
            if m["inventory_status"] != "missing":
                if report["valid"]:
                    print(f"Module {m['module_id']}: {m['provisionally_mapped']}/{m['objectives']} provisionally mapped; {m['approved_covered']} approved covered; inventory={m['inventory_status']}")
                    print(f"  Notes: {m['current_notes']} current; {m['provisionally_taught']}/{m['objectives']} provisionally taught; {m['approved_taught']} approved taught; {m['provisional_linked_cards']}/{m['provisional_card_denominator']} draft cards fully linked; {m['approved_linked_cards']}/{m['eligible_card_denominator']} eligible cards fully linked")
                    if m["provisional_teaching_gaps"]:
                        print("  Provisional teaching gaps:", ", ".join(m["provisional_teaching_gaps"]))
                else:
                    print(f"Module {m['module_id']}: coverage counts suppressed; inventory={m['inventory_status']}")
                if m["provisional_gaps"]:
                    print("  Provisional gaps:" if report["valid"] else "  Diagnostic gaps (invalid dataset):", ", ".join(m["provisional_gaps"]))
        for error in report["errors"]:
            print("ERROR:",error)
    return int(bool(report["errors"] or (args.require_complete and not report["release_complete"])))

if __name__ == "__main__":
    sys.exit(main())
