// @vitest-environment jsdom
/**
 * Urgent Clinic Home Medication: 24 h draft retention (the draft holds the HN),
 * ERIG/HRIG auto-calc ceilings, blank print via afterprint, note compilation, and print layout.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, set, click } from './helpers/page.jsx';
import { compileHomeMedNote } from '../src/pages/tools/homeMedicationModel.js';

afterAll(unload);
const KEY = 'er-hub-home-med-draft';
const DAY = 24 * 60 * 60 * 1000;

describe('Home Medication draft retention', () => {
  test('a fresh timestamped draft is restored', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html', { storage: { [KEY]: JSON.stringify({ savedAt: Date.now() - 1000, fields: { 'ernote-hn': '555' } }) } });
    assert.equal($(w, 'ernote-hn').value, '555');
  });
  test('a draft older than 24 h is discarded and removed', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html', { storage: { [KEY]: JSON.stringify({ savedAt: Date.now() - DAY - 1000, fields: { 'ernote-hn': '666' } }) } });
    assert.equal($(w, 'ernote-hn').value, '');
    assert.equal(w.localStorage.getItem(KEY), null);
  });
  test('a legacy un-timestamped draft is discarded', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html', { storage: { [KEY]: JSON.stringify({ 'ernote-hn': '777' }) } });
    assert.equal($(w, 'ernote-hn').value, '');
    assert.equal(w.localStorage.getItem(KEY), null);
  });
  test('visibilitychange purges an expired draft and resets the visible form', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html', { storage: { [KEY]: JSON.stringify({ savedAt: Date.now() - 1000, fields: { 'ernote-hn': '888' } }) } });
    assert.equal($(w, 'ernote-hn').value, '888');
    w.localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now() - DAY - 1000, fields: { 'ernote-hn': '888' } }));
    Object.defineProperty(w.document, 'visibilityState', { value: 'visible', configurable: true });
    act(() => { w.document.dispatchEvent(new w.Event('visibilitychange')); });
    assert.equal($(w, 'ernote-hn').value, '');
    assert.equal(w.localStorage.getItem(KEY), null);
  });
});

describe('Home Medication behavior', () => {
  test('HRIG and ERIG auto-calc obey 20/40 IU/kg and 1500/3000 IU ceilings', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    set(w, 'home-med-weight', '60');
    assert.equal($(w, 'home-med-erig-weight').value, '60');
    assert.equal($(w, 'home-med-erig-unit').value, '2400');
    assert.equal($(w, 'home-med-hrig-unit').value, '1200');
    set(w, 'home-med-weight', '100');
    assert.equal($(w, 'home-med-erig-unit').value, '3000');
    assert.equal($(w, 'home-med-hrig-unit').value, '1500');
    set(w, 'home-med-weight', '');
    assert.equal($(w, 'home-med-erig-unit').value, '');
    assert.equal($(w, 'home-med-hrig-unit').value, '');
  });

  test('Print Blank Order clears fields for print and restores them only on afterprint', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    set(w, 'ernote-hn', '999001');
    click($(w, 'home-med-amox-500'));
    let duringPrint = null;
    w.print = () => { duringPrint = [$(w, 'ernote-hn').value, $(w, 'home-med-amox-500').checked]; };
    const blankBtn = [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Print Blank Order');
    click(blankBtn);
    assert.deepEqual(duringPrint, ['', false]);
    assert.equal($(w, 'ernote-hn').value, '', 'stays cleared until afterprint');
    act(() => { w.dispatchEvent(new w.Event('afterprint')); });
    assert.equal($(w, 'ernote-hn').value, '999001');
    assert.equal($(w, 'home-med-amox-500').checked, true);
  });

  test('Clear resets all fields and removes local draft', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    set(w, 'ernote-hn', '12345');
    set(w, 'home-med-weight', '60');
    assert.ok(w.localStorage.getItem(KEY));
    const clearBtn = [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Clear');
    click(clearBtn);
    assert.equal($(w, 'ernote-hn').value, '');
    assert.equal($(w, 'home-med-erig-unit').value, '');
    assert.equal(w.localStorage.getItem(KEY), null);
  });

  test('compileHomeMedNote formats patient metadata, drugs and ERIG/HRIG cleanly', () => {
    const note = compileHomeMedNote({
      'ernote-hn': '5551234',
      'home-med-diag': 'Dog bite',
      'home-med-weight': '60',
      'home-med-allergy-none': true,
      'home-med-amox-500': true,
      'home-med-erig': true,
      'home-med-erig-unit': '2400',
      'home-med-erig-vials': '3',
      'home-med-erig-large': true,
      'home-med-erig-obs': true,
      'home-med-doctor': 'Dr. A',
    });
    assert.match(note, /HN: 5551234/);
    assert.match(note, /Diagnosis: Dog bite/);
    assert.match(note, /BW: 60 kg/);
    assert.match(note, /Amoxicillin \(500 mg\)/);
    assert.match(note, /ERIG \(Max 40 IU\/kg\): sig ฉีดรอบแผล \+ IM ส่วนที่เหลือ ไม่เกิน 2400 Unit, เบิก 3 Vial \(แผลใหญ่\/เบิกตามน้ำหนัก\)/);
    assert.match(note, /ให้สังเกตอาการหลังฉีด 30 นาที/);
    assert.match(note, /แพทย์ผู้สั่งการรักษา: Dr\. A/);
  });

  test('pure React page leaks no legacy window globals', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    assert.equal(w.printBlank, undefined);
    assert.equal(w.saveDraft, undefined);
  });

  test('editing #home-med-erig-weight syncs top weight and recalculates ERIG/HRIG doses', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    set(w, 'home-med-erig-weight', '60');
    assert.equal($(w, 'home-med-weight').value, '60');
    assert.equal($(w, 'home-med-erig-unit').value, '2400');
    assert.equal($(w, 'home-med-erig-vials').value, '3');
    assert.equal($(w, 'home-med-hrig-unit').value, '1200');
    assert.equal($(w, 'home-med-hrig-ml').value, '8.00');
  });

  test('mutually exclusive checkbox pairs uncheck their counterpart and allergy-yes wins in legacy drafts', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    click($(w, 'home-med-allergy-none'));
    assert.equal($(w, 'home-med-allergy-none').checked, true);
    click($(w, 'home-med-allergy-yes'));
    assert.equal($(w, 'home-med-allergy-yes').checked, true);
    assert.equal($(w, 'home-med-allergy-none').checked, false);

    click($(w, 'home-med-erig-small'));
    click($(w, 'home-med-erig-large'));
    assert.equal($(w, 'home-med-erig-large').checked, true);
    assert.equal($(w, 'home-med-erig-small').checked, false);

    click($(w, 'home-med-dt-1dose'));
    click($(w, 'home-med-dt-course'));
    assert.equal($(w, 'home-med-dt-course').checked, true);
    assert.equal($(w, 'home-med-dt-1dose').checked, false);

    click($(w, 'home-med-rabies-booster-1dose'));
    click($(w, 'home-med-rabies-booster-2dose'));
    assert.equal($(w, 'home-med-rabies-booster-2dose').checked, true);
    assert.equal($(w, 'home-med-rabies-booster-1dose').checked, false);

    const note = compileHomeMedNote({
      'home-med-allergy-none': true,
      'home-med-allergy-yes': true,
      'home-med-allergy-detail': 'Penicillin',
    });
    assert.match(note, /ประวัติแพ้ยา: แพ้ยา Penicillin/);
    assert.doesNotMatch(note, /ไม่แพ้ยา/);
  });

  test('clipboard failure shows inline error state without calling window.alert', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    let alerted = false;
    w.alert = () => { alerted = true; };
    Object.defineProperty(w.navigator, 'clipboard', { value: undefined, configurable: true });
    click($(w, 'copy-btn'));
    assert.equal(alerted, false);
    assert.equal($(w, 'copy-btn').textContent, 'คัดลอกไม่สำเร็จ');
  });

  test('Phase 3 UI/UX: category jump pills, live selected counter, and category IDs', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    assert.ok(w.document.querySelector('.hm-jump-bar.no-print'));
    ['hm-cat-bite', 'hm-cat-wound', 'hm-cat-pain', 'hm-cat-other', 'hm-cat-imm'].forEach((id) => {
      assert.ok($(w, id), `row #${id} should exist`);
    });
    assert.match($(w, 'hm-selected-count').textContent, /เลือกแล้ว 0 รายการ/);
    click($(w, 'home-med-amox-500'));
    click($(w, 'home-med-erig'));
    assert.match($(w, 'hm-selected-count').textContent, /เลือกแล้ว 2 รายการ/);
  });
});

test('print hides .no-print blocks, so the guideline drawer never spills onto a second page', async () => {
  const w = await load('tools/Urgent-Clinic-Home-Medication.html');
  assert.ok(w.document.querySelector('.reference-card.no-print'));
  // The page's sheets are mounted as <style> while it is on screen
  const css = [...w.document.querySelectorAll('style[data-page-style]')].map((st) => st.textContent).join('\n');
  const hidden = /@media print\s*\{[^@]*?\.no-print\s*\{\s*display:\s*none !important;/.test(css);
  assert.ok(hidden);
});
