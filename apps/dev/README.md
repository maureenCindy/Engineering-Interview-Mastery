# Persistent learner mode (isolated local development)

**Do not expose these services to a network or use real learner data.** The API rejects production profiles, non-loopback binding, non-loopback PostgreSQL URLs and non-loopback OIDC issuers. The ordinary anonymous preview still runs without these dependencies when learner mode is disabled; it does not save progress. When learner mode is enabled, the draft catalogue, notes and cards require a validated OIDC session. No production registration, operator grants, entitlement or billing is included.

## Data ownership

* **Git:** canonical syllabus/objectives in `curriculum/`, learning notes in `notes/`, rich flashcards in `cards/`, scenarios in `scenarios/`, mappings in `coverage/`; revisions and approvals. Never store private learner records in Git.
* **Generated development fixture:** exact owner-reviewed draft snapshot generated from Git, outside the API JAR; verified by the pinned SHA-256. The app initially persists only the immutable snapshot/card identity/revision/module for foreign-key integrity.
* **PostgreSQL:** isolated identity mapping (OIDC issuer+subject, not password or email), target role and version, open practice item and timestamps, assistance flag, immutable review events, fixed-interval scheduling state and due times. Progress totals are derived from actual data, not views or self-reported competency. V1 defines the schema; V2 records the exact expected item version for replay checks. Content publishing will separately import trusted, approved immutable release projections into PostgreSQL; no alternate editable content bank.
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
python tools/export_development_preview.py
cd apps/api
./gradlew test bootJar
java -jar build/libs/engineering-interview-mastery-api-0.1.0-SNAPSHOT.jar \
  --spring.profiles.active=local \
  --eim.preview.fixture="$PWD/generated/dev-fixture.json" \
  --eim.learner.enabled=true \
  --eim.learner.jdbc-url=jdbc:postgresql://127.0.0.1:55432/eim_test \
  --eim.learner.db-user=eim_test \
  --eim.learner.oidc-issuer=http://127.0.0.1:8180/realms/eim-test \
  --eim.learner.oidc-client-id=eim-web
```

The browser origin defaults to the Vite dev server at port 5173. In a third terminal from the repo root:

```sh
cd apps/web-portal
npm ci
npm run dev
```

Open <http://127.0.0.1:5173> on the same computer. The browser redirects to the local identity provider; sign in using the synthetic credentials from your environment.

## Run the end-to-end test against a fresh synthetic database

Start the API with the same settings plus `--eim.learner.browser-origin=http://127.0.0.1:4173`. This pins the callback to the test preview server. From `apps/web-portal`:

```sh
npm run build
npm test
npx playwright install chromium
npm run test:learner
```

Export the two test passwords in the test runner's shell. Playwright launches the built frontend on port 4173. The test expects a fresh disposable learner database and verifies actual browser OIDC login, unauthorized/CSRF rejection, target preference, review/resume, account isolation, retry/concurrency, per-account progress and responsive layout. `PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select a trusted local Chromium binary.

The original stateless preview regression remains `npm run test:e2e` against an API started with learner mode disabled. No automatic production deployment is configured.
