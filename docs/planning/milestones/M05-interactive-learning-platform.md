# M05 — Interactive Learning Platform MVP

| Field | Value |
|---|---|
| Milestone | M05 |
| Specification revision | 1.0 |
| Status | Planned — separate platform go/no-go required |
| Dependencies | M02 accepted and separate product/architecture/privacy/operating-cost decision |
| Owner | Zaratech product owner |
| Target date | Not committed |
| Governing plan | MILESTONE-PLAN-001, PRODUCT-SPEC-001 stage D |

## 1. Outcome

Provide a usable digital, role-calibrated learning experience that consumes canonical approved content releases and stores private practice evidence separately. M05 may run in parallel with M03/M04 only after M02 feedback and explicit authorization of a platform build. A scoped MVP can use reviewed partial content; it must disclose the included scope. Full launch still depends on the complete programme.

The approved milestone is a product target, not authorization to implement a particular stack, provider, authentication/data model or deployment. First validate demand, delivery preferences, build-versus-buy, cost, privacy/security and support.

## 2. Candidate MVP capabilities

| Capability | Required user-facing outcome |
|---|---|
| Candidate onboarding and target role | Choose Senior/Staff/Principal, preparation preferences, change target; do not infer level from title. |
| Learning plan and curriculum navigation | Find modules, objectives, prerequisites, card versions/types and relevant references. Select scope and pace. |
| Interactive flashcards and spaced repetition | Attempt before reveal, see concise and rich answers; bookmarks, due/review schedule and revision-aware re-learning. |
| Private STAR story workspace | Draft authentic experience with prompts and evidence/reflection; control export/deletion and any expressly approved sharing. |
| Practical exercise guidance | Explore tasks, reference setup, oracles and limits; keep candidate attempts/evidence private and distinguish reference from user results. |
| Mock interview practice | Representative time-boxed loops, session feedback and next steps; honest evidence and uncertainty. |
| Progress and competency evidence reporting | Distinct personal study progress, observed evidence by dimension/role scope and content coverage with exact status/denominators. No invented or averaged job-level score. |
| Private learner records and content ingestion | Approved release manifest, identity/revision persistence; authorization, private-by-default evidence, deletion/export, rollback and retired revision behavior. |

## 3. Deliverables and gates

| ID | Deliverable | Acceptance evidence |
|---|---|---|
| M05-D01 | Platform go/no-go and implementation specification | Evaluate M02 learner feedback, alternatives/cost, scope/operating targets and technology choices. Product owner explicitly accepts business case and architecture, privacy/data handling, identity, accessibility, support and deployment plans before development. Record ADRs. |
| M05-D02 | Canonical release consumption | Validated ingestion of eligible versioned releases, malformed content rejection, release scope/coverage visible, update/rollback while preserving attempt revision links. No competing editable answer bank. |
| M05-D03 | Core interactive learning journeys | Implement and verify PRODUCT-SPEC-001 stage D (EIM-FR-013–018, EIM-CR-009 and applicable NFRs) plus delivered content behaviors. Representative learners complete onboarding, navigation, spaced review, a private story and practical/mock session, receive actionable evidence-linked next steps. |
| M05-D04 | Private state and application security | Approved account/data policy, least privilege and access isolation, optional sharing only when explicitly authorized, export/delete/revocation, secure transport/storage, documented retention/backup controls. Test separate learners' isolation using synthetic data; never commit real stories or scores. |
| M05-D05 | Usability, accessibility and operational MVP QA | Responsive and keyboard-usable journeys, readable statuses, assistive technology checks, tested agreed performance/service and recovery targets, deployment/monitoring/error handling and dependency/service cost review. Numerical budgets chosen in implementation spec from evidence, not invented. |
| M05-D06 | Acceptance with disclosed content scope | Manifest/revisions, QA and trial evidence, known omitted modules/feature limits, deployment and rollback plan, product owner decision. A platform MVP with partial reviewed content does not claim M03/M04 completion. |

## 4. Definition of done

- [ ] M02 accepted; separate platform investment, scope, architecture, security/privacy, accessibility and operating targets approved.
- [ ] Selected approved content release is consumable with stable IDs/revisions, tested upgrade/rollback and release scope disclosed.
- [ ] All required candidate MVP journeys pass representative acceptance checks, with private data isolated and correct study/evidence/coverage semantics.
- [ ] Application security/privacy, accessibility, usability and agreed operational criteria validated; no release-blocking defects.
- [ ] Product owner accepts platform MVP, including costs, supported formats/devices and gaps. Record decision and version.

## 5. Deferred or excluded

AI interview coach, speech capture, social features, employer dashboards, enterprise assessment integration, payments/subscription mechanisms and automated hiring recommendations are not assumed in M05. Optional coaching or explicit sharing requires its own approved policy; organization access and AI evaluation require separate specifications. M05 does not authorize an external commercial release.

Acceptance pending. See [M02](M02-minimum-viable-learning-product.md), [Product requirements](../../specifications/PRODUCT-SPEC-001.md), [Product vision](../../product/VISION-001.md).
