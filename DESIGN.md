# Design System Guidelines

> **Paths (ADR-50, v4.0.0):** the app is now React. Shared CSS moved from `shared/` and `tools/screen/` to `src/styles/`, pages are under `src/pages/`, and the top bar, action bar and validation are React components and hooks. Historical notes below may still name the old static files.

### Unified Clinical Blue Theme (2026-12-31)

Unified all 9 `--dom-*` clinical domain tokens in `src/styles/ui/tokens.css` and `src/styles/screen/tokens.css` onto a single **Clinical Blue** palette (`--dom-blue-bg: oklch(94.2% 0.032 258)`, `--dom-blue-edge: oklch(75% 0.085 258)`, `--dom-blue-fg: oklch(36% 0.110 262)`), removing per-domain multi-color coding across the Portal icon badges, Score Hub tabs, and active Orders/Tools while preserving Deep Clinical Navy `TopBar`, Cool Slate Canvas, semantic clinical risk tiers (`--clin-ok/warn/urgent/danger`, including Burn `.tbsa-banner.severity-major` using `--clin-urgent-*`), 960px layout, and 100% untouched `@media print` A4 output.

### Clinical Color Restoration, Portal Top-Nav Filters & Score Hub 5 Tabs (2026-12-30)

Restored clinical semantic color hierarchy, streamlined Portal navigation, and consolidated Score Hub into 5 clinical-system tabs while preserving 100% of `@media print` A4 rules and leaving all Prototype screens untouched:

- **Deep Clinical Navy TopBar, Cool Slate Canvas & Domain Tokens (`src/styles/ui/tokens.css`, `src/styles/ui/top-bar.css`, `src/styles/screen/tokens.css`, `src/styles/screen/tool-screen.css`, `src/styles/ui/action-bar.css`, `src/styles/base.css`):** restored Deep Clinical Navy TopBar (`--bar-bg: oklch(26.5% 0.088 264)`), Cool Slate Canvas (`--color-paper: oklch(94.2% 0.012 252)`), subtle elevation, and 9 semantic clinical domain tokens (`--dom-*`).
- **Portal Hub (`src/pages/Portal.jsx`, `src/styles/ui/portal.css`):** removed the `Recent` section completely, moved category filters (`All / Orders / Tools`) into the sticky navy Top Nav (wrapping cleanly to a 2nd sub-row at `<= 48rem`), and added colored `34x34px` clinical domain icon badges on every row.
- **Score Hub (`src/pages/tools/ScoreHub.jsx`, `src/pages/tools/score-hub.css`, `src/pages/tools/scoreHubModel.js`):** removed the redundant 9-button `.score-quick-chips` strip; reorganized into 5 clinical system tabs (`sepsis` default, `cardiac` combining HEART + GRACE, `pe`, `abcd2`, `aws`) inside `.score-nav-bar` with right-aligned `ล้างทั้งหมด` + `?` popover trigger; added dynamic semantic tinted `.result-banner--{ok,warn,urgent,danger,info}` cards.
- **Active Tools & Orders (`@media screen` only):** restored semantic clinical colors and dynamic risk-tier cards across `DripCalculator`, `ElectrolyteHub`, `Mgso4Calculator`, `burn-manager.css`, `home-medication.css`, `nihss-v1/v2.css`, `tb-calculator.css`, `PretermLabor`, `SeverePreeclampsia`, `NstemiOrder`, `nstemi-v1/v2.css`, `rtpa-v1/v2.css`, and `rtpa-order.css`. Zero `@media print` rules or Prototype files modified.

### Single-Column 960px Tools Redesign (2026-12-30)

Converted the 6 active split-workbench calculators (`DripCalculator`, `TbCalculator`, `Mgso4Calculator`, `BurnManager`, `ElectrolyteHub`, `ScoreHub`) from PR #40's 2-column sticky-aside layout into a calm, centered **single-column vertical flow (`max-width: 960px`)** while keeping PR #40's Swiss Clinical Light Minimal aesthetic (48px light `TopBar`, flat 1px hairlines, `?` `GuidelinesPopover`, zero drop shadows, Hallmark Floor tokens, and 100% untouched `@media print` and Prototype files):

- **Shared Tokens & Workbench Base (`src/styles/screen/tokens.css`, `src/styles/screen/tool-screen.css`, `src/styles/base.css`):** set `--container: 960px`, `--bar-max: 960px`, `.container` / `.tool-tip-bar-inner` centered at `max-width: 960px`, `.workbench-split` / `.workbench-split--even` to `grid-template-columns: minmax(0, 1fr)`, and `.workbench-result` to `position: static` (non-sticky).
- **Drip, TB & MgSO4 (`drip-calculator.css`, `tb-calculator.css`, `Mgso4Calculator.jsx`):** stacked inputs above non-sticky result panels centered at `960px` while keeping compact internal sub-grids (Drip weight presets & stacked `?` popover label row, TB 2-column desktop `.section-grid` with hairline divider collapsing `< 900px`).
- **Burn Manager & Electrolyte Hub (`BurnManager.jsx`, `burn-manager.css`, `ElectrolyteHub.jsx`, `electrolyte-hub.css`):** removed sticky right asides in favor of a 3-tier vertical flow at `960px` — Patient/Lab inputs -> compact full-width non-sticky Summary strip (Burn horizontal TBSA + 2-col live fluid rates; Electrolyte 4-col Live KPIs + 4-col telemetry rows + single horizontal action row with right-aligned `Guidelines`) -> Accordion modules / Tabs below.
- **Score Hub (`score-hub.css`):** 12 score views (CIWA-Ar + AWS Wetterling 1997, NEWS2, MEWS, SIRS, Empiric Abx, ABCD2, HEART, GRACE, Wells PE, Revised Geneva, PERC) stack Inputs -> full-width non-sticky Result & Interpretation card (`.clinical-guidance-box` capped at `72ch`) -> active-sheet Quick-Reference Cheat Sheet (`#score-summary-card`, formula banner, scoring grid, 4-column Risk / Outcome / Management legend, Copy & scoped Print via `.is-printing-cheat-sheet`) centered at `960px`, with wrapped mobile `.sub-nav`, horizontally scrollable mobile cheat-sheet tables, and `var(--color-focus)` focus rings.

### Swiss Clinical Light Minimal Redesign (2026-12-29)

Production-only Swiss Clinical Light Minimal pass across the Portal, Orders (rt-PA V1/V2, NSTEMI V1/V2), and active Clinical Tools (`DripCalculator`, `ElectrolyteHub`, `BurnManager`, `TbCalculator`, `Mgso4Calculator`, `ScoreHub`, `NihssV1/V2`, `HomeMedication`), keeping 100% of `@media print` A4 output and all Prototype/ER NOTE files untouched (`pnpm test`: 39/39 files, 830/830 tests; `pnpm build`: exit 0):

- **Light Minimal 48px `TopBar` (`src/styles/ui/top-bar.css`, `src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`):** shifted from dark navy chrome to a crisp light minimal `48px` bar with solid `--bar-bg`, hairline bottom divider (`--bar-rule`), quiet `Online` status text, high-contrast amber `Offline` pill (`--clin-warn-dark`), and subtitle hidden unless `data-bar-source` is explicitly set.
- **Flat Hairline OKLCH Tokens (`src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`, `src/styles/ui/action-bar.css`, `src/styles/ui/base.css`):** flattened drop shadows in favor of 1px hairline borders (`--color-rule-soft`, `--color-rule`), opaque flat `ActionBar`, removed `transform` hover/press bounce, and calm `--color-accent-soft` active/selected states.
- **1-Screen Split Workbench Tools (`src/styles/screen/tool-screen.css`, `drip-calculator.css`, `tb-calculator.css`, `burn-manager.css`, `electrolyte-hub.css`, `score-hub.css`):** recomposed active calculators into `.workbench-split` (inputs left, sticky live results/alerts/EMR copy right at `>= 64rem`; single-column below) and flattened NIHSS screen tables to horizontal hairlines (`nihss-v1.css`, `nihss-v2.css`).
- **Progressive Disclosure via `?` / `GuidelinesPopover` (`src/components/GuidelinesPopover.jsx`, `src/styles/base.css`):** added reusable `InfoPopoverTrigger` (`?`) and `.info-popover-panel` (hidden in `@media print`) to tuck secondary guidelines, titration references, HAD warnings, hepatitis re-challenge steps, and MgSO4/Score/NIHSS reference boxes off the main canvas while keeping active safety alerts visible.
- **Portal Default-Collapsed Prototypes (`src/pages/Portal.jsx`, `src/styles/ui/portal.css`, `tests/portal.test.jsx`):** compact centered register (`--container: 880px`, `--row-min: 52px`), flat hairline rows and V1/V2 segmented switch, with Prototypes collapsed by default behind `#hub-hide-proto` (`Show prototypes (10)` / `Hide prototypes`; search still matches and reveals prototypes while collapsed).
- **Exclusions Verified:** zero Prototype files touched (`Stemi.jsx`, `Pe.jsx`, `Heparin.jsx`, `antivenom/*`, `Sedation.jsx`, `Anaphylaxis.jsx`, `src/pages/er-note/*`, `src/styles/er-note.css`, `RsiChecklist.jsx`, `ResusTimer.jsx`, `AbxRenalDosing.jsx`), and all `@media print` layout blocks locked (only `.info-popover-panel` added to the screen-only hide selector).

### Compact Minimal Typography & Spacing Pass (2026-12-28)

> **1200×780 balanced tuning (2026-12-28):** relaxed the shared screen scale slightly to a comfortable desktop sweet spot for `1200×780` viewports (`--text-xs: 11.5px`, `--text-sm: 13px`, `--text-md: 14px`, `--text-lg/section: 16px`, `--text-xl: 18px`, `--space-xs/sm/md/lg/xl/2xl: 8/12/16/24/36/56px`, `--control-h: 38px`, `--bar-h: 52px`, `--radius-input/sm: 7px`; ER NOTE body `13.5px`, `line-height: 1.45`), leaving `@media print` and `@media (pointer: coarse)` untouched.

> **Portal Hub update (2026-12-28):** `Portal.jsx` and `src/styles/ui/portal.css` reverted from the 4-column Bento Grid back to the compact single-row register list (`--container: 960px`, `--row-min: 54px`, `grid-template-columns: 32px 3.2rem minmax(0, 1fr) auto`, right chevron on single-version rows, recessed `--color-paper-2` Prototype list).

Global screen-only compaction across the Portal, Orders, Tools, and ER NOTE while preserving 100% of `@media print` A4 output and touch-device ergonomics (`@media (pointer: coarse)` stays `44px` controls and `16px` input font):

- **Core Tokens (`src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`, `src/styles/er-note.css`):** stepped down `--text-sm` `0.8125 → 0.75rem` (12px), `--text-md` `0.9375 → 0.8125rem` (13px), `--text-lg` `1.075 → 0.9375rem` (15px), `--text-xl` `1.25 → 1.0625rem` (17px), `--text-2xl` `1.5 → 1.25rem` (20px), `--text-3xl` `1.8 → 1.5rem` (24px), `--text-xs` held at `0.6875rem` (11px); tightened spacing (`--space-xs: 6px`, `--space-sm: 8px`, `--space-md: 12px`, `--space-lg: 16px`, `--space-xl: 24px`, `--space-2xl: 36px`), radii (`--radius-card: 10px`, `--radius-input/sm: 6px`, `--radius-xs: 4px`), `--control-h: 36px`, `--bar-h: 48px`, and `screen/tokens.css` `--gutter: 16px`. Original `--space-3xs..lg` values are explicitly restored inside `@media print { :root { ... } }` so print spacing stays pixel-identical.
- **Chrome & Base (`top-bar.css`, `action-bar.css`, `portal.css`, `base.css`, `ui/base.css`, `screen/base.css`, `tool-screen.css`, `er-note.css`):** reduced top bar height `58 → 48px` and logo `34/36 → 28px`, compacted action bar and `BottomTipBar` buttons (`36px` / `32px`), tightened Portal Bento tile heights (`--row-min: 100px`, featured `108px`, proto `84px`), and lowered running line-height to `1.45` (`1.4` on ER NOTE).
- **Per-Page Screen Overrides (`drip-calculator.css`, `tb-calculator.css`, `electrolyte-hub.css`, `score-hub.css`, `home-medication.css`, `nihss-v1/v2.css`, `rtpa-v1/v2.css`, `nstemi-v1/v2.css`, `burn-manager.css`, `rsi-checklist.css`):** aligned `--*-fs-*` screen variables and compact pill/button heights with the new scale (`burn-manager.css` `.tbsa-big-num` `3.5rem → 2.5rem`).

### Hallmark Restraint & De-Slop Polish (2026-12-28)

Follow-up `redesign: polish` pass keeping the Clinical Bento Grid, 1–2 primary cards, bottom `GuidelinesPopover`, all DOM IDs, clinical copy, tests, and `@media print` A4 output intact:

- **Flat Chrome & Zero Glow/Glass Haze (`src/styles/ui/tokens.css`, `src/styles/ui/top-bar.css`, `src/styles/ui/action-bar.css`, `src/styles/base.css`, `src/styles/screen/tool-screen.css`):** replaced top-bar vertical gradient sheens with solid `--bar-bg`, dropped CTA drop-shadow glows (`--shadow-btn-primary` / `--shadow-btn-primary-hover: none`), replaced frosted `backdrop-filter: blur(12px)` bottom bars (`ActionBar`, `.tool-tip-bar`) with crisp opaque `--color-surface` + `--color-rule` hairline borders, removed `transform: scale(...)` press wobble across chrome and button controls, and added `scrollbar-color: var(--color-rule) transparent` (`WARN F16` cleared).
- **No Decorative Status Dots (Hallmark Gate 63):** removed `.bar-status::before` and `.nav-status::before` colored dots; `Online` renders as quiet muted text on the bar, while `Offline` retains its amber pill tint and border so state remains unmistakable.
- **Unboxed Bento Card Metadata (`src/styles/ui/portal.css`):** stripped rounded tile boxes from `.row-icon` (now quiet inline `20px`/`22px` icons), removed pill chrome from `.row-code`, `.group-count`, and `.filter-count` (now plain tabular mono text), replaced `.hub-filters` inset shadow with a 1px hairline border, and calmed `.item.is-featured .row:hover` to `var(--shadow-card-hover)`.
- **Redundant Divider Removal (`portal.css`, `base.css`, `drip-calculator.css`, `nstemi-v2.css`, `tb-calculator.css`, `score-hub.css`, `electrolyte-hub.css`, `rtpa-v1.css`, `rtpa-v2.css`):** dropped screen-only `border-top` rules on Portal `.group--proto` and `.foot` (recessed cards and whitespace already separate sections), removed internal card dividers on TB `.result-box`, rt-PA V1 `.form-section-time`, and rt-PA V2 `.patient-section`, and removed card heading underlines (`.theme-stroke/cardiac h3`, `.theme-neutral h3`, `.patient-header-row`, `.panel-header`, `.section-card-title`, `.result-header`, `.calc-card-title`, `.patient-card-header`, `.flowsheet-panel-title`, `.card-header`). Functional table rules, tab underlines, and all `@media print` rules remain intact.
- **Score Hub Search Box Removed (`ScoreHub.jsx`, `score-hub.css`):** removed `#score-search`, dropdown, and `/` focus shortcut; the 8 quick-jump chips, `#score-reset-all`, tabs, and summary-row jumps remain.

### Clinical Bento Grid & Card Modules — Hallmark De-Slop Pass (2026-12-27)

Upgraded the Portal Hub and Active clinical screens from flat rows/borderless columns into a restrained, Swiss-clinical **Bento Grid & Card** architecture (`0 FAIL` in Hallmark `sloplint.mjs`), stripping SaaS AI-slop tells (colored top accent stripes, gradient hero washes, hover-float `translateY` bounce, `"Open >"` glued link arrows, redundant `"Standing Order"` pill badges, and literal `oklch` shadows outside `:root`) while keeping 100% of `@media print`, DOM IDs, clinical copy, and test contracts untouched:

- **Shared Bento Tokens (`src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`):** cool slate canvas `--color-paper` (`oklch(93.6% 0.012 252)`), elevated near-white `--color-surface` (`oklch(99.7% 0.002 252)`), soft inner-well `--color-paper-2` (`oklch(95.8% 0.009 252)`), `12px` card radius (`--radius-card`), `8px` control radius (`--radius-input` / `--radius-sm`), and crisp hairline + whisper elevation (`--shadow-card`, `--shadow-card-hover`, `--shadow-result`).
- **Portal Hub Clinical Bento Grid (`src/pages/Portal.jsx`, `src/styles/ui/portal.css`):** widened container to `1120px` with a responsive `4 → 2 → 1` column Bento Grid (`ol.list`). Active Standing Orders (`01 rt-PA`, `02 NSTEMI`) span 2 columns (`li.item.is-featured`) with hierarchy earned purely by span, display type scale (`--text-xl`), and accent hairline edge (no gradients, no top stripes, no badge clutter); Clinical Tools (`T1–T8`) fill two balanced 4-card rows; Prototypes (`.group--proto`) sit cleanly separated below as recessed `--color-paper-2` Bento tiles. Print view restores a compact single-column list.
- **Active Orders & Tools — Consolidated 1–2 Primary Cards + Bottom Guidelines Popover Pattern:**
  - **Shared `GuidelinesPopover` & `BottomTipBar` (`src/components/GuidelinesPopover.jsx`, `src/styles/base.css`, `src/styles/screen/tool-screen.css`):** moved bulky inline `<details>` Clinical Guidelines & Evidence drawers off the main workspace into compact bottom-bar `Guidelines` popover triggers across all Active screens (`@media screen` only; hidden in print, zero clinical copy removed).
  - `RtpaV1.jsx`, `RtpaV2.jsx`, `rtpa-v1.css`, `rtpa-v2.css`, `ActionBar.jsx`, `action-bar.css`: unified the entire rt-PA screen workspace (HN/Weight + Regimen/Dose + Use Current Time + `.live-dose-line`) into **1 single card** (`.form-container`); moved both `Tips: sICH / Angioedema` (`#rescue-tips-pop`) and `Guidelines` (`#rtpa-guidelines-pop` — AHA/ASA 2026 / ESO 2023 / Thai Stroke Society) to compact popover tip triggers on the bottom `ActionBar` (`tips` prop, `.oab-tip`).
  - `NstemiOrder.jsx`, `nstemi-v1.css`, `nstemi-v2.css`: strictly **2 cards** — Card 1 (`.form-container`: Patient + Risk separated by hairline) and Card 2 (joined `.grace-summary` header band + `.dapt-anticoag-row` DAPT/Anticoag card), recessed `.nstemi-preview-bar`, and `Guidelines` moved to `ActionBar` `tips` (`#nstemi-guidelines-pop`).
  - `HomeMedication.jsx` & `ElectrolyteHub.jsx`: moved `Guidelines` into popovers (`#hm-guidelines-pop` keeping `.reference-card.no-print`, `#el-guidelines-pop`) triggered from their bottom action bars; consolidated Electrolyte Hub into **2 cards** (Card 1: `.patient-card` Lab Board, Card 2: `.tab-panel.active` unified tab card with hairline-separated sections).
  - `TbCalculator.jsx`, `ScoreHub.jsx`, `BurnManager.jsx`, `DripCalculator.jsx`: consolidated to **2 cards** on TB (`.section-grid` Inputs + `.results-wrapper` Regimen/EMR), Drip (`#calc-form` left + `#result-container` right), and Burn (`.burn-summary` left + grouped `.burn-modules` accordion card right), **1 card** per active score on Score Hub, with all Guidelines drawers moved to `BottomTipBar` popovers.

### Hallmark Contrast & Surface-Separation Fix (2026-12-27)

Fixed washed-out / blending surfaces reported across rt-PA V1/V2, Drip Calculator, TB Calculator, and Score Hub (all `@media print` blocks untouched):

- **Widened OKLCH Surface Ladder (`src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`):** deepened `--color-paper` (`96.4% → 94.6%`), `--color-paper-2` (`94.4% → 90.8%`; screen `paper-2` stays white `99.6%`), `--color-paper-3` (`91.2% → 87.2%`), lifted `--color-surface` (`99.1% → 99.6%`) / `--color-field` (`99.5% → 99.8%`), crisper `--color-rule-soft` (`88.2% → 82.5%`), `--color-rule` (`79.5% → 73%`), `--color-muted` (`43.5% → 40.5%`), stronger `--color-accent-soft` (`91.5% 0.048`) / `--color-accent-edge` (`64% 0.09`), and clearer `--shadow-card`.
- **Eliminated Same-as-Ground & Borderless Blending:**
  - `src/pages/orders/rtpa/rtpa-v1.css` & `rtpa-v2.css`: `.reference-card`, `.patient-section` (V2), `.btn-rescue-tips`, and `.live-dose-line` lifted onto `--color-surface` + `--color-rule-soft` + `--shadow-card`; `--rtpa-dose-edge` unified onto `var(--color-rule)` and `--rtpa-dose-ink` onto `var(--color-ink-2)`.
  - `src/pages/tools/drip-calculator.css`: canvas-level `.drip-formula-well`, `.guide-box`, `.drip-empty-prompt`, and `.drip-ref-box` lifted to `--color-surface` with crisp borders; inner `.drop-rate-well` keeps recessed `--color-paper-2` + hairline border; `.btn-step` and `.weight-preset-pill` use `var(--color-rule)`.
  - `src/pages/tools/tb-calculator.css`: replaced invisible `2px solid var(--color-paper)` section/result dividers with `1.5px solid var(--color-rule-soft)`; lifted `.weight-control-box`, `.fdc-card`, and `.note-preview` to `--color-surface` + `--color-rule-soft` + `--shadow-card`; `.stepper-btn` and `.preset-pill` use `var(--color-rule)`.
  - `src/pages/tools/score-hub.css`: sharpened `.tab-bar` bottom rail (`var(--color-rule)`), inactive `.tab-btn` (`var(--color-ink-2)`), `.score-chip-btn` border (`var(--color-rule)`), and `.reference-card.no-print` surface (`var(--color-surface)`).

### Hallmark Comfort System & Active 15 Redesign (2026-12-27)

Low-glare OKLCH screen comfort pass across the Portal and 14 Active screens (30 modified files, `0` changes to `src/engines/*`, `src/route-table.js`, `src/pages/loaders.js`, `tests/*`, or Prototype JSX templates):

- **Low-Glare OKLCH Comfort Surface Ladder (`src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`, `src/styles/er-note.css`):** softened `@media screen` grounds and surfaces to eliminate pure white (`#fff` / `oklch(100% 0 0)`) screen glare while keeping crisp separation: `--color-paper` `oklch(96.4% 0.007 252)`, `--color-paper-2` `oklch(94.4% 0.010 252)` (borderless tinted wells), `--color-paper-3` `oklch(91.2% 0.016 252)`, `--color-surface` / `--glint` `oklch(99.1% 0.005 252)`, `--color-field` `oklch(99.5% 0.005 252)`, plus tokenized elevation/focus (`--shadow-btn-subtle`, `--shadow-action-bar`, `--shadow-btn-primary`, `--shadow-btn-primary-hover`, `--shadow-focus-ring`). Inner boxes (labs, formula wells, risk breakdowns, reference panels) use borderless `--color-paper-2` wells and soft hairlines instead of nested bordered cards.
- **Single-Primary Button Hierarchy:** one filled primary button per screen (`Print` / `Copy Note` / primary action), with secondary controls demoted to quiet outline or `--color-accent-soft` / `--color-accent-edge` tinted selection pills (`:active` and `:disabled` states, `prefers-reduced-motion: reduce`, `white-space: nowrap` on toolbar buttons).
- **Minimal Helper Copy & Spacing Discipline:** trimmed redundant helper filler while preserving every clinical formula, ISMP Tall-Man name, safety alert, DOM ID, and test-pinned string; aligned off-scale `REFLEX 24b` spacing values onto the 4px `--space-*` scale; renamed `.dot-w*` → `.fill-w*` (rt-PA) and `.title-bar` → `.nihss-sheet-head` (NIHSS); cleared `FAIL 15/24a/27/30a/47a/48/63/67`.
- **A4 Print Preservation:** all `@media print` blocks, `:root` print palettes (`--color-print-paper` / `--color-print-ink`), font-size fallbacks, and A4 page fits remain 100% intact (Home Medication = 1 page, NIHSS = 1 page, NSTEMI = 1 page, rt-PA empty-load guard = 1 page suppressing `#print-area` via `.is-order-incomplete`).

### UI/UX Pro Max Simplicity Pass (2026-12-26, `fix/active-deep-audit`, Active Scope)

Progressive disclosure, 1-tap shortcuts, calm empty states, and accessibility polish across the Portal and 14 Active screens (Prototype untouched, 100% `@media print` preserved):

- **Portal (`Portal.jsx`, `portal.css`, `base.css`):** labeled `#hub-search-btn` pill (`Search /`, collapses to icon `< 36rem`), `#hub-reset-filter` (`Show all`), `#hub-hide-proto` (`Hide prototypes`, default `false`), softened `.group--proto`, and `@media screen` `scroll-margin-top`/`scroll-margin-bottom` so sticky `TopBar` and fixed `ActionBar` never obscure focus.
- **NSTEMI (`NstemiOrder.jsx`, `nstemi-v1/v2.css`):** collapsible A4 live preview (`#nstemi-preview-toggle`, hidden on screen when collapsed, forced visible in print) with live summary strip (`HN`, weight, eGFR, risk, anticoag), live missing-fields hint in `ActionBar`, GRACE helper copy, and synced Cr note.
- **rt-PA & NIHSS (`RtpaV1/V2.jsx`, `rtpa-order.css`, `nihss-v1/v2.css`):** collapsible live preview toggle with rotating SVG chevron inside `#results-container` (readiness summary bar removed from screen and print), sticky `thead th` beneath `TopBar`, and crisp `:focus-visible` outlines on score cells (`@media screen` only).
- **Drip & MgSO4 (`DripCalculator.jsx`, `drip-calculator.css`, `Mgso4Calculator.jsx`):** 1-tap weight quick-pick pills (`50/60/70/80 kg`, no Clear button), muted slider when blank, calm `#drip-empty-prompt`, collapsible citation `<details>`, and MgSO4 secondary schedule `<details>`.
- **Electrolyte & Burn (`ElectrolyteHub.jsx`, `BurnManager.jsx`):** abnormal-tab dot indicators, collapsed `.flowsheet-collapsed-strip` lab chips, clean text/SVG header controls, non-blocking Burn copy toast (`0` `window.alert`), workflow cue, placeholders, and muted `.is-unset` sliders.
- **TB, HomeMed & ScoreHub (`TbCalculator.jsx`, `HomeMedication.jsx`, `ScoreHub.jsx`):** collapsible adult Single Drug Breakdown (`<details>`, auto-open on `<35`/`≥70 kg` or CKD), active weight preset pills + `#tb-reset-btn`; HomeMed `:focus-visible` rings, 5-category `.hm-jump-bar`, and `#hm-selected-count`; ScoreHub `/` shortcut, `.score-quick-chips`, `#score-reset-all`, summary-row jumps resolving `SCORE_REGISTRY` entries, explicit `#wells-assessed`/`#geneva-assessed` confirmation checkboxes (required with `Wells < 2.0`, `Geneva < 4`, and `PERC 8/8` via shared `evalPEResults` for PE rule-out), and `#sepsis-guidance` aligned to the Possible sepsis (3 hr) vs Probable/Definite sepsis or shock (1-hr bundle) antibiotic-timing distinction.

### Clinical Precision Pro Max (2026-12-13, `feat/ui-ux-pro-max`, all 33 screens)

Unified visual and interaction upgrade across all 33 screens (Portal, 14 Active screens, 19 Prototype & ER NOTE screens) while preserving 100% of `@media print` A4 output, clinical copy, DOM IDs, and test contracts:

- **Elevation & Surfaces (`src/styles/ui/tokens.css`, `src/styles/screen/tokens.css`, `src/styles/er-note.css`):** cool alabaster ground `--color-paper` (`oklch(97.2% 0.006 255)`) beneath pure white `--color-surface` cards with crisp layered elevation (`--shadow-card`, `--shadow-card-hover`), authoritative sticky/computed result panels (`--shadow-result`), and `--radius-card: 12px`.
- **Top Bar & Action Bar (`src/styles/ui/top-bar.css`, `src/styles/ui/action-bar.css`, `src/styles/er-note.css`):** deep navy vertical sheen gradient with `--shadow-bar`, live `Online` / `Offline` pill badge (dot + text, never color-only), frosted translucent `ActionBar` (`backdrop-filter: blur(12px)`), tactile `scale(0.98)` press feedback, and danger-tinted hover on `Clear`.
- **Portal Hub (`src/pages/Portal.jsx`, `src/styles/ui/portal.css`):** single search trigger in the top bar (`#hub-search-btn`, plus `/` and type-to-search including Thai IME `Process`), category filter pills (`All`, `Standing Orders`, `Clinical Tools`) above the register, `@media (pointer: coarse)` 44px touch targets and 16px search input text, clean inline SVG clinical domain icons (`aria-hidden="true"`, zero emoji) on every row, pill code badges, hover left-accent indicator, and keeps the **Prototype** section cleanly separated at the foot.
- **Motion & Accessibility:** 150ms–220ms compositor-friendly transitions, clear `:focus-visible` rings, 44px touch ergonomics, and reduced-motion discipline that disables movement/transforms while preserving non-motion color feedback.

## 0. Portal Hub (`index.html`), Dose System

The portal no longer uses the Braun palette. It runs on the Hallmark **Dose** theme (warm paper) with its accent recoloured navy by request through `src/styles/ui/`: `fonts.css` (self-hosted `@font-face`), `tokens.css` (OKLCH colour, type, space, motion and radius tokens), `base.css` (Floor rules: `overflow-x: clip`, `:focus-visible`, reduced motion) and `portal.css` (the page, stamped on line 1). Order pages and tools keep their own systems below until they are redesigned.

- **Tokens:** paper `--color-paper` `oklch(95% 0.007 88)`, surface `--color-surface` (white), ink `--color-ink` `oklch(21% 0.03 260)`, muted `--color-muted`, hairline `--color-rule`, navy accent `--color-accent` `oklch(36% 0.1 262)` (focus, the open search button, the update button), pale navy `--color-accent-soft` `oklch(90% 0.04 255)`; paper tints `--color-paper-2/3` lean the same hue. No green. No signal orange and no red on the portal: the fixed order carries priority, not colour.
- **Type:** `--font-display` Inter Tight 700 (Sarabun for Thai), `--font-body` Sarabun 400/700, `--font-outlier` JetBrains Mono 500 for codes (`01`, `T3`), version and `V1`/`V2`. The theme's own faces (Schibsted Grotesk, Instrument Sans, DM Mono) are swapped for these because the PWA must work offline under CSP `font-src 'self'` and needs Thai glyphs.
- **Language:** all UI text is English (`<html lang="en">`); Thai appears only in hidden `data-k` search keywords.
- **Shell:** static `<header class="bar">` (no JS injection), solid navy `--bar-bg`: logo on the bar with no plate (`docs/logo-top-bar.png`, transparent, cropped to the mark, cross filled white), `MNRH-ED Hub`, search magnifier button `#hub-search-btn` (inline SVG, 40px), `#nav-ver-text` (version and date from `service-worker.js`), `#online-status` as the word `Online` / `Offline` (no coloured dot). Container `960px`.
- **Search (`#hub-search` in `#hub-find`):** hidden at rest; the magnifier opens a 40px field inside the top bar (on phones it takes the bar's whole row) and closes it again. Typing any letter or digit anywhere on the page opens it with that character; `/` opens it empty. No autofocus on load. Filters as you type: every word must match the title, category, code or the row's `data-k` keywords (Thai and English synonyms, e.g. `งู`, `potassium`). Enter opens the first visible row; Esc clears and closes. Empty groups hide and counts update; no match shows `#hub-empty`.
- **Recent (`#recent`):** at the top of the page with no visible label, up to four pills of the items last opened on this device (`localStorage` `er-hub-recent`), hidden when empty, each linking to the remembered version.
- **Register:** every row visible at rest (no collapsed section). Active work first, one list in this order: **Orders and tools** 01 rt-PA, 02 NSTEMI, T1 Drip, T2 NIHSS, T5 TB, T3 Electrolyte, T4 Burn, T6 MgSO4, T7 Home Medication, T8 Score Hub, 09 Severe Preeclampsia (`/orders/severe-preeclampsia`), 10 Preterm Labor / PPROM (`/orders/preterm-labor`). Unfinished work set apart at the foot: **Prototype** (`.group--proto`) 03 STEMI, 04 Massive PE, 05 Heparin, 06 Antivenom, 07 Sedation, 08 Anaphylaxis, T9 ER NOTE, T10 RSI, T11 Resus Timer, T12 Antimicrobial Renal Dosing, below a hairline with a larger gap, on a pale paper tray (`--color-paper-2`, same hairline edge as the active list) and the note `In development. Check against the source guideline before use.` (wraps under the heading on phones). Each group is one white surface (`--radius-card` 10px, `--shadow-card`, a hairline ring) with 1px hairlines between 60px rows: mono code, bold title over muted category, then the version control where there is one. The whole row is the link (`.row-link::after` cover); hover tints `--color-paper-2`, focus draws a 2px green ring inside the row.
- **V1 / V2 (`.ver`):** two toggle buttons (`.ver-btn`) in a segmented control (40px tall, 48px wide each) on rt-PA, NSTEMI, NIHSS and Antivenom. A press only selects; the row (or its Recent chip) opens the selected version. The choice is stored per item (`er-hub-ver-<key>`), marked `aria-pressed="true"`, and becomes the row link's target; V1 is the default and the no-script state. Only the pressed button is coloured, V1 blue (`--color-ver1`, hue 245) and V2 orchid (`--color-ver2`, hue 322, both in `tokens.css`); the row stays white. Neither hue carries clinical meaning.
- **Update toast:** `#sw-update-toast` ink panel bottom-right (full width under 600px), `New version available` with a navy `Update` button (`#sw-refresh-btn`, 44px, `Updating...` while it reloads); rule blocks stay inline in `index.html` for `tests/sw-update-toast.test.js`.
- **Motion:** colour and `transform` only at `--dur-micro` (120ms); no tilt, no flip, nothing on load.


### Flat System (2026-12-04, Hallmark restyle, all 33 screens)

Layouts, words, wiring and the printed A4 sheets are unchanged; the system under every page is flatter and one recipe. Supersedes the shadow, radius, paper and ER NOTE accent values elsewhere in this file.

- **Elevation:** surfaces are told apart by a hairline, never a drop shadow. `--shadow-card` is a 1px ring in `--color-rule-soft`; `--shadow-pop` (alias `--shadow-lift`) is the only real shadow, for what floats over content: the update toast, popovers, modals, floating status cards, the fixed action bar. A shadow on `:hover` / `.active` is gone; state is fill, edge or underline.
- **Nesting:** the page frame (`.container` in `base.css`, and the page-level `.container` of rt-PA V1/V2, Electrolyte, TB and Score Hub) is transparent with no edge. The first sections inside it are the surfaces (white, hairline, `--radius-card`), so a page is never a card holding cards.
- **Radius:** one per level. `--radius-card` 10px (sections), `--radius-input` 8px (buttons, segmented controls), `--radius-sm` 6px (fields, small boxes), `--radius-xs` 4px (badges, cells), `--radius-pill` for pills and chips. No literal radius below 19px in page CSS.
- **Ground:** `--color-paper` is a cool near-white (97.8%); rt-PA's own grey canvas and ER NOTE's beige paper now use it.
- **Stripes:** no decorative coloured top or side bars. Category panels (Electrolyte flowsheet) are told apart by their titles; a clinical box (warning, discordance, safety, ROSC) keeps its colour as a 1px edge all round on its tint. Kept: the Resus cycle bar gradient (time to urgency) and the ER NOTE risk card's coloured left edge (risk level).
- **Tabs:** Electrolyte and Score Hub tabs are words on the ground, the open one in navy with a 2px underline (as ER NOTE's tab bar).
- **Controls:** fields are white with a `--color-muted` edge, 40px tall, `--radius-sm`. On a touch screen (`pointer: coarse`) every field, select and button is at least 44px and field text is 16px, so iOS does not zoom on focus; checkboxes and radios are 20px. Buttons, fields and checkboxes take the body face and the navy accent colour. Weights stop at 700.
- **Phones:** an action label never breaks mid-label; its row wraps whole buttons instead (NIHSS, Drip, ABX toggles, Resus shock, export and log rows, ER NOTE action bar, RSI Copy Drugs). Resus rhythm buttons stack to one column under 30rem, the rhythm name over its sub-line. Answers that are sentences (Score Hub `.choice-btn`, General ER NOTE `.chip`) carry their words in one block span (`.choice-text`, `.chip-text`) and take a full-width row on a phone, wrapping as a paragraph; the text is never cut or reworded.
- **ABX table:** from 72rem it flows with the page instead of scrolling in a 620px box of its own; the head sticks under the top bar (`--bar-h` 57px) and dose pills wrap inside their column. Below 72rem the table keeps its own scroller. The page wrapper clips (`overflow-x: clip`), so the sticky head works.
- **NIHSS V1 (screen):** white sheet on the paper ground with soft hairlines, a paper-2 head row and total, score cells as real fields (muted edge, 40px, 16px bold centred figures), `Print with data` navy primary and the other two outline. The cream ground and black grid now belong to print only. On both versions the sheet heading and the home link hide under the top bar on screen (`body:has(.top-nav)`).
- **ER NOTE wound tiles** cap their 340px minimum at the row width, so they fit a 375px phone.
- **ER NOTE:** keeps its own token copies (Asset Isolation Rule), now set to the navy values: paper, ink, muted, line, `--line-soft`, accent navy (was indigo `#5E6AD2`), body Sarabun. Cards are 10px with a soft hairline; quick-insert `.chip` buttons are quiet pills (they had no style and drew as browser buttons).
- **Kept:** the navy top bar, logo, self-hosted fonts, every `--clin-*` meaning, print values (`@media print` blocks are untouched).

### Clinical Density (2026-12-06, Hallmark full redesign, the 14 active screens)

Scope: the portal, rt-PA V1/V2, NSTEMI V1/V2, Drip, NIHSS V1/V2, TB, Electrolyte, Burn, MgSO4, Home Medication, Score Hub. Prototype screens are not touched. The team's complaint was **too dense and too small**, so each screen is recomposed inside its existing shell for reading at arm's length. The tokens, faces, navy accent, `--clin-*` meanings and Flat System above stay. Every id, `name`, `data-key`, handler, `aria-label`, route, clinical word and printed A4 sheet stays (`copy: verbatim`; `@media print` blocks are not edited and every other print path keeps its page count and content). Two print fixes landed alongside: Home Medication now prints on one A4 page (it had spilled onto further pages), and NIHSS V1 no longer prints the empty item 7 reason box or its "ระบุเหตุผลในช่องใต้คะแนน" prompt (a reason entered for an X score still prints, at 7pt, under a 6mm top and bottom page margin, so three long reasons still leave the examiner row on page 1). Measured by printing to A4 PDF: every order and sheet print path is one page (blank and filled), except rt-PA, which keeps its four pages. Burn's "พิมพ์แผนกู้ชีพ" prints the whole screen on several pages by owner decision; the calculators without a print button (Drip, TB, MgSO4, Score Hub) are not print sheets.

- **Type floor (screen):** field values and running text 16px (`--text-md`); labels, helper lines and table heads 14px (`--text-sm`); nothing on screen under 12px (`--text-xs`), and 12px only for a unit or a source line. Section heads `--text-lg` (19px) in the display face at 700; a page has one size of section head. Weights 400 and 700 only.
- **Result first:** a screen that computes something (dose, rate, score, total, deficit) shows it in one **result panel**: the figure at `--text-2xl` or larger, tabular numerals, its unit beside it at `--text-md`, one line saying what it means. From 64rem the inputs sit on the left and the result panel on the right, sticky under the bar (`top: calc(var(--bar-h) + var(--space-md))`); below 64rem the panel follows the inputs. Exception: NSTEMI and rt-PA keep the result below the inputs at every width, 64rem and above included, because their `.results-container` also holds the live A4 order preview, which needs the full width. The panel is the one white surface with an accent edge (`--color-accent-edge`, 1px); everything else uses hairlines.
- **Sections:** one surface per clinical step (patient, assessment, drug choice, monitoring), white, 1px `--color-rule-soft`, `--radius-card`, padding `--space-lg` (`--space-md` under 40rem), `--space-lg` between surfaces. The head sits `--space-md` above its first field. No surface inside a surface: inner groups part with a hairline or `--space-lg` of air.
- **Fields:** a grid `repeat(auto-fill, minmax(min(100%, 11rem), 1fr))` with `--space-md` gaps; the label above the field at `--text-sm` 700 in `--color-ink-2`; fields 40px (44px on touch), `--radius-sm`, `--color-muted` edge. Units sit inside the label (`Weight (kg)`) or as a suffix, never as a separate column.
- **Choices:** radios and checkboxes are 20px with the whole label row as the hit target (at least 40px tall). A selected choice tile is `--color-accent-soft` with a 1px accent edge and ink text; a solid navy fill is kept for the one primary button. Clinical colour (`--clin-*`) marks only danger, warning and recommended states.
- **Reference text** (guidelines, evidence, legacy notes) goes in a closed `<details>` at the foot of the screen, one style: paper-2 ground, hairline, chevron, `--text-md` body.
- **Tables:** horizontal rules only, 14px heads in sentence case, 16px cells, 44px rows. Under 40rem a wide table either restacks each row as a labelled block or scrolls inside its own container with the first column pinned; the page never scrolls sideways at 320px.
- **Buttons:** one filled navy primary per screen (Print, or the action bar's `Print order`); the others are outline (`--color-surface`, 1px `--color-muted`) or text buttons; 40px tall, 44px on touch; a destructive action (Clear) is a text button in `--clin-danger-deep`.
- **Motion:** none added. Colour and `transform` at `--dur-micro` only.
- **Screen sizes without touching print:** a JSX inline size that also prints is written `fontSize: "var(--<page>-fs-<N>, <N>px)"` (`hm` Home Medication, `ns` NSTEMI, `rp` rt-PA, `el` Electrolyte, `sh` Score Hub, `dr` Drip, `tb` TB, `nv` NIHSS V2, `bm-xs` Burn). The page stylesheet sets those variables only inside `@media screen`, so print falls back to the original size. Grids that hold whole sections use `minmax(0, 1fr)` tracks (`.screen`, `.burn-modules`), never an implicit `auto` track.
- **Home Medication on screen:** each `.med-table` row is a grid: the category (`td.side-header`) is a full-width heading bar, then Adult | Pediatric; under 48rem one column, each cell labelled by CSS (`Adult`, `Pediatric`, `dT`, `RIG`, `Rabies vaccine`). The printed table is the original one. On screen the page roots at 16px (er-note.css sets 15px; print keeps its 10px root), dose and quantity boxes take a screen-only `min-width` over their print-sized inline widths, and the guideline drawer (`.reference-card`, outside `.med-card`) sets its own `--hm-fs-*` scope: 16px body, 12px source label.
- **Electrolyte headings:** top bar `h1`, then one `h2` per tab (the Part A/B `.partition-header` bars on Sodium and Potassium, a `.tab-panel-title` repeating the tab's name on the other four), then the card `h3`s, then wizard-step `h4`s. Every card title is an `h3.card-header` (the Calcium, Magnesium & Phosphate wizard included, so its step `h4`s sit under it), and they and both `h2` kinds read at `--text-lg`.
- **Not changed, kept on purpose:** the portal register (its 2026-11-29 design already meets this spec); the Electrolyte printed worksheet titles with their emoji and capitals (print content, owner decision); NIHSS `.title-bar` (the printed heading).

### Order Action Bar (`#order-action-bar`, all 11 standing orders)

The `ActionBar` component (`src/components/ActionBar.jsx`), styled by `src/styles/ui/action-bar.css` (imports the portal's `tokens.css`; navy accent). Each order renders it with its Clear, blank-form and Print handlers; the page's own buttons are gone (ADR-50).

- **Layout:** fixed to the bottom of the screen, paper with a hairline top edge. Left: `Clear` (text button). Middle: a polite status line (`#oab-status`). Right: the page's blank-form buttons (`Blank order`, `Blank NIHSS`, `Blank PDF`, `Original PDF`) as outline buttons, then `Print order` (`#oab-print`, navy, printer icon, 44px). Under 40rem the primary takes a full-width row. Hidden in print.
- **Proxy mode** (rt-PA V1/V2, NSTEMI V1/V2, Antivenom V1/V2): `Print order` clicks the page's own button (`#form-print-btn` or `#create-order-btn`), so every validation, unusual-weight confirm and print guard runs unchanged. The bar mirrors that button's `disabled` state (MutationObserver) and shows `cfg.disabledHint` (rt-PA: `Enter HN and weight to print`).
- **Submit mode** (STEMI, Massive PE, Heparin, Sedation, Anaphylaxis): one click hides any earlier order, submits the form, and prints at once when `#results-container` appears. If the page's validation stops it, nothing prints and no stale order stays on screen. If a hold selector is visible (default `.clinical-warning`; Anaphylaxis adds `#screen-bb-alert`), it waits: the status reads `Read the warning on screen, then press Print order again.` and the second click prints. Any edit to the form re-arms the one-click path. While it waits, Print order carries an accent outline; keyboard focus on it adds a thicker `--color-focus` ring.
- **Hidden, never removed:** the page's original action buttons, `#print-btn`, the rt-PA sticky print strip and any wrapper left holding only those buttons get `.oab-source` (`display: none` on screen only). IDs, handlers and tests that read them are untouched, and the bar's `Print order` and blank-form buttons drive them.
- **HN first:** on a fine pointer, an empty `#hn` takes focus when the page opens.

---

### One System Across Every Page (2026-11-29)

Order pages and tools now share the portal's tokens. `src/styles/base.css` begins with `@import url("./ui/tokens.css")` and maps every legacy name onto them, so pages keep their layout and markup but take the navy system:

| Legacy token | Now |
| --- | --- |
| `--paper`, `--bg-screen` | `--color-paper` (warm paper) |
| `--ink`, `--text-primary`, `--graphite`, `--muted`, `--rule`, `--rule-light` | `--color-ink`, `--color-ink-2`, `--color-muted`, `--color-rule`, `--color-paper-3` |
| `--bg-card` | white |
| `--stroke-primary`, `--cardiac-primary`, `--success-primary` (and `-hover`) | navy `--color-accent` / `--color-accent-deep`; the blue stroke, red cardiac and green print themes are one navy theme |
| `--font-ui` | `--font-body` (Sarabun; Inter Tight for display) |

- **Top bar (`TopBar` in `src/components/TopBar.jsx`, `header.top-nav`, `src/styles/ui/top-bar.css`):** the portal's bar: solid navy `--bar-bg` `oklch(29% 0.085 264)` (deeper than the accent, so it never reads as a button), 56px minimum, logo 36px with no plate (`docs/logo-top-bar.png`, transparent, cropped to the mark, cross filled white). All bar colours are `--bar-*` tokens (`-ink`, `-ink-2`, `-muted`, `-rule`, `-hover`, `-active`, `-focus`); in print they return to paper and ink. Home link (`.nav-home`: chevron, logo, `MNRH-ED Hub`), hairline, page name (`h1.nav-title`, display 700), guideline and version under it (`.nav-detail`, `--bar-muted` `--text-xs`), then version and `Online` / `Offline` as on the portal. `.nav-inner` lines up with the page's content: pages set `--bar-max` when theirs is not 1100px, and `--page-pad` for the body padding the bar breaks out of. At 900px and below: chevron, logo, short title; pages with `data-bar-source` on `body` (MgSO4, Burn, ABX, Resus) keep the source line. At 40rem the app version hides. rt-PA, NSTEMI, Antivenom and NIHSS carry a V1/V2 switch (`.nav-switch`, two links, `aria-current` on the open version in the portal's colours) beside the version text; the name then drops `V2`. A switch is stored in `er-hub-ver-<key>`, so the portal row follows, and asks first when the user has entered data, since nothing is carried over. The bar is the only page heading on screen; a heading the printed sheet needs is `@media screen` hidden.
- **Controls:** inputs take a `--color-muted` edge and a navy focus ring; `.btn` uses `--radius-input` (8px); `.container` is the page frame and is transparent (Flat System, 2026-12-04).
- **Page literals:** `#007BFF`, `#0056b3`, `#1e3c72`, `#2a5298`, the nav gradient and the rt-PA green `#24963e`/`#1e7e34` are replaced with tokens in `orders/*.html`, `tools/*.html` and `src/styles/rtpa-order.css`. Pages that redefined `--paper`, `--ink`, `--graphite`, `--rule` or `--font-ui` locally (Electrolyte, Score Hub, Resus Timer, NIHSS V2, ABX) now inherit the shared values; Electrolyte and Score Hub use navy for their accent role.
- **Tool screens (`src/styles/screen/tokens.css`, MgSO4 and Burn):** paper, ink, rule, accent, focus, fonts, radii and card shadow match the portal; the OB and Burn accents are navy. Burn depth grades (`--color-deg1..3`) and warn, error and success tiers are unchanged.
- **Kept on purpose:** red, amber and green that carry clinical meaning (contraindications, `.clinical-warning`, field errors, risk badges, drip safety tiers, burn depth), the printed A4 output, and ER NOTE's own stylesheet (Asset Isolation Rule); its bar repeats the `top-bar.css` rules on its own `--bar-*` tokens in `er-note.css`.

### Machine-Made Tells Removed (2026-11-29, Hallmark polish)

Check stamp on line 1 of `src/styles/base.css`. Rules for orders and tools from here on:

- **No emoji as icons on screen.** Buttons, tabs, `<summary>`, labels and warning boxes carry words; colour and the box carry the warning. Use an inline SVG with `aria-hidden="true"` where an icon earns its place (the search magnifier, same path as the portal's). Exceptions: ☐ / ☑ in printed orders, warnings inside the printed A4 grid, plain-text EMR and clipboard notes, and the rt-PA `⚠ Max dose capped` badge, pinned by tests.
- **No `transition: all`.** List the properties; animate `transform` and `opacity`, never `width` (the Resus cycle bar uses `scaleX`).
- **No small tracked-caps labels.** Labels, badges and table heads are sentence case, untracked. Acronyms and drug codes stay as typed.
- **No middle-dot meta strings on screen**; commas or line breaks. The printed `version-attribution` lines keep theirs.
- **Overflow:** `html` and `body` take `overflow-x: clip`; anything wider than the phone scrolls inside its own container (`.results-container` below 1000px).
- **Focus on the top bar:** `.top-nav a:focus-visible` draws in `--bar-focus` (pale gold on navy).
- **No emoji in script-built screen text either** (toasts, guidance, badges, Resus timeline). Kept: print-area fields (`p-*`), TB EMR `rxNote` text, the ABX engine's unused `icon` data. The ER NOTE drafts button is an SVG with `aria-label="Drafts"`.

### Contrast Steps (2026-12-01)

- **Screen:** paper 97.8%, paper-2 95.6%, paper-3 91.5%, `--color-rule` 77%, `--color-rule-soft` 87% (inner dividers and every surface edge), `--color-muted` 43% (OKLCH lightness). Cards and fields are `--color-surface` on paper. Do not use `--color-paper-2/3` or `--color-accent-soft` as an edge.
- **Tool screens (`src/styles/screen/tokens.css`)** keep their own paper steps: paper 97.8%, paper-2 100% (white, the panel and button surface there), paper-3 95.6%; rule, rule-soft and muted match the portal.
- **Print:** an `@media print` block at the end of `src/styles/ui/tokens.css`, `src/styles/screen/tokens.css` and near the top of `er-note.css` restores the lighter values. Change screen contrast in the first block only.
- **Dark panels:** secondary text is `--color-on-dark`; never `--color-rule`, `--color-muted` or an `-edge` token.
- **Edge tokens are for edges.** A filled band uses `-tint` or `--clin-danger-band`.
- **Disabled controls** keep readable text: `--color-paper-3` ground, `--color-muted` text (Resus adds a dashed edge), no opacity fade.

### Clinical Semantic Tokens (2026-11-29)

Every colour in orders and tools goes through a token. `src/styles/ui/tokens.css` adds a second `:root` block:

| Family | Meaning | Steps |
| --- | --- | --- |
| `--clin-danger` | contraindication, stop, critical | `-bg` 97, `-tint` 93, `-edge` 75 (85 in print), `-fill` 62, base 52, `-deep` 42, `-dark` 32 (OKLCH lightness) |
| `--clin-urgent` | time-critical, burn, signal orange | same steps, hue 45 |
| `--clin-warn` | caution, check, amber | same steps, hue 65 to 90 |
| `--clin-ok` | safe, recommended | same steps, hue 150 |
| `--clin-neuro` | neurotoxin, neurology | same steps, hue 303 |

Plus `--color-surface` (card white, faintly tinted), `--color-on-fill` (text on a filled control), `--color-accent-mid`, `--color-accent-edge`, `--color-print-ink` (`#000`) and `--color-print-paper` (`#fff`) for the printed A4 sheet, and `--clin-highlight`.

- **Rules:** text on a light ground uses a family's base or `-deep`; white text sits on base or darker, never on `-fill`. Pale tinted backgrounds keep their hue (`-bg`); warm greys (Braun paper, rules) map to the neutral paper and rule tokens. Pure black is print ink.
- **Page tokens:** local `:root` names (`--accent-red`, `--brand-green`, `--signal-amber`, `--alert-red-text`, `--safety-*`) now point at the `--clin-*` family their name says (amber is warn, orange is urgent); `--rule-dark` is `--color-muted`.
- **Field edges:** every text field, select and textarea on a `base.css` page draws its edge in `--color-muted` (3:1), except error and invalid states.
- **ER NOTE** keeps its own copies of these tokens in `er-note.css` (Asset Isolation Rule), plus `--anat-*` for the wound illustration's skin layers. Home Medication uses them through `er-note.css`. NIHSS (print sheet) links `src/styles/ui/tokens.css` and keeps its cream and `--font-sheet`.
- **Spacing:** padding, margin and gap values equal to a `--space-*` step use the token.
- **rt-PA V1 and V2 (2026-11-30 polish):** every page colour is a token: `--clin-*`, `--color-surface` for the card and on-screen order sheet, and page-level `--rtpa-*` in each page's `:root` (`--rtpa-canvas` = `--color-paper` and `--rtpa-card-edge` = `--color-rule-soft` since 2026-12-04, `--rtpa-dose-edge #C9C6B8`, `--rtpa-dose-ink #55524B`, `--rtpa-total-bg #FEF08A`, `--rtpa-push #0066CC`, `--rtpa-drip #187C2B`). Tests assert the token names and their values. The blank-form buttons read `Blank Order` and `Blank NIHSS` (no printer emoji). Below 420px the V1 dose buttons put the cap on its own line (`.dose-name` over `.dose-max`). `src/styles/rtpa-order.css` carries the Hallmark stamp.
- **Kept as a literal, pinned by tests:** ABX `--surface-card: #ffffff`.
- **Heparin:** the bleeding-risk checklist shows every item (no inner scroll box hiding contraindications).

## 1. Design Tokens

### Color Palette

*Note: superseded for screen by "One System Across Every Page" above; the hex values below are the historical Braun palette, now mapped onto `src/styles/ui/tokens.css`.*

- **Background:** `#f0f2f5` (Clinical order sheets screen background) | Warm grey `#ebe7df` (Portal homepage background / Paper — deepened from previous `#f4f2ec` for richer Braun surface warmth)
- **Container Background:** `#ffffff` (Card background / worksheets)
- **Primary Text / Ink:** `#1a1a1a` (Primary text on portal, solid rules)
- **Secondary Text / Graphite:** `#4a4a4a` (Secondary metadata, status badges, and arrows)
- **Border / Rule:** `#d8d4c8` (Subtle hairline dividers on portal)
- **Signal Orange:** `#d84315` (Reserved ONLY for time-critical visual status dots on portal: rt-PA, STEMI, Massive PE. Acts as a high-visibility clinical triage marker to draw the physician's attention instantly to time-sensitive emergency pathways, meeting WCAG graphical element 3:1 contrast requirements).
- **Portal Hover / Slate Blue:** `#49628d` (HSL 218°, 32%, 42% — same hue as the nav gradient, lower saturation, higher lightness. Used exclusively as the order-row hover background on the portal. WCAG AA verified: Braun White `#F0EDE5` on `#49628d` = 5.23:1.)
- **Braun White:** `#F0EDE5` (Warm ivory used for all navigation bar text — `nav-home`, `nav-title`, `nav-center`, `nav-right` — and as the text/border colour of hovered portal rows. Replaces pure white `#fff` / `rgba(255,255,255,...)` across navigation elements.)

#### Order-Sheet Form Page Tokens

Custom properties declared under `:root` in `base.css` for standing-order form pages (rtpa, stemi, nstemi, pe, heparin, antivenom, sedation):

- **Text Primary:** `--text-primary: #333333` (body text on form pages — distinct from portal `--ink: #1a1a1a`)
- **Highlight:** `--highlight-yellow: #ffeaa7` (dose summary banner background), `--highlight-red-bg: #fff5f5` (cardiac alert background)
- **Stroke Theme (blue):** `--stroke-primary: #007bff` (stroke page h1/buttons/focus borders), `--stroke-hover: #0056b3` (hover state), `--stroke-bg-highlight: #e6f0ff` (stroke input focus background)
- **Cardiac Theme (red):** `--cardiac-primary: #c0392b` (cardiac page h1/buttons/focus borders/dose numbers), `--cardiac-hover: #a93226` (hover state), `--cardiac-bg-highlight: #fff5f5` (cardiac input focus background)
- **Success (green):** `--success-primary: #28a745` (print button background), `--success-hover: #218838` (print button hover)
- **Burn Theme (fire orange & depth grades):** `--burn-primary: #ea580c` (ATLS flame orange), `--burn-primary-dark: #c2410c`, `--burn-bg-soft: #fff7ed`, `--burn-deg1: #fef08a` (superficial yellow), `--burn-deg2: #fb923c` (partial thickness orange), `--burn-deg3: #dc2626` (full thickness red/crimson).

#### Module Specific Accents (Muted Text-Only Categories)

- **Neurology:** Ochre `#b8873a`
- **Cardiac / Pulmonary:** Slate `#3a5566`
- **Anticoagulation / Procedural:** Olive `#5a6b3b`
- **Toxicology:** Brick `#8a3a2a`
- **Trauma / Burns:** Flame Orange `#ea580c`
- **Clinical Tools / Calculator:** Graphite `#4a4a4a`

### Typography

- **Primary Font Family:** `'Sarabun', sans-serif` (Worksheet pages fallback for Thai rendering) | `"Inter Tight"`, `"Neue Haas Grotesk"`, sans-serif (Primary portal typography and navigation titles)
- **Font Sizes:**
  - Page Heading (`h1`): `1.5em` (24px)
  - Section Heading (`h3`): `1.2em` (18px)
  - Input/Form Text: `15px`
  - Print Cells: `10.5px` (Optimized for space)
  - Print Headers: `16px`
  - Portal Scale: `12px` (badges/eyebrows), `14px` (category/metadata/numbers), `16px` (titles/headers), `32px` (brand display)

### Breakpoints & Layout

- **Container Max-Width:** `1100px` (order pages), `1120px` (portal Swiss grid)
- **Form Grid Gaps:** `20px` (STEMI/NSTEMI), `30px` (Stroke)
- **Portal List Layout:** Superseded by § 0 (Dose register: search, recent, two always-open groups).
- **NSTEMI Compact Input Layout:** Patient Info (`.patient-section`) is a full-width top row. The section heading "1. ข้อมูลผู้ป่วย" contains the "บันทึกเวลาปัจจุบัน (Use Current Time)" checkbox inline via `float:right` with distinct typography (`font-size:12px; font-weight:normal; color:#555`); the checkbox defaults to **unchecked** (unlike other order pages). Below the heading, fields are in a single-line flexbox (`.patient-fields`) containing: HN, Age, Weight(kg), Sex(M/F radio), Creatinine(mg/dL), and a red eGFR badge derived live via CKD-EPI 2021. Below it, a 3-column `.input-layout` row holds: (1) GRACE Score Variables (HR/SBP/Creatinine from patient info + binary flags), (2) Killip Class (compacted single-line radio labels with hover descriptions), (3) Risk Stratification (vertical checkbox list with standard labels). The GRACE creatinine input field is synchronized with the primary patient info creatinine input field via a robust two-way sync loop, allowing clinicians to input values in either location or calculate GRACE parameters independently. Troponin box (`.troponin-box`) uses a **2-row desktop layout**: Row 1 (`.troponin-header`) = title "🧪 hs-Troponin I (ng/L)" + "เจาะ Troponin จาก รพช. แล้ว" checkbox; Row 2 (`.troponin-inputs`) = H0/H1/H3 inputs in a single flex row with short labels ("H0 (แรกรับ):", "H1 (+1h):", "H3 (+3h):"). At ≤900px, `.troponin-inputs` switches to **4-row layout**: header row + 3 vertically stacked full-width inputs. **Results area (2-row reflow):** Row 1 (`.grace-summary`) is a flex auto-center layout (`display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 24px`) holding: (1) GRACE Score badge, (2) Risk badge, (3) Score Breakdown table. Each child sizes to its natural width (`flex: 0 1 auto`) and the row centers them as a group. Container uses `margin: 20px auto` for horizontal centering. Uses a flexible layout that wraps naturally on narrow viewports without a dedicated media query. Row 2 (`.dapt-anticoag-row`) is a 2-column grid (`display: grid; grid-template-columns: 1fr 1fr; gap: 16px`) containing: **Left:** Antiplatelet Loading (DAPT) panel (`#dapt-panel`) with ASA 300 mg checkbox + P2Y12 radio group (Hold/Clopidogrel 300/600/Ticagrelor 180/Prasugrel 60) + dynamic risk-based hint box. **Right:** Anticoagulant Selection panel (`#anticoag-panel`) with Fondaparinux/Enoxaparin/Heparin radios + Calculated Recommendation text. Both panels have a small red "ล้างตัวเลือก" (Reset Option) button. At ≤900px, `.dapt-anticoag-row` stacks to 1 column. Both rows hidden in `@media print`. Anticoagulant options that are contraindicated (Fondaparinux at eGFR < 30, Enoxaparin at eGFR < 15) are styled as disabled (opacity 0.45, cursor not-allowed) and marked with a red `⛔ CI` badge, while the recommended option gets a green `✅ แนะนำ` badge. Clinicians can bypass the CI warning via a two-click safety override (first click prompts for validation with an orange dashed border, second click checks the radio and shows an override status). When overridden, the option is checked (☑) on-screen and in print preview, and uses color-fill/border highlights just like normal recommended options, and the warnings are changed to "ใช้นอกGuideline ไม่ควรให้เมื่อ eGFR < 30" (Fondapalinux) and "ใช้นอกGuideline ไม่ควรให้เมื่อ eGFR < 15" (Enoxaparin). Choosing an option dynamically updates the print area's Continuation column to show checkboxes for 0.4 ml vs 0.6 ml pre-filled syringes (line 1) and q12h vs OD frequency (line 2, indented 5 spaces) with a 2-line clinical guidance note detailing the calculated dose and package equivalence (0.4 ml = 40 mg, 0.6 ml = 60 mg). eGFR-based limits are labeled as eGFR rather than CrCl (e.g. CI: eGFR < 30 mL/min for Fondaparinux, and adding CI: eGFR < 15 mL/min hint for Enoxaparin). **Antiplatelet selection (DAPT):** Placed in the same results column block next to Anticoagulant selection, displaying a clean form with checkbox for Aspirin (300 mg) loading and radio buttons for P2Y12 loading (Hold, Clopidogrel 300/600 mg, Ticagrelor 180 mg, or Prasugrel 60 mg) along with a red "ล้างตัวเลือก" button. Features dynamic hint text and strict warnings (e.g. Prasugrel pre-treatment warning and invasive timeline-based loading guidelines) that update immediately.
- **Antivenom Interactive Input Layout:** Patient Info (`.patient-section`) is a full-width top row. The section heading "1. ข้อมูลผู้ป่วย" contains the "บันทึกเวลาปัจจุบัน (Use Current Time)" checkbox inline via `float:right` (default checked). Fields are in a multi-item flex row containing: HN, Weight(kg), Age(ปี), Sex(M/F radio). Tetanus vaccine select, horse allergy, and penicillin allergy panel cards are stacked below the demographics row. Below it, a 2-column `.input-layout` row holds: (1) Snake Category Selection (`box-hemato` and `box-neuro` card panels), (2) Indication Checklists + calculated dose summary. Choosing a specific snake type and species updates the indication list, the live dose badge (`.dose-summary` showing vials and infusion duration), venom type badge (e.g. `HEMATOTOXIN` red / `NEUROTOXIN` purple), and a detailed `Order Summary` breakdown table in real time. For Neurotoxic bites, neuro-observation guidelines and myoglobin labs auto-expand. For penicillin allergy, Augmentin is auto-crossed and Cipro+Clinda alternative is checked. Tetanus options dynamically print custom vaccine doses.
- **Responsive Breakpoints:**
  - `≤900px`: Columns stack vertically, inline-input labels go full-width
  - `≤899px` (tablet): Inline inputs stack vertically, buttons 44px min-height
  - `≤768px`: Portal top navigation layout padding and typography adjustments
  - `≤640px`: Portal rows stack category badges vertically above protocol titles to conserve horizontal space
  - `≤600px` (NSTEMI mobile): `.patient-fields` switches from `flex` to `display: grid; grid-template-columns: 1fr 1fr`. Patient field inputs: `max-width: none; width: 100%`. Grid column assignment: `nth-child(odd) → col-1`, `nth-child(even) → col-2` as the base rule; class overrides: `.egfr-field { grid-column: 1 }` (col-left — same as HN/Age/Cr), `.asa-field { grid-column: 2 }` (col-right — same as Weight/Sex). GRACE Score rows (`.grace-inline-row`) switch to `flex-direction: row` with short labels (`HR:` / `SBP:` / `Cr:`) via dual `<span class="grace-label-full/short">` toggled by media query. **Sex field (`.patient-field:nth-child(4)`):** `display: flex; flex-direction: column; align-items: flex-start; overflow: hidden; min-width: 0` — stacks ชาย/หญิง radios vertically inside the narrow column. **Gender radio labels (`.patient-field .gender-radio`):** `display: flex; align-items: center; gap: 4px; white-space: normal; overflow: hidden` — `white-space: normal` (not `nowrap`) prevents labels from escaping the `1fr` cell; `min-width: 0` on the parent enables shrinking below intrinsic content size. Troponin header checkbox resets `margin-left: auto → 0`; H0/H1/H3 inputs stack vertically.

  - `≤599px` (mobile): Single-column portal grid, compact padding, horizontal scroll hint for order grid, flag labels stack
- **Touch Targets:** Buttons/rows min-height 44px on mobile
- **No grid blowout (2026-12-07):** `html, body { overflow-x: clip }` hides anything past the screen edge instead of letting the page scroll sideways, so a track wider than the screen makes its content unreachable. Every grid track therefore has a zero or capped minimum: fixed columns are `minmax(0, 1fr)` (never a bare `1fr`, whose minimum is the content's min-content width), auto-fit/auto-fill grids are `repeat(auto-fit, minmax(min(100%, <N>px), 1fr))`, a single-column collapse is `minmax(0, 1fr)`, and a grid with no `grid-template-columns` (e.g. `.disclosure-body`) declares `minmax(0, 1fr)`. Rows of `white-space: nowrap` buttons wrap (`flex-wrap: wrap`). Checked on every route at 320, 360, 375, 412 and 768px with every `<details>` open: no element past the viewport outside a scroll container.
- **No tall sticky boxes (2026-12-07):** a `position: sticky` or `fixed` box must stay well under the screen height; a sticky box taller than the screen is pushed over the content before it. Drip's `#result-container` was `sticky; bottom: 0` under 640px and, once it held the guidance, warnings and Verify box (~1400px), covered the drug, formula, dose and weight fields; on phones it now follows the inputs like every other result panel. Checked on every route at 375px: each visible form control, scrolled to the centre, is the topmost element there.

---

## 2. UI Components & States

| Component | Role / Target | States & Props |
| --- | --- | --- |
| **Portal List Row** | Superseded by § 0 (`.row` in `src/styles/ui/portal.css`). | See § 0. |
| **Portal V1/V2 Control** | Replaces the 3D flip card. Two toggle buttons (`.ver-btn`) per dual-version item; a press selects, the row opens the selected one. | See § 0. |
| **Form Headers / In-page Titles** | None on screen on orders and tools: the top bar is the single page heading. Printed sheets that hide the bar keep their own (`.screen-head`, `.title-bar`, `.print-title`, `.print-heading`). | N/A |
| **Top Navigation Bar** | `<TopBar title shortTitle versions>` (through `PageShell`). `title` is `Name — guideline \| Version x.y`: `splitTitle()` puts the name in the `h1` (use the portal row name) and the rest, without the `MNRH-ED` prefix, in `.nav-detail`. `parseTitle()` makes the short title (drops `Standing Order`, `Protocol`, `FAST TRACK` and similar; a `V2` name does not repeat its version) unless `shortTitle` is given. `#nav-ver-text` shows the app version and build date (`src/lib/version.js`). | `src/styles/ui/top-bar.css`, see section 0. Each page decides whether it prints: orders, worksheets and ER NOTE hide it; Score Hub, ABX, TB and Drip print it as their heading. |
| **rt-PA Live Order (V1/V2)** | `src/styles/rtpa-order.css`. Form row: `.action-button-row` pairs `#form-print-btn` (Print Order, printer SVG, `.btn-calculate` #007BFF, `flex: 3`) with outline `#clear-btn` (`flex: 1`); Blank Order / Blank NIHSS row below. Inline `.error-msg` under HN and weight (`aria-invalid`, `aria-describedby`). Results: full-width `#preview-toggle-btn` (Live Preview / Hide Preview, rotating chevron) above `#print-area`; sticky bottom `.sticky-print-bar` with `#print-btn` shows only while the preview is open. Pages 2–4 use `.chk-sq` / `.chk-circle` CSS boxes and cloned header logos. | **Collapsed** (default, screen only): `#print-area` and sticky bar hidden; Page 1–4 DOM still live. **Incomplete**: both Print buttons disabled (#6c757d, 55% opacity). **Print**: `.is-order-incomplete` / `.is-print-unauthorized` replace the order with a bordered warning; `.is-blank-print` prints the blank sheet. |
| **Field Error State** | Red border highlight for empty/invalid required fields. | `.field-error` class: `border-color: #c0392b; box-shadow: 0 0 5px rgba(192,57,43,0.4)`. |
| **Fibrinolytic / Drug Card** | Card layout to select drugs. | `.selected` (Red border + light red BG), `.hover` (Muted red border), Default (Light gray border) |
| **Print Order Grid** | 5-column grid mapping to hospital medical chart layout. | `grid-template-columns: 2fr 1fr 3fr 1fr 3fr;` |
| **Dose Summary Banner** | Large visual badge displaying computed dose on screen. | `#screen-dose` or `#screen-grace`. Light yellow/red backgrounds. |
| **Patient Sticker Box** | Standardized dashed bounding box mimicking paper patient label stickers. | Screen: `width: 170px; height: 46px;` Print: `width: 48mm; height: 16mm;` |
| **Titration Assistant Card** | Dynamic lookup display showing next titration step. | Shows action, rate change, and next recheck alert. |
| **Coupled Dose Slider & Stepping** | Coupled range slider + number inputs with touch-friendly step buttons + datalist ticks for range guidelines. | Min, Default, and Max datalist text labels. Clamps on blur/input to enforce safety boundaries. PageUp/PageDown adjusts by 10x step, Home/End to limits. Patient weight is set via a range slider (30-250 kg) with a 1-decimal display; starts blank for each patient with no `sessionStorage` persistence. |
| **Drip Calculator Safety States** | Infusion pump rate readout card visual highlight based on max dose ceiling ratio, and custom recommend guide box. | **Safe (<60% max):** Green background (`#e8f8f0`) with green text (`#27ae60`). **Warning (60-85%):** Amber background (`#fdf5e6`) with orange text (`#d35400`). **Critical (>85%):** Red background (`#fde8e8`) with red text (`#c0392b`) and red badge warning of near max dose. **Absolute Ceiling:** When `dose × weight > absoluteMaxPerHour` (e.g. Fentanyl 500 mcg/hr), the dose is capped to the safe per-kg equivalent, `#near-max-badge` reads capped at absolute max, `#dose-ceiling-note` shows the effective dose, and `clampDose` aligns `#dose-input` on blur. **Recommend Guide:** High-prominence card styled to match pump rate results display. |
| **Drip Calculator Formula & Concentration** | Dynamic radio choices for medication formulas and plain text display of mixing concentration. | Formula selection uses dynamic radio buttons under Medication Formula, displayed vertically (`flex-direction: column; gap: 4px`) — 1 option per line for fast scanning. **Single-preparation drugs** (Nitroglycerin, Nitroprusside, Esmolol, etc.): rendered as static plain text instead of a dead `readOnly` radio button. Concentration after mixing uses inline bold text span (since it is uneditable anyway) instead of a disabled input box. Group header titles and borders are removed for minimal cognitive load. All inputs localization updated to English. |
| **NSTEMI DAPT Loading Panel** | Antiplatelet Loading (DAPT) selection card with ASA checkbox + P2Y12 radio group + dynamic risk-based hints. | **P2Y12 options:** Hold to Cath Lab, Clopidogrel 300 mg, Clopidogrel 600 mg, Ticagrelor 180 mg, Prasugrel 60 mg. **Default state:** All P2Y12 radios unchecked, ASA unchecked (fully blank — no pre-selected default). **ASA:** Checkbox (unchecked by default, disabled if ASA allergy selected). ASA stat (300 mg) and ASA cont (81 mg) print checkboxes are bound to this checkbox only — selecting a P2Y12 inhibitor does NOT auto-check ASA. **Hint box:** Yellow `#fffdf0` container showing risk-based recommendations (Very High/High → hold P2Y12; lower risk → upstream Ticagrelor/Clopidogrel). **Prasugrel caveat:** Normal grey text (`#666`) "— ให้ใน Cath Lab เท่านั้น" (workflow restriction, not contraindication — no red/warning styling). **Reset button:** Small red "ล้างตัวเลือก" clears all P2Y12 radios (unchecked) + unchecks ASA. **Print:** Stat Medications block uses `.order-list-plain` (no bullets); selected P2Y12 line shows ☑, others ☐; continuation section shows matching P2Y12 at maintenance dose (Clopidogrel 75 mg 1×1, Ticagrelor 90 mg 1 x 2 pc, Prasugrel 5/10 mg 1×1 with dose reduction if weight < 60 kg or age ≥ 75). |
| **GCS Calculator (Trauma)** | Eye / Verbal / Motor radio groups with auto-total in the Disability section of trauma template. | **Eye (E):** 4 Spont / 3 To voice / 2 To pain / 1 None. **Verbal (V):** 5 Oriented / 4 Confused / 3 Words / 2 Sounds / 1 None / T Intubated. **Motor (M):** 6 Obey / 5 Localize / 4 Withdraw / 3 Flex / 2 Extend / 1 None. **Total:** E + V + M (V=T counts as 1). Auto-selects trauma-d range radio (13-14 / 9-12 / ≤8) based on total. Score-line with `data-copy` for clipboard integration. |
| **NIHSS Input Validation** | Per-item max score clamping on blur for all 33 input cells across 3 assessment columns. | `itemMax` lookup table defines max valid score per NIHSS item (1a-3, 1b-2, 5a-4, etc.). `inputmode="numeric"` on all cells. Blur handler clamps out-of-range values to item max, clears non-numeric input, allows 'X' for untestable items (5a/5b/6a/6b/10). Total row shows "(max 42)". |

---

### rt-PA Rescue Tips Popover

Screen-only button (`.btn-rescue-tips`, outline, full width) below the Blank Order row on `orders/rtpa.html` and `orders/rtpa-v2.html` opens a native `[popover]` dialog (`#rescue-tips-pop`, max 560px, scrollable) listing sICH and angioedema rescue steps. Hidden in print; the printed standing order is unchanged.

## 3. Accessibility & Printing Constraints

### Accessibility (Screen)

- **Favicon:** Hospital logo PNG (`docs/Logo_of_Maharat_Nakhon_Ratchasima-removebg-preview.png`) on all 9 pages for tab identification.
- **ARIA Landmarks:** the top bar is a `<header>` (banner) holding the page's `h1`; its home link is labelled `MNRH-ED Hub, home`.
- **Live Regions:** `aria-live="polite"` on dose summary banners and stroke results container — screen readers announce computed doses without interrupting workflow. Both dose and weight sliders in the drip calculator have dynamic `aria-valuenow` + `aria-valuetext` updated on every `recalculate()` call.
- **Accessible Names:** Every visible form control has an accessible name. Prefer `<label for="id">` (or a wrapping `<label>`) when visible label text exists; otherwise add a descriptive `aria-label` that names the clinical item and, for repeated cells (NIHSS assessments, Home Medication quantities), the column or drug (e.g. `NIHSS 5a. แขนซ้าย — score, assessment 2`, `Amoxicillin syrup quantity`). Enforced by `tests/a11y-label-guard.test.js`.
- **Focus Indicators:** Interactive inputs feature a clear outline focus state (`border-color: #c0392b` or `#007bff` with `box-shadow` glow).
- **Contrasts:** Minimum contrast ratio of 4.5:1 maintained for clinical text labels.
- **Form Validation:** Non-blocking validation via `useFieldErrors` (`src/lib/useFieldErrors.jsx`). Inline `.field-error` + `.inline-error-msg` for field-level errors. `.clinical-warning` banner for safety alerts (SK contraindication, absolute CI). Zero `alert()` calls in the orders (`src/pages/orders/`) (ER NOTE and NIHSS are a separate, decoupled subsystem and use native `alert()`/`confirm()` — see Asset Isolation Rule).

### Printing Constraints (A4 Layout)

- **Page Size:** `@page { size: A4 portrait; margin: 0 }` — content uses full A4 area (210mm × 297mm). Results container padding `5mm` provides the printable margin.
- **Body Reset:** `body { width: 210mm; display: block !important }` overrides screen `display: flex; flex-direction: column` for proper print flow.
- **5-Column Grid:** `min-width: auto; width: 100%; font-size: 8pt` (`9.5pt` for NSTEMI); `page-break-inside: avoid` — fits within A4 width and stays on one page. Screen retains `min-width: 900px` for readability.
- **Grid Header:** `padding: 3px; font-size: 8pt; line-height: 1.1`. First-child header (Progress Note) gets `padding-top/bottom: 5px` for visual balance. Enforces transparent background (`background: transparent !important; background-color: transparent !important;`) on print across all clinical standing orders to eliminate toner-heavy gray shading.
- **Grid Cell:** `padding: 3px; font-size: 8pt` (`9pt` for NSTEMI); `line-height: 1.3` (`1.45` for NSTEMI). Order list items: `margin-bottom: 3px` (`4px` for NSTEMI); `line-height: 1.3` (`1.45` for NSTEMI). Demographics and GRACE variable lines are wrapped in `white-space: nowrap` spans with shortened blank print dotted line lengths to guarantee labels and values never wrap to separate lines. GRACE parameters are listed individually on their own line with no vertical divider bars `|` to maintain consistency across print and preview.
- **Page Break Control:** `page-break-inside: avoid` on order grid (prevents splitting). `page-break-inside: avoid` on individual grid cells, fib/AC cards, and sticker boxes. Stroke multi-page documents use `page-break-before: always`.
- **Stroke Pages:** `width: 195mm; margin: 0 auto; padding: 3mm 0` — matches original rtpamnrh.vercel.app layout for A4 fit.
- **Sticker Box:** Print dimensions `48mm × 16mm` (compact, calibrated for strict 1-page A4 print fit). Screen size `170px × 46px`.
- **Back Link Hidden:** The sticky top navigation bar is hidden in print via `nav`, `.top-nav`, and `a[href*="index.html"]` selectors in `@media print`.
- **Signature Spacers & Alignments:** rt-PA order grid uses `<div style="height:10em">` spacers before doctor signature lines (ลงชื่อแพทย์ ER/MED, ลงชื่อแพทย์ MED) to fill A4 page height and prevent a top-heavy table. NSTEMI page uses a flex-grow blank space container (`.order-blank-space`) and `margin-top: auto` on signatures (`.print-signature-block`) inside the column cells to automatically stretch content and align signature blocks to the absolute bottom of the grid row.
- **No-Print Classes:** Screen-only controls, forms, banners, buttons, and top nav hidden via `display: none !important`.
- **Color:** All print output forced to black-on-white with `-webkit-print-color-adjust: exact`. All table and order grid headers (`.grid-header`) enforce transparent background (`background: transparent !important; background-color: transparent !important;`) across all standing order forms (STEMI, NSTEMI, Heparin, PE, Antivenom, Sedation, Anaphylaxis, rt-PA) to eliminate toner-heavy gray shading, ensure crisp ink-saver prints, and align with hospital physical medical record chart standards.
- **Manual Fill Support:** When printing blank orders, checkboxes render as ☐, calculated fields replaced with dotted lines. All hardcoded ☑ items are explicitly reset to ☐. rt-PA Pages 1–4 draw boxes with CSS (`.chk-sq`, `.chk-circle`) so they print the same whatever fonts the workstation has.
- **NSTEMI Stat Medications Print:** Uses `.order-list-plain` modifier class (`list-style: none; padding-left: 0`) to render antiplatelet loading options (ASA, Clopidogrel 300/600, Ticagrelor, Prasugrel, ISDN) without bullet markers. 2-line layout: drug name on line 1, dose details indented on line 2 via `<br><span style="padding-left: 2em">`. Prasugrel print line uses normal text color (not red) — its Cath-lab restriction is a workflow note, not a contraindication. Ticagrelor continuation uses `1 x 2 pc` format. DAPT selection dynamically checks (☑) the selected P2Y12 line in both Stat Medications and Continuation sections; unselected options stay ☐.
- **Lab/IV/O2 Hygiene:** Lab investigations, IV fluids, oxygen, monitoring, and non-drug continuation orders always render as ☐ in print. Only drug-related orders auto-check (☑).
- **Clinical Guideline Hints:** Inline contraindication and prescribing notes rendered within the printed anticoagulant block using `font-size: 9px; color: #666`. Pattern: `(CI: [threshold] — [action])`. Applies to Fondaparinux `(CI: eGFR <30 mL/min — ถ้าทำ PCI ต้องเพิ่ม UFH bolus)` and dosing reference notes for Enoxaparin syringe sizes. Critical alerts (drug absolutely contraindicated) use `color: #c0392b` with ⚠️ prefix. Non-critical guidance uses neutral `#666` grey.
- **Real-time UX Interaction:** `calculateAndRender()` pattern — all NSTEMI inputs wired to a single idempotent render function via `addEventListener('input'/'change')`. Results panel always visible; no gated "calculate" step. Graceful fallback: any missing field renders `--` rather than throwing. Auto-select of recommended drug fires only when a prerequisite value (eGFR) is available, preventing overwrite of manual clinician selection. Print triggered by `id="create-order-btn"` ("🖨️ สร้างใบสั่งยา") calling `window.print()`. The shared order action bar's `Print order` proxies that button (`injectActionBar` proxy mode), and the button itself gets `.oab-source` (hidden on screen, kept in the DOM). There is no `#print-btn`, which keeps out the recurring double-fire bug class. `setupCommonActions()` is NOT called for NSTEMI. Blank-order button (`id="print-blank-btn"`) calls `applyBlankTemplate()` + `window.print()` on user click — but cold-load and clear-btn call `applyBlankTemplate()` directly (DOM-only, no print dialog). Clear button resets form + validation state + anticoag/DAPT panel state + calls `calculateAndRender()` (re-renders GRACE score/risk badge to blank state) + `applyBlankTemplate()` without hiding `#results-container`. Print signature block in Column 1 (Progress Note) shows 3-line version attribution: `Version: 2.1.1` / `2025 ACC/AHA ACS` / `2023 ESC NSTEMI Guideline`.

---

## 5. NIHSS Score Tool Visual Language

The NIHSS tool (`/tools/nihss`, `/tools/nihss-v2`) is a standalone stroke severity scoring worksheet. It uses the cream/paper design system (not the dark glassmorphism of ER NOTE), through inline `<style>`. V1 and V2 use the shared top bar only; V1 mounts no `src/styles/base.css`.js`. The sheet's `.title-bar` prints; on screen it and the toolbar's home link show only when the top bar was not inserted.

### Design Tokens (NIHSS)

| Token | Value | Usage |
| --- | --- | --- |
| Cream background | `#ebe7df` | Page background |
| Paper white | `#ffffff` | Sheet card |
| Header background | `#d8d3c6` | Title bar, total row, thead |
| Ink / border | `#2b2b2b` | Table borders, rules |
| Muted text | `#8a8a82` | Footer, sub-labels |
| Accent | `#7a3b2e` | Focus ring, total score highlight |
| Font | `TH Sarabun New`, `Sarabun`, `Noto Sans Thai` | Thai-first, same family as standing orders |

### NIHSS Layout

- Toolbar: right-aligned row above the sheet. Three buttons: "พิมพ์ที่กรอกแล้ว" (→ `printWithData()`), "พิมพ์ NIHSS เปล่า" (→ `printBlank()`), "ล้างข้อมูล" (→ `clearAll()`). All three are `.no-print` (hidden in print).
- Sheet: `max-width: 900px`, centered, white background, `2px solid` border.
- Title bar: centered header with English title + Thai subtitle, `background: #d8d3c6`.
- Table: 5 columns total (category, score list, 3 assessment columns). Column widths are `.col-cat 22%`, `.col-score 40%`, `thead th 8%` × 3.
- 3 assessment columns support repeated evaluations over time (e.g. admission, post-rt-PA, q1h).
- Total row: spans first 2 columns, shows per-column auto-sum via `recalc()`.
- Signature rows: initials + signature cells in the same 3 assessment columns.
- Footer note: muted centered text, `border-top: 1px solid #8a8a82`.

### NIHSS Components

| Component | Description |
| --- | --- |
| Score cell | `.score-list div{margin:1px 0}` — each item on its own line |
| Subrow label | `.subrow-label` — centered, `background:#f7f5f0`, used for 5a/5b and 6a/6b split rows |
| Input cell | `input.cell` — transparent background, `1px solid` accent on focus with `#fffceb` tint |
| Total display | `#total-1`–`#total-3` — per-column auto-sum spans, updated by `recalc()` |
| Toolbar button | `border: 1px solid #2b2b2b`, `background: #d8d3c6`; hover: `#cfc9b8` |

### Print Behavior

- `@media print`: A4 portrait, pure black-on-white. `@page{size:A4 portrait;margin:8mm 16mm;}`, `font-size:10pt`, `table:9pt`, grid borders `0.75px solid #000`. All colored surfaces (title-bar, thead, total row, subrow-label, sig-row) forced to `#fff` background. Toolbar and `.no-print` hidden.
- "พิมพ์ที่กรอกแล้ว" → `window.print()` directly (preserves entered scores).
- "พิมพ์ NIHSS เปล่า" → `printBlank()` clears inputs → `recalc()` → `window.print()` (all inputs blank, totals = 0).
- `?print-blank-direct=true` → auto-calls `printBlank()` on page load (used by rtpa "NIHSS เปล่า" popup button).

### Interaction

- `recalc()` runs on every `input` event across all 15 row keys (`1a`–`11`) and 3 assessment columns, summing integer values per column.
- Non-numeric or empty cells are skipped (no NaN).
- `clearAll()` requires `confirm()` before clearing.
- No localStorage persistence — each session starts fresh.

## 6. ER NOTE Tool Visual Language

The ER NOTE tool (`src/pages/er-note/`) is a separate clinical-note worksheet family. It deliberately does **not** reuse the standing-order base stylesheet, top bar component or validation; its visual language and behaviour are self-contained in `src/styles/er-note.css` and `src/pages/er-note/`.

### Design Tokens (ER NOTE)

| Token | Value | Usage |
| --- | --- | --- |
| Background | `#0f1115` | Full-page dark screen background. |
| Card Surface | `#181b21` | Section cards; subtle border `#2a2e36`. |
| Primary Text | `#f5f6f8` | Headings, labels, input values. |
| Muted Text | `#8b94a8` | Placeholders, hints, footer, secondary metadata. |
| Accent | `#5E6AD2` (indigo) | Active tab underline, primary buttons, score highlight. |
| Danger | `#c0392b` | Clear button, destructive actions. |
| Secondary | `#3d4554` | Copy button background. |
| Font | `Inter Tight` (Latin) + `Sarabun` (Thai) | Matches portal typography; body `15px`, labels `13px`. |
| Border Radius | `12px` cards, `8px` inputs/buttons | Soft glassmorphism; no elevation shadows. |
| Spacing | `16px` card gap, `12px` internal field gap | Compact vertical rhythm for long forms. |
| `--tpl-general` | `#5E6AD2` | General template sidebar card border. |
| `--tpl-sepsis` | `#d84315` | Sepsis template (red — risk-high). |
| `--tpl-trauma` | `#e65100` | Trauma template (orange — time-critical). |
| `--tpl-mammalian-bite` | `#2e7d32` | Mammalian bite template (dark green). |
| `--tpl-chest-pain` | `#6A1B9A` | Chest pain template (deep purple). |
| `--tpl-abdominal-pain` | `#9a6a1a` | Abdominal pain template (brown-yellow). |
| `--tpl-eye-injury` | `#00897B` | Eye injury template (teal). |

### ER NOTE Layout

- **Top Nav:** the shared navy bar, repeated on ER NOTE's own `--bar-*` tokens because it does not load shared tokens. Also used by `tools/Urgent-Clinic-Home-Medication.html`, which loads `er-note.css`.
- **Tab Bar:** Full-width row below nav showing the 7 templates in fixed clinical order: General ER Note → Sepsis → Trauma → Mammalian Bite → Chest Pain → Abdominal Pain → Eye Injury. Active tab gets bottom border in accent colour.
- **Main Content:** Vertical stack of `.card` sections, each with a numbered `.section-title` (`.num` circle badge) and one or more `.field-row`s.
- **Inline Rows:** Groups of related numeric inputs (vitals, scores) are laid out with `.inline-row` that wraps on narrow screens.
- **Action Bar:** Fixed bottom bar with Copy Note, Clear, Print buttons; hidden in print.
- **Print:** A4 portrait, dark UI suppressed, cards become plain bordered blocks, inputs show their values, tab bar and action bar hidden.

### ER NOTE Components

| Component | Role / Target | States & Props |
| --- | --- | --- |
| **Card** | Container for one clinical section (e.g. Vital Signs, HEART Score). | `background: #181b21; border: 1px solid #2a2e36; border-radius: 12px; padding: 16px`. |
| **Section Title** | Numbered heading inside each card. | `.section-title` + `.num` circle badge; accent background for the number. |
| **Field Row** | Label + input/textarea/select pair. | `display: flex; flex-direction: column; gap: 6px`. Labels are muted; inputs have dark background and light border. |
| **Inline Row** | Side-by-side compact inputs (vitals, score dropdowns). | `display: flex; flex-wrap: wrap; gap: 12px`. Each child `min-width: 120px; flex: 1`. |
| **Tab Bar** | Full-width cross-template navigation below top nav. | 7 links in fixed clinical order; active tab gets accent underline. Hidden in print. |
| **Checkbox / Radio Group** | Multi-select or single-select clinical options. | Labels wrap; groups use `gap: 8px 16px`. |
| **Score Line** | Read-only computed score/risk display (HEART, Alvarado, qSOFA/SIRS, GCS, etc.). | `.score-box.score-line` with `data-copy="Score: value"`. Inline `updateScores()` keeps both visible text and `data-copy` in sync on every relevant `change` event. |
| **Action Buttons** | Copy Note / Clear / Print. | Primary (accent), Secondary (copy), Danger (clear). Fixed bottom bar on screen only. |
| **Footer** | Version / metadata bar at bottom of each template. | Muted text, synchronized version string (currently `v29`). |
| **Patient Strip** | HN input field + template label at top of each form (above all `.card` sections). Used for patient identification and sidebar card display. | `display: flex; gap: 12px`. HN input `140px` width, bold. Hidden in `@media print`. |
| **Sidebar FAB** | Floating action button (right side, above action bar) toggling the draft manager panel. | `48px` circular, accent background, `☰` icon. `position: fixed; right: 20px; bottom: 80px; z-index: 95`. Hidden in `@media print`. |
| **Sidebar Panel** | Slide-in panel from right listing all drafts across all templates. | `340px` wide, `transform: translateX(100%)` → `0` when `.open`. Contains: header (title + close), "+ New Draft" button, real-time filter input, scrollable card list. `z-index: 96`. Hidden in `@media print`. |
| **Sidebar Card** | Draft entry in the sidebar list. Click navigates to that draft; delete button removes it. | `4px` left border colored by template (`--tpl-*` tokens). Shows HN, CC (truncated 40 chars), relative time, template label. Hover: `background: var(--paper-2)`. |
| **Investigation Module** | Structured lab/imaging order selection rendered by `ErNote.renderInvestigation(container, template)`. | Labs + Imaging checkbox groups from per-template presets, plus free-text row for items not in preset. No result-entry fields. `extractRow()` reads checkbox-groups and free-text separately. |
| **Treatment Module** | Structured treatment selection rendered by `ErNote.renderTreatment(container, template)`. | Checkbox group for common treatments + free-text textarea for details. Templates with clinical-protocol-specific fields (sepsis, mammalian-bite) keep existing fields; only supportive treatment checkboxes added. |
| **Compact Vitals Row** | Single-line vital signs input row for sepsis page. 6 inputs (T°, HR, RR, BP, SpO₂, Lactate) in one horizontal flex row with short labels. | `.vitals-compact` — `display: flex; gap: 6px; flex-wrap: nowrap`. Each `.vit` flexes equally (`flex: 1 1 0; min-width: 0`). Labels `11px` muted, inputs `14px` bold. Auto-filled inputs (from vital→score linking) get `.auto-filled` class (accent border + light indigo background). All ER NOTE templates use `.main` at `max-width: 1080px` to accommodate wider content. Hidden inputs wrap on narrow viewports. |
| **Float Status Box** | Fixed top-right risk indicator. Shows overall risk (LOW/MEDIUM/HIGH) plus individual score rows with per-score color coding. Used on sepsis (SIRS/NEWS2/MEWS) and mammalian-bite (Rabies/Tetanus/WHO Cat). Updates in real time as inputs change. | `.float-status` — `position: fixed; top: 72px; right: 16px; z-index: 85`. White card with left border colored by overall risk: green (low), amber (medium), red (high). Per-score rows use `s-risk-*` classes: green (low), light-green (low-medium), amber (medium), red (high). On mobile (`≤560px`), repositions to `bottom: 70px; right: 8px`. Hidden in `@media print`. |
| **Button Group** | Tappable tile-style alternatives to radio/checkbox groups. Used in mammalian-bite for animal, location, status, category, tetanus wound type, and immunization history selections. | `.btn-group` — `display: flex; flex-wrap: wrap; gap: 6px`. Each `.btn-tile` is `min-height: 44px` (touch target), centered content, `3px` border-radius. Hidden radio/checkbox inputs (`opacity: 0; position: absolute`). Selected tile: accent background + white text via `:has(input:checked)`. Supports optional `.tile-label` and `.tile-sub` sub-elements for illustrated tiles. |
| **Wound Illustration** | Inline SVG anatomical skin cross-section + isometric surface view illustrations on mammalian-bite category and tetanus wound type buttons. Each button shows two views side-by-side: cross-section (epidermis, dermis, subcutis, fascia, muscle layers with wound depth) and isometric (skin surface seen from outside with wound visible). | `.wound-illust-pair` — flex container holding 2 `.wound-illust` side-by-side. Each `.wound-illust` is `160×128px` with SVG viewBox `100×80`. Cross-section skin layer colors: epidermis `#e8c4a0`, dermis `#e0b48a`, subcutis `#f5e6d3`, fascia `#e8d5c0`, muscle `#c44545`. Isometric view uses `.iso-skin` (top surface) + `.iso-skin-shadow` (right face) with wound markers (red ellipses for punctures, red lines for scratches, blue for saliva). Captions "Cross-section" / "Isometric" below each view. Integrates with `.btn-tile`. |

### Interaction Patterns

- **Multi-patient draft persistence (schema v2):** Every input change saves to `localStorage` under `ernote-draft-{templateId}-{draftId}`, with a registry index at `ernote-registry` holding `{ id, template, hn, cc, updatedAt }` per draft. Lazy-create: no draft is created until the first field is entered. URL `?draft={id}` selects active draft. v1 single-draft keys auto-migrate on first load. Drafts survive tab/browser restarts until the user presses **Clear** or deletes via sidebar.
- **Sidebar draft manager:** Floating action button (FAB) on the right toggles a slide-in panel listing all drafts across all templates. Cards show HN, CC (truncated 40 chars), relative time, and a 4px template-colored left border. Real-time filter by HN or CC. Delete with `confirm()` dialog. "+ New Draft" creates a new draft for the current template and navigates to it.
- **Copy Note:** Walks every `.card`, collects filled labels/values, and writes a plain-text summary (section headers as `## Section`) to the clipboard. HN from patient strip is included at the top.
- **Print:** `window.print()` with an `@media print` stylesheet that inverts the dark UI to black-on-white, removes nav/tab/action/patient-strip/sidebar elements, and prints each card as a clean section.
- **Clear:** `form.reset()` + removes the current draft key + registry entry after confirmation.
- **Template calculators:** Score logic (qSOFA/SIRS, HEART, Alvarado, etc.) is embedded directly in each template file and updates read-only `.score-box` / `.hint` elements in real time.
- **Investigation/Treatment modules:** `<Investigation template>` and `<Treatment template>` (`src/pages/er-note/ErNote.jsx`) render structured checkbox groups + free-text from per-template presets defined in `er-note.js`. `loadDraft()` is deferred via `setTimeout` so these containers exist before draft values are restored.
- **Vital→Score auto-link (sepsis):** Typing vital sign values in the compact vitals row auto-checks corresponding SIRS checkboxes and auto-selects NEWS2/MEWS radio bands. Auto-linked radios carry a `data-auto-linked` flag so manual user selections are preserved — the auto-link only overrides previously auto-linked selections, never manual ones. The `updateScores()` function calls `autoLinkVitals()` before computing totals.
- **Float status box (sepsis):** A fixed top-right box shows overall sepsis risk (LOW/MEDIUM/HIGH) plus 3 per-score rows (SIRS, NEWS2, MEWS) with per-score risk color coding. `updateFloatStatus()` determines the overall risk level: SIRS ≥2 + high NEWS2/MEWS → HIGH; SIRS ≥2 → MEDIUM; medium NEWS2/MEWS → MEDIUM; otherwise LOW. Each score row gets an `s-risk-*` class (green/amber/red) based on its own severity. All score boxes in the form also get `risk-*` classes (SIRS: ≥2 high, 1 medium; NEWS2/MEWS per their existing thresholds).
- **Float status box (mammalian-bite):** A fixed top-right box shows overall bite risk (LOW/MEDIUM/HIGH) plus 3 rows: Rabies (No PEP/Vax/RIG+Vax), Tetanus (None/Booster/Td+TIG), WHO Category (I/II/III). `updateBiteFloatStatus()` reads the rabies and tetanus plan text to determine per-row urgency: RIG+Vaccine → high, Vaccine-only → medium, No PEP/None → low. Overall = highest of the two. Called from `updateRabies()` and `updateTetanus()` on every input change.
- **Endemic rabies logic (mammalian-bite):** Thailand is rabies-endemic, so provoked/unprovoked and healthy/sick animal distinctions are NOT used for PEP decisions. The `updateRabies()` decision tree: (1) non-reservoir species (rodent, human) → no PEP; (2) Category I → no PEP; (3) Category II + reservoir → vaccine without RIG (or vaccine d0,d3 if previously vaccinated); (4) Category III + reservoir → RIG + vaccine (or vaccine d0,d3 if previously vaccinated, no RIG). Provoked/unprovoked is documented but does not affect PEP recommendations.

### Asset Isolation Rule

ER NOTE pages must not use `src/styles/base.css`, the order components or `useFieldErrors`. Shared style and behaviour come only from `src/styles/er-note.css` and `src/pages/er-note/`, which keeps the narrative-note UX decoupled from the standing-order print and action-bar lifecycle.

## 7. Standalone Tools Visual Language & Behavior

Standalone worksheets located directly in `tools/` (e.g., `nihss.html`, `Urgent-Clinic-Home-Medication.html`) are isolated from the standing-order validation and lifecycle engines.

### Urgent Clinic Home Medication (`tools/Urgent-Clinic-Home-Medication.html`)

- **Theme**: Screen mode uses the dark glassmorphism styling parameters (`#0f1115` body, `#181b21` cards) by importing `er-note/er-note.css`, with custom local overrides to manage the tabular layout on screen.
- **Form Layout**: Structured table separating Adult (left) and Pediatric (right) medication checklists. Includes numeric and text inputs inside table cells for doses/concentrations/vials.
- **Print Layout**: Pure black-and-white A4 print stylesheet that fits the whole sheet on one page (print inputs reset `er-note.css`'s 40px `min-height`, and the sheet card may break, unlike other ER NOTE cards). Thick border lines are preserved, inputs are converted into transparent borders with dotted underlines, and checkboxes are styled as custom `☐` and `☑` print marks. Two guards keep it one page (2026-12-07): `er-note.css` print sets `body { min-height: 0; display: block }`, because the screen `min-height: 100vh` flex column stretched `<main>` to the page box (or, in engines that resolve print `vh` from the window, past it) and printed an empty second page; and `.main { zoom: 0.95 }` brings the sheet from ~1018px to ~967px, so it still fits an A4 page when Safari/iOS print with their own ~12.7mm margins (~1026px) instead of the 6mm `@page` margins (1077px). Text prints at ~9.5px.
- **Autosave Engine**: Local self-contained script listening to form `input` and `change` events, compiling form values into a single JSON object saved to local storage under `er-hub-home-med-draft`. Values are automatically restored on page initialization.
- **Note Formatting**: Local clipboard copy script compiling medication details, patient demographics, and immunizations into a clinical summary notes template.

### Resuscitation Assistant & Timer (`tools/resus-timer.html`)

- **Theme & Layout**: Adopts the core Braun Analogue warm paper palette (`--paper: #ebe7df`, `--ink: #1a1a1a`, `--graphite: #4a4a4a`, `--rule: #d8d4c8`, `--signal-orange: #d84315`, `--braun-white: #F0EDE5`). Max container width `1120px` matching portal grid.
- **Header & Navigation**: Shared top bar (`Resuscitation Timer`, `ACLS 2026`). Below it one row of controls, right-aligned: patient mode, CPR metronome (110 bpm) and the sound toggle.
- **Timer Console**: Crisp white container cards (`#ffffff`) with hairline borders. Total Code Time and 2-minute CPR countdown clocks use large high-contrast tabular typography with linear gradient progress bar (green → amber → red) and visual strobe alarm at cycle completion.
- **Clinical Controls**: Color-coded tactile action buttons — Start Resuscitation (Emerald Green `#15803d`), Pause (Amber `#d97706`), ROSC Achieved (Teal Gradient `#059669` to `#0d9488`), Shockable Rhythm (Crimson `#b91c1c`), Non-Shockable Rhythm (Royal Blue `#1e40af`), and Defibrillation fire trigger (`#dc2626`).
- **Dynamic Medication Tracker**: Live Epinephrine 3–5 min countdown pill with auto-updating color status (green <3m, amber 3–5m, flashing red >5m). Antiarrhythmic (Amiodarone/Lidocaine) max dose clamping and special resuscitation medication quick logs.
- **Collapsible Clinical Drawers**: Interactive accessible accordions (`role="button"`, `tabindex="0"`, `aria-expanded`) for (1) Resuscitation Drug Indications Guide, (2) 5 H's & 5 T's Diagnostic Checklist, and (3) Post-Cardiac Arrest Care Protocol (Part 11) with auto-open on ROSC.
- **Timeline & EMR Export**: Real-time event log with timestamps, quick-event text input, undo function, one-click EMR summary copying, and clean black-and-white A4 print stylesheet.
### Tool Screen System (`src/styles/screen/`)

Hallmark-redesigned app screens (`tools/mgso4-calculator.html`, `tools/burn-manager.html`) share `tools/screen/tool-screen.css`, which imports `tokens.css` (colour, type, space, motion tokens in OKLCH, filled from the Braun palette above) and `base.css` (Floor rules: `overflow-x: clip`, instant `:focus-visible`, reduced-motion fallback). They still load `src/styles/base.css` for fonts and the injected nav.

- **Palette**: paper `oklch(93% 0.012 85)` (≈ `#ebe7df`), paper-2 surfaces, ink `oklch(22% 0 0)`, one accent per screen set by `[data-screen]`: OB brick `oklch(46% 0.12 30)`, Burn flame `oklch(54% 0.17 45)`. Status colours (`--color-error`, `--color-warn`, `--color-success` with `-soft`/`-line` variants) carry state only. Burn depth swatches use `--color-deg1/2/3`.
- **Type**: Inter Tight + Sarabun, one family; fixed 1.2 ratio scale; labels sentence case, never tracked capitals; figures in tabular numerals, never mono.
- **Components**: `.panel`, `.callout` (`is-danger`, `is-warn`, `is-ok`), `.steps` (numbered order list), `table.data`, `details.disclosure`, `.field`, `.tbtn` (8 states), `.tag`, `.rate-option` (`is-active`). No emoji as icons, no gradients, no side stripes, no card inside a card.
- **Density**: controls 40px (44px hit target), 4px spacing scale, container 1120px.

### MgSO4 / Severe Preeclampsia (`tools/mgso4-calculator.html`)

- **Signature**: the MNRH 2569 standing order as a numbered sheet: loading figure (4 g, 420 mL/h), maintenance rates (50 mL/h vs 25 mL/h) with the active rate highlighted by three 1 g/h criteria checkboxes, bedside preparation.
- **Monitoring panel**: optional weight input computes the urine-output notify threshold (0.5 mL/kg/h, per hour and per 4 h); notify table; Mg-toxicity callout.
- **BP panel**: labetalol 20 → 40 → 80 mg then hydralazine 10 mg ladder, labetalol contraindications, controlled-BP recheck schedule, pregnancy-contraindicated drugs.
- **Disclosures (closed)**: recurrent seizure, second-line infusions and first-line alternatives, labs and diagnostic criteria, serum Mg levels and antidote, legacy reference (IM Pritchard, other mixes, textbooks).

### Burn Management & Resuscitation Hub (`tools/burn-manager.html`)

- **Layout**: two columns from 60rem: a sticky summary aside (patient inputs + TBSA panel) beside the clinical modules; one column below 60rem.
- **Signature**: the TBSA panel on `--color-panel` (dark slate) with a 3.5rem tabular figure; its top edge takes the depth swatch for severity (`severity-minor` deg1, `moderate` deg2, `major`/`critical` deg3); direct % TBSA entry and depth tags sit inside it.
- **Modules**: all five accordions share one treatment (paper-2, hairline, chevron), keyboard-operable (`role="button"`, `tabindex="0"`, `aria-expanded` synced). Section 1 (fluid) is open by default; the Modified Brooke card carries the accent ring as the recommended formula.
- **States**: check cards fill with the accent (or error for critical items) when checked; titration box success / `alert-under` warn / `alert-shock` error; script-driven badges use token values, never literal colours.
- **Painter**: degree buttons with square swatches (`.deg-swatch.swatch-0..3`), the selected degree outlined in ink; SVG fills use the depth tokens; pediatric scaling classes unchanged.

