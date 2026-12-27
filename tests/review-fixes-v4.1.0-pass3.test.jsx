// @vitest-environment jsdom
/**
 * Regressions for the third v4.1.0 review pass: each test pins one fixed behaviour.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, click, set } from './helpers/page.jsx';
import { evalNEWS2, INITIAL_CHOICES } from '../src/pages/tools/scoreHubModel.js';
import { computeAbxView, INITIAL_ABX_STATE } from '../src/pages/tools/abxRenalDosingModel.js';
import { computeBurnView, buildBurnEmrNote, INITIAL_INHAL, INITIAL_HBO } from '../src/pages/tools/burnManagerModel.js';
import { computeElectrolyteView, INITIAL_ELECTROLYTE_FIELDS } from '../src/pages/tools/electrolyteHubModel.js';
import { compileHomeMedNote, effectiveErigVials } from '../src/pages/tools/homeMedicationModel.js';
import { clampNihss, nihssTotals } from '../src/pages/tools/nihssModel.js';

afterAll(unload);

describe('v4.1.0 review pass 3', () => {
  test('ABX: same-tier banner is tier-level only and reports dose-discordant drugs', () => {
    const v = computeAbxView(INITIAL_ABX_STATE);
    assert.equal(v.discordanceBanner.mode, 'concordant');
    assert.ok(v.discordantCount > 0, 'default patient has a same-tier drug whose doses still differ');
    assert.match(v.discordanceBanner.heading, new RegExp(`Doses Still Differ for ${v.discordantCount} Drug`));
    assert.doesNotMatch(v.discordanceBanner.text, /adjustments are consistent/);
    assert.ok(v.tableRows.some((r) => r.isDisc), 'row warning for the discordant dose is kept');
  });

  test('burn: an incomplete number entry (badInput) gives no titration advice; blank keeps the formula', () => {
    const base = { age: '35', weight: '70', elapsed: '1', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
      measuredUo: '20', hypotensive: false, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {} };
    const bad = computeBurnView({ ...base, currentRate: '', currentRateBadInput: true });
    assert.equal(bad.titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง');
    assert.match(bad.currentRateText, /invalid, no titration advice/);
    const blank = computeBurnView({ ...base, currentRate: '', currentRateBadInput: false });
    assert.notEqual(blank.titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง');
    assert.match(blank.currentRateText, /formula baseline/);
  });

  test('electrolyte: phosphate guidance — negative is invalid, 0 is critical, normal only within 2.5–4.5', () => {
    const g = (po4) => computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, po4, 'pt-weight': '70' });
    assert.match(g('-1').po4GuidanceHtml, /Invalid phosphate value/);
    assert.equal(g('-1').po4Status, 'INVALID');
    assert.doesNotMatch(g('-1').po4GuidanceHtml, /normal range/);
    assert.equal(g('0').po4Status, 'SEVERE HYPO');
    assert.match(g('0').po4GuidanceHtml, /mmol IV/);
    assert.match(g('3').po4GuidanceHtml, /within normal range/);
  });

  test('electrolyte: insulin safeguard glucose infusion is conditional on insulin being given', () => {
    const low = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, k: '6.6', glu: '100' });
    assert.match(low.printOrdersHtml, /once insulin is given, follow with 10% glucose 50 mL\/hr for 5 hr/);
    assert.match(low.printOrdersHtml, /15, 30, 60, 90 and 120 min, then hourly for 6 hr/);
    const unknown = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, k: '6.6' });
    assert.match(unknown.printOrdersHtml, /Once insulin is given, if pre-treatment glucose was &lt; 126 mg\/dL/);
  });

  test('electrolyte: a high-gap low-HCO₃⁻ acidosis survives an alkalemic pH; normal gap stays undifferentiated', () => {
    const hagma = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, na: '140', cl: '100', hco3: '18', ph: '7.48', pco2: '24' });
    assert.match(hagma.printWorkupHtml, /Metabolic Acidosis:/);
    const nag = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, na: '140', cl: '114', hco3: '18', ph: '7.48', pco2: '24' });
    assert.doesNotMatch(nag.printWorkupHtml, /Metabolic Acidosis:/);
    assert.match(nag.printWorkupHtml, /Acid-Base Disorder \(undifferentiated\)/);
  });

  test('burn: a current rate below 1 mL/hr is invalid, so no adjusted rate rounds to 0; EMR labels formula rates', () => {
    const base = { age: '35', weight: '70', elapsed: '1', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
      measuredUo: '20', hypotensive: true, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {} };
    assert.equal(computeBurnView({ ...base, currentRate: '0.3' }).titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง');
    const one = computeBurnView({ ...base, currentRate: '1' });
    assert.notEqual(one.titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง');
    assert.doesNotMatch(one.titrationTitleHtml + one.titrationDescHtml, /\b0 mL\/hr|\b0-|-0 mL/);
    const note = buildBurnEmrNote({ ...base, currentRate: '400' }, computeBurnView({ ...base, currentRate: '400' }), 'Thermal');
    assert.match(note, /1st 8h \/ Catch-up Infusion Rate \(formula estimate, not the active titration rate\):/);
  });

  test('burn: an invalid current rate in shock keeps the bolus advice and suppresses only the rate advice', () => {
    const base = { age: '35', weight: '70', elapsed: '1', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
      measuredUo: '20', hypotensive: true, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {} };
    const v = computeBurnView({ ...base, currentRate: '6000' });
    assert.equal(v.titrationTitleHtml, 'อัตราที่ให้อยู่ไม่ถูกต้อง');
    assert.match(v.titrationClass, /alert-shock/);
    assert.match(v.titrationDescHtml, /IV Bolus Warmed Balanced Crystalloid \(LR\): 1400 mL/);
    assert.match(v.titrationDescHtml, /ยังไม่แสดงคำแนะนำปรับอัตรา/);
    assert.doesNotMatch(v.titrationDescHtml, /ช่วงปรับ/);
    const calm = computeBurnView({ ...base, hypotensive: false, currentRate: '6000' });
    assert.doesNotMatch(calm.titrationDescHtml, /Bolus Warmed/);
  });

  test('burn: no recommended rate exceeds the 5,000 mL/hr input bound or, in shock, the catch-up ceiling', () => {
    const base = { age: '35', weight: '70', elapsed: '1', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
      measuredUo: '20', hypotensive: false, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {} };
    const rates = (h) => (h.match(/\d[\d,]*(?= mL\/hr)|\d+(?=-\d)/g) || []).map((x) => Number(x.replace(/,/g, '')));
    // Under-resuscitation from 4,500 mL/hr would be 4,950–5,850: capped at 5,000 and the limit is shown.
    const under = computeBurnView({ ...base, currentRate: '4500' });
    assert.match(under.titrationDescHtml, /อัตราสูงสุดที่กรอกได้ 5,000 mL\/hr/);
    assert.ok(rates(under.titrationDescHtml).every((r) => r <= 5000), under.titrationDescHtml);
    // Shock: 70 kg, 20% TBSA → Brooke 2,800 mL/24 h, ceiling floor(2 × 2800 / 16) = 350 mL/hr.
    const shock = { ...base, hypotensive: true };
    const near = computeBurnView({ ...shock, currentRate: '300' }); // +25% = 375 → 350
    assert.match(near.titrationTitleHtml, /เป็น 350 mL\/hr \(ถึงเพดาน\)/);
    assert.match(near.titrationDescHtml, /350-350 mL\/hr — จำกัดไว้ไม่เกินเพดาน catch-up 350 mL\/hr/);
    const above = computeBurnView({ ...shock, currentRate: '400' });
    assert.match(above.titrationTitleHtml, /ห้ามเพิ่มอัตรา: อัตราที่ให้อยู่ \(400 mL\/hr\) สูงกว่าเพดาน catch-up 350 mL\/hr/);
    assert.match(above.titrationDescHtml, /ปรับลดอัตราลงไม่เกิน 350 mL\/hr/);
    assert.match(above.titrationDescHtml, /IV Bolus Warmed/);
    assert.doesNotMatch(above.titrationTitleHtml + above.titrationDescHtml, /500 mL\/hr|ช่วงปรับที่แนะนำ/);
    const at = computeBurnView({ ...shock, currentRate: '350' });
    assert.match(at.titrationTitleHtml, /ห้ามเพิ่มอัตรา: อัตราที่ให้อยู่ \(350 mL\/hr\) อยู่ที่เพดาน/);
    assert.doesNotMatch(at.titrationDescHtml, /ปรับลด/);
  });

  test('burn: blank-rate shock headline stays within the limit and is not called an increase once at it', () => {
    const base = { age: '35', weight: '150', elapsed: '4', prehospital: '0', mechanism: 'electrical', pigmenturia: false, directTbsa: '80', isDirectMode: true,
      measuredUo: '20', hypotensive: true, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
      inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {}, currentRate: '' };
    // 150 kg, 80%, electrical (4 mL/kg/%) at 4 h: formula 6,000 mL/hr, above the 5,000 mL/hr input bound.
    const v = computeBurnView(base);
    const shown = v.titrationTitleHtml + v.titrationDescHtml;
    assert.doesNotMatch(shown, /6000 mL\/hr|เป็น 6/);
    assert.doesNotMatch(v.titrationTitleHtml, /ปรับเพิ่ม/);
    assert.match(v.titrationTitleHtml, /ห้ามเพิ่มอัตรา: ให้ไม่เกิน 5,000 mL\/hr \(อัตราสูงสุดที่กรอกได้ 5,000 mL\/hr\) \(อัตราตามสูตร 6,000 mL\/hr เกินขีดจำกัด\)/);
    assert.match(v.titrationDescHtml, /IV Bolus Warmed/);
    // A small burn below every limit keeps the +25% increase wording.
    const small = computeBurnView({ ...base, weight: '70', directTbsa: '20', mechanism: 'thermal', elapsed: '1' });
    assert.match(small.titrationTitleHtml, /ปรับเพิ่มเรทสูตรหลักด้านบนเป็น \d+ mL\/hr \(\+25%\)/);
  });

  test('electrolyte: the printed acidosis workup uses the measured urine pH, never the wizard default', () => {
    const posUag = { ...INITIAL_ELECTROLYTE_FIELDS, na: '140', cl: '114', hco3: '18', ph: '7.30', uNa: '40', uK: '30', uCl: '30' };
    const blank = computeElectrolyteView(posUag);
    assert.match(blank.printWorkupHtml, /Positive UAG.*Measure urine pH/);
    assert.doesNotMatch(blank.printWorkupHtml, /Distal Renal Tubular Acidosis/);
    const alk = computeElectrolyteView({ ...posUag, uPh: '6.5', 'w-acido-uph': 'acid' });
    assert.match(alk.printWorkupHtml, /Distal Renal Tubular Acidosis/);
    // Acidic urine: Type 4 vs Type 2 needs a measured serum K⁺ (blank K⁺ is never read as 4.0).
    const acidNoK = computeElectrolyteView({ ...posUag, uPh: '5.0' });
    assert.match(acidNoK.printWorkupHtml, /Measure serum K⁺/);
    assert.doesNotMatch(acidNoK.printWorkupHtml, /Proximal RTA \(Type 2 RTA\)|Distal/);
    const acid = computeElectrolyteView({ ...posUag, uPh: '5.0', k: '4.0' });
    assert.match(acid.printWorkupHtml, /Proximal RTA \(Type 2 RTA\)/);
    assert.doesNotMatch(acid.printWorkupHtml, /Distal/);
    const implausible = computeElectrolyteView({ ...posUag, uPh: '12' });
    assert.match(implausible.printWorkupHtml, /Measure urine pH/);
  });

  test('electrolyte: the printed acidosis workup uses the measured UAG, not the wizard default', () => {
    const nag = { ...INITIAL_ELECTROLYTE_FIELDS, na: '140', cl: '114', hco3: '18', ph: '7.30' };
    // No urine values: UAG is null, so the line asks for it instead of the wizard's default (negative → GI loss).
    const none = computeElectrolyteView(nag);
    assert.match(none.printWorkupHtml, /Calculate Urine Anion Gap|UAG = UNa \+ UK - UCl/);
    assert.doesNotMatch(none.printWorkupHtml, /Gastrointestinal/);
    // Measured negative UAG keeps the GI bicarbonate-loss differential.
    const neg = computeElectrolyteView({ ...nag, uNa: '20', uK: '10', uCl: '60' });
    assert.match(neg.printWorkupHtml, /Gastrointestinal HCO3- Loss/);
    // Measured positive UAG overrides a wizard set to negative.
    const pos = computeElectrolyteView({ ...nag, uNa: '60', uK: '30', uCl: '40', 'w-acido-uag': 'neg' });
    assert.match(pos.printWorkupHtml, /RTA/);
    assert.doesNotMatch(pos.printWorkupHtml, /Gastrointestinal/);
  });

  test('electrolyte: the acidosis differential follows the calculated gap, not a conflicting wizard selection', () => {
    const normalGap = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, na: '140', cl: '114', hco3: '18', ph: '7.30' });
    assert.match(normalGap.printWorkupHtml, /Metabolic Acidosis:.*NAGMA|Metabolic Acidosis:.*Normal Anion Gap/);
    assert.doesNotMatch(normalGap.printWorkupHtml, /HAGMA/);
    const highGap = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, na: '140', cl: '100', hco3: '18', ph: '7.30', 'w-acido-ag': 'normal' });
    assert.match(highGap.printWorkupHtml, /Metabolic Acidosis:.*HAGMA/);
    const noLabs = computeElectrolyteView({ ...INITIAL_ELECTROLYTE_FIELDS, hco3: '18', ph: '7.30' });
    assert.match(noLabs.printWorkupHtml, /Metabolic Acidosis:.*HAGMA/, 'default high selection still drives it without a gap');
  });

  test('NEWS2: missing SpO2 stays incomplete but escalates on the tier the known parameters already reach', () => {
    const high = evalNEWS2({ ...INITIAL_CHOICES, 'news-spo2': '', 'news-rr': '3', 'news-sbp': '3', 'news-hr': '1' });
    assert.equal(high.incomplete, true);
    assert.equal(high.display, '--');
    assert.match(high.badgeClass, /risk-vhigh/);
    assert.match(high.html, /High Risk/);
    const mid = evalNEWS2({ ...INITIAL_CHOICES, 'news-spo2': '', 'news-rr': '2', 'news-sbp': '2', 'news-hr': '1' });
    assert.match(mid.badgeText, /at least Medium/);
    const single = evalNEWS2({ ...INITIAL_CHOICES, 'news-spo2': '', 'news-rr': '3' });
    assert.match(single.html, /แจ้งทีมแพทย์/);
    const low = evalNEWS2({ ...INITIAL_CHOICES, 'news-spo2': '' });
    assert.equal(low.badgeText, 'Incomplete — select SpO2 band');
  });

  test('home medication: one ERIG vial count for note and field; clearing small wound restores weight-based count', () => {
    const f = { 'home-med-erig': true, 'home-med-erig-unit': '2400', 'home-med-erig-vials': '3', 'home-med-erig-small': true };
    assert.equal(effectiveErigVials(f), '1');
    assert.match(compileHomeMedNote(f), /เบิก 1 Vial/);
    const cleared = { ...f, 'home-med-erig-small': false };
    assert.equal(effectiveErigVials(cleared), '3');
    assert.match(compileHomeMedNote(cleared), /เบิก 3 Vial/);
  });

  test('home medication page: the vial field shows the requested count', async () => {
    const w = await load('/tools/home-medication');
    const vials = $(w, 'home-med-erig-vials');
    click($(w, 'home-med-erig-small'));
    assert.equal(vials.value, '1');
    assert.equal(vials.readOnly, true);
  });

  test('NIHSS: blur parsing matches the total — trailing text clears, decimals truncate, clamp kept', () => {
    assert.equal(clampNihss('1a-1', '1x'), '');
    assert.equal(clampNihss('1a-1', '1.5'), '1');
    assert.equal(clampNihss('1a-1', '0.9'), '0');
    assert.equal(clampNihss('1a-1', '.5'), '0');
    assert.equal(clampNihss('1a-1', '9'), '3');
    assert.equal(clampNihss('1a-1', '-2'), '0');
    assert.equal(clampNihss('5a-1', 'x'), 'X');
    assert.equal(nihssTotals({ '1a-1': clampNihss('1a-1', '1.5') }, { strict: false })[1], 1);
  });

  test('NIHSS: a long X reason has a wrapping print copy; an empty one keeps its box', async () => {
    const w = await load('tools/nihss.html');
    const prints = w.document.querySelectorAll('.x-reason-print');
    assert.equal(prints.length, 3);
    assert.equal(w.document.querySelectorAll('.x-reason.has-reason').length, 0);
  });

  test('ScoreHub NEWS2: Scale 2 has its own bands and sets the matching oxygen status', async () => {
    const w = await load('tools/score-hub.html');
    assert.equal(w.document.getElementById('news-spo2-scale2'), null);
    click($(w, 'news-spo2-scale-2'));
    const band = (b) => w.document.querySelector(`#news-spo2-scale2 button[data-band="${b}"]`);
    assert.match(band('s2-1-o2').textContent, /93-94 on O2 \(\+1\)/);
    click(band('s2-1-o2'));
    // SpO2 +1 and supplemental O2 +2.
    assert.equal(text(w, 'news2-score-val'), '3');
    assert.ok(band('s2-1-o2').classList.contains('selected'));
    assert.ok(!band('s2-1-lo').classList.contains('selected'), 'same points, different band: not highlighted');
    assert.equal(w.document.querySelector('button[data-field="news-o2"][data-val="0"]').disabled, true);
    click(band('s2-0-air'));
    assert.equal(text(w, 'news2-score-val'), '0');
    click($(w, 'news-spo2-scale-1'));
    assert.equal(w.document.getElementById('news-spo2-scale2'), null);
  });

  test('ScoreHub NEWS2: re-pressing the current scale keeps SpO2; a scale change requires a new band', async () => {
    const w = await load('tools/score-hub.html');
    click($(w, 'news-spo2-scale-2'));
    assert.equal(text(w, 'news2-score-val'), '--', 'scale change leaves SpO2 unselected');
    assert.match(text(w, 'news2-risk-badge'), /Incomplete/);
    const band = (b) => w.document.querySelector(`#news-spo2-scale2 button[data-band="${b}"]`);
    click(band('s2-3-lo'));
    assert.equal(text(w, 'news2-score-val'), '3');
    click($(w, 'news-spo2-scale-2'));
    assert.equal(text(w, 'news2-score-val'), '3', 're-pressing Scale 2 is a no-op');
    assert.ok(band('s2-3-lo').classList.contains('selected'));
    click($(w, 'news-spo2-scale-1'));
    assert.equal(text(w, 'news2-score-val'), '--');
    assert.equal(w.document.querySelectorAll('button[data-field="news-spo2"].selected').length, 0);
    assert.equal(evalNEWS2({ ...INITIAL_CHOICES, 'news-spo2': '' }).incomplete, true);
  });

  test('burn page: formula cards above 5,000 mL/hr are labelled estimates; the shock badge says +25% only when added', async () => {
    const w = await load('tools/burn-manager.html');
    // 150 kg, 80% TBSA, electrical, 4 h, shock, blank rate: formula 6,000 mL/hr (at the ADR-48 ceiling).
    set(w, 'input-weight', '150');
    set(w, 'select-mechanism', 'electrical');
    set(w, 'input-elapsed', '4');
    set(w, 'input-direct-tbsa', '80');
    click($(w, 'check-hypotensive'));
    assert.equal(text(w, 'val-first8h-rate'), '6000 mL/hr');
    assert.match(text(w, 'val-time-remaining-desc'), /ค่าประมาณตามสูตร ไม่ใช่อัตราที่สั่ง: เกินอัตราสูงสุดที่กรอกได้ 5,000 mL\/hr/);
    assert.equal(text(w, 'badge-modified-shock'), 'Shock: ถึงเพดาน ไม่ +25% · ค่าประมาณ');
    assert.match(text(w, 'val-time-remaining-desc'), /ไม่ปรับเพิ่ม \+25% เพราะอัตราตามสูตรถึงเพดานแล้ว/);
    assert.doesNotMatch(text(w, 'val-time-remaining-desc'), /ปรับเพิ่ม \+25% สำหรับภาวะช็อก/);
    assert.match(text(w, 'val-parkland-time-desc'), /ค่าประมาณตามสูตร ไม่ใช่อัตราที่สั่ง/);
    assert.match(text(w, 'titration-status-title'), /ห้ามเพิ่มอัตรา: ให้ไม่เกิน 5,000 mL\/hr/);
    // A small burn in shock: the +25% was added and no estimate note appears.
    set(w, 'input-weight', '70');
    set(w, 'select-mechanism', 'thermal');
    set(w, 'input-elapsed', '1');
    set(w, 'input-direct-tbsa', '20');
    assert.equal(text(w, 'badge-modified-shock'), 'Shock +25%');
    assert.match(text(w, 'val-time-remaining-desc'), /ปรับเพิ่ม \+25% สำหรับภาวะช็อก/);
    assert.doesNotMatch(text(w, 'val-time-remaining-desc'), /ค่าประมาณตามสูตร/);
  });

  test('burn page: in shock a card above the catch-up ceiling is an estimate; a ceiling-cut raise shows its real %', async () => {
    const w = await load('tools/burn-manager.html');
    // 35 y, 70 kg, 20% TBSA, thermal, no prehospital fluid, shock, blank rate.
    // Brooke 2,800 mL/24 h → ADR-48 ceiling floor(2 × 2800 / 16) = 350 mL/hr, the active titration limit.
    set(w, 'input-age', '35');
    set(w, 'input-weight', '70');
    set(w, 'select-mechanism', 'thermal');
    set(w, 'input-direct-tbsa', '20');
    click($(w, 'check-hypotensive'));
    // 1 h: Parkland 400 → 500 mL/hr (+25%, under its own ceiling) but above the 350 mL/hr titration limit.
    set(w, 'input-elapsed', '1');
    assert.equal(text(w, 'val-parkland-first8h-rate'), '500 mL/hr');
    assert.match(text(w, 'val-parkland-time-desc'), /ค่าประมาณตามสูตร ไม่ใช่อัตราที่สั่ง: เกินเพดาน catch-up 350 mL\/hr/);
    assert.equal(text(w, 'badge-parkland-shock'), 'Shock +25% · ค่าประมาณ');
    assert.equal(text(w, 'val-first8h-rate'), '250 mL/hr');
    assert.doesNotMatch(text(w, 'val-time-remaining-desc'), /ค่าประมาณตามสูตร/);
    // 3.5 h: Brooke baseline 1,400 / 4.5 = 311 → +25% would be 389, the ceiling stops it at 350 (+12.5%).
    set(w, 'input-elapsed', '3.5');
    assert.equal(text(w, 'val-first8h-rate'), '350 mL/hr');
    assert.equal(text(w, 'badge-modified-shock'), 'Shock +12.5% (ถึงเพดาน)');
    assert.match(text(w, 'val-time-remaining-desc'), /ได้เพียง \+12\.5% เพราะถึงเพดานแล้ว ไม่ครบ \+25% \(Baseline: 311 mL\/hr\)/);
    assert.doesNotMatch(text(w, 'val-time-remaining-desc'), /ปรับเพิ่ม \+25% สำหรับภาวะช็อก/);
    assert.match(text(w, 'titration-status-title'), /เป็น 350 mL\/hr \(\+12\.5% — ถึงเพดาน ไม่ครบ \+25%\)/);
    assert.doesNotMatch(text(w, 'titration-status-title'), /\(\+25%\)/);
  });

  test('burn page: badInput is read on every input event, even when the value stays empty', async () => {
    const w = await load('tools/burn-manager.html');
    set(w, 'input-weight', '70');
    const el = $(w, 'input-current-rate');
    const fire = (badInput) => act(() => {
      Object.defineProperty(el, 'validity', { configurable: true, value: { badInput } });
      el.dispatchEvent(new w.Event('input', { bubbles: true }));
    });
    fire(true); // blank -> "-": value stays '' so React fires no onChange
    assert.equal(text(w, 'titration-status-title'), 'อัตราที่ให้อยู่ไม่ถูกต้อง');
    fire(false); // cleared
    assert.notEqual(text(w, 'titration-status-title'), 'อัตราที่ให้อยู่ไม่ถูกต้อง');
  });
});
