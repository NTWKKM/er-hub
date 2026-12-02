# Architecture

ER Standing Order Hub — MNRH Emergency Department clinical standing order system.
100% client-side static site. No backend, no build step, no data sent to any server. The only patient identifier persisted is the HN inside ER NOTE / Home Medication drafts in `localStorage`, purged after 24 h without edits (see Offline Behavior).

## Core Components

### Standing Order Pages (`orders/*.html`)

Eight specialized clinical worksheets, each a self-contained HTML file with inline `<script>` logic:

| File | Clinical role |
| --- | --- |
| `rtpa.html` | rt-PA Stroke FAST TRACK — thrombolytic dosing for acute ischemic stroke |
| `stemi.html` | STEMI Standing Order — TNK/ASA/clopidogrel, age-75 boundary |
| `nstemi.html` | NSTEMI + GRACE Score + anticoagulant dosing (CKD-EPI 2021 eGFR) |
| `pe.html` | Massive PE Fibrinolysis — SK contraindication hard-stop |
| `heparin.html` | Heparin Protocol + aPTT Titration |
| `antivenom.html` | Antivenom Standing Order — hematotoxin/neurotoxin snake categories |
| `sedation.html` | Post-Intubation Sedation |
| `anaphylaxis.html` | Anaphylaxis Standing Order — Epinephrine IM weight-based, WAO/EAACI 2024 |

All 8 use `ED_PRINT_BOOTSTRAP` for page lifecycle and `ED_VALIDATE` for non-blocking validation.
All orders include print-area version/guideline attribution footer (ISMP compliance).
4 pages (stemi, pe, heparin, sedation) open source PDFs from `docs/` for blank printing.
3 pages (rtpa, nstemi, antivenom) render blank HTML templates via `ED_BLANK_PRINT`.
nstemi has no `#print-btn`: a filled order prints only through `#create-order-btn`, and `#print-blank-btn` applies the blank template (`ED_BLANK_PRINT.apply()`) and calls `window.print()` without going through `#create-order-btn`. The shared order action bar proxies both buttons.
rtpa (V1) and rtpa-v2 (V2) run on `ED_RTPA_ORDER` (`shared/rtpa-order-app.js` + `shared/rtpa-order.css`, ADR-41): Page 1 and Pages 2–4 sync on every keystroke (no Generate step), a collapsible Live Preview starts collapsed, and `#form-print-btn` (Print Order, beside Clear Form) plus the sticky `#print-btn` are the only print triggers. Both stay disabled until HN and a 10–250 kg weight are valid; < 35 kg / > 150 kg needs a confirm per HN + weight + regimen. Raw Ctrl+P on an incomplete or unconfirmed order prints only `#print-incomplete-warning` / `#print-unconfirmed-warning` (`.is-order-incomplete`, `.is-print-unauthorized`). Blank Order sets `.is-blank-print` until the next edit or `afterprint`.
rtpa Pages 2–4 follow the MNRH paper form (ported from rTPAMNRH): CSS `.chk-sq` / `.chk-circle` boxes instead of ☐/○ glyphs, the Page 1 logo cloned into each page header, HN and order date synced via `.sync-patient-hn` / `.sync-order-date` / `.sync-order-time`, and a 4-column Timeline table.
rtpa toolbar includes a "Blank NIHSS" button that opens `tools/nihss.html?print-blank-direct=true` in a popup window for instant blank NIHSS printing.

### ER NOTE Tool (`tools/er-note/`)

Seven standalone clinical note worksheets + portal hub, completely decoupled from the standing-order codebase:

| File | Clinical role |
| --- | --- |
| `index.html` | ER NOTE portal hub — lists 7 templates in clinical order |
| `general-er-note.html` | General ER note |
| `sepsis.html` | Sepsis — vital signs + screening scores first, then source infection; vital→score auto-link; float risk box |
| `trauma.html` | Trauma — GCS scoring (Eye/Verbal/Motor radio groups with auto-total) |
| `mammalian-bite.html` | Mammalian bite — button-group selections, endemic rabies PEP logic, SVG wound illustrations, float risk box |
| `chest-pain.html` | Chest pain — HEART score |
| `abdominal-pain.html` | Abdominal pain — Alvarado score |
| `eye-injury.html` | Eye injury |

Each file is self-contained: no dependency on `shared/components.js`, `shared/form-validate.js`, or `shared/base.css`.
Shared style/behavior provided by local `er-note.css` and `er-note.js`.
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
fields are rendered from `NARRATIVE_PRESETS[templateId]` by `ErNote.renderNarrative(container, templateId)`.
CC_FIELDS for sidebar display points to the narrative HPI textarea (`narr-<template>-hpi-free`).
General-er-note is not migrated to renderNarrative (uses the original inline fields as-is).
`NARRATIVE_PRESETS` in `er-note.js` defines per-template: `{ hpi, pmh, allergies, pe }` each with
`{ title, placeholder, checkboxes:[], freeText:bool, autoFocus:bool }`.

### NIHSS Score Tool (`tools/nihss.html`)

Standalone NIHSS (National Institutes of Health Stroke Scale) scoring worksheet.
Cream/paper design system, Thai + English labels, 5-column repeat-assessment table.
Per-item max score validation via `itemMax` lookup table (blur clamps out-of-range values, allows 'X' for untestable items).
Toolbar: "พิมพ์ที่กรอกแล้ว" (print with data), "พิมพ์ NIHSS เปล่า" (clear → recalc → print blank instantly),
"ล้างข้อมูล" (clear with confirm).
`?print-blank-direct=true` auto-triggers `printBlank()` (clear all inputs → recalc() → window.print()) on load.
Accessed from rtpa.html toolbar via "NIHSS เปล่า" popup button, and from the portal hub (T2 Clinical Tools).
Auto-sums totals per assessment column via `recalc()` on every input event.

### Drip Calculator (`tools/drip-calculator.html`)

IV infusion drip rate calculator for 17 high-alert drugs.
Bidirectional weight input (number + slider sync; the number field is the dose input, and outside 30–250 kg there is no result for weight-based drugs, ADR-48),
interactive dose slider and number input coupling, real-time calculation,
safety color categories, generalized dual units display,
dynamic radio button choices for medication formulas (vertical 1-per-line layout),
clinical-indication-based guide rendering with per-drug max dose display,
inline plain text concentration display, sessionStorage weight persistence.
All input fields in English.
ISMP Tall-man lettering displayed for all drug names (e.g. DOBUTamine, NORePINEPHrine).
"Verify Before Print" confirmation card shows drug/weight/dose/rate/concentration/safety status.

### RSI Checklist (`tools/rsi-checklist.html`)

Rapid Sequence Intubation safety checklist and drug dosing calculator.
Features:
- SOAP-ME pre-intubation checklist (Suction, Oxygen, Airway, Pharmacy, Monitors/Equipment).
- Weight-based drug dosing: induction agents (Ketamine 1.5 mg/kg, Etomidate 0.3 mg/kg, Midazolam 0.1-0.3 mg/kg),
  paralytics (Succinylcholine 1.5 mg/kg, Rocuronium 1.2 mg/kg), pre-treatment (Fentanyl, Lidocaine, Atropine).
- Equipment size calculator: ETT size/depth, laryngoscope blade, LMA, suction catheter.
- Post-intubation checklist with ventilator settings and sedation order link.
- Copy-to-clipboard drug dosing summary.
- Real-time auto-calculation on weight/age input change.

### Resuscitation Timer (`tools/resus-timer.html`) [PROTOTYPE]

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

### Urgent Clinic Home Medication (`tools/Urgent-Clinic-Home-Medication.html`)

Standalone Home Medication Checklist (ใบสั่งยาและแผนการรักษากลับบ้าน).
Uses `er-note/er-note.css` for styling, but is completely decoupled from `er-note.js` draft/lifecycle logic.
Features:

- Self-contained local draft auto-saving to `localStorage` key `er-hub-home-med-draft` on change/input events, stored as `{ savedAt, fields }`. Drafts older than 24 h, or in the legacy un-timestamped format, are discarded on load.
- Synchronization of patient weight input with the ERIG dose weight input field.
- Auto-calculation of ERIG dose (40 IU/kg, max 3000 IU) and HRIG dose (20 IU/kg, max 1500 IU) from patient weight input.
- Custom clinical plain-text compiler copying checked prescriptions, patient weight, demographics, and immunizations to the clipboard.
- @media print support that formats inputs as dotted underlines and checks (✓) inside square boxes on A4 paper prints.
- Print blank order support that temporarily clears and restores form inputs to print a blank checklist template without losing current session data.

### Clinical Score & Risk Hub (`tools/score-hub.html`)

Unified emergency medicine scoring and risk stratification tool. Self-contained HTML worksheet with isolated dark / monochrome-safe design system (optimized for JVC greyscale displays), sticky top navigation bar (`ED_COMPONENTS.injectNavBar()`), and tab switching interface.
Modules:
- **AWS Score (CIWA-Ar):** 10 clinical items (0-67 total) with Mild (<10), Moderate (10-19), and Severe (≥20) risk tiers, plus symptom-triggered Benzodiazepine protocol including Lorazepam (2-4 mg PO/IV) & Diazepam dosing regimens.
- **Sepsis Warning Signs & Screening:** NEWS2 (SSC 2026 Primary Screen), MEWS (0-1 Low / 2-4 Med / ≥5 High), and SIRS early warning calculators, Sepsis 1-Hour resuscitation bundle checklist (SSC 2026: cautious 30 mL/kg fluid in elderly/CHF, target MAP 60–65 mmHg in patients ≥ 65y on Norepinephrine, and active fluid de-resuscitation post-shock), and initial empiric antibiotics selection categorized by infection source (Unknown, Pulmonary, Intra-abdominal, UTI, Skin/Soft Tissue, CNS).
- **ABCD2 Score:** TIA 2-day stroke risk calculation (0-7 total, Low/Moderate/High risk).
- **HEART Score:** ER Chest Pain MACE risk evaluation (0-10 total: Low 0-3 / Mod 4-6 / High 7-10).
- **GRACE Score:** Pure standalone interface consuming `CLINICAL_ENGINE.calcGRACE()` for NSTEMI mortality risk stratification.
- **PE Risk & Probability:** Integrated Wells' Criteria (2-tier & 3-tier), Revised Geneva Score, and PERC Rule (8 criteria rule-out for low-risk PE).

### Tuberculosis Weight-Based Dosing Calculator (`tools/tb-calculator.html`)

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

### MgSO4 Dosing & Pre-eclampsia/Eclampsia Calculator (`tools/mgso4-calculator.html`)

Standalone obstetric emergency calculation tool and diagnostic reference for Pre-eclampsia, Severe Pre-eclampsia, and Eclampsia. Built with Braun Analogue precision design system (`theme-neutral`). Dynamically populated via `shared/ob-engine.js`.
Features:
- **Glanceable Primary Cards (Default Expanded):** Prominent MgSO4 4g IV loading dose banner (with 40 mL 10% syringe, 100 mL IV bag, and 10% 4-6g slow IV push options), pump rate table (80-120 mL/hr & 216-324 mL/hr), triple maintenance infusion formula guides (Thai-CMU 10g/1000mL, Concentrated 20g/500mL, and CPG 20g/1000mL) displaying 1 g/hr and 2 g/hr rates, IM Pritchard alternative, toxicity monitoring parameters (DTR, RR, UO + 1st line Calcium Gluconate & 2nd line Calcium Chloride central/IO antidotes), and Myasthenia Gravis absolute contraindication banner with alternative anticonvulsants (Lorazepam, Diazepam, Phenytoin, Levetiracetam).
- **Compact Accordions (Default Collapsed):** Accessible toggling for Diagnostic Criteria, Recurrent Seizures (2g bolus + 2nd-line Benzos & Phenytoin), Severe BP Control (Hydralazine, Labetalol, Nifedipine, Nicardipine IV Push/Drip + contraindications and ACEi/ARB pregnancy warnings), and Labour Room Care & Lab Orders checklist (Admit LR, Foley's, VS/UO q1h, DTR q2h).
- **Dual Concentration Support:** Explicit prep, volume, and pump rate calculations for both 50% MgSO4 (500 mg/mL ampule) and 10% MgSO4 (100 mg/mL diluted form).

### Burn Management & Resuscitation Hub (`tools/burn-manager.html`)

Comprehensive acute burn assessment and resuscitation calculation tool built strictly to **ATLS 11th Edition (2025/2026)**, **ABA 2023 Guidelines**, **Tintinalli 9th/10th Ed**, and **Goldfrank's Toxicologic Emergencies 11th Ed**. Dynamically driven by `shared/burn-engine.js`.
- **Collapsible Module Architecture & High-Contrast Theme Headers:** 5 core clinical sections with theme-colored headers (Amber/Flame for Fluid, Clinical Blue for Airway, Royal Purple for Toxicology, Crimson Red for Escharotomy/ABA, Forest Green for Painter), with Section 1 (Hero Fluid Resuscitation) open by default for rapid emergency charting, plus global "➕ ขยายทั้งหมด" / "➖ ยุบทั้งหมด" controls.
- **Interactive 6-Column Lund & Browder Body Mapper (Bottom Section):** Interactive SVG human body model (Anterior & Posterior) supporting 6 age brackets (`0`: <1y, `1`: 1–4y, `5`: 5–9y, `10`: 10–14y, `15`: 15–17y, `adult`: ≥18y) with dynamic pediatric visual scaling (head enlargement & limb shortening for infant/child models), dynamic region percentage overlays, click & drag-to-paint interaction, and real-time depth color-coding (1st, 2nd, 3rd/4th degree). Quick-link from TBSA banner automatically expands and scrolls to this module.
- **Direct % TBSA Entry & Sticky Summary Banner:** Prominent full-width summary banner with severity color shifts (amber/orange/red), persistent direct numerical % TBSA input & +1% Palm controls, quick-scroll link to the BSA painter, and automated ABA referral syncing.
- **1st Degree Burn Exclusion:** Explicitly tracks superficial burns visually while strictly excluding them from resuscitative fluid %TBSA per ATLS 11th Box 9-1.
- **Fluid Resuscitation Section (24-Hour Schedule):** Full-width, prominent dual calculation of ATLS 11th Consensus / Modified Brooke ($2\text{--}3\text{ mL/kg/\%}$) and Classic Parkland ($4\text{ mL/kg/\%}$), with dynamic post-8h catch-up scheduling, prehospital fluid deduction, and Holliday-Segar (4-2-1) pediatric maintenance ($D_5LR$ or $D_5 0.45\%\text{NaCl}$) strictly indicated for children $\le 30\text{ kg}$ with automated EMR note integration.
- **Urine Output & Shock Titration Assistant:** Real-time feedback for adult ($0.5\text{ mL/kg/hr}$), pediatric ($1.0\text{ mL/kg/hr}$), and electrical/pigmenturia ($100\text{ mL/hr}$ adult, $1.0\text{--}2.0\text{ mL/kg/hr}$ child) targets with $\pm 10\%\text{--}30\%$ auto-adjustment and interactive shock fluid bolus selector ($10\text{, } 15\text{, } 20\text{ mL/kg}$ warmed LR in 15–30 min).
- **Inhalation Injury & Smoke Toxicology:** Clinical risk checklist, immediate intubation triggers, airway safety pearls (large ETT $\ge 7.5\text{--}8.0\text{ mm}$, Succinylcholine $>24\text{h}$ hyperkalemia guard), focused ATLS Fig 9-1 airway compromise photography, Carbon Monoxide ($COHb$, $100\%\text{ O}_2$ half-life, HBO criteria), and Cyanide Hydroxocobalamin ($5\text{ g}$ adult / $70\text{ mg/kg}$ child, capped at $>71.43\text{ kg}$) dosing with Sodium Thiosulfate 25% alternative.
- **Circumferential Burn & ABA Referral Checklist:** Authentic textbook incision diagrams (ATLS 11th Fig 9-4 extremity escharotomy, Tintinalli 9th Ed Fig 217-9 chest/neck escharotomy, Fig 217-8 hand/digits escharotomy) and 10-point ABA 2023 transfer criteria.

### Electrolyte & Acid-Base Hub (`tools/electrolyte-hub.html`)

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

### Antimicrobial Renal Dosing Guide (`tools/abx-renal-dosing.html`) [T12]

Offline antimicrobial dose-adjustment tool powered by `shared/abx-engine.js`. Computes Cockcroft-Gault CrCl (TBW/IBW/AdjBW selection), CKD-EPI eGFR with BSA de-indexing to absolute GFR, flags CrCl–eGFR tier discordance, and renders indication-filtered renal-tier dosing (including HD and CRRT tiers) with sepsis loading-dose guidance.

### Shared Engines (`shared/`)

| File | Role | Dependencies |
| --- | --- | --- |
| `base.css` | Design system, CSS custom properties, responsive layout, top-nav styling | None |
| `print.css` | A4 print constraints (`@page`, grid, font sizes, `@media print`, universal unshaded table headers) | None |
| `components.js` | UI component injection: sticky top bar (`injectNavBar` + `splitTitle`, V1/V2 switch from `buildVersionSwitch`, styled by `shared/ui/top-bar.css`; page name, guideline, version and `Online`/`Offline` as words), print header, sticker box, and the shared order action bar (`injectActionBar`: proxy mode drives the page's own print button, submit mode submits the form and prints when the order renders, holding for a visible warning). `setupCommonActions()` wires `print-btn` to `window.print()`. | None |
| `calc-engine.js` | Generic drip rate calculation engine (mL/hr). Guards against null/undefined/NaN params. | None |
| `clinical-engine.js` | GRACE score + eGFR (CKD-EPI 2021) + NSTE-ACS enoxaparin (`calcEnoxaparinACS`: 1 mg/kg q12h at any age, 1 mg/kg OD at eGFR < 30; `enoxFreqForEgfr`). The 0.75 mg/kg age ≥ 75 regimen is STEMI-only and is not applied. Sole eGFR source of truth. Case-insensitive sex normalization, `Math.round()` return, null-safe. Killip lookup uses direct string key. | None |
| `nstemi-anticoag.js` | `NSTEMI_ANTICOAG`: anticoagulant block, screen label and blank form of the NSTEMI order, shared by V1 and V2. | `clinical-engine.js` |
| `antivenom-data.js` | `ANTIVENOM`: snake, product and tetanus data and the antivenom tick rule, shared by V1 and V2. | None |
| `anticoag-engine.js` | Heparin standalone dosing/titration engine. Exports `calcHeparinInitialDose`, `getHeparinTitration`, `HEPARIN_STANDALONE_PROTOCOLS`. | None |
| `stroke-engine.js` | Stroke thrombolytic dosing engine (ADR-41). `calcRtpaDose` (0.9 / 0.6 mg/kg) and `calcTnkStrokeDose` (AHA/ASA 2026 Table 7 weight bands, 1-kg band below 50 kg, max 25 mg) compute in integers (weight 0.01 kg, total 0.01 mg, push 0.1 mg); TNK cuts finer entries to completed 0.01 kg (`floorCents`) so no weight rounds up into a heavier band, alteplase rounds to the nearest 0.01 kg; push steps up near the ceiling so drip never exceeds 81 / 51 mg, and Push + Drip = Total exactly. Strict parsing (`strictParseNumber`), 10–250 kg bounds, `isLowAdultWeight` (< 35 kg), `isHighAdultWeight` (> 150 kg), `isCapped` only when the ceiling reduced the dose. `formatOrderDateTime` renders Buddhist Era date / 24 h time in Asia/Bangkok. | None |
| `rtpa-order-app.js` | `ED_RTPA_ORDER.init()` live order controller shared by rtpa V1/V2: Page 1–4 sync, inline HN/weight errors with polite announcer, wheel lock, IME-safe Enter, unusual-weight confirmation, Ctrl+P guard classes, `beforeprint` timestamp refresh, Live Preview toggle, Clear Form, Blank Order mode. Pages supply `getRegimenKey`, `compute`, `render`, `resetRegimen`. | `stroke-engine.js` |
| `rtpa-order.css` | Live Preview, action row, sticky print bar, print guard warnings, CSS checkboxes and MNRH Pages 2–4 print sizing for rtpa V1/V2. | None |
| `stemi-engine.js` | STEMI TNK weight-bracket dosing engine. Exports `calcTNK`. | None |
| `ob-engine.js` | MgSO4 dosing & pre-eclampsia severity classification engine. `MNRH_SEVERE_PE_SO` holds the hospital standing order (2569) aligned with RTCOG OB 69-046 (loading 4 g in 140 mL over 20 min, maintenance 40 g/1,080 mL at 50 or 25 mL/h, monitoring and BP ladder); `SERUM_MG_LEVELS`, `BP_SECOND_LINE`. Toxicity RR threshold < 14/min; renal impairment keeps the 4 g loading and drops maintenance to 1 g/h. Legacy formulas A/B/C, IM Pritchard and textbook variants remain as reference. | None |
| `burn-engine.js` | Burn assessment & resuscitation engine. | None |
| `abx-engine.js` | Antimicrobial renal dosing engine. Exports `calcIBW`, `calcABW`, `calcBMI`, `calcBSA`, `calcCrCl`, `calcAbsoluteGFR`, `getRenalTier`, `evaluateDiscordance`, `calculateDose`, `calculateDualDose`, `filterByIndication`. Non-finite or negative clearances resolve to the `unknown` tier. | None |
| `electrolyte-engine.js` | Electrolyte and acid-base calculation and diagnostic tree engine. Grounded in 2026 international consensus. Exports `calcTBW`, `calcCorrectedSodium`, `calcAdrogueMadias`, `calcHyponatremiaInfusionRate`, `calcHyponatremiaBolus`, `calcFreeWaterDeficit`, `calcPotassiumDeficit`, `evaluatePotassiumSafety`, `calcBicarbonateDeficit`, `evaluateBicarbonateIndication`, `evaluateCalcium`, `calcHypercalcemiaHydration`, `calcMgRepletion`, `calcPhosphateRepletion`, `calcAnionGap`, `calcDeltaDelta`, `calcOsmolarGap`, `calcUrineGaps`, `calcFractionalExcretions`, `evaluateHyponatremiaWorkup`, `evaluateHypokalemiaWorkup`. | None |
| `drug-data.js` | 17-drug catalog: concentrations, dose limits, safety ceilings, titration instructions, optional `indications` array for per-drug guide rendering, optional `absoluteMaxPerHour` for weight-based drugs with clinical hourly ceilings (e.g. Fentanyl 500 mcg/hr). | None |
| `print-bootstrap.js` | Print/page lifecycle: `handlePrintBlankDirect()`, `handlePrintBlankDirectPdf()`, `openBlankPdf()`, `showResults()`, `clearResults()`, date/time helpers. | `components.js` |
| `blank-print-engine.js` | Declarative blank-print reset. Each page registers a manifest of reset rules (`{ id, value }` for textContent, `{ id, html }` for innerHTML, etc.). `apply()` executes all rules. Used by rtpa (V1/V2) and nstemi. | None |
| `form-validate.js` | Non-blocking form validation. `fail()`, `warn()`, `range()`, `clearAll()`. Replaces `alert()` across all order pages. | `components.js` |

### Portal Hub (`index.html`)

Main entry point, styled by `shared/ui/portal.css` (Hallmark Dose system, see DESIGN.md § 0).
A magnifier in the top bar opens the search field (`#hub-search`; any keystroke on the page opens it, Enter opens the first match), above an unlabelled recent row (`localStorage` `er-hub-recent`) and two always-open groups: Orders and tools (active), then Prototype. Every destination is one click.
Prototypes sit apart in their own always-open section at the foot. Dual-version items (rt-PA, NSTEMI, NIHSS, Antivenom) show V1 and V2 as direct links; the last choice is stored in `localStorage` (`er-hub-ver-<key>`) and becomes the row's target. A classic inline script owns search, recent and version memory; it degrades to plain V1 links without script.
Registers service worker for offline PWA support with dynamic reload notification.
Redirect script validates `order` slug against allow-list and forwards no query.

### Service Worker (`service-worker.js`)

PWA offline cache. Code is network-first: navigations, HTML, JS, CSS and JSON are fetched with `cache: 'no-cache'` (navigations included; Navigation Preload is off because it reads the HTTP cache), written to the current cache in the background (the 5 s timeout covers only the network request, and a failed or slow cache write never replaces a good response), and fall back to the cache after 5 s or offline (query strings ignored, then the portal shell). This keeps a page and the engines it loads on the same deploy only when `CACHE_VERSION` changes with each deploy and every code fetch completes within 5 s; a request that times out falls back to whatever the cache holds, which may be from an earlier deploy. Cache-first code caused HTML/engine version skew, which is why code is network-first. A failed `cache.put` is logged and the network response is still returned. Fonts, images and PDFs stay cache-first, and only `docs/*` uses a Static Routing cache route. Precache fetches with `cache: 'reload'`.
`CACHE_VERSION` and `CACHE_DATE` are written only in `service-worker.js` — dynamically extracted by `index.html` and `shared/components.js` at runtime via `fetch()` and regex parsing, backed by `localStorage` (`er-hub-cached-version`) for cold-load offline resilience.
Precaches all HTML/CSS/JS + shared engines + ER NOTE templates + drip-calculator + nihss-v2.html + 512×512 app icon + source PDFs + 16 self-hosted WOFF2 font files in `shared/fonts/` (zero external CDN dependencies).
Per-asset retry with exponential backoff via `fetchWithRetry()`. Install is atomic: if any asset still fails, the partial cache is deleted and install aborts so the previous complete cache stays active. Includes Static Routing API progressive enhancement (Chromium 123+); route patterns are resolved against `registration.scope` so they match under a sub-path deployment. A cache miss while offline returns a synthetic `503` response instead of an undefined `respondWith()` value.

### PWA Manifest (`manifest.json`)

App name, theme color and background color `#f9f6ef` (Dose paper),
display `standalone` with `display_override` (`["window-controls-overlay", "standalone"]`),
512×512 and 192×192 icons (`docs/icon-512x512.png`, `purpose: any maskable`).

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
| Calculation engines | Pure functional. Deterministic. Loaded from local disk. |
| PWA asset cache | Service worker registered on `index.html`. Network-first for navigation, cache-first for assets. Cache version bumped on deploy. Per-asset retry on install failure. |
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
- **Hard-Stop Pattern:** Pages with contraindication gating (e.g. pe.html) must `return;` after `ED_VALIDATE.warn()` to halt execution — not just hide the print button. Enforced by `tests/order-safety-guard.test.js`.
- **Non-blocking Validation:** `ED_VALIDATE.range()` highlights invalid fields but does NOT hard-block calculation/print — preserves clinician override in emergency workflows.

## Test Suite Architecture & Quality Guardrails

The ER-Hub test suite is designed with high signal-to-noise ratio and zero clinical false-alarms. It comprises **37 test files** (824 tests total) executing via Node.js native test runner (`node:test`):

```bash
node --test tests/*.test.js
```

### 1. Core Clinical Engines & Order Suites (10 Files)
- [`anticoag-engine.test.js`](tests/anticoag-engine.test.js): Heparin initial dosing, bolus caps (10,000 U), infusion ceilings (1,800 U/hr), and full aPTT titration table logic.
- [`antivenom.test.js`](tests/antivenom.test.js): Snake antivenom selection, horse allergy safety, and print order generation.
- [`calc-engine.test.js`](tests/calc-engine.test.js): Mathematical unit tests for weight-based and non-weight-based drip rates (mL/hr) with strict NaN/0/null/negative guards.
- [`clinical-engine.test.js`](tests/clinical-engine.test.js): CKD-EPI 2021 eGFR equation, GRACE score calculation, Killip points, and ESC risk stratification.
- [`drug-data.test.js`](tests/drug-data.test.js): Schema validation & safety constraints for all 17 High-Alert Drugs (HAD), Tall-man spellings, preparations, and absolute ceilings.
- [`ob-engine.test.js`](tests/ob-engine.test.js): Obstetric emergency engine: MgSO4 4g loading, maintenance infusions, Pritchard IM, toxicity flags (RR, DTR, UO), severe pre-eclampsia criteria, antidotes, and Myasthenia Gravis safety blocks.
- [`score-hub.test.js`](tests/score-hub.test.js): Clinical execution tests for all 10 emergency clinical calculators (AWS, SIRS, NEWS2, MEWS, Sepsis Abx, ABCD2, HEART, Wells PE, Revised Geneva, PERC Rule).
- [`stemi-engine.test.js`](tests/stemi-engine.test.js): TNK (Tenecteplase) weight brackets (<60kg to ≥90kg) and elderly halving boundary (age ≥ 75).
- [`stroke-engine.test.js`](tests/stroke-engine.test.js): rt-PA (Alteplase) 0.9 & 0.6 mg/kg dosing, push vs drip breakdown, 90mg/50mg max caps, remainder rounding, a BigInt oracle at every 0.01 kg from 10 to 250 kg, near-ceiling push step, strict parsing / bounds / unusual-weight flags, and Asia/Bangkok timestamps.
- [`tb-calculator.test.js`](tests/tb-calculator.test.js): Clinical execution tests via JSDOM for Thailand CPG 2018 & 2022 TB regimens: Adult 4-FDC weight bands, Pediatric dispersible FDCs, TPT 3HP, H-monoresistance 6(H)RZELfx, MDR Shorter Bdq Regimen (Table 6.3), and MDR Individualized Longer Regimen validator (Tables 6.4–6.6), and Hepatitis/DILI regimens (WHO 2010 8.3–8.4; NTP 2021 p. 62 thresholds).

### 2. System & Architectural Guards (6 Files)
- [`components.test.js`](tests/components.test.js): Thai Buddhist Era date formatting (`fmtDate`), 24h Thai time (`fmtTime`), standing order title parsing (`parseTitle`), dynamic navbar DOM injection (`injectNavBar`), version badge (`#nav-ver-display`, `#nav-ver-text`), and network status (`#online-status`).
- [`index-portal.test.js`](tests/index-portal.test.js): Portal register: every destination one click with nothing collapsed, active list first in its set order, Prototype section apart at the foot, V1/V2 select-only buttons and remembered version (including corrupt storage), recent list, top-bar search (button, typing anywhere, Enter, Esc), English-only UI, accessible names.
- [`order-action-bar.test.js`](tests/order-action-bar.test.js): `injectActionBar` proxy and submit modes, disabled mirroring with reason, one-click print, no print and no stale order on invalid input, warning hold and re-arm, Clear, hidden-not-removed sources, HN focus, and a per-page check that all 11 orders link the stylesheet and name ids that exist.
- [`rtpa-remediation.test.js`](tests/rtpa-remediation.test.js): rt-PA V1/V2 live order: print guards, unusual-weight reprint, colour token names and values, one BP boundary across the packet, TNK Page 4 exam line, TNK wording on Page 1.
- [`stemi-sk-retract.test.js`](tests/stemi-sk-retract.test.js): The repeat-SK hard stop retracts an earlier SK order.
- [`home-med-print.test.js`](tests/home-med-print.test.js): Home Medication print hides `.no-print` blocks, so the checklist stays on one A4 page.
- [`active-page-safety.test.js`](tests/active-page-safety.test.js): Page-level regressions from the 2026-12-01 audit (ADR-48): blank-sheet invariance, per-patient Clear, TB weight bands, Electrolyte print follows screen, Burn catch-up ceiling, Drip weight gate.
- [`prototype-and-minor-safety.test.js`](tests/prototype-and-minor-safety.test.js): Regressions of the audit follow-up (ADR-49). Both use the page harness in `tests/helpers/page.js`.
- [`id-integrity-guard.test.js`](tests/id-integrity-guard.test.js): AST/Regex scanner validating that every DOM ID referenced in JavaScript across all `orders/*.html` and `tools/*.html` exists in the markup.
- [`pwa-assets.test.js`](tests/pwa-assets.test.js): Validates that every asset in `service-worker.js` `ASSETS` array exists on disk, ensuring offline installation never fails.
- [`order-safety-guard.test.js`](tests/order-safety-guard.test.js): Ensures all hard-stop contraindication lock-out branches are followed by a `return;` statement.
- [`dead-css-guard.test.js`](tests/dead-css-guard.test.js): Static AST/regex scanner that ensures no unused CSS classes are left in stylesheets.
- [`input-read-guard.test.js`](tests/input-read-guard.test.js): Every value-bearing control on `orders/*.html` and NIHSS pages must have its value read by page script (directly or via an alias), so clinician input cannot silently drop from the printed order. Dynamically-addressed controls are listed in an explicit allowlist.
- [`a11y-label-guard.test.js`](tests/a11y-label-guard.test.js): Every visible form control in every tracked page has an accessible name (`<label for>`, wrapping `<label>`, `aria-label`, or `aria-labelledby`).
- [`er-note-retention.test.js`](tests/er-note-retention.test.js): 24 h retention purge for ER NOTE drafts (expired, future-dated, orphaned keys) and the Home Medication draft (expired and legacy formats).

## Standing Constraints

These are invariant rules the codebase follows. They are not decisions with dates — they are the current contract.

- **No build step.** Vanilla HTML/CSS/JS. No Vite, Webpack, bundler, or transpiler. GitHub Pages compatible.
- **No runtime dependencies.** The site ships zero packages. Tests use `node:test`; `jsdom` is the only dev dependency, managed with `pnpm` (`pnpm-lock.yaml`, standalone `pnpm-workspace.yaml`). CI (`.github/workflows/test.yml`) runs `pnpm test` and `pnpm audit --audit-level high` on every push to `main` and every pull request.
- **Patient identifier retention ≤ 24 h.** Any `localStorage` record that can hold an HN must carry a timestamp and be purged after 24 h without edits.
- **No shared component files across er-note/orders.** ER NOTE templates use local `er-note.css`/`er-note.js` only. Standing orders use `shared/` modules. The two families are decoupled.
- **Shared navy system.** `shared/ui/tokens.css` is the single token source; `shared/base.css` imports it and maps the legacy names, and `tools/screen/tokens.css` mirrors it (DESIGN.md, One System Across Every Page). Historical: Portal/order pages used Braun palette: `#f4f2ec` background, `#ebe7df` paper, `#F0EDE5` Braun White nav text, `#1a1a1a` ink. ER NOTE uses dark glassmorphism (`#0f1115` bg, `#5E6AD2` accent).
- **Existing field `id`s preserved.** DOM IDs are the stable contract between HTML and JS. Renaming an ID requires updating all references and running `tests/id-integrity-guard.test.js`.
- **Print output is plain text.** Print renders black-on-white A4. No color, no shadows, no screen-only UI. `@media print` hides nav, the order action bar, forms, sidebar.
- **`CACHE_VERSION` sync.** `service-worker.js` `CACHE_VERSION` is the single source of truth for the app version, auto-synced across portal and worksheets via runtime fetch + regex extraction and local cache storage. `pwa-assets.test.js` checks that the newest `CHANGELOG.md` entry matches `package.json` and names this cache, and that no other copy sits in `index.html` or this file.
- **SW precache must include all pages.** Every HTML page + every shared JS/CSS + ER NOTE templates + drip-calculator + nihss.html must be in the `ASSETS` array. Offline-first is a stated goal.
- **No `alert()` calls in `orders/*.html`.** Use `ED_VALIDATE` non-blocking validation instead. (Out of scope: `tools/er-note/` and `tools/nihss.html` are decoupled from `ED_VALIDATE` per the Asset Isolation Rule and legitimately use native `alert()`/`confirm()` for copy-failure and destructive-clear confirmations.)
- **No `@media print` or `#print-area` changes** without a specific bug fix requiring it.
- **Tests are dev-only.** `tests/` never ship to the browser and don't affect the no-build-step constraint.