// @vitest-environment jsdom
/**
 * Regressions for the v4.1.0 review follow-up: each test pins one fixed behaviour.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load, unload, $, text, set, setAll, pick, click, flush } from './helpers/page.jsx';
import { ABX_ENGINE } from '../src/engines/abx-engine.js';
import { ELECTROLYTE_ENGINE } from '../src/engines/electrolyte-engine.js';
import { EMERGENCY_DRUG_DATA } from '../src/engines/drug-data.js';
import { dripResult } from '../src/pages/tools/DripCalculator.jsx';
import { adjunctDoses } from '../src/pages/orders/Anaphylaxis.jsx';
import { rsiView } from '../src/pages/tools/RsiChecklist.jsx';
import { applyHrigUnit, applyWeight, compileHomeMedNote, hrigVolumeMl, readDraft, STORAGE_KEY } from '../src/pages/tools/homeMedicationModel.js';
import { computeTB } from '../src/pages/tools/tbCalculatorModel.js';
import { evalNEWS2 } from '../src/pages/tools/scoreHubModel.js';
import { NSTEMI_ANTICOAG } from '../src/engines/nstemi-anticoag.js';
import { computeBurnView, INITIAL_INHAL, INITIAL_HBO } from '../src/pages/tools/burnManagerModel.js';

afterAll(unload);
const call = (fn) => act(() => { fn(); });

describe('Antimicrobial renal dosing', () => {
  test('cefepime on HD: loading dose then 500 mg q24h, febrile-neutropenia 1 g alternative explicit', () => {
    const d = ABX_ENGINE.calculateDose('cefepime', { rrt: 'hd' });
    assert.match(d.recommendedDose, /1g load, then 500mg/);
    assert.match(d.recommendedDose, /febrile neutropenia: 1g/);
    assert.equal(d.interval, 'q24h');
    assert.match(d.postHD, /500mg q24h non-neutropenic or 1g q24h febrile neutropenia/);
  });
  test('cephalexin splits CrCl 10-14 from 15-29; other drugs and getRenalTier are unchanged', () => {
    const low = ABX_ENGINE.calculateDose('cephalexin', { crcl: 12 });
    assert.equal(low.recommendedDose, '250mg');
    assert.equal(low.interval, 'q24h');
    const mid = ABX_ENGINE.calculateDose('cephalexin', { crcl: 20 });
    assert.equal(mid.interval, 'q8-12h');
    assert.match(mid.adjustments, /max 750 mg\/day/);
    assert.equal(ABX_ENGINE.getRenalTier(12), 'crcl_10_29');
    assert.deepEqual(
      ['dose', 'interval'].map((k) => ABX_ENGINE.calculateDose('cefepime', { crcl: 12 })[k === 'dose' ? 'recommendedDose' : k]),
      ['dose', 'interval'].map((k) => ABX_ENGINE.calculateDose('cefepime', { crcl: 25 })[k === 'dose' ? 'recommendedDose' : k]),
    );
    // Dual-dose view sees the sub-band too, and flags different doses inside one shared tier
    const dual = ABX_ENGINE.calculateDualDose('cephalexin', { crcl: 12, egfr: 12 });
    assert.equal(dual.doseCrCl.interval, 'q24h');
    assert.equal(dual.isDoseDiscordant, false);
    const split = ABX_ENGINE.calculateDualDose('cephalexin', { crcl: 12, egfr: 20 });
    assert.equal(split.isTierDiscordant, false);
    assert.equal(split.isDoseDiscordant, true);
    assert.ok(split.discordanceAdvice.length > 0);
  });
});

describe('Engines', () => {
  test('dopamine central-line and extravasation guidance is a safety warning (shown by the drip calculator)', () => {
    const dopa = EMERGENCY_DRUG_DATA.find((d) => d.id === 'dopamine');
    assert.ok(dopa.safetyWarnings.some((w) => /Central line/.test(w) && /Extravasation/.test(w) && /Phentolamine/.test(w)));
  });
  test('drip calculator: a dose exactly at the absolute hourly ceiling is critical, not safe', () => {
    const fent = EMERGENCY_DRUG_DATA.find((d) => d.id === 'fentanyl');
    const { r } = dripResult({ drug: fent, prep: fent.preparations[0], doseRaw: '10', weightRaw: '50', dropFactor: 60 }); // 500 mcg/hr
    assert.equal(r.dose, 10);
    assert.equal(r.safety.cls, 'red');
    assert.match(r.ceiling, /500/);
  });
  test('phosphate repletion without total calcium never calls the Ca × PO4 product safe', () => {
    for (const po4 of [1.5, 0.8, 3.0, 5.5]) {
      const r = ELECTROLYTE_ENGINE.calcPhosphateRepletion(po4, null, 60);
      assert.equal(r.productStatus, 'unknown', String(po4));
      assert.doesNotMatch(r.safetyGate, /^Safe/, String(po4));
      assert.match(r.safetyGate, /Total Calcium/, String(po4));
    }
    assert.equal(ELECTROLYTE_ENGINE.calcPhosphateRepletion(1.5, 9, 60).productStatus, 'safe');
    const zero = ELECTROLYTE_ENGINE.calcPhosphateRepletion(0, 9, 70); // zero phosphate with calcium: product 0, verified
    assert.equal(zero.caPo4Product, 0);
    assert.equal(zero.productStatus, 'safe');
  });
});

describe('Electrolyte Hub', () => {
  const open = async (values) => {
    const w = await load('tools/electrolyte-hub.html');
    setAll(w, values);
    return w;
  };
  test('TCA alkalinization is ordered without a calculated deficit', async () => {
    const w = await open({ 'pt-weight': 70, 'fs-ph': 7.25, 'acid-etiology': 'toxicology_tca' });
    click($(w, 'btn-print'));
    const rows = text(w, 'print-orders-body');
    assert.match(rows, /TCA \/ Sodium Channel Blocker Toxicity/);
    assert.match(rows, /70-140 mEq/);
    assert.doesNotMatch(rows, /REVIEW/);
  });
  test('a blank glucose gives no osmolar gap', async () => {
    const w = await open({ 'fs-na': 140, 'fs-bun': 14, 'gap-meas-osm': 300 });
    assert.equal(text(w, 'disp-osm-gap'), '--');
    set(w, 'fs-glu', 90);
    assert.notEqual(text(w, 'disp-osm-gap'), '--');
  });
  test('no KCl amount: rate and duration ask for input instead of keeping the example values', async () => {
    const w = await open({ 'fs-k': 3.0, 'k-iv-meq': '' });
    assert.doesNotMatch(text(w, 'disp-k-delivery-rate'), /4\.0 mEq\/hr/);
    assert.match(text(w, 'disp-k-duration'), /enter/);
  });
  test('low phosphate with zero weight asks for weight', async () => {
    const w = await open({ 'fs-po4': 1.5, 'pt-weight': 0 });
    assert.match(text(w, 'disp-po4-guidance'), /enter weight/);
  });
});

describe('ER NOTE', () => {
  test('nested field rows each reach the copied note (RIG product and dose)', async () => {
    const w = await load('tools/er-note/mammalian-bite.html');
    set(w, 'rig-product', 'Human rabies immunoglobulin (HRIG)');
    set(w, 'rig-dose', '20 IU/kg');
    call(() => w.copyNote());
    await flush(10);
    assert.match(w.copied, /Product: Human rabies immunoglobulin \(HRIG\)/);
    assert.match(w.copied, /Dose \(IU\/kg\): 20 IU\/kg/);
  });
  test('trauma: GCS copies E, V and M; V = T clears the band set from a numeric V', async () => {
    const w = await load('tools/er-note/trauma.html');
    const band = () => w.document.querySelector('input[name="trauma-d"]:checked')?.value;
    pick(w, 'gcs-e', '4'); pick(w, 'gcs-v', '5'); pick(w, 'gcs-m', '6');
    assert.equal(band(), 'Awake / obeying');
    pick(w, 'gcs-v', 'T');
    assert.equal(band(), undefined);
    call(() => w.copyNote());
    await flush(10);
    assert.match(w.copied, /GCS Score \(Eye \/ Verbal \/ Motor\): 4 Spont, T Intubated, 6 Obey/);
  });
  test('a legacy tetanus-history answer survives load and save until it is re-selected', async () => {
    const storage = {
      'ernote-registry': JSON.stringify({ version: 2, drafts: [{ id: 'd_leg_1', template: 'trauma', hn: '9', cc: '', updatedAt: Date.now() }] }),
      'ernote-draft-trauma-d_leg_1': JSON.stringify({ 'ernote-hn': '9', 'tet-wound': 'dirty / major', 'tet-history': '≥3 doses, last ≤10 yr' }),
    };
    const w = await load('tools/er-note/trauma.html', { storage, search: '?draft=d_leg_1' });
    assert.match(text(w, 'tet-plan'), /Review tetanus history.*≥3 doses, last ≤10 yr/);
    set(w, 'trauma-other', 'edit elsewhere'); // saves the draft
    const saved = () => JSON.parse(w.localStorage.getItem('ernote-draft-trauma-d_leg_1'));
    assert.equal(saved()['tet-history'], '≥3 doses, last ≤10 yr');
    pick(w, 'tet-history', '≥3 doses, last >10 yr');
    assert.equal(saved()['tet-history'], '≥3 doses, last >10 yr');
    assert.equal(text(w, 'tet-plan'), 'Td/Tdap booster only');
  });
});

describe('Orders', () => {
  test('anaphylaxis: age bands for chlorpheniramine/hydrocortisone/salbutamol, CDC < 40 kg for famotidine/dexamethasone/glucagon', () => {
    assert.match(adjunctDoses(12, 45).h1, /Chlorpheniramine 5 mg/); // RCUK: adult means more than 12 years
    const teen30 = adjunctDoses(13, 30); // a 13-year-old of 30 kg: adult age-band doses, child weight-based doses
    assert.equal(teen30.h1, 'Chlorpheniramine 10 mg IV');
    assert.match(teen30.steroid, /^Hydrocortisone 200 mg IV หรือ Dexamethasone 8 mg IV \(0\.6 mg\/kg\)/);
    assert.match(teen30.h2, /Famotidine 7\.5 mg IV \(0\.25 mg\/kg\)/);
    assert.match(teen30.glucagon, /^0\.60-0\.90 mg/);
    const adult = adjunctDoses(30, 60);
    assert.match(adult.h2, /Famotidine 20 mg/);
    assert.match(adult.glucagon, /^1-5 mg/);
    const heavyChild = adjunctDoses(10, 45); // CDC: not a child at ≥ 40 kg
    assert.match(heavyChild.h1, /Chlorpheniramine 5 mg/);
    assert.match(heavyChild.h2, /Famotidine 20 mg/);
    assert.match(heavyChild.glucagon, /^1-5 mg/);
    assert.match(adjunctDoses(8, NaN).h2, /Famotidine -- mg/); // a child by age with no weight stays weight-based
  });
  test('NSTEMI V1 and V2 show the sex-selection warning when printing stops', async () => {
    for (const page of ['orders/nstemi.html', 'orders/nstemi-v2.html']) {
      const w = await load(page);
      setAll(w, { hn: '1', weight: 70, age: 60, creatinine: 1 });
      click($(w, 'oab-print'));
      assert.match(w.document.querySelector('.clinical-warning')?.textContent || '', /เพศ/, page);
    }
  });
  test('sedation: a capped fentanyl order prints the effective dose beside the capped rate', async () => {
    const w = await load('orders/sedation.html');
    setAll(w, { hn: '1', weight: 200, 'fen-dose': 3 });
    w.document.getElementById('sedation-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await flush(10);
    assert.equal(text(w, 'p-fen-target'), '2.50');
    assert.match(text(w, 'p-fen-cap'), /500 mcg\/hr/);
    assert.match(text(w, 'p-fen-dose'), /2\.50/);
  });
  test('STEMI and antivenom show an HN error beside the field', async () => {
    const s = await load('orders/stemi.html');
    setAll(s, { hn: '   ', weight: 70, age: 60 });
    s.document.getElementById('stemi-form').dispatchEvent(new s.Event('submit', { bubbles: true, cancelable: true }));
    await flush(10);
    assert.ok($(s, 'hn').className.length > 0);
    assert.match(s.document.body.textContent, /กรุณากรอก HN/);
    const a = await load('orders/antivenom.html');
    click($(a, 'oab-print'));
    assert.ok($(a, 'hn').className.length > 0);
    assert.match(a.document.body.textContent, /กรุณากรอก HN/);
  });
});

describe('Tools', () => {
  test('RSI: a child gets tidal volume from height-based PBW, never actual weight', () => {
    const base = { sex: 'M', induction: 'Ketamine', paralytic: 'Rocuronium' };
    const vent = (f) => renderToStaticMarkup(rsiView({ ...base, ...f }).vent).replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const lean = vent({ age: '8', height: '128', weight: '25' });
    assert.match(lean, /Traub-Kichen/);
    assert.match(lean, /26\.0 kg/); // 2.396 × e^(0.01863 × 128)
    assert.match(lean, /156 - 208 mL/);
    assert.equal(vent({ age: '8', height: '128', weight: '60' }), lean); // actual weight does not change it
    assert.match(vent({ age: '8', height: '110', weight: '25' }), /112 - 149 mL/); // height does
  });
  test('RSI: atropine for bradycardia applies the 0.1 mg minimum; premedication does not', async () => {
    const w = await load('tools/rsi-checklist.html');
    setAll(w, { weight: 3, age: 0, height: 50 });
    click($(w, 'pre-atropine'));
    click($(w, 'atropine-brady'));
    const cards = text(w, 'pretreatment-cards');
    assert.match(cards, /premedication.*0\.06 mg/);
    assert.match(cards, /bradycardia.*0\.10 mg/);
  });
  test('home medication: HRIG volume follows an edited dose and never exceeds it', () => {
    const f = applyHrigUnit(applyWeight({}, '50'), '1000');
    assert.equal(f['home-med-hrig-ml'], '6.66');
    assert.ok(parseFloat(f['home-med-hrig-ml']) * 150 <= 1000);
    assert.equal(hrigVolumeMl('1500'), '10.00');
  });
  test('home medication: a small wound requests one ERIG vial; notes say wound + IM remainder and ≥ 6 mo', () => {
    const note = compileHomeMedNote({
      'home-med-erig': true, 'home-med-erig-unit': '2400', 'home-med-erig-vials': '3', 'home-med-erig-small': true,
      'home-med-hrig': true, 'home-med-hrig-unit': '1000', 'home-med-hrig-ml': '6.66',
      'home-med-rabies-booster-2dose': true,
    });
    assert.match(note, /เบิก 1 Vial \(แผลเล็ก\/1 Vial\)/);
    assert.match(note, /HRIG.*ฉีดรอบแผล \+ IM ส่วนที่เหลือ/);
    assert.doesNotMatch(note, /SC/);
    assert.match(note, /Last dose ≥ 6 mo/);
  });
  test('home medication: a restored draft recalculates the HRIG volume from its dose', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), ibuSyrupUnit: 'mL', fields: { 'home-med-hrig-unit': '1200', 'home-med-hrig-ml': '4' } }));
    assert.equal(readDraft()['home-med-hrig-ml'], '8.00');
    localStorage.removeItem(STORAGE_KEY);
    assert.equal(hrigVolumeMl('600'), '4.00');
    assert.equal(applyHrigUnit({ 'home-med-hrig-ml': '4.00' }, '')['home-med-hrig-ml'], '');
  });
  test('burn: in shock with a current rate, one instruction comes from that rate', () => {
    const base = { age: '35', weight: '70', elapsed: '0', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
      measuredUo: '20', hypotensive: true, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {} };
    const v = computeBurnView({ ...base, currentRate: '400' });
    assert.match(v.titrationTitleHtml, /อัตราที่ให้อยู่ \(400 mL\/hr\) เป็น 500 mL\/hr/);
    assert.match(v.titrationDescHtml, /480-520 mL\/hr/);
    const noRate = computeBurnView({ ...base, currentRate: '' });
    assert.match(noRate.titrationTitleHtml, /เรทสูตรหลักด้านบน/);
    const notShocked = computeBurnView({ ...base, hypotensive: false, currentRate: '400' });
    assert.match(notShocked.titrationDescHtml, /480 mL\/hr/);
  });
  test('home medication: an unmarked draft drops a possibly-teaspoon ibuprofen syrup dose', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), fields: { 'home-med-ibu-syr-tsp': '1', 'home-med-diag': 'x' } }));
    const f = readDraft();
    assert.equal(f['home-med-ibu-syr-tsp'], undefined);
    assert.equal(f['home-med-diag'], 'x');
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), ibuSyrupUnit: 'mL', fields: { 'home-med-ibu-syr-tsp': '4' } }));
    assert.equal(readDraft()['home-med-ibu-syr-tsp'], '4');
    localStorage.removeItem(STORAGE_KEY);
  });
  test('NEWS2: a single 3-point parameter tells nursing staff to notify the medical team', () => {
    const r = evalNEWS2({ 'news-rr': '3' });
    assert.match(r.badgeText, /Low-Medium/);
    assert.match(r.html, /แจ้งทีมแพทย์/);
  });
  test('TB: adult TPT is weight-based; cycloserine gets its own renal dose reduction', () => {
    const args = { weightRaw: '40', patientType: 'adult', renal: 'normal', liver: 'normal', special: 'tpt', hepKey: 'interim', mdrDrugs: [] };
    const tpt = computeTB(args);
    assert.equal(tpt.tpt.h6, 'Isoniazid 200 mg');
    assert.equal(tpt.tpt.r4, 'Rifampicin 400 mg');
    assert.match(tpt.rxNote, /6H: H 200mg/);
    // Exact mg/kg, no tablet rounding: 30 kg → H 150 mg, 50 kg → H 250 mg; capped at the maximum
    assert.equal(computeTB({ ...args, weightRaw: '30' }).tpt.h6, 'Isoniazid 150 mg');
    assert.equal(computeTB({ ...args, weightRaw: '50' }).tpt.h6, 'Isoniazid 250 mg');
    assert.equal(computeTB({ ...args, weightRaw: '70' }).tpt.r4, 'Rifampicin 600 mg');
    const mdr = computeTB({ ...args, weightRaw: '60', renal: 'ckd-severe', special: 'mdr-longer', mdrDrugs: ['cs', 'lfx'] });
    assert.match(mdr.inlineWarn.mdrLonger, /CS ต้องลดขนาดเป็น 250 mg\/day/);
    assert.doesNotMatch(mdr.inlineWarn.mdrLonger, /LFX\/CS/);
    assert.match(mdr.rxNote, /ปรับยา LFX เป็น 3 วัน\/สัปดาห์ \(ขนาด mg\/kg เท่าเดิม\); CS ต้องลดขนาด/);
    const hep = computeTB({ ...args, weightRaw: '60', renal: 'ckd-severe', special: 'hepatitis', hepKey: 'interim' });
    assert.match(hep.rxNote, /ปรับยา E, LFX เป็น 3 วัน/);
    assert.doesNotMatch(hep.rxNote, /ปรับยา Z/);
  });
});

describe('CodeRabbit CLI follow-up', () => {
  test('cephalexin below CrCl 10 follows the label: 5-9 q24h, < 5 q48-60h', () => {
    assert.equal(ABX_ENGINE.calculateDose('cephalexin', { crcl: 7 }).interval, 'q24h');
    assert.equal(ABX_ENGINE.calculateDose('cephalexin', { crcl: 2 }).interval, 'q48-60h');
  });
  test('NSTEMI enoxaparin: a standard syringe and a custom volume are never both printed', () => {
    const html = (weight) => NSTEMI_ANTICOAG.printHTML({ choice: 'enox', weight, egfr: 90, freq: 'q12h' });
    const at651 = html(65.1); // 65 mg → standard 0.6 mL syringe, no custom note
    assert.match(at651, /☑ 0\.6 ml/);
    assert.doesNotMatch(at651, /สั่งตามน้ำหนักจริง/);
    const at80 = html(80); // 80 mg → custom only
    assert.match(at80, /สั่งตามน้ำหนักจริง: 80 mg/);
    assert.doesNotMatch(at80, /☑ 0\.[46] ml/);
  });
  test('burn: a zero or out-of-range current rate gives no titration advice; blank uses the formula', () => {
    const base = { age: '35', weight: '70', elapsed: '1', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
      measuredUo: '20', hypotensive: false, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {} };
    for (const bad of ['0', '6000', '-5', 'abc']) {
      const v = computeBurnView({ ...base, currentRate: bad });
      assert.equal(v.titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง', bad);
    }
    assert.notEqual(computeBurnView({ ...base, currentRate: '' }).titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง');
  });
  test('electrolyte print workup matches the direction of each disorder', async () => {
    const w = await load('tools/electrolyte-hub.html');
    setAll(w, { 'fs-na': 150, 'fs-k': 6.2, 'fs-ph': 7.5, 'fs-hco3': 34 });
    const sum = text(w, 'print-workup-summary');
    assert.match(sum, /Hypernatremia:/);
    assert.match(sum, /Hyperkalemia:/);
    assert.match(sum, /Metabolic Alkalosis:/);
    assert.doesNotMatch(sum, /Hyponatremia:|Hypokalemia:|Metabolic Acidosis:/);
  });
  test('K⁺ 6.0-6.4 orders an insulin-glucose shift without ECG changes (RCUK 2025); 5.5-5.9 stays ECG-guided', async () => {
    const w = await load('tools/electrolyte-hub.html');
    setAll(w, { 'fs-k': 6.2 });
    click($(w, 'btn-print'));
    assert.match(text(w, 'print-orders-body'), /Regular Insulin 10 units IV \+ D50W 50 mL over 5 min \(K⁺ 6\.0-6\.4, RCUK 2025\)/);
    set(w, 'fs-k', 5.7);
    click($(w, 'btn-print'));
    assert.match(text(w, 'print-orders-body'), /if ECG changes: give 10% Calcium Gluconate/);
    assert.doesNotMatch(text(w, 'print-orders-body'), /RCUK 2025/);
  });
  test('epinephrine IM: age 12 stays in the 0.3 mg group (anaphylaxis and antivenom)', async () => {
    const a = await load('orders/anaphylaxis.html');
    setAll(a, { hn: '1', weight: 50, age: 12 });
    a.document.getElementById('ana-form').dispatchEvent(new a.Event('submit', { bubbles: true, cancelable: true }));
    await flush(10);
    assert.equal(text(a, 'screen-epi-dose'), '0.30 mg');
    const v = await load('orders/antivenom.html');
    setAll(v, { hn: '1', weight: 50, age: 12 });
    assert.match(v.document.getElementById('print-area').textContent, /Adrenaline \(1:1000\) 0\.30 mg IM/);
    set(v, 'age', 13);
    assert.match(v.document.getElementById('print-area').textContent, /Adrenaline \(1:1000\) 0\.50 mg IM/);
  });
  test('trauma: opening a V = T draft clears a saved disability band; a numeric-V draft keeps its band', async () => {
    const seed = (draft) => ({
      'ernote-registry': JSON.stringify({ version: 2, drafts: [{ id: 'd_gcs_1', template: 'trauma', hn: '9', cc: '', updatedAt: Date.now() }] }),
      'ernote-draft-trauma-d_gcs_1': JSON.stringify(draft),
    });
    const band = (x) => x.document.querySelector('input[name="trauma-d"]:checked')?.value;
    const t = await load('tools/er-note/trauma.html', { storage: seed({ 'gcs-e': '1', 'gcs-v': 'T', 'gcs-m': '1', 'trauma-d': 'GCS ≤8' }), search: '?draft=d_gcs_1' });
    assert.equal(band(t), undefined);
    assert.match(text(t, 'gcs-total'), /2T/);
    const n = await load('tools/er-note/trauma.html', { storage: seed({ 'gcs-e': '4', 'gcs-v': '4', 'gcs-m': '6', 'trauma-d': 'GCS 13–14' }), search: '?draft=d_gcs_1' });
    assert.equal(band(n), 'GCS 13–14');
  });
});
