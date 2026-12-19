#!/usr/bin/env python3
"""Render an author/reviewer Markdown preview from canonical notes and derived links."""
import argparse
import sys
from pathlib import Path

if __package__:
    from .validate_coverage import ROOT, audit, read
else:
    from validate_coverage import ROOT, audit, read

HEADINGS = {
    "backend_relevance": "Why it matters",
    "where_encountered": "Where you encounter it",
    "concept_and_motivation": "Concept and motivation",
    "decision_guidance": "When to use it — and when not to",
    "backend_scenario": "Backend scenario",
    "example_and_verification": "Example and verification",
    "production_implications": "Production implications",
    "role_consideration": "Role considerations",
    "key_takeaways": "Key takeaways",
}


def render(module, root=ROOT):
    report = audit(root)
    if not report["valid"]:
        raise ValueError("Invalid records: " + "; ".join(report["errors"]))
    row = next((r for r in report["modules"] if r["module_id"] == module), None)
    if not row or row["inventory_status"] == "missing":
        raise ValueError(f"No objective inventory for {module}")
    records = [read(p) for p in (root/"notes").glob(f"*/{module}/*.json")]
    latest = {}
    for n in records:
        if n["id"] not in latest or n["revision"] > latest[n["id"]]["revision"]:
            latest[n["id"]] = n
    current = [n for n in sorted(latest.values(), key=lambda n: n["id"]) if n["status"] != "retired"]
    if not current:
        raise ValueError(f"No current notes for {module}")
    module_title = next(m["title"] for m in read(root/"curriculum/syllabus-manifest.json")["modules"]
                        if m["module_id"] == module)
    out = [f"# Module {module} — {module_title}: learning notes", "",
           "**Generated author/reviewer preview — not a published learning pack.**",
           "Canonical JSON records govern revisions and review decisions; this preview is read-only. "
           "Related card IDs are derived draft navigation candidates, not independent assessment evidence or release links.",
           "", f"Regenerate from the repository root: `python3 tools/render_notes.py --module {module}`.",
           "", f"Provisional teaching: {row['provisionally_taught']}/{row['objectives']}. "
           f"Provisional fully linked cards: {row['provisional_linked_cards']}/{row['provisional_card_denominator']}. "
           f"Approved taught: {row['approved_taught']}; approved assessment coverage: {row['approved_covered']}.",
           "", "## Reading order", ""]
    for n in current:
        anchor = n["id"].lower()
        out.append(f"- [{n['title']}](#{anchor}) — {n['reading_minutes']} min")
    out.append("")
    for n in current:
        nid, rev = n["id"], n["revision"]
        links = [c for c in row["provisional_card_links"]
                 if any(l["note_id"] == nid and l["note_revision"] == rev for l in c["links"])]
        out += [f"## {nid}", "", f"### {n['title']}", "",
                f"Revision {rev} · {n['status']} · {n['reading_minutes']} min · {', '.join(n['technology_scope'])}",
                "", "**Learning focus:** " + "; ".join(f"{k.capitalize()}: {v}" for k,v in n["relevance"].items()), ""]
        for key, label in HEADINGS.items():
            out += [f"**{label}**", "", n["sections"][key], ""]
        out += ["**Teaching objectives (revision-specific):** " +
                ", ".join(f"{l['objective_id']} r{l['objective_revision']}" for l in n["objective_links"]), "",
                "**Related draft practice:** " + (", ".join(f"{c['card_id']} r{c['card_revision']}" for c in links) or "No current candidate links"), "",
                "**Sources and example evidence**", ""]
        for ref in n["references"]:
            out.append(f"- [{ref['title']} — {ref['version']}]({ref['url']}), {ref['locator']}. Checked {ref['checked_date']}.")
        for ex in n["examples"]:
            if ex["kind"] == "executable":
                passed = {run["scope"] for run in ex["runs"] if run["result"]=="pass"}
                pending = set(ex["execution_scope"]) - passed
                out.append(f"- Executable example {ex['id']}: `{ex['artifact']}`; recorded passing environments: "
                           f"{', '.join(sorted(passed)) or 'none'}; pending: {', '.join(sorted(pending)) or 'none'}.")
            else:
                out.append(f"- {ex['kind'].replace('_',' ').capitalize()}: {ex['description']}")
        out += ["", "---", ""]
    return "\n".join(out).rstrip()+"\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--module", required=True)
    parser.add_argument("--check", type=Path, help="fail if generated preview differs from this file")
    args = parser.parse_args()
    try:
        text = render(args.module)
        if args.check:
            if args.check.read_text(encoding="utf-8") != text:
                raise ValueError(f"Stale generated preview {args.check}")
        else:
            print(text, end="")
    except (ValueError, OSError) as e:
        print(e, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
