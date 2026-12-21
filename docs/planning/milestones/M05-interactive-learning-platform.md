# M05 — Interactive Learning Platform MVP

| Field | Value |
|---|---|
| Milestone | M05 |
| Specification revision | 1.3 |
| Status | Current priority — D01 non-commercial development approved; P01.1 local build, persistent learner preview, local governed publishing, personal study workspace, private STAR editor, draft practical/guided mock rehearsal, personal progress/gap reporting, local subscription simulation, and local account rights/security controls verified; free staging preparation verified locally; hosted free-tier deployment, actual Paystack sandbox, backup deletion replay and shared-environment security remain open; MVP and early-access acceptance pending |
| Dependencies | Conditional M01 development acceptance for D01; D01 approved for build; full M01 + M02 + M05 MVP accepted and commercial/production go/no-go for paid early access (M05-EA) |
| Owner | Zaratech product owner |
| Target date | Not committed |
| Governing plan | MILESTONE-PLAN-001, PRODUCT-SPEC-001 stage D |

## 1. Outcome

**2026-12-19 priority update:** [owner platform-first decision](../decisions/DEC-2026-12-19-platform-first.md) pauses further M02 authoring and prioritizes M05 through MVP validation with the two-module development-test snapshot. D01 definition/build and eligible-release acceptance requirements are unchanged; actual draft fixtures are confined to isolated non-production development testing.

Provide the browser-based, subscription-capable learning portal for Senior, Staff and Principal candidates. It consumes canonical approved releases and stores private practice evidence separately. The owner agreed on 2026-12-19 to begin M05 definition under conditional M01 development acceptance, parallel to M02, with implementation subject to D01. The goal is a usable, well-designed, flexible and scalable MVP, not perfection or premature infrastructure. An MVP may be demonstrated against approved partial content; a paid early-access release requires accepted M02 and M05, production readiness and a separate scoped go/no-go. Full launch still depends on the complete programme.

The approved milestone is a product target, not authorization to implement. The product owner approved the [platform technology direction](../PLATFORM-DIRECTION-001.md) on 2026-12-19 (Kotlin/Spring Boot modular monolith, React/TypeScript/MUI and PostgreSQL; human audience only). Detailed compatibility, architecture, providers, authentication/data model and deployment decisions remain subject to D01 and explicit build approval. First use existing M01 evidence (calibration still pending) and prospective learner evidence for demand, delivery preferences, build-versus-buy, cost, privacy/security and support. Incorporate M02 feedback as it arrives; revisit the business case if evidence changes.

[Platform implementation specification v0.3](../../specifications/platform/PLAT-IMPL-SPEC-2026-001.md) records owner acceptance of the MVP direction; [logical domain/data model v0.2](../../specifications/platform/PLAT-DATA-MODEL-2026-001.md) is ready for review. Product-level scope and the approved technology direction govern the draft; domain modelling, integration decisions, build authorization and providers remain open.

**D01 review package:** [PLAT-BUILD-2026-001](../../specifications/platform/PLAT-BUILD-2026-001.md) and [ADR-001](../../adr/ADR-001-mvp-platform-architecture.md) consolidate proposed UX, API/data, content import, identity/billing, scheduler, security/operations and acceptance tasks. South Africa and Paystack sandbox direction confirmed by owner; actual provider account/sandbox remains untested; selected toolchain now verified locally. Owner approved limited non-commercial development on 2026-12-19 (reviewed remote commit `5f8ab286d48102125e7441a6557f3387d1bb1e78`); explicitly confirmed mobile and desktop friendliness. [P01.1 local build evidence](../reviews/M05-P01.1-local-preview-build.md) verifies real build tooling and the isolated responsive learning flow; independent security and remaining implementation gates stay open. [Persistent learner preview evidence](../reviews/M05-P01.2-persistent-learner-preview.md) verifies selected P01.2/P02/P03 requirements with synthetic accounts; the [local publishing evidence](../reviews/M05-P01.3-local-content-publication.md) verifies selected P01.3/P01.4/P04.3 controls, including authenticated operator grants, validated immutable draft staging and atomic publication/rollback/revocation. [Personal study workspace evidence](../reviews/M05-P02-study-workspace.md) verifies scoped plans, bookmarks and revision-pinned resumable queues for P02.1–P02.3. [Private STAR workspace evidence](../reviews/M05-P03.1-private-star-workspace.md) verifies the initial owner-scoped draft lifecycle in P03.1. [Practical and guided rehearsal evidence](../reviews/M05-P03.2-guided-rehearsals.md) verifies the draft companion pack, role-pinned sessions and local self-observation flow in P03.1/P03.2. [Learner progress and evidence-linked gaps](../reviews/M05-P03.2-progress-insights.md) verifies the local P03.2 progress projection, role/path-specific self-observations, and bounded next actions. [Local subscription simulation and entitlement evidence](../reviews/M05-P04.1-sandbox-billing.md) covers P04.1 with provider activation deliberately gated. P04.2 requires a provisioned, isolated Paystack test merchant and actual verified provider lifecycle. [Local account rights and security evidence](../reviews/M05-P03.3-account-rights-and-local-security.md) covers the isolated non-commercial P03.3 export/closure and selected P05.1 controls; real provider cancellation, IdP lifecycle, retention/backup replay, independent security and staging acceptance remain open. [Free-tier staging preparation evidence](../reviews/M05-P05.1-free-staging-preparation.md) and [ADR-002](../../adr/ADR-002-free-staging-architecture.md) record the owner-only evaluation configuration and local tests; actual Render, Neon and Auth0 deployment/verification is pending. Actual approved-release ingestion, complete content projections, shared-environment operator controls and other acceptance gates remain open. D01 acceptance, M05 acceptance and EA activation are separate gates.

## 2. Candidate MVP capabilities

| Capability | Required user-facing outcome |
|---|---|
| Account, onboarding and target role | Register/sign in/recover, choose Senior/Staff/Principal, set preparation preferences, change target; do not infer level from title. |
| Subscription offer and self-service | Understand published scope, price/terms, subscribe via the approved provider, see access state and manage renewal/cancellation/billing support; secure server-side entitlement checks. |
| Learning plan and curriculum navigation | Find modules, objectives, prerequisites, card versions/types and relevant references. Select scope and pace. |
| Contextual learning notes | Browse/search eligible note revisions, read concise engineering context and examples, start related practice and consult relevant notes without losing card revision, queue position or reveal state. No implicit evidence/completion. |
| Interactive flashcards and spaced repetition | Attempt before reveal, see concise and rich answers; bookmarks, due/review schedule and revision-aware re-learning. |
| Private STAR story workspace | Draft authentic experience with prompts and evidence/reflection; control export/deletion and any expressly approved sharing. |
| Practical exercise guidance | Explore tasks, reference setup, oracles and limits; keep candidate attempts/evidence private and distinguish reference from user results. |
| Mock interview practice | Representative time-boxed loops, session feedback and next steps; honest evidence and uncertainty. |
| Progress and competency evidence reporting | Distinct personal study progress, observed evidence by dimension/role scope and content coverage with exact status/denominators. No invented or averaged job-level score. |
| Private learner records and content ingestion | Approved release manifest, identity/revision persistence; authorization, private-by-default evidence, deletion/export, rollback and retired revision behavior. |
| Governed publishing (operator) | Preview/validate/publish/rollback an approved canonical release with attribution and audit; never bypass review or create a second answer bank. |

## 3. Deliverables and gates

| ID | Deliverable | Acceptance evidence |
|---|---|---|
| M05-D01 | Platform go/no-go and implementation specification | Use available M01 evidence and clearly label outstanding calibration assumptions, representative learner/demand evidence, alternatives/cost, scope/operating targets and technology choices; reassess with actual D04/M02 feedback. Owner accepts business case, platform spec/UX, architecture, identity, billing/payment lifecycle and access policy, publishing contract, privacy/data handling, security, accessibility, support and deployment plans before development. Record ADRs; commercial terms and paid activation remain separately gated. |
| M05-D02 | Canonical release consumption | Validated ingestion of eligible versioned releases, malformed content rejection, release scope/coverage visible, authorized publisher preview/publish/rollback with attribution and scope visibility while preserving attempt revision links; reject draft/stale/invalid releases. Implement EIM-CR-009–010 and EIM-CR-012; same-release note/card teaching link graph validated; no competing editable answer bank. |
| M05-D03 | Core interactive learning journeys | Implement and verify PRODUCT-SPEC-001 stage D (EIM-FR-013–018, EIM-FR-024, EIM-CR-009–010/012 and applicable NFRs) plus delivered content behaviors. Representative learners complete onboarding, note reading, linked practice and contextual consultation/resume, spaced review, a private story and practical/mock session, receive actionable evidence-linked next steps. |
| M05-D04 | Private state and application security | Approved account/data policy, least privilege and access isolation, optional sharing only when explicitly authorized, export/delete/revocation, secure transport/storage, documented retention/backup controls. Test separate learners' isolation using synthetic data; never commit real stories or scores. |
| M05-D05 | Usability, accessibility and operational MVP QA | Responsive and keyboard-usable journeys, readable statuses, assistive technology checks, tested agreed performance/service and recovery targets, deployment/monitoring/error handling and dependency/service cost review. Numerical budgets chosen in implementation spec from evidence, not invented. |
| M05-D06 | Acceptance with disclosed content scope | D01–D05 and D07 complete, manifest/revisions, QA and trial evidence, known omitted modules/feature limits, deployment and rollback plan, product owner decision. May use approved partial content and sandbox billing; does not authorize live charges or claim M03/M04 completion. |
| M05-D07 | Subscription and entitlement implementation | Implement EIM-FR-019–022. Approved provider integration, account/billing self-service, verified payment events/reconciliation/idempotency, subscription state/renewal/failure/cancellation/expiry, server-side access enforcement and learner data rights after lapse. Test sandbox success, failure, repeated/out-of-order events, unauthorized direct API access and recovery using synthetic data. No raw payment-card data or live payments before M05-EA. |

D06 is the MVP acceptance gate and follows D07; existing deliverable IDs are preserved.

### M05-EA — Scoped paid early-access release checkpoint

This is a separate launch decision, not a requirement for M05 MVP acceptance or an indication that M03/M04 or M06 is complete.

- [ ] Full M01 D04–D06 accepted and M02 accepted: all eight Pillar 1 modules complete and reviewed, first-pillar manifest/release, scoped practical/STAR/design/mock exercises and learner feedback.
- [ ] M05 MVP accepted; production deployment consumes the accepted M02 release, with end-to-end learner, publisher and subscription journey checks.
- [ ] Publish truthful offer and scope: only Concurrency & Multithreading initially (Java/Kotlin/JVM focus, missing pillars and supplemental tracks explicit); no guaranteed job or 100% full-syllabus claim.
- [ ] Approve plan/pricing/currency, renewal/cancellation/refund/support policy, payment provider, licensing/distribution and authority to sell; verify relevant commercial, privacy, payment, consumer and tax obligations for selected markets before activation. No specific legal or provider decision assumed.
- [ ] Confirm production security/accessibility/privacy, checkout and billing reconciliation, entitlement enforcement, monitoring, recovery, support, incident and rollback readiness. Record authorized provider production checks and controlled release plan before allowing real customer charges.
- [ ] Record release/manifest revision, consent-aware feedback plan, activation/conversion/retention/churn/support and learner usefulness measures (no invented targets/results), owner/date and explicit go/no-go. If no-go, keep billing disabled; M03/M04 continue.
- [ ] Publish further reviewed content only with scoped release QA, truthful subscription offer updates and appropriate communication; full launch still M06.

Public source code/content is not a paywall. Existing GitHub visibility is unchanged; distinguish paid hosted study features and maintained service from freely visible material. Decide license/IP and distribution strategy before launch; no implied exclusivity.

## 4. Definition of done

- [ ] M01 conditional development acceptance recorded; separate platform investment, scope, architecture, security/privacy, accessibility and operating targets approved (D01); material calibration findings assessed and addressed in affected platform work.
- [ ] Selected approved content release is consumable with stable IDs/revisions, tested upgrade/rollback and release scope disclosed.
- [ ] All required candidate MVP journeys including note lookup, contextual consultation and resume pass representative acceptance checks, with private data isolated and correct study/evidence/coverage semantics.
- [ ] Application security/privacy, accessibility, usability and agreed operational criteria validated; no release-blocking defects.
- [ ] D07 subscription/account/access flows pass sandbox and security acceptance; production billing disabled until M05-EA.
- [ ] Product owner accepts platform MVP, including costs, supported formats/devices and gaps. Record decision and version.

## 5. Deferred or excluded

AI interview coach, speech capture, advanced competency analytics, adaptive recommendations, social features, employer dashboards, enterprise assessment integration and automated hiring recommendations are not assumed in M05. Basic progress, evidence-linked gaps and study guidance remain MVP scope. Subscription capability is included; specific prices, providers and activation are open until approved. Optional coaching or explicit sharing requires its own approved policy; organization access and AI evaluation require separate specifications. M05 MVP acceptance alone does not authorize an external commercial release; M05-EA requires the separate gate above.

Acceptance pending. See [M02](M02-minimum-viable-learning-product.md), [Product requirements](../../specifications/PRODUCT-SPEC-001.md), [Product vision](../../product/VISION-001.md).
