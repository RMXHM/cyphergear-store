# CYPHERGEAR

A complete tech e-commerce storefront built with React 19 + Vite. The customer
journey (catalogue, Forge Lab PC builder, cart, cash-on-delivery checkout,
account order history) and the admin console (products, categories, brands,
orders) all run in the browser against a persisted local catalogue — no server,
database or API is required.

## Deliverables

| Deliverable | Location |
| --- | --- |
| UI/UX dossier (PDF) | `docs/CYPHERGEAR_FINAL_DOSSIER.pdf` |
| Penpot design export | `docs/CYPHERGEAR_Penpot_Complete_Export.pdf` |
| Product photo licences | `docs/ASSET-MANIFEST.md` and `/credits` |
| Application source | this repository |
| Deployment guide | [`DEPLOYMENT.md`](DEPLOYMENT.md) |

The Penpot file is the visual source of truth for the screens; the React app
implements that design system and the same purchase journey.

## Stack

- React 19 + Vite
- React Router 7 (client-side routes, SPA fallback on Vercel)
- Lucide React icons
- Plain CSS with custom properties
- Catalogue, cart, sessions and orders persisted in `localStorage`

## Product photography

Sixteen listings use openly licensed photographs (CC0, public domain, CC BY,
CC BY-SA) sourced from Wikimedia Commons. The remaining eleven keep the original
CYPHERGEAR SVG illustrations, because the only available photographs would have
shown a different model, a misleading specification, or another manufacturer's
branding on a fictional house brand.

- Every photo credit, licence link and modification note:
  `docs/ASSET-MANIFEST.md`
- Customer-facing credits page: `/credits` (linked from the footer)
- Files: `public/images/products/<slug>.jpg`, 1400 × 1400 px
- Fallbacks: `public/images/products/art/*.svg` (never deleted)

Cards and galleries layer the photograph over the illustration. If a photo is
missing or fails to load, the illustration stays visible — no broken images.

## Local development

```bash
npm install
npm run dev       # http://localhost:5173
```

No environment variables, Docker containers or database are needed. The first
page load seeds the demo catalogue into `localStorage`.

## Build and checks

```bash
npm run build        # production build in dist/
npm run preview      # serve dist/ locally
npm run lint         # oxlint
npm run check:images # verify every product asset, credit and SVG fallback
```

## Demo accounts

Seeded locally in the browser:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@cyphergear.ma` | `Admin#Cypher2026` |
| Customer | `demo@cyphergear.ma` | `Demo#Cypher2026` |

The admin console is at `/admin`. Guest checkout works without an account.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home, category grid, featured gear, spotlight |
| `/explore` | Catalogue with search, filters and sorting |
| `/product/:id` | Product detail, gallery, add to cart |
| `/forge-lab` | PC builder with compatibility checks |
| `/checkout` | Cart → delivery → review → confirmation |
| `/login`, `/register` | Demo authentication |
| `/account` | Order history |
| `/credits` | Photography and licence credits |
| `/admin` | Admin console (products, categories, brands, orders) |

Order references use `CG-YYYYMMDD-XXXXX`. Delivery is free over 1 500 MAD,
otherwise 49 MAD. Payment is cash on delivery only.

## Project structure

```text
public/
├── images/products/          # licensed photographs, <slug>.jpg
│   └── art/                  # original SVG illustrations (fallbacks)
src/
├── api/                      # local API surface + localStorage store
├── components/               # layout, products, cart, common UI
├── context/                  # cart and auth providers
├── data/                     # catalogue seed, categories, image credits
├── hooks/                    # data loading, auth, cart
├── pages/                    # customer routes
│   └── admin/                # admin console routes
├── utils/                    # catalogue, checkout, compatibility helpers
├── App.jsx
└── index.css
scripts/check-product-images.mjs
vercel.json                   # SPA routing + asset caching
```

`backend/` still contains the earlier Spring Boot + MySQL implementation. It is
kept for academic reference only: the deployed site does not call it, and no
build step, route or runtime depends on it.
