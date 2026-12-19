# PLATFORM-DIRECTION-001 — Web portal technology direction

| Field | Value |
|---|---|
| Revision | 1.1 |
| Status | Product owner approved technology direction; detailed implementation and build authorization pending M05-D01 |
| Decision date | 2026-12-19 |
| Owner | Zaratech |
| Milestone | M05-D01 |
| Governing requirements | [PRODUCT-SPEC-001 v1.1](../specifications/PRODUCT-SPEC-001.md), [MILESTONE-PLAN-001 v1.1](MILESTONE-PLAN-001.md) |

## 1. Decision and limits

Following the discussion of the proposed portal stack, the product owner responded "Approved". Record the chosen direction for the human-focused, subscription-based interview preparation product. The earlier agent-audience discussion was explicitly dropped: no agent-customer API, skill packages, agent curriculum or agent evaluation product is included. Internal development tooling and optional future AI-assisted learning for humans are distinct from an agent audience.

Favor technologies familiar to the product owner, a small deployable system and canonical content reuse. This is a planning decision, not approval of exact dependency versions, a completed architecture specification, a platform build, a paid launch or any M01 review outcome. M05-D01 definition is authorized by the owner’s conditional M01 development acceptance (2026-12-19); build still requires its own explicit D01 decision. Detailed requirements, compatibility and trade-offs must be reviewed then; update this direction explicitly if findings require a change.

## 2. Preferred technology stack

**2026-12-19 sandbox direction:** The owner confirmed South Africa as the future merchant entity country and agreed to Paystack as the proposed test-mode recurring billing integration. See the [consolidated build spec](../specifications/platform/PLAT-BUILD-2026-001.md) and [ADR-001](../adr/ADR-001-mvp-platform-architecture.md). No merchant account activation, payment credentials, pricing, production integration or live approval is implied.

| Area | Preferred direction |
|---|---|
| Candidate web application | React, TypeScript, Vite, Material UI (MUI); responsive browser experience |
| Server state and forms | TanStack Query; React Hook Form and Zod |
| Backend | Kotlin, Spring Boot; target Java 25 subject to supported dependency/runtime verification |
| API contract | REST and OpenAPI |
| Relational storage | PostgreSQL, Spring Data JPA/Hibernate, Flyway migrations |
| Authentication and authorization | OpenID Connect identity provider and Spring Security; provider not selected; server-side ownership/entitlement enforcement |
| Billing | Paystack test-mode hosted checkout and subscription adapter accepted as sandbox direction; production provider/commercial policy not selected |
| Packaging and delivery | Docker; GitHub Actions CI/CD |
| Testing | JUnit, Testcontainers, Vitest, Playwright |
| Observability | Spring Boot Actuator and OpenTelemetry |

All entries are technology families, not pinned versions or verified integrations. Java 25 is the target, not yet an execution result; Java 21 is a possible fallback if compatibility or operating constraints require an explicitly reviewed change. Validate supported releases, security updates, licensing, local and CI build compatibility, accessibility, deployment and operational costs at D01. Do not copy platform runtime choices into the syllabus's Java 21/25 and Kotlin evidence claims.

## 3. Architecture direction

One React web application plus one Spring Boot modular monolith. Keep domain boundaries clear so that independent services can be considered later if a measured need warrants it. PostgreSQL is the initial relational store; the detailed schema and physical separation/isolation are design decisions, not finalized here.

Illustrative business modules (names are not yet final bounded contexts):

- Identity and access; subscriptions and billing.
- Curriculum and canonical content publishing; flashcards and review; learning plans.
- Private STAR story bank; practical exercises; mock interviews.
- Progress and competency feedback; content administration.

Use the existing versioned Git curriculum as the authoritative source. Publish only an eligible reviewed release manifest, validate ingestion, preserve stable objective/card/revision references, record scope, and support rollback. The serving database may materialize released content for navigation and study; it is not a competing answer bank. Keep learner stories, attempts, competency observations, identities, billing references and secrets outside public Git. The backend must enforce authorization and access entitlements independently of the UI. Never store raw payment-card data in the application. Detailed security, privacy, tenancy/ownership, audit, billing lifecycle and recovery design remain pending.

Avoid premature distributed infrastructure: no independently deployed microservices, Kubernetes, Kafka, Redis or separate search cluster in the MVP by default. Revisit only with evidence and explicit architectural decisions. Use the approved product requirements for accessible, responsive learner journeys; native apps are deferred. Deployment provider and concrete topology are open.

## 4. Repository organization

Keep the existing repository and content contracts. Proposed additions at the authorized platform implementation stage:

```text
Engineering-Interview-Mastery/
├── apps/
│   ├── web-portal/
│   └── api/
├── curriculum/
├── cards/
├── scenarios/
├── coverage/
├── schemas/
├── exports/
├── tools/
├── tests/
├── infrastructure/
├── docs/
│   ├── product/
│   ├── framework/
│   ├── planning/
│   ├── specifications/
│   ├── architecture/
│   └── adr/
└── .github/
    └── workflows/
```

This is a future logical layout, not a scaffold. Decide build boundaries, source visibility/rights, licensing and deployment-secret management before implementation/publication. Repository visibility remains unchanged. Existing content, stable IDs, release checks and commit discipline continue to apply.

## 5. Decisions to close during M05-D01

| Decision | Evidence / required next step |
|---|---|
| Implementation spec and business case | Use accepted M01 evidence, prospective learner needs, product scope and investment/operating assumptions; re-evaluate with M02 feedback. |
| Domain and data model | Define ownership, lifecycle, versioning, content release and learner-record separation; privacy, data deletion/export and isolation tests. |
| API and integration architecture | Design API contracts, identity integration, entitlement enforcement and release ingestion; consider alternatives and failure modes. |
| Technology ADRs | Verify compatibility of Kotlin/Spring Boot/JDK and frontend/build/test toolchain, supported releases, dependencies/licensing and deployment. Record material decisions and alternatives. |
| Identity and payment provider | Evaluate managed OIDC versus Keycloak and approved subscription vendors; verify supported markets, commercial obligations, costs, failure/reconciliation and access lifecycle. No vendor selected. |
| User experience | Review learner/admin journeys, responsive layouts, accessibility, review scheduling algorithm, study plans and evidence-linked progress. |
| Security, privacy, operations | Threat/data handling, identity/publishing/billing boundaries, hosting, backups, recovery, telemetry, support, cost targets and production readiness. |
| Implementation tasks | Trace reviewable tasks and acceptance evidence to M05 deliverables and the product requirements. Obtain explicit D01 build approval before starting implementation. |

Commercial release remains separately gated: M05-EA requires accepted M02 first-pillar content, M05 MVP, approved commercial terms/providers/licensing, production readiness and an explicit owner go/no-go. M06 still requires the complete programme and full launch acceptance. No date, price, provider, actual market demand or software implementation is asserted by this decision.
