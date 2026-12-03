# MNRH-ED Standing Order Hub

Emergency Department clinical standing order system for **Maharat Nakhon Ratchasima Hospital** (โรงพยาบาลมหาราชนครราชสีมา). 100% client-side React single-page app, built with Vite and published to GitHub Pages — no backend, nothing sent to a server. ER NOTE and Home Medication drafts (which include the HN) are kept only in the browser's `localStorage`. Once a draft has gone 24 hours without edits it is removed at the next expiration check, so an idle draft can outlive 24 hours until that check runs. ER NOTE checks when a page opens or becomes visible again; Home Medication checks only when the page opens.

## Architecture

**React single-page app** (Vite 8, React 19, React Router 8 with hash routes, `vite-plugin-pwa` for the offline service worker). Every order and tool is a route; each page is its own code-split chunk, and all of them are fetched in the background after the first screen, so moving between pages never waits on the network.

```
index.html                       ← Vite entry (CSP added at build time)
vite.config.js                   ← build, PWA precache, legacy redirects, docs/ copy, vitest
src/
├── main.jsx, App.jsx            ← legacy ?order= redirect, hash router, update toast
├── route-table.js               ← every route, its old .html path, the portal register
├── pages/
│   ├── Portal.jsx               ← register: search, recent, remembered V1/V2
│   ├── orders/                  ← rt-PA V1/V2, NSTEMI V1/V2, STEMI, PE, heparin, antivenom V1/V2, sedation, anaphylaxis
│   ├── tools/                   ← drip, NIHSS V1/V2, MgSO4, RSI (React state) and TB, electrolyte,
│   │   └── scripts/             ←   burn, abx, score hub, resus, home medication (original DOM script per page)
│   └── er-note/                 ← ER NOTE hub, 7 templates, draft registry (schema v2), sidebar
├── components/                  ← top bar, order action bar, print header / sticker, page shell
├── engines/                     ← clinical engines (ES modules): stroke, STEMI, NSTEMI anticoag, OB, burn, abx, electrolyte…
├── lib/                         ← per-page stylesheets, form helpers, blank print, Thai date/time, storage
└── styles/                      ← shared CSS (Dose/navy tokens, print, ER NOTE, tool screen) and self-hosted fonts
docs/                            ← source PDFs and images (copied into the build; the referenced ones are precached)
tests/                           ← vitest: engine suites and page suites rendered in jsdom
├── CONTEXT.md                   ← Domain glossary & ubiquitous language
├── DESIGN.md                    ← Design system & UI components
└── CHANGELOG.md                 ← Version history
```

## Deployment

GitHub Pages at **NTWKKM/er-hub** (`https://ntwkkm.github.io/er-hub/`). Pushing to `main` runs `.github/workflows/deploy.yml`: install, test, `vite build`, publish `dist/` with `actions/deploy-pages`. The repository's Pages source must be **GitHub Actions** (Settings → Pages → Build and deployment). `.github/workflows/test.yml` runs the tests, the build and `pnpm audit` on pull requests.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # dist/
pnpm preview    # serve dist/ at http://localhost:4173
```

Old links keep working: each former page path (for example `orders/rtpa.html?print-blank-direct=true`) is a small file in the build that forwards to its route (`#/orders/rtpa?print-blank-direct=true`), and `index.html?order=<slug>` opens that order.

## Key Design Rules

- **React, built with Vite** — routes in `src/route-table.js`; a page mounts its own stylesheets only while it is on screen (`src/lib/useStyles.js`), so page systems never leak into each other.
- **Runtime dependencies** — `react`, `react-dom`, `react-router`. Everything else (fonts, engines, PDFs) ships from the repo; no CDN.
- **Offline** — the generated service worker precaches every page chunk, the fonts and the referenced source PDFs; a new deploy waits for **Update** so an order being written is never reloaded under the user.
- **One app version** — `package.json` `version` is the version shown in the top bar (with the build date); the newest `CHANGELOG.md` entry must match (`tests/release.test.js`).
- **ER NOTE is standalone** — its own stylesheet and draft registry (`src/pages/er-note/`), no order components.
- **Print output is plain text** — black-on-white A4, no screen-only UI.
- **Labelled controls** — every form control needs an accessible name; `tests/app-guards.test.jsx` renders every route and checks.
- **No `alert()` in orders** — non-blocking validation (`useFieldErrors`); checked by the same guard.

See `ARCHITECTURE.md`, `DESIGN.md`, and `CONTEXT.md` for full specifications. See `CHANGELOG.md` for version history.

## Testing

```bash
pnpm install
pnpm test
```

Runs 634 tests with Vitest. Engine suites (`calc`, `clinical`, `anticoag`, `stroke`, `STEMI`, `OB`, `burn`, `electrolyte`, `abx`, `drug-data`) run in Node; page suites render the real React pages in jsdom through `tests/helpers/page.jsx` and drive them as a user would (rt-PA print guards and weight confirmation, NSTEMI eGFR override, antivenom blank sheets, ER NOTE draft retention and reload, TB weight bands, burn, electrolyte, score hub, resus timer, portal). `tests/app-guards.test.jsx` renders every route. Tests are dev-only — they never ship to the browser.
