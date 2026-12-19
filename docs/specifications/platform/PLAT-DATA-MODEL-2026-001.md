# PLAT-DATA-MODEL-2026-001 — MVP domain and logical data model

| Field | Value |
|---|---|
| Status | Logical model accepted as refined by consolidated build specification; physical migrations not yet implemented |
| Revision | 0.2 |
| Date | 2026-12-19 |
| Owning spec | [PLAT-IMPL-SPEC-2026-001](PLAT-IMPL-SPEC-2026-001.md) |
| Milestone | M05-D01; supports M05-D02–D07 |
| Governing contracts | [PRODUCT-SPEC-001 v1.3](../PRODUCT-SPEC-001.md), [COMPETENCY-001](../../framework/COMPETENCY-001.md), [COVERAGE-001](../../planning/COVERAGE-001.md) |

See the [consolidated build specification](PLAT-BUILD-2026-001.md) for proposed exact session/item state, ownership, payment facts and scheduler/ingestion refinements. The owner approved the refined model for non-commercial development; migration implementation and verification remain outstanding.

## 1. Design decisions proposed for review

Build a modular monolith with one PostgreSQL database and explicit domain ownership. Start with individual accounts and one subscription offer granting access to currently eligible published premium content; recurring price/currency/terms and provider remain open. Do not introduce organization/tenant hierarchies, per-pillar paid tiers, role-based commercial plans, policy engines, AI-agent accounts, event streaming or separate databases in the MVP. Enforce entitlement and ownership on the server; private data must not enter public Git. Keep boundaries explicit so different subscription scopes, content tracks or learning modes can evolve later without migrating identity and learner evidence together.

Use opaque application-generated IDs for account-owned records and immutable composite stable-ID/revision keys for content. Natural provider identifiers are scoped by provider/issuer, not relied upon as internal IDs. Use UTC instants for persisted events/deadlines; a learner's chosen time zone affects scheduling/display, not billing validity. Table names and columns below are logical, not final SQL.

## 2. Domain ownership and relationships

```mermaid
flowchart LR
  A[Account and Identity] --> B[Subscription and Entitlement]
  A --> S[Study and Review]
  A --> P[STAR and Practice]
  C[Canonical Content and Publishing] --> S
  C --> P
  B --> S
  B --> P
  S --> F[Progress and Feedback]
  P --> F
  C --> F
```

Arrows indicate dependencies/consumption, not unrestricted cross-module writes. Account and identity owns learner identity and operator grants. Billing owns subscription/payment lifecycle; a computed commercial entitlement is not an authorization role. Content owns released revisions and publication. Study and practice own separate learner records. Feedback is an initial query/read model over the other modules, not a second persistent scoring system. Use module-facing contracts and transaction boundaries; no hidden repository writes into another module.

## 3. Logical relational model

### 3.1 Account and identity

| Record | Key and essential attributes | Constraints / lifecycle |
|---|---|---|
| Account | account_id PK; display_name, optional contact email, locale/timezone, lifecycle, created_at, version | ACTIVE / SUSPENDED / DELETION_PENDING / DELETED (tombstone only if necessary); contact email is not login identity. No password hashes or provider secrets. |
| ExternalIdentity | identity_id PK; account_id FK, issuer, subject, linked_at | unique (issuer, subject); verify exact trusted issuer and token subject; one account may have more than one linked identity only under deliberate verified linking; no merge by unverified email. |
| OperatorGrant | grant_id PK; account_id FK, permission, granted/revoked timestamps and grantor reference | Candidate has no operator privilege by default. Explicit least-privilege publishing permission; grant/revoke independently of subscription/target level; no automatic access to private learner records. |
| LearnerProfile | account_id PK/FK; target_level, preferred_study_pace, preferences, updated_at, version | SENIOR / STAFF / PRINCIPAL is the learner's selected aspiration, not an access role or competency result. Changing it never relabels old reviews/sessions. |

### 3.2 Subscription and entitlement

| Record | Key and essential attributes | Constraints / lifecycle |
|---|---|---|
| SubscriptionOfferVersion | (offer_id, revision) PK; title, currency, price_minor_units, interval, terms_revision, offer status, provider price reference | One current saleable offer initially; immutable terms and price at checkout; deactivate for new purchases without rewriting existing subscription history. No numeric price prescribed. |
| CheckoutRequest | checkout_id PK; account_id, offer revision FK, client_request_key, provider session reference, status, expiry | unique (account_id, client_request_key); unique provider/session when present; idempotent create/reconcile and bind session to intended account/offer. Expired/abandoned checkout never grants access. |
| Subscription | subscription_id PK; account_id FK, offer revision FK, provider namespace/customer/subscription refs, lifecycle, paid_access_from/until, renewal/cancel flag, reconciliation marker, version | Unique provider subscription reference in namespace. Enforce at most one current commercial subscription per account for MVP, with historical rows retained. No success from a browser redirect. Provider-specific statuses map to internal access rule; preserve explicit temporal boundary. |
| BillingEvent | (provider_namespace, provider_event_id) PK; received_at, relevant object refs, verified normalized event type/state, processing outcome, processed_at; redacted correlation/error | Unique event prevents duplicate effects; verify provenance before processing; minimize retained payload, do not store card details or unnecessary addresses; use ledger + reconciliation for eventual recovery. Invoice/payment history can use provider-hosted account billing link (do not duplicate entire billing system). |

Proposed subscription states: PENDING, ACTIVE, PAST_DUE, CANCELLED, EXPIRED. State alone is insufficient for entitlement: check authenticated active account, verified paid interval, approved failure/grace/refund/cancellation policy and current publish eligibility on each gated operation. A scheduled cancellation may keep the verified already-paid interval valid under the approved terms; do not hard-code this policy before review. Ineligible/unknown/unverified state fails closed for premium access; account/billing/data-rights routes remain independently available. No separate entitlement table initially; derived access decision can later support more granular grants. Evaluate provider events by reconciled authoritative subscription state (not delivery order or event timestamp alone); duplicate, delayed or out-of-order events must not extend/restore access incorrectly. Transactionally write normalized event outcome and subscription state; retry pending processing and reconcile ambiguous failures. An account's learning history survives lapse/resubscription.

### 3.3 Canonical content and publishing

| Record | Key and essential attributes | Constraints / lifecycle |
|---|---|---|
| SyllabusBaseline | baseline_id/version PK; digest and catalogue metadata | Frozen version, no in-place overwrite. |
| Module | module_id stable key within baseline; pillar_id/code, order, title, outcome | Baseline-qualified module ID, maintain ordered catalogue; later supplemental tracks use explicit scope rather than pretending to be baseline modules. |
| ObjectiveRevision | (baseline, objective_id, revision) PK; module FK, source clause refs, statement, dimension/scope, reviewed status/digest | Immutable projection of approved canonical inventory. |
| LearningArtifactRevision | (artifact_id, revision) PK; module/baseline, type (learning note/card/practical/story prompt/mock guide/design), evidence_mode, payload_schema_version, payload, digest, review provenance | Materialize reviewed authored payload (notes: contextual sections/examples/references; assessments: prompt/answer/rubric/anchors/indicators); preserve type-specific fields in versioned structured payload (e.g. JSONB). Git remains source; no portal editing of answer text. Supplemental/non-counting type scope explicit. |
| ArtifactObjectiveLink | (artifact_id, artifact_rev, objective_id, objective_rev, indicator_id, dimension, scope) composite identity, baseline/approval metadata | Derived validated projection of canonical mappings; compatible exact revisions, indicator IDs local to artifact revision. Non-counting companions may be included with no coverage credit. |
| NoteObjectiveTeachingLink | (note_id, note_rev, objective_id, objective_rev, section_key, scope) composite identity, baseline and review provenance | Separate typed projection of approved note teaching links; note subtype required; exact eligible same-release objective and note revisions, no assessment indicator or role-evidence credit. Derive bidirectional note/card related-practice view from shared objective revisions/scope and reviewed semantic relationship eligibility; never duplicate editable link truth. |
| ContentRelease | release_id PK; manifest_id/version + digest unique, source_commit, baseline, validation/publisher decision, scope/limitations, status, created_at | Import into staging; eligibility validates manifest/hash, current approval metadata, source/mappings and release policy. READY / REVOKED status independent of active display pointer. Same stable ID/revision with different content digest is rejected, not overwritten. |
| ReleaseModule / ReleaseObjective / ReleaseArtifact | release_id + exact respective revision/member key | Explicit release membership including exact module metadata, approved objective inventory revision and artifacts. FKs prevent dangling references; mapping graph is constrained to included eligible versions. No partially imported manifest becomes visible. |
| Publication | channel_id PK (single portal channel initially); active_release_id FK, version | One active pointer; atomic swap under compare-and-set version/transaction and append audit event. Rollback rechecks eligibility; no revoked release resurrection. |
| PublicationAudit | event_id PK; previous/new release, action, operator ref, timestamp, reason, request key | Append-only audit attribution for authorized publish, rollback/revocation; no private learner responses. |

Supported catalogue scope, separate approved teaching/assessment coverage reports, contextual card linkage and exact note/card revisions come from the current approved release/manifest and canonical validator results, not from counting viewed cards. Reject malformed manifests, invalid scope, inconsistent versions, unapproved or revoked items. The publication transaction validates the approved release and changes only the active pointer plus audit. On revocation/critical defect, deny new delivery of affected content immediately; fallback only to an eligible release, otherwise unavailable. Retain content identity/revision metadata and eligibility state for historical attempts; restricted retired text must not be served as current content or exposed through old revision lookup URLs. A corrected revision does not rewrite prior learner evidence. Note and assessment relationships are part of the exact release membership; validate teaching scope, relevance and required complete linkage according to canonical review and manifest. Only eligible release-scoped notes are served, including direct note URL/API access; no draft/withdrawn/expired entitlement bypass via card links, search, history or cached content. During early development use synthetic release fixtures; D04–D06 and M02 acceptance remain gates before paid release.

### 3.4 Study and review

| Record | Key and essential attributes | Constraints / lifecycle |
|---|---|---|
| StudyPlan | plan_id PK; account_id FK, target_level at creation/current target, state, pace/preferences, dates, version | One active plan per account at MVP; editable or archive; module selection stored separately as StudyPlanModule (plan_id,module_id,order). Plans depend on current release availability. |
| Bookmark | (account_id, artifact_id) PK; created_at | Stable identity bookmark, visible if available; indicate withdrawn/unpublished, not a route around entitlement. |
| CardReviewState | (account_id, artifact_id) PK; last_reviewed_revision FK, due_at, state, scheduler_version, scheduler_state, version | One schedule row per stable card, not per revision. Derive due list from active release + account access; revised card flagged for review per documented policy; do not transfer competency credit. |
| ReviewAttempt | attempt_id PK; account_id, artifact_id/revision FK, release_id, target_level_at_attempt, attempt time, recall/self-rating, assisted-study indicator, scheduler_version, request_key | Unique (account_id, request_key); pin exact delivered artifact and release membership; immutable review event except authorized deletion. Update scheduler state transactionally with event and concurrency check; retry same key returns same result or rejects different payload. No arbitrary response text required for recall. |

A contextual note consultation retains exact card revision, release, reveal state and queue/session position. The MVP can keep transient navigation context in the client and use existing study state to resume; no per-note private record is necessary by default. A learner reading a note never creates a ReviewAttempt or CriterionObservation. If a card is attempted with note assistance, record assistance separately from unaided self-recall when a review is deliberately submitted; does not imply independent mastery. Re-validate membership and entitlement on return, and explicitly handle unavailable or withdrawn revisions without silently substituting content. Shared course notes are not private learner-authored reflections.

A proposed minimal revision rule is to mark changed substantive revisions due for re-learning while retaining past attempts; unchanged exact revision does not reset merely because a release is republished. Retired/unavailable items are excluded from actionable due queue without deleting history. Rollback must re-evaluate due/seen state against the restored exact revision; never copy prior evidence to another revision. The scheduling algorithm, eligible rating commands, version migration and timezone behavior are decisions before implementation. Review attempts are personal study engagement, not competency evidence. Progress derives attempted/reviewed/due counts against the explicitly selected currently published scope; unavailable content and omitted modules disclosed.

### 3.5 Private STAR/practical and guided mock feedback

| Record | Key and essential attributes | Constraints / lifecycle |
|---|---|---|
| StarStory | story_id PK; account_id FK, optional story prompt artifact/revision, title, situation, task, action, result, evidence note, reflection, state, timestamps, version | User-authored private editable draft; distinguish unknown/unverified outcomes; no automatic sharing. Allow export and delete. Do not require confidential evidence, upload or employer identifiers. |
| PracticeSession | session_id PK; account_id FK, kind (PRACTICAL / MOCK / DESIGN), optional guide artifact/revision, release_id, role_at_start, state, start/pause/end times, version | STARTED / PAUSED / COMPLETED / ABANDONED; exact session scope and immutable target captured at start, no assertion about observed interview behavior when self-practiced. |
| PracticeItem | item_id PK; session_id + account_id bound ownership, sequence, artifact_id/revision FK, artifact evidence mode, status, optional own observation/reflection, timing | unique session/sequence; content membership pinned to session release; distinguish reference from learner-produced data; no arbitrary code execution or file uploads required. |
| CriterionObservation | observation_id PK; practice_item_id and account_id ownership, indicated dimension, indicator ID where applicable, rubric version, evidence mode/source, ordinal label, evidence note/gaps/uncertainty, next action | Applicable dimensions only; labels Not observed, Developing, Advanced, Senior, Staff, Principal defined in COMPETENCY-001. Non-applicable is a prompt designation, not a rating; self-assessment explicitly labeled and cannot assert independent evidence. No aggregate score. |

A mock pins the guide and included ordered practice items/revisions at start. A publication change never silently substitutes questions mid-session. If a revision is withdrawn or entitlement lapses, gate subsequent premium text delivery and clearly explain interruption; keep personal record access/export/delete feasible. Personal learner reflections remain private (distinct from canonical shared learning notes); do not use them for unrelated assessment products, AI training or automatic employer reporting. Progress and evidence-linked next actions can be computed from study state and applicable observations rather than a new readiness-score table or recommendation engine. Personal attempts and observations can be deleted; foreign keys do not make retention of private answers mandatory.

## 4. Integrity, ownership and scalability requirements

- All private records carry or inherit account ownership. Prefer FK-consistent owner checks (e.g. session/item composite owner key) and ownership-aware queries; never trust account IDs supplied by a client. Explicit permissions check admin publication; test ID substitution, two-account isolation, direct API and historical-content access. Operator permissions do not grant learner data access.
- Separate access control (identity/operator permission), commercial entitlement (verified subscription/access interval) and learner target/observed competency. Gate new premium content/attempt initiation at server; allow authenticated subject to manage account, billing and rights after lapse. Suspended/deleted account handling and any legal retention exceptions need reviewed policy.
- Use transaction boundaries for immutable release import validation/publication, verified billing event reconciliation, attempt-plus-schedule update and session state transitions. Explicit version/row-serialization policy avoids lost updates; deduplicate idempotency keys within account/provider and reject conflicting reuse. Keep external calls outside long-held DB locks; reconcile ambiguous external outcomes.
- Candidate query patterns: current release/module listing and search, course/note/card details and release-scoped related-practice queries, due reviews by account/time, bookmarks, session/history and billing lookup. Proposed indexes on release membership, module/artifact ordering, (account_id, due_at, artifact_id), (account_id, created_at, attempt_id), (account_id, status), and unique provider references. Cursor pagination on stable ordering for long histories. Index per measured query plan; PostgreSQL search initially, no dedicated search service by default. Avoid per-learner copies of shared question content, unbounded list queries and N+1 retrieval.
- Extensibility: stable module/objective/artifact IDs, immutable versioned content and schema contract; additional modules/roles of content or offer versions do not require one new learner table per pillar. One active portal release/offer is a deliberate MVP limit, not a claim that organizations or arbitrary access bundles are supported.
- Data lifecycle: minimal identity contact and billing metadata, export/delete workflow, account closure, retention and backup/restore behavior explicitly designed. Soft deletion alone does not satisfy deletion obligations; anonymize/minimize required financial audit residuals under reviewed policy, revoke credentials/access, remove private content and define backup expiry/restore safeguards. No raw payment-card data, token secrets or public learner evidence; logging/telemetry excludes story text and provider payloads. Provider details, time limits, legal retention and market scope are not decided here.

## 5. Representative design acceptance checks

| Check | Expected result |
|---|---|
| Account ownership | Learner A cannot read/update/delete B's plan, story, review state, attempt or session by guessing IDs; operator cannot access private answers by default. |
| Identity and subscription | Same unverified email across two issuers does not merge accounts; checkout redirect grants nothing. Verified repeated and out-of-order event processing yields reconciled state once; lapse gates premium content but preserves data rights; renewal resumes history. |
| Publication | Reject malformed/draft/stale or changed-digest artifact at existing ID/rev; import interruption never changes active release. Authorized pointer swap is atomic, rollback/revocation preserves history and rejects revoked content; two channels not required. |
| Contextual study | Published note shows correct release revision; links to all relevant eligible cards, consult note from an active card then return without unintended reveal, review event or position loss. Reject missing/stale/revoked/mismatched note relationships and unauthorized direct retrieval; link reading cannot become recall/competency evidence. |
| Revision and concurrency | Review replay with same request key records one attempt/next-due update; concurrent review conflict handled without lost state. New revision triggers explicit relearn behavior while older attempt remains attributed; withdrawn item leaves due queue. |
| Practice/feedback | Session pins release/artifact/role; partial session resumes if eligible; changed target does not relabel old evidence; Not observed distinct from nonapplicable and no aggregate readiness score. |
| Data rights and recovery | Synthetic learner export/deletion and controlled restore verify owner isolation, data minimization, required retained billing records and deletion replay; no private records in Git/logs. |

These are test requirements, not executed validation. Final SQL schema, exact indexes, API contracts, module package names, technology version checks, payment and identity provider, scheduler, commercial policies and operations targets remain open until D01 decisions. Do not scaffold applications or migrations solely on this draft.

## 6. Decisions requested

1. Approve single-account, one-offer subscription model and derived premium entitlement (not a general enterprise IAM/entitlement engine).
2. Approve immutable canonical release projection with a single active portal publication pointer, exact revision links and distinct teaching vs assessment relationships; contextual notes use the same content/publishing domain.
3. Approve private study/STAR/practice records, minimal typed observations, no readiness score, no code execution/uploads or sharing in MVP.
4. Approve the six domain boundaries and logical record design as input to API/integration modelling. Final lifecycle policies, retention/provider choice, physical schema and D01 build decision still require separate approval.
