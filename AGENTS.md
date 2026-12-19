# Repository contributor guidance

Read README.md, docs/specifications/FLASHCARD-SPEC-001.md, docs/framework/COMPETENCY-001.md and docs/planning/COVERAGE-001.md before editing the card bank. Read docs/specifications/LEARNING-NOTES-SPEC-001.md before authoring notes or related cards. Use notes-first contextual authoring and separate teaching/assessment coverage; preserve M01 review decisions and retrofit 1.01/1.02 under M02.

Before starting milestone work, read docs/planning/MILESTONE-PLAN-001.md and the relevant individual milestone specification; observe dependencies and approval gates. Link work to milestone/deliverable IDs, record actual acceptance evidence, and follow the explicit [M01 conditional development acceptance](docs/planning/milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19): M02 module-sized draft work and M05-D01 definition may begin, but D04–D06 remain required for full pilot/content release acceptance. No promotion of cards/mappings without actual governed decisions; apply feedback to dependent work. M05 build still requires its own D01 go/no-go.

The syllabus PDF is a frozen source. Keep its bytes unchanged unless an explicit new baseline is approved; add a new version instead of silently replacing it. Treat prototype content and proposed specs as drafts. Make new cards original; verify technical claims and distinguish versions; never invent candidate accomplishments or confidential interview material. Mark gaps frankly and do not claim 100% coverage before objective inventory and approved mappings satisfy the coverage definition.

Use stable IDs, focused commits and reproducible validation. Never commit personal story responses, authentication material, review histories, or sensitive employer data. Run `python3 tools/validate_bootstrap.py` before submitting changes.

## Commit discipline

Work in small, cohesive, independently reviewable commits. Separate specification changes, schema/validator changes, objective inventories, and card batches by module or logical topic; include the relevant validation or tests alongside the change they verify. Use descriptive commit messages, keep the branch in a valid state after each commit, and do not bundle unrelated work. Do not rewrite already-published history merely to split past commits.

For changes to canonical inventories, schemas or rich cards, also run `python3 tools/validate_coverage.py` and `python3 -m unittest discover -s tests -v` (install `requirements-dev.txt` first). Use `--require-complete` only for the full baseline release gate; it intentionally fails while gaps remain.
