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
