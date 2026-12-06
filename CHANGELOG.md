# Changelog

## [Unreleased]

- **Home Medication print:** the sheet prints on one A4 page again. Quantity and dose boxes keep their compact print height (the 40px screen minimum no longer applies on paper), so they stay on the drug's line instead of wrapping; the sheet starts under the HN strip instead of on page 2; checkboxes print as squares; and no grey block prints below the signature.
- **NIHSS V1 print:** item 7 (Limb Ataxia) no longer prints an empty reason box or the "ระบุเหตุผลในช่องใต้คะแนน" prompt. A reason entered for an X score still prints under that assessment. Printed reasons are 7pt and the top and bottom page margins 6mm, so long reasons in all three columns no longer push the examiner row onto page 2. Each reason field takes at most 60 characters (80 in all three columns still reached page 2).
- **Clinical Density redesign (Hallmark full, the 14 active screens):** screens read at arm's length. Field values and running text are 16px, labels 14px, nothing on screen under 12px; inline sizes now read `var(--<page>-fs-N, <print size>)`, so every printed A4 sheet is unchanged (each print path compared pixel for pixel, same page counts). Home Medication regroups its table on screen (each category a heading bar over Adult | Pediatric, one labelled column on phones) instead of vertical Thai side labels. NSTEMI puts patient and assessment on their own surfaces with the GRACE result on an accent edge, and its reset buttons are 32px (were 19px). rt-PA shows Total, Push and Drip as a result panel at 23px. A picked dose, regimen or Score Hub answer is pale navy on a navy edge instead of solid navy. Electrolyte cards open on real headings and the hyperkalemia steps are lists; lab chips are 32px in the body face. Burn and MgSO4 no longer run past a 375px screen; NIHSS scrolls inside its sheet on phones with the item column pinned. Drip and TB presets are 32px (44px on touch). Every link, field, handler, heading and figure is kept (sloplint `--kept`: 30/30, 409/409, 538/538, 72/72, 87/87).

## [4.1.0] — 2026-12-04

- **Design (ADR-51):** one flat, minimal system on all 33 screens. Sections are told apart by hairlines instead of drop shadows, the page frame is no longer a card around cards, corners use four radii, decorative coloured stripes and folder tabs are gone (Electrolyte and Score Hub tabs are underlined words), and the page ground is a cool near-white. Layouts, wording, doses and printed sheets are unchanged.
- **Touch screens:** every field, select and button is at least 44px tall and field text is 16px, so phones and tablets no longer zoom when a field is tapped. Action buttons no longer break mid-label on phones (NIHSS, Drip, antimicrobial, Resus, ER NOTE, RSI); Score Hub answers and General ER NOTE chips take a full-width row; Resus rhythm buttons stack on narrow phones; Mammalian Bite wound tiles fit a 375px screen.
- **Antimicrobial dosing:** on wide screens the drug table is part of the page instead of a scrolling box, its head stays under the top bar, and the prescription note no longer sits over hidden rows.
- **NIHSS V1:** the screen sheet uses the hub's white and hairlines with clear score fields and one navy Print with data; the printed sheet is unchanged. NIHSS V1 and V2 no longer repeat the heading and home link under the top bar.
- **ER NOTE:** uses the hub's navy and paper instead of indigo and beige; the General ER NOTE quick-insert chips are styled pills instead of bare browser buttons.
- **Review follow-up (clinical):** Cefepime on HD reads 1 g load then 500 mg q24h (1 g q24h in febrile neutropenia); Cephalexin splits CrCl 10–14 (250 mg q24h) from 15–29 (250 mg q8–12h, max 750 mg/day). Dopamine's central-line and extravasation advice shows in the drip calculator, and a dose exactly at an hourly ceiling is critical. Electrolyte Hub: TCA alkalinization is ordered without a deficit, no osmolar gap without a measured glucose, the K⁺ rate and duration ask for input instead of showing example values, phosphate needs a positive weight, the Ca²⁺ protocol no longer converts the undiluted stock to a pump rate, an unknown Ca × PO₄ product is never called safe, and the corrected-sodium block explains itself. ER NOTE copies every nested field row (and all of E, V, M), keeps an older tetanus-history answer until it is re-selected, and clears the disability band when V is T. Anaphylaxis adjuncts: chlorpheniramine, hydrocortisone and salbutamol go by RCUK age band, adult from 13 years (the 6–12 band includes age 12); famotidine, dexamethasone and glucagon stay weight-based under 40 kg at any age (CDC: a child is a prepubertal patient under 40 kg). NSTEMI V1/V2, STEMI and antivenom show their validation messages. Sedation prints the effective fentanyl dose when capped. Burn titration starts from the rate being given. Home medication: HRIG volume follows the dose (rounded down to 0.01 mL), a small wound requests one ERIG vial, an older draft's ibuprofen syrup dose is cleared for re-entry in mL. Resus: pediatric post-ROSC SBP and MAP > 10th percentile. RSI: pediatric tidal volume from height-based predicted body weight; bradycardia atropine keeps the 0.1 mg minimum. TB: adult TPT is the exact weight-based dose (INH 5 mg/kg max 300 mg, RIF 10 mg/kg max 600 mg, no tablet rounding), and cycloserine has its own renal dose. NEWS2 Scale 2 bands and the single-3 escalation are spelled out.
- **Local CodeRabbit pass:** NSTEMI enoxaparin never prints a standard syringe and a custom volume together; Cephalexin below CrCl 10 follows the label (5–9: q24h, < 5: q48–60h); Burn rejects a zero or out-of-range current rate instead of advising from it; the Electrolyte print workup matches the direction of each disorder (hyper-Na, hyper-K, alkalosis); NIHSS ataxia "X" cites amputation or joint fusion; the sepsis bundle asks for at least 2 blood-culture sets of 20–30 mL. K⁺ 6.0–6.4 orders an insulin-glucose shift without waiting for ECG changes (RCUK 2025). Epinephrine IM keeps age 12 in the 0.3 mg group on anaphylaxis and antivenom (WAO / RCUK 6–12 band). Opening a Trauma draft with V = T clears any saved disability band.
- **Second local CodeRabbit pass:** NSTEMI ticks a 0.4/0.6 mL syringe only for exactly 40/60 mg (other doses print their own volume). Cephalexin CrCl 30–59 is capped at 1 g/day. Every insulin-glucose order carries the RCUK safeguard (pre-treatment glucose < 126 mg/dL → 10% glucose 50 mL/hr for 5 hr, with glucose checks). Anaphylaxis: adults (≥ 18 y) get adult famotidine, dexamethasone and glucagon at any weight. Tetanus history bands are "5–<10 yr" and "≥10 yr" (an old "> 10 yr" answer converts; an old "5–10 yr" is kept for review). RSI keeps Traub-Kichen for every child ≥ 1 y (no jump at 152 cm). NIHSS item 7 has a reason field per assessment, and "." entries no longer total NaN. Burn's EMR note carries the current rate and the active titration plan. Electrolyte: the hyperglycemic shift gets its own workup line, an abnormal pH without a metabolic HCO₃⁻ change prints an undifferentiated line, and a missing weight is named in the bicarbonate review row. V = T clears the Trauma band even before E and M are complete. HN fields on antivenom and NSTEMI expose `aria-required`.
- **Further review passes:** Burn: a capped rate that removes an increase never advises one (title, description and EMR note agree), every shock label names the raise actually added after rounding ("ถึงเพดาน" only when the ADR-48 ceiling cut it; a 1 mL/hr baseline goes to 1.3 mL/hr, +30%, not "capped" at 1), "ถึงเพดาน" in the shock headline means the suggested rate itself was capped, a rate scaled by a % step keeps 0.1 mL/hr when whole numbers would move it more than 2 points off the stated % (1.2 mL/hr in shock → 1.5 mL/hr, +25%, not 2), no recommended rate falls below the 1 mL/hr the field accepts, a capped decrease names the capped rate instead of "10–30%", and a blank rate on a 0 mL/hr baseline asks for the rate being given instead of advising "≤ 0 mL/hr". Electrolyte: a missing phosphate returns no result instead of a severe-hypophosphatemia dose, and NAGMA with a positive UAG and acidic urine asks for serum K⁺ instead of assuming 4.0 (Type 2 RTA).
- **Tests:** 780 pass.

## [4.0.0] — 2026-12-03

- **Platform (ADR-50):** the hub is now a React single-page app built with Vite. Pages open at once from the portal and from each other (hash routes, every page prefetched after the first screen); bookmarks, QR codes and `?print-blank-direct=true` links to the old `.html` paths still open the same page. GitHub Actions builds and publishes the site to GitHub Pages; the repository's Pages source must be set to GitHub Actions.
- **Offline:** the service worker is generated at build time and precaches every page, the fonts and the source PDFs the orders open. A new version waits for **Update**. The version in the top bar is the app version with its build date.
- **Orders:** rt-PA V1/V2, NSTEMI V1/V2, STEMI, PE, heparin, antivenom V1/V2, sedation and anaphylaxis are React pages with the same doses, wording and print sheets, checked word for word against the static pages. Antivenom V1 prints ☑ NPO and ☑ Record vital signs on a filled order; Antivenom V2 warns about a missing indication on the page instead of a dialog.
- **Tools:** drip, NIHSS, MgSO4 and RSI are React pages; TB, electrolyte, burn, antimicrobial, score hub, resus timer and home medication run their original logic inside React. NIHSS V1 no longer clears a typed examiner signature.
- **ER NOTE:** drafts keep their format, so open drafts survive the upgrade. Free-text fields and the draft search are labelled for screen readers.
- **Portal:** a corrupt recent list can no longer show an item for an inherited name.
- **Review fixes (before release):** Electrolyte Hub module tabs switch again (only Sodium could open), a serum K⁺ of 0 or a negative Mg²⁺ is reported as invalid and orders nothing instead of blanking the page, and the printed worksheet carries the time it was printed. Print order on anaphylaxis, heparin, PE and sedation stops on a blank HN. Score Hub highlights only the band pressed when two bands share a score (NEWS2 RR ≤ 8 and ≥ 25). NIHSS V1 cells accept `X` on a phone keyboard. Old page links forward only `?print-blank-direct` and `?draft`, never an HN. The rt-PA form is no longer hidden behind the action bar on phones.
- **Tests:** 700 pass on Vitest (pages rendered in jsdom, guards that render every route, and a fuzz that types zero, negative, text, huge and blank values into every field of every page). Tests of the retired static architecture were removed.

## [3.13.1] — 2026-12-02

- **TB:** choosing "ตับอักเสบ" under Liver Function now switches the regimen instead of warning over the standard one. The standard 2HRZE choice is disabled while liver function is abnormal, the regimen select moves to "ช่วงตับอักเสบ (Hepatitis / DILI)" starting on the interim E + Lfx + S/Am, and setting liver function back to normal returns to the standard regimen. The hepatitis box no longer shows the general liver warning or the "H/R/Z affects the liver" line, and the copied note no longer says to avoid H, R, Z while prescribing 2HRE/7HR or 6–9 RZE. A hepatitis regimen picked with normal liver function (after DILI has resolved) stays as chosen. TPT, H-monoresistance and MDR-TB keep their own regimen with the liver warning.
- **Tests:** 824 pass (hepatitis switch, undo and other-regimen cases in `tests/tb-calculator.test.js`). SW cache `er-hub-v146`.

## [3.13.0] — 2026-12-02

- **TB:** new regimen choice "ช่วงตับอักเสบ (Hepatitis / DILI)" with a scenario select: interim non-hepatotoxic E + Lfx + S/Am while ALT is high, 2HRE/7HR when Z is implicated or after jaundice, 6–9 RZE when H is implicated (after jaundice with H implicated, neither 6–9 RZE nor 2HRE/7HR applies and the calculator directs to a specialist), 2HES/10HE when R is implicated, and 18–24 SE + Lfx when neither H nor R can be used (WHO Treatment of TB 4th ed. 2010, sections 8.3–8.4). Doses are weight-based single drugs (pediatric mg/kg for children), with renal frequency. Each row shows its recommended dose under the drug name, and the note carries it: E 15 (15–20) mg/kg in adults (20 (15–25) mg/kg in children), Lfx 750 mg under 50 kg and 1,000 mg from 50 kg in adults (15 mg/kg, max 1,500 mg, in children), streptomycin 15 (12–18) mg/kg max 1 g (10 mg/kg max 750 mg over 59 years), or amikacin 15 (15–20) mg/kg max 1 g on its own row. The box lists the stop criteria from Thailand NTP 2021 p. 62 (AST/ALT > 3× ULN with symptoms or > 5× without stops H, R, Z; total bilirubin > 3 mg/dL with AST/ALT ≤ 3× stops R only) and the sequential re-challenge once AST/ALT < 2× ULN, total bilirubin < 1.5 mg/dL and symptoms resolved (NTP order H → R → Z at full dose 1 week apart, no Z after jaundice, none in fulminant hepatitis), scoped to the drugs each scenario still uses (none for 18–24 SE + Lfx). The copied note carries the regimen and the same re-challenge line. In CrCl < 30, streptomycin and amikacin are 2–3 times a week, after dialysis only when on hemodialysis. With hepatitis on the standard regimen, the warning points to the new choice.
- **Docs:** ARCHITECTURE no longer claims a pyridoxine rule the page never had, and its 1-hepatotoxic regimen reads 2HES/10HE (was "2 SHE/16 HE").
- **Tests:** 824 pass (1 new in `tests/tb-calculator.test.js`). SW cache `er-hub-v145`.

## [3.12.0] — 2026-12-02

Second half of the audit (ADR-49): prototype pages, minor defects, dead code and duplication.

- **Anaphylaxis:** antihistamines and steroid are no longer ticked by default. Children under 12 get chlorpheniramine and hydrocortisone by age band, famotidine 0.25 mg/kg, dexamethasone 0.6 mg/kg, salbutamol by age and glucagon 20–30 mcg/kg (max 1 mg); they were ordered adult doses.
- **TB:** in severe renal impairment screen and note show one dose, Z 25 and E 15 mg/kg three days a week (NTP 2021 Table 5.9); levofloxacin also goes to three days a week. Preventive therapy in children splits at age 10 and 1HP starts at 13 years (Table 9.2); no 3HP for an adult under 30 kg.
- **Antimicrobial dosing:** on HD or CRRT the note and the cards give the RRT dose; they gave the clearance dose. Rejected inputs give no dose and no prescription.
- **ER NOTE:** scores recompute when a draft opens or clears; sepsis vital signs keep driving the scores and reach the copied note; the bite risk box follows the plan (it stayed LOW for Category III and read "NO RIG" as RIG); trauma gives no TIG after 3 doses, needs all three GCS parts, and 15 is Awake. MEWS medium starts at 2, as in the Score Hub. Chips save the draft.
- **RSI:** age 0 is an infant, a blank field gives no dose, a child is ventilated by weight, and volumes under 1 mL keep two decimals.
- **Resus Timer:** Undo takes the dose off the totals; child and infant modes log mg/kg and J/kg; typed notes are text; Reset clears checklists and status.
- **Orders:** Antivenom V1 ticks nothing without an indication. Editing STEMI, PE, Heparin, Sedation or Anaphylaxis takes the stale order off the page. No `NaN` weight. Blank Antivenom leaves paracetamol unticked. NSTEMI: V2 hint follows GRACE, Clear removes errors, one sign on a falling troponin, HR, SBP and Cr print on their own.
- **Tools:** Home Medication clears ERIG and HRIG with the weight. Burn: cyanide lactate threshold 10 as stated, no titration advice without a urine output, a click un-paints even if the pointer moves. Electrolyte: FE urea 35–50% is indeterminate, K 5.1–5.4 prints as mild hyperkalemia, Reset returns every control.
- **Lactic acidosis:** NaHCO3 at pH ≤ 7.15, or 7.16–7.20 with AKI stage 2–3. AKI stage starts as "Not stated" (it was preset to stage 2–3) and Clear resets it. The hypercapnia caution is shown and printed; it was computed and never displayed.
- **Service worker:** Navigation Preload is off. Its HTML could come from the HTTP cache, stale beside fresh engines.
- **Portal:** the legacy redirect forwards no query, which could hold the HN.
- **Shared instead of copied:** `shared/antivenom-data.js` and `shared/nstemi-anticoag.js` serve V1 and V2; eGFR has one implementation (`calcEGFRExact`); one copy of the print logo. The NSTEMI V2 blank form now has V1's dotted heparin lines.
- **Removed:** the float print bar, unused engine functions and their tests, the NSTEMI enoxaparin fallback, unused CSS, variables and parameters.
- **Review follow-up:** the burn shock +25% rate stays under the 2× catch-up ceiling and states the cap. The drip calculator clears a weight alert when the drug is cleared. The salicylate rate needs a positive weight (no 60 kg fallback), on screen and in print, and a bicarbonate replacement shown as 0 mEq prints no rate and is flagged for review. Sepsis saves which SIRS boxes and NEWS2/MEWS bands were set by hand with the draft (older drafts keep every restored choice), with the band's position, so RR 30 selects ≥25 and a hand-picked ≤8 reloads as ≤8, though both score 3. A band from an older draft that shares its points is flagged for review until chosen again, or confirmed by clicking it. ER NOTE loads a draft at `DOMContentLoaded`: a 0 ms timer could fire before the template script ran, and then the score ownership was not restored (seen in Chrome) and rendered IX/TX fields could miss their saved values. Undoing ROSC restores the status shown. RSI shows no tidal volume from an adult IBW under 1 kg. The burn ceiling rounds down.
- **Tests:** 823 pass (`tests/prototype-and-minor-safety.test.js`, 63 new). SW cache `er-hub-v144`.

## [3.11.4] — 2026-12-01

Safety fixes from the audit of the active pages (ADR-48).

- **Score Hub:** GRACE recalculates again; it was frozen at 122 because the page looked for `window.CLINICAL_ENGINE`. Blank fields show no score.
- **NSTEMI (V1/V2):** Clear resets the DAPT and anticoagulant panels, so no drug choice reaches the next patient. No risk level is marked without GRACE inputs or a flag (V1). Fondaparinux or enoxaparin chosen before eGFR contraindicates it is withdrawn until the override is confirmed. The V2 blank form leaves ASA allergy unanswered.
- **NSTEMI and Antivenom (V1/V2):** `Print order` after a blank print prints the filled order, and the blank sheet carries no HN or troponin from the patient on screen.
- **TB:** weight bands use completed kg, so no weight falls between bands (wrong 3HP dose, adult regimen for a child, `undefinedmg`). 3HP gives no dose below 10 kg. Preventive therapy in children uses pediatric mg/kg. The renal note keeps pediatric doses and the PZA 2,000 mg and EMB 1,200 mg ceilings.
- **Electrolyte:** the print sheet and HIS note follow the decision on screen for KCl, NaHCO3, Ca, Mg and PO4. Hypermagnesemia blocks MgSO4 with or without arrhythmia. No pH, HN, eGFR or weight is assumed; weight-based rates wait for a weight. Age 0 is a child. A high anion gap is called acidosis only with reduced HCO3, and delta-delta needs a raised gap. The normal template uses Cl 106.
- **Burn:** age 0 is an infant, a blank weight gives no rate, and the catch-up rate stops at twice the scheduled rate with the formula value shown.
- **Drip:** a weight outside 30–250 kg gives no result; it was silently dosed as 30 or 250 kg.
- **Tests:** 780 pass (`tests/active-page-safety.test.js`, 42 new). SW cache `er-hub-v142`.

## [3.11.3] — 2026-12-01

- **rt-PA (V1/V2):** opening Live Preview no longer draws a line across the action bar and cuts off its buttons. The old sticky print strip was left on screen, empty, above the bar; `injectActionBar` now hides emptied wrappers at every level.
- **Tests:** 738 pass. SW cache `er-hub-v141`.

## [3.11.2] — 2026-12-01

- **Top bar:** the logo sits directly on the navy bar; the white plate is gone on the portal, every order and tool, and ER NOTE. It is a new file, `docs/logo-top-bar.png`, cropped to the mark with the cross filled white. Favicon and printed logos keep the original.
- **Tests:** 738 pass. SW cache `er-hub-v140`.

## [3.11.1] — 2026-12-01

- **Top bar:** solid deep navy (`--bar-*` tokens) with white text on the portal, every order and tool, and ER NOTE. The logo sits on a white plate, and page text no longer shows through the bar or the action bar.
- **Portal order:** the Time-critical group merges into one list: 01, 02, T1, T2, T5, T3, T4, T6, T7, T8.
- **Surfaces and edges:** darker page paper, hairlines, muted text and clinical box edges on screen, so cards, panels and fields separate; card shadows are navy instead of green. Print media keeps the former values.
- **Electrolyte:** K, Mg and PO4 result panels are darker; their red, amber and green status text was hard to read on mid blue.
- **Resus Timer:** disabled buttons are one readable dashed grey instead of a 35% fade; white text leaves the pale ROSC gradient and bright red cycle banner.
- **Also under 4.5:1 before:** placeholders, rt-PA drip dose (`#1C8930` to `#187C2B`), `ดู Order`, low-lab fields, drug tags.
- **Tests:** 738 pass. SW cache `er-hub-v139`.

## [3.11.0] — 2026-12-01

- **Top bar:** every order and tool takes the portal's bar (paper, hairline, logo and `MNRH-ED Hub` as the home link) in place of the navy one, from one stylesheet, `shared/ui/top-bar.css`. The page name is the `h1`, named as on the portal; guideline and version sit under it.
- **Repeated headings removed on screen:** MgSO4, Burn, Antimicrobial Renal Dosing, Resus Timer, RSI, Score Hub, NIHSS V1/V2, Home Medication and the ER NOTE hub. Where the bar does not print, the sheet keeps its printed heading.
- **V1/V2 switch in the top bar** on rt-PA, NSTEMI, Antivenom and NIHSS; the portal remembers the choice. It asks first when data has been entered, since the two forms share none.
- **Skip to content** now has a target on every order and tool.
- **Portal:** rows stay white; only the V1/V2 switch takes the version's colour.
- **Electrolyte, NIHSS V1/V2 and ER NOTE** drop their own navs for the shared bar (ER NOTE through its own stylesheet). The Electrolyte `2026 Consensus Synced` badge is gone.
- **RSI:** `Copy Drugs` sits in the drugs card; it was positioned under the top bar, out of reach.
- **Tests:** 738 pass. SW cache `er-hub-v138`.

## [3.10.7] — 2026-11-30

- **NSTEMI V2:** diet, V/S, omeprazole, atorvastatin, Senokot, Ativan and ISDN print unticked on live and blank sheets, as on V1; V2 had ticked all seven for every patient. A test compares every tick on V1 and V2. Tests: 727 pass. SW cache `er-hub-v137`.

## [3.10.6] — 2026-11-30

- **Heparin 50 units/mL (dose safety):** the order prints `5,000 units + NSS 100 mL`. It printed `10,000 units` with the 50 units/mL rate, so a bag mixed as written delivered twice the ordered units/hr. The default 100 units/mL was correct.
- **Heparin:** a dose at its ceiling prints the ceiling beside the per-kg rate, e.g. `1000 units/hr (18 units/kg/hr, max 1000 units/hr)`; the order used to show a rate that did not multiply out. Doses are unchanged.
- **Antivenom V2:** the polyvalent neurotoxin antivenom prints once (it appeared twice, one ticked and one not, for banded krait).
- **NSTEMI V2:** `Killip: Class II` instead of `Class Class II`; the blank sheet leaves Killip unfilled, as V1 does (it printed Class I).
- **Tests:** 726 pass. SW cache `er-hub-v136`.

## [3.10.5] — 2026-11-30

- **Version numbers:** the cache number lives only in `service-worker.js`; the hard-coded copies in `index.html` and `ARCHITECTURE.md` are gone (the portal badge is empty until the first read). Tests check that `package.json`, the newest changelog entry and the cache number agree. Tests: 722 pass. SW cache `er-hub-v135`.

## [3.10.4] — 2026-11-30

- **Portal V1/V2 colour:** the card of a dual-version item takes the selected version's colour, V1 blue and V2 orchid, hover and press states included. Tests: 720 pass. SW cache `er-hub-v134`.

## [3.10.3] — 2026-11-30

- **rt-PA V2 Page 1 for TNK:** post-admission heading, 24 h CT, NIHSS, antithrombotic hold and pharmacist monitoring name `TNK` when TNK is selected; BP recording reads `หลังให้ TNK`, and the allergy line drops `เพื่อพิจารณา stop rt-PA` (a bolus has no infusion to stop). Live and blank sheets; alteplase wording, thresholds and doses are unchanged.
- **Portal V1/V2:** pressing V1 or V2 only selects the version (`button`, `aria-pressed`) and updates the Recent chip; the row opens it. It used to open the page at once.
- **Tests:** 719 pass. SW cache `er-hub-v133`.

## [3.10.2] — 2026-11-30

### rt-PA V1/V2 Hallmark Polish

- **Colour tokens:** every colour in the two rt-PA worksheets is a token: `--clin-*`, `--color-surface` (card and on-screen sheet) or page `--rtpa-*` tokens holding the former values (`#ECECEE` canvas, `#D8D8DC` edge, `#FEF08A` / `#0066CC` / `#1C8930` dose line). The rt-PA design tests now assert token names and values instead of hex declarations.
- **Labels:** `Blank Order` and `Blank NIHSS` lose the printer emoji (tests updated). V1 dose buttons put `(Max 90 mg)` on its own line below 420px instead of breaking mid-label.
- **Shared sheet:** `shared/rtpa-order.css` carries the Hallmark stamp; spacing on the 4px scale; Live Preview toggle gains a visible hover and a pressed state; headings balance.
- **V1 phone fit:** HN and weight fields take the full row below 900px (they had shrunk to 77px, cutting the placeholder).
- **Kept:** printed A4 output and clinical wording (except the changes below), all fields and script hooks (kept check 4/4 fields, 42/42 hooks).
- **Stroke TNK dose:** follows AHA/ASA 2026 Table 7 weight bands (`<60` 15 mg, `60 to <70` 17.5 mg, `70 to <80` 20 mg, `80 to <90` 22.5 mg, `≥90` 25 mg), was 0.25 mg/kg to 0.1 mg. Below 50 kg the 1-kg band applies (completed kg × 0.25 mg) to measured and estimated weights alike; for estimated weights this is a local safety rule, not the Table 7 footnote. No dose reaches 0.4 mg/kg of the entered weight. Dose and volume name one amount at every weight; the order prints the band. Entries finer than 0.01 kg are cut, not rounded up, so 49.999 kg gets 12.25 mg, not the 50 kg band's 15 mg.
- **rt-PA Page 2 (V1 and V2):** inclusion and exclusion criteria follow AHA/ASA 2026 Table 8 and section 4.6.1, replacing the 2018 MNRH list and its 3 to 4.5 h extra list. BP is an inclusion target (`SBP < 185 and DBP < 110 before IVT`), no longer an exclusion. Prior ICH, DOAC within 48 h, GI/GU bleeding within 21 days and CNS trauma or surgery at 14 days to 3 months move from absolute to relative. Active internal bleeding, LMWH within 24 h and suspected subarachnoid hemorrhage are not in Table 8 and were removed by protocol owner request.
- **rt-PA V2 TNK Page 4 labs:** abnormal results read `ให้ notify แพทย์ทันที` when TNK is selected, on live and blank sheets; alteplase keeps `ให้หยุด rt-PA ทันที`.
- **CodeRabbit (PR 22):** inherited names in the recent list are ignored; STEMI clears an earlier hard-stop banner; a composing Enter keeps its default action; weight strings must be decimal; Home Medication checkboxes keep their natural width; two print-guard tests tightened.
- **rt-PA post-lysis BP:** the notify line (was `SBP > 180 or DBP > 105`) and the Nicardipine line (was `SBP >= 180 or DBP > 105`) both read `SBP ≥ 180 or DBP ≥ 105`, matching the packet's target `< 180/105` (AHA/ASA 2026 section 4.3, recommendation 7).
- **Home Medication print:** the guideline drawer (`.no-print`) no longer prints; it had spilled onto a near-empty second page.
- **Sloplint:** 153 FAIL to 0 (render tier included). Tests: 716 pass. SW cache `er-hub-v132`.

## [3.10.1] — 2026-11-30

### CodeRabbit Review Fixes (base `main`, 17 findings)

- **Home Medication print:** the dose-table scroll (`.med-card { overflow-x: auto }`) is screen-only; printed sheets paginate the full checklist again, immunization rows and physician signature included.
- **STEMI:** the repeat-SK hard stop retracts an earlier SK order, as the PE page already did, so raw Ctrl+P cannot print it.
- **rt-PA V1/V2:** a confirmed < 35 kg or > 150 kg weight reprints without a second prompt until HN, weight or regimen changes; the error border is red on an invalid weight or HN, focused or not (V2's own field rule had hidden it in every state).
- **Action bar:** the ready Print order button shows a distinct focus ring.
- **Portal:** Recently used refreshes after a version choice or a new item.
- **Checked, no change needed:** action-bar stale print (sedation, PE, STEMI via the bar, NSTEMI proxy, `requestSubmit` without click handlers), rt-PA print with Live Preview collapsed, 15 kg / 9.99 kg bounds, `"0.6"` regimen key, Blank Order clearing and cancel.
- **rt-PA BP boundary:** the Page 2 exclusion reads `SBP ≥ 185 or DBP ≥ 110 mmHg despite adequate treatment` (was `>`), matching Page 1 (`≥ 185`, notify) and Page 4 (`< 185/110`). The AHA/ASA 2026 pre-thrombolysis goal is `< 185/110`, so 185 mmHg exactly is not eligible until lowered.
- **rt-PA V2 TNK Page 4:** the exam line reads "before TNK bolus" when TNK is selected, on live and blank sheets; alteplase keeps "before rt-PA infusion".
- **Tests:** 707 pass (4 new). SW cache `er-hub-v131`.

## [3.10.0] — 2026-11-29

### Clinical Semantic Tokens, Contrast and Phone Fit for Orders and Tools

- **Clinical colour tokens:** `shared/ui/tokens.css` gains `--clin-danger`, `--clin-urgent`, `--clin-warn`, `--clin-ok` and `--clin-neuro`, each in seven steps from background to dark, plus surface, on-fill and print ink/paper tokens. About 1300 colour literals in order and tool styles now use them; red, amber and green keep their clinical meaning. Page-level tokens (`--accent-red`, `--brand-green`, `--safety-*` and kin) point at the same families. ER NOTE carries its own copy (Asset Isolation Rule) and names the wound illustration colours `--anat-*`.
- **Spacing and fonts:** 559 padding, margin and gap values use `--space-*`; remaining font literals use `--font-body`, `--font-display`, `--font-outlier`, or NIHSS's `--font-sheet`.
- **Contrast:** white text no longer sits on light fills (Resus Pause and Deliver Shock, ABX green buttons and tier badges, Heparin titration button, Anaphylaxis refractory link, antivenom badges); field edges reach 3:1 on every order and tool page; ER NOTE Clear button, score lines, field edges, input focus and nav focus fixed.
- **Emoji in script-built text** removed from screen toasts, guidance, badges and the Resus timeline (94); the ER NOTE drafts button is an SVG with a label. Print-area fields, TB EMR note text and test-pinned strings keep theirs.
- **Phone fit at 375px:** NIHSS sheets and the Home Medication dose table scroll inside themselves; ER NOTE field rows stack; the Home Medication allergy row wraps.
- **Heparin:** the bleeding-risk checklist shows all items (was an inner scroll box that hid the last contraindications).
- **Search:** Score Hub and ABX search text no longer runs under the magnifier.
- **Kept:** rt-PA V1/V2 page colours and ABX `--surface-card` literals pinned by tests; printed A4 output.
- **Tests:** 703 pass. SW cache `er-hub-v130`.

## [3.9.0] — 2026-11-29

### Orders and Tools: Fewer Machine-Made Tells (Hallmark polish)

- **Emoji icons removed from screen UI** (214 across 25 pages): buttons, tabs, summaries, labels and warnings now read as words. The search fields in Score Hub and Antimicrobial Renal Dosing use the portal's SVG magnifier, and the Resus Timer sound toggle reads `Sound on` / `Muted`. Kept: print checkbox glyphs (☐ ☑), warnings inside the printed A4 orders, the rt-PA `⚠ Max dose capped` badge and `🖨️ Blank Order` / `Blank NIHSS` labels (pinned by tests), and plain-text EMR and clipboard notes.
- **Motion:** every `transition: all` (42) lists its properties; the Resus Timer cycle bar animates `transform: scaleX` instead of `width`.
- **Labels:** small uppercase, letter-spaced labels and badges in Antivenom V2, ABX, Electrolyte, Resus Timer, Score Hub, TB and ER NOTE are sentence case and untracked; Electrolyte part headers read `Part A: Hyponatremia management`; the ABX badge reads `Prototype`.
- **Separators:** the ABX patient summary and two ER NOTE section titles use commas instead of middle-dot strings.
- **Access:** Mammalian Bite wound illustrations are `aria-hidden`; nav links show a warm-white focus ring on the navy bar (was 1.85:1); the Electrolyte sex toggle shows keyboard focus.
- **Overflow:** `html` and `body` clip horizontal overflow (`shared/base.css`, `er-note.css`, NIHSS); the order grid scrolls inside `.results-container` below 1000px; Electrolyte hides its nav badge and subtitle under 40rem; the Resus header tools wrap.
- **Not done:** colour literals (1259), raw spacing and render-tier contrast findings remain; see DESIGN.md.
- **Tests:** 703 pass. SW cache `er-hub-v129`.

## [3.8.0] — 2026-11-29

### One Navy Design System for Orders and Tools

- **Navy nav everywhere:** every order and tool nav is solid navy (was a blue gradient), 56px, with version and `Online`/`Offline` as words like the portal.
- **Shared tokens:** `shared/base.css` now imports `shared/ui/tokens.css` and maps the old Braun names onto it: warm paper, navy ink, white cards with 14px radius, 10px controls, navy focus rings. The blue (stroke), red (cardiac) and green (print) themes become one navy accent. MgSO4 and Burn (`tools/screen/tokens.css`) match.
- **Page literals:** old blues, the nav gradient and the rt-PA green replaced with tokens; local token overrides in Electrolyte, Score Hub, Resus Timer, NIHSS V2 and ABX removed.
- **ER NOTE and Home Medication:** nav is solid navy too (`er-note.css`, literal value; ER NOTE keeps its own stylesheet otherwise).
- **Antimicrobial Renal Dosing:** fixed a horizontal overflow below 1440px (the wrapper now fills the body, and the nav no longer breaks out 20px past a padding-less body).
- **Kept:** clinical red/amber/green meanings, printed A4 output, every layout.
- **Tests:** 4 tests that pinned old colour literals now assert the tokens (703 total). SW cache `er-hub-v128`.

## [3.7.0] — 2026-11-29

### Shared Order Action Bar; Prototype Section Back on the Portal

- **Order action bar (all 11 standing orders):** `Clear`, the page's blank-form buttons and a navy `Print order` sit in one sticky bar at the foot of every order. STEMI, Massive PE, Heparin, Sedation and Anaphylaxis now calculate and print in one click (was Calculate, scroll, Print). A visible clinical warning (e.g. the Anaphylaxis beta-blocker alert) holds the print for a second, deliberate click. rt-PA shows `Enter HN and weight to print` while Print is disabled. The page's own validation, guards and print paths are unchanged; the old buttons, float bar and rt-PA sticky strip are hidden on screen.
- **HN first:** on desktop, an empty HN field takes focus when an order opens.
- **Portal:** unfinished work is set apart again in an always-open Prototype section at the foot (STEMI, Massive PE, Heparin, Antivenom, Sedation, Anaphylaxis, ER NOTE, RSI, Resus Timer, Antimicrobial Renal Dosing), on a dashed tray with a caution note. Active work leads: Time-critical, then Orders and tools.
- **Tests:** `tests/order-action-bar.test.js` (21); portal tests updated (703 total). SW cache `er-hub-v127`.

## [3.6.0] — 2026-11-29

### Portal: Fewer Clicks, New Design System

- **One click to everything (`index.html`):** the collapsed Prototype section is gone; rows are grouped Time-critical, Standing orders, Tools, so STEMI and Massive PE sit beside rt-PA at the top. Prototype is a tag on each row.
- **V1 / V2:** the 3D flip card is replaced by two direct links per item (rt-PA, NSTEMI, NIHSS, Antivenom). The last version chosen is remembered per item and opened by the row.
- **Search:** a magnifier in the top bar, or any keystroke on the page, opens a filter by name, Thai or English keyword (`งู`, `potassium`) or code (`T3`); Enter opens the first match, Esc clears and closes.
- **Recent:** the last four items opened on this device appear at the top, with no label.
- **Design system (`shared/ui/`):** Hallmark Dose theme (warm paper) with a navy accent and self-hosted fonts; all UI text in English; tilt and flip motion removed; version and connection shown as words. Order pages and tools unchanged.
- **Tests:** `tests/index-portal.test.js` (17) replaces `tests/index-flip-cards.test.js`; the update-toast test now expects `Updating...` (682 total). SW cache `er-hub-v126`.

## [3.5.0] — 2026-11-29

### rt-PA V1 and V2: Live Order, Print Guards and MNRH Form Fidelity Ported from rTPAMNRH

- **Dose engine (`shared/stroke-engine.js`):** alteplase and tenecteplase doses are computed in integers (weight 0.01 kg, total 0.01 mg, push 0.1 mg). Near the ceiling the push steps up to 9.0 mg so the drip never exceeds 81 / 51 mg (previously 99.95 kg gave drip 81.06 mg); Push + Drip equals Total exactly. Strict number parsing, 10–250 kg bounds, < 35 kg and > 150 kg flags, Asia/Bangkok Buddhist Era timestamps.
- **Live order (`shared/rtpa-order-app.js`, `shared/rtpa-order.css`, `orders/rtpa.html`, `orders/rtpa-v2.html`):** Calculate & Generate is gone. Page 1 and Pages 2–4 update on every keystroke behind a collapsible Live Preview; Print Order sits beside Clear Form and in a sticky bottom bar, disabled until HN and weight are valid. Inline field errors with a polite screen-reader announcer, mouse-wheel lock on weight, IME-safe Enter.
- **Print safety:** < 35 kg or > 150 kg (lbs-vs-kg) needs a confirm before printing. Raw Ctrl+P / Cmd+P on an incomplete or unconfirmed order prints a warning page instead of the order. Timestamps refresh on `beforeprint`. Blank Order still prints the blank sheet.
- **Pages 2–4:** MNRH form markup with CSS checkboxes (no ☐/○ font fallback), the hospital logo on every page, HN and order date synced from the form, a 4-column Timeline table and full-A4 print sizing. Text fixes from the paper form (revision date 08 พ.ย. 61, "elevated aPTT", consent footnote). Page 4 keeps the er-hub title.
- **Kept from ADR-40:** DTX 140–180 mg/dL, nicardipine max 75 mL/h with SBP and DBP targets, rescue tips, V1 alteplase-only, V2 TNK option.
- **Tests:** BigInt oracle at every 0.01 kg from 10 to 250 kg, near-ceiling, parsing and timestamp tests; live-sync, unusual-weight confirmation and print-guard DOM tests for V1 and V2 (675 total). SW cache `er-hub-v125`.

## [3.4.0] — 2026-11-22

### rt-PA and NSTEMI Re-audit: Enoxaparin Dosing, Guideline Alignment, Rescue Tips, Polish

- **NSTEMI V1 and V2 (`orders/nstemi.html`, `orders/nstemi-v2.html`, `shared/clinical-engine.js`):**
  - Enoxaparin is 1 mg/kg SC q12h at every age (the 0.75 mg/kg age ≥ 75 regimen is STEMI-only and was removed after review); eGFR < 30 gives 1 mg/kg once daily. Dosing lives in `CLINICAL_ENGINE.calcEnoxaparinACS()` shared by both pages, with an inline fallback for HTML/engine version skew.
  - Enoxaparin frequency auto-switches to once daily when eGFR falls below 30 and back when it rises; a manual choice survives until the eGFR band changes.
  - Fondaparinux contraindication stays at eGFR < 30 (a move to < 20 was reverted after review; ESC 2023 states CrCl < 20, the product label CrCl < 30).
  - V2 high-risk (invasive < 24 h) hint no longer offers ticagrelor pretreatment (ACC/AHA 2025).
  - Thai 0.4 / 0.6 mL pre-filled syringe selection kept as is.
- **rt-PA V1 and V2 (`orders/rtpa.html`, `orders/rtpa-v2.html`):** screen-only "Tips" popover for symptomatic ICH and orolingual angioedema after thrombolysis (printed order unchanged). Guideline labels aligned to AHA/ASA 2026; V1 reference no longer cites tenecteplase; low-dose alteplase reference states that AHA/ASA 2026 recommends 0.9 mg/kg or tenecteplase and keeps 0.6 mg/kg as an institutional option.
- **Hallmark polish (no layout change):** emoji icons removed except strings pinned by tests, `transition: all` replaced, label capitals and mono removed, 10px screen text raised to 11px, risk-badge contrast raised, Clear Form demoted to an outline button, meta descriptions added.
- **Service worker version skew (`service-worker.js`):** code (navigations, HTML, JS, CSS, JSON) is now network-first with `cache: 'no-cache'`, a 5 s timeout and cache fallback, so new HTML can no longer run against an older cached engine. The `/shared/*` static cache route is removed (only `docs/*` remains), precache bypasses the HTTP cache, and offline navigations ignore query strings so ER NOTE `?draft=` links open from cache. Fonts, images and PDFs stay cache-first.
- **Tests:** `tests/nstemi-anticoag.test.js` (14) and `tests/sw-fetch-strategy.test.js` (8), including the first DOM tests for NSTEMI V1 (644 total). SW cache `er-hub-v121`.

## [3.3.0] — 2026-11-22

### MgSO4 and Burn Screens Redesigned; Severe Preeclampsia Order Updated to MNRH 2569 / RTCOG OB 69-046

- **MgSO4 (`tools/mgso4-calculator.html`, `shared/ob-engine.js`):** the screen now leads with the MNRH standing order (loading 10% MgSO4 4 g + D5W 100 mL over 20 min at 420 mL/h; maintenance 50% MgSO4 40 g + 5% D/N/2 1000 mL at 50 mL/h, or 25 mL/h if BMI < 25, Cr > 1.1 mg/dL or UO < 0.5 mL/kg/h; monitoring with notify thresholds; labetalol 20/40/80 mg then hydralazine 10 mg ladder; BP recheck schedule). Added weight-based urine-output threshold, serum Mg table and second-line infusions (RTCOG). Toxicity RR threshold is now < 14/min; renal impairment keeps the 4 g loading. Legacy formulas, IM Pritchard and textbook variants moved to a closed reference section.
- **Burn hub (`tools/burn-manager.html`):** sticky patient and TBSA summary beside the modules, one accordion treatment, keyboard-operable headers, token colours, no emoji icons, 12px type floor. All 41 fields, 121 script hooks and every calculation unchanged.
- **Shared screen system (`tools/screen/`):** Hallmark tokens, base and component CSS for the redesigned tools; cached by the service worker (`er-hub-v120`).
- **Tests:** ob-engine RR boundary updated to 14 and 7 standing-order tests added (622 total).

## [3.2.0] — 2026-11-22

### Audit Remediation: PHI Retention, Antivenom V2 Allergy Print, Accessibility, pnpm & CI

- **Antivenom V2 (`orders/antivenom-v2.html`):** the horse-serum allergy free-text detail now prints on the order (`YES (Allergy) — <detail>`), rendered via `textContent`. Previously the field was shown but its value was dropped.
- **Patient identifier retention (`tools/er-note/er-note.js`, `tools/Urgent-Clinic-Home-Medication.html`):** drafts holding the HN are purged after 24 h without edits (ER NOTE also removes future-dated and orphaned draft keys, and re-checks on tab re-focus). Home Medication drafts are stored as `{ savedAt, fields }`; legacy drafts are discarded once.
- **Service worker (`service-worker.js`):** offline cache miss returns a `503` response instead of `undefined`; Static Routing API patterns resolve against the SW scope. Cache bumped to `er-hub-v119` (`22/11/2569`).
- **Accessibility:** all 205 previously unlabelled form controls now have an accessible name (`<label for>` or `aria-label`), across NIHSS, ER NOTE, Home Medication, Electrolyte Hub, Burn Hub and order pages.
- **Guards & tests:** added `input-read-guard`, `a11y-label-guard`, `er-note-retention` suites plus antivenom-v2 and service-worker regressions (558 → 613 tests).
- **Tooling:** migrated to pnpm (`pnpm-lock.yaml`, standalone `pnpm-workspace.yaml`, `packageManager`, `.nvmrc`); `jsdom` 30.1.3 clears the `undici` and `source-map-js` advisories; GitHub Actions workflow runs tests and dependency audit. `package.json` version aligned with this changelog.
- **Includes since 3.1.6:** Antimicrobial Renal Dosing Guide (T12, `shared/abx-engine.js`, PR #20) and English rt-PA labels/action buttons (`er-hub-v117`–`v118`).

## [3.1.6] — 2026-09-15

### Tenecteplase (TNK) Ceiling Cap Alignment & SW Cache Bump

- **Stroke Fast Track Worksheet V2 (`orders/rtpa-v2.html`, `shared/stroke-engine.js`):**
  - Updated `STROKE_ENGINE.calcTnkStrokeDose(weight)` to compute `uncappedDose = Math.round(weight * 0.25 * 10) / 10` and explicitly return `isCapped = uncappedDose > 25`.
  - Bound `orders/rtpa-v2.html` live HUD badge to `tnkDose.isCapped`, ensuring the `⚠ Max dose capped` badge appears only when the 25 mg cap actually reduces the rounded dose (preventing false-positive warnings at boundary weights like 100.01 kg and 100.1 kg).
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v116` (`15/09/2569`).

## [3.1.5] — 2026-09-14

### Stroke Fast Track Live Dose Micro-Dashboard & SW Cache Bump

- **Live Dose Micro-Dashboard (`orders/rtpa.html`):**
  - Added single-line real-time dose calculation above action buttons updating immediately on weight input without requiring HN or submit.
  - Initial state displays double dash `—` and dynamically adjusts Push / Drip percentages according to active regimen (0.9 mg/kg: 10%/90% vs 0.6 mg/kg: 15%/85%).
  - Clinical accent highlights Total Dose in Soft Yellow (`#FEF08A` badge), Push in Medical Blue (`#0066CC`), and Drip in Clinical Green (`#1C8930`).
  - Isolated unit in `<span class="live-dose-unit">mg</span>` with 4px gap to eliminate Flexbox whitespace collapsing.
  - Enforced clinical weight boundary validation (20–250 kg) to reset dashboard and max dose badge to `—` when out-of-range, aligning with worksheet limits and V2 behavior.
  - Added responsive 3-column dashboard grid layout for mobile screens ($\le$ 600px) and `padding-left: 55px` on header to protect hospital logo alignment.
- **Stroke Fast Track Worksheet V2 (`orders/rtpa-v2.html`):**
  - Unified Live Dose Micro-Dashboard into single-line format matching v1 (`Total = ... | Push = ... | Drip = ...`).
  - Total Dose highlighted with Soft Yellow (`#FEF08A` badge), Push in Medical Blue (`#0066CC`), and Drip in Clinical Green (`#1C8930`).
  - When Tenecteplase (TNK 0.25 mg/kg) is selected, Drip section is visually grayed out (`opacity: 0.35`, `grayscale(1)`) and displays double dash (`—`), communicating bolus-only thrombolysis with zero clinical ambiguity.
  - Adopted responsive 3-column mobile layout and header padding protection.
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v115` (`14/09/2569`).

## [3.1.4] — 2026-09-11

### Stroke Fast Track Accessibility, Clinical Max Dose Awareness & SW Cache Bump

- **Accessibility & Keyboard Navigation (`orders/rtpa.html`):**
  - Implemented WAI-ARIA roving `tabindex` on dosage regimen radio buttons (`tabindex="0"` on active, `-1` on inactive).
  - Added full 4-way arrow key navigation (↑, ↓, ←, →) with wrap-around support.
  - Reset roving tabindex on Form Clear.
- **Clinical Safety Max Dose Micro-Badge (`orders/rtpa.html`, `orders/rtpa-v2.html`):**
  - Added real-time micro-badge `⚠ Max dose capped` appearing immediately when patient weight reaches or exceeds the clinical ceiling dose.
  - In v2, placed adjacent to `TOTAL DOSE` with soft clinical red alert styling (`#fef2f2`, `#b91c1c`, `#fecaca`, AAA contrast 7.44:1).
  - Added smooth fade-in animations (`0.15s ease-out`) for micro-badge and HUD values without flicker during continuous weight entry.
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v114` (`11/09/2569`).

## [3.1.3] — 2026-09-05

### Stroke Fast Track Print Layout & Sticker Box Calibration

- **Compacted Patient Sticker Box (`shared/print.css`, `shared/components.js`):**
  - Reduced print sticker box dimensions to `48mm × 16mm` (screen `170px × 46px`) and container margin to `2px`.
  - Calibrated order grid table row spacers to symmetrical `height: 11.5em` in both row 1 and row 2 in `orders/rtpa.html` and `orders/rtpa-v2.html`.
  - Guarantees strict 1-page A4 print fit without overflowing the patient sticker box to a second page.
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v99` (`05/09/2569`).

## [3.1.2] — 2026-09-05

### Stroke Fast Track Precision & Clinical Safety Refinement

- **IEEE 754 Floating-Point Precision Fix (`shared/stroke-engine.js`, `tests/stroke-engine.test.js`):**
  - Added `+ 1e-9` epsilon to `Math.floor((idealPush + 1e-9) * 10) / 10` in `calcRtpaDose`, eliminating binary float truncation error at 60 kg (5.4 mg bolus) and 30 kg (2.7 mg bolus) under 0.6 mg/kg regimen.
- **Conjunctive Blood Pressure Safety Target (`orders/rtpa.html`, `orders/rtpa-v2.html`):**
  - Updated Nicardipine order target to conjunctive `keep SBP < 180 mmHg and DBP < 105 mmHg` (replacing ambiguous `or`).
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v98` (`05/09/2569`).

## [3.1.1] — 2026-09-05

### Stroke Fast Track V1 & V2 Clinical Remediation & Guideline Alignment

- **Nicardipine Titration Max Cap (`orders/rtpa.html`, `orders/rtpa-v2.html`, `tests/rtpa-remediation.test.js`):**
  - Explicitly specified maximum dose `(max 75 ml/hr หรือ 15 mg/hr)` in continuation order for post-lysis blood pressure management while maintaining hospital-standard `titrate ทีละ 10 ml/hr ทุก 5-15 min`.
- **Serial DTX Target Update (`orders/rtpa.html`, `orders/rtpa-v2.html`, `tests/rtpa-remediation.test.js`):**
  - Updated target glucose to `140 – 180 mg/dL` per 2026 AHA/ASA Guidelines to avoid intensive control (80–130 mg/dL) hypoglycemia hazards, with prompt correction for hypoglycemia (< 60 mg/dL).
- **Document Page 3 Header & HTML Nesting (`orders/rtpa.html`, `orders/rtpa-v2.html`, `tests/rtpa-remediation.test.js`):**
  - Renamed page 3 English title to `Timeline and Pre-evaluation Protocol for IV rt-PA` to match content.
  - Wrapped child `<ul>` list properly inside `<li>Record BP ระหว่างให้ rt-PA...</li>` for W3C compliance.
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v97` (`05/09/2569`).

## [3.1.0] — 2026-09-04

### Stroke Fast Track Authentic Print Header & Symmetrical UI Alignment

- **Authentic Stroke Fast Track Print Header (`shared/components.js`, `shared/print.css`, `orders/rtpa.html`, `orders/rtpa-v2.html`):**
  - Added `ED_COMPONENTS.injectStrokeHeader()` with hospital logo top-left (no sub-text) and centered titles (`Standing order for <Drug> Stroke fast track` / `Maharat Nakhon Ratchasima Hospital`).
  - Removed `Department: ... | Ward: ...` from stroke order print layout.
  - Dynamically switches drug title in V2 between `Alteplase` and `Tenecteplase` based on selected regimen.
- **Minimalist & Symmetrical UI Layout (`orders/rtpa.html`, `orders/rtpa-v2.html`):**
  - Removed section headings `1. ข้อมูลผู้ป่วย`, `2. เลือกขนาดยา (Dosage Regimen)`, and `3. ตรวจสอบและพิมพ์ใบสั่งยา` for a clean minimalist aesthetic.
  - Symmetrically calibrated 2-column input grid with mathematical vertical alignment between left inputs and right regimen selection buttons.
  - Consolidated blank order actions into a single row with 3/4 width `🖨️ ใบสั่งยาเปล่า (Blank Order)` (green `#28a745`) and 1/4 width `🖨️ NIHSS เปล่า` (deep teal `#0e7490`).
  - Re-styled `ล้างข้อมูล (Clear)` as a full-width high-contrast solid red button (`#dc3545`).
- **Stroke V2 Demographics, Dose Selector & Live HUD Compact Layout (`orders/rtpa-v2.html`, `tests/v2-worksheets.test.js`):**
  - Aligned Hospital Number (HN), Weight (kg), and "บันทึกเวลาปัจจุบัน" checkbox into a unified single row (`grid-template-columns: 1fr 1fr auto`) with precise vertical alignment (`height: 40px`).
  - Streamlined regimen selector cards with reduced compact padding (`10px 14px`, `gap: 3px`) and wrapped parenthesis clinical details (administration mode & breakdown) to a new line below max dose for enhanced readability.
  - Compacted live dose HUD preview box (`.dose-hud`) with streamlined padding (`10px 16px`, `margin-bottom: 16px`), tightened gaps (`12px`), and calibrated typography (`font-size: 1.45em` for metric values, `11px` uppercase labels) for a sleek, cohesive clinical display.
  - Added responsive fallback for viewport widths under 600px.
- **Stroke V2 Tenecteplase Order Formatting (`orders/rtpa-v2.html`, `tests/v2-worksheets.test.js`):**
  - Removed redundant leading dash prefixes from Tenecteplase (TNK) one-day print order list items (`ฉีดทาง IV push...`, `ไม่ต้องต่อ IV drip`) to eliminate duplicate bullets in print output.
- **Service Worker & Cache Bump (`service-worker.js`):**
  - Bumped offline PWA cache to `er-hub-v94` (`04/09/2569`).

## [3.0.0] — 2026-08-28

### Architecture Modernization, Font Self-Hosting & AHA/ASA 2026 Stroke TNK

- **Self-Hosted WOFF2 Fonts (`shared/fonts/`, `shared/base.css`, `service-worker.js`, `tests/pwa-assets.test.js`):**
  - Self-hosted 16 WOFF2 subset font files (Sarabun, Inter Tight, JetBrains Mono) totaling ~328 KB.
  - Eliminated 71 fragile external Google Fonts CDN URLs from `service-worker.js` and removed external `<link>` tags across all 27 HTML pages for offline font availability after successful precaching.
- **Service Worker Modernization (`service-worker.js`, `shared/components.js`):**
  - Added Navigation Preload in `activate` event for parallel network+SW processing, reducing navigation latency by up to 300ms.
  - Added Service Worker Static Routing API (Chromium 123+) progressive enhancement for declarative asset caching.
  - Added `ensurePersistentStorage()` helper to request durable storage, reducing eviction risk of clinical cache during long offline periods.
  - Bumped offline cache version to `er-hub-v91` (`28/08/2569`).
- **Security Hardening (CSP & Referrer Policy) (All 31 HTML files):**
  - Added Content Security Policy (CSP) hardening and `<meta name="referrer" content="no-referrer">` meta tags to all 31 HTML pages.
- **AHA/ASA 2026 Stroke Guideline Tenecteplase (TNK) Option (`orders/rtpa-v2.html`, `tests/v2-worksheets.test.js`):**
  - Added Tenecteplase / TNK 0.25 mg/kg (max 25 mg / 5 mL single IV bolus in 5-10s) as an option in the V2 stroke worksheet while retaining Alteplase 0.9 mg/kg as primary/default.
  - Dynamic HUD and printout generation for both Alteplase (push + drip) and Tenecteplase (single bolus push, no drip).
  - Added comprehensive automated DOM tests in `tests/v2-worksheets.test.js`.
- **Modern CSS & PWA Enhancements (`shared/base.css`, `tools/er-note/er-note.css`, `index.html`, `manifest.json`):**
  - Added Speculation Rules API to `index.html` for instant page prerendering on hover/pointerdown.
  - Added `field-sizing: content` (Baseline 2026) to ER Note textareas for natural expansion.
  - Standardized `.btn` to minimum 48px height with `touch-action: manipulation` for WCAG 2.2 compliance.
  - Added `scroll-padding-top: 72px` and `scroll-padding-bottom: 80px` to prevent sticky navigation overlap on focus.
  - Added `display_override: ["window-controls-overlay", "standalone"]` to `manifest.json`.

## [2.17.0] — 2026-08-27

### UI/UX Modernization 2026 & Clinical Workflow Enhancements
- **Cross-Document View Transitions (Baseline 2024–2026) (`shared/base.css`, `tools/er-note/er-note.css`):**
  - Integrated `@view-transition { navigation: auto; }` with subtle `vt-fade-in` / `vt-fade-out` page navigation animations and full `@media (prefers-reduced-motion: reduce)` accessibility overrides.
- **Top-Layer Physics & Modern Discrete Transitions (`shared/base.css`):**
  - Modernized `<dialog>` and `[popover]` modals using `@starting-style`, `transition-behavior: allow-discrete`, and `overlay` for seamless popover/dialog animations.
- **Dynamic Container Queries & Subgrid (`shared/base.css`):**
  - Added `container-type: inline-size` across core UI containers (`.container`, `.form-container`, `.result-box`, `.patient-section`, `.calc-card`, `.regimen-selector`) with responsive `@container (max-width: 540px)` adaptive layouts and CSS Subgrid support.
- **Drip Calculator Interactive Dual-Rate Visualizer (`tools/drip-calculator.html`, `shared/calc-engine.js`):**
  - Added `calcDropRate` and `calcDropIntervalSeconds` mathematical functions supporting Micro (60 gtt/mL), Macro (20 gtt/mL), and Blood (15 gtt/mL) infusion sets.
  - Added Dual-Rate visualizer card with real-time drop cadence pulsing dot indicator (`s / drop`) and updated Verify Before Print card.
- **Clinical Score & Risk Hub Search Navigation (`tools/score-hub.html`):**
  - Added `#score-search` instant search engine supporting English and Thai clinical keywords (AWS, NEWS2, MEWS, SIRS, ABCD2, HEART, GRACE, Wells, Geneva, PERC, Empiric Abx) with auto-tab switching and smooth scroll navigation.
  - Made `.tab-bar` horizontally scrollable on mobile screens with hidden scrollbars for touch ergonomics.
- **PWA Service Worker Update (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v90` (`27/08/2569`).

## [2.16.0] — 2026-08-27

### UI Bug Fixes & Accessibility Layout Hardening
- **Accessible Skip-Link & Print Hiding (`shared/components.js`, `tools/Urgent-Clinic-Home-Medication.html`, `tools/er-note/er-note.css`, `shared/print.css`):**
  - Encapsulated `.skip-link` styles inside `shared/components.js` with dynamic stylesheet injection to ensure it is visually hidden offscreen on all pages without depending on external stylesheets.
  - Added explicit `@media print` rules (`display: none !important`) across `components.js`, `print.css`, `er-note.css`, and `Urgent-Clinic-Home-Medication.html` to eliminate "Skip to content" text from appearing in printouts.
  - Linked `#main-content` target landmark on `Urgent-Clinic-Home-Medication.html`.
- **NIHSS V2 Stroke Scale Header & Column Alignment (`tools/nihss-v2.html`):**
  - Expanded post-1h assessment column (`.col-chk-post1h` to 14% width, adjusted table distribution to 26% / 38% / 11% / 14% / 11%).
  - Wrapped header lines with `nowrap` spans to ensure a clean 2-line layout: Line 1: `หลังให้ยา 1 ชม.`, Line 2: `(Post 1h)`.
- **PWA Service Worker Update (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v89` (`27/08/2569`).

## [2.15.0] — 2026-08-26

### Clinical Guidance & Resuscitation Enhancements (BPaL/BPaLM, Patient Modes, SSC 2026)
- **TB Weight-Based Dosing Calculator (`tools/tb-calculator.html`):**
  - Added **MDR/RR-TB BPaL / BPaLM** (WHO 2025/2026 6-month all-oral regimen) support with Bedaquiline, Pretomanid, Linezolid, and Moxifloxacin dosing tables.
  - Added dedicated result card, ECG safety monitoring warning, and EMR HIS clinical note generator integration.
- **Resuscitation Assistant & Timer (`tools/resus-timer.html`):**
  - Added header **Patient Mode selector** (`Adult`, `Pediatric`, `Infant`) with real-time dynamic guidance updates.
  - Integrated PALS / AHA 2025/2026 guidance: 2-thumb-encircling compressions & 1.5-inch depth for infants, 2-inch depth for children, 15:2 ratio (2 rescuers) for pediatric/infant CPR, and updated respiratory arrest ventilation rates.
- **Clinical Score & Risk Hub (`tools/score-hub.html`):**
  - Updated Sepsis 1-Hour Bundle with Surviving Sepsis Campaign (SSC) 2026 clinical guidelines: cautious 30 mL/kg fluid administration in elderly/CHF, target MAP 60–65 mmHg in patients $\ge 65$ years old on Norepinephrine, and Active Fluid Removal (De-resuscitation) after shock resolution.
- **PWA Service Worker Update (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v87` (`26/08/2569`).
- **Contract & Architecture Documentation (`CONTEXT.md`, `ARCHITECTURE.md`):**
  - Added ADR-33 documenting clinical guidance updates and verified test coverage (372/372 passing tests).

## [2.14.0] — 2026-08-25

### Clinical Tools Sequential Realignment & Priority Numbering
- **Portal Hub Reorganization (`index.html`):**
  - Reordered active clinical tools into a unified, sequential list according to emergency acuity:
    - **T1:** IV Infusion Drip Calculator (`tools/drip-calculator.html`)
    - **T2:** NIHSS Score Sheet (`tools/nihss.html` / `tools/nihss-v2.html`)
    - **T3:** Electrolyte & Acid-Base Hub (`tools/electrolyte-hub.html`, previously T11)
    - **T4:** Burn Management & Resuscitation Hub (`tools/burn-manager.html`, previously T10)
    - **T5:** TB Weight-Based Dosing Calculator (`tools/tb-calculator.html`, previously T6)
    - **T6:** MgSO4 Calculator (`tools/mgso4-calculator.html`, previously T7)
    - **T7:** Urgent Clinic Home Medication (`tools/Urgent-Clinic-Home-Medication.html`, previously T3)
    - **T8:** Clinical Score & Risk Hub (`tools/score-hub.html`, previously T5)
  - Reordered and renumbered prototype tools:
    - **T9:** ER NOTE Tool (`tools/er-note/index.html`, previously T4)
    - **T10:** RSI Checklist (`tools/rsi-checklist.html`, previously T8)
    - **T11:** Resuscitation Timer (`tools/resus-timer.html`, previously T9)
- **PWA Service Worker Update (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v86` (`25/08/2569`).
- **Contract & Architecture Documentation (`CONTEXT.md`, `ARCHITECTURE.md`):**
  - Added ADR-32 and synchronized active/prototype classification contracts.

## [2.13.0] — 2026-08-24

### Deep Clinical Audit & Production Promotion (T7, T10, T11 Active Release)
- **Production Active Promotion (`index.html`):**
  - Completed deep clinical and codebase audit of **T7** (Obstetric $\text{MgSO}_4$ Calculator), **T10** (Burn Management & Resuscitation Hub), and **T11** (Electrolyte & Acid-Base Hub).
  - Promoted `T7`, `T10`, and `T11` from the collapsible Prototype section to the main **Active Tools** list in `index.html` with status badges set to `ACTIVE`.
  - Maintained zero dead CSS classes and 100% DOM element ID integrity.
- **PWA Service Worker Update (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v85` (`24/08/2569`) with all production assets precached.
- **Contract & Architecture Documentation (`CONTEXT.md`, `ARCHITECTURE.md`):**
  - Added ADR-31 documenting the clinical audit criteria, safety gates, and production promotion.

## [2.12.0] — 2026-08-24

### Electrolyte & Acid-Base Suite 2026 Overhaul & UI Polish
- **Electrolyte Hub (`tools/electrolyte-hub.html`):**
  - **Clean Initial Demographics & Labs State:** Defaulted all patient demographic inputs (`HN`, `Wt`, `Age`) and Telemetry indicators (`TBW`, `Renal`, `Albumin`) to clean empty states (`--`) with no placeholder hints, matching the empty lab flowsheet concept.
  - **Adjusted Default Target $\text{HCO}_3^-$ to $15\text{ mEq/L}$:** Updated initial Target $\text{HCO}_3^-$ input from $18$ to $15\text{ mEq/L}$ to align with conservative initial resuscitation safety margins and prevent post-resuscitation overshoot alkalosis.
  - **Unified Patient & Quick Lab Command Board:** Embedded the entire **Quick Lab Flowsheet** directly inline below the patient demographics header (eliminating the modal popup), providing a seamless 3-panel dashboard (`Chem-8`, `ABG/Minerals`, `Osmolality & Urine Profile`) with instant two-way live reactivity across all 6 tabs.
  - **Clean Initial State & Dynamic Range Highlighting:** Defaulted all lab input fields to clean empty strings without phantom numbers or placeholder hints. Added real-time physiological range coloring (`.lab-low` soft sky blue, `.lab-normal` soft emerald green, `.lab-high` soft rose red) with instant feedback across the entire suite.
  - Added 1-tap template actions: `↺ Normal Labs` (populates standard normal physiological values and greens all inputs) and `🧹 Clear` (resets all lab fields to clean neutral state).
  - Added collapsible panel toggle (`▲ / ▼ Flowsheet`).
  - Added bedside 1-tap quick preset chips for critical electrolyte values.
  - Added explicit **Administration Route switch** (`Peripheral IV` vs `Central Line`) for Potassium drip calculations with clinical safety enforcement.
  - Implemented **Fractional Excretions Suite** in Tab 5 ($\text{FE}_{\text{Na}}$, $\text{FE}_{\text{Urea}}$, $\text{FE}_{\text{Urate}}$, $\text{CCCR}$) with two-way link to diagnostic decision workup.
  - Added interactive Calcium Disorder diagnostic wizard connected to `evaluateCalciumWorkup`.
  - Added smart sparse HIS clinical note generator with Zero-PHI compliance and toast copy feedback.
  - Added dedicated A4 Doctor's Order Print Worksheet layout (`#print-worksheet-area`) with hospital header, sticker area, 4-column order prescription table, and physician signature block.
- **Electrolyte Engine (`shared/electrolyte-engine.js`):**
  - Fixed `calcPhosphateRepletion` hyperphosphatemia bug and properly evaluated $[\text{Ca} \times \text{PO}_4]$ precipitation risk gate ($\ge 55\text{ mg}^2/\text{dL}^2$).
  - Enhanced `evaluateCalcium` with dual status output and pseudohypocalcemia detection.
  - Verified eGFR dose reduction for Magnesium repletion.
- **Automated Tests (`tests/electrolyte-engine.test.js`):**
  - Updated and expanded unit tests covering new engine capabilities (20/20 green).
- **PWA Cache (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v78` (`24/08/2569`).

## [2.11.2] — 2026-08-23

### NIHSS V2 Blank Cell Placeholder & Service Worker Update
- **NIHSS V2 Worksheet (`tools/nihss-v2.html`):**
  - Updated unselected score placeholder in all 45 select dropdowns from `--` to an empty string (`<option value=""></option>`), ensuring clean blank table cells when no score is selected or when printing blank worksheets.
- **Automated Test Coverage (`tests/v2-worksheets.test.js`):**
  - Added assertion verifying all 45 score select elements default to blank empty string options (345/345 tests green).
- **PWA Cache (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v71` (`23/08/2569`).

## [2.11.1] — 2026-08-23

### Clinical Text Audit & Typo Corrections
- **Informed Consent Form (`orders/rtpa.html`, `orders/rtpa-v2.html`):**
  - Removed erroneous phrase `อย่ายินยอม` in legal consent section (`...และจะไม่เรียกร้องหรือฟ้องร้องเพื่อดำเนินคดีกับบุคลากรและส่วนราชการต้นสังกัดของโรงพยาบาลมหาราชนครราชสีมาแต่อย่างใด`).
- **NSTEMI Worksheets (`orders/nstemi.html`, `orders/nstemi-v2.html`):**
  - Corrected spelling of `O2 canula` to `O2 cannula`.
- **Drug Master Data (`shared/drug-data.js`):**
  - Corrected Nitroglycerin Tall Man displayName from `NITROglycerine` to standard `NITROglycerin`.
- **Thai Transliteration Normalization (`shared/components.js`, `orders/antivenom.html`, `orders/nstemi.html`, `orders/rtpa.html`, `orders/rtpa-v2.html`):**
  - Standardized `ติดสติ๊กเกอร์` to Royal Institute standard `ติดสติกเกอร์`.

## [2.11.0] — 2026-08-23

### Interactive 3D Flip Cards for V1/V2 Protocols & Tools (ADR-28)
- **Portal Hub (`index.html`):**
  - **Consolidated Dual-Version Cards:** Merged duplicate V1 and V2 rows for rt-PA (`01`), NSTEMI (`02`), NIHSS (`T2`), and Antivenom (`06`) into unified interactive 3D flip cards (`.flip-card-container`).
  - **Default V1 State:** All flippable cards initialize in **V1 (Classic)** state on page load and refresh by default.
  - **Tactile Braun Version Switch:** Added tactile `.version-flip-btn` (`↺ V2` / `↺ V1`) providing a 520ms `rotateY(180deg)` flip animation (`cubic-bezier(0.2, 0.8, 0.2, 1)`) on click without following the card link. Clicking the card body navigates directly to the active version.
  - **Full Accessibility & Semantic HTML:** Eliminated nested interactive elements using `.order-link-cover` overlays, synchronized dynamic `aria-hidden` (`false` front / `true` back) and `aria-pressed` states across faces, and ensured focus shifting with instant non-animated switching under `@media (prefers-reduced-motion: reduce)`.
  - **Safe 3D Tilt:** Scoped mouse tilt effect to standalone cards to prevent transform conflicts with the flip animation.
- **NSTEMI V2 Worksheet (`orders/nstemi-v2.html`):**
  - **Score Breakdown Roman Numerals:** Standardized Killip Class in GRACE breakdown table to display Roman numerals (`Class I`–`Class IV`) matching the print order sheet.
- **Automated Test Coverage (`tests/`):**
  - Added `tests/index-flip-cards.test.js` validating 4 flip card containers, default V1 state, front/back URL correctness, `aria-hidden`, `aria-pressed`, and keyboard accessibility.
  - Consolidated Service Worker Google Fonts precache validation into `tests/pwa-assets.test.js`, keeping `tests/v2-worksheets.test.js` strictly focused on clinical worksheet DOM behavior (344 tests passing across 62 suites, 100% green).
- **PWA Cache (`service-worker.js`):**
  - Bumped offline cache version to `er-hub-v70` (`23/08/2569`).

## [2.10.0] — 2026-08-21

### UI Simplification, Image Pruning & Direct % TBSA State Hardening
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **UI Simplification & Cognitive Load Reduction:** Section 1 (Hero Fluid Resuscitation) is now expanded (`open`) by default for immediate emergency resuscitation calculations on page load. Cleaned inline event handlers and replaced with unified JS event delegation.
  - **Figure Pruning:** Removed redundant textbook figures ATLS Fig 9-3 (`burn-depth-atls.png`) and Fig 9-2 (`rule-of-nines-atls.png`) from Section 2, retaining only focused ATLS Fig 9-1 airway compromise photo in a compact container.
  - **Direct % TBSA & `+1% Palm` Persistence:** Fixed bug where direct numerical % TBSA and `+1% Palm` additions reverted on patient weight/age change by introducing an explicit `isDirectMode` state flag.
  - **Ghost Badge Tag Cleanup:** In Direct Entry mode, properly hides empty 1st & 3rd degree badge containers (`display: none`) to eliminate gray rectangular artifacts.
  - **EMR Note Pediatric Maintenance:** Included Holliday-Segar pediatric maintenance fluid order ($D_5LR$ with hourly infusion rate) in the copied EMR clinical note when patient weight $\le 30$ kg.
  - **Formatting Precision:** Cleaned `estimateCOClearanceTime()` string formatting to eliminate trailing whitespace.
- **Automated Test Coverage (`tests/burn-engine.test.js`):**
  - Added Suite 28 verifying default open state, Direct Entry persistence, badge display toggling, and pediatric EMR note generation (324 tests passing across 59 suites, 100% green).
- **PWA Cache (`service-worker.js`):**
  - Removed pruned burn images from static asset cache and bumped cache version to `er-hub-v66` (`21/08/2569`).

## [2.9.0] — 2026-08-21

### Major Hardening & Feature Enhancement (Burn Event Decoupling, Anatomical Presets, Toxicology & ATLS 11th Cyanide Scoring)
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **Critical Event Decoupling & Pointer Safety:** Resolved pointerdown/click collision and unpainting race condition on SVG body parts. Seamless support for both single-click toggling and mouse/touch drag-to-paint across all viewports.
  - **Direct TBSA State Synchronization:** Fixed ghosting bug when unpainting all regions to 0% TBSA so direct numerical input cleanly updates to 0.0%.
  - **Rapid Anatomical Region Presets:** Added quick one-click preset buttons (`ทั้งศีรษะ 7%`, `ลำตัวหน้า 13%`, `หลัง/ก้น 13%`, `แขนขวา 9.5%`, `แขนซ้าย 9.5%`, `ขาทั้งสองข้าง 36%`) above the body painter for lightning-fast resuscitation documentation.
  - **Dynamic $COHb$ Elimination Half-life Estimator:** Added dynamic clearance calculation across 4 oxygen delivery modalities (Room Air 21% T½ ~300m, 100% NRB Mask T½ ~60m, 100% ETT T½ ~45m, HBO 3.0 ATA T½ ~23m) estimating time required to reach safe target ($COHb < 5\%$).
  - **ATLS 11th Presumptive Cyanide Toxicity Triad Scoring:** Added interactive checklist and clinical alert badge for early empiric Hydroxocobalamin (Cyanokit) in ED based on enclosed-space fire, GCS < 10 / LOC / CPR, unexplained shock, serum lactate $\ge 8\text{--}10\text{ mmol/L}$, and $COHb > 10\%$ (ATLS 11th Chapter 9 p. 137).
  - **Clinical Engine Hardening:** Corrected shock titration min rate range to $+20\%\text{--}30\%$ (`adjustedRateMin = rate * 1.20`) per ATLS 11th p. 138–139 and guarded zero-weight pediatric maintenance dextrose requirement (`wt > 0 && wt <= 30.0`).
- **Automated Test Coverage (`tests/burn-engine.test.js`):**
  - Added 5 new test suites (Suites 23 to 27, 79 burn engine tests total, 320 total repository tests passing with 0 failures, 100% green).
- **PWA Cache (`service-worker.js`):**
  - Bumped cache version to `er-hub-v64` (`21/08/2569`).

## [2.8.0] — 2026-08-21

### Major UX & Architectural Overhaul (Burn Tool Layout Restructuring, Pediatric Body Model & Paintbrush)
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **Hero Section Layout Restructure:** Replaced 2-column grid with a full-width stacked layout. The **IV Fluid Resuscitation Schedule** is now the prominent **Hero Section** at the top with enlarged `2.2rem` rate numbers.
  - **Full-Width TBSA Summary Banner:** Compact sticky banner with dynamic severity color transitions (Minor `#0f172a`, Moderate `#78350f`, Major `#9a3412`, Critical `#7f1d1d`), direct numerical % TBSA entry, and a smooth quick-link button (`#link-to-painter`) to the body painter.
  - **Interactive Drag-to-Paint Body Painter (Moved to Bottom):** Relocated the SVG body painter to the bottom of the page with support for both click-to-paint and continuous pointer/mouse drag-to-paint across body parts.
  - **Dynamic 6-Column Lund-Browder Pediatric Model Scaling:** SVG body parts visually scale proportions according to age bracket (`model-col-0` infant to `model-col-adult`) with larger head and shorter limbs for younger patients.
  - **Live % BSA Overlays:** Added real-time text percentage overlays on all SVG anatomical regions dynamically updating with the selected age bracket.
  - **Engine Helper:** Exported `getRegionPercentages(ageColumn)` in `shared/burn-engine.js`.
- **Automated Test Coverage (`tests/burn-engine.test.js`, `tests/dead-css-guard.test.js`):**
  - Expanded test suites to 68 tests across 23 suites covering `getRegionPercentages`, pediatric model scaling, dynamic labels, and dead CSS validation (309 total tests passing across 53 suites, 100% green).
- **PWA Cache (`service-worker.js`):**
  - Bumped cache version to `er-hub-v63` (`21/08/2569`).

## [2.7.3] — 2026-08-21

### Enhanced & Hardened (Shock Resuscitation 8h & 24h Total Fluid Volume Synchronization)
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **Dynamic Shock Volume Totals:** When **ภาวะช็อก/ความดันตก (Shock)** is active, the first 8-hour target and total 24-hour projected volumes in both **Modified Brooke** and **Classic Parkland** formula cards dynamically compute and reflect the total shock fluid plan ($+\text{Bolus volume } 10\text{--}20\text{ mL/kg} + \text{Projected Infusion at } +25\%\text{ rate}$).
  - **Mini-Stat Shock Labels:** Automatically toggles mini-stat labels to *"ยอด 8 ชม. แรก (รวม Bolus)"* and *"ยอดรวม 24 ชม. (แผนกู้ชีพ)"*.
  - **Invalid Wt/TBSA Early-Return Hardening:** Ensured all calculation baseline and shock properties are completely initialized even on empty initial inputs.
- **Automated Test Coverage (`tests/burn-engine.test.js`):**
  - Added mathematical assertions for 8h and 24h shock volume totals and verified DOM label updates (304 tests passing across 51 suites, 100% green).
- **PWA Cache (`service-worker.js`):**
  - Bumped cache version to `er-hub-v62` (`21/08/2569`).

## [2.7.2] — 2026-08-20

### Enhanced & Unified (Formula Card Direct Shock-Adjusted Rate Sync & Direct Entry Persistence)
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **Single Source of Truth for Shock Rate:** When **ภาวะช็อก/ความดันตก (Shock)** is active, the primary hero rate boxes on the main formula cards (**Modified Brooke** & **Classic Parkland**) directly update to the shock-adjusted rate ($+25\%$) with alert badges (`🚨 Shock +25%`), alert red styling, and clear baseline breakdown, eliminating competing numbers.
  - **Titration Box Streamlining:** Refactored UO Titration box message to confirm that the main formula rates above have been automatically adjusted to the active shock resuscitation rate.
  - **Direct Entry Persistence:** Fixed `recalculateAll` to preserve direct % TBSA entry value when adjusting weight, elapsed hours, or shock toggles without SVG painting.
- **Automated Test Coverage (`tests/burn-engine.test.js`):**
  - Added assertions for `isHypotensive` in `calculateFluidRequirements` and verified DOM hero rate shock adjustment and badge rendering (304 tests passing across 51 suites, 100% green).
- **PWA Cache (`service-worker.js`):**
  - Bumped cache version to `er-hub-v61` (`20/08/2569`).

## [2.7.1] — 2026-08-20

### Enhanced & Hardened (Burn Hub Shock Bolus Selector, Airway Pearls & Audit Fixes)
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **Interactive Shock / Hypotension Fluid Bolus (ATLS 11th & Tintinalli):** Added real-time bolus dose selector (`10 mL/kg`, `15 mL/kg`, `20 mL/kg`) with dynamic volume computation (e.g., 1,400 mL for 70 kg at 20 mL/kg) and +20–30% ongoing infusion adjustment.
  - **Dynamic Post-8h Catch-up Schedule:** Added `isPost8h` state and dynamic schedule header labeling (*"อัตราชดเชยหลัง 8 ชม. (Remaining Catch-up Rate)"*) when patient presents $\ge 8$ hours post-burn.
  - **Strict Pediatric Maintenance Boundary (ATLS Table 9-1):** Aligned D5LR dextrose maintenance indication strictly to children $\le 30\text{ kg}$.
  - **Direct Entry ABA Referral Sync:** Fixed direct % TBSA entry to immediately sync with ABA 10% TBSA criteria and 3rd-degree burn tracking.
  - **Airway & Drug Safety Pearls:** Added clinical guidance banner for adult ETT size ($\ge 7.5\text{--}8.0\text{ mm}$) and Succinylcholine contraindication $>24\text{h}$ post-burn (Lethal Hyperkalemia risk).
  - **Lund & Browder Nomogram Breakdown Card:** Added dynamic age proportion reference under body painter.
  - **Dead CSS & Whitespace Cleanup:** Purged unreferenced CSS variables in `:root` and formatted markup.
- **Automated Test Coverage (`tests/burn-engine.test.js`):**
  - Expanded test suite to 61 tests across 20 suites covering customizable shock bolus, post-8h schedule, strict $\le 30\text{ kg}$ maintenance boundary, and interactive DOM buttons (302 total tests passing across 32 suites with 100% green pass rate).
- **PWA Cache (`service-worker.js`):**
  - Bumped cache version to `er-hub-v60` (`20/08/2569`).

## [2.7.0] — 2026-08-20

### Added & Hardened (T10 Burn Management & Resuscitation Hub — ATLS 11th / ABA 2023)
- **Burn Management Hub (`tools/burn-manager.html`, `shared/burn-engine.js`):**
  - **Lund & Browder Dynamic Nomogram:** Pure 6-age-column calculation engine across 32 anatomical sub-regions with strict sum-to-100% mathematical invariant. Real-time SVG interactive body painter + direct % TBSA input override.
  - **1st Degree Burn Exclusion:** Explicitly tracks superficial burns visually while strictly excluding them from resuscitative fluid calculations per ATLS 11th Box 9-1.
  - **Dual Resuscitation Schedules:** Side-by-side comparison of **Modified Brooke / ATLS 11th (2 mL/kg/%)** consensus recommendation vs **Classic Parkland (4 mL/kg/%)** with 8h/16h breakdown, prehospital fluid deduction, and elapsed time adjustment.
  - **Pediatric Maintenance Fluid:** Integrated Holliday-Segar (4-2-1 Rule) D5LR/D5 0.45% NaCl infusion rate for children $\le 30$ kg.
  - **EMS Prehospital Initial Rate:** Dynamic display of age-based initial crystalloid rates (125/250/500 mL/hr) per ATLS Table 8-3.
  - **Urine Output & Shock Titration:** Real-time feedback and hourly rate adjustment ($\pm 10\text{--}30\%$) based on measured UO ($0.5\text{--}1.0$ mL/kg/hr for adults, $1.0\text{--}2.0$ mL/kg/hr for pediatrics/pigmenturia) and $10\text{--}20$ mL/kg warm crystalloid bolus recommendations for hypotensive burn shock.
  - **Inhalation Injury Decision Matrix:** 11-point risk checklist (stridor, hoarseness, deep facial/perioral burns, carbonaceous sputum, circumferential neck burn, large burn $>40\%$ TBSA) providing definitive airway triage and ETT sizing guidance.
  - **Smoke Toxicology Module:**
    - **Carbon Monoxide (CO):** Half-life comparison across room air ($\sim 4\text{--}5$h), 100% $\text{O}_2$ ($40\text{--}80$ min), and HBO ($20\text{--}30$ min); severity grading; and 5-point interactive Hyperbaric Oxygen (HBO) indication evaluation ($\text{COHb} \ge 25\%$, $\ge 15\%$ pregnant, syncope, neuro deficit, cardiac ischemia, refractory acidosis).
    - **Cyanide (CN):** Weight-adjusted Hydroxocobalamin (Cyanokit) dosing ($70$ mg/kg up to $5$ g IV over 15 min), alternative Sodium Thiosulfate 25% dosing ($412.5$ mg/kg up to $12.5$ g IV), and toxicologic clinical pearls (nitrite contraindication).
  - **Circumferential Burns & ABA Referral:** Escharotomy incision reference diagrams (chest, extremities, digits) and dynamic 10-point American Burn Association (ABA 2023) transfer criteria with automated clinical state triggers.
- **Automated Test Coverage (`tests/burn-engine.test.js`):**
  - 48 automated test cases covering Lund-Browder invariants, fluid calculations, titration paths, toxicology dosing boundaries, and DOM integration (292 total tests passing across 32 test suites with zero failures).
- **PWA Cache (`service-worker.js`):**
  - Bumped cache version to `er-hub-v59` (`20/08/2569`) ensuring automatic client cache busting on deployment.

## [2.6.5] — 2026-08-19

### Enhanced & Reordered (Drip Calculator Layout & PWA Cache Bump)
- **IV Infusion Drip Calculator (`tools/drip-calculator.html`):**
  - Reordered `#verify-card` ("Verify Before Print" confirmation block) to the bottom of the calculation result container (`#result-container`), placing it below the recommendation guide and safety warnings for a cleaner clinical flow.
- **PWA Cache (`service-worker.js`, `ARCHITECTURE.md`, `DESIGN.md`):**
  - Bumped cache version to `er-hub-v52` (`19/08/2569`) ensuring automatic client cache busting on deployment.

## [2.6.4] — 2026-08-19

### Fixed & Hardened (Top Navigation Dynamic SW Version & Release Date Sync)
- **Top Navigation Version Color Alignment (`shared/base.css`, `shared/components.js`):**
  - Fixed dark/black text color bug on standing orders and tool pages by explicitly applying Braun White (`#F0EDE5`) to `.top-nav`, `.nav-right`, and `#nav-ver-display` in both `base.css` and `components.js`.
- **Dynamic Release Date Display (`service-worker.js`, `shared/components.js`, `index.html`):**
  - Added `CACHE_DATE` constant (`19/08/2569`) to `service-worker.js`.
  - Updated runtime version parser on portal (`index.html`) and worksheets (`shared/components.js`) to extract both `CACHE_VERSION` and `CACHE_DATE`, formatting the badge as `v51 · 19/08/2569`.
  - Persisted combined version and date string to `localStorage` (`er-hub-cached-version`) for cold-load offline resilience.
- **Automated Test Coverage (`tests/components.test.js`, `tests/dead-css-guard.test.js`):**
  - Added test assertions for explicit Braun White `#F0EDE5` (`rgb(240, 237, 229)`) text color and version+date display formatting.
  - Updated CSS selector dead-code guard to bypass shared `nav-right` rules (239 total tests passing across 30 suites).

## [2.6.3] — 2026-08-18

### Fixed & Hardened (Full Codebase 4-Week Audit & Resilience Improvements)
- **Antivenom Standing Order (`orders/antivenom.html`):**
  - Added optional chaining `?.value` to `horse-allergy` change listener, fixing unhandled `TypeError` when no option is selected.
- **Top Navigation Bar & Portal Status Indicator (`shared/components.js` & `index.html`):**
  - Refactored dynamic Service Worker version injection to write into dedicated `#nav-ver-text` span, preventing the `#online-status` network connectivity dot from being deleted.
- **NIHSS Scoring Tool (`tools/nihss.html`):**
  - Fixed hardcoded online GitHub Pages URL to relative path `../index.html`, ensuring 100% offline PWA compatibility.
- **RSI Checklist (`tools/rsi-checklist.html`):**
  - Fixed escaped `\\n` literals in copy note clipboard compiler to real newline breaks (`\n`).
- **Heparin Standing Order (`orders/heparin.html`):**
  - Removed duplicate `id="use-current-time"` checkbox from Column 1.
- **Sedation Standing Order (`orders/sedation.html`):**
  - Aligned `#fen-dose` input `max="3.0"` with clinical validation range.
- **Storage Resilience (`tools/er-note/er-note.js`, `tools/drip-calculator.html`, `tools/Urgent-Clinic-Home-Medication.html`):**
  - Wrapped `localStorage` and `sessionStorage` access in `try/catch` safety blocks to guarantee zero crashes in sandboxed iframes, private browsing, or opaque origins.
- **Calculation Engine Hardening (`shared/calc-engine.js`):**
  - Generalized `doseUnit.includes('/kg')` detection.
- **Automated Test Coverage (`tests/score-hub.test.js`, `tests/antivenom.test.js`):**
  - Added full test suites for Clinical Score Hub (10 calculators) and Antivenom Standing Order (238 total unit tests passing across 30 suites).
- **PWA Cache:** Bumped cache version to `er-hub-v51` in `service-worker.js`.

## [2.6.2] — 2026-08-17

### Fixed & Enhanced (Resuscitation Timer Drawer Bug Fix & Braun Theme Alignment)
- **Resuscitation Timer Drawers (`tools/resus-timer.html`):**
  - Fixed accordion drawer toggle issue where `toggleDrawer` ID string replacement produced invalid element IDs (`drug-guide-body` instead of `body-drug-guide`). Refactored to query child elements (`.drawer-body`, `.drawer-toggle-icon`) directly from the container drawer element.
  - Added accessibility attributes (`role="button"`, `tabindex="0"`, `aria-expanded="false/true"`) and keyboard navigation support (`Enter`/`Space`).
- **Braun Theme Alignment (`tools/resus-timer.html`):**
  - Overhauled theme to match `index.html` (warm cream paper background `--paper: #ebe7df`, deep charcoal ink `--ink: #1a1a1a`, graphite `--graphite: #4a4a4a`, hairline rules `--rule: #d8d4c8`, and Braun white `#F0EDE5`).
  - Redesigned main dashboard and action panels to use clean white surface cards with high-contrast emergency typography and large tabular digital LCD clocks.
  - Aligned sticky top-nav bar with the deep blue gradient (`#1e3c72` to `#2a5298`) and hospital branding.
- **PWA Cache:** Bumped cache version to `er-hub-v50` in `service-worker.js`.
- **Test Suite:** Added test assertions for theme tokens and drawer toggle accessibility in `tests/resus-timer-acls2025.test.js`.

## [2.6.1] — 2026-08-17

### Fixed & Enhanced (ACLS 2026 Resuscitation Hub & Prototype Alignment)
- **Portal Bug Fix (`index.html`):** Removed stray literal `\n` character in the tool list DOM around item T5.
- **Anaphylaxis Standing Order (`orders/anaphylaxis.html`):** Corrected Epinephrine IV drip calculation link path from `drip-calculator.html` to `../tools/drip-calculator.html`.
- **Prototype Classification:** Reclassified Anaphylaxis Standing Order (08), RSI Checklist (T8), and Resuscitation Timer (T9) under the **Prototype** collapsible section in `index.html` with `PROTOTYPE` badge status.
- **ACLS 2025/2026 Resuscitation Timer Overhaul (`tools/resus-timer.html`):**
  - Integrated **CPR Metronome 110 bpm** (within 100–120 bpm guideline range) with synthesized audio click and rhythmic visual pulse dot.
  - Enhanced **2-Minute CPR Cycle Alarm** with high-priority audio chime and visual strobe reminding the team to pause CPR (<10s), check rhythm/pulse, switch compressors, and monitor ETCO2.
  - Built dynamic **Epinephrine 3–5 min Interval Indicator** (Green 0–3m, Amber 3–5m due soon, Red flashing >5m overdue) with smart rhythm-based timing advice.
  - Added antiarrhythmic support with **Amiodarone** (300 mg → 150 mg) and **Lidocaine** (1–1.5 mg/kg → 0.5–0.75 mg/kg) tracking.
  - Added **Vector Change (AP Pads)** and **DSED** prompts for persisting/refractory VF (≥3 shocks).
  - Added **Special Resuscitation Drugs Quick-Log & Indications Guide**: detailed clinical guidance on when and how to administer Calcium Gluconate (Hyperkalemia/CCB toxicity), Sodium Bicarbonate (Acidosis/Hyperkalemia/TCA), Magnesium Sulfate (Torsades), Push-Dose Epinephrine (Peri-arrest shock), 20% Lipid Emulsion (LAST), and Naloxone (Opioids).
  - Added interactive **5 H's & 5 T's Checklist** and **Part 11 Post-ROSC Care Bundle** (SpO2 90–98%, MAP ≥ 65, 12-lead ECG, TTM 32–37.5°C ≥36h, EEG, Blood Sugar 140–180 mg/dL).
  - Implemented one-click **Copy EMR Progress Note** (standardized Thai/English format) and formatted A4 print sheet.
- **PWA Cache:** Bumped cache version to `er-hub-v49` in `service-worker.js`.
- **Test Suite:** Added `tests/resus-timer-acls2025.test.js` (total 362 tests passing across 72 test suites).

## [2.6.0] — 2026-08-17

### Added & Enhanced (ER Department Deep Audit & International Standards Aligned)
- **Anaphylaxis Standing Order (`orders/anaphylaxis.html`):**
  - Added new standing order (08 - ACTIVE) based on WAO/EAACI 2024 & ACEP 2024 guidelines.
  - Weight-based Epinephrine IM 1:1000 calculation (adult 0.3–0.5 mg, peds 0.01 mg/kg max 0.3 mg) with 3-dose repeat tracking and timestamps.
  - Second-line adjunct medication selection (IVF, H1/H2 blockers, Corticosteroids, Salbutamol) and auto-expanding Glucagon guidance for patients on Beta-blockers.
  - Standardized 5-column A4 print grid with patient sticker and hospital header.
- **RSI Checklist (`tools/rsi-checklist.html`):**
  - Added new high-risk procedure safety tool (T8 - ACTIVE).
  - Interactive SOAP-ME pre-intubation checklist and post-intubation / ventilator setting checklist.
  - Real-time weight-based dosing calculator for induction agents (Ketamine, Etomidate, Midazolam), paralytics (Succinylcholine, Rocuronium), and pre-treatment agents with safety contraindication alerts.
  - Automatic equipment sizing (ETT size/depth, blade, LMA, suction catheter) and IBW calculator.
  - One-click copy-to-clipboard for the clinical drug dosing summary.
- **Resuscitation Timer (`tools/resus-timer.html`):**
  - Added real-time cardiac arrest management timer (T9 - ACTIVE) with dark theme optimized for ER resuscitation room displays.
  - 2-minute cycle timer with visual flash and Web Audio API beep alert (880Hz square wave) with localStorage-persisted silence/mute toggle.
  - Interactive tracking for Rhythm checks (Shockable vs Non-Shockable), Defibrillation energy levels, Epinephrine (with auto q3–5m reminder), and Amiodarone (max 2 doses).
  - ROSC documentation with post-ROSC checklist and comprehensive printable code event timeline.
- **ISMP High-Alert Drug Safety & Tall-Man Lettering:**
  - Added `displayName` with ISMP Tall-Man lettering to all 12 HAD entries in `shared/drug-data.js` (e.g. `DOBUTamine`, `DOPamine`, `NORePINEPHrine`, `ePINEPHrine`, `fentaNYL`).
  - Rendered Tall-Man names across `tools/drip-calculator.html` dropdown, headings, and clinical guide cards.
  - Injected non-blocking "Verify Before Print" confirmation card in Drip Calculator showing calculation inputs, rates, concentrations, and safety ceilings.
  - Added unit test coverage in `tests/drug-data.test.js` (358 total tests passing).
- **Clinical Version Attribution Footer:**
  - Added standardized print-visible version and CPG guideline attribution footers across all 7 standing order worksheets (`orders/*.html`).
- **Accessibility & PWA Hardening (WCAG 2.2):**
  - Injected accessible "Skip to content" link into `shared/components.js` and styled in `shared/base.css`.
  - Added `@media (prefers-reduced-motion: reduce)` resets in `shared/base.css` and `index.html` (including disabling 3D card tilt).
  - Added `role="img"` and descriptive `aria-label`s to `.signal-dot` indicators in `index.html`.
  - Upgraded `manifest.json` with `id`, `categories`, and multi-size icon definitions, and added iOS PWA meta tags in `index.html`.
  - Integrated dynamic online/offline connectivity indicator dot in top navigation across `shared/components.js` and `index.html`.
- **Promotion to ACTIVE:**
  - Promoted Clinical Score & Risk Hub (`tools/score-hub.html`, T5) and TB Weight-Based Dosing Calculator (`tools/tb-calculator.html`, T6) from PROTOTYPE to ACTIVE in `index.html`.
- **Offline Cache Sync:**
  - Synchronized PWA offline cache version to `er-hub-v48` with new assets precached in `service-worker.js`.

## [2.5.4] — 2026-08-13

### Added & Enhanced (Departmental CPG Protocol Aligned)
- **OB Engine (`shared/ob-engine.js`) & MgSO4 Calculator (`tools/mgso4-calculator.html`):**
  - **Formula C Maintenance Drip:** Added Formula C (50% MgSO4 40 mL [20 g] in 5% D5W 1000 mL: 1 g/hr = 50 mL/hr, 2 g/hr = 100 mL/hr) to maintenance infusion grid.
  - **10% MgSO4 Direct IV Push Loading:** Added explicit instructions for 10% MgSO4 4–6 g (40–60 mL) slow IV push > 5 min.
  - **100 mL IV Bag Dilution Option (Tintinalli 9th):** Added 50% MgSO4 8 mL (4 g) diluted in D5W/0.9% NSS 100 mL IV bag with pump rate 216–324 mL/hr over 20–30 min as loading dose alternative.
  - **Recurrent Seizure Protocol:** Added 10% MgSO4 2–4 g (20–40 mL) slow IV push half-dose and 3rd line refractory seizure options (Diazepam 5 mg IV push, Phenytoin IV push).
- **Dynamic SW Version Sync (`shared/components.js`, `index.html`):**
  - Refactored `injectNavBar` to dynamically fetch `CACHE_VERSION` from `service-worker.js` at runtime, eliminating hardcoded version strings across all order and tool pages.
  - `index.html` top bar version badge now auto-syncs from service-worker.js with generic `'Offline'` fallback.
  - Fixed `tests/tb-calculator-ui.test.js` CACHE_VERSION assertion to use regex pattern instead of hardcoded version string.
  - Updated `ARCHITECTURE.md` `ob-engine.js` export list (8 functions + 10 constants).
  - Synchronized PWA offline cache version to `v47` across `service-worker.js`.

## [2.5.3] — 2026-08-13

### Added & Enhanced (Departmental CPG Protocol Aligned)
- **OB Engine (`shared/ob-engine.js`) & MgSO4 Calculator (`tools/mgso4-calculator.html`):**
  - **Nicardipine Antihypertensive Protocol:** Integrated Nicardipine IV Push (1–2 mL of 0.5 mg/mL q15–20m) and Continuous IV Drip (25–50 mL/hr of 0.1 mg/mL, titrate 2.5 mg/hr q15m up to max 15 mg/hr) targeting DBP 90–100 mmHg.
  - **Nicardipine Contraindications:** Documented specific contraindications (Cardiogenic shock, recent MI / acute unstable angina, severe aortic stenosis).
  - **Labour Room Nursing & Monitoring Care Orders Card:** Added explicit care guidelines card (Admit Labour Room, Absolute Bed Rest, Retain Foley's catheter, Record VS & UO q1h, DTR q2h, and departmental toxicity thresholds RR < 14, UO < 30 mL/hr, absent DTR).
  - Added unit test assertions in `tests/ob-engine.test.js` (351 tests passed).
  - Bumped PWA offline cache version to `v46` (`service-worker.js` and `index.html` synchronized).

## [2.5.2] — 2026-08-13

### Added & Enhanced (Clinical Safety Guidelines)
- **OB Engine (`shared/ob-engine.js`) & MgSO4 Calculator (`tools/mgso4-calculator.html`):**
  - **Absolute Contraindication Alert:** Added Myasthenia Gravis safety callout (MgSO4 inhibits pre-synaptic Acetylcholine release → severe respiratory muscle failure).
  - **Alternative Anticonvulsants:** Added secondary protocol guidance for MgSO4 contraindications or treatment failure: Lorazepam 2–4 mg IV (2–5 min), Diazepam 5–10 mg IV, Phenytoin/Fosphenytoin 15–20 mg/kg IV, and Levetiracetam 20–60 mg/kg IV.
  - **Renal Impairment Dosing Adjustment:** Added renal insufficiency warning (Cr > 1.1 mg/dL / oliguria): reduce Loading dose to 2 g IV bolus, check Serum Mg, and hold/reduce Maintenance infusion.
  - **Textbook Dosing Variations:** Added reference note box detailing Tintinalli 9th (4–6g over 15–30m, 2g/h), Rosen 10th (4–6g over 15–20m, 1–2g/h), and Goldfrank 11th (4g in 5m for active seizure, 1–2g/h).
  - **Antidote Options:** Added 1st line Calcium Gluconate 10% 1g IV (3–5 min) and 2nd line Calcium Chloride 10% 1g IV (5–10 min, Central line/IO only to avoid thrombophlebitis).
  - **Antihypertensive Contraindications:** Added specific warnings for Labetalol (Active asthma / Bradycardia / Heart block), Hydralazine (ACS / Reflex tachycardia), Nifedipine (Overshoot hypotension), and highlighted absolute contraindications in pregnancy (ACEi, ARBs, Nitroprusside).
  - Added unit test suite `checkMgSO4Safety & Clinical Constants` in `tests/ob-engine.test.js` (54 tests passed).
  - Bumped PWA offline cache version to `v45` (`service-worker.js` and `index.html` synchronized).

## [2.5.1] — 2026-08-13

### Changed / Refactored
- **MgSO4 Calculator (`tools/mgso4-calculator.html`):**
  - Refactored page to dynamically populate all dosing protocols, infusion rates, diagnostic criteria, recurrent seizure guidance, and severe BP control steps directly from `ob-engine.js`.
  - Redesigned interface into a compact, scannable layout featuring glanceable top-level cards for Loading Dose, Maintenance IV/IM Infusions, and Toxicity Monitoring (default expanded), alongside accordion sections for Diagnostic Criteria, Recurrent Seizures, BP Control, and Lab Orders (default collapsed).
  - Optimized CSS and responsiveness for desktop displays and mobile screen reflow.
  - Added unit test suites for `BP_PROTOCOLS` and mathematical cross-validation assertions in `tests/ob-engine.test.js`.
  - Bumped PWA offline cache version to `v44` (`service-worker.js` and `index.html` synchronized).

## [2.5.0] — 2026-08-13

### Added
- **MgSO4 Calculator (`tools/mgso4-calculator.html`):**
  - Standalone clinical tool for MgSO4 dosing calculation and diagnostic reference in Pre-eclampsia, Severe Pre-eclampsia, and Eclampsia.
  - Supports dual concentration preparation & infusion rate calculations for both 50% MgSO4 (ampule) and 10% MgSO4 (diluted).
  - Provides dual maintenance IV infusion guides (Thai-CMU 10g/1000mL & Concentrated 20g/500mL) displaying both 1 g/hr and 2 g/hr rates, plus IM Pritchard alternative.
  - Features diagnostic criteria cards, 2g IV recurrent seizure protocol, severe-range BP control reference, and toxicity monitoring with Calcium gluconate antidote instructions.
- **OB Engine (`shared/ob-engine.js`):**
  - Pure functional calculation engine for MgSO4 loading, maintenance IV/IM, recurrent seizure, toxicity check, BP severity classification, and severe feature evaluation.
- Added 48 unit tests (`tests/ob-engine.test.js`).
- Linked as prototype tool `T7` in `index.html` and precached in `service-worker.js`.
- Bumped PWA cache version to `v43`.

## [2.4.0] — 2026-08-01

### Fixed & Aligned with Official Thailand CPG (2018 Table 3.1 & 2022 Table 5.1 / 7.1 / 9.2)
- **TB Weight-Based Dosing Calculator (`tools/tb-calculator.html`):**
  - **Adult First-Line Regimen Weight Bands:** Fixed weight band tablet & single-drug mapping to strictly match official Thailand CPG 2018 Table 3.1 & CPG 2022 Table 5.1:
    * `< 35 kg`: Individualized per-kg single-drug calculation (H 5, R 10, Z 25, E 15 mg/kg).
    * `35 – 49 kg`: H 300 mg, R 450 mg, Z 1,000 mg, E 800 mg (≈ 3 tabs 4-FDC).
    * `50 – 69 kg`: H 300 mg, R 600 mg, Z 1,500 mg, E 1,000 mg (≈ 4 tabs 4-FDC).
    * `> 70 kg`: Individualized per-kg single-drug calculation (Ref H 300 / R 600 / Z 2,000 / E 1,200 mg).
  - **Pediatric Levofloxacin Max Cap:** Corrected H-monoresistance pediatric Levofloxacin max cap to `1,500 mg/day` (15-20 mg/kg, max 1.5 g) per CPG 2022 Table 7.1.
  - **TPT 3HP Pediatric Age Branch:** Added explicit age condition (`age <= 14`) for 3HP regimen so pediatric patients > 30 kg correctly receive `H 700 mg + Rpt 750 mg` (CPG 2022 Table 9.2) rather than adult fixed `900 mg / 900 mg`.
  - **Landmark Weight Presets:** Updated preset weight buttons to official Thai CPG landmarks: `25 kg (คำนวณรายบุคคล)`, `35 kg (35–49 kg)`, `50 kg (50–69 kg)`, and `71 kg (> 70 kg)`.

## [2.3.0] — 2026-07-31

### Changed / Refactored
- **TB Weight-Based Dosing Calculator (`tools/tb-calculator.html`):**
  - Redesigned visual layout adhering to Braun Analogue precision aesthetics, replacing emoji headers with clean typography and clinical micro-badges (`CPG 2022`, `Adult / Pediatric / TPT`).
  - Integrated sticky top navigation bar (`ED_COMPONENTS.injectNavBar()`).
  - Added ergonomic weight controls with `-1` / `+1` kg steppers, range slider, and 5 landmark weight preset pills mapped directly to single-drug and FDC dosage step tiers: `25 kg (สูตรแยก mg/kg)`, `35 kg (Tier 1)`, `45 kg (Tier 2)`, `55 kg (H,R Max Cap)`, `71 kg (Max Cap ทั้งหมด)`.
  - Added explicit `Max [cap] mg` dose ceiling indicators (H 300 mg, R 600 mg, Z 2,000 mg, E 1,200 mg) to Adult and Pediatric Single Drug Breakdown tables.
  - Formatted EMR clinical note output block with one-click copy and toast notification feedback.
  - Bumped PWA offline cache version to `v39` (`service-worker.js` and `index.html` synchronized).

## [2.2.0] — 2026-07-31

### Added
- **TB Weight-Based Dosing Calculator Prototype (`tools/tb-calculator.html`):**
  - Standalone clinical tool calculating TB medication dosages based on body weight strictly to Thailand CPG 2018 & CPG 2022 guidelines.
  - Supports Adult First-Line Regimens (2HRZE/4HR), Single drug mg/kg formulas, and Adult FDC (4-FDC & 2-FDC) weight band tablet mapping.
  - Supports Pediatric First-Line Regimens (< 15 y/o), mg/kg/day dosing caps, and Child Dispersible FDCs (RHZ 75/50/150 and RH 75/50) by weight bands.
  - Supports Severe Renal Failure (CrCl < 30 mL/min / HD) post-dialysis dosing adjustments (Z and E 3x/week).
  - Supports Hepatoxicity alternative regimens (2HRE/7HR, 6-9 RZE, 2 SHE/16 HE, 18-24 HE + Lfx), AST/ALT monitoring/re-challenge rules, pregnancy Pyridoxine B6 supplementation, and H-monoresistance 6(H)RZELfx Levofloxacin dosing.
  - Supports Latent TB Preventive Treatment (TPT: 3HP, 1HP, 4R, 3HR, 6-9H) and MDR-TB Shorter All-Oral Bedaquiline regimen overview.
  - Linked as prototype item `T6` in `index.html` and registered for offline PWA caching in `service-worker.js`.

### Changed
- Bumped PWA offline cache version to `v37` (`service-worker.js` and `index.html` nav badge updated and synchronized).

## [2.1.0] — 2026-07-30

### Added
- **Epinephrine Anaphylaxis / Fixed-rate Dosing Split:**
  - Added `epinephrine-anaphylaxis` entry with fixed-rate `mcg/min` non-weight-based dosing (1–10 mcg/min range) covering anaphylaxis, severe asthma, and symptomatic bradycardia.
  - Retained `epinephrine` for Septic Shock / Cardiac Arrest weight-based `mcg/kg/min` dosing (MAP ≥ 65 mmHg target).

### Removed
- **Propofol Removal:**
  - Fully removed Propofol from `shared/drug-data.js`, `tools/drip-calculator.html`, portal listings, service worker asset list, and unit test suites.
- **Optgroup UI Cleanup:**
  - Removed `<optgroup>` wrappers in `tools/drip-calculator.html` select dropdowns for cleaner layout and cross-browser consistency.

### Changed
- Bumped PWA offline cache version to `v36` (`service-worker.js` and `index.html` nav badge updated and synchronized).

## [2.0.0] — 2026-07-16

### Added
- **Antivenom Standing Order Interactive Calculator:**
  - Migrated `orders/antivenom.html` to a fully interactive, real-time recalculating UI.
  - Implemented real-time form calculations and range validation (weight 10-200 kg, age 1-120 years).
  - Introduced live results display panel featuring computed recommended vials, infusion duration, venom type badge (`HEMATOTOXIN` / `NEUROTOXIN`), and horse serum allergy alerts.
  - Added detailed real-time `Order Summary` breakdown card.
  - Implemented dynamic A4 print layouts including auto-expanding neuro observation/lab lists, custom penicillin allergy alternatives, and custom printed tetanus immunization order cards.
  - Created `.gender-radio` layout classes in `shared/base.css` to handle responsive gender selections.
  - Integrated `shared/blank-print-engine.js` and registered the reset manifest to support high-fidelity HTML-based blank order prints (`ED_BLANK_PRINT.apply()`), removing the old static PDF pathway redirect.

### Changed
- Bumped PWA offline cache version to `v31` (updated `service-worker.js` and `index.html` nav badges, synchronized unit tests).

## [1.0.1] — 2026-07-14

### Fixed
- Prototype collapsible section: 3D tilt effect on order rows was clipped by `overflow: hidden` when expanded. Now toggles to `overflow: visible` after the expand animation completes (and back to `hidden` during collapse) so the mouse-tracking 3D perspective renders fully.

### Changed
- Bumped cache version v28 → v29.

## [1.0.0] — 2026-07-08

First production release. ER Standing Order Hub for Maharat Nakhon Ratchasima Hospital Emergency Department.

- 7 standing order pages (rt-PA, STEMI, NSTEMI, PE, Antivenom, Heparin, Sedation)
- IV drip calculator (12 high-alert drugs)
- ER NOTE tool (7 clinical note templates with draft persistence)
- PWA offline support (service worker precache with per-asset retry)
- 209 unit tests (node:test, zero dependencies)
- 100% client-side static site — no backend, no build step, no PHI stored