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

Phase 1 is implemented. The Home page includes the hero, shop-by-category
grid, featured products, Forge Lab promotion, curated collections and service
information. Explore is a working catalogue with search, combined category,
brand, price and stock filters, sorting, product counts, active filter chips and
an empty state. Product cards use the local cart context and fall back to a
styled category illustration when a product image is missing.

Still placeholders: product details, Forge Lab and checkout. Product imagery can
be added under `public/images/products/` using the paths already stored in
`src/data/products.js`.
