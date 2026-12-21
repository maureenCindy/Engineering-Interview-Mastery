# ADR-002 — Free-tier owner-only staging architecture

| Field | Value |
|---|---|
| Status | Accepted scope/technology direction by product owner |
| Date | 2026-12-21 |
| Owning spec | PLAT-BUILD-2026-001 P05.1 / M05-D04–D05 |
| Related | ADR-001; M05 platform-first decision; P03.3 and P04.1 local evidence |

## Decision

The owner approved a $0-base-cost private MVP review deployment: Render Hobby single Free Docker web service (Frankfurt), Neon Free PostgreSQL, and dedicated Auth0 Free tenant. Serve React and Kotlin/Spring Boot in one origin and one container, retain PostgreSQL/Flyway, and preserve local Keycloak. Do not create paid resources or use live billing. Allow only explicitly invited synthetic Auth0 database identities, no general signup, no operator APIs, no production profile. The server verifies TLS hostname/certificate for a dedicated direct Neon endpoint. Render's public URL serves a login shell; access restriction is at application/IdP level.

## Why / alternatives

Render Free Postgres expires after 30 days and has no managed backups, so it does not suit extended persistence testing. Running a second free web service for Keycloak shares instance-hour quotas and adds memory pressure; hosted OIDC keeps application authentication standards-based. Same-origin packaging avoids cross-origin cookie and CSRF complexity. Free-tier sleep, memory/CPU limits and no durable filesystem are accepted for private low-volume testing, not a promise of production operation. No commercial provider or price decision changes.

## Implications and gates

Use a dedicated staging startup boundary (no loopback weakening), exact trusted pinned draft fixture, confidential client and explicit invitation subjects; prevent reactivation of revoked fixture state or ingestion of actual release data into this environment. Initial draft pointer activation is narrowly scoped to the pristine isolated staging fixture and audited with a non-active system actor. It is not promotion/approval. Manual deploy from reviewed commit to avoid unintentional rollout. All credential values stay in provider environment/secret interfaces. Actual Docker/host, secure OIDC, TLS DB, quota and resilience tests, independent security and accessibility review, backup/replay and production identity/operator lifecycle remain open until observed. Detailed [setup and acceptance runbook](../../deploy/README.md). No live charges or external learner signup authorized.
