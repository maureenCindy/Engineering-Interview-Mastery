"""Structural QA for the prompt-only D04 packaging helper."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

from tools.prepare_pilot_trial import CARDS, EXPECTED, ROOT, build_members, write_pack


class PilotTrialTests(unittest.TestCase):
    def test_allowlist_and_manifest(self):
        members = build_members()
        self.assertEqual(set(members), {
            "CANDIDATE.md", "CounterStarter.java", "PROMPTS.md",
            "STAR-PROMPTS.md", "MANIFEST.json",
        })
        meta = json.loads(members["MANIFEST.json"])
        self.assertEqual({c["id"] for c in meta["cards"]}, EXPECTED)
        self.assertEqual(len(meta["cards"]), 12)
        self.assertEqual(meta["status"], "draft-not-a-release")
        for name, sha in meta["files"].items():
            self.assertEqual(hashlib.sha256(members[name]).hexdigest(), sha)
        for c in meta["cards"]:
            raw = (CARDS / f"{c['id']}.json").read_bytes()
            card = json.loads(raw)
            self.assertEqual(c["revision"], card["revision"])
            self.assertEqual(c["source_sha256"], hashlib.sha256(raw).hexdigest())

    def test_exact_prompt_only_content(self):
        members = build_members()
        prompts = members["PROMPTS.md"].decode()
        for path in CARDS.glob("*.json"):
            card = json.loads(path.read_text())
            self.assertIn(f"## {card['id']} — revision {card['revision']}", prompts)
            self.assertEqual(prompts.count(card["prompt"]), 1)
            self.assertNotIn(card["recall_answer"], prompts)
            for indicator in card["expected_indicators"]:
                self.assertNotIn(indicator["criterion"], prompts)
        self.assertNotIn("## Review guidance", members["STAR-PROMPTS.md"].decode())
        self.assertNotIn("CyclicBarrier", members["CounterStarter.java"].decode())

    def test_reproducible_zip_and_no_overwrite(self):
        with TemporaryDirectory() as folder:
            a = write_pack(Path(folder) / "a.zip")
            b = write_pack(Path(folder) / "b.zip")
            self.assertEqual(a.read_bytes(), b.read_bytes())
            with ZipFile(a) as archive:
                self.assertIsNone(archive.testzip())
                self.assertEqual({p: archive.read(p) for p in archive.namelist()}, build_members())
            with self.assertRaises(FileExistsError):
                write_pack(a)

    def test_reject_inside_repository_and_nonzip(self):
        with self.assertRaises(ValueError):
            write_pack(ROOT / "trial.zip")
        with TemporaryDirectory() as folder:
            with self.assertRaises(ValueError):
                write_pack(Path(folder) / "trial.txt")


if __name__ == "__main__":
    unittest.main()
