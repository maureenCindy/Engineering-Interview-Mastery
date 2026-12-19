# PLAT-IMPL-SPEC-2026-001 — Subscription learning portal MVP

| Field | Value |
|---|---|
| Status | Definition history; consolidated D01 build specification approved for non-commercial development |
| Revision | 0.3 |
| Date | 2026-12-19 |
| Owner | Zaratech |
| Milestone | M05-D01 |
| Governing requirements | [PRODUCT-SPEC-001 v1.3](../PRODUCT-SPEC-001.md), [M05](../../planning/milestones/M05-interactive-learning-platform.md), [PLATFORM-DIRECTION-001](../../planning/PLATFORM-DIRECTION-001.md) |
| Entry decision | [Conditional M01 development acceptance](../../planning/milestones/M01-validated-content-pilot.md#conditional-development-acceptance--2026-12-19) |

**Next review:** [PLAT-BUILD-2026-001](PLAT-BUILD-2026-001.md) consolidates the build decisions and tasks after the platform-first checkpoint (including confirmed South African merchant direction and Paystack sandbox recommendation). It was accepted for isolated non-commercial development on 2026-12-19. The prior sections below document the definition history; the build package refines their implementation choices on approval.

## 1. Product slice and scope

Deliver a responsive, human-focused interview preparation portal that helps experienced backend engineers study, practise and prepare for Senior, Staff or Principal interviews with a paid subscription. Initially release only the complete reviewed Pillar 1 learning pack (Java/Kotlin/JVM concurrency). No live payment or public paid release before M05-EA. Module 1.01 independent calibration/current-revision approvals remain outstanding; do not assume results. Use synthetic accounts and the exact isolated development fixture authorized by the [platform-first checkpoint](../../planning/decisions/DEC-2026-12-19-platform-first.md); actual releases must be eligible approved content.

**MVP objective:** a paying learner can discover the offer, create an account, choose a target and a study module, read contextual learning notes, start related practice, consult a note and return to the active question, attempt questions before revealing answers, schedule reviews, work through private authentic STAR/practical and guided mock preparation, see progress/gaps, and manage their subscription. An authorized operator can publish an approved canonical content release and roll it back. The experience must scale to later pillars without redesigning the content model.

**Defer:** native apps; social/community features; organizational/enterprise accounts; complex pricing tiers; AI coaching; live interview sessions; sandboxed arbitrary code execution; full visual content authoring CMS; advanced analytics or adaptive recommendations. Guided self-assessment, reference exercises and basic evidence-linked feedback remain in scope. No agent customer audience.

## 2. Minimum end-to-end journeys

| Journey | MVP outcome / acceptance | Requirement references |
|---|---|---|
| Public offer → account → subscription | Show truthful released scope/exclusions and approved terms; register/sign in/recover, verified checkout, server-side gated access, billing history/status and cancellation. Failed/duplicate/out-of-order events are handled; no live billing before approval. | EIM-FR-001, 018–022 |
| Onboarding → study plan → learning | Choose role, available module and pace; navigate objectives; attempt before reveal; view concise and rich reasoning, scope, references and role probes. | EIM-FR-002–005, 013–014 |
| Read and consult a learning note | Browse/search eligible notes by module and objective; read backend relevance, examples and trade-offs; start related practice; attempt unaided, open contextual notes when stuck and return to the exact card/revision, queue position and reveal state. Consultation never auto-completes or independently verifies recall. Mobile/keyboard accessible. | EIM-FR-023–024, EIM-CR-011–012 |
| Review a flashcard | Save own review and next-due state; resume across devices; explain scheduler behavior, avoid lost/duplicate updates and explicitly handle changed/retired card revision. | EIM-FR-014, 017 |
| Private STAR and practice | Work from real experience prompts and lab/reference setup, record own observations and reflection; edit/export/delete own records; no invented outcomes or execution inference. | EIM-FR-006–009, 015, 018 |
| Guided mock → gap feedback | Run a scoped role-specific practice loop using included prompts and applicable evidence criteria; self-record observation or Not observed, derive concrete next steps, do not average ordinal role ratings. | EIM-FR-009, 011, 016–017 |
| Publisher release | Ingest approved canonical content, preview/validate/publish/rollback exact version, disclose scope; reject draft/stale/ineligible artifacts and unauthorized actions; preserve historical attempt revision links. | EIM-CR-005, 007–010 |
| Subscription lapse and account privacy | Enforce access per approved subscription rules; keep independent account/billing, export/deletion and data rights available; another account cannot access private state. Test with synthetic learners. | EIM-FR-015, 018–022; EIM-NFR-004 |

Stage B portable format remains separate; complete curriculum and all supplemental interview tracks/export obligations come later. The portal is not a hiring-decision system.

## 3. Proposed architecture boundaries (review during D01)

Use the owner-approved technology direction: React/TypeScript/MUI web portal, Kotlin/Spring Boot modular monolith (JDK 25 target subject to compatibility verification), PostgreSQL, REST/OpenAPI, external OIDC and subscription providers. Docker and GitHub Actions. The initial target is one deployable backend and one frontend; no Kubernetes, Kafka, microservices or separate search service by default. Validate versions, operating cost, deployment and alternatives before implementation.

| Module boundary | Responsibility | Explicit separation |
|---|---|---|
| Account and identity | Map authenticated identities to learner accounts, profile/role, operator permission | OIDC provider owns credentials; account roles are not subscription entitlements or candidate level |
| Subscription and entitlement | Provider references, verified lifecycle events, access state, reconciliation, billing self-service | No raw card data; study data ownership independent of subscription access |
| Content and publishing | Release validation, stable objective/note/card revision identity and teaching relationships, authorized publish/rollback and release scope | Git is canonical; serving projection is not an independently edited content answer bank |
| Study and review | Private plan, bookmarks, attempts/reviews, due state, note consultation/resume and change-of-revision policy | Progress is not syllabus coverage or competency |
| STAR and practice | Private stories, reference exercise links, own evidence and guided sessions | No automatic inference from reference run or fabricated outcome; minimize sensitive data |
| Progress and feedback | Separate observable study, competency evidence and published coverage; next study actions | No hiring prediction, aggregated ordinal score or unsupported readiness claim |

Tentative boundaries are not finalized entity definitions, APIs or package names. Prefer explicit contracts and database transactions for module writes, migration/release tests, separated user-owned records and versioned content, and measured performance before adding distributed infrastructure. Judge scalability against agreed observed traffic and resource budgets. Do not specify unverified SLOs or quotas.

## 4. Implementation planning slices (after D01 approval)

| Proposed slice | Working increment | Evidence to collect |
|---|---|---|
| S01 | Repository application scaffold, reproducible local/CI builds, database migrations, test harness and runtime compatibility | Build/test green; local synthetic environment; secrets outside Git |
| S02 | Content release import and read-only catalogue → contextual notes → linked card practice/reveal | Reject draft/invalid imports including broken note links, show precise revisions, enforce entitlement, rollback and preserve previous attempts; test note → card → consultation → resume |
| S03 | Identity, role preferences, ownership and private study review | Separate account isolation, schedule rules, idempotent retry/conflict behavior per contract |
| S04 | Private STAR, practical and guided mock exercises; basic progress/feedback | Self-assessment evidence traceability, export/delete, Not observed handling, accessible learner journeys |
| S05 | Subscription and entitlement integration in sandbox, operator publishing | Verified billing events, failure/retry/reconciliation, cancellation/lapse and authorization tests; no real charge |
| S06 | MVP operational QA and D06 acceptance | Accessibility, end-to-end tests, monitoring, privacy/security, restore, rollback, cost/performance checks and representative learner feedback |

The implementation sequence is provisional, not a schedule or an authorization to build. Adjust order when dependencies and acceptance tests are established; preserve M05-D02–D07 traceability. In particular, test authentication/authorization and publishing controls early, not as a final retrofit.

## 5. Decisions and next review

- [ ] Confirm MVP business case and scope with prospective learner evidence, including willingness to pay and operator/support capacity. Existing pilot data describes author rehearsal, not actual learning results.
- [x] Prepare [draft logical data model](PLAT-DATA-MODEL-2026-001.md), including ownership, release/versioning, subscription/access and private learning records.
- [ ] Review and accept the logical model and clarify lifecycle/ingestion decisions; preserve user access/export/delete rights when subscriptions lapse.
- [ ] Define release-pinned note read/search and related-practice lookup, direct access authorization, supersession/revocation behavior and consultation vs unaided study semantics. Preserve exact session/card reveal/position; no new service or separate CMS.
- [ ] Define REST/API and external integration contracts, billing/entitlement state transitions, retries/idempotency/reconciliation and authentication/provider strategy.
- [ ] Verify technology versions, accessibility and deployment options; agree costs, service/recovery targets and test approach, record explicit ADRs for material decisions.
- [ ] Design candidate and minimum operator UX; review learning/review scheduling, mock self-assessment and content revision policy.
- [ ] Approve privacy, security, threat/data flow, retention/export, incident/support and operational policies; no real learner data/secrets in the public repo.
- [ ] Reconcile M01 trial findings and M02 content scope changes; develop tasks with acceptance tests. Record exact owner decision and D01 build go/no-go before scaffolding.
- [ ] M05-EA separately: full M01 + M02 + M05 accepted, verified production/commercial/payment/legal readiness and explicit activation; no marketing as complete curriculum until M06.

On 2026-12-19 the product owner responded "All good. Approved let’s proceed" to the draft Module 1.02 inventory and platform spec v0.1, accepting the MVP planning direction and authorizing detailed domain/data modelling. The [domain and logical data model v0.2](PLAT-DATA-MODEL-2026-001.md) now includes contextual notes and is ready for review. The owner accepted the notes-first learning direction on 2026-12-19; the portal will serve canonical notes and their associated flashcards. No implementation or schema approval is implied. Detailed boundaries, physical schema, provider choices, lifecycle policies, numerical targets and D01 build go/no-go remain open. Next review the logical data model, then API/integration design and ADRs. No application code has been created.
