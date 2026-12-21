import json
import unittest
from tools import export_development_preview
from tools.validate_coverage import audit
# CLI's existing direct imports are also made available to module tests.
import sys
sys.path.insert(0, str(export_development_preview.ROOT / "tools"))
from export_content_release import build, approved_projection, DIGEST, FIXTURE_DIGEST


class ContentReleaseTest(unittest.TestCase):
    def test_exact_fixture_reproducible_and_explicitly_draft(self):
        first, digest = build("DEV_FIXTURE", "dev-test", [], None)
        second, same = build("DEV_FIXTURE", "dev-test", [], None)
        self.assertEqual((first, digest), (second, same))
        envelope = json.loads(first)
        manifest = json.loads(envelope["manifest"])
        self.assertEqual(digest, DIGEST(envelope["manifest"].encode()))
        self.assertEqual(FIXTURE_DIGEST, DIGEST(envelope["projection"].encode()))
        self.assertEqual("DEV_FIXTURE", manifest["profile"])
        self.assertIsNone(manifest["approvalRef"])
        self.assertEqual(["1.01", "1.02"], manifest["scope"])

    def test_draft_cannot_be_promoted_by_label(self):
        with self.assertRaisesRegex(ValueError, "fixed"):
            build("DEV_FIXTURE", "dev-test", ["1.01"], "fake approval")
        with self.assertRaisesRegex(ValueError, "complete approved"):
            approved_projection(audit(), {"1.01"}, "a"*40, "b"*40)

    def test_practice_companions_are_exact_opt_in_and_do_not_change_card_snapshot(self):
        raw, sha = build("DEV_FIXTURE", "dev-practice-test", [], None, True)
        other, other_sha = build("DEV_FIXTURE", "dev-practice-test", [], None, True)
        self.assertEqual((raw, sha), (other, other_sha))
        env = json.loads(raw)
        manifest = json.loads(env["manifest"])
        self.assertEqual(FIXTURE_DIGEST, DIGEST(env["projection"].encode()))
        self.assertEqual("016d157131133ffda35faf28d42d527de53e8eec75e76ddceb3ebd636734be8f", manifest["practiceSha256"])
        self.assertEqual(manifest["practiceSha256"], DIGEST(env["practice"].encode()))
        records = json.loads(env["practice"])["companions"]
        self.assertEqual(6, len(records))
        for entry in records:
            source = (export_development_preview.ROOT / entry["path"]).read_bytes()
            self.assertEqual(source, entry["raw"].encode())
            self.assertEqual(DIGEST(source), entry["sha256"])
        with self.assertRaisesRegex(ValueError, "pinned draft"):
            build("APPROVED_RELEASE", "not-approved", ["1.01"], "docs/fake.md", True)
