# CYPHERGEAR Deployment Guide

CYPHERGEAR is a **frontend-only** React + Vite application. It builds to static
files and runs entirely in the browser: the catalogue, cart, demo accounts and
orders are persisted in `localStorage`.

The earlier Spring Boot + MySQL service in `backend/` is retained for academic
reference only. Nothing in the deployed site calls it — there is no API proxy,
no `localhost:8080`, and no server-side dependency.

---

## 1. Architecture

```text
Browser
  |
  | HTTPS
  v
Vercel (static Vite build from dist/)
  |
  ├── /                  -> index.html (SPA)
  ├── /product/:id       -> index.html (SPA fallback)
  ├── /assets/*          -> hashed JS/CSS, immutable cache
  └── /images/products/* -> licensed photography and SVG fallbacks
```

All state lives in the browser. Reloading a direct route is handled by the
`vercel.json` rewrite to `/index.html`; existing files are served first, so
images never fall through to the SPA.

---

## 2. Vercel configuration

`vercel.json` (committed) sets:

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Rewrite | all unmatched routes → `/index.html` |
| Caching | `/assets/*` immutable, `/images/*` one week |

Project settings in the Vercel dashboard must match those values. No environment
variables are required.

---

## 3. Deploying

### From Git

1. Push `main` to `https://github.com/RMXHM/cyphergear-store`.
2. Vercel builds the new commit automatically.
3. Promote the preview to production, keeping the existing production domain.

### From the CLI

```bash
npm install
npm run build
vercel deploy --prod
```

---

## 4. Verifying a deployment

Check the deployed URL:

- `/` renders the hero, categories and featured gear with photographs.
- `/explore` lists 27 products; search, filters and sorting respond.
- `/product/nova-x1-keyboard` shows the photograph; refresh the page and it still loads.
- `/product/vector-pro-mouse` shows the SVG illustration (no photo exists for it).
- `/credits` lists every photograph with author and licence.
- Add to cart → `/checkout` → delivery → review → place order shows a
  `CG-YYYYMMDD-XXXXX` confirmation.
- The browser network panel shows no requests to `snapdeploy`, `localhost:8080`
  or `/api/*`.

---

## 5. What was removed from the deployment

| Removed | Reason |
| --- | --- |
| `/api/*` and `/uploads/*` rewrites in `vercel.json` | Pointed at the retired SnapDeploy container |
| Vite dev proxy to `localhost:8080` | No backend to proxy to |
| `src/api/client.js` (fetch + CSRF client) | Dead code; nothing imported it |

The `backend/`, `compose.yaml`, `.neon/` and database artefacts are untouched on
disk and in Git, but they are not part of the build or runtime.
