# Stage 8 — owner-only staging on free tiers

Approved 2026-12-21. This is an isolated evaluation environment, not production, public beta or a content release. Never enter real stories, employer information, real payment information or real learner data. The URL is internet reachable; the app is invitation-only, not network-private. No paid plans, live billing or automatic deployments.

## Architecture

One Render **Hobby / Free web service** (Docker, Frankfurt) serves the compiled React UI and Spring Boot API from the same origin. Dedicated Neon Free PostgreSQL with direct TLS-verified connection preserves learning state independently of the ephemeral Render filesystem; an Auth0 Free tenant provides confidential OIDC authorization code + PKCE. Keep Keycloak for loopback-only local development. No split-origin CORS, browser access tokens, local persisted files, public registration, paid worker, separate Keycloak service, or provider webhooks.

Render free resources are bounded (512 MB, 0.1 CPU, shared 750 instance hours/month, sleep after idle, builds/bandwidth allowances); do not add a payment method or paid service for this evaluation. If any limit is reached, accept pause/suspension rather than upgrade without a separate owner decision. The plan is $0 base cost, not a guarantee of unlimited capacity. Neon and Auth0 free limits are also subject to change.

The dedicated `staging` profile refuses to start unless configuration passes strict gates. Production and mixed profiles remain disabled. The built-in pinned draft manifest is the only permitted content; its first deployment seeds the pristine preview pointer with one non-active system audit actor. No learner/publisher grant is created by the bootstrap; all operator APIs are denied in staging until a separate verified MFA design. This is an evaluation fixture activation, not governed approval/publication. Changes to curriculum require a deliberate new reviewed staging package, not an automatic rebuild of an arbitrary draft.

## 1. Owner provisioning (three free accounts)

- Render: existing Zaratech account. Use Hobby, Free instance, no payment method. Review monthly included bandwidth/build usage. Connect only `maureenCindy/Engineering-Interview-Mastery` rather than granting access to unrelated repositories.
- Neon: [console.neon.tech](https://console.neon.tech/). Create a new **Free** project/DB exclusively for synthetic staging, preferably in Frankfurt if available; choose a direct, not pooled, endpoint. Separate host/database/role/password. Do not put a password in a URL. Do not connect to an existing production or learner database.
- Auth0: [auth0.com](https://auth0.com/). Use a dedicated Free tenant (EU if available), **Regular Web Application**, dedicated database connection, username/password or email/password test identities, disable self-sign-up; disable other connections/social sign-ins for this client. Configure token endpoint authentication as client secret basic, authorization code, PKCE S256. Create only the owner/test identities (synthetic email aliases controlled by owner), copy their exact database user IDs (`auth0|...`) from the dashboard. App allowlisting checks validated issuer plus these IDs independently of login. Do not invite actual learners at this stage.

## 2. Secure runtime configuration

Create a Render Blueprint from the repo's root `render.yaml`, review the plan before applying. It declares exactly one free web service, no DB/worker/disks, manual deploys only. Set the eight `sync: false` environment entries directly in Render's secret/environment UI. Never paste values into Git, chat, tickets, screenshots or URLs.

| Environment field | Expected input |
|---|---|
| EIM_LEARNER_BROWSER_ORIGIN | Actual assigned `https://<service>.onrender.com` (no final slash) |
| EIM_LEARNER_JDBC_URL | `jdbc:postgresql://<direct-host>.neon.tech/<database>?sslmode=verify-full` (host placeholder includes Neon region labels; no user/password or other URL params) |
| EIM_LEARNER_DB_USER | Dedicated test DB role |
| EIM_LEARNER_DB_PASSWORD | Private DB password |
| EIM_LEARNER_OIDC_ISSUER | Exact `https://<tenant>.eu.auth0.com/` (final slash required, actual tenant) |
| EIM_LEARNER_OIDC_CLIENT_ID | Regular web application client ID |
| EIM_LEARNER_OIDC_CLIENT_SECRET | Confidential client secret |
| EIM_STAGING_SUBJECTS | Comma-delimited exact invited Auth0 IDs (1–10; no emails) |

Register the exact assigned HTTPS origin + `/login/oauth2/code/learning` as the only callback URL in Auth0, and the exact origin as logout URL. No wildcard origin, callback or tenant. If the service name is already taken, use the actual assigned URL and update both sides before retrying. The initial service may fail closed while fields are missing. Neither provider keys nor a live Paystack mode are supported in staging.

## 3. Build and verification

Local Docker-free build (the JAR is exactly the packaging target, not a container runtime test):

```sh
python3 -m pip install -r requirements-dev.txt
python3 tools/build_staging_bundle.py
(cd apps/web-portal && npm ci && npm run build && npm test)
(cd apps/api && ./gradlew -PincludePortal=true test bootJar)
```

Docker (on a Docker-capable host): `docker build -t eim-staging:reviewed .`. Build copies only the JAR and the exact digest-checked draft bundle into a non-root JRE runtime; not the canonical repo, credentials or development volumes. Tags are major-version base images; verify/pin actual resolved digests before shared release. Verify no extra services or paid tiers in the Render review screen, then approve initial deployment manually. The runtime entrypoint binds the provided PORT on 0.0.0.0, has bounded heap/metaspace/direct memory, and does not use a persistent local disk.

First real-host acceptance (not yet executed):
- Confirm HTTPS, HSTS, secure HttpOnly SameSite cookie, no forwarded-host trust, no open registration, no unauthenticated/private API access; signed-in uninvited user denied before provisioning; exact OIDC state/nonce/PKCE and actual `auth_time` claim consumed.
- Confirm 20 draft notes/26 draft cards, 6 companion files and no production claim. Verify notes, reviews, history, STAR, lab/mock, export/closure using only synthetic identities. Close only a disposable invited test account. Confirm prior history remains on service restart/cold wake and provider API disabled; no real money.
- Measure startup/cold wake, peak container RAM/CPU, Neon compute/storage/egress, warm p95 catalogue/notes/review latency and errors, mobile/desktop keyboard and screen reader behavior. No production SLO implied. If memory exceeds the free limit, optimize before considering a paid tier.
- Check dashboard costs and no payment method; do not use keep-alive traffic to avoid sleep. Stop using staging on quota exhaustion. Owner reviews URL and acceptance evidence separately.

## 4. Synthetic recovery and operations

The local post-lifecycle PostgreSQL clone and read-only browser drill passed; it is not a durable backup. Before hosted testing, configure a secure libpq service/passfile outside the repo (direct endpoint, TLS `verify-full`) for a read-only backup role appropriate to the synthetic DB. Use a current compatible PostgreSQL client, e.g.:

```sh
# Use only dedicated disposable synthetic data; keep dump encrypted and private.
PGSERVICE=eim-staging-backup pg_dump --format=custom --no-owner --no-privileges --file=eim-staging.dump
# Fresh, separate disposable database; carefully confirm the target before executing:
PGSERVICE=eim-restore-test pg_restore --exit-on-error --no-owner --no-privileges --dbname=eim_restore_test eim-staging.dump
```

Compare manifest/pointer, review counts and closure markers before opening the restored DB. Never restore a pre-closure snapshot to a running service; durable deletion replay/expiry and financial retention are unimplemented. Use no actual personal information and discard all synthetic dumps and disposable test branches after the exercise. Record actual restore duration, errors and measured quotas; no invented backup/recovery SLA. Migration rollback is forward fix and recovery to a compatible validated snapshot, not destructive downgrade.

If an incident occurs: suspend the Render service (do not enable paid retry), disable Auth0 client/connection, rotate secrets directly in the providers, retain minimal sanitized evidence, and redeploy only a known compatible Git commit. No public issue containing secrets or personal content. Real provider cancellation, external account deletion, durable sessions/retention/restore replay, vulnerability and accessibility review, actual commercial compliance and the accepted first-pillar release remain separate gates.

References checked 2026-12-21: [Render free limits](https://render.com/docs/free), [Blueprint specification](https://render.com/docs/blueprint-spec), [Neon verified TLS](https://neon.com/docs/connect/connect-securely), [Neon free plan](https://neon.com/docs/introduction/plans), [Auth0 pricing](https://auth0.com/pricing), [Auth0 signup control](https://support.auth0.com/center/s/article/Disable-Signups-at-Connection-Level).
