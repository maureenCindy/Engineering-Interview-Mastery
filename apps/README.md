# Local learning portal

**Persistent learner mode:** see [apps/dev/README.md](dev/README.md) for the opt-in PostgreSQL + Flyway + OIDC study workspace and governed local release publication. The instructions below remain the isolated stateless preview.

This is the first executable, **non-commercial development preview**, not the released subscription MVP. The stateless mode runs entirely on loopback, uses the frozen draft snapshot, and has no accounts, paid access, durable progress, database, or production publishing.

## Requirements

- Java 25 (tested Temurin 25.0.5.1); set JAVA_HOME to your JDK.
- Node 24 and npm 11 (tested 24.24.0 and 11.21.3).
- Python 3 with the repository's pinned development requirements and Git.
- Playwright's Chromium for browser tests. The application does not require a browser dependency on the server.

Gradle 9.2.1 is supplied by the checked-in, checksum-pinned wrapper. Use the locked dependencies; never disable TLS validation or bake machine-specific proxy settings into the repository.

## Run

From the repository root:

```sh
python -m pip install -r requirements-dev.txt
python tools/validate_bootstrap.py
python tools/export_development_preview.py
cd apps/api
./gradlew test bootJar
java -jar build/libs/engineering-interview-mastery-api-0.1.0-SNAPSHOT.jar \
  --spring.profiles.active=local \
  --eim.preview.fixture="$PWD/generated/dev-fixture.json"
```

In a separate terminal from the repository root:

```sh
cd apps/web-portal
npm ci
npm run dev
```

Open **http://127.0.0.1:5173** on the same computer. API health/status is on port 8080; the browser uses the same-origin Vite proxy. On Windows use the Gradle batch wrapper and your shell's equivalent environment/path syntax.

The fixture exporter strictly checks source subtree identities and canonical validation, materializes the exact snapshot into an ignored file, and verifies it via a pinned SHA-256 when the API starts. It is not a general importer or release publisher; content changes require a deliberately reviewed fixture update. The runtime never reads a mutable Git content tree. Without the fixture the system status remains truthful and preview routes return 404.

## Verify

With the API still running, from `apps/web-portal`:

```sh
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Stop the Vite development server first if desired; browser tests start their own preview server on port 4173. A local trusted Chromium binary can alternatively be selected with PLAYWRIGHT_CHROMIUM_EXECUTABLE.

The tests use the actual API, not mock content, at 1280, 360 and 320 CSS pixels. They cover navigation, catalogue filtering, note reading, active recall, in-place note consultation, answer reveal, session isolation and unavailable content. They do not constitute full WCAG, physical device, performance, or production security certification.

## Current learning material

| Module | Notes | Cards | Provisional teaching / assessment | Release |
|---|---:|---:|---:|---|
| 1.01 Java Memory Model and safe publication | 9 | 12 | 27/27 | Draft preview |
| 1.02 Locks, atomic primitives and concurrent collections | 11 | 14 | 16/34 | Partial draft preview |

All 68 baseline modules are listed; only the two above are available to study. Approved coverage remains not computable for the programme. The public source already contains reference answers; the reveal boundary is an instructional UX safeguard, not a confidentiality/paywall guarantee.

See [platform build specification](../docs/specifications/platform/PLAT-BUILD-2026-001.md) for remaining MVP tasks and [actual development evidence](../docs/planning/reviews/M05-P01.1-local-preview-build.md).
