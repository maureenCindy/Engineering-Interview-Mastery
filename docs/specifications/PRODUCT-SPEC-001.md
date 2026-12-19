# PRODUCT-SPEC-001 — Engineering Interview Mastery: Product Requirements Specification

| Field | Value |
|---|---|
| Status | Approved by product owner |
| Version | 1.3 |
| Approval date | 2026-12-19 (contextual learning notes direction; prior v1.0 approved 2026-12-18) |
| Date | 2026-12-19 |
| Owner | Zaratech |
| Product | Engineering Interview Mastery |
| Related | VISION-001 v1.3, PERSONAS-001 v1.0, FLASHCARD-SPEC-001 v1.0, COMPETENCY-001 v1.0, COVERAGE-001 v1.1, CONTENT-STRATEGY-001, LEARNING-NOTES-SPEC-001 |

## 1. Purpose and outcome

Establish the candidate-facing learning and interview preparation product, the content authoring and release capabilities required to support it, and clear stages of delivery. This specification describes what the experience must achieve, not a UI design or implementation architecture.

The initial programme targets experienced backend, platform and distributed-systems individual contributors preparing for Senior, Staff and Principal roles. It provides concise contextual learning notes before technical recall, practical implementation, diagnosis and verification, system design, authentic behavioral story practice, and role-calibrated mock interviews. See [VISION-001](../product/VISION-001.md) and [PERSONAS-001](../product/PERSONAS-001.md).

## 2. Historical baseline at initial specification (2026-12-18)

| Element | State at specification date |
|---|---|
| Syllabus | Frozen SYLLABUS-001 v1.0: 68 modules, eight pillars. |
| Flashcard specification | FLASHCARD-SPEC-001 v1.0 approved; rich content contract and quality gates. |
| Competency framework | COMPETENCY-001 v1.0 approved; five technical dimensions, role anchors and evidence modes. |
| Coverage plan | COVERAGE-001 v0.3 adopted for pilot implementation; formal review pending. |
| Pilot | Module 1.01: 25 source clauses, 26 draft objectives, 12 rich draft assessments (11 technical, one practical); all 26 provisionally mapped, not approved. STAR companion is non-counting. |
| Practical evidence | Reference lost-update lab run for 200 controlled rounds on JDK 21/amd64; JDK 25 and Kotlin runtime runs not claimed. |
| Tooling | JSON schemas, structural coverage validator and regression tests exist for baseline module-local records. Supplemental/cross-module contracts, release exporters and full platform do not yet exist. |
| Approved syllabus coverage | Not yet computable. No module claimed complete. |

The baseline is authoritative for content scope, the flashcard spec for content structure, the competency framework for interpretation of evidence, and the coverage plan for completeness. This product specification does not change any of those approved contracts, waive the pending pilot review, or authorize a new baseline.

## 3. Delivery scope and priorities

Requirements use delivery tags A (calibrate pilot), B (early-access content packs), C (complete curriculum release) and D (interactive platform). A/B/C describe content maturity; D is the parallel web-portal workstream authorized for definition after conditional M01 development acceptance, subject to separate implementation/business-case approval for build. D can be implemented while first-pillar content is developed. The product owner agreed to this revised direction on 2026-12-19; the owner subsequently granted conditional development acceptance on 2026-12-19. This authorizes M02 draft content and M05-D01, not full pilot/content approval or platform build. A stage tag indicates the earliest release at which the requirement must be satisfied, not an implementation order for every task. Requirements are cumulative when applicable.

| Stage | In scope | Exit criteria |
|---|---|---|
| A — Pilot | Module 1.01 inventory and assessments, canonical schemas, source evidence, structural and semantic review, representative trial/calibration, gaps report | Approved coverage plan, pilot denominator/artifacts/mappings and product-owner pilot decision; findings resolved or documented. Conditional development acceptance permits sequential module-sized draft work only; no bulk generation or M02 acceptance/release until full A approval (D04–D06). |
| B — Scoped early access | Reviewed module packs with contextual learning notes, representative labs and STAR/system design practice, usable study guide and selected portable delivery format(s) | Only approved content released; exact scope, version and limitations shown. Usability feedback recorded. Licensing/distribution decision completed before distribution. |
| C — Complete curriculum | All baseline modules with approved learning notes and assessments, separately inventoried supplemental interview tracks, practical evidence, role-calibrated mock loops, release/export validation | Strict baseline release check passes; reviewed 100% approved teaching and assessment objective coverage and contextual card linkage, plus independent supplemental-track gates, role/dimension and practical gates, export QA. No known blocking findings. |
| D — Subscription web portal | Personalized learning plan, searchable content including contextual notes with bidirectional practice navigation, study/review, private evidence/story workspace, exercises and mock interviews, gap reports and progress, account lifecycle, subscription/payment and governed publishing | Separate architecture, privacy/security, accessibility, operating-cost and product-readiness review; demonstrate candidate, publisher and billing journeys and controls. Paid early access requires accepted M02 + M05 MVP and an explicit scoped commercial release decision. |

### Out of scope for A/B/C

- A custom web/mobile application, accounts, payment processing and subscriptions are not required for **content** stages A/B/C. The candidate web portal, accounts and subscription mechanisms belong to parallel stage D. Native mobile apps, social features and employer dashboards are outside initial scope.
- Automated hiring recommendations, personality/aptitude inference, scored leaderboards or externally recognized certifications.
- A claim to cover every employer, programming language or specialist engineering role.
- Copies of proprietary interview questions, test suites, leaked rubrics, or confidential employer material.
- Automatic assessment of real stories as true or proven by AI; employer verification of candidate work is not supplied.

AI-assisted mock feedback, speech capture, organization dashboards, integrations, advanced competency-gap analytics and adaptive recommendations remain optional enhancements. The existing basic evidence-linked gap reporting and study plans remain in the MVP. Paid subscription capability is in scope, but pricing/terms/provider selection and activation require separate approval.

## 4. Actors and responsibility

| Actor | Responsibility |
|---|---|
| Learner | Chooses target, studies, attempts tasks, reflects on gaps and controls personal evidence. |
| Content author | Decomposes objectives and authors original assessments with references and reviewable criteria. |
| Technical reviewer | Checks claims, version applicability, invariants, practical references/evidence, and semantic mappings. |
| Editorial/competency reviewer | Checks clarity, answer discrimination, level scope, evidence mode and authentic-story safeguards. |
| Product owner/release maintainer | Accepts scope, decides release, licensing, scope changes and unresolved non-blocking limitations. |
| Coach/instructor (optional) | Supports a learner who elects to share a defined artifact/session; not automatically entitled to private data. |
| Platform operator / publisher | Operates the service under defined permissions, security, retention and support obligations; publishes or rolls back approved releases without authorizing draft content. |

A person may fill more than one content role if each decision is recorded in the relevant record. Authoring and mechanical validation alone never confer approval. Reviewer identity/decision metadata follows COVERAGE-001; personal practice and private review histories do not enter the repository.

## 5. Candidate-facing functional requirements

Each requirement supplies an observable acceptance condition. Delivery format may be Markdown/JSON, a printable or importable pack, a manual worksheet, or a later platform, subject to the relevant stage. Do not require a platform for an offline content pilot.

| ID | First stage | Requirement | Acceptance evidence |
|---|---|---|---|
| EIM-FR-001 | B | Show product scope, intended audience, target levels, prerequisites, syllabus revision, released modules and known limitations. | Learner can identify included and missing modules, stack focus and whether the release is partial; no 100% claim from drafts. |
| EIM-FR-002 | B | Let learner choose Senior, Staff or Principal target and prioritize time, technologies and areas of interest; provide changeable study guidance. | Study guide supports all three levels and states shared foundations; changing target does not relabel old performance or omit prerequisites. |
| EIM-FR-003 | B | Provide module outline, objective statements, dependencies where meaningful, suggested study order and references. | Learner can trace a module and prompt to objectives and find prerequisites and primary sources. |
| EIM-FR-004 | B | Support active recall: attempt primary prompt before revealing a concise answer, then inspect full reasoning, examples, limits and probes. | User can practise unaided and compare reasoning against the same revision of the rich card; important qualifiers survive abbreviated views/exports. |
| EIM-FR-005 | B | Distinguish question type, evidence mode, target roles, technical/version scope and applicable competency criteria. | Representative concept, design, diagnosis, verify, implementation and experiential prompts show suitable answer criteria and no misleading role labels; experiential prompts use real STAR evidence. |
| EIM-FR-006 | B | Provide practical module tasks and reference implementations/oracles where relevant, with setup, failure modes and limitations. | Learner can reproduce the pilot on its documented runtime, attempt the task before viewing the answer, inspect expected invariant and evidence; unsupported environments are explicit. |
| EIM-FR-007 | B | Offer scoped authentic STAR practice: Situation, Task, Action, Result plus Evidence and Reflection. | A Senior/Staff/Principal learner can draft their own story privately; prompts distinguish personal action, outcomes, uncertainty and role scope. No fictional experience presented as real. |
| EIM-FR-008 | B | Include system design, comparison and incident diagnosis cases with supplied constraints and multiple defensible paths. | Case criteria reward requirements/invariants, alternatives, trade-offs, failure/recovery and verification rather than one predetermined vendor/design. |
| EIM-FR-009 | B | Provide a way to identify gaps and recommend follow-up study or exercises. Initially use a self-guided worksheet/rubric. | Learner can mark observed evidence separately from unattempted/not observed items and identify a concrete next study action; no averaged role rating. |
| EIM-FR-010 | C | Provide coding/algorithms, low-level design, behavioral/leadership and integrated scenario packs as explicit supplemental scope. | Independent supplemental inventories and reviewed mappings distinguish these from baseline modules; coverage and gaps reported separately. |
| EIM-FR-011 | C | Provide representative time-boxed mock interview loops for each target level, including technical and appropriate behavior/design/practical reasoning. | Loop guide identifies prompt revisions, applicable dimensions, acceptable variants, role-specific probes and evaluation criteria; candidate gets evidence-linked next steps instead of a universal hiring prediction. |
| EIM-FR-012 | C | Release portable print/PDF, interoperable JSON and Anki-compatible learning artifacts with version and traceability if licensing and tooling support distribution. | Export/import samples reconcile IDs/revisions and objective mappings; necessary qualifiers and guide links survive; rendered output checked for truncation; report format limitations. If format removed, approve a scoped requirement change, not a silent omission. |
| EIM-FR-013 | D | Discover and navigate content by pillar, module, type, role, version and prerequisite; support search and responsive layouts. | Learner can find a card and its related module, objective, reference and practice task on supported desktop/mobile viewports. |
| EIM-FR-014 | D | Persist private study plan, review state, bookmark and learner-controlled reminders; support spaced repetition with transparent due/learning state. | Reviewing a card updates its personal next-review state per documented scheduler rules. Learner can adjust or reset preferences; a changed card revision triggers a clear review/relearning decision. |
| EIM-FR-015 | D | Provide private story workspace and practical attempt/evidence records with optional explicit sharing. | Learner can edit, export and delete own entries; another account cannot access them unless the later approved sharing flow grants precise scope. No private data committed to Git. |
| EIM-FR-016 | D | Support practice session navigation and feedback, including mock-loop timing, pause/resume where appropriate and post-session gap report. | A learner completes a representative session with evidence recorded against card/exercise revision and receives prioritized, explainable practice actions. |
| EIM-FR-017 | D | Show private study progress (attempted, due, completed), observed competency evidence and published content coverage separately. | UI clearly labels units/denominators; cannot confuse personal progress, provisional content mapping, source coverage, or ordinal readiness anchors; stale/Not observed data are visible. |
| EIM-FR-018 | D | Account registration, sign-in, recovery, account lifecycle and optional separately approved coaching/sharing. | Owner controls access, export/deletion and revocation; no default access for employer, instructor or another learner. Any future organization access is a separate explicit product/policy decision. |
| EIM-FR-019 | D | Show the intended audience, published content scope and exclusions, subscription offer/terms, accessible onboarding and account/billing management. | A learner understands exactly what is included, renewal cadence, price/currency and cancellation terms before choosing an approved plan; draft/unreleased modules are not sold as already available. |
| EIM-FR-020 | D | Support subscription checkout, verified payment/subscription lifecycle, renewal, failure and cancellation using an approved payment provider. | Test successful and failed checkout, delayed/duplicate/out-of-order events, renewal, cancellation, expiry and reconciliation. Never grant access solely from client-side checkout success; no raw payment-card data handled by the application. Behavior for refunds, grace periods and taxes/receipts is specified before launch. |
| EIM-FR-021 | D | Enforce subscription entitlements server-side for gated portal features; clearly show access status. | Test active, pending, failed, cancelled and expired states, direct API access and cross-account isolation; approved access-through-period policy enforced. Lapsed access does not silently delete personal learning records or remove account/billing, export and deletion controls. |
| EIM-FR-022 | D | Provide account/billing self-service and support routes. | Learner can see subscription state, renewal/cancellation and billing history or appropriate provider link, reach support and exercise privacy controls; unavoidable manual escalation and refund process are disclosed. |
| EIM-FR-023 | B | Provide concise contextual learning notes for every in-scope objective under [LEARNING-NOTES-SPEC-001](LEARNING-NOTES-SPEC-001.md); explain backend relevance, indirect/direct use, boundaries, decisions and realistic examples. Support corresponding note/practice navigation in the selected learning format. | Each released objective is taught across its required scope and independently assessed; reader can locate relevant notes, attempt fresh related questions and explain when to apply or avoid the concept; note and example review evidence recorded. |
| EIM-FR-024 | D | Provide a responsive, accessible notes reader/search, note-to-practice navigation and contextual consultation from the active flashcard. | Read a note, start linked practice, consult a related eligible note, return to the same card revision/answer and queue position; no unintended reveal, completion or review event. Notes obey entitlement and release eligibility; revoked/unavailable content handled explicitly. |

## 6. Content and governance functional requirements

| ID | First stage | Requirement | Acceptance evidence |
|---|---|---|---|
| EIM-CR-001 | A | Preserve frozen PDF and catalogue source traceability with stable objective IDs and exact clause/source locators. | Bootstrap digest passes; technical/editorial reviewer confirms the source ledger matches the actual PDF and covers its outcome, topics and practical evidence. |
| EIM-CR-002 | A | Store canonical rich content and mapping records conforming to versioned schemas with references, role/dimension criteria and lifecycle metadata. | Structural validator passes; malformed, duplicate, dangling, stale and invalidly approved records fail as applicable. |
| EIM-CR-003 | A | Require actual technical, editorial and mapping review decisions before counting coverage. | Drafts/retired/stale mappings cannot count; reviewers examine exact indicator evidence, scope versions and required dimensions. No automatic approval. |
| EIM-CR-004 | A | Produce machine-readable and human-readable coverage reports; distinguish provisional mapping from approved coverage and report missing inventory, scope, dimension and practical evidence. | Existing validator/semantic review report gaps; overall percentage stays Not yet computable if denominator unapproved or incomplete; strict release check rejects incomplete baseline. |
| EIM-CR-005 | B | Generate scoped, reproducible approved-content releases with manifest of source/catalogue/card/schema revisions and validation results. | Rebuild from identified Git commit with documented commands; only eligible content included; release version and known omissions accompany artifact. |
| EIM-CR-006 | C | Extend canonical inventory/mapping contracts for separate supplemental tracks and cross-module scenarios before counting their content. | Approved scope/IDs, indicator-level references and stale/invalid mapping tests; no double-counting integrated coverage or inflating baseline denominator. |
| EIM-CR-007 | B | Enforce revision/re-review, actionable defect reporting and transparent retirement/replacement. | Change a version-sensitive claim in a controlled test, invalidate affected approvals/mappings, produce gap report and re-release after review. Preserve prior versions in history. |
| EIM-CR-008 | B | Track release-readiness checks, meaningful technical evidence, reviewed learning coverage and export integrity; preserve original authorship/licensing decisions. | Release checklist includes evidence and decisions, safeguards against confidential or unauthorized material, and known limitations. No silent promotion of prototype content. |
| EIM-CR-009 | D | Deliver canonical approved content to platform consumption with stable IDs, revision, version, and status; do not maintain a competing answer source. | Ingest validation rejects malformed release, supports publication/rollback and keeps previous private attempts attributable to exact revision; retired content handled explicitly. |
| EIM-CR-010 | D | Provide governed content management and publishing workflow for authorized operators, using approved canonical release manifests as the only publishing source. | Preview, validate, publish and roll back known releases; reject draft/revoked/stale content, preserve version and audit attribution, and display updated scope. A publisher cannot bypass technical/editorial/mapping approvals or edit a parallel answer bank. |
| EIM-CR-011 | B | Store versioned contextual learning notes, objective-revision/scope teaching links and actual review/example evidence. Track teaching coverage and assessment coverage independently, plus contextual card linkage, under COVERAGE-001. | Note/schema/link validation and human semantic review: missing/partial scope, invalid/draft/stale/retired links cannot grant credit; complete eligible scoped release has 100% teaching and assessment coverage and contextual card linkage; note reading does not count as assessment evidence. |
| EIM-CR-012 | D | Include approved exact note revisions and contextual relationships in the same canonical release; no competing editable note repository. | Preview/publish/rollback eligible notes and cards together; reject dangling, stale, draft/revoked or mismatched manifest relationships; enforce same-release, server-side entitled access for navigation/direct lookup. |

## 7. Data and reporting semantics

These are conceptual records; the actual schema must be designed in a separate implementation specification.

| Record | Ownership and meaning |
|---|---|
| Source baseline/module, objective, learning note, teaching link, card/exercise, indicator, assessment mapping, release manifest | Shared governed content. Stable identities and exact revisions; objective coverage calculated per approved baseline. |
| Personal plan, review state, practice attempt, story, evidence, feedback | Private learner records, outside the shared repository. Link content ID/revision and evidence mode, not merely latest answer text. |
| Mock session, criterion observation | Applicable dimensions, prompt revision, source of evidence, observed rating or Not observed, gaps and uncertainty; no additive role score. |
| Candidate-supplied technical artifacts and STAR narratives | Candidate-owned, potentially sensitive. Minimize collection, prevent unsolicited confidential data, require consent for defined sharing. |
| Subscription, billing references and entitlement state | Private learner/account records; store only necessary provider references and status, reconcile with authoritative subscription events, separate commercial access from study progress and personal evidence. |
| Content defect and decision | Public content issue may identify non-sensitive revision and technical detail; reviewer decision metadata belongs in governed records; internal/private discussion held outside public bank. |

The word **coverage** refers to approved source/objective traceability (see COVERAGE-001). **Study progress** refers to engagement with selected released material with an explicit denominator. **Competency evidence** refers to observations from a particular evidence mode under COMPETENCY-001. Display them separately. A personal readiness report presents observed capabilities, gaps, uncertainty and suggested actions; it is not a certification or probability of interview success.

## 8. Non-functional and safety requirements

| ID | Stage | Requirement and acceptance |
|---|---|---|
| EIM-NFR-001 | A+ | **Accuracy:** material technical claims validated against authoritative references, deterministic evidence where applicable or explicit reasoning. Review all version qualifiers; tests use documented environment; no unsupported runtime claims. |
| EIM-NFR-002 | A+ | **Maintainability:** stable IDs, small reviewable commits, schemas, reproducible commands and tests; baseline bytes unchanged. Review affected mappings after changes, and maintain version history. |
| EIM-NFR-003 | B+ | **Usability/accessibility:** concise and readable recall view, rich guide, legible rendering, navigable structure and accessible alternatives to essential diagrams; validate with representative learners and test all released formats. |
| EIM-NFR-004 | B+ | **Privacy and integrity:** no employer-confidential/private interview material or candidate data in content repo. For self-study offline, explain learner custody. For any hosted service, private-by-default records, minimal collection/retention, authorization tests, consent-based sharing, secure transport/storage, account deletion/export and controlled backups require a privacy/security review. |
| EIM-NFR-005 | B+ | **Reliability:** reproducible releases and dependency/version metadata, recoverable content revision and documented rollback. Platform recovery objectives, traffic targets and service levels to be specified from observed demand before production release, not invented here. |
| EIM-NFR-006 | B+ | **Portability:** released artifacts independently usable in documented supported formats; export preserves learning meaning, stable references and necessary qualifiers; no hidden requirement to buy a particular third-party tool for basic study. |
| EIM-NFR-007 | B+ | **Authenticity and IP:** original prompts; attribute primary sources, avoid copying employer questions/assets, distinguish hypothetical from real experience, approve licensing/publication before distribution. |
| EIM-NFR-008 | D | **Hosted accessibility and responsiveness:** keyboard operability, visible focus, readable contrast, non-color-only status, appropriate responsive layouts and assistive-technology tests; choose and document conformance target in implementation spec. |
| EIM-NFR-009 | D | **Operational readiness:** approved deployment, monitoring and incident handling, abuse protection, recovery/restore checks, performance budgets for representative devices/connectivity and cost targets; release tests against agreed budgets. |
| EIM-NFR-010 | D or explicit separate enhancement | **AI safeguards:** optional AI feedback does not claim independent verification unless supported by actual evidence; disclose uncertainty, protect private data, require human control for consequential decisions, evaluate accuracy/bias with representative evidence. No AI coach required for A/B/C. |

## 9. End-to-end acceptance journeys

| Journey | Given / When / Then |
|---|---|
| J1 — first study | Given a released module pack, when a learner selects a target role and a concept, they can attempt the question unaided, inspect the rich answer and locate the relevant objective and reference. |
| J2 — practical work | Given the reference lab and supported environment, when a candidate reproduces and fixes a failure, they can record their own observed evidence, explain invariant/HB or other mechanism, inspect the supplied oracle/limitations and identify further verification. |
| J3 — behavioral story | Given a real prior experience, when a candidate completes STAR + evidence/reflection, they can answer role-specific probes without inventing an impact metric or exposing confidential details; an honest absence of evidence is acceptable. |
| J4 — mock interview | Given a representative target-level loop, when a candidate completes practice, they get dimension-specific observations with evidence mode, prompt revision, uncertainty and prioritized next steps. Not observed is not failure or success. |
| J5 — incremental release | Given an incomplete bank, when release maintainer packages reviewed content, the manifest discloses included/excluded modules and revisions; provisional mappings never claim approved coverage; strict complete release fails. |
| J6 — corrected content | Given an approved artifact that requires a changed claim, when maintainer revises it, affected approvals/mappings no longer grant credit until reviewed; new release is traceable and old attempts retain their revision. |
| J7 — private platform learner | Given separate authenticated learners, when one writes or deletes a STAR entry or practical record, another cannot access it; export/delete behavior and permissions are independently tested. |
| J8 — subscription and access | Given an accepted offer, when a learner completes verified checkout, the correct access is granted once; renewal failure, duplicate/out-of-order events, cancellation and expiry follow approved state/entitlement rules; other accounts and draft content stay inaccessible. |
| J9 — publisher | Given an approved release manifest, when an authorized publisher previews/publishes or rolls it back, learners see the exact scope and revisions; prior attempts remain traceable and an ineligible release is rejected. |
| J10 — contextual note consultation | Given an eligible released note and linked flashcard, when the learner reads, starts practice, consults notes and returns, the exact question revision, position and reveal state persist; no automatic review or evidence credit. A fresh unaided variant checks understanding separately. |

## 10. Release gates and outcome measurement

- A: product owner reviews scope, competencies, coverage plan and pilot review pack; actual technical/editorial approval, semantic mapping review and a practical/learner calibration are recorded. Existing structural QA is necessary but not sufficient.
- B: approved learning notes, full teaching and assessment coverage for all eight modules, contextual note/card linkage and tested example evidence; full M01 D04–D06 accepted; explicit approved scope and license/distribution decision; content/format QA, practical task verification, user-facing limitations, initial feedback and viable production process.
- C: 100% approved baseline teaching coverage and contextual card linkage, all assessment baseline release gates plus separate supplemental-track scope and review; complete role/dimension/practical gates, mock-loop calibration, exports and release manifest. Use strict coverage validation plus human semantic approval. No unresolved release-blocking findings.
- D: approved requirements for account, subscription/payment, content publishing, privacy, security, accessibility, support and operations; learner, billing and publisher journeys, release ingestion and rollback tested. Validate that platform does not introduce divergent content or misleading readiness claims.
- Paid early access: full M01 D04–D06 accepted, M02 first-pillar content accepted and M05 MVP accepted; exact scope, licensing/distribution, pricing/terms, applicable obligations, billing controls, production/security/privacy/support readiness and product-owner go/no-go separately recorded. No real payment before that gate. Full product remains M06.

Measure learner task success, ability to explain reasoning on fresh variants, usefulness of gap feedback, practical completion and defect remediation. Track author/reviewer effort and turnaround for planning. For early access, establish privacy-conscious measures of activation, study engagement, voluntary feedback, conversion/renewal, cancellations, support demand and delivery cost; set targets from evidence rather than assuming willingness to pay. Establish baselines and agree numerical targets during pilot; do not report invented measurements, collapse ordinal ratings into a score, or correlate preparation with job offers without evidence.

## 11. Open product decisions

| Decision | Required before |
|---|---|
| Product-owner approval of the four product documents recorded 2026-12-18; calibration trial design remains open | A completion |
| First-pillar bundle manifest, supported portable formats and distribution/license (first paid portal scope is Pillar 1) | B release |
| Expanded scope and schemas for supplements and integrated mappings; release manifest/export format | C claim or cross-module mapping credit |
| Platform build-versus-buy, UI, supported runtimes, stack and architecture, authentication/data policy, operating targets | D implementation |
| Subscription plans/pricing/currency, provider, brand/domain, billing/tax/refund/cancellation and applicable obligations, licensing, support | Paid early access activation |
| Coaching and enterprise terms | Separate organization-specific release |
| Any AI-enhanced evaluation or sharing/integration with assessment product | Separate explicit scope, consent, evidence strategy and security review |

## 12. Revision decision

On 2026-12-19 the product owner agreed to keep M01 content-only and target parallel platform work after M01, including subscriptions, with paid early access conditional on the first pillar and MVP plus commercial release readiness. This revision translates that direction into testable product-level requirements; technical design, detailed commercial policies and go/no-go still need separate review. The M00 approval of v1.0 remains historical. No change to the frozen syllabus, target personas or approved content contracts. Revision 1.2 records the subsequent conditional development decision: keep actual M01 D04–D06 review and all content/paid-release gates; allow only small M02 draft batches and M05-D01 definition now. Keep MVP scope focused and avoid unnecessary infrastructure. No functional requirement has been silently removed.

Revision 1.3 records the product owner's contextual-notes direction: teach engineering in context, introduce EIM-FR-023–024 and EIM-CR-011–012, adapt stage B/D experiences and complete-curriculum coverage. This is not approval of technical schemas, authored notes, example execution, platform build or actual reviewer decisions. M01 D04–D06 and all commercial gates remain open.

## 13. References

- [Product vision](../product/VISION-001.md)
- [Target personas](../product/PERSONAS-001.md)
- [LEARNING-NOTES-SPEC-001](LEARNING-NOTES-SPEC-001.md)
- [FLASHCARD-SPEC-001](FLASHCARD-SPEC-001.md)
- [COMPETENCY-001](../framework/COMPETENCY-001.md)
- [COVERAGE-001](../planning/COVERAGE-001.md)
- [Pilot review pack](../planning/PILOT-1.01-review.md)
- [Current delivery roadmap](../planning/roadmap.md)
