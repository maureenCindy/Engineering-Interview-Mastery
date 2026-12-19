import copy
import json
from pathlib import Path
import shutil
import tempfile
import unittest

from tools.validate_coverage import audit, ROOT

def dump(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data))

class CoverageTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.root=Path(self.temp.name)
        for name in ("schemas","curriculum","coverage"):
            shutil.copytree(ROOT/name,self.root/name)
        self.inv_path=self.root/"coverage/inventories/1.01.json"
        self.inv=json.loads(self.inv_path.read_text())
        self.card_path=self.root/"cards/01-concurrency/test.json"
        self.review={k:{"decision":"pass","reviewer":"synthetic-fixture","date":"2026-12-18","rationale":"Synthetic validator test only"} for k in ("technical","editorial")}
        o=self.inv["objectives"][0]
        self.card={
          "schema_version":"1.0","id":"P01-M01-CONCEPT-999","revision":1,"status":"draft","review":None,"pillar_id":"01","module_id":"1.01","objective_ids":[o["id"]],
          "type":"CONCEPT","target_levels":["Senior"],"level_expectations":{"Senior":"Synthetic expectation"},"evidence_mode":"recall","prompt":"Synthetic test fixture","recall_answer":"Synthetic","answer_framework":["Synthetic"],
          "expected_indicators":[{"id":"I01","criterion":"Synthetic"}],"follow_ups":[{"prompt":"Synthetic?","indicator_ids":["I01"]}],"red_flags":["Synthetic"],"competency_dimensions":["understand"],"leadership_competencies":[],
          "references":[{"title":"Synthetic","locator":"§1","version":"test","checked_date":"2026-12-18","url":"https://example.invalid"}],"technology_scope":o["scope"],"verification":"Synthetic only",
          "mappings":[{"objective_id":o["id"],"objective_revision":o["revision"],"dimensions":["understand"],"levels":["Senior"],"scope":o["scope"],"indicator_ids":["I01"],"status":"draft","review":None}]}
    def tearDown(self):
        self.temp.cleanup()
    def write(self):
        dump(self.inv_path,self.inv);dump(self.card_path,self.card)
    def result(self):
        self.write();return audit(self.root)
    def approve(self):
        for rec in [self.inv,*self.inv["objectives"],self.card,*self.card["mappings"]]:
            rec.update(status="approved",review=copy.deepcopy(self.review))
    def test_draft_mapping_not_coverage(self):
        r=self.result();self.assertEqual(r["errors"],[]);self.assertEqual(r["modules"][0]["provisionally_mapped"],1);self.assertEqual(r["modules"][0]["approved_covered"],0);self.assertIsNone(r["approved_percent"])
    def test_approved_single_objective_only(self):
        self.approve();r=self.result()
        self.assertEqual(r["errors"],[]);self.assertEqual(r["modules"][0]["approved_covered"],1);self.assertFalse(r["release_complete"]);self.assertIsNone(r["approved_percent"])
    def test_scope_pair_gap(self):
        self.approve();self.card["mappings"][0]["scope"]=["Java-21"]
        r=self.result();self.assertEqual(r["errors"],[]);self.assertEqual(r["modules"][0]["approved_covered"],0)
    def test_stale_revision(self):
        self.card["mappings"][0]["objective_revision"]+=1
        self.assertTrue(any("stale" in x for x in self.result()["errors"]))
    def test_unknown_indicator(self):
        self.card["mappings"][0]["indicator_ids"]=["I99"]
        self.assertTrue(any("indicator" in x for x in self.result()["errors"]))
    def test_missing_review(self):
        self.card["status"]="approved"
        self.assertTrue(any("approval without" in x for x in self.result()["errors"]))
    def test_invalid_scope(self):
        self.card["mappings"][0]["scope"]=["Other"]
        self.assertTrue(any("scope mismatch" in x for x in self.result()["errors"]))
    def test_source_omission(self):
        self.inv["source_clauses"][1]["text"]="Visibility"
        self.assertTrue(any("source ledger differs" in x for x in self.result()["errors"]))
    def test_duplicate_objective(self):
        self.inv["objectives"].append(dict(self.inv["objectives"][0],statement="duplicate"))
        self.assertTrue(any("duplicate" in x for x in self.result()["errors"]))
    def test_index_mismatch(self):
        self.card["objective_ids"]=["LO-1.01-999"]
        self.assertTrue(any("index mismatch" in x for x in self.result()["errors"]))
    def test_practical_not_recall(self):
        o=self.inv["objectives"][4];self.card["objective_ids"]=[o["id"]];self.card["competency_dimensions"]=["diagnose"]
        self.card["mappings"][0].update(objective_id=o["id"],objective_revision=o["revision"],dimensions=["diagnose"])
        self.assertTrue(any("non-practical" in x for x in self.result()["errors"]))
    def test_approved_stale_artifact(self):
        self.approve();self.write()
        newer=copy.deepcopy(self.card);newer.update(revision=2,status="draft",review=None)
        newer["mappings"][0].update(status="draft",review=None)
        dump(self.card_path.with_name("new.json"),newer)
        self.assertTrue(any("ineligible revision" in x for x in audit(self.root)["errors"]))
    def test_invalid_approved_mapping_suppresses_coverage(self):
        self.approve()
        self.card["mappings"][0]["indicator_ids"]=["I99"]
        r=self.result()
        self.assertFalse(r["valid"])
        self.assertTrue(any("indicator" in x for x in r["errors"]))
        self.assertIsNone(r["modules"][0]["approved_covered"])
        self.assertIsNone(r["modules"][0]["approved_denominator"])
        self.assertIsNone(r["modules"][0]["provisionally_mapped"])
        self.assertIsNone(r["approved_covered"])
        self.assertFalse(r["release_complete"])
    def test_approved_card_unknown_module_is_reported_not_crash(self):
        self.approve()
        # Make the missing-inventory condition explicit in the disposable test fixture.
        # Later curriculum batches legitimately add 1.02 to the canonical bank.
        (self.root / "coverage/inventories/1.02.json").unlink(missing_ok=True)
        self.card.update(module_id="1.02",id="P01-M02-CONCEPT-999")
        r=self.result()
        self.assertFalse(r["valid"])
        self.assertTrue(any("absent inventory" in x for x in r["errors"]))
        self.assertFalse(r["release_complete"])
    def test_practical_artifact_must_be_relative(self):
        o=next(o for o in self.inv["objectives"] if o["id"]=="LO-1.01-005")
        self.card["objective_ids"]=[o["id"]]
        self.card["competency_dimensions"]=["diagnose"]
        self.card["evidence_mode"]="practical"
        self.card["type"]="DIAGNOSE"
        self.card["id"]="P01-M01-DIAGNOSE-999"
        self.card["mappings"][0].update(objective_id=o["id"],objective_revision=o["revision"],dimensions=["diagnose"],scope=o["scope"])
        self.card["technology_scope"]=o["scope"]
        self.card["practical_artifact"]=str(self.inv_path)
        r=self.result()
        self.assertTrue(any("unsafe practical artifact" in x for x in r["errors"]))
        self.assertIsNone(r["modules"][0]["provisionally_mapped"])
    def test_invalid_inventory_suppresses_counts(self):
        self.inv["source_clauses"][1]["text"]="Visibility"
        r=self.result()
        self.assertFalse(r["valid"])
        self.assertIsNone(r["modules"][0]["reviewed_source_clauses"])
        self.assertIsNone(r["modules"][0]["provisionally_mapped"])
    def test_duplicate_json_key(self):
        self.write();self.card_path.write_text('{"id":1,"id":2}')
        self.assertTrue(any("duplicate JSON key" in x for x in audit(self.root)["errors"]))

if __name__=="__main__":
    unittest.main()
