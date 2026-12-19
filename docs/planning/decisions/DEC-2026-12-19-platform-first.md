# DEC-2026-12-19 — Prioritize the web platform over further curriculum authoring

| Field | Value |
|---|---|
| Decision date | 2026-12-19 |
| Decision maker | Zaratech product owner |
| Status | Workstream priority and pilot-content review accepted; M05-D01 build gate remains open |
| Related | [M01](../milestones/M01-validated-content-pilot.md), [M02](../milestones/M02-minimum-viable-learning-product.md), [M05](../milestones/M05-interactive-learning-platform.md), [platform implementation spec](../../specifications/platform/PLAT-IMPL-SPEC-2026-001.md) |
| Reviewed content checkpoint | GitHub main commit `bce19a4fc8578870c35ce8bb4121734b4eb2f278`; tree `cc66782fb659419f8e9b38338209bebacdfc2bf4` |

## 1. Decision

The product owner confirmed that they had reviewed and approved the existing work and requested that further curriculum development stop for now so the web platform can be completed and tested with the existing modules. Prioritize M05 definition and implementation (once its build gate is satisfied); pause routine M02 authoring, not the project or the coverage objective. Resume curriculum development after the portal learning flow has been validated, applying findings to the notes/card template as appropriate. Defect fixes, necessary review/calibration and preservation of the existing content remain allowed. Do not treat this sequencing decision as acceptance of evidence that has not been produced.

Owner review of the current snapshot is recorded for the development-testing purpose. It does not assert that independent trial, runtime, exact technical/editorial mapping decisions or release requirements have been satisfied. Do not change any canonical review status based only on this general approval. M01-D04–D06 remain open, M02 is paused and incomplete, and M05-EA/M06 launch prerequisites are unchanged.

## 2. Frozen platform-test content scope

Use the actual existing original canonical records, not duplicated or invented notes/cards. Pin the checkout above; a test build must identify the commit, baseline, exact artifact/objective revisions and digests. Do not edit the frozen syllabus. This is a development test snapshot, never a published learner release.

| Module | Notes | Cards | Provisional teaching | Provisional assessment | Draft cards linked |
|---|---:|---:|---:|---:|---:|
| 1.01 — Java Memory Model and safe publication | 9 | 12 | 27/27 | 27/27 | 12/12 |
| 1.02 — Locks, atomic primitives and concurrent collections | 11 | 14 | 16/34 | 16/34 | 14/14 |
| Total | 20 | 26 | 43/61 | 43/61 | 26/26 |

The totals combine a reviewed inventory (1.01) and a draft inventory (1.02); they are not an approved syllabus denominator or a completion metric. No complete modules or approved teaching/assessment coverage is asserted; 1.02 objectives 017–034 and its practical remain unimplemented. Include the existing 1.01 reference lab, candidate/interviewer guides and STAR companion as scoped test material; any guided mock assembled from existing cards is rehearsal, not a validated interview loop. Exclude the initial prototype as a competing bank. No private candidate responses, identities, billing details or real scores in Git.

Development fixture ingress must be isolated from release publishing: a non-production profile and disposable/separate database, explicit test content watermark, no production credentials, no live charges, and fail closed when test mode is attempted in production. Validate schemas, exact source revisions, content digests and relationship integrity even for fixtures; do not alter approval fields or weaken the production importer. Production publish/rollback continues to require eligible approved releases, and tests must show draft and revoked imports are rejected. Proposed implementation detail is subject to D01 approval.

## 3. Prioritized delivery sequence

Retain the approved target architecture: React/TypeScript/Vite/MUI, Kotlin/Spring Boot modular monolith, PostgreSQL/Flyway, REST/OpenAPI, OIDC, external hosted checkout, Docker/GitHub Actions. Java 25 is the target; Java 21 fallback would require an explicit decision. No agent audience, separate answer bank, microservices or AI coach.

| Increment | Deliverable | Observable completion |
|---|---|---|
| P00 | M05-D01 detailed decisions and build go/no-go | Review logical/data model, confirm API/UX, identity/billing strategy and test-only profile, dependency/runtime compatibility, operating/security/privacy/accessibility approach and task acceptance; obtain explicit build approval. |
| P01 | M05-D02 foundation and pilot fixture | Reproducible builds, migrations, account ownership/authorization foundation, strict versioned content ingestion and isolated two-module fixture; catalogue shows actual scope rather than full curriculum. |
| P02 | M05-D03 learning journey | Responsive onboarding/role and study plan, notes search and reader, related flashcards, attempt/reveal, note consultation and exact revision/session resume; bookmarks and persisted reviews/due dates. |
| P03 | M05-D03/D04 private learning and progress | Authentic STAR drafts, 1.01 reference practical and guided mock flow, self-assessment feedback and next actions, private records, export/delete and account isolation. No readiness score or unsupported mastery claim. |
| P04 | M05-D02/D07 operator and subscription journeys | Publisher preview/publish/rollback with exact revision/audit, entitlement checks, checkout/payment lifecycle and self-service in selected provider sandbox; verify failed/duplicate/out-of-order events and lapse. Use deterministic test adapter until actual provider sandbox is available; adapter tests do not constitute provider integration acceptance. |
| P05 | M05-D04/D05 QA and test deployment | Integration and browser tests, mobile/keyboard/accessibility checks, security/isolation, performance/recovery, deploy/restore/rollback runbook, actual consenting user trials using the scoped modules. |
| P06 | M05-D06 MVP acceptance | Reconcile all delivered scope and QA, resolve blockers, record remaining content/platform limitations and owner decision. Production release and paid subscriptions separately gated. |

No paid access or public production launch using draft fixtures. Technical MVP acceptance requires its own approved release and verified sandbox integration, in addition to other M05 deliverables. Test platform scope and complete product launch are intentionally different.

## 4. Immediate D01 closure (proposed for review)

The priority decision is not a blanket waiver of the existing build gate. To avoid over-designing, prepare one concise build-ready package instead of many isolated planning documents. Include the following decisions with tests:

- **User experience:** learner dashboard, curriculum browser with module availability, notes, practice/review queue, STAR stories, guided labs/mocks, progress, settings/billing; separately authorized publisher workspace. Accessible mobile-first navigation, clear empty/error/unavailable states.
- **Ingestion:** versioned canonical snapshot manifest (stable IDs, exact revisions/digests, objective relationships); private development fixture isolated from approved release import. Note/card consultation preserves position, revision and reveal state. No note view becomes independent recall evidence.
- **Identity:** OIDC and server-enforced ownership; target role is not access permission. Use local/sandbox provider and synthetic accounts for testing; no production identity contract or secrets assumed.
- **Billing:** one offer, external hosted subscription checkout, fail-closed access rules; deterministic adapter for local failure/concurrency tests and actual provider sandbox for M05-D07. Commercial provider selection, supported markets/pricing, refund/retention/legal and production activation require separate evidence/decision. No real charges.
- **Persistence:** PostgreSQL and migrations; owner-scoped queries, transactional attempt + scheduler update, immutable content membership, unique retry keys and audit. Agree exact revision/lapse and scheduling behavior.
- **Security/privacy/operations:** safe local defaults, separate test and production settings, least privilege, secrets out of source, redacted logs, no live personal data for automated checks, export/delete, accessibility, restore, meaningful measured budgets and dependency/runtime checks.
- **Toolchain:** current execution workspace inspection found Java 21 and Node 24/npm 11; no Docker, Gradle, Maven, PostgreSQL CLI or JDK 25 binaries on PATH/standard JVM directory. This is not a verified supported project stack. Verify dependency/resolution/container/CI paths before asserting full builds; do not silently change stack to fit the local environment.

D01 approval remains explicit. Test users and production service providers, market terms, operating budgets, deployment date and final technical versions are not inferred from the owner review. Report actual test outcomes separately from planned ones. Use the existing repo and small focused commits, with each slice's acceptance evidence.

## 5. Restart content work

Return to M02 after platform testing/feedback, first closing 1.02 objectives 017–034 and the mandatory practical, then 1.03–1.08. Reconcile M01 calibration and actual governed approvals before releasing content; continue notes-first for all 68 modules and later supplemental tracks. A validated application enables new content imports without application redesign or deployment solely to edit a question.
