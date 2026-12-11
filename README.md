# Nutrivixa — storefront and brand website (Phase 1)

The official website for **Nutrivixa Healthcare**, a women's health brand (PCOS wellness, menstrual cycle, hormonal health and general wellness). It is a premium online store and a corporate brand site in one.

**Phase 1 (this repository, now):** the complete frontend, running on built-in mock data so every page and flow works.
**Phase 2 (later):** API, database, real authentication, payments, security hardening and Render deployment, in the private `nutrivixa.backend` repository.

- React 19 + Vite + Tailwind CSS 4, built as a static site
- Bodoni Moda (display, echoing the logo wordmark) with Hanken Grotesk (text); smooth scrolling (Lenis), scroll-linked motion and pointer 3D tilt, all switched off for reduced motion
- Mobile-first, neomorphic design with glass bottom bar, panels and pop-ups
- Colours taken from the official logo (see `src/styles/theme.css`)
- One service layer for all data, so the mock API can be swapped for the real one without touching pages

---

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # optional, defaults work for local use
npm run dev                  # http://localhost:5173
```

Production build and local preview:

```bash
npm run build                # outputs dist/
npm run preview              # http://localhost:4173
```

### Trying the flows

Everything runs in the browser on mock data saved in `localStorage`.

| What | How |
| --- | --- |
| Customer account | Register with any email. Login then works with that email. **Passwords are not stored or checked in Phase 1.** Two sample orders are added to every new account so tracking and returns can be tried at once. |
| Coupons | `WELCOME10` (10% off), `NV100` (₹100 off above ₹999). Both are sample codes. |
| Admin panel | Go to `/admin`. In Phase 1 **any** admin ID and password open it. |
| Reset | Admin > Site settings > *Reset all demo data*. |

---

## Environment variables

All variables are public (they are bundled into the JavaScript). **Never put secrets or passwords in them.**

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_BASE_PATH` | `/` | Folder the site is served from. `/nutrivixa.github.io/` for the GitHub Pages project URL, `/` for a custom domain. |
| `VITE_SITE_URL` | `http://localhost:5173` | Public **origin** only (no path, no trailing slash), e.g. `https://ozylixcare.github.io`. The base path is added automatically. Used for canonical links, Open Graph tags, `sitemap.xml` and `robots.txt`. |
| `VITE_USE_MOCK_API` | `true` | `true` uses the in-browser mock API. `false` sends requests to `VITE_API_BASE_URL`. |
| `VITE_API_BASE_URL` | — | Base URL of the Phase 2 API, e.g. `https://api.nutrivixa.com/v1`. |
| `VITE_WHATSAPP_NUMBER` | — | Fallback WhatsApp number (digits with country code). The number saved in Admin > Site settings takes priority. |

---

## Deployment

### GitHub Pages (set up)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

1. Repository **Settings > Pages > Build and deployment > Source: GitHub Actions** (already enabled if the first deploy succeeded).
2. Default address: `https://ozylixcare.github.io/nutrivixa.github.io/`.
3. To change settings without editing code, add **repository variables** (Settings > Secrets and variables > Actions > Variables) with the names in the table above.

**Custom domain:** add the domain in Settings > Pages, then set the variables `VITE_BASE_PATH=/` and `VITE_SITE_URL=https://yourdomain.com` and re-run the workflow.

### Render static site (Phase 2 option)

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Environment: the variables above
- Add a rewrite rule `/*` → `/index.html` (status 200) so new routes work on refresh. Known routes already have their own HTML file.

### How direct links and refresh work on static hosting

`scripts/postbuild.mjs` runs after `vite build` and:

- writes `dist/<route>/index.html` for every page, product and article, each with its own title, description, canonical URL and Open Graph tags (so links shared on WhatsApp or social media show the right preview, and refresh returns HTTP 200);
- writes `dist/404.html` as the app shell, so any other URL (account pages, new products added in admin) still opens the app;
- writes `sitemap.xml` and `robots.txt`.

---

## Project structure

```
src/
  config/        env.js (environment), brand.js (brand constants, health disclaimer)
  styles/        theme.css (THE theme file: palette, fonts, shadows), index.css
  services/
    client.js    the one place that talks to a backend (mock or real)
    index.js     domain services used by pages (catalog, content, auth, account, orders, admin)
    mock/        data.js (sample data) and server.js (in-browser mock API)
  context/       cart, wishlist, auth, settings, toasts
  components/
    ui/          design system: buttons, form fields, modal, drawer, image slot, SEO…
    layout/      header, footer, mobile bottom bar, menu, live chat
    home/        home page sections and hero slider
    product/     product card, gallery, reviews
    account/     address form, order timeline
    admin/       schema-driven form fields, resource manager, collection schemas
  pages/         one file per page (account/, admin/, auth/, legal/ sub-folders)
scripts/
  postbuild.mjs  per-route HTML, 404.html, sitemap, robots
  smoke-test.mjs browser test of every page and the main flows
```

### Replacing mock data with the real API (Phase 2)

1. Build the backend so it answers the paths listed in `src/services/index.js` (the same ones `src/services/mock/server.js` implements, with the same JSON shapes).
2. Set `VITE_USE_MOCK_API=false` and `VITE_API_BASE_URL`.
3. The client sends `credentials: 'include'`, so the API should use an httpOnly session cookie and allow the site's origin in CORS. Prices, stock, coupons and shipping must be recalculated on the server (the mock already does this in `POST /orders`).
4. Admin login: the API compares the admin ID and password with environment variables set in Render (store a password hash, not the password). Nothing about admin credentials lives in this repository.

### Adding products, categories and variants

Everything is managed in the admin panel with no code changes. Forms are generated from `src/components/admin/schemas.jsx`; adding a field there adds it to the form.

### Images

No images are bundled except the logo. Every image slot (`ImageSlot` component) has a fixed aspect ratio, lazy loading and an alt text that is edited in the admin panel. Until an image is uploaded it shows a branded placeholder. In Phase 1, uploads are resized in the browser and saved in `localStorage` (about 5 MB in total); Phase 2 moves them to cloud storage.

| Slot | Suggested size |
| --- | --- |
| Hero banner | 2100 × 900 px (mobile crops to 4:5, keep the subject centred) |
| Product images | 1200 × 1200 px, square |
| Article cover | 1600 × 900 px |
| Ingredient / card images | 1200 × 800 px |

---

## Content rules built in

- Company details, certifications, manufacturing claims and reviews are **clearly labelled placeholders**. Text in `[square brackets]` shows a *Placeholder* chip on the site.
- Sample products show a *Sample product* badge; sample reviews show *Placeholder* and are never output as structured data.
- No copy claims to cure, treat or prevent PCOS or any disease. A health disclaimer appears on shop, product and education pages.
- Legal pages carry a **DRAFT** banner until approved text is supplied (`src/pages/legal/legalContent.js`).

## Accessibility and performance

- Visible focus ring, skip link, keyboard-operable menus, tabs, dialogs and carousel; labelled form fields with inline errors.
- Animations are light and turn off with the system *reduce motion* setting (the hero slider stops auto-playing).
- Pages are code-split; the admin panel is a separate bundle public visitors never download. Fonts are self-hosted.

## Testing

```bash
npm run build
npx vite preview --port 4173 &
CHROME_PATH=/path/to/chrome npm run test:e2e
```

The smoke test opens every page at phone (390 px), tablet (820 px) and desktop (1440 px) sizes, checks for console errors, horizontal overflow, a page heading, a page title, and that the chat button never covers the bottom bar or the sticky add-to-cart bar. It then runs registration, search, filters, tier pricing, cart, coupons, save for later, wishlist, checkout, order tracking, return request with photo, addresses, account deletion, and admin flows (adding a category and product, changing the WhatsApp number).
