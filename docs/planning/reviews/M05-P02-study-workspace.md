# M05 — Personal study workspace (P02.1–P02.3 partial)

| Field | Value |
|---|---|
| Date | 2026-12-21 |
| Status | Local synthetic learner implementation verified; M05 acceptance remains open |
| Governing task | PLAT-BUILD-2026-001 P02.1–P02.3 (M05-D03/D04) |
| Content | Existing 20 notes, 26 cards, 68-module catalogue; no content approval or edit |
| Prior slice | [P01.3 governed publishing](M05-P01.3-local-content-publication.md) |

## Learner experience

- **My study**: choose all available modules or a selected set, with 1–30 cards per session (default 10). This is a session cap, not a daily goal or an inferred learning speed. Target role remains the existing profile preference.
- **Bookmarks**: save/remove notes and flashcards, revisit their active revisions. If an artifact is superseded or unavailable, display its revision change or unavailable status; do not serve old withdrawn text. Saved identifiers remain available to their owner even with no active publication.
- **Review**: show due, relearn and new counts for saved focus. “Review only” picks due and relearn; “Start study session” can include new cards. Future scheduled cards are excluded. Sessions are deliberately small, deterministic and resumable via My study. “End session” abandons unreviewed items, not previously rated reviews.
- **Mobile and desktop**: single-column workspace on narrow screens, two-column plan/bookmarks on larger screens; explicit buttons, empty/error states, current-session progress, revision-aware notices.

## Persistence and API contract

Flyway V6 adds owner-scoped plans/selected modules, bookmarks and queues/ordered queue cards, and an optional queue context on the existing study item. Canonical content remains in Git; only the verified active immutable database projection is used to display prompts or note text. Plan updates compare a version. Bookmarks are idempotent by stable artifact kind/ID, store the original saved release/revision, and are capped at 500 per owner for this MVP. Existing selections that are absent in a later release are retained explicitly and never broaden to all modules.

Local routes: GET/PUT `/api/v1/me/plan`, GET `/api/v1/study/bookmarks`, PUT/DELETE `/api/v1/study/bookmarks/{kind}/{id}`, GET/POST `/api/v1/study/queue`, POST `/api/v1/study/queue/{id}/abandon`. These intentionally refine the logical session/due routes in the governing spec for the one-active-session MVP. Existing attempt/consult/reveal/review routes accept optional `X-Study-Queue` to identify the active queued item; standalone practice remains separate. Content-dependent writes require the exact `X-Content-Release`; OIDC account resolution, CSRF and no-store responses remain in force.

The shared publication row lock precedes the learner row lock for content-dependent operations. Each queue pins its release, exact card revisions, target role, saved plan version and order. At most one active queue per account; creation uses an idempotency key. Only the current queue card can be attempted/consulted/revealed/rated in queue context. The existing review transaction records the rating, updates the exact-revision schedule and advances the queue cursor once; replay returns the same result and cannot advance twice. A release switch/revocation invalidates active queues and unfinished items in the publication transaction; finished reviews stay immutable. A plan or target-role change applies to future queues, not an existing queue.

Selection ranks due exact revisions by oldest due time then ID, changed revisions with prior review history but no exact current-revision schedule next, and never-reviewed cards last. Standalone practice remains available; the frozen queue is not silently reordered if the learner also practises a queued card separately. Scheduling remains fixed-interval-v1, not adaptive or a measure of competence.

## Executed evidence

- JDK 25 Gradle offline `test bootJar`: 9 tests passed (including 2 deterministic queue-selection cases covering due boundary, order, relearn, new, future exclusion and unavailable selected module).
- TypeScript/Vite production build and Vitest: 2 tests passed; existing bundler warnings remain non-blocking.
- Real PostgreSQL and Keycloak OIDC, Chromium via Playwright `npm run test:learner`: fresh installation and V5→V6 upgrade preserving existing review rows. Real test verified stale plan version/unknown module rejection, empty due-only start, duplicate bookmark/create retry, one active queue, exact role/scope, resume after reload, queue-context ownership and wrong-card denial, concurrent identical review replay with exactly one completion, explicit abandonment, publication invalidation, no bookmarked text during revocation, and previous publication/progress checks.
- Viewports 1280, 360 and 320 CSS px checked for horizontal overflow; inspected new workspace at 1280 and 360.
- Restarted against the same DB without bundle/manifest paths: plan, both bookmarks, invalidated queue state and prior reviews remained present. Previously staged releases re-imported idempotently. Negative bundle tests still rejected untrusted digest, tampering and forged approval without modifying publication/review baseline.
- Bootstrap and coverage structural checks and Python regression suite run; provisional coverage unchanged. The development content remains unapproved for a learner release.

## Remaining work and boundaries

- No true superseding artifact revision was imported for the E2E test; changed-revision priority was unit-tested, release invalidation was real. More queue sizes, selection/page/search scale, long-lived sessions and multi-device UX/accessibility should be independently tested.
- Current queue UI resumes from My study after review, rather than automatically jumping to the next card. Only current/latest queue state (not an archive of all sessions) is exposed in this slice. Reminders and richer learning plans are not implemented.
- Private STAR workspace, practical and guided mock, richer progress/gap report, account export/deletion, provider-backed entitlements and private staging are subsequent work. No real user data, production auth, sharing, live payments, independent competency judgment, complete syllabus coverage, or M05/EA acceptance.
