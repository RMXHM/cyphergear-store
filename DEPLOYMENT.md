# CYPHERGEAR Deployment Guide

This document prepares the existing CYPHERGEAR monorepo for:

- **Frontend:** Vercel (React 19 + Vite)
- **Backend:** Render (Java 21 + Spring Boot 3.5, Docker)
- **Database:** TiDB Cloud Starter (MySQL-compatible)

It describes local preparation. Nothing here should be run against the
development database. Production credentials belong in the Render and Vercel
dashboards, never in Git.

---

## 1. Architecture

```text
Browser
  |
  | HTTPS
  v
Vercel (static Vite build)
  |  /api/*      -> Render Spring Boot service
  |  /uploads/*  -> Render Spring Boot service
  v
Render web service (Docker, Java 21)
  |
  | TLS (sslMode=VERIFY_IDENTITY)
  v
TiDB Cloud Starter (MySQL-compatible)
```

Requests stay on the Vercel origin from the browser's perspective, so the
existing relative URLs and `credentials: 'include'` keep working without CORS.
Vercel's external rewrites act as a reverse proxy. Authentication cookies and
CSRF cookies are host-scoped to the Vercel domain.

---

## 2. Deployment files

| File | Purpose |
|---|---|
| `vercel.json` | SPA fallback, `/api` and `/uploads` rewrites, API cache opt-out |
| `backend/Dockerfile` | Multi-stage Java 21 image for Render |
| `backend/.dockerignore` | Keeps build context small and excludes local secrets |
| `backend/src/main/resources/application-prod.yml` | Production profile |
| `backend/src/main/resources/db/migration/V1__init.sql` | Flyway initial schema |
| `backend/src/main/java/.../config/ProductionSafetyValidator.java` | Fails fast on non-TLS production DB URLs |
| `backend/src/main/resources/META-INF/spring.factories` | Registers the production guard before Flyway/JDBC starts |
| `backend/src/main/java/.../security/ApiCacheControlHeaderWriter.java` | Adds `no-store` to all `/api/*` responses |

---

## 3. Required environment variables

### Render (backend)

Set these in **Render Dashboard → Service → Environment**. Do not commit them.

| Variable | Required | Notes |
|---|---|---|
| `PORT` | Automatic | Render sets it. Do not override it. |
| `SPRING_PROFILES_ACTIVE` | Yes | Set to `prod`. |
| `DB_URL` | Yes | TiDB JDBC URL with `sslMode=VERIFY_IDENTITY`. |
| `DB_USERNAME` | Yes | TiDB username including the instance prefix. |
| `DB_PASSWORD` | Yes | TiDB password. |
| `ADMIN_EMAIL` | Yes | First administrator email. |
| `ADMIN_PASSWORD` | On first admin creation | Strong value; never generated or logged by the app. |
| `SEED_CATALOG` | No | Production default is `false`. Set `true` only to load the demo catalogue into an empty database. |
| `SEED_ADMIN` | No | Default `true`. |
| `SEED_DEMO_CUSTOMER` | No | Production default is `false`. |
| `DEMO_CUSTOMER_EMAIL` | No | Leave empty in production. |
| `DEMO_CUSTOMER_PASSWORD` | No | Required only if demo-customer seeding is explicitly enabled. |
| `UPLOAD_DIR` | No | Local image directory. See the upload limitation below. |
| `DB_POOL_SIZE` | No | Default `5`. Keep small for TiDB Cloud Starter. |
| `DB_POOL_MIN_IDLE` | No | Default `1`. |
| `DB_MAX_LIFETIME_MS` | No | Default `180000`. |
| `DB_KEEPALIVE_MS` | No | Default `60000`. |
| `DB_CONNECTION_TIMEOUT_MS` | No | Default `10000`. |
| `FLYWAY_BASELINE_ON_MIGRATE` | No | Default `false`. Set `true` once only when baselining an existing schema. |
| `JAVA_TOOL_OPTIONS` | Recommended on free tier | e.g. `-XX:MaxRAMPercentage=75 -XX:+UseSerialGC` |

`PORT` handling:

- `application.yml` uses `${PORT:${SERVER_PORT:8080}}`.
- Render's `PORT` wins.
- With no `PORT`, `SERVER_PORT` is used.
- With neither, local development uses `8080`.

### Vercel (frontend)

No environment variables are required with the rewrite proxy. The Render host is
committed in `vercel.json` as a placeholder.

---

## 4. TiDB Cloud Starter setup

1. Create a **Starter** instance and a database (for example `cyphergear`).
2. Create an application user. TiDB requires the instance prefix in the
   username; copy the exact username from the TiDB console.
3. Copy the public connection details. The MySQL port is normally `4000`.
4. Use a TLS-verified JDBC URL:

```text
jdbc:mysql://<host>:4000/<database>?sslMode=VERIFY_IDENTITY&serverTimezone=UTC&characterEncoding=utf8&useUnicode=true
```

Do not use `useSSL=false` or `allowPublicKeyRetrieval=true` in production. The
`prod` profile rejects both, and `ProductionSafetyValidator` requires
`sslMode=VERIFY_IDENTITY`.

TiDB Cloud Starter requires TLS 1.2 or 1.3. It uses Let's Encrypt certificates;
Java 21 trusts the relevant root CA through its system trust store, so no custom
truststore is normally needed.

### Network access

TiDB Cloud Starter public endpoints enforce IP allowlists. Render's free tier
does not provide a stable egress IP. You must choose one of:

- Allow the broad Render egress range (acceptable only with TLS and a strong
  database password), or
- Use a plan/feature with a stable egress IP, or
- Use TiDB private endpoint connectivity if your plan supports it.

Document whichever choice you make. Do not disable TLS.

### Connection limits

Start with a Hikari pool of 5. TiDB Cloud Starter has connection limits that may
be lower than a typical MySQL server. Raise the pool only after checking the
plan limits.

### Collation

The migration uses `utf8mb4_general_ci`, which is supported by MySQL 8.4 and all
TiDB versions. TiDB's server default is `utf8mb4_bin`; the explicit migration
collation avoids version-specific `utf8mb4_0900_*` behavior.

---

## 5. Render setup

Create a **Web Service** from the monorepo:

| Setting | Value |
|---|---|
| Environment | Docker |
| Root Directory | `backend` |
| Dockerfile Path | `Dockerfile` |
| Docker Build Context | `.` |
| Health Check Path | `/api/health` |
| Plan | Free for a demo; Starter for always-on |
| Region | Closest to the TiDB instance |
| Auto-Deploy | Your choice; deploy manually first |

The Dockerfile builds the jar with Maven and runs it on a Java 21 JRE as a
non-root user. It sets `PORT=8080` only as a local default; Render overrides it.

The `prod` profile:

- Sets `ddl-auto: validate`.
- Enables Flyway.
- Requires `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` with no development
  fallbacks.
- Sets the session cookie to `Secure`, `HttpOnly`, `SameSite=Lax`.
- Enables `server.forward-headers-strategy: framework`.
- Disables demo catalogue and demo customer seeding by default.
- Requires a strong `ADMIN_PASSWORD` when the admin account does not exist.
- Rejects non-TLS production database URLs before Flyway or any JDBC
  connection is created (registered through `spring.factories` as an
  `ApplicationContextInitializer`).

### Health check

`GET /api/health` returns:

```json
{"status":"ok","database":"connected"}
```

It performs a database query, so it fails when the database is unreachable. That
is intentional.

---

## 6. Vercel setup

Import the same monorepo as a Vercel project:

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Root Directory | `.` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js Version | 22.x (20.x also works) |

`vercel.json` provides:

- `/api/:path*` → `https://<render-service>.onrender.com/api/:path*`
- `/uploads/:path*` → `https://<render-service>.onrender.com/uploads/:path*`
- `/(.*)` → `/index.html` for React Router deep links
- `Cache-Control: no-store` and `x-vercel-enable-rewrite-caching: 0` for `/api/*`

### Replace the backend destination

After Render creates the service:

1. Open `vercel.json`.
2. Replace **both** occurrences of
   `REPLACE-WITH-RENDER-SERVICE.onrender.com` with the real Render hostname.
3. Commit the change and redeploy the Vercel project.

Vercel rewrites do not interpolate environment variables, so the hostname is a
committed value. It is not a secret.

### Cookie and CSRF behavior

The browser only talks to the Vercel origin. The proxied `Set-Cookie` headers are
stored for that origin, so the session cookie and `XSRF-TOKEN` cookie work with
the existing client. Verify this in a Vercel preview deployment with a real
login before pointing a production domain.

If cookies are not forwarded by the rewrite, the fallback is to call Render
directly. That requires:

- A CORS configuration on the backend allowing the exact Vercel origin with
  credentials.
- `SameSite=None; Secure` session cookies.
- A frontend API base URL.

Those changes are not part of this preparation because the proxy is the intended
path.

---

## 7. Deployment order

1. **Back up** the local development database if its data matters. Never run
   production steps against it.
2. Create the TiDB database, user, and firewall rules.
3. Deploy the Render service with the `prod` profile and all required variables.
4. Verify the Render health endpoint directly.
5. Replace the Render hostname in `vercel.json`.
6. Deploy the Vercel project.
7. Verify deep links, login, CSRF, and admin access through the Vercel URL.
8. Create or confirm the administrator account. Remove or rotate the bootstrap
   password according to your secret policy.
9. Add the custom domain, enable monitoring, and configure backups.
10. Keep the previous Render and Vercel deployments available for rollback.

Do not set `SEED_CATALOG=true` on a database that already contains products.
The seeder checks the product count, but production data should not depend on
demo seed behavior.

---

## 8. Health checks

From a machine with network access:

```bash
curl -fsS https://<render-service>.onrender.com/api/health
curl -fsS https://<vercel-project>.vercel.app/api/health
```

Both should return `{"status":"ok","database":"connected"}`.

Also check:

```bash
curl -fsS https://<vercel-project>.vercel.app/api/catalog
```

A Vite deep link such as `/product/<slug>` must return the SPA HTML, not a 404.

---

## 9. Authentication and CSRF verification

Use a cookie jar and avoid putting a password in shell history:

```bash
read -rs CYPHERGEAR_TEST_PASSWORD
export CYPHERGEAR_TEST_PASSWORD
```

1. Fetch the CSRF token and cookie:

```bash
curl -fsS -c /tmp/cyphergear-cookies.txt \
  https://<vercel-project>.vercel.app/api/auth/csrf
```

2. Log in, sending the token from the JSON response:

```bash
TOKEN="$(curl -fsS -b /tmp/cyphergear-cookies.txt -c /tmp/cyphergear-cookies.txt \
  https://<vercel-project>.vercel.app/api/auth/csrf | sed -E 's/.*"token":"([^"]+)".*/\1/')"

curl -fsS -b /tmp/cyphergear-cookies.txt -c /tmp/cyphergear-cookies.txt \
  -H "Content-Type: application/json" \
  -H "X-XSRF-TOKEN: $TOKEN" \
  --data "{\"email\":\"<admin-email>\",\"password\":\"$CYPHERGEAR_TEST_PASSWORD\"}" \
  https://<vercel-project>.vercel.app/api/auth/login
```

3. Check the session:

```bash
curl -fsS -b /tmp/cyphergear-cookies.txt \
  https://<vercel-project>.vercel.app/api/auth/me
```

4. Check an authenticated endpoint and an admin endpoint:

```bash
curl -fsS -b /tmp/cyphergear-cookies.txt \
  https://<vercel-project>.vercel.app/api/account/orders

curl -fsS -b /tmp/cyphergear-cookies.txt \
  https://<vercel-project>.vercel.app/api/admin/summary
```

5. Inspect cookie flags in the `Set-Cookie` response headers. The session cookie
   must be `HttpOnly`, `Secure`, and `SameSite=Lax` in production.

6. Log out:

```bash
curl -fsS -b /tmp/cyphergear-cookies.txt -c /tmp/cyphergear-cookies.txt \
  -H "X-XSRF-TOKEN: $TOKEN" -X POST \
  https://<vercel-project>.vercel.app/api/auth/logout
```

All `/api/*` responses should include `Cache-Control: no-store`.

---

## 10. Database migrations

### Local development

- Flyway is disabled in `application.yml`.
- `ddl-auto: update` remains the local behavior.
- The existing local database is untouched.

### Production

- Flyway is enabled in `application-prod.yml`.
- `ddl-auto` is `validate`.
- `V1__init.sql` creates the initial schema.

For a brand-new TiDB database, Flyway applies `V1` and Hibernate validates it.

For a database that already has the schema but no `flyway_schema_history`:

1. Take a backup.
2. Set `FLYWAY_BASELINE_ON_MIGRATE=true` for one deploy, or run
   `flyway baseline` explicitly.
3. Confirm the baseline version matches the existing schema.
4. Set the flag back to `false`.

Flyway migrations are forward-only. A rollback is a new migration or a database
restore, not an automatic schema rollback.

### Migration verification performed

The migration was verified against **disposable** MySQL 8.4 containers; the
existing development database was not read, written, reset, or migrated.

1. A fresh container on `127.0.0.1:3308` with an empty `cyphergear_check`
   database was created.
2. `spring.flyway.enabled=true` and
   `spring.jpa.hibernate.ddl-auto=validate` were set with environment
   overrides (no `prod` profile, so no TLS requirement on the local container).
3. Flyway reported `Successfully applied 1 migration ... now at version v1`,
   creating all seven tables plus `flyway_schema_history`.
4. Hibernate `validate` started cleanly and `GET /api/health` returned
   `{"status":"ok","database":"connected"}`.
5. The demo catalogue seeded 27 products into the migrated schema.
6. `mvn test` ran against that disposable database: 12/12 tests passed
   (7 `CompatibilityEngineTest`, 5 `OrderFlowIntegrationTest`).
7. A separate run proved the production guard fires **before** Flyway: with
   `SPRING_PROFILES_ACTIVE=prod` and a non-TLS URL, startup failed and the
   disposable database still had zero tables.
8. Seeder checks: a blank admin password and a weak password both fail fast,
   and a strong password creates the admin without appearing in the logs.
9. The built Docker image was started with an injected `PORT=18088`; it listened
   on `18088`, returned a healthy database status, validated the migration, and
   the unprivileged `app` user could write to `/app/uploads/products`.

Spring Boot 3.5.16 manages Flyway 11.7.2. On MySQL 8.4 it logs a non-blocking
"newer than this version of Flyway" warning; the migration still applied and
validated. TiDB reports a MySQL 8.0-compatible version, which is inside Flyway's
tested range.

The `prod` profile was **not** started end-to-end against a TLS database,
because that would require a real TiDB instance. TiDB Cloud itself was not
contacted. TiDB-specific migration execution remains a staging verification
step.

---

## 11. Image uploads

Local behavior is unchanged:

- `ImageStorageService` writes to `UPLOAD_DIR` (default `uploads/products`).
- `WebConfig` serves `/uploads/products/**`.
- Files are validated for type, size, and decodability.

In the Docker image the working directory is `/app`, so the default resolves to
`/app/uploads/products`. The Dockerfile creates that directory and gives it to
the unprivileged `app` user; otherwise uploads would fail with a permission
error. If you point `UPLOAD_DIR` at a mounted disk, make sure the mount is
writable by the `app` user (for example, `chown -R app:app /var/data/uploads`).

Render free hosting has an **ephemeral filesystem**. Uploaded images are lost on
restart, redeploy, or spin-down. Multiple instances do not share them. This is a
production limitation, not a bug in the upload code.

Options, in order of effort:

1. **Accept the limitation** for a demo deployment. Uploaded images disappear
   after a restart.
2. **Render persistent disk** (paid plan): mount a disk at `/var/data` and set
   `UPLOAD_DIR=/var/data/uploads/products`.
3. **Object storage** such as S3, Cloudflare R2, or Cloudinary. This requires
   approval and code changes; it is not part of this preparation.

Seeded products reference `/images/products/*.jpg`, but those files are not in
`public/`. The UI already falls back to category artwork. Add the images to
`public/images/products/` if you want them served by Vercel.

---

## 12. Secrets management

- Never commit `.env`, database passwords, admin passwords, or API keys.
- `.env` and `.env.*` are ignored; only `.env.example` is tracked.
- Store production values in Render environment variables.
- Store Vercel-only values in Vercel environment variables.
- The app never generates or logs passwords. If an account is missing and no
  password is configured, the seeder skips it or fails fast in production.
- Use a password manager for the administrator bootstrap password.
- Rotate the administrator password after the first successful deployment.
- Do not print secrets in CI logs, shell history, or tickets.

---

## 13. Rollback procedure

### Application rollback

- **Render:** use “Rollback to this deploy” for the previous successful deploy,
  or redeploy the previous commit.
- **Vercel:** promote the previous deployment to production.

### Database rollback

Flyway is forward-only. For a bad migration:

1. Stop writes (put the service in maintenance if needed).
2. Restore the TiDB backup or snapshot taken before the deploy.
3. Redeploy the matching application version.
4. Add a compensating migration for any data correction.

Do not delete `flyway_schema_history` rows manually.

### Image rollback

Uploaded files are not versioned. A rollback does not restore files lost on an
ephemeral Render filesystem.

---

## 14. Free-tier limitations

### Render free

- 512 MB RAM and limited CPU.
- Spins down after inactivity; the first request can take tens of seconds.
- Ephemeral filesystem; uploads are lost.
- In-memory HTTP sessions are lost on restart or spin-down.
- Single instance; no shared session store.
- No shell access.

Set `JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=75 -XX:+UseSerialGC` to keep the JVM
within the memory limit.

### TiDB Cloud Starter

- TLS is mandatory.
- Public endpoint firewall rules are required.
- Connection and storage limits depend on the plan.
- The instance may pause or rate-limit under free-tier quotas.

### Vercel

- External rewrites add latency to every API call.
- Rewrite caching must stay disabled for `/api/*`; the config does this.
- Cold starts on Render are visible through the proxy.
- Vercel does not host the backend; `/uploads` is proxied to Render.

---

## 15. Known items to verify in staging

These were not verified because the task forbids contacting TiDB, Render, or
Vercel:

- Flyway against TiDB Cloud Starter (the migration was verified on MySQL 8.4
  only).
- TiDB foreign-key behavior for the declared constraints.
- Vercel forwarding `Set-Cookie` on external rewrites.
- Render free-tier memory and cold-start behavior with the real image.
- TiDB public-endpoint firewall acceptance of Render egress IPs.

Do not mark the deployment production-ready until these are checked in a
staging environment.
