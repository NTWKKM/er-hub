# Architecture

ER Standing Order Hub — MNRH Emergency Department clinical standing order system.
100% client-side React single-page app built with Vite and published to GitHub Pages. No backend, no data sent to any server. The only patient identifier persisted is the HN inside ER NOTE / Home Medication drafts in `localStorage`, purged after 24 h without edits (see Offline Behavior).

## Application (React, ADR-50)

| Part | Role |
| --- | --- |
| `index.html`, `src/main.jsx` | Vite entry. Forwards the old `index.html?order=<slug>` / `#rtpa` / `?hn=` links to their order (query dropped: it can carry the HN), deletes the caches of the retired hand-written service worker, renders `<App>`. The production build adds the Content-Security-Policy meta. |
| `src/App.jsx` | `HashRouter` (hash routes work on any GitHub Pages sub-path and offline), one lazy route per page, background prefetch of every page chunk after the first screen, `UpdateToast`. |
| `src/route-table.js` | Every route, the legacy `.html` path it replaces, and the portal register (codes, titles, categories, search words, V1/V2 pairs). Pure data, read by `vite.config.js`. |
| `src/pages/loaders.js` | Route → page module. `tests/app-guards.test.jsx` checks it lists exactly the routes of the table. |
| `src/components/` | `PageShell` (stylesheets, `<body class>`, title, skip link, `TopBar` with the V1/V2 switch), `ActionBar` + `useOrderPrint` (shared order action bar, submit-and-print flow with warning hold), `PrintParts` (print header, sticker box, stroke header, date/time cell), `UpdateToast`. |
| `src/lib/` | `useStyles` (a page's sheets are mounted only while it is on screen, in cascade order: page systems that style the same selectors never leak into each other), `usePageFrame`, `useFieldErrors` (non-blocking validation, was `ED_VALIDATE`), `useBlankPrint` (was `ED_BLANK_PRINT`), `usePrintBlankDirect` (`?print-blank-direct=true`), `format` (Thai order date/time), `form`, `storage`, `assets` (`docs/` URLs), `version`. |
| `src/engines/` | The clinical engines as ES modules (table below). |
| `src/styles/` | Shared CSS (Deep Clinical Navy TopBar `--bar-bg`, Cool Slate `--color-paper`, unified Clinical Blue `--dom-*` tokens, semantic `--clin-*` risk tiers, base, print, rt-PA order, top bar, action bar, portal, tool screen, ER NOTE) and the self-hosted fonts, loaded once from `fonts.css`. |
| `vite.config.js` | Relative `base` (the same build runs under `/er-hub/`), app version and build date, legacy redirect files, copy of committed `docs/` files, `vite-plugin-pwa` (precache, runtime cache of other docs), vitest. |

**Idiomatic React pages.** All orders, the portal, all tool pages (drip calculator, NIHSS, MgSO4, RSI, home medication, score hub, resus timer, TB calculator, burn hub, antimicrobial renal dosing, and electrolyte hub), and all ER NOTE templates render their UI and scores from React state and pure view-model modules — no DOM-mounted page scripts remain, and the app runs under `<StrictMode>`. ER NOTE templates still use uncontrolled form inputs for draft serialization (`readForm`/`writeForm` in `ErNote.jsx`), while React owns drafts, the sidebar, and every score/risk display.

**Legacy URLs.** The build writes a small file at every former page path (`orders/rtpa.html`, `tools/er-note/sepsis.html`, …) that forwards to its hash route, carrying only the parameters a page reads (`?print-blank-direct=true` still prints a blank form at once; ER NOTE `?draft=`). Anything else, such as an HN, is dropped.

## Core Components

### Standing Order Pages (`src/pages/orders/`)

The standing orders, each a React page (V1 and V2 of antivenom, NSTEMI and rt-PA share their component or model):

| File | Clinical role |
| --- | --- |
| `rtpa/RtpaV1.jsx`, `RtpaV2.jsx`, `RtpaPages2to4.jsx` (`/orders/rtpa`, `-v2`) | rt-PA Stroke FAST TRACK — thrombolytic dosing for acute ischemic stroke (shared Pages 2–4 packet) |
| `Stemi.jsx` (`/orders/stemi`) | STEMI Standing Order — TNK/ASA/clopidogrel, age-75 boundary |
| `nstemi/NstemiV1.jsx`, `NstemiV2.jsx`, `NstemiOrder.jsx` (`/orders/nstemi`, `-v2`) | NSTEMI + GRACE Score + anticoagulant dosing (unrounded CKD-EPI 2021 eGFR boundaries) |
| `Pe.jsx` (`/orders/pe`) | Massive PE Fibrinolysis — SK contraindication hard-stop |
| `Heparin.jsx` (`/orders/heparin`) | Heparin Protocol + aPTT Titration |
| `antivenom/AntivenomOrder.jsx` (`/orders/antivenom`, `-v2`) | Antivenom Standing Order — hematotoxin/neurotoxin snake categories |
| `Sedation.jsx` (`/orders/sedation`) | Post-Intubation Sedation |
| `Anaphylaxis.jsx` (`/orders/anaphylaxis`) | Anaphylaxis Standing Order — Epinephrine IM weight-based, WAO/EAACI 2024 |
| `SeverePreeclampsia.jsx` (`/orders/severe-preeclampsia`) | Severe Preeclampsia Standing Order — MgSO4 loading/maintenance, UO q4h threshold (`calcUrineOutputThreshold`), Labetalol CI hold |
| `PretermLabor.jsx` (`/orders/preterm-labor`) | Preterm Labor / PPROM Standing Order — 4-column hospital layout, tocolytics, Vancomycin 20 mg/kg max 2,000 mg (`calcVancomycinPretermDose`), GA ≥ 32 wk alerts |

Every order validates without blocking (`useFieldErrors`) and prints through the shared action bar (`ActionBar`): Print order first stops on a blank required field (the HN, as the old `requestSubmit` did), then validates, renders and prints; a visible clinical warning holds the print for a second press; any edit retracts a rendered order (`useOrderPrint`). Live orders (rt-PA, NSTEMI, antivenom) redraw the sheet on every edit and print what is on it.
All orders include print-area version/guideline attribution footer (ISMP compliance).
4 pages (stemi, pe, heparin, sedation) open source PDFs from `docs/` for blank printing.
5 pages (rtpa, nstemi, antivenom, severe-preeclampsia, preterm-labor) render blank HTML templates (`useBlankPrint`: the sheet shows the blank form until the next edit or until the print dialog closes).
nstemi, rtpa and antivenom print from the live sheet: the action bar's Print order validates and prints, and Blank order prints the blank template.
rtpa (V1) and rtpa-v2 (V2) run on `useRtpaOrder` (`src/pages/orders/rtpa/useRtpaOrder.js` + `WeightConfirmDialog.jsx` + `src/styles/rtpa-order.css`, ADR-41): Page 1 and Pages 2–4 sync on every keystroke (no Generate step), a collapsible Live Preview starts collapsed, and `#form-print-btn` (Print Order, beside Clear Form) plus the sticky `#print-btn` are the only print triggers. Both stay disabled until a valid Zero-PHI HN (`isValidHn`: 1–20 ASCII chars, rejecting Thai names/spaces) and a 10–250 kg weight are entered; invalid HNs are quarantined from preview and print. Weights < 35 kg / > 150 kg open an accessible native `<dialog id="weight-confirm-dialog">` (safe default focus on Cancel) per HN + weight + regimen. Raw Ctrl+P on an incomplete or unconfirmed order prints only `#print-incomplete-warning` / `#print-unconfirmed-warning` (`.is-order-incomplete`, `.is-print-unauthorized`). Blank Order sets `.is-blank-print` until the next edit or `afterprint`.
rtpa Pages 2–4 follow the MNRH paper form (ported from rTPAMNRH): CSS `.chk-sq` / `.chk-circle` boxes instead of ☐/○ glyphs, semantic print CSS classes (no inline styles on rt-PA printed markup), Page 4 column classes (`.p3-col-sub`, `.p3-col-time`, `.p3-col-sig`, `.p3-dtn-cell`), the Page 1 logo cloned into each page header, HN and order date synced via `.sync-patient-hn` / `.sync-order-date` / `.sync-order-time`, and a 4-column Timeline table.
rt-PA's action bar includes "Blank NIHSS", which opens `#/tools/nihss?print-blank-direct=true` (V2: `nihss-v2`) in a popup window for instant blank NIHSS printing.

### ER NOTE Tool (`src/pages/er-note/`)

Seven standalone clinical note worksheets + portal hub, completely decoupled from the standing-order codebase:

| File | Clinical role |
| --- | --- |
| `ErNoteIndex.jsx` (`/tools/er-note`) | ER NOTE portal hub — lists 7 templates in clinical order |
| `GeneralErNote.jsx` | General ER note |
| `Sepsis.jsx` | Sepsis — vital signs + screening scores first, then source infection; vital→score auto-link; float risk box |
| `Trauma.jsx` | Trauma — GCS scoring (Eye/Verbal/Motor radio groups with auto-total) |
| `MammalianBite.jsx` | Mammalian bite — button-group selections, endemic rabies PEP logic, SVG wound illustrations, float risk box |
| `ChestPain.jsx` | Chest pain — HEART score |
| `AbdominalPain.jsx` | Abdominal pain — Alvarado score |
| `EyeInjury.jsx` | Eye injury |

ER NOTE has no dependency on the order components or `src/styles/base.css`.
Shared style and behavior: `src/styles/er-note.css` and `src/pages/er-note/ErNote.jsx` (header and tabs, `useErNote` draft lifecycle, sidebar, Investigation / Treatment / Narrative sections) with `registry.js` and `presets.js`; each template's score logic is in `src/pages/er-note/scripts/<template>.js`.
Features: tab-style cross-template navigation, multi-patient draft persistence (localStorage schema v2 registry),
patient strip with HN, floating sidebar draft manager (FAB + slide-in panel),
Investigation/Treatment/Narrative checkbox modules (rendered by `ErNote.renderNarrative`),
Thai-base history labels,
plain-text note generation to clipboard, print via `window.print()` with `@media print` hiding nav/action bars/patient-strip/sidebar,
built-in clinical calculators (NEWS2, SIRS, HEART, Alvarado, GCS, RIG dose, ERIG/HRIG auto-calc),
vital→score auto-linking (sepsis), float sepsis risk status box,
endemic rabies PEP logic with button-group selections and SVG wound illustrations (mammalian-bite),
float bite risk status box (mammalian-bite — rabies/tetanus/WHO category urgency).

Each specialized template (sepsis, mammalian-bite) is fully standalone — its HPI/PMH/Allergies/PE
fields are rendered from `NARRATIVE_PRESETS[templateId]` by `<Narrative template>`.
CC_FIELDS for sidebar display points to the narrative HPI textarea (`narr-<template>-hpi-free`).
General-er-note is not migrated to renderNarrative (uses the original inline fields as-is).
`NARRATIVE_PRESETS` in `src/pages/er-note/presets.js` defines per-template: `{ hpi, pmh, allergies, pe }` each with
`{ title, placeholder, checkboxes:[], freeText:bool, autoFocus:bool }`.

### NIHSS Score Tool (`src/pages/tools/NihssV1.jsx`, `NihssV2.jsx`)

Standalone NIHSS (National Institutes of Health Stroke Scale) scoring worksheet.
Cream/paper design system, Thai + English labels, 5-column repeat-assessment table.
Per-item max score validation via `itemMax` lookup table (blur clamps out-of-range values, allows 'X' for untestable items).
Toolbar: "พิมพ์ที่กรอกแล้ว" (print with data), "พิมพ์ NIHSS เปล่า" (clear → recalc → print blank instantly),
"ล้างข้อมูล" (clear with confirm).
`?print-blank-direct=true` auto-triggers `printBlank()` (clear all inputs → recalc() → window.print()) on load.
Accessed from the rt-PA action bar via "NIHSS เปล่า" popup button, and from the portal hub (T2 Clinical Tools).
Auto-sums totals per assessment column via `recalc()` on every input event.

### Drip Calculator (`src/pages/tools/DripCalculator.jsx`)

IV infusion drip rate calculator for 17 high-alert drugs in a unified 2-column layout.
Bidirectional weight input (number + slider sync; the number field is the dose input, and outside 30–250 kg there is no result for weight-based drugs, ADR-48),
interactive dose slider and number input coupling, real-time calculation,
safety color categories, generalized dual units display,
dynamic radio button choices for medication formulas (vertical 1-per-line layout),
clinical-indication-based guide rendering with per-drug max dose display,
inline plain text concentration display, blank initial weight (no cross-patient sessionStorage persistence).
All input fields in English.
ISMP Tall-man lettering displayed for all drug names (e.g. DOBUTamine, NORePINEPHrine).
"Double-Check Summary" screen card shows drug/weight/dose/rate/concentration/safety status.

### RSI Checklist (`src/pages/tools/RsiChecklist.jsx`)

Rapid Sequence Intubation safety checklist and drug dosing calculator.
Features:
- SOAP-ME pre-intubation checklist (Suction, Oxygen, Airway, Pharmacy, Monitors/Equipment).
- Weight-based drug dosing: induction agents (Ketamine 1.5 mg/kg, Etomidate 0.3 mg/kg, Midazolam 0.1-0.3 mg/kg),
  paralytics (Succinylcholine 1.5 mg/kg, Rocuronium 1.2 mg/kg), pre-treatment (Fentanyl, Lidocaine, Atropine).
- Equipment size calculator: ETT size/depth, laryngoscope blade, LMA, suction catheter.
- Post-intubation checklist with ventilator settings and sedation order link.
- Copy-to-clipboard drug dosing summary.
- Real-time auto-calculation on weight/age input change.

### Resuscitation Timer (`src/pages/tools/ResusTimer.jsx`) [PROTOTYPE]

Real-time cardiac arrest management assistant and timer adhering to AHA ACLS 2025/2026 Guidelines (`Part 9: Adult ALS` and `Part 11: Post-Cardiac Arrest Care`) and PALS/AHA 2025/2026 pediatric resuscitation guidance.
Dark theme with tactile controls for high-stress ER resus rooms. Features:
- **Patient Mode Selector:** Real-time dynamic switching between `Adult` (≥ Puberty), `Child` (1 yr - Puberty), and `Infant` (< 1 yr) with tailored compression depth (1.5" / 4 cm infant, 2" / 5 cm child, ≥2" adult), technique (2-thumb-encircling for infant), ratio (15:2 for 2-rescuer pediatric/infant vs 30:2 adult), and respiratory arrest ventilation interval prompts (1 breath q2-3s vs q6s).
- Dual timers: Total elapsed time (MM:SS) and 2-minute CPR cycle countdown with visual progress bar.
- CPR Metronome: 110 bpm (100–120 bpm guideline range) with Web Audio API synthesizer clicks and rhythmic pulsing dot.
- 2-Minute Cycle Alert: High-priority audio chime and visual strobe alerting team to pause CPR (<10s), check rhythm/pulse, switch compressors, and evaluate ETCO2.
- Adaptive Rhythm Pathways:
  - Shockable (VF/pVT): Biphasic defibrillation (120–360J), Vector Change (AP pad placement) / DSED prompts for persisting VF (≥3 shocks).
  - Non-Shockable (PEA/Asystole): Immediate Epinephrine prompt, strict no-shock enforcement, active reversible causes focus.
- Dynamic Epinephrine 3–5 min indicator badge (Green 0–3m, Amber 3–5m due soon, Red flashing >5m overdue).
- Antiarrhythmic tracking: Amiodarone (300 mg → 150 mg → max cap) and Lidocaine alternative (1–1.5 mg/kg → 0.5–0.75 mg/kg).
- Special Resuscitation Drugs Quick-Log with clinical indications: Calcium Gluconate, Sodium Bicarbonate, Magnesium Sulfate, Push-Dose Epinephrine, 20% Lipid Emulsion (Intralipid), Naloxone.
- Interactive 5 H's & 5 T's reversible causes diagnostic checklist.
- Post-ROSC Care Bundle (ACLS Part 11): SpO2 90–98% titration, MAP ≥ 65 mmHg, 12-lead ECG STEMI screen, TTM 32–37.5°C for ≥36h, EEG seizure evaluation, glucose 140–180 mg/dL.
- Event timeline log with quick custom event entry, undo, Thai/English EMR progress note generation, and A4 printable record.

### Urgent Clinic Home Medication (`src/pages/tools/HomeMedication.jsx`)

Standalone Home Medication Checklist (ใบสั่งยาและแผนการรักษากลับบ้าน).
Uses `er-note/er-note.css` for styling, but is completely decoupled from `er-note.js` draft/lifecycle logic.
Features:

- Self-contained local draft auto-saving to `localStorage` key `er-hub-home-med-draft` on change/input events, stored as `{ savedAt, fields }`. Drafts older than 24 h, or in the legacy un-timestamped format, are discarded on load.
- Synchronization of patient weight input with the ERIG dose weight input field.
- Auto-calculation of ERIG dose (40 IU/kg, max 3000 IU) and HRIG dose (20 IU/kg, max 1500 IU) from patient weight input.
- ERIG vials requested come from one rule (`effectiveErigVials`) shared by the copied note, the on-screen field and filled printing: the small-wound option requests 1 vial; clearing it restores the weight-based count.
- Custom clinical plain-text compiler copying checked prescriptions, patient weight, demographics, and immunizations to the clipboard.
- @media print support that formats inputs as dotted underlines and checks (✓) inside square boxes on A4 paper prints.
- Print blank order support that temporarily clears and restores form inputs to print a blank checklist template without losing current session data.

### Clinical Score & Risk Hub (`src/pages/tools/ScoreHub.jsx`)

Unified emergency medicine scoring and risk stratification tool. Self-contained HTML worksheet with isolated dark / monochrome-safe design system (optimized for JVC greyscale displays), sticky top navigation bar (`ED_COMPONENTS.injectNavBar()`), and tab switching interface.
Modules:
- **AWS Score (CIWA-Ar + Wetterling 1997):** Sub-tabs inside `#panel-aws` toggle between **CIWA-Ar** (10 items, 0–67 total: Mild ≤9, Moderate 10–19, Severe ≥20) and **AWS (Wetterling et al., 1997)** (`evalAWSWetterling`, 6 Somatic items max 17 + 5 Mental items max 16 = Total `T = S + M` max 33; cutoffs Mild ≤5, Moderate 6–9, Severe ≥10; original table omits exact 100 bpm / 95 mmHg, closed locally as ≤100 / ≤95 = 0 pt).
- **Active-Sheet Cheat Sheet (`#score-summary-card`, `SCORE_CHEAT_SHEETS`):** Dynamically displays the active score's formula banner, parameter scoring grid(s), 4-column Risk / Outcome / Management legend (including source citation), copy button (`#cheat-sheet-copy`, keyed per sheet via `cheatCopiedKey`), and scoped print button (`#cheat-sheet-print`, toggling `.is-printing-cheat-sheet` until `afterprint` so only `#score-summary-card` prints without altering calculator state). Mobile view (`<= 40rem`) preserves horizontally scrollable tables with visible score headers.
- **Sepsis Warning Signs & Screening:** NEWS2 (SSC 2026 Primary Screen), MEWS (0-1 Low / 2-4 Med / ≥5 High), and SIRS early warning calculators; `#sepsis-guidance` and `sirsManagement` share the SSC 2026 timing distinction (SIRS ≥ 2 does not confirm sepsis alone: Possible sepsis without shock → rapid workup and IV Abx within 3 hr if infection remains suspected; Probable/Definite sepsis or Septic shock → immediate 1-hr Sepsis bundle / IV Abx within 1 hr; cautious 30 mL/kg fluid in elderly/CHF, target MAP 60–65 mmHg in patients ≥ 65y on Norepinephrine, and active fluid de-resuscitation post-shock), plus initial empiric antibiotics selection categorized by infection source (Unknown, Pulmonary, Intra-abdominal, UTI, Skin/Soft Tissue, CNS).
- **ABCD2 Score:** TIA 2-day stroke risk calculation (0-7 total, Low/Moderate/High risk).
- **HEART Score:** ER Chest Pain MACE risk evaluation (0-10 total: Low 0-3 / Mod 4-6 / High 7-10).
- **GRACE Score:** Pure standalone interface consuming `CLINICAL_ENGINE.calcGRACE()` for NSTEMI mortality risk stratification.
- **PE Risk & Probability:** Integrated Wells' Criteria (2-tier & 3-tier), Revised Geneva Score, and PERC Rule (8 criteria). `evalPEResults` in `scoreHubModel.js` is the single source of truth shared by summary rows and destination panels (`#pe-sub-wells`, `#pe-sub-geneva`, `#pe-sub-perc`): PE rule-out via PERC requires all 8 PERC items, explicit completion checkboxes `#wells-assessed` and `#geneva-assessed` (supporting explicitly assessed all-negative `0.0` / `0` scores; reset by Wells/Geneva/Reset All), and low pretest scores (`Wells < 2.0` and `Geneva < 4`). Scores of `Wells >= 2.0` or `Geneva >= 4` immediately flag `PERC Not Applicable` even before confirmation.

### Tuberculosis Weight-Based Dosing Calculator (`src/pages/tools/TbCalculator.jsx`)

Standalone weight-based TB dosing calculation tool built strictly to Thailand CPG 2018 & CPG 2022 guidelines and WHO 2025/2026 MDR/RR-TB recommendations.
Features:
- **Adult Regimens (2HRZE/4HR):** Single drug mg/kg calculations (H: 4-6 mg/kg, R: 8-12 mg/kg, Z: 20-30 mg/kg, E: 15-20 mg/kg) and Adult FDC 4-FDC (HRZE 75/150/400/275) & 2-FDC (HR 150/300) tablet count mapping by weight bands (35-49kg, 50-69kg, ≥70kg).
- **Pediatric Regimens (< 15 y/o):** Single drug exact mg/kg/day dosing (H 10-15, R 10-20, Z 30-40, E 15-25) and Child Dispersible FDCs (RHZ 75/50/150 and RH 75/50) by weight bands (4-7kg, 8-11kg, 12-15kg, 16-24kg).
- **Renal Impairment Adjustments (CrCl < 30 mL/min / HD):** Maintains daily H & R; adjusts Z (20-30 mg/kg) and E (15-20 mg/kg) to 3 times per week post-hemodialysis, Z 25 and E 15 mg/kg on screen and in the note (NTP 2021 Table 5.9); levofloxacin to 3 times per week.
- **Hepatotoxicity & Special Cases:** `hepatitis` regimen choice (WHO 2010 sections 8.3-8.4), selected automatically when `#tb-liver` is abnormal on the standard regimen (the `none` option is disabled while the liver is abnormal; liver back to normal returns to `none`; no liver warning inside the hepatitis box or note), with a scenario select `#tb-hep-regimen`: interim non-hepatotoxic E + Lfx + S or Am (S 15 (12-18) mg/kg, Am 15 (15-20) mg/kg, max 1 g; S 10 mg/kg max 750 mg over 59 years), 2HRE/7HR (Z implicated or prior jaundice), 6-9 RZE (H implicated), 2HES/10HE (R implicated), 18-24 SE + Lfx (H and R), all weight-based single drugs with renal frequency, each row printing its recommended mg/kg under the drug name (adult or pediatric) and the note carrying it; NTP 2021 p. 62 stop rule (AST/ALT > 3x ULN with symptoms or > 5x without; total bilirubin > 3 mg/dL with AST/ALT ≤ 3x stops R only); sequential re-challenge steps (AST/ALT < 2x ULN, total bilirubin < 1.5 mg/dL, symptoms resolved; NTP 2021 order H then R then Z at full dose 1 week apart, omit Z after jaundice, none in fulminant hepatitis) on screen and in the note, scoped per scenario (`HEP_REGIMENS[*].rechallenge`: no Z for 2HRE/7HR, no H re-start for 6-9 RZE (prior jaundice: no Z either, specialist referral), H only for 2HES/10HE, no H/R re-challenge for 18-24 SE + Lfx); S/Am 2-3 times/week in CrCl < 30, given after dialysis only when on hemodialysis; H-monoresistance 6(H)RZELfx regimen dosing table (R, Z, E, Lfx 750/1000mg, optional High-dose H), and non-blocking additive multi-warning stacking (`#clinical-warning`).
- **Latent TB Preventive Treatment (TPT):** 3HP (weekly H + Rifapentine x 12 doses by weight band), 1HP (daily H 300 + RPT 600 x 1 month, age ≥ 13), 4R, 3HR, 6-9H. Children: H 10 / R 15 mg/kg under 10 years, H 5 / R 10 from 10 years (NTP 2021 Table 9.2).
- **MDR-TB Regimens (CPG 2022 & WHO 2025/2026):**
  - **BPaL / BPaLM 6-Month Regimen:** All-oral 6-month regimen (Bedaquiline 400mg OD x2w then 200mg 3x/w, Pretomanid 200mg OD, Linezolid 600mg OD, Moxifloxacin 400mg OD for BPaLM) with ECG cardiac monitoring alerts.
  - **Shorter All-Oral Bdq Regimen:** CPG 2022 Table 6.3 weight bands (30-35, 36-45, 46-55, 56-70, >70 kg for Bdq, Lfx/Mfx, Pto, Cfz, Z, High-dose H, E).
  - **Individualized Longer Regimen:** Interactive WHO Group A/B/C drug selector with 4 / (3+1-2) / (2+3) selection-rule validator, Amikacin nephrotoxicity safety gating, and weight-band tablet lookup.
- **Clinical Prescription Clipboard Integration:** Copy-to-clipboard clinical prescription note compiler supporting Adult, Pediatric, TPT, Renal, H-monoresistance, Hepatitis/DILI, BPaL/BPaLM, and MDR-TB regimens with universal renal/liver warning appends.

### MgSO4 Dosing & Pre-eclampsia/Eclampsia Calculator (`src/pages/tools/Mgso4Calculator.jsx`)

Standalone obstetric emergency calculation tool and diagnostic reference for Pre-eclampsia, Severe Pre-eclampsia, and Eclampsia. Built with Braun Analogue precision design system (`theme-neutral`). Dynamically populated via `shared/ob-engine.js`.
Features:
- **Glanceable Primary Cards (Default Expanded):** Prominent MgSO4 4g IV loading dose banner (with 40 mL 10% syringe, 100 mL IV bag, and 10% 4-6g slow IV push options), pump rate table (80-120 mL/hr & 216-324 mL/hr), triple maintenance infusion formula guides (Thai-CMU 10g/1000mL, Concentrated 20g/500mL, and CPG 20g/1000mL) displaying 1 g/hr and 2 g/hr rates, IM Pritchard alternative, toxicity monitoring parameters (DTR, RR, UO + 1st line Calcium Gluconate & 2nd line Calcium Chloride central/IO antidotes), and Myasthenia Gravis absolute contraindication banner with alternative anticonvulsants (Lorazepam, Diazepam, Phenytoin, Levetiracetam).
- **Compact Accordions (Default Collapsed):** Accessible toggling for Diagnostic Criteria, Recurrent Seizures (2g bolus + 2nd-line Benzos & Phenytoin), Severe BP Control (Hydralazine, Labetalol, Nifedipine, Nicardipine IV Push/Drip + contraindications and ACEi/ARB pregnancy warnings), and Labour Room Care & Lab Orders checklist (Admit LR, Foley's, VS/UO q1h, DTR q2h).
- **Dual Concentration Support:** Explicit prep, volume, and pump rate calculations for both 50% MgSO4 (500 mg/mL ampule) and 10% MgSO4 (100 mg/mL diluted form).

### Burn Management & Resuscitation Hub (`src/pages/tools/BurnManager.jsx`)

Comprehensive acute burn assessment and resuscitation calculation tool built strictly to **ATLS 11th Edition (2025/2026)**, **ABA 2023 Guidelines**, **Tintinalli 9th/10th Ed**, and **Goldfrank's Toxicologic Emergencies 11th Ed**. Dynamically driven by `shared/burn-engine.js`.
- **Collapsible Module Architecture & High-Contrast Theme Headers:** 5 core clinical sections with theme-colored headers (Amber/Flame for Fluid, Clinical Blue for Airway, Royal Purple for Toxicology, Crimson Red for Escharotomy/ABA, Forest Green for Painter), with Section 1 (Hero Fluid Resuscitation) open by default for rapid emergency charting, plus global "➕ ขยายทั้งหมด" / "➖ ยุบทั้งหมด" controls.
- **Interactive 6-Column Lund & Browder Body Mapper (Bottom Section):** Interactive SVG human body model (Anterior & Posterior) supporting 6 age brackets (`0`: <1y, `1`: 1–4y, `5`: 5–9y, `10`: 10–14y, `15`: 15–17y, `adult`: ≥18y) with dynamic pediatric visual scaling (head enlargement & limb shortening for infant/child models), dynamic region percentage overlays, click & drag-to-paint interaction, and real-time depth color-coding (1st, 2nd, 3rd/4th degree). Quick-link from TBSA banner automatically expands and scrolls to this module.
- **Direct % TBSA Entry & Sticky Summary Banner:** Prominent full-width summary banner with severity color shifts (amber/orange/red), persistent direct numerical % TBSA input & +1% Palm controls, quick-scroll link to the BSA painter, and automated ABA referral syncing.
- **1st Degree Burn Exclusion:** Explicitly tracks superficial burns visually while strictly excluding them from resuscitative fluid %TBSA per ATLS 11th Box 9-1.
- **Fluid Resuscitation Section (24-Hour Schedule):** Full-width, prominent dual calculation of ATLS 11th Consensus / Modified Brooke ($2\text{--}3\text{ mL/kg/\%}$) and Classic Parkland ($4\text{ mL/kg/\%}$), with dynamic post-8h catch-up scheduling, prehospital fluid deduction, and Holliday-Segar (4-2-1) pediatric maintenance ($D_5LR$ or $D_5 0.45\%\text{NaCl}$) strictly indicated for children $\le 30\text{ kg}$ with automated EMR note integration.
- **Urine Output & Shock Titration Assistant:** Real-time feedback for adult ($0.5\text{ mL/kg/hr}$), pediatric ($1.0\text{ mL/kg/hr}$), and electrical/pigmenturia ($100\text{ mL/hr}$ adult, $1.0\text{--}2.0\text{ mL/kg/hr}$ child) targets with $\pm 10\%\text{--}30\%$ auto-adjustment and interactive shock fluid bolus selector ($10\text{, } 15\text{, } 20\text{ mL/kg}$ warmed LR in 15–30 min).
- **Inhalation Injury & Smoke Toxicology:** Clinical risk checklist, immediate intubation triggers, airway safety pearls (large ETT $\ge 7.5\text{--}8.0\text{ mm}$, Succinylcholine $>24\text{h}$ hyperkalemia guard), focused ATLS Fig 9-1 airway compromise photography, Carbon Monoxide ($COHb$, $100\%\text{ O}_2$ half-life, HBO criteria), and Cyanide Hydroxocobalamin ($5\text{ g}$ adult / $70\text{ mg/kg}$ child, capped at $>71.43\text{ kg}$) dosing with Sodium Thiosulfate 25% alternative.
- **Circumferential Burn & ABA Referral Checklist:** Authentic textbook incision diagrams (ATLS 11th Fig 9-4 extremity escharotomy, Tintinalli 9th Ed Fig 217-9 chest/neck escharotomy, Fig 217-8 hand/digits escharotomy) and 10-point ABA 2023 transfer criteria.

### Electrolyte & Acid-Base Hub (`src/pages/tools/ElectrolyteHub.jsx`)

Comprehensive electrolyte correction and acid-base decision support tool built strictly to **2026 Critical Care, Nephrology, and Toxicology Consensuses** (KDIGO 2024, IFCC/IOF/EFLM 2026, ADA 2024/2025, BICAR-ICU, SSC, ESE/ERBP). Dynamically powered by `shared/electrolyte-engine.js`.
Features:
- **Sodium ($Na^+$) Management:**
  - Dynamic Hyperglycemia Correction: Hillier ($2.4$ factor for $>400\text{ mg/dL}$) & Katz ($1.6$ factor).
  - Severe Symptomatic Hyponatremia: Fixed 3% NaCl bolus ($100\text{--}150\text{ mL}$ adult, $2\text{ mL/kg}$ peds) over 10-20 min to target acute $+4\text{ to }+6\text{ mEq/L}$ rise; strict $\le 8\text{ mEq/L/24h}$ safety ceiling ($4\text{--}6\text{ mEq/L}$ if high ODS risk).
  - Adrogué-Madias Infusion Rate Calculator for non-severe/chronic hyponatremia.
  - Hypernatremia Free Water Deficit (FWD) with max $10\text{ mEq/L/24h}$ safe lowering rate.
  - Overcorrection & DDAVP Proactive Clamp / Reactive Rescue protocols.
- **Potassium ($K^+$) Emergency & Repletion:**
  - Emergency Hyperkalemia "C-BIG-K-Drop" interactive protocol (Calcium Gluconate with debunked Digoxin "Stone Heart" safety pearl, Insulin+D50, Salbutamol, Bicarbonate, Lokelma/SZC, Emergent Dialysis).
  - Potassium Deficit estimation curve and IV rate/concentration safety validator (Peripheral line max $20\text{ mEq/hr}, 40\text{ mEq/L}$; Central line max $40\text{ mEq/hr}, 100\text{ mEq/L}$).
  - Mandatory ROMK Lock: Simultaneous Magnesium check gate.
- **Metabolic Acidosis & Sodium Bicarbonate:**
  - Bicarbonate Deficit Calculator with dynamic $f_{VD}$ ($0.5$ standard, $0.8$ severe acidemia).
  - Dual Formulation Support: **7.5% NaHCO₃ (Thailand / GPO Standard — $44.6\text{ mEq}$ / $50\text{ mL}$ ampule, $\approx 1,785\text{ mOsm/L}$)** and **8.4% NaHCO₃ (International — $50.0\text{ mEq}$ / $50\text{ mL}$ ampule, $\approx 2,000\text{ mOsm/L}$)**.
  - Evidence-Based Indication Filter: lactic acidosis at $pH \le 7.15$, or $\le 7.20$ with AKI stage 2-3 (BICAR-ICU); AKI stage starts as not stated, ADA 2024/2025 DKA threshold ($pH < 6.90$), Toxicology TCA & Salicylate alkalinization.
  - Isotonic $150\text{ mEq/L}$ Infusion Recipes:
    - Thailand 7.5%: $3.5\text{ ampules } (175\text{ mL} = 156\text{ mEq})$ in $825\text{--}850\text{ mL } D_5W$ (or $2\text{ amp}$ in $400\text{--}500\text{ mL } D_5W$) at $100\text{--}250\text{ mL/hr}$.
    - International 8.4%: $3\text{ ampules } (150\text{ mL} = 150\text{ mEq})$ in $850\text{--}1000\text{ mL } D_5W$ at $100\text{--}250\text{ mL/hr}$.
  - 5 Critical Hazards callout (Paradoxical CNS acidosis, hypokalemia, ionized hypocalcemia, volume overload, oxyhemoglobin shift).
  - Emergent Dialysis "AEIOU" criteria.
- **Calcium, Magnesium & Phosphate:**
  - Direct Ionized Calcium ($iCa^{2+}$) Priority Panel with high-visibility alert on Payne formula inaccuracies (20-40% misclassification).
  - Acute Hypocalcemia Bolus & Infusion ($0.5\text{--}1.5\text{ mg elemental Ca/kg/hr}$).
  - Hypercalcemic Crisis Saline Diuresis ($200\text{--}500\text{ mL/hr}$), Calcitonin, and Bisphosphonates.
  - Slow $MgSO_4$ Infusion ($\le 1.0\text{ g/hr}$) to avoid $>50\%$ renal wasting, with 50% renal reduction for $eGFR < 30$.
  - Phosphate weight-based dosing ($0.08\text{--}0.50\text{ mmol/kg}$) with $[Ca \times PO_4] < 55\text{ mg}^2/\text{dL}^2$ precipitation safety gate.
- **Acid-Base & Renal Gaps:**
  - Modern ISE Anion Gap (Normal $4\text{--}10\text{ mEq/L}$) + Figge Albumin-corrected AG.
  - Delta-Delta ($\Delta AG / \Delta HCO_3$) mixed disorder interpreter.
  - Serum Osmolar Gap, Urine Anion Gap ($UAG$), Urine Osmolal Gap ($UOG$), $FE_{Na}, FE_{\text{Urea}}, FE_{\text{Urate}}, CCCR$.
- **Diagnostic Work-up Engine:**
  - Interactive branching decision trees for Hyponatremia (Osmolality $\to$ Urine Osm $\to$ Volume $\to$ $U_{Na} \to FE_{\text{Urate}}$ SIADH vs CSW), Hypokalemia (Shift $\to$ Spot $U_K/U_{\text{Cr}} \to$ BP $\to$ Acid-Base $\to$ Renin/Aldo/$U_{Cl}$), and Hypercalcemia.
- **Documentation & Printing:**
  - One-click "Generate HIS Clinical Note" with clipboard copy and A4 print support.

### Antimicrobial Renal Dosing Guide (`src/pages/tools/AbxRenalDosing.jsx`) [T12]

Offline antimicrobial dose-adjustment tool powered by `src/engines/abx-engine.js`. Computes Cockcroft-Gault CrCl (TBW/IBW/AdjBW selection), CKD-EPI eGFR with BSA de-indexing to absolute GFR, flags CrCl–eGFR tier discordance, and renders indication-filtered renal-tier dosing (including HD and CRRT tiers) with sepsis loading-dose guidance.

### Clinical Engines (`src/engines/`) and Shared Styles (`src/styles/`)

| File | Role | Dependencies |
| --- | --- | --- |
| `src/styles/base.css` | Design system, CSS custom properties, responsive layout, top-nav styling | None |
| `src/styles/print.css` | A4 print constraints (`@page`, grid, font sizes, `@media print`, universal unshaded table headers) | None |
| `calc-engine.js` | Generic drip rate calculation engine (mL/hr). Guards against null/undefined/NaN params. | None |
| `clinical-engine.js` | GRACE score + eGFR (CKD-EPI 2021) + NSTE-ACS enoxaparin (`calcEnoxaparinACS`: 1 mg/kg q12h at any age, 1 mg/kg OD at eGFR < 30; `enoxFreqForEgfr`). The 0.75 mg/kg age ≥ 75 regimen is STEMI-only and is not applied. Sole eGFR source of truth. Case-insensitive sex normalization, `Math.round()` return, null-safe. Killip lookup uses direct string key. | None |
| `nstemi-anticoag.js` | `NSTEMI_ANTICOAG`: anticoagulant block, screen label and blank form of the NSTEMI order, shared by V1 and V2. | `clinical-engine.js` |
| `antivenom-data.js` | `ANTIVENOM`: snake, product and tetanus data and the antivenom tick rule, shared by V1 and V2. | None |
| `anticoag-engine.js` | Heparin standalone dosing/titration engine. Exports `calcHeparinInitialDose`, `getHeparinTitration`, `HEPARIN_STANDALONE_PROTOCOLS`. | None |
| `stroke-engine.js` | Stroke thrombolytic dosing engine (ADR-41). `calcRtpaDose` (0.9 / 0.6 mg/kg) and `calcTnkStrokeDose` (AHA/ASA 2026 Table 7 weight bands, 1-kg band below 50 kg, max 25 mg) compute in integers (weight 0.01 kg, total 0.01 mg, push 0.1 mg) using decimal-digit parsing in `parseWeight` (no IEEE-754 float drift on `>2`-decimal inputs like `35.855`); TNK cuts finer entries to completed 0.01 kg (`floorCents`) so no weight rounds up into a heavier band, alteplase rounds half-up to 0.01 kg (`weightCents`); push steps up near the ceiling so drip never exceeds 81 / 51 mg, and Push + Drip = Total exactly. Strict parsing (`strictParseNumber`), Zero-PHI HN validation (`isValidHn`, `HN_MAX_LENGTH = 20`), 10–250 kg bounds, `isLowAdultWeight` (< 35 kg), `isHighAdultWeight` (> 150 kg), `isCapped` true once the calculated/band total reaches the regimen max dose (`>= 90 / 60 / 25 mg`, badge reads `⚠ Max dose reached`). `formatOrderDateTime` renders Buddhist Era date / 24 h time in Asia/Bangkok. | None |
| `src/styles/rtpa-order.css` | Live Preview, action row, sticky print bar, print guard warnings, CSS checkboxes and MNRH Pages 2–4 print sizing for rtpa V1/V2. | None |
| `stemi-engine.js` | STEMI TNK weight-bracket dosing engine. Exports `calcTNK`. | None |
| `ob-engine.js` | MgSO4 dosing & pre-eclampsia severity classification engine. `MNRH_SEVERE_PE_SO` holds the hospital standing order (2569) aligned with RTCOG OB 69-046 (loading 4 g in 140 mL over 20 min, maintenance 40 g/1,080 mL at 50 or 25 mL/h, monitoring and BP ladder); `SERUM_MG_LEVELS`, `BP_SECOND_LINE`. Toxicity RR threshold < 14/min; renal impairment keeps the 4 g loading and drops maintenance to 1 g/h. Legacy formulas A/B/C, IM Pritchard and textbook variants remain as reference. | None |
| `burn-engine.js` | Burn assessment & resuscitation engine. | None |
| `abx-engine.js` | Antimicrobial renal dosing engine. Exports `calcIBW`, `calcABW`, `calcBMI`, `calcBSA`, `calcCrCl`, `calcAbsoluteGFR`, `getRenalTier`, `evaluateDiscordance`, `calculateDose`, `calculateDualDose`, `filterByIndication`. Non-finite or negative clearances resolve to the `unknown` tier. | None |
| `electrolyte-engine.js` | Electrolyte and acid-base calculation and diagnostic tree engine. Grounded in 2026 international consensus. Exports `calcTBW`, `calcCorrectedSodium`, `calcAdrogueMadias`, `calcHyponatremiaInfusionRate`, `calcHyponatremiaBolus`, `calcFreeWaterDeficit`, `calcPotassiumDeficit`, `evaluatePotassiumSafety`, `calcBicarbonateDeficit`, `evaluateBicarbonateIndication`, `evaluateCalcium`, `calcHypercalcemiaHydration`, `calcMgRepletion`, `calcPhosphateRepletion`, `calcAnionGap`, `calcDeltaDelta`, `calcOsmolarGap`, `calcUrineGaps`, `calcFractionalExcretions`, `evaluateHyponatremiaWorkup`, `evaluateHypokalemiaWorkup`. | None |
| `drug-data.js` | 17-drug catalog: concentrations, dose limits, safety ceilings, titration instructions, optional `indications` array for per-drug guide rendering, optional `absoluteMaxPerHour` for weight-based drugs with clinical hourly ceilings (e.g. Fentanyl 500 mcg/hr). | None |

### Portal Hub (`src/pages/Portal.jsx`)

Main entry point (route `/`), styled by `src/styles/ui/portal.css` (Hallmark Dose system, see DESIGN.md § 0).
A magnifier in the top bar opens the search field (`#hub-search`; any keystroke on the page opens it, Enter opens the first match), above an unlabelled recent row (`localStorage` `er-hub-recent`) and two always-open groups: Orders and tools (active), then Prototype. Every destination is one click.
Prototypes sit apart in their own always-open section at the foot. Dual-version items (rt-PA, NSTEMI, NIHSS, Antivenom) show V1 and V2 as direct links; the last choice is stored in `localStorage` (`er-hub-ver-<key>`) and becomes the row's target. The register comes from `PORTAL_GROUPS` in `src/route-table.js`.
The old `?order=<slug>` redirect lives in `src/main.jsx` (allow-listed slug, no query forwarded).

### Service Worker and Manifest (generated by `vite-plugin-pwa`)

The build generates `sw.js` (Workbox) and `manifest.webmanifest` from `vite.config.js`. The service worker precaches the app shell, every page chunk (hashed file names, so a page and the engines it imports always come from the same build), the self-hosted fonts and the `docs/` files the pages open or show (`PRECACHE_DOCS`); other committed docs are cached the first time they are opened and refreshed in the background on later opens (stale-while-revalidate), so a re-published PDF reaches the next open. Navigations fall back to `index.html`. A new deploy installs in the background and waits: `UpdateToast` shows **New version available / Update**, and only that click activates it, so an order being written is never reloaded under the user. Registration checks for an update hourly and whenever the app comes back into view. Old caches of the hand-written `service-worker.js` (`er-hub-v*`) are deleted on start.

The version in every top bar is `package.json` `version` with the build date (Buddhist Era, Asia/Bangkok), written at build time (`src/lib/version.js`).

The manifest keeps the app name, theme colour `#0f2154`, background `#f9f6ef`, `display: standalone` with `window-controls-overlay`, and the 512×512 icon (`docs/icon-512x512.png`) at 512 and 192.

## Data Flow

### Standing Order Pages

```text
User Form Inputs (HN, age, weight, creatinine, clinical flags)
  → UI Input Sanitizer
  → Clinical Calculator (calc-engine.js / anticoag-engine.js / clinical-engine.js)
  → Drug data lookup (drug-data.js)
  → Print Renderer (DOM → A4 via print.css → browser print driver)
```

1. **Input:** User enters patient variables and selects drug/indication options in the active worksheet.
2. **Processing:** Inputs processed by `calc-engine.js` or `anticoag-engine.js`, referencing `drug-data.js`. NSTEMI loads `clinical-engine.js` for eGFR/GRACE.
3. **Output:** Values written to print containers in DOM, converted to A4 medical order sheet via browser print driver using `print.css`.

### ER NOTE Templates

```text
User enters history, exam, investigations, scoring variables
  → Template-specific JS computes scores (HEART, Alvarado, NEWS2, GCS, RIG)
  → Results to read-only display fields (data-copy attribute)
  → Plain-text note to clipboard + print via window.print()
  → Draft auto-saves to localStorage (schema v2 registry)
```

1. **Input:** User enters clinical findings per template. Drafts auto-save to `localStorage` under `ernote-draft-{templateId}-{draftId}`, registry index at `ernote-registry` holds `{ id, template, hn, cc, updatedAt }` per draft. URL `?draft={id}` selects active draft.
2. **Processing:** Embedded template-specific JS computes scores and writes to read-only `.score-box.score-line` elements with `data-copy` attributes synced by inline `updateScores()`.
3. **Output:** Plain-text note via `navigator.clipboard` + print-friendly document via `window.print()` with `@media print` hiding navigation, action bars, patient strip, and sidebar.

## Offline Behavior

| Entity | Strategy |
| --- | --- |
| Patient form state | Client-only. Resets on navigation/tab close. No server sync. |
| Calculation engines | Pure functional. Deterministic. Bundled into the page chunks. |
| PWA asset cache | Generated Workbox service worker: precached hashed chunks, fonts and referenced PDFs; new deploys wait for the user's Update. |
| ER NOTE drafts | `localStorage` persistence. Schema v2 registry. v1 keys auto-migrate. Purged by `purgeExpiredDrafts()` on page load and on tab re-focus once `updatedAt` is ≥ 24 h old (or more than 5 min in the future; a few minutes of skew is kept so a draft another tab just saved survives); orphan draft keys absent from the registry are removed too. The registry is re-read before each destructive step so drafts another tab adds mid-purge survive. v1 drafts without a stored edit time are discarded at migration rather than given a fresh window. Never uploaded. |

## Clinical & System Warnings

- **SK Contraindication:** Prior SK within 6 months permanently blocks order generation. Must use TNK.
- **Individualized Dosing Bypass:** Heparin/Antivenom risk factors (active bleeding, platelet <50K) disable auto-calc, force attending consultation.
- **Max Dose Ceilings:** Engine caps at clinical upper limit (Fentanyl 500 mcg/hr, rt-PA 90mg/50mg, TB single drugs: H 300mg, R 600mg, Z 2000mg, E 1200mg, pediatric LFX 1500mg) to prevent overdose.
- **TB Dose Calculator (Thailand CPG 2018/2022):** Implements official Thailand adult 4-FDC weight bands (<35kg per-kg, 35-49kg ≈3 tabs H300/R450/Z1000/E800, 50-69kg ≈4 tabs H300/R600/Z1500/E1000, >70kg per-kg ref H300/R600/Z2000/E1200), pediatric dispersible FDCs, pediatric LFX max 1500mg, and age-branched TPT 3HP (pediatric >30kg H700/Rpt750 vs adult ≥30kg H900/Rpt900).
- **Print Blank Bypass:** Both pathways (PDF open / HTML blank) bypass screen validation for emergency manual-fill.
- **Lab/IV/O2 Hygiene:** Non-drug orders always render ☐ in print. Only drug orders auto-check ☑ based on input data.
- **A4 Print Fit:** `@page { size: A4 portrait; margin: 0 }`. 5-column grid, `page-break-inside: avoid`. Nav hidden in print.
- **Hardcoded Checkbox Reset:** Non-dynamic ☑ items reset to ☐ on blank print (rtpa: 10 items, nstemi: 12 items, antivenom: 3 items).
- **Use-Current-Time Checkbox:** 5 pages (pe, heparin, antivenom, nstemi, rtpa) have it. Default: checked (auto-fill) on pe/heparin/antivenom/rtpa; unchecked (blank) on nstemi.
- **Hard-Stop Pattern:** Pages with contraindication gating (STEMI, PE) never compute or render the order when the stop applies, and retract an order already on screen; tested in `tests/orders-minor.test.jsx`.
- **Non-blocking Validation:** `useFieldErrors().range()` highlights invalid fields but does NOT hard-block calculation/print — preserves clinician override in emergency workflows.

## Test Suite Architecture & Quality Guardrails

Vitest runs **32 files, 634 tests** (`pnpm test`). Engine suites run in Node; page suites start with `// @vitest-environment jsdom` and render the real React page through `tests/helpers/page.jsx` (`load` by route or legacy path, `loadSync` for suites written against synchronous page loads, `set` / `pick` / `click` / `submit` that go through React's event system, `w.prints` and `w.copied` capture print and clipboard). Pages mount their real stylesheets in tests (`css: true`).

### 1. Clinical engines
`anticoag-engine`, `calc-engine`, `clinical-engine`, `drug-data`, `electrolyte-engine`, `ob-engine`, `stemi-engine`, `stroke-engine` (BigInt oracle at every 0.01 kg from 10 to 250 kg), `abx-engine`, `antibiotic-dosing`, `empirical-m1-abx-engine`, `adversarial-abx-fuzz`, `burn-engine` (engine and burn hub page).

### 2. Pages
- `orders-minor.test.jsx`: STEMI repeat-SK hard stop and retraction, TNK at 75, stale-order retraction and print flow on every submit-mode order, anaphylaxis doses and beta-blocker hold, heparin ceilings and concentration, PE absolute contraindication.
- `rtpa.test.jsx`: live Page 1–4 sync, print guards, unusual-weight confirmation and reprint, IME-safe Enter, blank sheet, Clear, V1 radiogroup, V2 TNK HUD and agent wording, packet wording.
- `nstemi.test.jsx`, `nstemi-anticoag.test.jsx`: GRACE strata, eGFR-guarded anticoagulant with confirmed override, enoxaparin frequency band, blank-sheet invariance, V1/V2 parity.
- `antivenom.test.jsx`: indication gate, krait auto-tick, allergy detail as text, blank-sheet invariance, every snake's antivenom in V2.
- `drip-calculator.test.jsx`, `nihss.test.jsx`, `mgso4.test.jsx`, `tb-calculator.test.jsx`, `score-hub.test.jsx`, `resus-timer.test.jsx`, `adversarial-abx-ui.test.jsx`, `home-medication.test.jsx`.
- `er-note.test.jsx`: 24 h draft retention, v1 migration, concurrent purge, draft reload with scores, sepsis band ownership, GCS band saved with the draft, chips and sidebar.
- `active-page-safety.test.jsx`, `prototype-and-minor-safety.test.jsx`: the audit regressions of ADR-48/49 that are not covered above.
- `portal.test.jsx`: register, V1/V2 memory, recent (corrupt and inherited keys ignored), search.

### 3. App-wide guards
- `app-guards.test.jsx`: every route renders without errors or console errors and gives every visible form control an accessible name; the route table and the page loaders agree; no `alert(` in the orders.
- `release.test.js`: newest CHANGELOG entry equals the package version, legacy paths are distinct, portal links resolve, precached docs are committed, the hand-written service worker is gone.

## Standing Constraints

These are invariant rules the codebase follows. They are not decisions with dates — they are the current contract.

- **React single-page app, built with Vite (ADR-50).** Hash routes; every page is a lazy chunk. GitHub Pages serves `dist/` through `.github/workflows/deploy.yml`.
- **Runtime dependencies are `react`, `react-dom` and `react-router` only.** Build and test tooling (`vite`, `@vitejs/plugin-react`, `vite-plugin-pwa`, `workbox-window`, `vitest`, `jsdom`, Testing Library) are dev dependencies, managed with `pnpm`. CI runs `pnpm test`, `pnpm build` and `pnpm audit --audit-level high` on pull requests and pushes to `main`.
- **Patient identifier retention ≤ 24 h.** Any `localStorage` record that can hold an HN must carry a timestamp and be purged after 24 h without edits.
- **ER NOTE stays separate.** ER NOTE pages use `src/styles/er-note.css` and their own registry and parts in `src/pages/er-note/`, not the order components.
- **Page stylesheets are scoped by mounting.** A page passes its sheets to `PageShell` (base first); nothing page-specific goes in `src/styles/app.css`.
- **Existing field `id`s preserved.** DOM IDs are the contract between pages, scripts and tests.
- **Print output is plain text.** Print renders black-on-white A4. No color, no shadows, no screen-only UI. `@media print` hides the top bar, the order action bar, forms, sidebar.
- **One app version.** `package.json` `version` is shown in the top bar; the newest `CHANGELOG.md` entry matches it (`tests/release.test.js`).
- **Offline first.** Every page chunk, the fonts and the referenced PDFs are precached; adding a PDF a page opens means adding it to `PRECACHE_DOCS`.
- **Legacy URLs keep working.** A route that replaces a page keeps its old path in `src/route-table.js`.
- **No `alert()` in the orders.** Use `useFieldErrors` (checked by `tests/app-guards.test.jsx`). ER NOTE and NIHSS keep `confirm()` for destructive clears.
- **No `@media print` or `#print-area` changes** without a specific bug fix requiring it.
- **Tests are dev-only.** `tests/` never ships to the browser.
