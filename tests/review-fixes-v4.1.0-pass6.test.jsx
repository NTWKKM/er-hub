/**
 * Regressions for the sixth v4.1.0 review pass: each test pins one fixed behaviour.
 */
import { describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { ELECTROLYTE_ENGINE } from '../src/engines/electrolyte-engine.js';
import { BurnEngine } from '../src/engines/burn-engine.js';
import { computeBurnView, buildBurnEmrNote, INITIAL_INHAL, INITIAL_HBO } from '../src/pages/tools/burnManagerModel.js';
import { computeElectrolyteView, INITIAL_ELECTROLYTE_FIELDS } from '../src/pages/tools/electrolyteHubModel.js';

// 35 y, 70 kg, 20% TBSA, thermal, 1 h: Brooke 2,800 mL/24 h → ADR-48 ceiling floor(2 × 2800 / 16) = 350 mL/hr.
const BURN = {
  age: '35', weight: '70', elapsed: '1', prehospital: '0', mechanism: 'thermal', pigmenturia: false, directTbsa: '20', isDirectMode: true,
  measuredUo: '20', hypotensive: false, bolusMlKg: 20, cohb: '0', pregnant: false, coO2: 'nrb_100', lactate: '', paintedRegions: {},
  inhal: INITIAL_INHAL, hboManual: INITIAL_HBO, abaManual: {}, currentRate: '',
};

describe('v4.1.0 review pass 6', () => {
  test('phosphate: missing value is unknown (null), never a severe dose; 0 mg/dL stays a measured value', () => {
    for (const missing of [null, undefined, '', NaN]) {
      assert.equal(ELECTROLYTE_ENGINE.calcPhosphateRepletion(missing, 9, 70), null, String(missing));
    }
    assert.equal(ELECTROLYTE_ENGINE.calcPhosphateRepletion(-1, 9, 70), null);
    const zero = ELECTROLYTE_ENGINE.calcPhosphateRepletion(0, 9, 70);
    assert.equal(zero.caPo4Product, 0);
    assert.match(zero.severity, /Severe/);
  });

  test('NAGMA with positive UAG and acidic urine: no serum K⁺ means no Type 4 / Type 2 choice', () => {
    const base = { anionGap: 8, uag: 15, urinePh: 5.0 };
    for (const serumK of [null, undefined, NaN, 0]) {
      const r = ELECTROLYTE_ENGINE.evaluateMetabolicAcidosisWorkup({ ...base, serumK });
      assert.match(r.nextAction, /Measure serum K⁺/, String(serumK));
      assert.doesNotMatch(r.category, /Proximal RTA \(Type 2 RTA\)|Hyperkalemic RTA/, String(serumK));
    }
    assert.match(ELECTROLYTE_ENGINE.evaluateMetabolicAcidosisWorkup({ ...base, serumK: 5.5 }).category, /Type 4/);
    assert.match(ELECTROLYTE_ENGINE.evaluateMetabolicAcidosisWorkup({ ...base, serumK: 4.0 }).category, /Type 2/);
  });

  test('electrolyte hub: blank serum K⁺ is passed as missing, not 4.0', () => {
    const f = { ...INITIAL_ELECTROLYTE_FIELDS, k: '', 'w-acido-ag': 'normal', 'w-acido-uag': 'pos', 'w-acido-uph': 'acid' };
    const v = computeElectrolyteView(f);
    assert.match(v.wAcidoHtml, /Measure serum K⁺/);
    assert.doesNotMatch(v.wAcidoHtml, /Proximal RTA \(Type 2 RTA\)/);
    const withK = computeElectrolyteView({ ...f, k: '4.0' });
    assert.match(withK.wAcidoHtml, /Proximal RTA/);
  });

  test('burn engine: an adjustment never rounds back onto the current rate', () => {
    const target = { targetMlHrMin: 35, targetMlHrMax: 70 };
    const shock = BurnEngine.getUrineOutputTitration(1.1, 20, target, true, 70, 20);
    assert.equal(shock.suggestedRate, 1.4);
    assert.ok(shock.adjustedRateMin > 1.1 && shock.adjustedRateMax > 1.1);
    assert.equal(BurnEngine.getUrineOutputTitration(1, 20, target, true, 70, 20).suggestedRate, 1.3);
    const over = BurnEngine.getUrineOutputTitration(1, 100, target, false, 70, 20);
    assert.ok(over.adjustedRateMin < 1 && over.adjustedRateMax < 1 && over.adjustedRateMin > 0);
    // Whole-number results are unchanged.
    assert.equal(BurnEngine.getUrineOutputTitration(270, 20, target, true, 70, 20).suggestedRate, 338);
  });

  test('burn shock: a fractional rate is raised, never lowered, in the headline', () => {
    const v = computeBurnView({ ...BURN, hypotensive: true, currentRate: '1.1' });
    assert.match(v.titrationTitleHtml, /\(1\.1 mL\/hr\) เป็น 1\.4 mL\/hr \(\+25%\)/);
  });

  test('burn shock: only a clipped suggested rate is "ถึงเพดาน"; a clipped range maximum keeps +25% and its note', () => {
    const v = computeBurnView({ ...BURN, hypotensive: true, currentRate: '270' }); // 338 ≤ 350, max 351 → 350
    assert.match(v.titrationTitleHtml, /เป็น 338 mL\/hr \(\+25%\)/);
    assert.match(v.titrationDescHtml, /324-350 mL\/hr — จำกัดไว้ไม่เกินเพดาน catch-up 350 mL\/hr/);
  });

  test('burn shock: the formula estimate under the titration names the raise actually added', () => {
    // 3.5 h: Brooke baseline 311 → ceiling stops the +25% at 350 (+12.5%).
    const partial = computeBurnView({ ...BURN, elapsed: '3.5', hypotensive: true, currentRate: '300' });
    assert.doesNotMatch(partial.titrationDescHtml, /ค่าประมาณตามสูตร \+25%/);
    assert.match(partial.titrationDescHtml, /ค่าประมาณตามสูตรสำหรับภาวะช็อก \+12\.5% — ถึงเพดาน ไม่ครบ \+25%: 350 mL\/hr/);
    const atCap = computeBurnView({ ...BURN, elapsed: '3.5', hypotensive: true, currentRate: '400' });
    assert.match(atCap.titrationDescHtml, /ค่าประมาณตามสูตรสำหรับภาวะช็อก \+12\.5%/);
    const full = computeBurnView({ ...BURN, hypotensive: true, currentRate: '200' });
    assert.match(full.titrationDescHtml, /ค่าประมาณตามสูตรสำหรับภาวะช็อก \+25%: 250 mL\/hr/);
  });

  test('burn shock: a zero rate at a zero baseline is no increase, not +25%', () => {
    const v = computeBurnView({ ...BURN, weight: '', hypotensive: true });
    assert.equal(v.fluid.first8hHourlyRate, 0);
    assert.equal(v.modifiedShockBadge, 'Shock: ไม่มีอัตราให้ปรับ');
    assert.doesNotMatch(v.timeRemainingHtml, /\+25%|ถึงเพดาน/);
  });

  test('burn: when the 5,000 mL/hr cap removes the increase, title, description and EMR all say so', () => {
    const v = computeBurnView({ ...BURN, currentRate: '5000' }); // UO 20 < target → +20% would be 6,000
    assert.match(v.titrationTitleHtml, /ห้ามเพิ่มอัตรา/);
    assert.doesNotMatch(v.titrationTitleHtml + v.titrationDescHtml, /ปรับเพิ่มอัตราสารน้ำขึ้น|Gradual Titration/);
    assert.match(v.titrationDescHtml, /ให้ไม่เกิน 5,000 mL\/hr/);
    assert.match(buildBurnEmrNote(BURN, v, 'Thermal'), /Active Titration Plan: .*ห้ามเพิ่มอัตรา/);
    // A partial increase names the capped rate.
    const partial = computeBurnView({ ...BURN, currentRate: '4500' });
    assert.match(partial.titrationTitleHtml, /ปรับเพิ่มอัตราสารน้ำได้ถึง 5,000 mL\/hr \(ถึงขีดจำกัด\)/);
    // An uncapped recommendation keeps the engine text.
    const plain = computeBurnView({ ...BURN, currentRate: '200' });
    assert.match(plain.titrationTitleHtml, /ปรับเพิ่มอัตราสารน้ำขึ้น 10%–30%/);
  });
});
