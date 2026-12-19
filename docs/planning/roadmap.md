# Delivery roadmap

**Status:** Adopted milestone structure; work in reviewed increments. Individual [milestone specifications](milestones/) govern status and acceptance. The [approved milestone plan](MILESTONE-PLAN-001.md) governs dependencies, scope and release gates. This working checklist records known current state, not a second approval mechanism.

## M00 — Product Definition (complete)

- [x] Record and approve VISION-001, PERSONAS-001, PRODUCT-SPEC-001 and CONTENT-STRATEGY-001 v1.0.
- [x] Record product-owner approval dated 2026-12-18; approve the milestone structure.
- [x] 2026-12-19: owner agreed to parallel content and subscription web portal after M01; revised product requirements and milestone plan v1.1. Existing M01 gates unchanged.

## M01 — Validated Content Pilot (conditional development acceptance; full acceptance open)

- [x] Record frozen syllabus PDF, 68-module catalogue and illustrative 20-question prototype.
- [x] Approve FLASHCARD-SPEC-001 v1.0 and COMPETENCY-001 v1.0.
- [x] Implement COVERAGE-001 v0.3 pilot contract; check Module 1.01 ledger against frozen baseline.
- [x] Define rich-card / inventory schemas; structural validator and regression tests.
- [x] Author Module 1.01 12 draft assessments and provisional mappings for all 26 draft objectives; execute controlled lost-update reference practical on JDK 21.
- [x] M01-D01 AI-assisted pre-review: verify 25 source clauses, revise coverage rules to v0.4 and draft inventory to 27 objectives; preserve four explicit provisional gaps and harden validator. See [review evidence](reviews/M01-D01-source-and-coverage-review.md).
- [x] M01-D01: Product owner accepted COVERAGE-001 v0.4 and 27-objective inventory revision 2 on 2026-12-18.
- [x] M01-D01 complete (2026-12-18): confirmed human product-owner technical and editorial passes; approved COVERAGE-001 v1.0 and canonical 27-objective inventory revision 2. Approved pilot coverage 0/27 (cards/mappings draft).
- [x] M01-D02 AI-assisted technical pre-review: inspect 12 assessments, resolve four provisional gaps (27/27 provisional), execute controlled and separate stress tests; [review findings](reviews/M01-D02-rich-assessment-technical-review.md).
- [x] M01-D02 complete: product owner accepted technical findings for reviewed snapshot 3e195ad on 2026-12-18; later revisions require targeted re-review. M01-D03 authorized.
- [x] M01-D03 AI-assisted editorial pre-review: all 12 current draft revisions, distinct role-specific probes, guide and authentic STAR companion; [review findings](reviews/M01-D03-editorial-and-competency-review.md).
- [x] M01-D03 complete: product owner accepted editorial findings for snapshot f6fd703 on 2026-12-18; targeted technical delta review required at D05. M01-D04 authorized.
- [x] M01-D04 author rehearsal and calibration kit: candidate-only prompt pack, reviewer runbook, repeatable reference and negative-control checks; [evidence](reviews/M01-D04-practical-and-learning-calibration.md).
- [ ] M01-D04 OPEN — actual independent trial and calibration decisions (consented/anonymized findings, timings, anchor decisions and runtime limitations).
- [x] M01-D05 preparation (parallel with open D04): current-revision technical delta and all 27 semantic mapping pre-review, two draft corrections and [review packet](reviews/M01-D05-current-revision-and-mapping-pre-review.md).
- [ ] M01-D05 approval gate: after actual D04 calibration, resolve findings, record actual current-revision approvals and validate 100% approved pilot coverage.
- [x] 2026-12-19: [Conditional M01 development acceptance](milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19); M02 module-sized draft authoring and M05-D01 definition authorized, D04–D06 still open.
- [ ] M01-D06: Complete pilot review pack and obtain explicit full owner acceptance before M02 acceptance/release.

## M02 — Minimum Viable Learning Product (authoring paused; incomplete)

- [x] 2026-12-19: [Owner reviewed current content and prioritized platform development](decisions/DEC-2026-12-19-platform-first.md). Preserve the two-module snapshot for development testing; pause new content batches until the portal is validated. Calibration and release gates remain open.

- [x] Module 1.02 [draft source/objective inventory](objectives/LO-1.02.md): 31 source clauses, 34 draft objectives; initially zero mappings, review pending.
- [x] Owner approved draft direction; first lock/condition card batch: six rich draft cards and 7/34 provisional mappings (formal reviews still open).
- [x] Owner accepted contextual learning notes (why/where/when/when not, scenarios, trade-offs, practical examples and production diagnosis); drafted [LEARNING-NOTES-SPEC-001](../specifications/LEARNING-NOTES-SPEC-001.md) and added teaching/linkage gates.
- [x] Owner approved the notes specification to proceed; separate note schema, teaching coverage and derived contextual-link validator implemented with synthetic regression tests.
- [x] M02-D02: Module 1.01 nine [draft notes](../../notes/01-concurrency/1.01/README.md), 27/27 provisionally taught and 12/12 current draft cards fully contextually linked (exact objective revision/scope). Author JDK 21 reference rerun recorded: 200/200 controlled defect/fix cases, 29/30 buggy versus 0/30 fixed stress failures; JDK 25 execution still pending.
- [ ] Technical/editorial review and learner calibration of note contract and 1.01 content; resolve JDK 25 execution gap; M01 D04–D06 remain open.
- [x] M02-D02: [Module 1.02 draft notes preview](../../notes/01-concurrency/1.02/README.md): 11 notes covering locks/conditions and CAS/atomic primitives; all six earlier cards retrofitted via derived contextual links.
- [x] M02-D01: Eight additional Module 1.02 draft atomic-operation/ABA cards; 16/34 objectives provisionally assessed and taught, 14/14 drafts contextually linked. No new practical execution.
- [ ] Review the Module 1.02 inventory and cards, then author/verify remaining focused notes-first batches and integrated practical; proceed one module-sized batch at a time and incorporate pilot feedback.
- [ ] Decompose, author, verify and approve remaining seven concurrency modules (1.02–1.08); full M01 D04–D06 required before M02 acceptance.
- [ ] Assemble all eight approved modules with 100% teaching and assessment coverage, contextual links, practical, STAR, representative design/mock practice and role-based study guide.
- [ ] Approve license/scope, validate selected learning format and manifest, trial with learners, resolve blocking findings and accept pack release. Re-estimate effort.

## M03 — Complete Technical Curriculum

- [ ] M03.1: Modules 2.01–2.12, distributed systems, data and networking.
- [ ] M03.2: Modules 3.01–3.08, JVM, SQL and performance.
- [ ] M03.3: Modules 4.01–4.08, security.
- [ ] M03.4: Modules 5.01–5.08, framework and persistence.
- [ ] M03.5: Modules 6.01–6.08, correctness and verification.
- [ ] M03.6: Modules 7.01–7.08, software architecture and evolution.
- [ ] M03.7: Modules 8.01–8.08, production engineering and reliability.
- [ ] Approve each module/pillar; verify 100% approved baseline teaching and assessment coverage and contextual card linkage, 68 complete modules and full baseline gates; accept baseline release.

## M04 — Complete Interview Preparation Programme

- [ ] Approve supplemental scope, separate inventories and cross-module mapping contract before claiming credit.
- [ ] Develop coding/algorithms, LLD, authentic behavioral/leadership and integrated design, diagnosis, architecture and AI-generated-code review scenario packs.
- [ ] Calibrate Senior, Staff and Principal mock interview loops and evidence-linked gaps.
- [ ] Verify independent supplemental coverage and export QA for print/PDF, Anki and interoperable JSON; accept complete content release (requires M03).

## M05 — Subscription Learning Platform MVP (current priority; development authorized)

- [x] Record two-module platform-test scope and [prioritized delivery sequence](decisions/DEC-2026-12-19-platform-first.md); no commercial release or production draft publish.

- [x] Record owner-approved [portal technology direction](PLATFORM-DIRECTION-001.md) (planning only; no D01/build acceptance).
- [x] M05-D01: prepare [draft MVP platform implementation specification](../specifications/platform/PLAT-IMPL-SPEC-2026-001.md) (definition kickoff; not a build approval).
- [x] Owner approved MVP planning direction; prepared [draft domain and logical data model](../specifications/platform/PLAT-DATA-MODEL-2026-001.md) for review.
- [x] Include notes reader/search, contextual note/practice navigation, release-pinned teaching links and assisted-study semantics in MVP design.
- [x] M05-D01: prepared [consolidated build specification](../specifications/platform/PLAT-BUILD-2026-001.md) and [ADR-001](../adr/ADR-001-mvp-platform-architecture.md); owner confirmed South Africa merchant jurisdiction and Paystack test-mode direction. Actual stack build/toolchain, provider sandbox account and content release remain unverified.
- [x] Owner approved the M05-D01 build package for isolated non-commercial development on 2026-12-19; mobile and desktop friendliness explicitly required. No full MVP or commercial acceptance.
- [ ] P01.1: actual frontend/backend compile, tests and locked toolchain proof; record environment limitations.
- [ ] Build and validate canonical content publishing/ingestion and candidate learning journeys, private data safeguards and MVP operational checks.
- [ ] M05-D07: accounts, subscription checkout/lifecycle, entitlement enforcement and billing/self-service/security checks in sandbox.
- [ ] M05-D06: accept MVP with exact content scope and known limitations (may use approved partial content; no paid access).
- [ ] M05-EA: Full M01 D04–D06 + M02 first pillar + M05 MVP accepted, scoped production/commercial/license/terms/payment readiness and explicit early-access go/no-go. Only then enable paid subscriptions. M03/M04 may proceed independently; no full-syllabus claim.

## M06 — Production and Commercial Launch

- [ ] Complete M03/M04/M05 acceptance gates and full product end-to-end QA; review early-access evidence or recorded deferral.
- [ ] Approve licensing, commercial decision, production deployment/security/privacy/accessibility, operations and maintenance/support.
- [ ] Record launch go/no-go and release decision.

Dates are not committed. Estimate workload after M01/M02 actual author/review effort and learner feedback.
