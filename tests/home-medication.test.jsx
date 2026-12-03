// @vitest-environment jsdom
/**
 * Urgent Clinic Home Medication: 24 h draft retention (the draft holds the HN) and print layout.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $ } from './helpers/page.jsx';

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
});

test('print hides .no-print blocks, so the guideline drawer never spills onto a second page', async () => {
  const w = await load('tools/Urgent-Clinic-Home-Medication.html');
  assert.ok(w.document.querySelector('.reference-card.no-print'));
  // The page's sheets are mounted as <style> while it is on screen
  const css = [...w.document.querySelectorAll('style[data-page-style]')].map((st) => st.textContent).join('\n');
  const hidden = /@media print\s*\{[^@]*?\.no-print\s*\{\s*display:\s*none !important;/.test(css);
  assert.ok(hidden);
});
