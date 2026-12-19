"""Synthetic regression fixtures (never actual content approvals)."""
import copy
from hashlib import sha256
import unittest
import test_coverage as base
from test_coverage import dump
from tools.validate_coverage import audit


class NoteCoverageTests(unittest.TestCase):
    # Reuse baseline fixture construction without inheriting unrelated tests.
    tearDown = base.CoverageTests.tearDown
    write = base.CoverageTests.write
    approve = base.CoverageTests.approve
    def setUp(self):
        base.CoverageTests.setUp(self)
        o = self.inv["objectives"][0]
        self.path = self.root / "notes/01-concurrency/1.01/P01-M01-NOTE-999.json"
        self.note = {
            "schema_version": "1.0", "baseline": "SYLLABUS-001 v1.0",
            "id": "P01-M01-NOTE-999", "revision": 1, "status": "draft", "review": None,
            "pillar_id": "01", "module_id": "1.01", "title": "Synthetic note",
            "reading_minutes": 4, "relevance": {"understand": "Synthetic rationale"},
            "technology_scope": o["scope"],
            "sections": {k: "Synthetic section" for k in (
                "backend_relevance", "where_encountered", "concept_and_motivation",
                "decision_guidance", "backend_scenario", "example_and_verification",
                "production_implications", "role_consideration", "key_takeaways")},
            "objective_links": [{"objective_id": o["id"], "objective_revision": o["revision"],
                                 "section_keys": ["concept_and_motivation"], "scope": o["scope"],
                                 "status": "draft", "review": None}],
            "examples": [{"id": "EX-01", "kind": "worked_reasoning", "description": "Synthetic trace"}],
            "references": self.card["references"]
        }

    def result(self):
        dump(self.path, self.note)
        self.write()
        return audit(self.root)

    def approve_note(self):
        for rec in [self.note, *self.note["objective_links"]]:
            rec.update(status="approved", review=copy.deepcopy(self.review))

    def test_note_draft_separate(self):
        r = self.result()
        m = r["modules"][0]
        self.assertEqual(r["errors"], [])
        self.assertEqual(m["provisionally_taught"], 1)
        self.assertEqual(m["provisional_linked_cards"], 1)
        self.assertEqual(m["approved_taught"], 0)
        self.assertEqual(m["approved_covered"], 0)
        self.assertIsNone(m["approved_linkage_percent"])

    def test_note_verified_coverage_is_not_assessment_credit(self):
        self.approve_note()
        r = self.result()
        self.assertEqual(r["errors"], [])
        self.assertEqual(r["modules"][0]["approved_taught"], 1)
        self.assertEqual(r["modules"][0]["approved_covered"], 0)
        self.assertIsNone(r["approved_teaching_percent"])

    def test_eligible_link_and_exact_revisions(self):
        self.approve()
        self.approve_note()
        m = self.result()["modules"][0]
        self.assertEqual(m["approved_linked_cards"], 1)
        self.assertEqual(m["approved_linkage_percent"], 100)
        link = m["eligible_card_links"][0]["links"][0]
        self.assertEqual(link["note_revision"], self.note["revision"])
        self.assertEqual(link["objective_revision"], self.note["objective_links"][0]["objective_revision"])
        self.assertEqual(link["scope"], sorted(self.card["technology_scope"]))
        self.assertEqual(m["eligible_card_links"][0]["card_revision"], self.card["revision"])

    def test_partial_taught_scope_not_full_card_linkage(self):
        self.approve(); self.approve_note()
        self.note["objective_links"][0]["scope"] = ["Java-21"]
        m = self.result()["modules"][0]
        self.assertEqual(m["approved_taught"], 0)
        self.assertEqual(m["approved_linked_cards"], 0)
        self.assertEqual(m["approved_linkage_percent"], 0)
        self.assertEqual(len(m["eligible_card_links"][0]["missing_scope"]), 1)

    def test_multiple_notes_union_scope(self):
        self.approve(); self.approve_note()
        other = copy.deepcopy(self.note)
        other["id"] = "P01-M01-NOTE-998"
        self.note["objective_links"][0]["scope"] = ["Java-21"]
        other["objective_links"][0]["scope"] = ["Java-25", "Kotlin-JVM"]
        dump(self.path.with_name(other["id"] + ".json"), other)
        m = self.result()["modules"][0]
        self.assertEqual(m["approved_taught"], 1)
        self.assertEqual(m["approved_linked_cards"], 1)
        self.assertEqual(len(m["eligible_card_links"][0]["links"]), 2)

    def test_multi_objective_card_missing_one(self):
        self.approve(); self.approve_note()
        o = self.inv["objectives"][5]
        self.card["objective_ids"].append(o["id"])
        self.card["mappings"].append(dict(self.card["mappings"][0], objective_id=o["id"],
                                          objective_revision=o["revision"]))
        r = self.result()
        self.assertEqual(r["errors"], [])
        self.assertEqual(r["modules"][0]["approved_linked_cards"], 0)
        self.assertIn(o["id"], r["modules"][0]["eligible_card_links"][0]["missing_scope"])

    def test_stale_teaching_revision_suppresses_both_counts(self):
        self.note["objective_links"][0]["objective_revision"] += 1
        r = self.result()
        self.assertTrue(any("stale teaching" in e for e in r["errors"]))
        self.assertIsNone(r["modules"][0]["provisionally_taught"])
        self.assertIsNone(r["modules"][0]["provisionally_mapped"])
        self.assertEqual(r["modules"][0]["eligible_card_links"], [])

    def test_missing_note_section(self):
        del self.note["sections"]["backend_relevance"]
        self.assertFalse(self.result()["valid"])

    def test_duplicate_link(self):
        self.note["objective_links"].append(dict(self.note["objective_links"][0],
                                                section_keys=["decision_guidance"]))
        self.assertTrue(any("duplicate teaching" in e for e in self.result()["errors"]))

    def test_unknown_objective(self):
        self.note["objective_links"][0]["objective_id"] = "LO-1.01-999"
        self.assertTrue(any("unknown teaching" in e for e in self.result()["errors"]))

    def test_scope_mismatch(self):
        self.note["objective_links"][0]["scope"] = ["Java-99"]
        self.assertTrue(any("teaching scope mismatch" in e for e in self.result()["errors"]))

    def test_note_approval_without_review(self):
        self.note["status"] = "approved"
        self.assertTrue(any("approval without" in e for e in self.result()["errors"]))

    def test_superseded_note_approval(self):
        self.approve_note()
        newer = copy.deepcopy(self.note)
        newer.update(revision=2, status="draft", review=None)
        newer["objective_links"][0].update(status="draft", review=None)
        dump(self.path.with_name(newer["id"]+"-r2.json"), newer)
        self.assertTrue(any("ineligible revision" in e for e in self.result()["errors"]))

    def test_retired_note_excluded(self):
        self.note.update(status="retired")
        r = self.result()
        self.assertEqual(r["errors"], [])
        self.assertEqual(r["modules"][0]["provisionally_taught"], 0)

    def test_approved_card_missing_note_is_gap(self):
        self.approve()
        self.note.update(status="retired")
        m = self.result()["modules"][0]
        self.assertEqual(m["approved_covered"], 1)
        self.assertEqual(m["approved_linkage_percent"], 0)
        self.assertFalse(m["contextual_linkage_complete"])

    def test_bad_note_path(self):
        self.path = self.path.with_name("wrong.json")
        self.assertTrue(any("filename" in e for e in self.result()["errors"]))

    def test_duplicate_note_revision(self):
        dump(self.path.with_name(self.note["id"] + "-r1.json"), self.note)
        self.assertTrue(any("duplicate note revision" in e for e in self.result()["errors"]))

    def executable(self):
        p = self.root/"example.java"
        p.write_text("// synthetic only")
        self.note["examples"] = [{"id":"EX-01","kind":"executable","description":"fixture",
                                  "artifact":"example.java","artifact_sha256":sha256(p.read_bytes()).hexdigest(),
                                  "execution_scope":["Java-21"],"runs":[]}]
        return p

    def test_executable_approved_requires_evidence(self):
        self.approve_note(); self.executable()
        self.assertTrue(any("lacks passing evidence" in e for e in self.result()["errors"]))

    def test_evidence_pass_and_digest_invalidation(self):
        self.approve_note(); artifact = self.executable()
        self.note["examples"][0]["runs"] = [{"scope":"Java-21","runtime":"synthetic fixture",
            "command":"synthetic","date":"2026-12-19","result":"pass","observed":"synthetic",
            "limitations":"not actual execution"}]
        self.assertTrue(self.result()["valid"])
        artifact.write_text("changed")
        self.assertTrue(any("stale executable example digest" in e for e in self.result()["errors"]))

    def test_executable_unsafe_path(self):
        self.executable(); self.note["examples"][0]["artifact"] = str(self.root/"example.java")
        self.assertTrue(any("unsafe executable" in e for e in self.result()["errors"]))

    def test_unapproved_objective_link(self):
        o = self.inv["objectives"][0]
        self.inv.update(status="draft", review=None)
        o.update(status="draft", review=None)
        self.approve_note()
        self.assertTrue(any("ineligible revision" in e for e in self.result()["errors"]))

    def test_non_executable_cannot_claim_runtime(self):
        self.note["examples"][0]["runs"] = []
        self.assertFalse(self.result()["valid"])


    def test_module_completion_requires_notes_and_contextual_links(self):
        self.approve()
        # Make synthetic assessment records for all objectives, with the
        # full dimension/scope/role contract and a harmless practical fixture.
        for rec in self.inv["objectives"]:
            rec.update(status="approved", review=copy.deepcopy(self.review))
        artifact = self.root / "synthetic-lab.txt"
        artifact.write_text("Synthetic fixture; not evidence of actual execution.")
        self.write()
        self.card_path.unlink()
        for i, o in enumerate(self.inv["objectives"], 1):
            card = copy.deepcopy(self.card)
            card.update(id=f"P01-M01-VERIFY-{i:03}", type="VERIFY",
                        objective_ids=[o["id"]], technology_scope=o["scope"],
                        competency_dimensions=o["required_dimensions"],
                        target_levels=["Senior","Staff","Principal"],
                        level_expectations={level:"Synthetic" for level in ("Senior","Staff","Principal")})
            if o["practical"]:
                card.update(evidence_mode="practical", practical_artifact="synthetic-lab.txt")
            card["mappings"] = [dict(card["mappings"][0],
                                     objective_id=o["id"], objective_revision=o["revision"],
                                     dimensions=o["required_dimensions"], scope=o["scope"],
                                     levels=card["target_levels"])]
            dump(self.card_path.with_name(f"{i}.json"), card)
        report = audit(self.root)
        self.assertEqual(report["errors"], [])
        self.assertTrue(report["modules"][0]["assessment_complete"])
        self.assertFalse(report["modules"][0]["complete"])
        self.note["technology_scope"] = sorted({scope for o in self.inv["objectives"] for scope in o["scope"]})
        self.note["objective_links"] = [
            dict(self.note["objective_links"][0], objective_id=o["id"], objective_revision=o["revision"], scope=o["scope"])
            for o in self.inv["objectives"]]
        self.approve_note()
        dump(self.path, self.note)
        report = audit(self.root)
        self.assertEqual(report["errors"], [])
        self.assertTrue(report["modules"][0]["complete"])
        self.assertEqual(report["modules"][0]["approved_teaching_percent"], 100)
        self.assertEqual(report["modules"][0]["approved_linkage_percent"], 100)
        self.assertFalse(report["release_complete"])  # other modules still absent/unapproved
