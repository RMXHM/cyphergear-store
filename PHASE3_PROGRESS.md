# Phase 3 progress — backend integration

Status: implemented and verified on 2026-12-05. Not committed yet.
The React storefront keeps its Phase 2 visual identity. The Spring Boot backend in
`backend/` is the Phase 3 extension.

## Completed features

### Backend
- MySQL persistence for products, specs, compatibility metadata, categories,
  brands, stock, customers, orders and order items.
- Public catalogue and Forge Lab APIs backed by the database.
- Registration, login, logout, session-based authentication and BCrypt hashing.
- Guest and signed-in checkout with server-side price calculation, stock
  validation, Forge Lab build pricing and compatibility checks.
- Unique order references (`CG-YYYYMMDD-XXXXXX`), order status lifecycle and
  cancellation restocking.
- Customer order history.
- Admin APIs and screens for the dashboard, product CRUD with image upload,
  categories, brands, orders and status transitions.
- Idempotent demo seed: 6 groups, 15 categories, 20 brands, 27 products
  (18 of them Forge Lab parts), plus demo admin and customer accounts.

### Frontend
- API client with CSRF handling, retry after a backend restart, and typed errors.
- Auth context and session-aware navigation.
- Home, Explore, Product Details and Forge Lab now load live data.
- Forge Lab search, sorting, compatible-only filter and unavailable states.
- Checkout posts real orders, shows server validation/stock/build errors, and
  clears the cart only after success.
- Login, Register and Account order history pages.
- Customer sign-out action on the Account page, reusing the existing logout
  API and CSRF flow.
- Admin console with a distinct dark shell: dashboard, products, categories,
  brands and orders.
- Shared loading, error and status components; all new styles added to
  `src/index.css`.

## Verification results

Checks were run against the running stack (MySQL on 3307, Spring Boot on 8080)
using seeded catalogue data. No browser automation was added to the repository.

### Checkout
- Registered a new customer through `/api/auth/register`; session and `/api/auth/me`
  returned the new account.
- Added the seeded `cooler-peerless-assassin` (490 MAD, stock 14) twice and
  placed an order through `/api/orders`.
- Response: HTTP 201, reference `CG-20261205-DF79WW`, status `PLACED`,
  subtotal `980.00`, delivery `49.00`, total `1029.00`, item quantity `2`,
  line total `980.00`.
- MySQL: one `orders` row, one `order_items` row, and product stock changed
  from 14 to 12.
- The customer account history returned the same reference and status.

### Admin
- Admin login succeeded and `/api/admin/summary` reported `orderCount: 1`,
  `placedCount: 1` and `revenue: 1029`.
- The order list contained the new order.
- `PATCH /api/admin/orders/1/status` moved the order from `PLACED` to
  `CONFIRMED`; MySQL showed `CONFIRMED`.
- An invalid `CONFIRMED → DELIVERED` transition was rejected with HTTP 409
  `INVALID_STATUS_TRANSITION`.
- `CONFIRMED → CANCELLED` succeeded, persisted `CANCELLED`, and restored stock
  from 12 to 14. The customer history then showed `CANCELLED`.
- A signed-in customer received HTTP 403 from `/api/admin/summary`; an anonymous
  request received HTTP 401.

### Logout
- `POST /api/auth/logout` returned HTTP 204.
- `GET /api/auth/me` then returned `{"user":null}`.
- `GET /api/account/orders` then returned HTTP 401.
- The Account page now shows a “Sign out” button that calls the existing
  `logout()` context method and redirects to `/login`.

### Automated checks

| Command | Result |
| --- | --- |
| `cd backend && mvn test` | 12 tests, 0 failures, 0 errors — 7 compatibility unit tests + 5 order integration tests |
| `npm run lint` | exit 0; warnings only (two `set-state-in-effect` warnings in `AuthContext.jsx` and `useApiResource.js`) |
| `npm run build` | exit 0; production bundle generated |

The integration tests cover:
- successful order creation, totals, item persistence, stock decrement and
  account history;
- insufficient stock (`OUT_OF_STOCK`) with no order persisted;
- invalid customer data (`VALIDATION_ERROR`);
- cancellation restocking and persisted status;
- a customer being blocked from the admin API.

They run with `@Transactional` rollback against the development MySQL schema, so
they leave no rows behind but require the MySQL container to be running.

## Known limitations

- `spring.jpa.hibernate.ddl-auto=update` is used for development. There are no
  Flyway/Liquibase migrations yet.
- Backend tests use the development database and roll back; they are not isolated
  in a separate test schema and require MySQL on port 3307.
- There is no retained end-to-end browser test suite. The checkout and admin
  flows were verified through HTTP and MySQL. The earlier Playwright attempt was
  not committed.
- Seeded products reference `/images/products/*.jpg`, but
  `public/images/products/` is not present, so the UI uses its styled category
  fallback. Uploading an image through the admin console works.
- Uploaded files are stored on local disk and replaced images are not cleaned up.
- Sessions are server-side and suitable for one instance. There is no
  remember-me, password reset or email verification.
- Payment is cash on delivery only; no payment gateway is integrated.
- The cart lives in `localStorage`; it is not synchronised across devices.
- Customer emails are not sent on registration or order status changes.
- `GlobalExceptionHandler` logs client-aborted responses as “Unhandled API error”
  even though no order or data change occurs.
- Development configuration values in `compose.yaml` and `application.yml` are
  defaults, not production secrets. Change them before deployment.

## Files of note

- `backend/src/main/java/ma/cyphergear/store/order/OrderService.java`
- `backend/src/main/java/ma/cyphergear/store/security/SecurityConfig.java`
- `backend/src/main/java/ma/cyphergear/store/config/DemoDataSeeder.java`
- `backend/src/main/resources/seed/catalog.json`
- `backend/src/test/java/ma/cyphergear/store/order/OrderFlowIntegrationTest.java`
- `src/pages/Checkout.jsx`
- `src/pages/Account.jsx`
- `src/pages/admin/`
- `src/api/client.js`, `src/api/endpoints.js`
- `compose.yaml`, `.env.example`, `README.md`

## Reproduce the checks

```bash
docker compose up -d mysql
# export the variables from .env first
cd backend && mvn test

cd ..
npm run lint
npm run build
```
