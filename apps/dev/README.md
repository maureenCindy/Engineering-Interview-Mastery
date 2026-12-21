# Persistent learner mode (isolated local development)

**Do not expose these services to a network or use real learner data.** The API rejects production profiles, non-loopback binding, non-loopback PostgreSQL URLs and non-loopback OIDC issuers. The ordinary anonymous preview still runs without these dependencies when learner mode is disabled; it does not save progress. When learner mode is enabled, the draft catalogue, notes and cards require a validated OIDC session. Local operator grants and publication are implemented. An isolated, optional subscription simulator and server-side entitlement gate are available; production registration and actual Paystack integration remain disabled.

## Data ownership

* **Git:** canonical syllabus/objectives in `curriculum/`, learning notes in `notes/`, rich flashcards in `cards/`, scenarios in `scenarios/`, mappings in `coverage/`; revisions and approvals. Never store private learner records in Git.
* **Release envelope:** deterministic manifest, validation report, exact original note/card bytes, catalogue and teaching-link projection. The development envelope is bound to the original pinned snapshot; the approved profile requires complete approved scope and a checked-in approval reference. Manifest trust is configured independently by a maintainer; draft content cannot be promoted simply by relabelling it.
* **PostgreSQL:** isolated identity mapping (OIDC issuer+subject, not password or email), target role and version, open practice item and timestamps, assistance flag, immutable review events, fixed-interval scheduling state and due times. Progress totals are derived from actual data, not views or self-reported competency. V1/V2 define learner state; V3–V5 add immutable release/artifact membership, teaching links, pointer/audit, attribution and interrupted-item invalidation. The active catalogue/notes/cards come from PostgreSQL, not a file. Exact unchanged card revisions retain schedules across releases; completed evidence remains. No alternate editable content bank.
* **Keycloak:** local test identity provider owns passwords and login. Server-side OAuth2 authorization-code flow uses PKCE, session fixation protection and CSRF for unsafe commands. No access/refresh token in browser storage. Logout terminates the application session; provider-wide sign-out and shared durable session infrastructure are later tasks.

## Start the development stack

Use PostgreSQL 18 (verified 18.7), JDK 25 (Temurin 25.0.5.1), Keycloak 26.8.3, Node 24/npm 11, Python and Git. Install these from trusted distribution sources. Set up an empty disposable database with a dedicated synthetic account and password. Bind PostgreSQL to `127.0.0.1` port 55432. Never point this configuration at a real database.

Set the two **synthetic** test passwords (12+ characters) in your local shell, not in source. From repo root, generate the realm in the Keycloak installation's ignored data/import directory:

```sh
python apps/dev/generate_test_realm.py > "$KEYCLOAK_HOME/data/import/eim-test-realm.json"
"$KEYCLOAK_HOME/bin/kc.sh" start-dev --http-host=127.0.0.1 --http-port=8180 \
  --hostname=http://127.0.0.1:8180 --import-realm
```

The realm generator reads `EIM_TEST_PASSWORD_A` and `EIM_TEST_PASSWORD_B`. It provisions two synthetic users `learner-a` and `learner-b`; public registration is disabled. Keep generated realm files and IdP data out of Git and delete them after testing. A fresh realm is required if credentials change; Keycloak does not overwrite an existing imported realm. The Keycloak dev database is for test identities only, separate from the app PostgreSQL database.

In a second terminal (with `JAVA_HOME` set to JDK25), export `EIM_LEARNER_DB_PASSWORD` from your local secret and run:

```sh
python -m pip install -r requirements-dev.txt
python tools/export_content_release.py --profile DEV_FIXTURE --with-practice --version dev-practice-2026-12-21 \
  --output apps/api/generated/dev-release.json
# Copy the printed Manifest SHA-256 from the independently checked export.
export EIM_DEV_MANIFEST='<verified manifest digest>'
cd apps/api
./gradlew test bootJar
java -jar build/libs/engineering-interview-mastery-api-0.1.0-SNAPSHOT.jar \
  --spring.profiles.active=local \
  --eim.content.bundles="$PWD/generated/dev-release.json" \
  --eim.content.trusted-manifests="$EIM_DEV_MANIFEST" \
  --eim.learner.enabled=true \
  --eim.learner.jdbc-url=jdbc:postgresql://127.0.0.1:55432/eim_test \
  --eim.learner.db-user=eim_test \
  --eim.learner.oidc-issuer=http://127.0.0.1:8180/realms/eim-test \
  --eim.learner.oidc-client-id=eim-web
```

The opt-in `--with-practice` switch binds the six existing Module 1.01 companion files to the manifest while preserving the exact note/card snapshot digest. Use a **new version label** when adding companions to a previously staged release; do not overwrite its immutable manifest. Older releases without companions still work for study, but Labs & mocks is unavailable. The pack is draft-only and never authorizes an approved release.

The browser origin defaults to the Vite dev server at port 5173. In a third terminal from the repo root:

```sh
cd apps/web-portal
npm ci
npm run dev
```

Open <http://127.0.0.1:5173> on the same computer. The browser redirects to the local identity provider; sign in using synthetic credentials. Initially **no release is active**. Staging never publishes automatically.

### Grant publishing permission and publish

A separate trusted database administrator must grant the exact OIDC issuer and subject. For a fresh realm the generated learner A UUID is deterministic:

```sh
SUBJECT="$(python -c 'import uuid; print(uuid.uuid5(uuid.NAMESPACE_URL,"https://example.invalid/eim-test/learner-a"))')"
psql "host=127.0.0.1 port=55432 dbname=eim_test user=eim_test" \
  -v issuer=http://127.0.0.1:8180/realms/eim-test -v subject="$SUBJECT" \
  -f apps/dev/grant-content-operator.sql
```

For an existing realm, use its actual verified subject instead (the import does not rewrite users). Never use email or display name as identity. Give only the test publisher the grant; learner B remains unprivileged. Sign in or refresh profile. The **Publishing** page shows staged/active/revoked versions, exact source and digest, read-only module/count preview and explicit reason for a version-checked publish/rollback/revoke. No upload, content editing, or self-approval endpoint exists. Revoking the active release clears the pointer; an eligible earlier release may be rolled back. Revoked releases never become active again.

On restart omit `eim.content.bundles` and `eim.content.trusted-manifests`: the published records and active pointer remain in PostgreSQL. Re-staging the same verified envelope is idempotent; staged metadata is not overwritten. To stage another release, export it, verify its manifest digest independently, and restart with the new allowlisted envelope. For the local MVP staging uses deployment config/startup; **activation and rollback do not require an application rebuild or restart**. Production trusted CI artifact storage/provenance and online staging automation remain open.

## Run the end-to-end test against a fresh synthetic database

Generate a second test publication containing the **same** pinned note/card bytes (not a new curriculum revision), but without the optional companions; this exercises availability and invalidation:

```sh
python tools/export_content_release.py --profile DEV_FIXTURE --version dev-practice-2026-12-21-b \
  --output apps/api/generated/dev-release-b.json
```

For the test, use a fresh disposable database, both comma-separated bundle paths and both independently checked manifest digests. Grant only synthetic learner A as above after migration; do not manually publish. Start the API with the same settings plus `--eim.learner.browser-origin=http://127.0.0.1:4173`. This pins the callback to the test preview server. From `apps/web-portal`:

```sh
npm run build
npm test
npx playwright install chromium
EIM_TEST_WITH_PRACTICE=true npm run test:learner
```

Export the two test passwords in the test runner's shell. Playwright launches the built frontend on port 4173. The test expects a fresh disposable DB, two staged manifests, no active publication and the explicit A grant. It verifies the actual OIDC login, learner-vs-operator isolation, CSRF, initial publication through the UI, review/resume, exact retry/concurrency, rollback and irreversible release revocation, stale release rejection, practice companion provenance, local lab downloads, timer/rehearsal transitions, self-observation isolation, non-counting mock completion, and responsive layout. For the legacy regression, stage the original companion-free versions `dev-2026-12-19` and `dev-2026-12-19-b` and omit `EIM_TEST_WITH_PRACTICE`. `PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select a trusted local Chromium binary.

After the first scenario succeeds, stop the API and start it again with the **same database**, omitting the bundle and manifest configuration. Then run `EIM_TEST_WITH_PRACTICE=true EIM_TEST_RESTART_ONLY=true npm run test:learner` to exercise authenticated reading, study-plan/bookmark/queue persistence, private STAR draft recovery/deletion, rehearsal timer/history/companion recovery and review history without source-file configuration. Each invocation intentionally skips the other scenario. Do not run this against a production database.

The learner **Labs & mocks** workspace renders the candidate instructions, exact starter file and role-guided mock prompts from the active draft release. After a recorded attempt the learner may inspect the reference code; download and run the supplied examples in a private isolated local folder. The browser/API do not run candidate code, accept code uploads or grade technical competency. The timer continues while running even if the learner leaves the page, and pause is explicit. Do not use real employer or customer data.

The original stateless preview regression remains `npm run test:e2e` against an API started with learner mode disabled. No automatic production deployment is configured.

## Optional isolated billing simulation

Use a **fresh** disposable database for this run, not the existing free-preview learner database. In both API and test-runner shells, set the same locally generated synthetic signing secret and key ID, with no actual merchant credentials:

```sh
export EIM_BILLING_MODE=simulator
export EIM_BILLING_WEBHOOK_KEY_ID=whk_eim_local
# Generate once, privately; load the same value into both local shells.
export EIM_BILLING_WEBHOOK_SECRET="whsec_$(python3 -c 'import secrets; print(secrets.token_hex(32))')"
```

Use the same authenticated learner startup settings and staged practice bundle as above. In Account & billing start the test checkout, simulate the provider outcome, then verify it. The R100 test amount is deliberately non-commercial. The `/api/v1/billing/simulate` route exists only in the opt-in loopback simulator; it updates its independent ledger, not app entitlement. An active verified paid interval is required for premium endpoints. Existing personal stories and progress remain after lapse. Never run this mode with real accounts or data.

For repeatable browser verification, stage both manifests with the same test version labels as the learner scenario, grant publisher A, leave publication inactive and pin origin to port 4173. Set the **same** synthetic key/secret in the test runner, alongside the synthetic OIDC credentials:

```sh
npm run build
npm run test:billing
# Stop API, restart against the identical DB without bundle paths.
EIM_TEST_BILLING_RESTART=true npm run test:billing
```

Do not run the regular free-preview `test:learner` suite with simulation enabled. To run it independently, set `EIM_BILLING_MODE=disabled` (default) using a separate disposable database. Keep generated secrets, identities and test snapshots out of Git. See [P04.1 review](../../docs/planning/reviews/M05-P04.1-sandbox-billing.md) for exact scope and P04.2 prerequisites. The real Paystack transport cannot be activated until a provisioned test-mode integration and verified payment/invoice lifecycle mapping pass sandbox acceptance. Live mode remains unsupported.

## Account privacy and destructive local verification

Account & billing includes **Privacy & account data**. Confirm identity through the local OIDC flow (fresh authentication is valid for five minutes). Download the private JSON account export without a subscription; save it securely. Closing a portal account requires typing `CLOSE MY ACCOUNT` and permanently removes its local personal learning records and synthetic subscription data. The same test OIDC identity is blocked from automatically creating a new learner; the Keycloak identity itself remains. Use only disposable synthetic data.

To run the account-rights browser scenarios, first complete both billing scenarios above in a fresh isolated simulator database (A has lapsed access and saved learning records; B has an active test subscription). Then run:

```sh
npm run test:rights
# Stop API; restart using the same DB, with no source bundle paths.
EIM_TEST_RIGHTS_RESTART=true npm run test:rights
```

**Destructive test:** the first scenario closes B; the second verifies the tombstone survives API restart and closes A. Do not reuse this database for subsequent billing/learner scenarios. The tests require real test OIDC sign-in and a fresh billing fixture. Keep the synthetic passwords, export downloads, private data and browser traces out of Git. After tests, discard the isolated volumes. See [local account-rights review](../../docs/planning/reviews/M05-P03.3-account-rights-and-local-security.md) for boundaries; actual identity-provider deletion, Paystack cancellation and backup deletion replay remain open.

## Approved release boundary

The exporter also supports `--profile APPROVED_RELEASE --version ... --module 1.01 --approval-ref docs/...md --output apps/api/generated/...json`. It fails for the present draft modules; it requires a clean checkout and complete approved module scopes, verified canonical artifact reviews and validator graph. A separate maintainer must verify actual semantic and release approval evidence before allowlisting the manifest digest; a hash or file-reference alone is not independent approval. The runtime repeats manifest/profile/digest/graph checks and rejects the pinned draft as approved. Actual eligible content, complete canonical source-file manifest (inventories, schemas, independently approved companion exercise files), CI artifact provenance, objective/assessment projection, global artifact withdrawal, shared secure staging/production profile, and production operator MFA are not yet accepted. Local application remains development-only.

## Owner-only free staging

See the [dedicated Render/Neon/Auth0 runbook](../../deploy/README.md). Do not expose the local development profile to the internet; hosted staging requires separate secrets and invited synthetic identities.
