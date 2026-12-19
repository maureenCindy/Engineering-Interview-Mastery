# ADR-001 — Web learning platform architecture and integration boundary

| Field | Value |
|---|---|
| Status | Accepted for isolated non-commercial development (M05-D01, 2026-12-19); compatibility proof pending |
| Date | 2026-12-19 |
| Owning spec | [PLAT-BUILD-2026-001](../specifications/platform/PLAT-BUILD-2026-001.md) |
| Context | [Approved technology direction](../planning/PLATFORM-DIRECTION-001.md), platform-first development decision |

## Decision

Use one same-origin React SPA/static deployment and one Kotlin Spring Boot MVC modular monolith with PostgreSQL/Flyway and REST/OpenAPI, independent content vs private-state domains. Node 24 LTS and JVM 25 target with pinned wrappers/lockfiles and supported patch releases; prefer Spring Boot 4.0 line, compatible Kotlin 2.2+ plugin aligned to Boot dependency management, Gradle 9.x supporting JDK 25 (9.1 or later), PostgreSQL 18 or supported 17 with exact major chosen in P01.1. Pin/test all exact versions at P01.1; no version discovered on a docs page is a proven combination. Existing content Python tooling remains.

Authentication via server-side OIDC session/cookie with CSRF, local Keycloak in test only (no production vendor commitment), external provider-issued identities, separate operator grants. Hosted subscription lifecycle via Paystack sandbox behind a narrow adapter with deterministic fake for local tests; South African merchant entity confirmed, owner agreed Paystack recommendation; no production access, live payment or merchant onboarding implied. One current subscription and derived verified paid interval; no client/commercial grant bypass. Immutable manifest/release importer from canonical Git with production trust/approval enforcement; isolated test fixture path for existing drafts. Review scheduler fixed-interval-v1, no ML/auto-competency claim.

## Alternatives and consequences

- Existing offline packs remain useful and cheap; not sufficient for testing interactive private learning/subscriptions. Generic LMS could lower application effort but must support release and evidence semantics; custom thin modular app is a reversible test investment, not demand validation.
- Microservices, message broker, Redis/search cluster add deployment coordination and cost absent demonstrated need. One transaction-capable storage, separate package boundaries and indexed relational search are simpler. Monolith risks coupling: module boundary tests and documented transaction/ownership interfaces. Scale only from measured bottlenecks.
- Browser-held OAuth tokens increase client security complexity; same-origin server-side OIDC session avoids browser token persistence, but requires CSRF/session store and deployment routing. In-process dev sessions are not evidence of durable shared deployment. Keycloak test realm gives realistic OIDC, but shared test/production service must use secure configuration and appropriate operational support.
- Paystack provides South African card recurring plans, hosted checkout/manage and a test mode; provider handles collection schedule, app owns entitlements and reconciliation. Peach Payments offers hosted sandbox checkout and is a fallback candidate if eligibility/contracts or test limitations block Paystack, not selected; custom recurring-charge scheduling adds duplicate-charge/recovery concerns. Stripe merchant eligibility varies by country and extended network; do not assume standard Stripe subscriptions available for SA entity. Validate merchant eligibility and account settings before production selection, and pricing/terms separately. No commercial provider contract assumed. No fake-provider result counts as actual sandbox acceptance.

## Evidence and verification gate (checked 2026-12-19)

- [Spring Boot 4.0 system/build requirements](https://docs.spring.io/spring-boot/4.0/system-requirements.html) include Java 25 and Gradle 9.x; [Kotlin support](https://docs.spring.io/spring-boot/reference/features/kotlin.html) documents aligned dependency/plugin requirements; [Gradle 9.1 release notes](https://docs.gradle.org/9.1.0/release-notes.html) identify Java 25 support. Resolve actual versions and compatibility by clean compilation/tests, dependency checks and image pull; use JDK (not just JRE).
- [Node release lines](https://nodejs.org/en/about/previous-releases) lists Node 24 LTS; [Vite guide](https://vite.dev/guide/) documents Node requirements. Test exact frontend versions and supported browsers before claiming compatibility.
- [Spring Security OIDC](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/index.html), [SPA CSRF](https://docs.spring.io/spring-security/reference/7.0/servlet/exploits/csrf.html) and [Keycloak containers](https://www.keycloak.org/server/containers) inform auth decisions. Keycloak dev mode excluded from any nonlocal environment.
- [Paystack SA recurring](https://paystack.com/docs/v2/za/payments/recurring), [test mode](https://paystack.com/docs/v2/za/developer-tools/integration/test-payments), [SA rates](https://paystack.com/za/pricing), [webhook signing](https://paystack.com/docs/payments/webhooks/), [Peach sandbox](https://developer.peachpayments.com/docs/dashboard-sandbox) and [Stripe availability](https://stripe.com/global) inform candidate comparison. Test account not yet provisioned. No legal/merchant eligibility or rates guaranteed.
- Current workspace probe (2026-12-19): Java runtime 21.0.13.1, Node 24.24.0, npm 11.21.3; no javac, Docker/Podman, Gradle/Maven or PostgreSQL CLI on PATH, no JDK25 in standard JVM directory, no visible Docker socket/caches. Network restricted to permitted hosts; dependency resolution not tested or assumed. No actual compiled portal. P01.1 must verify exact toolchain using local/authorized CI environment; do not substitute Java 21, H2 or an unapproved stack due to current constraints. If blocked, ask owner for a viable build runner or explicit revised decision.

## Mitigations & revisit triggers

Keep paid integration disabled until M05-EA. If auth, provider sandbox, JDK25, supported dependency or developer environment is unavailable, report blocker and seek a scoped alternative rather than bypass. Revisit decisions on measured performance/operating cost, independent learner findings, threat model changes, provider eligibility or scope expansion. Commercial activation and formal content/portal acceptance are separate decisions.
