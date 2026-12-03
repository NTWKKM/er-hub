// @vitest-environment jsdom
/**
 * Urgent Clinic Home Medication: 24 h draft retention (the draft holds the HN) and print layout.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, set } from './helpers/page.jsx';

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
    w.document.dispatchEvent(new w.Event('visibilitychange'));
    assert.equal($(w, 'ernote-hn').value, '');
    assert.equal(w.localStorage.getItem(KEY), null);
  });
});

describe('Home Medication behavior and cleanup', () => {
  test('HRIG and ERIG auto-calc obey 20/40 IU/kg and 1500/3000 IU ceilings', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    set(w, 'home-med-weight', '60');
    assert.equal($(w, 'home-med-erig-unit').value, '2400');
    assert.equal($(w, 'home-med-hrig-unit').value, '1200');
    set(w, 'home-med-weight', '100');
    assert.equal($(w, 'home-med-erig-unit').value, '3000');
    assert.equal($(w, 'home-med-hrig-unit').value, '1500');
  });

  test('printBlank clears fields for print and restores them only on afterprint', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    set(w, 'ernote-hn', '999001');
    let duringPrint = null;
    w.print = () => { duringPrint = $(w, 'ernote-hn').value; };
    w.printBlank();
    assert.equal(duringPrint, '');
    assert.equal($(w, 'ernote-hn').value, '', 'stays cleared until afterprint');
    w.dispatchEvent(new w.Event('afterprint'));
    assert.equal($(w, 'ernote-hn').value, '999001');
  });

  test('unmounting cleans up window action globals', async () => {
    const w = await load('tools/Urgent-Clinic-Home-Medication.html');
    assert.equal(typeof w.printBlank, 'function');
    await unload();
    assert.equal(w.printBlank, undefined);
    assert.equal(w.copyNote, undefined);
    assert.equal(w.clearNote, undefined);
    assert.equal(w.printNote, undefined);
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
