"""Module-local teaching and contextual navigation audit; no semantic approval."""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path


def audit_notes(root, records, inventories, objectives, cards, latest_cards,
                approved, check_review, fail, errors):
    notes = {}
    invalid = set()
    for path, note in records((root / "notes").glob("**/*.json"), "note"):
        nid, rev, module = note["id"], note["revision"], note["module_id"]
        key = (nid, rev)
        if key in notes:
            fail(f"{nid}@{rev}: duplicate note revision")
            invalid.add(key)
            continue
        start = len(errors)
        notes[key] = note
        prefix = f"P0{module[0]}-M{module[2:]}-NOTE-"
        parts = path.relative_to(root / "notes").parts
        if (module not in inventories or not nid.startswith(prefix)
                or note["pillar_id"] != f"0{module[0]}" or len(parts) != 3
                or not parts[0].startswith(note["pillar_id"] + "-")
                or parts[1] != module or path.stem not in (nid, f"{nid}-r{rev}")):
            fail(f"{nid}@{rev}: wrong note ID, module, pillar, directory or filename")
        check_review(note, f"{nid}@{rev}")
        examples = set()
        for ex in note["examples"]:
            if ex["id"] in examples:
                fail(f"{nid}: duplicate example ID {ex['id']}")
            examples.add(ex["id"])
            if ex["kind"] != "executable":
                continue
            relative = Path(ex["artifact"])
            artifact = root / relative
            if (relative.is_absolute() or not artifact.resolve().is_relative_to(root.resolve())
                    or not artifact.is_file()):
                fail(f"{nid}: missing or unsafe executable example")
            elif sha256(artifact.read_bytes()).hexdigest() != ex["artifact_sha256"]:
                fail(f"{nid}: stale executable example digest")
            supported = set(ex["execution_scope"])
            if not supported <= set(note["technology_scope"]):
                fail(f"{nid}: example execution scope mismatch")
            observed = set()
            seen_runs = set()
            for run in ex["runs"]:
                scope = run["scope"]
                if scope in seen_runs or scope not in supported:
                    fail(f"{nid}: duplicate/unknown example run scope {scope}")
                seen_runs.add(scope)
                if run["result"] == "pass":
                    observed.add(scope)
            if approved(note) and observed != supported:
                fail(f"{nid}: approved executable example lacks passing evidence for {sorted(supported-observed)}")
        if len(errors) != start:
            invalid.add(key)

    latest = {}
    for nid, rev in notes:
        latest[nid] = max(rev, latest.get(nid, 0))
    proposed, taught = defaultdict(set), defaultdict(set)
    # Objective identity includes revision; note references carry exact section keys.
    proposed_targets, approved_targets = defaultdict(list), defaultdict(list)
    for (nid, rev), note in sorted(notes.items()):
        module = note["module_id"]
        current = latest[nid] == rev and note["status"] != "retired"
        seen = set()
        for link in note["objective_links"]:
            start = len(errors)
            oid = link["objective_id"]
            objective = objectives.get(oid)
            label = f"{nid}@{rev} -> {oid}"
            check_review(link, label)
            if oid in seen:
                fail(f"{label}: duplicate teaching link")
            seen.add(oid)
            if objective is None:
                fail(f"{label}: unknown teaching objective")
                continue
            if oid.split("-")[1] != module:
                fail(f"{label}: cross-module teaching unsupported")
            if link["objective_revision"] != objective["revision"]:
                fail(f"{label}: stale teaching objective revision")
            if not set(link["scope"]) <= set(note["technology_scope"]) & set(objective["scope"]):
                fail(f"{label}: teaching scope mismatch")
            inv = inventories.get(module)
            eligible = (current and approved(note) and approved(objective)
                        and inv is not None and approved(inv))
            if link["status"] == "approved" and not eligible:
                fail(f"{label}: approved teaching link has ineligible revision or note/objective/inventory")
            if len(errors) != start or (nid, rev) in invalid:
                continue
            if not current or objective["status"] == "retired" or link["status"] == "retired":
                continue
            scope = set(link["scope"])
            identity = (oid, objective["revision"])
            target = {"note_id": nid, "note_revision": rev, "objective_id": oid,
                      "objective_revision": identity[1], "section_keys": link["section_keys"],
                      "scope": sorted(scope)}
            proposed[oid] |= scope
            proposed_targets[identity].append(target)
            if eligible and approved(link):
                taught[oid] |= scope
                approved_targets[identity].append(target)

    def contextual(card, targets):
        matches, gaps = [], {}
        for mapping in card["mappings"]:
            oid, orev = mapping["objective_id"], mapping["objective_revision"]
            required = set(mapping["scope"])
            linked = set()
            for target in targets[(oid, orev)]:
                overlap = required & set(target["scope"])
                if overlap:
                    linked |= overlap
                    matches.append({**target, "scope": sorted(overlap)})
            if required - linked:
                gaps[oid] = sorted(required - linked)
        return {"card_id": card["id"], "card_revision": card["revision"],
                "links": matches, "missing_scope": gaps}

    draft_cards, eligible_cards = defaultdict(list), defaultdict(list)
    for (cid, rev), card in sorted(cards.items()):
        if rev != latest_cards[cid] or card["status"] == "retired":
            continue
        module = card["module_id"]
        draft_cards[module].append(contextual(card, proposed_targets))
        # An approved card with incomplete mapping review is not eligible for release.
        inv = inventories.get(module)
        if (approved(card) and inv is not None and approved(inv)
                and all(approved(mp) and mp["objective_id"] in objectives
                        and approved(objectives[mp["objective_id"]]) for mp in card["mappings"])):
            eligible_cards[module].append(contextual(card, approved_targets))

    result = {}
    for module, inv in inventories.items():
        active = [o for o in inv["objectives"] if o["status"] != "retired"]
        ready = bool(active) and approved(inv) and all(approved(o) for o in active)
        gaps = {o["id"]: sorted(set(o["scope"]) - taught[o["id"]]) for o in active
                if set(o["scope"]) - taught[o["id"]]}
        pgaps = {o["id"]: sorted(set(o["scope"]) - proposed[o["id"]]) for o in active
                 if set(o["scope"]) - proposed[o["id"]]}
        provisional = draft_cards[module]
        eligible = eligible_cards[module]
        linked = sum(not c["missing_scope"] for c in eligible)
        current = [n for (nid, rev), n in notes.items()
                   if n["module_id"] == module and latest[nid] == rev and n["status"] != "retired"]
        result[module] = {
            "current_notes": len(current), "approved_notes": sum(approved(n) for n in current),
            "provisionally_taught": len(active) - len(pgaps), "provisional_teaching_gaps": pgaps,
            "approved_taught": len(active) - len(gaps),
            "approved_teaching_denominator": len(active) if ready else None,
            "approved_teaching_percent": 100*(len(active)-len(gaps))/len(active) if ready else None,
            "approved_teaching_gaps": gaps,
            "provisional_linked_cards": sum(not c["missing_scope"] for c in provisional),
            "provisional_card_denominator": len(provisional),
            "approved_linked_cards": linked, "eligible_card_denominator": len(eligible),
            "approved_linkage_percent": 100*linked/len(eligible) if eligible else None,
            "provisional_card_links": provisional, "eligible_card_links": eligible,
            "teaching_complete": bool(ready and not gaps),
            "contextual_linkage_complete": bool(eligible and linked == len(eligible)),
        }
    # Invalid datasets may retain diagnostic gaps but do not expose usable links or counts.
    if errors:
        for row in result.values():
            for key in ("current_notes", "approved_notes", "provisionally_taught", "approved_taught",
                        "approved_teaching_denominator", "approved_teaching_percent",
                        "provisional_linked_cards", "provisional_card_denominator",
                        "approved_linked_cards", "eligible_card_denominator", "approved_linkage_percent"):
                row[key] = None
            row.update(teaching_complete=False, contextual_linkage_complete=False,
                       provisional_card_links=[], eligible_card_links=[])
    return result
