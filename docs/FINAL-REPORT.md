# CYPHERGEAR — Final delivery report

Course: S3-CDL 2025/2026 · Conception UI/UX · Mini projet
Deliverable date: 16/12/2026 · Presentation: 23/12/2026

This report states what was actually completed, what was verified, and what is still
a known limitation. Nothing here is aspirational: every claim below was checked in
this working session.

---

## 1. What the assignment asked for

| Requirement (from the brief) | Status | Where |
| --- | --- | --- |
| Web application, not mobile | Done | React app, desktop-first with responsive layout |
| 4–5 main interfaces | Exceeded (8) | 8 desktop screens in design file and in React |
| At least two personas (profile, goals, needs, motivations, frustrations) | Done | Penpot page `02 — Personas & Empathy`, both source personas preserved |
| One empathy map per persona | Done | Same page: five-quadrant map for each Yassine |
| Information architecture tree | Done | Penpot page `03 — Sitemap & Flow` |
| User flow + task flow | Done | Same page: 8-step main flow and the 19-step card-upgrade task flow |
| Low-fi wireframes of the 4–5 main interfaces | Done | Penpot page `05 — Wireframes`, five grey-box layouts |
| Visual identity: palette, typography, buttons, inputs, cards, spacing | Done | Penpot page `04 — Design System` (`#F6F5FB`, `#6D28D9`, `#171321`, Inter + Cascadia Code, 31 tokens) |
| High-fi mockups of 4–5 interfaces | Done (8) | Penpot page `06 — Desktop Screens` |
| Interactive prototype, at least one full journey | Done | Penpot flow "Main journey: Home to confirmation" |
| React app reproducing the mockups | Done | `src/` — same tokens, type, card anatomy and journey |
| Dossier UI/UX (PDF) | Done | `docs/CYPHERGEAR-UI-UX-Dossier.pdf` (13 pages) |
| Deployment link | Not produced here | Needs your hosting account — see §7 |

---

## 2. Design file

**File:** `CYPHERGEAR — FINAL UX/UI PROJECT` (team `CYPHERGEAR — Final UX-UI`, project `Drafts`).
Both original files are untouched and remain as backups:

- `CYPHERGEAR — UX/UI Design` (my contribution)
- `CYPHERGEAR - UX Design (Copy)` (Soada's contribution)

Final pages:

| Page | Contents |
| --- | --- |
| `00 — Cover & Overview` | Cover, deliverable index, scope, team contributions, design principles, persona conflict note |
| `01 — UX Research` | Methods, five findings, honest limits, primary audience |
| `02 — Personas & Empathy` | Yassine, 21 and Yassine El Mansouri, 24, with one five-quadrant empathy map each |
| `03 — Sitemap & Flow` | Sitemap tree, 8-step main user flow, 19-step task flow with three lanes |
| `04 — Design System` | Foundations board: swatches, type samples, spacing scale, six real components |
| `05 — Wireframes` | Five low-fidelity grey-box layouts |
| `06 — Desktop Screens` | Home, Explore, Product Details, Forge Lab, Cart, Checkout Details, Checkout Review, Order Confirmation |
| `07 — Prototype & Handoff` | Journey map of the wired prototype and what is clickable |

**Prototype:** 67 click interactions; every screen is reachable from Home
(verified by traversing the interaction graph). Header navigation works on all
eight screens.

The persona conflict was **not** resolved silently: both people are kept and the
conflict is flagged on the cover and on page 02. Choosing one is your decision.

---

## 3. Website changes made in this pass

Only what the audit and the brief required. No redesign of working sections.

| File | Change |
| --- | --- |
| `src/components/layout/Navbar.jsx` | Added global search form and a category bar (6 categories + all products) |
| `src/index.css` | Inter font stack, `.header-search`, `.category-bar`, product-art styles, two-line name clamp, card lift + art zoom, hero art float, spotlight media |
| `index.html` | Loads Inter 400–800 from Google Fonts with preconnect |
| `src/components/layout/Footer.jsx` | Removed "Frontend demo project" copy |
| `src/components/products/ProductCard.jsx` | Uses vector product art instead of the generic icon fallback |
| `src/components/products/ProductGallery.jsx` | Gallery uses the same artwork; removed the "photo coming soon" note |
| `src/components/products/productArt.js` | New: maps a product's category/group/id to its illustration |
| `public/images/products/art/*.svg` | New: 17 original vector illustrations (gpu, cpu, motherboard, memory, psu, case, cooler, storage, monitor, keyboard, mouse, headset, mic, webcam, light, chair, desk) |
| `src/pages/Home.jsx` | Hero spotlight now shows product artwork |
| `docs/CYPHERGEAR-UI-UX-Dossier.pdf` | New: 13-page dossier |
| `docs/screenshots/*.png` | New: eight reference screenshots |
| `docs/FINAL-REPORT.md` | This file |

The backend, cart logic, Forge Lab compatibility engine, checkout validation and
routing were **not** modified.

---

## 4. Verification performed

| Check | Result |
| --- | --- |
| `npm run build` | Passes, 2,254 modules, no errors |
| `npm run lint` | Passes, two pre-existing React advisories only |
| Routes | `/`, `/explore`, `/product/:id`, `/forge-lab`, `/checkout`, `/login`, `/register`, `/account`, `/admin/*`, 404 — all render |
| Global search | Submitting the header form navigates to `/explore?q=monitor` and filters the grid |
| Category navigation | `/explore?groups=monitors` shows one product with the active filter chip |
| Product artwork | 27/27 products resolve to an illustration; `naturalWidth` is 400 on load, no broken images |
| Add to cart | Cards add items; header count updates; localStorage persists |
| Cart maths | Quantities, subtotal, free delivery and total recalculate correctly (4 items, 11 960 MAD) |
| Checkout step 1 → 2 | "Continue to delivery" opens the delivery form |
| Checkout validation | Submitting an empty form blocks the step and shows four inline field errors |
| Order confirmation | Code path exists and is designed; **not** exercised against the database to avoid creating a real order |
| Responsive | 390 px and 1440 px verified on Home, Explore, Product Details, Cart and checkout |

---

## 5. Known mismatches between Penpot and the website

These are real differences, listed rather than hidden:

1. **Header.** The website now has a global search field and a category bar; the
   Penpot Home/Explore/Forge Lab screens have the search field but no category bar.
   The website is ahead of the mockups here.
2. **Checkout fields.** The mockup shows email, name, phone, street, city, postal
   code. The working site asks for name, phone, city, address and optional notes,
   because it supports guest checkout without an account. The site is the functional
   reference; the mockup should be updated to match.
3. **Cart thumbnails.** The site uses category icons inside cart rows; the mockup
   uses empty tinted blocks. Both are placeholders.
4. **"Check fit" on Product Details.** Present in the mockup, absent on the website
   (the site links to Forge Lab from the compatibility panel instead).
5. **Confirmation screen.** The mockup is a full page; the site renders it as the
   final state of `/checkout` rather than its own route.

None of these break the journey; each is a one-place change if you want parity.

---

## 6. Assets and data honesty

- **Product imagery.** Image generation was unavailable (invalid credential), so the
  catalogue uses 17 original vector illustrations instead of photographs. They show
  the *type* of hardware, never a specific model, colour or specification. Real
  photos can replace them by dropping files into `public/images/products/`.
- **Prices, stock and delivery times** in the design file are illustrative.
  The website reads real values from the API.
- **No invented specifications.** Product copy on the site comes from the seeded
  database records.

---

## 7. Remaining work to submit

1. **Deploy** the site (Vercel config exists: `vercel.json`) and paste the URL into
   the dossier and the class portal. The front end expects the Spring Boot API;
   `DEPLOYMENT.md` documents the two-process setup.
2. **Decide the persona** (21-year-old student or 24-year-old technician) and delete
   the other from page 02, or keep both with an explicit justification.
3. **Share the Penpot file** with the teacher (view access) and copy the prototype
   flow link into the submission form.
4. Optionally align the four mockup details in §5 so the dossier screenshots match
   the mockups exactly.

---

## 8. Team contributions

| Contribution | Owner |
| --- | --- |
| UX planning, sitemap, main user flow, design system, design tokens, Home / Explore / Forge Lab mockups | Mine |
| Research, persona, empathy map, detailed task flow, Product Details and Checkout wireframes | Soada |
| Consolidation into the final file, all new screens, prototype wiring, React implementation, dossier | Completed in this pass |

The two source files were read and their content re-authored as native, editable
shapes in the final file. Nothing was imported as a screenshot, and no original
file was modified or deleted.
