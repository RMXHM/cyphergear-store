# CYPHERGEAR

A bright, high-contrast tech e-commerce storefront built with React and Vite.
Frontend-only: product data and cart state are local, with no backend, database
or external API.

## Stack

- React 19 + Vite
- React Router for navigation
- Lucide React for icons
- Plain CSS with custom properties

## Scripts

```bash
npm install
npm run dev      # start the Vite dev server
npm run build    # production build
npm run preview  # preview the production build
npm run lint     # run Oxlint
```

## Structure

```text
src/
├── assets/            # local images and static media
├── components/
│   ├── layout/        # shell, header, footer
│   ├── products/      # product cards, grids, filters
│   ├── cart/          # cart lines and summaries
│   └── common/        # shared UI primitives
├── pages/             # route-level views
├── data/              # local product and PC-part catalogues
├── context/           # cart state provider
├── hooks/             # reusable hooks
├── utils/             # compatibility rules
├── App.jsx            # route table
├── main.jsx           # app entry
└── index.css          # design tokens and global styles

public/
└── images/            # public product imagery
```

## Status

Phase 2 is implemented. The full frontend shopping journey runs against local
data:

- **Home** — hero, shop-by-category grid, featured products, Forge Lab
  promotion, curated collections and service information.
- **Explore** — searchable catalogue with combined category, brand, price and
  stock filters, sorting, counts, active filter chips and an empty state.
- **Product details** — image gallery with a styled fallback, description,
  specifications, stock, quantity selector, add-to-cart and related products.
- **Forge Lab** — guided eight-part PC builder with live totals, a budget
  indicator, plain-language compatibility feedback and complete builds that can
  be added to the cart.
- **Cart and checkout** — quantity controls, item removal, free-delivery
  threshold, Moroccan delivery form with validation, order review and a
  simulated confirmation with an order reference.

Everything is still local and frontend-only: no backend, authentication,
payment gateway or database. The cart persists in `localStorage`; orders are
simulated in the browser. Product imagery can be added under
`public/images/products/` using the paths already stored in
`src/data/products.js`.
