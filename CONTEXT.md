# Domain Context & Glossary

Domain model and ubiquitous language for the ER Standing Order Hub — MNRH Emergency Department clinical standing order system.

## Domain Glossary

| Term | Definition |
| --- | --- |
| **Standing Order** | Standardized medical protocol pre-approved by a clinical department to accelerate urgent treatment without waiting for individual physician orders. |
| **rt-PA (Alteplase)** | Recombinant tissue plasminogen activator. High-alert thrombolytic for acute ischemic stroke and pulmonary embolism. |
| **Tenecteplase (TNK)** | Third-generation thrombolytic. Weight-based dosing; 50% dose reduction if age ≥ 75 in STEMI. |
| **Streptokinase (SK)** | Thrombolytic with absolute repeat contraindication within 6 months (neutralizing antibody risk). |
| **GRACE Score** | Global Registry of Acute Coronary Events risk score. Stratifies NSTEMI patients into Very High, High, and lower risk. |
| **CKD-EPI 2021** | Race-free creatinine-based eGFR equation. `eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^-1.200 × 0.9938^Age × (1.012 if female)`. κ = 0.7 (female) / 0.9 (male), α = -0.241 (female) / -0.302 (male). |
| **eGFR** | Estimated Glomerular Filtration Rate. Derived from creatinine + age + sex via CKD-EPI 2021. Drives anticoagulant dosing (Enoxaparin q12h vs q24h, Fondaparinux CI <30). Sole source of truth: `shared/clinical-engine.js`. |
| **aPTT Ratio** | Activated partial thromboplastin time ratio. Used for IV Heparin drip titration. |
| **Killip Class** | Heart failure severity classification (I–IV) used in GRACE score. Direct string-key lookup in `clinical-engine.js`. |
| **Hematotoxin** | Snake venom causing systemic bleeding/coagulopathy (Green Pit Viper, Russell's Viper, Malayan Pit Viper). |
| **Neurotoxin** | Snake venom causing respiratory muscle paralysis (Cobra, King Cobra, Krait). |
| **IV Drip Rate** | Volumetric rate (mL/hr) calculated from patient weight (kg), target dose, and drug preparation concentration. |
| **High-Alert Drug (HAD)** | Medication with elevated risk of patient harm. 17 HAD drugs cataloged in `shared/drug-data.js`. |
| **DAPT** | Dual Antiplatelet Therapy — ASA + P2Y12 inhibitor (Clopidogrel, Ticagrelor, Prasugrel). Used in NSTEMI/STEMI. |
| **ED NOTE** | Narrative emergency department clinical note tool (`tools/er-note/`). Per-template worksheets for structured documentation and plain-text output. |
| **NEWS2** | National Early Warning Score. 7-physiological-parameter bedside score for clinical deterioration. Embedded in sepsis template. |
| **HEART Score** | History, ECG, Age, Risk factors, Troponin. Major Adverse Cardiac Event risk stratification. Embedded in chest-pain template. |
| **Alvarado Score** | Appendicitis scoring system. Embedded in abdominal-pain template. |
| **qSOFA** | Quick Sequential Organ Failure Assessment. Per SSC 2026 guidelines, NOT recommended as a single screening tool due to low sensitivity (NEWS2/SIRS preferred for primary screening). Removed from Score Hub screening tab. |
| **RIG Dose** | ERIG 40 IU/kg (0.2 mL/kg of 200 IU/mL), max 3,000 IU; HRIG 20 IU/kg (0.133 mL/kg of 150 IU/mL), max 1,500 IU — wound infiltration + IM remainder (WHO Thailand rabies guidance). Embedded in mammalian-bite template. |
| **GCS** | Glasgow Coma Scale. Consciousness assessment (Eye 1-4, Verbal 1-5 or T, Motor 1-6; total 3-15). Embedded in trauma template with auto-total and auto-selection of disability range radio. |
| **NIHSS** | National Institutes of Health Stroke Scale. 11-item neurological deficit score (0–42). Standalone scoring worksheet (`tools/nihss.html`), linked from rtpa.html toolbar via "NIHSS เปล่า" popup button. |
| **Blank Print** | Pre-formatted standing order sheet with all calculated fields as dotted lines and all checkboxes as ☐. Four pathways: PDF open (4 pages: stemi, pe, heparin, sedation), HTML blank via `ED_BLANK_PRINT.apply()` (rtpa/nstemi/antivenom), popup print via `tools/nihss.html?print-blank-direct=true` (NIHSS), or non-destructive print blank button (Home Medication). |
| **Urgent Clinic Home Medication** | Standalone home medication and emergency immunization checklist worksheet (`tools/Urgent-Clinic-Home-Medication.html`) for discharge clinical documentation, with auto-save, plain-text clipboard copy, and A4 print blank support. |
| **Active / Prototype Release States** | Classification of portal hub items (`All / Orders / Tools` filters live inside the sticky navy Top Nav; `Recent` section removed). Active releases (01 rt-PA, 02 NSTEMI, T1 Drip Calc [single-column 960px], T2 NIHSS, T3 Electrolyte Hub, T4 Burn Hub, T5 TB Calc, T6 MgSO4, T7 Home Meds, T8 Score Hub [5 clinical-system tabs: `sepsis` default, `cardiac` combining HEART + GRACE, `pe`, `abcd2`, `aws` + Cheat Sheet], 09 Severe Preeclampsia, 10 Preterm Labor / PPROM) are production-ready. Prototypes (03 STEMI, 04 PE, 05 Heparin, 06 Antivenom, 07 Sedation, 08 Anaphylaxis, T9 ER Note, T10 RSI, T11 Resus Timer, T12 ABX Renal Dosing) are under evaluation (in the collapsible Prototype section). |
| **Anaphylaxis** | Life-threatening systemic hypersensitivity reaction. First-line therapy is immediate Epinephrine IM (1:1000) 0.01 mg/kg (adult 0.3–0.5 mg, peds max 0.3 mg) into mid-outer thigh. Antihistamines and steroid are adjuncts, never ticked by default (ADR-49). |
| **RSI (Rapid Sequence Intubation)** | High-risk emergency airway management procedure utilizing simultaneous administration of an induction agent and neuromuscular blocking paralytic to rapidly secure the airway while minimizing aspiration risk. |
| **SOAP-ME** | Standardized pre-intubation safety checklist acronym: Suction, Oxygen, Airway, Pharmacy/Positioning, Monitoring, Equipment. |
| **Resuscitation Timer (Code Timer)** | Real-time clinical timer for cardiac arrest resuscitation adhering to ACLS guidelines (2-minute rhythm/pulse checks, q3-5m Epinephrine reminders, defibrillation log). |
| **Tall-Man Lettering** | Practice of using capitalized letters within drug names (e.g., `DOBUTamine` vs `DOPamine`) to highlight differences in look-alike, sound-alike (LASA) high-alert medications and reduce medication errors (ISMP standard). |
| **Lund & Browder Chart** | Age-adjusted burn surface area mapping with 6 age columns (`0`, `1`, `5`, `10`, `15`, `adult`). Primary standard for pediatric & adult %TBSA calculation. |
| **1st Degree Burn Exclusion** | Superficial burns (epidermal erythema without blisters) are excluded from resuscitative fluid calculations per ATLS 11th Edition Box 9-1. |
| **Modified Brooke / ATLS 11th Consensus** | Standard crystalloid resuscitation formula: $2\text{ mL/kg/\% TBSA}$ for adults & adolescents $\ge 13\text{y}$, $3\text{ mL/kg/\% TBSA}$ for pediatric burns $\le 12\text{y}$, and $4\text{ mL/kg/\% TBSA}$ for electrical burns across all ages. Half given in first 8 hours, half in next 16 hours. |
| **Parkland Formula** | Classic burn resuscitation formula: $4\text{ mL/kg/\% TBSA}$ of Lactated Ringer's over 24 hours. |
| **Pediatric Maintenance (D5LR / D5 0.45% NaCl)** | Mandatory dextrose-containing maintenance fluid for burned children $\le 30\text{ kg}$ calculated via Holliday-Segar (4-2-1 rule) due to limited glycogen stores. |
| **Hydroxocobalamin (Cyanokit)** | First-line cyanide antidote: $5\text{ g}$ IV over 15 min for adults; $70\text{ mg/kg}$ up to $5\text{ g}$ for pediatrics (weight cap boundary $>71.43\text{ kg}$). |
| **Hyperbaric Oxygen (HBO) Criteria** | Indicated for acute CO poisoning with $COHb > 25\%$ (non-pregnant), $COHb > 15\%$ (pregnant), loss of consciousness, severe acidosis ($pH < 7.1$), or cardiac ischemia. |

## Ubiquitous Language

| Term | Code Symbol | Location |
| --- | --- | --- |
| Patient identifier | `hn` | All order pages, ER NOTE patient strip |
| Weight | `weight` | drip-calculator, nstemi, rtpa, burn-manager |
| Age | `age` | nstemi, stemi, burn-manager |
| Sex | `sex` (radio: `male`/`female`) | nstemi |
| Creatinine | `creatinine` / `grace-creatinine` | nstemi (two-way sync) |
| eGFR | `calcEGFR()` | `shared/clinical-engine.js` |
| GRACE Score | `calcGRACE()` | `shared/clinical-engine.js` |
| Killip Class | `KILLIP_PTS` | `shared/clinical-engine.js` |
| Snake type | `snake-type` (radio: `hematotoxin`/`neurotoxin`) | `orders/antivenom.html` |
| Drip rate | `calcDripRate()` | `shared/calc-engine.js` |
| Absolute dose ceiling | `absoluteMaxPerHour` | `shared/drug-data.js` (enforced in `tools/drip-calculator.html`) |
| Heparin initial dose | `calcHeparinInitialDose()` | `shared/anticoag-engine.js` |
| Heparin titration | `getHeparinTitration()` | `shared/anticoag-engine.js` |
| Burn TBSA Calculation | `calculateTBSA()` | `shared/burn-engine.js` |
| Burn Fluid Requirements | `calculateFluidRequirements()` | `shared/burn-engine.js` |
| Pediatric Burn Maintenance | `calculatePediatricMaintenance()` | `shared/burn-engine.js` |
| Urine Output Titration | `getUrineOutputTitration()` | `shared/burn-engine.js` |
| Cyanide Antidote Dosing | `getCyanideAntidoteDosing()` | `shared/burn-engine.js` |
| CO Assessment & HBO | `getCOAssessment()` | `shared/burn-engine.js` |
| Inhalation Risk Triage | `evaluateInhalationRisk()` | `shared/burn-engine.js` |
| Sodium Correction (Hillier/Katz) | `calcCorrectedSodium()` | `shared/electrolyte-engine.js` |
| Hyponatremia Adrogué-Madias | `calcAdrogueMadias()` | `shared/electrolyte-engine.js` |
| Free Water Deficit (FWD) | `calcFreeWaterDeficit()` | `shared/electrolyte-engine.js` |
| Bicarbonate Deficit | `calcBicarbonateDeficit()` | `shared/electrolyte-engine.js` |
| Direct Ionized Calcium Eval | `evaluateCalcium()` | `shared/electrolyte-engine.js` |
| Modern Anion Gap & Delta-Delta | `calcAnionGap()`, `calcDeltaDelta()` | `shared/electrolyte-engine.js` |
| Blank print manifest | `ED_BLANK_PRINT.apply()` | `shared/blank-print-engine.js` |
| Print lifecycle | `ED_PRINT_BOOTSTRAP` | `shared/print-bootstrap.js` |
| Form validation | `ED_VALIDATE` | `shared/form-validate.js` |
| Nav injection | `ED_COMPONENTS.injectNavBar()` | `shared/components.js` |
| ER NOTE registry | `ernote-registry` (localStorage key) | `tools/er-note/er-note.js` |
| ER NOTE draft | `ernote-draft-{templateId}-{draftId}` (localStorage key; 24 h retention) | `tools/er-note/er-note.js` |
| Draft retention purge | `ErNote.registry.purgeExpired()` / `TTL_MS` | `tools/er-note/er-note.js` |
| Investigation module | `ErNote.renderInvestigation()` | `tools/er-note/er-note.js` |
| Treatment module | `ErNote.renderTreatment()` | `tools/er-note/er-note.js` |
| Home medication draft | `er-hub-home-med-draft` (localStorage key; `{ savedAt, fields }`, 24 h retention) | `tools/Urgent-Clinic-Home-Medication.html` |
| Cached SW version & release date | `er-hub-cached-version` (localStorage key) | `shared/components.js`, `index.html`, `tools/electrolyte-hub.html` |

## Clinical Decision Boundaries

| Boundary | Rule | Source |
| --- | --- | --- |
| Fondaparinux CI | eGFR < 30 using unrounded `calcEGFRExact` → contraindicated (override with confirmation; a choice made before eGFR was known is withdrawn, ADR-48); values that would round up onto 30 display with 1 decimal (e.g. `29.8`) | Product label CrCl < 30; ADR-40 amendment |
| Enoxaparin frequency | eGFR ≥ 30 → q12h; eGFR < 30 → q24h; eGFR < 15 (unrounded `calcEGFRExact`) → use Heparin (values rounding up onto 15 display as e.g. `14.9`) | 2025 ACC/AHA NSTE-ACS |
| TNK age cutoff | age ≥ 75 → 50% dose reduction | ASSENT-2 / ESC |
| Clopidogrel age cutoff | age ≤ 75 → full 4 tabs (300/600 mg); age > 75 → 1 tab | PLATO-derived |
| SK repeat CI | within 6 months → absolute contraindication | Neutralizing antibody risk |
| Prasugrel restriction | Cath Lab only (workflow, not contraindication) | Clinical workflow rule |
| RIG dose | ERIG 40 IU/kg (0.2 mL/kg of 200 IU/mL), max 3,000 IU; HRIG 20 IU/kg, max 1,500 IU | WHO Thailand rabies guidance |
| ERIG auto-calc | 40 IU/kg, max 3000 IU | WHO EML + MIMS Thailand |
| HRIG auto-calc | 20 IU/kg, max 1500 IU | WHO EML + MIMS Thailand |
| Fentanyl absolute ceiling | 500 mcg/hr regardless of weight | Drug safety ceiling in `drug-data.js` `absoluteMaxPerHour` |
| Burn Fluid Age Cutoff | Age $< 13\text{y} \to 3\text{ mL/kg/\%}$; Age $\ge 13\text{y} \to 2\text{ mL/kg/\%}$ | ATLS 11th Edition Table 9-1 |
| Burn catch-up ceiling | Late-arrival rate ≤ 2 × (24 h total / 16), rounded down, the shock +25% rate included; formula value shown beside it. Shock titration from an entered current rate obeys the same ceiling: a rate at or above it gets the bolus and no increase. No titration rate is shown above the 5,000 mL/hr input bound; when that bound or the ceiling leaves no room to increase, no increase is advised, and a shock raise is labelled with the % actually added after rounding (+25%, the rounded %, a partial % or none; "ถึงเพดาน" only when the ceiling cut the raise). Rates scaled by a % step are whole mL/hr when that lands within 2 points of the stated %, otherwise 0.1 mL/hr (1.2 → 1.5, not 2; 1 → 1.3, not 1), so rounding neither erases a change nor inflates it, and no recommended rate leaves the 1–5,000 mL/hr range the current-rate field accepts. A cap that cuts a decrease below 10–30% names the capped rate. A blank rate on a 0 mL/hr formula baseline gives no rate advice (shock keeps its bolus) and asks for the rate being given | Local safety rule (ADR-48) |
| TB renal (CrCl < 30 / HD) | Z 20–30 and E 15–20 mg/kg, 3 days/week (shown as 25 and 15 mg/kg, max 2,000 and 1,200 mg); Lfx 3 days/week | NTP 2021 Table 5.9; MSF TB guide App. 12 |
| TB preventive, children | < 10 y: H 10, R 15 mg/kg; ≥ 10 y: H 5, R 10 mg/kg; 1HP ≥ 13 y | NTP 2021 Table 9.2 |
| TB hepatitis / DILI | Stop H, R, Z at AST/ALT > 3× ULN with symptoms or > 5× without; stop R only at total bilirubin > 3 mg/dL with AST/ALT normal or ≤ 3× ULN; interim E + Lfx + S/Am; re-challenge once AST/ALT < 2× ULN, total bilirubin < 1.5 mg/dL and symptoms resolved, H → R → Z at full dose 1 week apart with AST/ALT and bilirubin within 1 week of each (no Z after jaundice, also in 6–9 RZE where 2HRE/7HR is not an option, so refer to a specialist; never in fulminant hepatitis; a drug that re-raises them is not used again), re-introducing only drugs the chosen regimen still uses (none in 18–24 SE + Lfx); by implicated drug 2HRE/7HR (Z), 6–9 RZE (H), 2HES/10HE (R), 18–24 SE + Lfx (H and R) | Thresholds and H → R → Z order: Thailand NTP 2021 p. 62. Regimens and no Z after jaundice: WHO Treatment of TB 4th ed. 2010, 8.3–8.4 |
| TB weight bands | Looked up by completed kg; 3HP has no dose for a child < 10 kg or an adult < 30 kg | ADR-48 |
| Burn Peds Maintenance | Weight $\le 30\text{ kg} \to$ Add $D_5LR$ via 4-2-1 rule | ATLS 11th p. 139 & Table 9-1 |
| Adult Urine Output Target | $0.5\text{ mL/kg/hr}$ ($30\text{--}50\text{ mL/hr}$) | ATLS 11th Table 9-1 |
| Child Urine Output Target | $1.0\text{ mL/kg/hr}$ | ATLS 11th Table 9-1 |
| Electrical Burn Target UO | $100\text{ mL/hr}$ (Adult), $1.0\text{--}2.0\text{ mL/kg/hr}$ (Child) until pigment clears | ATLS 11th Table 9-1 |
| Hydroxocobalamin Dosing | $70\text{ mg/kg}$ up to $5000\text{ mg}$ (Capped when weight $>71.43\text{ kg}$) | Goldfrank's Toxicologic Emergencies |
| Hyponatremia 24h Ceiling | Max $\le 8\text{ mEq/L/24h}$ (Standard) / $4\text{--}6\text{ mEq/L/24h}$ (High ODS risk) | ESE/ERBP & US Hyponatremia Guidelines |
| Hyponatremia Emergency Bolus | $3\%\text{ NaCl } 100\text{--}150\text{ mL IV}$ over 10-20m (target acute $+4\text{--}6\text{ mEq/L}$) | European / US Hyponatremia Guidelines |
| Peripheral Potassium Limit | Max rate $\le 20\text{ mEq/hr}$, Max concentration $\le 40\text{ mEq/L}$ | ISMP & Clinical Practice Guidelines |
| Central Line Potassium Limit | Max rate $\le 40\text{ mEq/hr}$, Max concentration $\le 100\text{ mEq/L}$ (Telemetry) | ISMP High-Alert Drug Standards |
| DKA Bicarbonate Threshold | Bicarbonate CONTRAINDICATED if $pH \ge 6.90$; only given if $pH < 6.90$ | ADA 2024/2025 Standards of Care |
| Lactic Acidosis Bicarbonate | Indicated at $pH \le 7.15$; at $pH$ 7.16–7.20 only with AKI stage 2–3; not above 7.20 (ADR-49) | Physician decision 2026-12-02; BICAR-ICU (Lancet 2018) for the AKI stratum |
| Calcium Measurement Standard | Direct Ionized Calcium ($iCa^{2+}$) is gold standard; Payne formula deprecated | IFCC/IOF/EFLM 2026 & KDIGO 2024 |
| Modern ISE Anion Gap Baseline | Normal reference range is $4\text{--}10\text{ mEq/L}$ ($6 \pm 3\text{ mEq/L}$) | Modern ISE Analyzers (Sadler 2020) |
| Sodium Bicarbonate Formulation | Thailand standard: $7.5\%\text{ NaHCO}_3$ ($44.6\text{ mEq} / 50\text{ mL}$ ampule, $0.893\text{ mEq/mL}$); International: $8.4\%\text{ NaHCO}_3$ ($50\text{ mEq} / 50\text{ mL}$ ampule, $1.0\text{ mEq/mL}$) | Thai GPO Drug Monograph / MIMS Thailand |
| Magnesium Repletion Rate | Max infusion rate $\le 1.0\text{ g/hr}$ (except TdP/Arrest) to prevent renal loss | Clinical Pharmacokinetics & Nephrology |
| Phosphate Precipitation Gate | $[Ca \times PO_4] \text{ product } < 55\text{ mg}^2/\text{dL}^2$ | Critical Care Nephrology Standards |

## Print Conventions

| Convention | Rule |
| --- | --- |
| Drug orders | Auto-check ☑ based on input data |
| Lab/IV/O2/monitoring | Always ☐ — never auto-checked |
| Blank print — 4 pages (stemi, pe, heparin, sedation) | Open PDF from `docs/` |
| Blank print — nstemi/antivenom | `ED_BLANK_PRINT.apply()` → `window.print()`; `afterprint` and Print order re-render the filled order. The blank sheet is identical whatever was entered |
| Blank print — rtpa V1/V2 | `ED_BLANK_PRINT.apply()` → `ED_RTPA_ORDER.enterBlankMode()` → `window.print()`; next edit or `afterprint` re-syncs |
| rtpa print guard | Print Order needs HN + 10–250 kg; < 35 / > 150 kg needs a confirm; raw Ctrl+P on an incomplete or unconfirmed order prints a warning page only |
| Blank print — NIHSS | `tools/nihss.html?print-blank-direct=true` popup → `printBlank()` (clear inputs → `recalc()` → `window.print()`) |
| rtpa "Blank NIHSS" button | `window.open('tools/nihss.html?print-blank-direct=true', '_blank', ...)` popup print |
| NSTEMI use-current-time | Defaults unchecked (blank dotted lines) |
| Other 4 pages use-current-time | Default checked (auto-fill current time) |
| A4 page | `@page { size: A4 portrait; margin: 0 }`, `page-break-inside: avoid` |
| Nav in print | Hidden via `@media print` on orders, worksheets and ER NOTE; Score Hub, ABX, TB and Drip print the bar as their heading |
| Home Medication print | Formats input values as dotted underlines, converting checkbox inputs into custom printed boxes with checks (✓) or blank squares. Features a "Print Blank Order" mode which saves, clears, and restores user inputs dynamically. |

## Asset Isolation Rule

ER NOTE pages must not import `shared/base.css`, `shared/components.js`, or `shared/form-validate.js`.
Shared style and behavior are provided only by `tools/er-note/er-note.css` and `tools/er-note/er-note.js`.
This keeps the narrative-note UX decoupled from the standing-order print/action-bar lifecycle.
Similarly, standalone tools in `tools/` (like `nihss.html` and `Urgent-Clinic-Home-Medication.html`) are isolated from the standing order validation and lifecycle engines, handling their own printing, copy-to-clipboard, and local draft persistence.

## ADR-27: UI/UX Unification & V2 Standalone Worksheets

- **Context**: The clinical team required a unified, simple, and elegant UI/UX across all clinical calculators, scoring tools, and standing order worksheets.
- **Decision**: 
  1. Default all clinical calculators, scoring tools, and standing orders to the Braun Warm Paper palette (`#ebe7df` background, `#ffffff` card containers, `#1a1a1a` typography, `#d8d4c8` borders).
  2. Preserved all classic original files (`rtpa.html`, `nstemi.html`, `antivenom.html`, `nihss.html`) completely untouched.
  3. Created standalone V2 worksheets (`rtpa-v2.html`, `nstemi-v2.html`, `antivenom-v2.html`, `nihss-v2.html`) equipped with responsive demographic strips, live HUDs, tactile selectors, and zero-drift A4 medical print grids.
  4. Updated `service-worker.js` cache manifest to `er-hub-v68` with complete Google Fonts stylesheet and subresource precaching to ensure 100% offline availability across all V2 assets.

## ADR-28: Interactive 3D Flip Cards for Multi-Version Protocols and Tools

- **Context**: The addition of separate V1 and V2 listings on `index.html` introduced visual clutter and duplicate numbers (01/01-O, 02/02-O, T2/T2-O, 06/06-O).
- **Decision**:
  1. Consolidated duplicate items into a single, interactive 3D flippable card component (`.flip-card-container`) for rt-PA (`01`), NSTEMI (`02`), NIHSS (`T2`), and Antivenom (`06`).
  2. Enforced that all flippable cards initialize in **V1 (Classic)** state on page load and refresh by default.
  3. Provided a tactile Braun version switch button (`.version-flip-btn`) on each card face that triggers a 520ms 3D flip animation (`rotateY(180deg)`) while preserving direct navigation on clicking the card body.
  4. Maintained full accessibility via dynamic `tabindex` and `aria-label` updates, with instant non-animated switching under `prefers-reduced-motion: reduce`.
  5. Updated `service-worker.js` offline cache version to `er-hub-v70`.

## ADR-29: Electrolyte & Acid-Base Hub Clinical Safety, Reactive Sync & Indication-Based Orders

- **Context**: Deep audit of [`tools/electrolyte-hub.html`](file:///Users/ntwkkm/er-hub/tools/electrolyte-hub.html) and [`shared/electrolyte-engine.js`](file:///Users/ntwkkm/er-hub/shared/electrolyte-engine.js) identified state desync in hypernatremia, unconditioned IV medication prescribing on print worksheets, incomplete normal lab templates for fractional excretions, and ambiguous potassium deficit displays during hyperkalemia.
- **Decision**:
  1. **Unified Reactive Hypernatremia Sync**: Integrated `hyperna-val` into the universal 2-way sync map (`syncMap`) and auto-calculated Free Water Deficit (FWD) and D5W infusion rates whenever $\text{Na}^+ > 140\text{ mEq/L}$.
  2. **Smart Indication-Based Doctor's Orders**: Replaced hardcoded print orders with dynamic clinical algorithms that only generate IV orders (3% NaCl, D5W, KCl, $\text{NaHCO}_3$, $\text{MgSO}_4$, Calcium Gluconate) when verified clinical indications exist, preventing accidental order errors.
  3. **Complete Normal Labs & Fractional Excretion Auto-Derivation**: Populated `fe-s-urea`, `fe-s-urate`, and `fe-u-ca` in normal template, with automatic fallback $\text{Serum Urea} \approx \text{BUN} \times 2.14$.
  4. **Hyperkalemia Safeguard**: Updated `calcPotassiumDeficit` to explicitly return `Hyperkalemia (>5.0 mEq/L)` with a direct pointer to the emergency protocol instead of returning normal deficit.
  5. **Smooth In-Page Reset**: Replaced `location.reload()` with non-destructive in-memory DOM reset.

## ADR-30: Electrolyte Hub Cross-Condition Contraindication Safety Gates

- **Context**: Entering hypernatremic values (e.g. $\text{Na}^+ = 160\text{ mEq/L}$) still generated active 3% NaCl bolus and Adrogué-Madias infusion rates without warning that sodium replacement is contraindicated in hypernatremia. Similar hazards existed in other tabs (e.g. IV potassium auto-calculating during hyperkalemia, IV bicarbonate calculating during alkalemia).
- **Decision**:
  1. **Sodium Safety Gate**: When $\text{Na}^+ \ge 135\text{ mEq/L}$, Part A (Hyponatremia) blocks 3% NaCl bolus (`CONTRAINDICATED`) and infusion rates (`Blocked`), displaying a prominent alert directing users to Part B for Hypernatremia Free Water Deficit.
  2. **Potassium Safety Gate**: In Part A, if $\text{K}^+ < 3.5\text{ mEq/L}$, displays a strict warning that insulin/salbutamol are contraindicated. In Part B, if $\text{K}^+ \ge 5.0\text{ mEq/L}$, blocks the IV Drip Auto-Generator with a red contraindication alert.
  3. **Acid-Base Safety Gate**: If blood $\text{pH} \ge 7.45$ (or $\text{HCO}_3^- \ge 28\text{ mEq/L}$ with $\text{pH} \ge 7.40$), blocks IV $\text{NaHCO}_3$ dosing with an alkalemia contraindication warning.
  4. **Mineral Safety Gates**: Explicitly mark IV Calcium, Magnesium, and Phosphate as strictly contraindicated when corresponding hyper-states ($\text{Hypercalcemia}$, $\text{Hypermagnesemia}$, $\text{Hyperphosphatemia}$) are present.
  5. Updated `service-worker.js` cache version to `er-hub-v84`.

## ADR-31: Promotion of T7 (MgSO4), T10 (Burn Hub), and T11 (Electrolyte Hub) to Production Active

- **Context**: Deep clinical and software audit was completed for `T7` (Obstetric MgSO4 Calculator), `T10` (Burn Management & Resuscitation Hub), and `T11` (Electrolyte & Acid-Base Hub) to verify mathematical precision, zero dead code, Zero-PHI privacy compliance, and alignment with August 2026 international guidelines (ACOG, ATLS 11th, ABA 2023, KDIGO 2024, IFCC/IOF/EFLM 2026, ADA 2024/2025, BICAR-ICU).
- **Decision**:
  1. Promoted `T7`, `T10`, and `T11` from the collapsible Prototype section to the main Active Tools list in `index.html`.
  2. Set their visual status badges to `ACTIVE`.
  3. Bumped `service-worker.js` cache version to `er-hub-v85` to ensure immediate client cache synchronization.

## ADR-32: Clinical Tools Numbering Reorganization and Priority Realignment

- **Context**: Following production promotion of the Electrolyte & Acid-Base Hub and Burn Hub, tool identifiers were fragmented across discontinuous slots. A clinically prioritized sequential reordering was requested to place high-acuity critical care tools at the forefront.
- **Decision**:
  1. **Active Tools Realigned**:
     - `T1`: IV Infusion Drip Calculator (`tools/drip-calculator.html`)
     - `T2`: NIHSS Score Sheet (`tools/nihss.html` / `tools/nihss-v2.html`)
     - `T3`: Electrolyte & Acid-Base Hub (`tools/electrolyte-hub.html`, previously T11)
     - `T4`: Burn Management & Resuscitation Hub (`tools/burn-manager.html`, previously T10)
     - `T5`: TB Weight-Based Dosing Calculator (`tools/tb-calculator.html`, previously T6)
     - `T6`: MgSO4 Calculator (`tools/mgso4-calculator.html`, previously T7)
     - `T7`: Urgent Clinic Home Medication (`tools/Urgent-Clinic-Home-Medication.html`, previously T3)
     - `T8`: Clinical Score & Risk Hub (`tools/score-hub.html`, previously T5)
  2. **Prototype Tools Realigned**:
     - `T9`: ER NOTE Tool (`tools/er-note/index.html`, previously T4)
     - `T10`: RSI Checklist (`tools/rsi-checklist.html`, previously T8)
     - `T11`: Resuscitation Timer (`tools/resus-timer.html`, previously T9)
  3. Updated `service-worker.js` cache version to `er-hub-v86` (`25/08/2569`).

## ADR-33: Clinical Guidance Refresh (BPaL/BPaLM TB Regimen, Resuscitation Patient Modes, and SSC 2026 Guidelines)

- **Context**: Recent international clinical updates (WHO 2025/2026 TB consolidated guidelines, PALS/AHA 2025/2026 resuscitation standards, and Surviving Sepsis Campaign 2026 recommendations) required integration across emergency tools without disrupting existing workflows.
- **Decision**:
  1. **MDR/RR-TB BPaL / BPaLM 6-Month Regimen**:
     - Integrated the WHO 2025/2026 6-month all-oral BPaL/BPaLM regimen into `tools/tb-calculator.html` with explicit Bedaquiline (400mg OD x2w then 200mg 3x/w), Pretomanid (200mg OD), Linezolid (600mg OD with 300mg reduction guidance), and Moxifloxacin (400mg OD for BPaLM) dosing.
     - Added mandatory ECG monitoring clinical advisory and universal EMR HIS prescription note builder support.
  2. **Resuscitation Assistant Real-time Patient Modes**:
     - Added `#patient-mode` dropdown (`Adult`, `Pediatric`, `Infant`) in `tools/resus-timer.html`.
     - Provided instant, real-time dynamic guidance: 2-thumb-encircling compressions & 1.5-inch (4 cm) depth for infants, 2-inch (5 cm) depth for children, 15:2 ratio for 2-rescuer pediatric/infant CPR, and updated respiratory arrest ventilation intervals.
  3. **Sepsis 1-Hour Bundle SSC 2026 Alignment**:
     - Updated `tools/score-hub.html` Sepsis resuscitation bundle: cautious 30 mL/kg crystalloid administration in elderly/CHF, target MAP 60–65 mmHg in patients $\ge 65$ years on Norepinephrine, and proactive Active Fluid Removal (De-resuscitation) following shock resolution.
  4. Updated `service-worker.js` offline cache version to `er-hub-v87` (`26/08/2569`).

## ADR-34: Universal Clinical Evidence & Reference Drawer Integration across All Standing Orders & Tools

- **Context**: Upgrading clinical evidence across the ER-Hub platform to August 2026 standards required universal guideline attribution, explicit drug monograph citations, Tenecteplase stroke dosing implementation per AHA/ASA 2026, and bedside access to primary literature citations without cluttering printouts.
- **Decision**:
  1. **High-Alert Drug (HAD) Monograph Upgrades (`shared/drug-data.js`)**:
     - Embedded explicit `guidelineSource` and `citation` metadata across all 17 High-Alert Drugs (Epinephrine, Norepinephrine, Dopamine, Dobutamine, Vasopressin, Esmolol, Labetalol, Nicardipine, Nitroglycerin, Nitroprusside, Amiodarone, Lidocaine, Midazolam, Fentanyl, Dexmedetomidine, Heparin).
     - Added extravasation antidote management protocols (Phentolamine 5–10 mg SC / Topical Nitroglycerin 2% paste) for vasopressor extravasation.
     - Updated SSC 2026 septic shock notes: Norepinephrine 1st-line, Vasopressin/Epinephrine 2nd-line, Dopamine avoided due to tachyarrhythmias.
  2. **Stroke Tenecteplase (TNK) Dosing Engine (`shared/stroke-engine.js`)**:
     - Added `calcTnkStrokeDose(weight)` implementing AHA/ASA 2026 Guidelines (Tenecteplase 0.25 mg/kg single IV bolus, max 25 mg / 5 mL); Table 7 weight bands since v3.10.2 (ADR-40 amendment).
  3. **Universal Clinical Evidence Drawers**:
     - Standardized `<details class="reference-card">` with Braun Paper styling (`#f8f7f4` background, `#d8d4c8` border, `#1a1a1a` typography) across all 8 Standing Orders (`orders/rtpa.html`, `rtpa-v2.html`, `nstemi.html`, `nstemi-v2.html`, `stemi.html`, `anaphylaxis.html`, `pe.html`, `heparin.html`, `antivenom.html`, `antivenom-v2.html`, `sedation.html`) and all clinical tools (`tools/drip-calculator.html`, `resus-timer.html`, `rsi-checklist.html`, `electrolyte-hub.html`, `burn-manager.html`, `tb-calculator.html`, `mgso4-calculator.html`, `score-hub.html`, `nihss.html`, `nihss-v2.html`, `Urgent-Clinic-Home-Medication.html`).
  4. Updated `service-worker.js` offline cache version to `er-hub-v88` (`26/08/2569`).

## ADR-35: Accessible Skip-Link Component Hardening and NIHSS V2 Assessment Column Typography Realignment

- **Context**: (1) The accessible `Skip to content` link injected by `ED_COMPONENTS.injectNavBar()` rendered unstyled above the topnav and appeared on printouts on standalone worksheets lacking `shared/base.css` (such as `tools/Urgent-Clinic-Home-Medication.html`). (2) On `tools/nihss-v2.html`, the Post-1h column header "หลังให้ยา 1 ชม." wrapped across 3 lines on standard viewport widths.
- **Decision**:
  1. **Component Skip-Link Self-Containment (`shared/components.js`)**:
     - Dynamically injects `#ed-skip-link-style` into the document to ensure absolute offscreen positioning on screen (`top: -60px; :focus { top: 0; }`) and `@media print { .skip-link { display: none !important; } }`.
     - Explicitly added `.skip-link` display-none print rules in `tools/Urgent-Clinic-Home-Medication.html`, `tools/er-note/er-note.css`, and `shared/print.css`.
     - Added `#main-content` target landmark to `Urgent-Clinic-Home-Medication.html`.
  2. **NIHSS V2 Stroke Scale Header Layout (`tools/nihss-v2.html`)**:
     - Expanded the post-1h column width (`.col-chk-post1h` to 14%) and adjusted table column distribution (26% / 38% / 11% / 14% / 11%).
     - Wrapped header lines in `nowrap` spans to enforce a clean 2-line layout: Line 1: `หลังให้ยา 1 ชม.`, Line 2: `(Post 1h)`.
  3. Updated `service-worker.js` offline cache version to `er-hub-v89` (`27/08/2569`).

### 2026-08-27: UI/UX Modernization 2026 & Clinical Workflow Enhancements
- **Context**: 2026 Clinical UI/UX design standards for Emergency Medicine require smooth zero-flash page transitions, responsive top-layer dialog physics, container-based adaptive layouts, bedside drip rate cadence visualization, and instant search accessibility for clinical risk scores.
- **Decision**:
  1. **Cross-Document View Transitions & Top-Layer Physics (`shared/base.css`, `tools/er-note/er-note.css`)**:
     - Added `@view-transition { navigation: auto; }` with subtle fade animations and `@media (prefers-reduced-motion: reduce)` overrides.
     - Modernized `<dialog>` and `[popover]` modals using `@starting-style`, `transition-behavior: allow-discrete`, and `overlay`.
  2. **Dynamic Container Queries & Subgrid (`shared/base.css`)**:
     - Applied `container-type: inline-size` across core UI card containers with `@container (max-width: 540px)` adaptive rules and CSS Subgrid support.
  3. **Drip Calculator Dual-Rate Visualizer (`tools/drip-calculator.html`, `shared/calc-engine.js`)**:
     - Implemented `calcDropRate` and `calcDropIntervalSeconds` supporting 60, 20, and 15 gtt/mL IV sets with live drop cadence pulsing dot indicator.
  4. **Clinical Score Hub Instant Search & Mobile Tab Bar (`tools/score-hub.html`)**:
     - Added `#score-search` instant search engine matching English and Thai clinical keywords with auto-tab switching and smooth scroll navigation.
     - Enhanced `.tab-bar` with mobile touch horizontal scrolling.
  5. Updated `service-worker.js` offline cache version to `er-hub-v90` (`27/08/2569`).

## ADR-36: Self-Hosted WOFF2 Fonts, PWA Navigation Preload, Universal CSP & AHA/ASA 2026 Stroke Tenecteplase Option

- **Context**: (1) The application previously depended on 71 external Google Fonts CDN URLs, which caused potential offline font rendering delays or failures during hospital intranet WiFi blackouts. (2) AHA/ASA 2026 Acute Ischemic Stroke guidelines recommend Tenecteplase (TNK) 0.25 mg/kg single IV bolus as a rapid alternative to Alteplase 0.9 mg/kg. (3) Service worker wake-up latency on low-spec hospital tablets introduced up to 300ms navigation delays. (4) Modern clinical web standards require strict Content Security Policy (CSP) and Referrer Policy across all standalone pages.
- **Decision**:
  1. **Self-Hosted Variable WOFF2 Fonts (`shared/fonts/`, `shared/base.css`, `service-worker.js`)**:
     - Self-hosted 16 WOFF2 subset font files (Sarabun Thai/Latin, Inter Tight Latin/Ext, JetBrains Mono Latin/Ext) totaling 328 KB.
     - Replaced external `@import` in `shared/base.css` with local `@font-face` declarations.
     - Cleaned external Google Fonts `<link>` and preconnect tags from all 27 HTML pages.
     - Replaced 71 external Google Fonts CDN URLs in `service-worker.js` with 16 local font paths.
  2. **Service Worker Navigation Preload & Static Routing (`service-worker.js`, `shared/components.js`)**:
     - Enabled `navigationPreload` in SW `activate` event for parallel network+SW processing during navigations. (Off since ADR-49.)
     - Added Static Routing API progressive enhancement (Chromium 123+) for declarative cache matching of static assets.
     - Added `ensurePersistentStorage()` helper to request durable storage to reduce eviction risk of cached data. (Never called; removed in ADR-49.)
  3. **Content Security Policy (CSP) Hardening & Referrer Policy (All 31 HTML files)**:
     - Injected strict CSP meta tag (`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';`) and `<meta name="referrer" content="no-referrer">` across all 31 HTML pages.
  4. **AHA/ASA 2026 Stroke Tenecteplase Option (`orders/rtpa-v2.html`, `tests/v2-worksheets.test.js`)**:
     - Added Tenecteplase / TNK 0.25 mg/kg (max 25 mg / 5 mL single IV bolus in 5-10s, no drip) as a selectable option in `orders/rtpa-v2.html` while keeping Alteplase 0.9 mg/kg as primary default.
     - Live HUD and printout dynamically adapt between Alteplase (push + drip) and Tenecteplase (single bolus).
     - Added comprehensive DOM tests in `tests/v2-worksheets.test.js`.
  5. **Modern CSS & PWA Enhancements (`shared/base.css`, `tools/er-note/er-note.css`, `index.html`, `manifest.json`)**:
     - Added Speculation Rules API to `index.html` for instant page prerendering.
     - Added `field-sizing: content` to ER Note textareas for organic height expansion.
     - Standardized `.btn` minimum height to 48px for WCAG 2.2 touch target compliance.
     - Added `scroll-padding-top: 72px` and `scroll-padding-bottom: 80px` to `shared/base.css`.
     - Added `display_override: ["window-controls-overlay", "standalone"]` to `manifest.json`.
  6. Updated `service-worker.js` offline cache version to `er-hub-v91` (`28/08/2569`).

## ADR-37: Universal Unshaded Grid Header Print Standards Across All Clinical Standing Orders

- **Context**: Across all standing order worksheets (STEMI, NSTEMI, Heparin, PE, Antivenom, Sedation, Anaphylaxis, and rt-PA v1/v2), the 5-column order table headers (`.grid-header`: Progress Note, Date/Time, Orders for one day, Date/Time, Order for Continuation) previously rendered with `#e9ecef` gray background shading in `@media print`. When printed to physical hospital medical records or exported to PDF, this background fill consumed unnecessary printer toner/ink, caused smudging on low-grade hospital copy paper, and departed from standard unshaded physical clinical chart formatting.
- **Decision**:
  1. **Universal Unshaded Print Headers (`shared/print.css`)**:
     - Enforced `background: transparent !important; background-color: transparent !important;` on `.grid-header` globally in `@media print`.
     - Purged all `#e9ecef` background fills in `@media print` across `shared/print.css` while preserving clean 1px solid black grid borders (`border-right: 1px solid #000; border-bottom: 1px solid #000;`) and bold typography (`font-weight: bold; color: #000;`).
  2. **Worksheet Reinforcement (`orders/rtpa.html`, `orders/rtpa-v2.html`)**:
     - Added matching `.grid-header { background: transparent !important; background-color: transparent !important; }` in their internal `@media print` stylesheets to guarantee zero-fill rendering regardless of cascade order.
  3. **Core Documentation Alignment (`DESIGN.md`, `ARCHITECTURE.md`)**:
     - Updated `DESIGN.md` Section 3 ("Printing Constraints (A4 Layout)") to codify the zero-fill header rule as the universal design token policy for print sheets.
  4. **Regression Test Verification (`tests/rtpa-remediation.test.js`)**:
     - Added automated regression assertions verifying that both local page print rules and `shared/print.css` prohibit `#e9ecef` on `.grid-header` and mandate `transparent` backgrounds.
  5. Updated `service-worker.js` offline cache version to `er-hub-v113` (`09/09/2569`).
  6. **Service Worker Precache Failure Protection (`service-worker.js`)**:
     - Upgraded the install handler to prevent partial cache activation: replaced `Promise.allSettled` with atomic installation failure propagation. If any asset fails to fetch after retries, the partial cache is purged (`caches.delete(CACHE_VERSION)`) and an error is thrown, aborting installation so the existing complete offline cache is preserved and never prematurely deleted during activation.

## ADR-38: Audit Remediation — Draft Retention, Input/Label Guards, pnpm & CI

- **Context**: A repository audit (2026-11-22) found that (1) ER NOTE and Home Medication drafts kept the HN in `localStorage` indefinitely, contradicting the "no PHI stored" claim; (2) `orders/antivenom-v2.html` rendered the horse-serum allergy detail field but never printed it — V1/V2 drift; (3) 205 form controls had no accessible name; (4) there was no CI, the lockfile was npm while the toolchain standard is pnpm, and `jsdom` pulled vulnerable `undici`/`source-map-js`; (5) the service worker returned `undefined` to `respondWith()` on an offline cache miss and its static routes assumed root hosting.
- **Decision**:
  1. **24 h draft retention** for every `localStorage` record that can hold an HN. ER NOTE purges expired, future-dated and orphaned drafts on load and on tab re-focus; Home Medication stores `{ savedAt, fields }` and discards expired or legacy drafts.
  2. **Keep V1 and V2 pages**, guarded by `tests/input-read-guard.test.js`, which fails when any order-page control is never read by script.
  3. **Accessible names** for all controls (`<label for>` where a sibling label existed, otherwise a descriptive `aria-label`), enforced by `tests/a11y-label-guard.test.js`.
  4. **pnpm + CI**: `pnpm-lock.yaml` with a standalone `pnpm-workspace.yaml`; GitHub Actions runs tests and `pnpm audit --audit-level high`; `jsdom` updated to 30.1.3 (resolves `undici` 8.13.1, `source-map-js` 1.2.4).
  5. **Single version line**: `package.json` version now tracks `CHANGELOG.md` (3.2.0); `CACHE_VERSION` remains the deploy/cache counter (`er-hub-v119`). Amended 2026-11-30 (v3.10.5, by request): `service-worker.js` holds the only live copy of the cache number; `pwa-assets.test.js` checks that `package.json`, the newest `CHANGELOG.md` entry and `CACHE_VERSION` agree. Numbers in ADRs are history and are not updated.
- **Consequences**: Clinicians lose drafts idle for over a day; a new order-page control must be wired to the print path (or allowlisted with a reason) and labelled before tests pass.

## ADR-39: Hallmark Redesign of MgSO4 and Burn Screens, MNRH 2569 Severe Preeclampsia Order

- **Context**: Both screens read as generated (gradient banners, emoji icons, tracked-capital labels, five-colour accordions, 3:1 contrast, overflow at 320px) and were long and flat. RTCOG OB 69-046 (Update 2569) and a new MNRH standing order superseded the MgSO4 content.
- **Decision**:
  1. Full Hallmark redesign inside DESIGN.md's Braun palette, scoped to the two screens through `tools/screen/` (tokens, base, tool-screen.css); `shared/base.css` is untouched.
  2. The MgSO4 screen leads with the hospital standing order; legacy regimens move to closed reference disclosures. Clinically confirmed by the requesting physician: loading = 10% MgSO4 40 mL + D5W 100 mL (140 mL, 420 mL/h); maintenance labelled 50/25 mL/h with the true 1.85/0.93 g/h noted; renal impairment no longer reduces loading to 2 g.
  3. MgSO4 toxicity RR threshold moves from < 12 to < 14/min (RTCOG and standing order).
  4. The burn screen keeps every id, handler and calculation; colours move to tokens, the summary becomes a sticky aside, accordions become keyboard-operable.
- **Consequences**: `shared/base.css` still carries Floor findings for these pages (literal colours, `transition: all` on unused rules) until a hub-wide restyle; the burn CO badge keeps an en dash in "Mod-Severe (30–40%)" because a test pins that string.

## ADR-40: rt-PA and NSTEMI Re-audit (2026-11-22)

- **Context**: A re-audit found enoxaparin was 1 mg/kg regardless of age despite the page's own reference text, the enoxaparin frequency could not be overridden (V1) or was never auto-set (V2), the V2 high-risk hint offered ticagrelor pretreatment, fondaparinux used eGFR < 30, and stroke pages carried stale guideline labels. AHA/ASA 2026 recommends alteplase 0.9 mg/kg or tenecteplase 0.25 mg/kg and does not recommend 0.6 mg/kg.
- **Decision** (confirmed by the requesting physician): age ≥ 75 → 0.75 mg/kg q12h; eGFR < 30 → auto once daily with manual override; fondaparinux CI below eGFR 20; keep Thai 0.4/0.6 mL syringe selection; keep 0.6 mg/kg alteplase as an institutional option with accurate wording; add screen-only rescue tips for sICH and angioedema without changing the printed order; V1 rt-PA stays alteplase-only.
- **Amendment (2026-11-22, PR 21 review, confirmed by the requesting physician)**: NSTE-ACS enoxaparin is 1 mg/kg q12h at every age; the 0.75 mg/kg age ≥ 75 regimen belongs to STEMI (ExTRACT-TIMI 25) and the UA/NSTEMI label has no age adjustment. Fondaparinux is gated on CKD-EPI eGFR < 30, reverting the < 20 decision above: ESC 2023 states CrCl < 20 mL/min (not eGFR), so the < 20 cutoff had no eGFR source, and < 30 matches the product label (CrCl < 30) and the glossary. eGFR is used as the CrCl surrogate, accepting that the two can differ.
- **Consequences**: Enoxaparin rules live in `CLINICAL_ENGINE`. The service worker now serves all code network-first, so HTML and engines come from one deploy; the NSTEMI pages keep an inline fallback for the single transition in which the previous service worker still controls the page. Strings pinned by tests (`🖨️ Blank Order`, `🖨️ Blank NIHSS`, `⚠ Max dose capped`) keep their symbols.
- **Amendment (2026-11-30, v3.10.1 and v3.10.2)**: the rt-PA Page 2 exclusion reads `SBP ≥ 185 or DBP ≥ 110 mmHg despite adequate treatment` (was `>`), one boundary with Page 1 and Page 4 (AHA/ASA 2026 goal `< 185/110`) (protocol owner sign-off 2026-11-30). After lysis, the notify and Nicardipine triggers both read `SBP ≥ 180 or DBP ≥ 105` (were `> 180` / `>= 180` and `> 105`), by request, to match the target `< 180/105` (section 4.3, recommendation 7; Table 7 of the same guideline words it as `> 180` / `> 105`, kept at or below). V2 Page 4 reads "before TNK bolus" when TNK is selected, and its abnormal-lab line reads "notify แพทย์ทันที" instead of stopping an infusion (wording approved by the protocol owner). Stroke TNK follows Table 7 weight bands (was 0.25 mg/kg to 0.1 mg), by request; below 50 kg the 1-kg band footnote applies as completed kg x 0.25 mg, because 15 mg for every patient < 60 kg exceeds 0.4 mg/kg below 37.5 kg. Rounding down to completed kg and volume to 0.05 mL (e.g. 45.9 kg: 11.25 mg = 2.25 mL) confirmed by the protocol owner 2026-11-30. The dose steps from 12.25 mg to 15 mg at 50 kg. A TNK entry finer than 0.01 kg is cut to completed 0.01 kg for band, dose and printed weight (49.999 kg is 49.99 kg, 12.25 mg), so it never rounds up into a heavier band; alteplase keeps nearest 0.01 kg. The Table 7 footnote limits 1-kg bands to accurate weights; using them for estimated weights below 50 kg too, instead of the 15 mg band, is a local safety rule by owner request (2026-11-30), so the form does not ask which it is. Checked against the first-proof PDF; the correction of 2026-07-27 (doi:10.1161/STR.0000000000000530) was not compared; the protocol owner confirmed following Table 7 as checked (2026-11-30). Page 2 was then rewritten by protocol owner request to AHA/ASA 2026 Table 8 and section 4.6.1 (V1 and V2): the `≥ 185 / ≥ 110` exclusion above became the inclusion target `SBP < 185 and DBP < 110 before IVT`; the 3 to 4.5 h extra list, age, NIHSS and diabetes items are gone; three items absent from Table 8 (active internal bleeding, LMWH within 24 h, suspected subarachnoid hemorrhage) were removed by protocol owner request, after being flagged. `Blank Order` and `Blank NIHSS` no longer carry the printer symbol; `⚠ Max dose capped` keeps its own. v3.10.3: V2 Page 1 names TNK when TNK is selected (post-admission heading, 24 h CT, NIHSS, antithrombotic hold, pharmacist monitoring), reads "Record BP หลังให้ TNK", and drops "เพื่อพิจารณา stop rt-PA" from the allergy line because a bolus has no infusion to stop (wording approved by the protocol owner); thresholds and doses are unchanged. v3.10.7, by request: NSTEMI V1 and V2 print no order ticked unless the physician chose it; V2 had pre-ticked diet, V/S, omeprazole, atorvastatin, Senokot, Ativan and ISDN on live and blank sheets.

## ADR-41: rt-PA Live Order Ported from rTPAMNRH (2026-11-29)

- **Context**: The standalone rTPAMNRH order (rtpamnrh.vercel.app) moved ahead of the er-hub rt-PA pages: integer-exact dosing (the float engine gave drip 81.06 mg at 99.95 kg, above the 81 mg cap), live Page 1 preview with 1-click printing, unusual-weight and Ctrl+P print guards, and Pages 2–4 re-checked against the MNRH paper form. er-hub's clinical wording (ADR-40 audit: DTX 140–180 mg/dL, nicardipine max 75 mL/h with SBP and DBP targets, rescue tips) was newer than rTPAMNRH's.
- **Amendment (2026-12-26, synced from rTPAMNRH PR #14)**: `stroke-engine.js` parses weight directly from decimal digits (`parseWeight`: `35.855` rounds half-up to `35.86 kg` for Alteplase and truncates to `35.85 kg` for TNK) and adds Zero-PHI `isValidHn` (`HN_MAX_LENGTH = 20`, ASCII `^[A-Za-z0-9][A-Za-z0-9/_-]{0,19}$`, invalid strings quarantined from preview/print). Unusual-weight confirmation moved from `window.confirm()` to an accessible native `<dialog id="weight-confirm-dialog">` (`WeightConfirmDialog.jsx`) with safe default focus on Cancel. `isCapped` now triggers at `>=` the regimen max dose across Alteplase (`90 / 60 mg`) and TNK (`25 mg`, ≥90 kg band) with the badge renamed to `⚠ Max dose reached`. Printed rt-PA markup replaced inline styles and `&nbsp;` spacers with semantic CSS classes (including Page 4 `.p3-col-sub` / `.p3-col-time` / `.p3-col-sig` / `.p3-dtn-cell`) while preserving AHA/ASA 2026 Table 8 and V2 TNK wording.
- **Decision** (requested by the physician, 2026-11-29): port the engineering, safety guards, live preview and print fidelity into both V1 and V2; keep er-hub's clinical text and Page 4 title. Dose math moves into `STROKE_ENGINE` (shared by V1 and V2, including TNK); page behaviour common to both moves into `ED_RTPA_ORDER` (`shared/rtpa-order-app.js`, `shared/rtpa-order.css`). Weight bounds become 10–250 kg with confirmation below 35 kg and above 150 kg. The max-dose badge keeps er-hub's meaning (shown only when the ceiling reduced the dose), computed on integers.
- **Consequences**: There is no Calculate & Generate step; `#results-container` is always mounted, starts collapsed on screen, and Pages 2–4 sit inside it so the print guards cover all four pages. `ED_COMPONENTS.setupCommonActions()` is no longer called on rtpa pages because it bound `#print-btn` straight to `window.print()`. The shared float bar is not used on rtpa pages. Service worker `er-hub-v125` precaches the two new shared files.

## ADR-42: Portal Redesigned for Fewer Clicks, Dose System (2026-11-29)

- **Context**: Reaching STEMI or Massive PE took a click on the collapsed Prototype section plus a scroll; reaching any V2 took a flip click then a row click, and the choice was forgotten on reload. 21 rows had no search. The 3D tilt and flip were decoration on a screen used under time pressure.
- **Decision**:
  1. Full Hallmark redesign of `index.html` on the Dose theme (deal 3/3) through a new `shared/ui/` system; Braun stays for order pages and tools until they are redesigned. Fonts stay self-hosted (Inter Tight, Sarabun, JetBrains Mono).
  2. Every row visible at rest, grouped by urgency (Time-critical first). Prototype becomes a tag on the row. Supersedes the collapsible Prototype section.
  3. V1 and V2 are two direct links; the last choice per item is remembered and becomes the row link. Supersedes ADR-28 (3D flip cards). Tilt removed. Amended 2026-11-30 (v3.10.3, by request): V1 and V2 are toggle buttons that only select; the row opens the selected version. v3.10.4, by request: the row takes the selected version's colour (V1 blue, V2 orchid). Row colour dropped in v3.11.0 (ADR-45).
  4. Type-to-filter search behind a top-bar magnifier, opened by the button or any keystroke, matching English names and Thai and English keywords; Enter opens the first match. An unlabelled recent row of up to four items.
  6. Follow-up the same day, by request: navy replaces the theme's green accent, the page heading and search hints are removed, and all UI text is English (`lang="en"`).
  7. Prototype work is set apart again, by request: an always-open Prototype section at the foot of the portal, below the active groups (not collapsed, so it stays one click away).
  5. All 24 destinations, the legacy `?order=` redirect, the SW registration block and the update toast IDs are unchanged. `tests/index-flip-cards.test.js` replaced by `tests/index-portal.test.js`. SW cache `er-hub-v126`.

## ADR-43: Shared Order Action Bar (2026-11-29)

- **Context**: The 11 standing orders reached print in three different ways: STEMI, PE, Heparin, Sedation and Anaphylaxis needed a Calculate click, a scroll and a Print click; rt-PA needed its form button or a sticky strip behind Live Preview; NSTEMI and Antivenom used a create button plus a green float bar. Blank and Clear buttons sat at full primary size beside them.
- **Decision**:
  1. One sticky bar on every order (`ED_COMPONENTS.injectActionBar`, `shared/ui/action-bar.css`): Clear, the page's blank-form buttons, and `Print order`, in the same place on every page, in English, with the portal's navy accent.
  2. The bar drives the page's existing buttons instead of reimplementing them, so no clinical validation, dose logic or print guard moves. Original buttons are hidden on screen only.
  3. Calculate-then-print pages print in one click once the order renders; a visible clinical warning holds the print for a deliberate second click, and editing the form re-arms the one-click path. A failed validation retracts any earlier order so a stale one cannot print.
  4. The mount call is guarded so HTML served with an older cached `components.js` falls back to the page's own buttons (the SW version-skew case seen while building this).
  5. On a fine pointer an empty HN field takes focus on load. SW cache `er-hub-v127`.
- **Not changed**: the forms themselves, Thai clinical labels inside the order forms, printed A4 output, and the `Use Current Time` defaults.

## ADR-44: One Navy System for Orders and Tools (2026-11-29)

- **Context**: After ADR-42 and ADR-43 the portal and the action bar used the navy Dose system while order pages and tools still showed the Braun paper, a blue gradient nav, and blue, red and green per-module themes.
- **Decision**:
  1. `shared/ui/tokens.css` is the one token source. `shared/base.css` imports it and maps every legacy variable onto it, a restyle that keeps each page's layout and markup.
  2. The order and tool nav is solid navy with warm-white text; version and connection read as words, as on the portal.
  3. Module themes (stroke blue, cardiac red, print green) collapse into the navy accent. Colour that carries clinical meaning is kept.
  4. Known blue and nav literals in pages are replaced with tokens; local overrides of legacy names are removed so pages inherit the shared values. `tools/screen/tokens.css` mirrors the shared values.
  5. Tests that pinned old literals (`#007BFF`, `#24963e`, `--paper: #f8fafc`, nav `rgb(240, 237, 229)`, green status dot) now assert the tokens. SW cache `er-hub-v128`.
- **Not changed**: ER NOTE's dark system, printed output, page layouts, clinical colour semantics.

## ADR-45: The Portal's Top Bar on Every Page (2026-12-01)

- **Context**: Orders and tools carried a navy bar unlike the portal's, five pages had their own variants, and ten repeated the bar's name in a heading below it.
- **Decision**:
  1. One bar, the portal's look, in `shared/ui/top-bar.css`, built by `injectNavBar`. Supersedes item 2 of ADR-44.
  2. The bar holds the page's only on-screen heading (`h1`) and its guideline source. In-page titles are removed, or kept for print where the bar does not print.
  3. Items with V1 and V2 carry the switch in the bar (`pageVersions`, `buildVersionSwitch`). Entered data is not carried over (no PHI between pages), so switching a filled form asks first. The portal row is no longer coloured, only its switch.
  4. NIHSS V1/V2 load `shared/components.js` for the bar only. ER NOTE repeats the rules in `er-note.css` (Asset Isolation Rule).
- **Not changed**: clinical content, doses, order and worksheet printouts.

## ADR-46: Navy Top Bar and Stronger Screen Contrast (2026-12-01)

- **Context**: The paper bar, paper page and white cards were nearly one colour, hairlines were faint, and text scrolled visibly through the 94% bar. Text mostly passed 4.5:1; the surfaces did not separate.
- **Decision**:
  1. The one bar of ADR-45 is solid navy (`--bar-*`). Supersedes its colour only; structure and the version switch stay.
  2. Contrast is raised in the shared tokens, not page by page. Values in DESIGN.md, Contrast Steps.
  3. Print media restores the former token values, so A4 output does not follow screen contrast changes.
- **Not changed**: clinical content, doses, clinical colour meaning, ER NOTE's indigo accent, rt-PA canvas `#ECECEE`.

## ADR-47: One Active List on the Portal (2026-12-01)

- **Context**: Active items were split into Time-critical and Orders and tools, so the codes ran out of sequence.
- **Decision**: One list, Orders and tools: 01, 02, T1, T2, T5, T3, T4, T6, T7, T8, by request. Supersedes the urgency grouping in item 2 of ADR-42. Prototype stays at the foot.

## ADR-48: Screen and Paper Say the Same Thing (2026-12-01)

- **Context**: An audit of the active pages found printed orders that disagreed with the screen (Electrolyte), values nobody entered (pH 7.40, a mock HN, 70 kg, adult age for age 0), weights that fell between dose bands (TB), and state that survived Clear or a blank print (NSTEMI, Antivenom).
- **Decision**:
  1. A print sheet or note reads the decision the screen made; it does not decide again.
  2. A missing input stays missing: no default weight, pH, eGFR or HN reaches a dose or a printout. Zero is a value, so age 0 is an infant.
  3. Weight bands are looked up by completed kg (as TNK in ADR-40), so no weight falls between bands or rounds up into a heavier one.
  4. Clear resets every control on the page, not only the form, and a blank sheet is identical whatever was entered before.
  5. A contraindicated anticoagulant needs its confirmation whenever the contraindication appears, not only when it precedes the choice.
  6. Burn catch-up is limited to twice the scheduled rate; a local rule, confirmed by the physician on 2026-12-02.
  7. Lactic acidosis: the printed NaHCO3 order now follows the screen (pH ≤ 7.15 with AKI stage 2–3). The sheet used to print it at pH ≤ 7.20, or at any pH with HCO3 < 15. (Threshold superseded by ADR-49 item 8.)
- **Not changed**: dose tables, formulas, enoxaparin syringe selection (ADR-40), prototype pages.

## ADR-49: One Source per Rule, and the Rest of the Audit (2026-12-02)

- **Context**: The prototype pages had defects of the same kinds as ADR-48, and V1 and V2 of NSTEMI and Antivenom carried copies of the same drug rules that had already drifted.
- **Decision** (requested by the physician):
  1. A drug rule used by two pages lives in `shared/`: `nstemi-anticoag.js`, `antivenom-data.js`. eGFR is `CLINICAL_ENGINE.calcEGFRExact`, with no copy in `abx-engine.js`. The NSTEMI inline enoxaparin fallback for cached engines goes: code is network-first now.
  2. A page recomputes its scores whenever fields change by script: ER NOTE fires `ernote:refresh` after a draft loads or clears, and templates listen. The draft loads at `DOMContentLoaded`, after every template script has rendered its fields and added its listener.
  3. Status is kept as state, not parsed back from display text (bite risk box).
  4. Anaphylaxis adjuncts follow the standards: none ticked by default except IV fluid; pediatric doses under 12 years (Resuscitation Council UK table and UK MOD CGO for chlorpheniramine, hydrocortisone, salbutamol; CHOP pathway for famotidine, dexamethasone, glucagon). Ranitidine is adult only: no pediatric dose was found in the sources read.
  5. TB doses follow the Thai NTP guideline 2021 (Tables 5.9 and 9.2).
  6. Navigation Preload is off. Supersedes item 2 of ADR-36 on that point.
  7. Enoxaparin syringe selection stays as in ADR-40 (confirmed again).
  8. Lactic acidosis (physician, 2026-12-02): NaHCO3 at pH ≤ 7.15 with or without AKI, and at pH 7.16–7.20 only with AKI stage 2–3 (the BICAR-ICU stratum). The AKI stage starts as "Not stated" and Clear resets it, so no order rests on an AKI nobody entered. The hypercapnia caution now shows on screen and on the printed order.
- **Not changed**: epinephrine dose and ceiling, IV fluid volume, adult dose tables, reference files in `docs/`.
- **Open**: TCA at pH ≥ 7.45 (ADR-48) still awaits the physician. PALS weight-based doses in the Resus Timer and the infant ETT sizes in RSI are from general knowledge and need checking against the hospital's PALS card (acknowledged by the physician).
- **Accepted** (2026-12-02): famotidine as the only pediatric H2 blocker; UK and CHOP sources for pediatric anaphylaxis doses.

## ADR-50: React Single-Page App on Vite (2026-12-03)

- **Context**: The hub was 33 static pages with inline scripts and a hand-written service worker. Every move between pages reloaded the document and its scripts, and the network-first service worker revalidated code on each navigation, so the hub felt slow on the ED network. The physician asked for React (or similar) for a smoother hub that still deploys to GitHub Pages, and chose a full rewrite over an incremental one.
- **Decision**:
  1. One React single-page app built with Vite, hash routes (`#/orders/rtpa`), one lazy chunk per page, every chunk fetched in the background after the first screen. GitHub Actions builds and publishes `dist/` to Pages (`.github/workflows/deploy.yml`).
  2. Offline through `vite-plugin-pwa`: hashed chunks, fonts and the referenced source PDFs are precached; a new deploy waits for the user's **Update**. The app version is `package.json` `version`, shown with the build date; `CACHE_VERSION` is gone.
  3. Every former page path forwards to its route (bookmarks, QR codes, `?print-blank-direct=true`), and `index.html?order=` still opens an order.
  4. A page mounts its own stylesheets only while it is on screen, so the different page systems never mix.
  5. All orders, the portal, all tool pages (`src/pages/tools/*Model.js`), and all ER NOTE templates (`src/pages/er-note/sepsisModel.js`, React score state) are pure React components with zero DOM-mounted `scripts/` directories remaining, running under `<StrictMode>`.
  6. Clinical engines are ES modules in `src/engines/`, unchanged in content. ER NOTE drafts keep schema v2 and their storage keys, so drafts open after the upgrade.
  7. Tests run on Vitest and render the real pages in jsdom; tests of the retired static architecture were removed and replaced by guards over every rendered route.
- **Behaviour changes**, each reviewed against the static page:
  - Antivenom V1: a filled order ticks ☑ NPO and ☑ Record vital signs, as the form's markup intended; the static page showed ☐ after its blank-first load.
  - Antivenom V2: a missing indication shows the non-blocking warning banner instead of `alert()` (no `alert()` in orders).
  - NIHSS V1: a text examiner signature is no longer cleared when the field loses focus.
  - Portal: an inherited name such as `toString` in the stored recent list is ignored.
  - ER NOTE: the investigation, treatment and narrative free-text fields and the draft search have accessible names.
- **Not changed**: every dose, formula, threshold, printed wording and layout. Each page's text was compared word for word with the static page at load (the only differences are whitespace between SVG text nodes in the burn body map and the mammalian bite illustration).
- **Open**: moving the DOM-script pages to React state; the GitHub Pages source must be switched to GitHub Actions in the repository settings before the first deploy.

## ADR-51: Flat System Across Every Screen (2026-12-04)

- **Context**: Every page shared the navy tokens (ADR-44), yet each drew its own boxes: a shadowed frame card around coloured-top panels around tinted boxes, 162 drop shadows, 240 literal radii, folder tabs, coloured stripes, and ER NOTE still on beige and indigo. Pages looked unrelated and the dose or result was one box among many. Fields at 14-15px made iOS zoom on focus.
- **Decision**:
  1. Restyle, not recompose: layouts, words, routes, handlers and print stay; the system changes. Values in DESIGN.md, Flat System.
  2. Hairlines instead of shadows; a shadow only for what floats. The page frame is not a card.
  3. Touch sizing lives in the shared sheets (`base.css`, `er-note.css`) under `pointer: coarse`, not page by page.
  4. ER NOTE keeps its own token copies but takes the navy values. Supersedes the "Not changed" note on ER NOTE's indigo and rt-PA's `#ECECEE` canvas in ADR-46.
- **Not changed**: clinical content, doses, clinical colour meaning, A4 print output, the order of anything on a page.

## ADR-52: ScoreHub PE Rule-Out Confirmation & SIRS Antibiotic-Timing Alignment (2026-12-27)

- **Context**: In `ScoreHub.jsx` and `scoreHubModel.js`, (1) untouched Wells and Geneva inputs default to `0.0` and `0`, so completing only PERC 8/8 could spuriously show PE ruled out; (2) summary rows and destination panels previously evaluated PE eligibility separately; and (3) the SIRS panel checklist (`#sepsis-guidance`) showed an unconditional 1-hour antibiotic instruction while `sirsManagement` distinguished Possible sepsis (3 hr) from Probable/Definite sepsis or Septic shock (1-hr bundle).
- **Decision**:
  1. Added explicit completion checkboxes `#wells-assessed` and `#geneva-assessed` in `INITIAL_CHECKS` and the Wells/Geneva panels so clinicians can confirm completed assessments including all-negative (`0.0` / `0`) results; per-score and Reset All controls clear them automatically.
  2. Centralized PE eligibility in `evalPEResults({ checks, wells, geneva, perc })`, shared by both the summary rows and destination panels (`#pe-sub-wells`, `#pe-sub-geneva`, `#pe-sub-perc`). Rule-out requires `wells-assessed`, `geneva-assessed`, `Wells < 2.0`, `Geneva < 4`, and `PERC 8/8`. `Wells >= 2.0` or `Geneva >= 4` immediately triggers `PERC Not Applicable` even when unconfirmed.
  3. Updated `#sepsis-guidance` to match `sirsManagement` on SSC 2026 antibiotic timing (SIRS ≥ 2 does not confirm sepsis alone; Possible sepsis without shock → IV Abx within 3 hr; Probable/Definite sepsis or Septic shock → 1-hr Sepsis bundle / IV Abx within 1 hr). Clinical wording and SSC 2026 timing should be confirmed with the clinical owner before merging.
- **Not changed**: route mappings (`src/route-table.js`, `src/pages/loaders.js`), scoring point weights, or other calculators.

