# Engineering Interview Mastery

A Zaratech curriculum and competency-based preparation bank for Senior, Staff and Principal backend/software engineers, with Java 21/25, Kotlin and transferable engineering principles.

## Product planning (approved)

- [VISION-001 — Product vision](docs/product/VISION-001.md): content-first engineering mastery programme and subscription portal vision.
- [PERSONAS-001 — Target audience and learner personas](docs/product/PERSONAS-001.md): Senior, Staff and Principal candidates, needs and journey.
- [PRODUCT-SPEC-001 — Product requirements](docs/specifications/PRODUCT-SPEC-001.md): staged scope, requirements, acceptance and privacy boundaries.
- [CONTENT-STRATEGY-001 — Content development and release strategy](docs/planning/CONTENT-STRATEGY-001.md): objective-led authoring, review gates and release plan.

- [MILESTONE-PLAN-001 — Product and project milestones](docs/planning/MILESTONE-PLAN-001.md): approved M00–M06 structure, parallel platform workstream and acceptance gates; [individual milestone specifications](docs/planning/milestones).

- [PLATFORM-DIRECTION-001 — Approved portal technology direction](docs/planning/PLATFORM-DIRECTION-001.md): proposed implementation baseline approved for planning; detailed D01 design and build authorization still pending.

Product documents and milestone structure were approved on 2026-12-18. On 2026-12-19 the product owner agreed to the revised subscription portal direction (product requirements and milestone plan v1.1). M00 is complete; **M01 — Validated Content Pilot** is conditionally accepted for MVP development, with D04–D06 open. Under milestone plan v1.2, module-sized M02 draft content and M05-D01 platform definition may proceed in parallel; platform build requires its own approval. Full M01 D04–D06 acceptance remains mandatory before M02 acceptance/release, and paid early access additionally requires M05 MVP plus the explicit M05-EA commercial/production gate. No price, provider or launch date is approved; M06 still requires the complete programme.

## Active MVP work

**Current priority (2026-12-19):** [Platform-first development decision](docs/planning/decisions/DEC-2026-12-19-platform-first.md). Owner reviewed and accepted the current two-module snapshot for development testing and requested a pause in further curriculum authoring. Prioritize M05 through MVP validation; D01 isolated development is approved; formal content/release gates remain open.

- [LEARNING-NOTES-SPEC-001 — Contextual study notes](docs/specifications/LEARNING-NOTES-SPEC-001.md): owner-approved direction; draft contract teaches backend relevance, applications, trade-offs and examples before flashcards. Owner approved the spec to proceed; module-local schema/validator implemented for review. [Module 1.01 draft learning notes](notes/01-concurrency/1.01/README.md): nine notes, 27/27 provisionally taught and 12/12 draft assessments have derived contextual links. No approved notes yet.
- [M02.1 — Module 1.02 source/objective draft](docs/planning/objectives/LO-1.02.md): 31 source clauses, 34 draft objectives; 14 rich draft cards map 16/34 objectives provisionally. [Module 1.02 draft learning notes](notes/01-concurrency/1.02/README.md): 11 notes, 16/34 provisionally taught, 14/14 draft cards contextually linked. Collections, liveness/progress, integrated practical and formal reviews pending.
- [M05-D01 — Draft portal implementation specification](docs/specifications/platform/PLAT-IMPL-SPEC-2026-001.md): scope, candidate/operator journeys, provisional module boundaries, delivery slices and decisions. Owner accepted MVP direction; [draft domain/data model v0.2](docs/specifications/platform/PLAT-DATA-MODEL-2026-001.md) includes contextual notes as release-pinned content; development approval is recorded in the consolidated build specification.
- [M05-D01 — Consolidated portal build specification](docs/specifications/platform/PLAT-BUILD-2026-001.md) and [ADR-001](docs/adr/ADR-001-mvp-platform-architecture.md): implementation decisions and task acceptance tests accepted for non-commercial development on 2026-12-19; mobile/desktop experience required. Owner confirmed South Africa merchant direction and Paystack sandbox recommendation; no code build or provider account/test integration yet.

## Start here

- [Complete syllabus, v1.0 (PDF)](curriculum/Advanced_Backend_Engineering_Complete_Syllabus.pdf) — 43 pages, eight pillars, 68 modules and 432 suggested learning hours.
- [Editable module catalogue](curriculum/syllabus-modules.md) — outcomes, topic groups and practical evidence from the PDF.
- [FLASHCARD-SPEC-001](docs/specifications/FLASHCARD-SPEC-001.md) — approved v1.0 card content contract and quality gates.
- [Competency and assessment framework](docs/framework/COMPETENCY-001.md) — approved v1.0 Senior / Staff / Principal anchors.
- [Coverage plan](docs/planning/COVERAGE-001.md), [Module 1.01 objective ledger](docs/planning/objectives/LO-1.01.md), [pilot review pack](docs/planning/PILOT-1.01-review.md), and [roadmap](docs/planning/roadmap.md).
- [Module 1.01 rich deck](cards/01-concurrency/1.01) — authored technical cards, practical exercise and STAR companion; review pending.
- [Initial prototype](cards/prototype/prototype.json) — the 20 cards previously discussed; illustrative, not a finished or assessed bank.

## Scope

We aim for **100% traceability to the defined syllabus**, at atomic learning-objective level. The 68 syllabus modules are the baseline. Coding/algorithms and behavioral leadership are additional interview preparation tracks. Both teaching and assessment coverage must independently reach 100% of the approved scope, with relevant contextual links for all released assessed cards. The structural validator now reports independent teaching and assessment coverage and candidate contextual links; actual review, execution evidence and release-manifest membership remain required. Coverage must be demonstrated by a validated mapping; it is not implied by a card count or claimed to encompass every interview at every company.

The approach draws inspiration from STAR (Situation, Task, Action, Result) for authentic past experiences; other card types use appropriate technical reasoning formats. This project is independent of Amazon and does not claim to reproduce proprietary questions or hiring rubrics.

## Status

The syllabus and prototype are preserved. FLASHCARD-SPEC-001 v1.0 and COMPETENCY-001 v1.0 are **approved**. COVERAGE-001 v1.0 and Module 1.01 inventory revision 2 were approved after the human product owner confirmed technical and editorial review on 2026-12-18 (M01-D01 complete). The inventory has 25 source clauses, 27 approved objectives and 12 rich draft assessments, plus a STAR companion and controlled-interleaving and concurrent-stress reference practical. M01-D02 technical pre-review addressed all four provisional gaps; 27/27 objectives are structurally provisionally mapped. The product owner accepted M01-D02 technical findings on 2026-12-18 for the reviewed snapshot; M01-D03 editorial pre-review refined all 12 card revisions and added role-specific interview/STAR guidance; the product owner accepted those editorial findings on 2026-12-18. M01-D04 author rehearsal and candidate/reviewer calibration kit are ready; the independent trial and calibration decisions remain **open**. D05 technical-delta and mapping review preparation is complete; no card or mapping approval until D04 is accepted. **Approved pilot coverage: 0/27 (0%); approved syllabus coverage is not yet computable**. See [M01-D01 source/coverage review](docs/planning/reviews/M01-D01-source-and-coverage-review.md), [M01-D02 technical review](docs/planning/reviews/M01-D02-rich-assessment-technical-review.md), and [M01-D03 editorial pre-review](docs/planning/reviews/M01-D03-editorial-and-competency-review.md). See [M01-D04 practical and learning calibration](docs/planning/reviews/M01-D04-practical-and-learning-calibration.md). Under the [conditional acceptance decision](docs/planning/milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19), begin Module 1.02 draft work while closing D04–D06; no bulk generation or release without the full approval gates.

## Local learning portal (development preview)

The first working Kotlin/React preview is available in [apps/](apps/README.md), using the owner-reviewed draft snapshot of 20 notes and 26 flashcards. Actual desktop/mobile browser tests passed. This is not the released or subscription-enabled MVP; see [build evidence and outstanding gates](docs/planning/reviews/M05-P01.1-local-preview-build.md).

## Repository layout

- `apps/`: local Kotlin API and responsive React learning portal (see run instructions).
- `curriculum/`: frozen PDF, editable module catalogue, baseline manifest.
- `docs/`: approved product planning, specifications, competency framework, coverage, milestone plan and roadmap.
- `notes/`: planned versioned contextual study notes, with independent teaching links to objectives and derived links to practice.
- `cards/`: 8 syllabus pillars + 2 additional interview tracks; prototype and first authored pilot.
- `scenarios/`: integrated case exercises and interview loops.
- `exports/`: planned PDF / Anki / JSON exports.
- `coverage/` and `schemas/`: canonical inventories and rich-card contracts.
- `tools/` and `tests/`: structural validation and regression tests.

Run `python3 tools/validate_bootstrap.py` to check baseline integrity. Install `requirements-dev.txt`, then run `python3 tools/validate_coverage.py` for current gaps, `--json` for machine-readable results, and `python3 -m unittest discover -s tests -v` for validator tests. See the pilot review pack for the strict release gate and lab.

## Content rules

Create original interview prompts, use official public sources for technical mechanisms, disclose version-specific differences, preserve stable identifiers and do not fabricate a candidate's experience. Do not commit personal candidate answers, review histories, employer-confidential data, credentials, or private interview questions.

No open-source license is granted by this initial bootstrap; licensing and publication are explicit later decisions.
