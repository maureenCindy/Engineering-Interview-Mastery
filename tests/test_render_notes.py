"""The generated reviewer preview is deterministic and not canonical."""
import unittest
from tools.render_notes import render, ROOT


class NotePreviewTests(unittest.TestCase):
    def test_module_101_preview_matches_canonical_records(self):
        rendered = render("1.01")
        preview = ROOT / "notes/01-concurrency/1.01/README.md"
        self.assertEqual(rendered, preview.read_text(encoding="utf-8"))
        self.assertIn("not a published learning pack", rendered)
        self.assertIn("P01-M01-NOTE-009", rendered)

    def test_module_102_preview_matches_canonical_records(self):
        rendered = render("1.02")
        preview = ROOT / "notes/01-concurrency/1.02/README.md"
        self.assertEqual(rendered, preview.read_text(encoding="utf-8"))
        self.assertIn("not a published learning pack", rendered)
        self.assertIn("P01-M02-NOTE-011", rendered)

    def test_missing_module_rejected(self):
        with self.assertRaises(ValueError):
            render("8.08")
