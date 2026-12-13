# CYPHERGEAR

A complete tech e-commerce project: a React storefront backed by a Spring Boot
REST API and a MySQL database. The customer journey (catalogue, Forge Lab PC
builder, cart, checkout, account order history) and the admin console (products,
categories, brands, orders) run against real persisted data.

This repository started as a frontend-only Phase 2 project. The Spring Boot
backend in `backend/` is the Phase 3 extension.

## Deliverables

| Deliverable | Location |
| --- | --- |
| UI/UX dossier (PDF, 13 pages) | `docs/CYPHERGEAR-UI-UX-Dossier.pdf` |
| Final report: scope, tests, known gaps | `docs/FINAL-REPORT.md` |
| Design file and interactive prototype | Penpot: `CYPHERGEAR — FINAL UX/UI PROJECT` (flow "Main journey: Home to confirmation") |
| Reference screenshots | `docs/screenshots/` |
| Application source | this repository |

The Penpot file is the visual source of truth for the eight desktop screens; the
React app implements that design system and the same purchase journey.

## Stack

**Frontend**
- React 19 + Vite
- React Router
- Lucide React icons
- Plain CSS with custom properties
- Cart state in `localStorage`, session state from the API

**Backend**
- Java 21
- Spring Boot 3.5 (Web, Data JPA/Hibernate, Security, Validation)
- MySQL 8.4 (Docker Compose)
- BCrypt passwords and HTTP sessions
- Local image uploads

## Requirements

- Java 21 and Maven 3.10+
- Node.js 20+ and npm
- Docker with Docker Compose
- Ports `3307` (MySQL), `8080` (API) and `5173` (Vite) free

## Environment configuration

```bash
cp .env.example .env
```

`.env` is git-ignored. It configures the MySQL container and the Spring Boot
process. Never commit real secrets.

| Variable | Purpose | Development default |
| --- | --- | --- |
| `MYSQL_ROOT_PASSWORD` | MySQL root password | see `.env.example` |
| `MYSQL_DATABASE` | Database name | `cyphergear` |
| `MYSQL_USER` / `MYSQL_PASSWORD` | Application database user | see `.env.example` |
| `DB_URL` | JDBC URL used by Spring Boot | `jdbc:mysql://localhost:3307/cyphergear...` |
| `DB_USERNAME` / `DB_PASSWORD` | Spring Boot database credentials | see `.env.example` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Demo admin seeded on first start | email default, password empty |
| `DEMO_CUSTOMER_EMAIL` / `DEMO_CUSTOMER_PASSWORD` | Demo customer seeded on first start | email default, password empty |
| `UPLOAD_DIR` | Directory for uploaded product images | `uploads/products` |
| `SESSION_COOKIE_SECURE` | Set to `true` behind HTTPS | `false` |
| `SEED_CATALOG` | Seed the demo catalogue when the products table is empty | `true` |
| `SEED_ADMIN` | Create the admin account when it is missing | `true` |
| `SEED_DEMO_CUSTOMER` | Create the demo customer when it is missing | `true` |
| `SEED_REQUIRE_STRONG_ADMIN` | Enforce the production password policy | `false` |

The defaults in `compose.yaml` and `application.yml` are development-only. Change
them for anything beyond local work. Spring Boot does not read `.env` by itself;
export it before starting the backend:

```bash
set -a
. ./.env
set +a
```

## Starting MySQL

```bash
docker compose up -d mysql
docker compose ps          # wait for the container to report healthy
```

MySQL listens on host port `3307` (container port `3306`). Data persists in the
`cyphergear-mysql-data` volume. To delete all data and reseed from scratch:

```bash
docker compose down -v
docker compose up -d mysql
```

## Starting Spring Boot

With the environment exported as shown above:

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. Check it with:

```bash
curl http://localhost:8080/api/health
# {"status":"ok","database":"connected"}
```

On first start, `DemoDataSeeder` loads `backend/src/main/resources/seed/catalog.json`
and creates the demo admin/customer accounts if they do not exist. Seeding is
idempotent; existing products are not duplicated. If `ADMIN_PASSWORD` or
`DEMO_CUSTOMER_PASSWORD` is empty, a password is generated and printed once in
the backend log. Read it there or set the variables before the first start.

Uploaded images are written to `backend/uploads/products` by default and served
at `/uploads/products/...`. The directory is git-ignored.

## Starting React

From the repository root, in another terminal:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/uploads` to
`http://localhost:8080`, so no CORS configuration is needed in development.

Production build:

```bash
npm run build
npm run preview
```

A production deployment needs a reverse proxy that serves the built frontend and
forwards `/api` and `/uploads` to Spring Boot. See [`DEPLOYMENT.md`](DEPLOYMENT.md)
for the Vercel + Render + TiDB preparation, including `vercel.json`, the backend
Dockerfile, the `prod` Spring profile, and Flyway migrations.

## Demo accounts

The seeder creates these accounts when they are missing **and** a password is
configured. It never generates or logs passwords.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `ADMIN_EMAIL` (default `admin@cyphergear.ma`) | `ADMIN_PASSWORD` |
| Customer | `DEMO_CUSTOMER_EMAIL` (default `customer@cyphergear.ma`) | `DEMO_CUSTOMER_PASSWORD` |

No password is committed to this repository. Set `ADMIN_PASSWORD` (and, if you
want the demo customer, `DEMO_CUSTOMER_PASSWORD`) in `.env` before the first
backend start. If a password is blank, the seeder logs a warning and skips that
account instead of inventing one.

In the `prod` profile the demo catalogue and demo customer are disabled by
default, and `ADMIN_PASSWORD` must satisfy the strong-password policy when the
admin account is first created.

Customers can also register through the storefront. Guest checkout works without
an account.

## Main API routes

| Method | Route | Access |
| --- | --- | --- |
| `GET` | `/api/health` | public |
| `GET` | `/api/home` | public |
| `GET` | `/api/catalog` | public |
| `GET` | `/api/products` (`?q=&group=&brand=&sort=`) | public |
| `GET` | `/api/products/{slug}` | public |
| `GET` | `/api/forge-lab` | public |
| `GET` | `/api/auth/csrf` | public |
| `POST` | `/api/auth/register` | public |
| `POST` | `/api/auth/login` | public |
| `POST` | `/api/auth/logout` | authenticated |
| `GET` | `/api/auth/me` | public (returns `{user:null}` when signed out) |
| `POST` | `/api/orders` | public (guest) or authenticated |
| `GET` | `/api/account/orders` | authenticated |
| `GET` | `/api/account/orders/{reference}` | authenticated |
| `GET` | `/api/admin/summary` | admin |
| `GET` | `/api/admin/products` | admin |
| `POST` | `/api/admin/products` | admin |
| `PUT` | `/api/admin/products/{slug}` | admin |
| `DELETE` | `/api/admin/products/{slug}` | admin |
| `POST` | `/api/admin/products/{slug}/image` | admin (multipart, max 2 MB) |
| `GET/POST/PUT/DELETE` | `/api/admin/categories...` | admin |
| `GET/POST/PUT/DELETE` | `/api/admin/brands...` | admin |
| `GET` | `/api/admin/orders` | admin |
| `GET` | `/api/admin/orders/{id}` | admin |
| `PATCH` | `/api/admin/orders/{id}/status` | admin |

Mutating requests require the CSRF token from `/api/auth/csrf` in the
`X-XSRF-TOKEN` header. The frontend client handles this automatically.

## Order flow

- A cart line is either a `PRODUCT` or a `BUILD` (Forge Lab).
- Prices, delivery fee and totals are recalculated server-side from the database,
  never trusted from the client.
- Stock is validated before saving. A successful order decrements product stock
  and Forge Lab part stock.
- The reference format is `CG-YYYYMMDD-XXXXXX` and is unique.
- New orders start as `Placed`. Valid transitions:
  `Placed → Confirmed → Preparing → Shipped → Delivered`, with cancellation
  allowed before shipping. Cancelling restocks products and build parts.
- Payment is cash on delivery only; no card data is collected.

## Project structure

```text
backend/
├── src/main/java/ma/cyphergear/store/
│   ├── admin/         # admin catalogue, brand, category and order APIs
│   ├── auth/          # registration, login, session user
│   ├── catalog/       # products, categories, brands, public catalogue
│   ├── common/        # API errors and shared helpers
│   ├── config/        # seeding, upload mapping
│   ├── forge/         # Forge Lab parts and compatibility engine
│   ├── order/         # orders, order items, status transitions
│   ├── security/      # sessions, CSRF, role rules
│   └── user/          # accounts and roles
└── src/main/resources/
    ├── application.yml
    └── seed/catalog.json

src/
├── api/               # fetch client, CSRF handling, endpoint map
├── components/        # layout, products, cart, common UI
├── context/           # cart and auth providers
├── hooks/             # data loading, auth, cart
├── pages/             # customer routes
│   └── admin/         # admin console routes
├── utils/             # catalogue, checkout, compatibility, status helpers
├── App.jsx
└── index.css

compose.yaml           # MySQL 8.4 on host port 3307
.env.example           # development configuration template
```

## Tests and checks

```bash
# Backend: unit + integration tests. Requires the MySQL container to be running.
cd backend && mvn test

# Frontend
npm run lint
npm run build
```

The backend integration tests create orders through the real HTTP/service/JPA
stack and roll back afterwards, so they do not leave data behind. See
`PHASE3_PROGRESS.md` for the verification log and known limitations.
