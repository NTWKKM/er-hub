// @vitest-environment jsdom
/**
 * ER NOTE: 24 h draft retention (PHI), v1 migration, draft save/reload, template scores.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set, setAll, pick, click, flush } from './helpers/page.jsx';

afterAll(unload);
const DAY = 24 * 60 * 60 * 1000;

// The draft a page saved, as another visit to the same page would find it
function savedDraft(w) {
  const storage = {};
  for (let i = 0; i < w.localStorage.length; i++) storage[w.localStorage.key(i)] = w.localStorage.getItem(w.localStorage.key(i));
  return { storage, search: '?draft=' + w.ErNote.getCurrentDraftId() };
}
const call = (fn) => act(() => { fn(); });

describe('ER NOTE draft retention (PHI: HN must not persist > 24 h)', () => {
  const now = Date.now();
  const seed = () => ({
    'ernote-registry': JSON.stringify({ version: 2, drafts: [
      { id: 'd_fresh_1', template: 'sepsis', hn: '111', cc: '', updatedAt: now - 60 * 1000 },
      { id: 'd_old_1', template: 'sepsis', hn: '222', cc: '', updatedAt: now - DAY - 1000 },
      { id: 'd_future_1', template: 'trauma', hn: '333', cc: '', updatedAt: now + 10 * DAY },
    ] }),
    'ernote-draft-sepsis-d_fresh_1': JSON.stringify({ 'ernote-hn': '111' }),
    'ernote-draft-sepsis-d_old_1': JSON.stringify({ 'ernote-hn': '222' }),
    'ernote-draft-trauma-d_future_1': JSON.stringify({ 'ernote-hn': '333' }),
    'ernote-draft-chest-pain-d_orphan_1': JSON.stringify({ 'ernote-hn': '444' }),
    'unrelated-key': 'keep',
  });
  test('expired, future-dated and orphaned drafts are purged on open; a fresh draft survives', async () => {
    const w = await load('tools/er-note/index.html', { storage: seed() });
    const ls = w.localStorage;
    assert.deepEqual(JSON.parse(ls.getItem('ernote-registry')).drafts.map((d) => d.id), ['d_fresh_1']);
    assert.notEqual(ls.getItem('ernote-draft-sepsis-d_fresh_1'), null);
    ['ernote-draft-sepsis-d_old_1', 'ernote-draft-trauma-d_future_1', 'ernote-draft-chest-pain-d_orphan_1'].forEach((k) => assert.equal(ls.getItem(k), null, k));
    assert.equal(ls.getItem('unrelated-key'), 'keep');
  });
  test('purgeExpired removes a draft once it crosses the TTL', async () => {
    const w = await load('tools/er-note/index.html', { storage: seed() });
    assert.equal(w.ErNote.registry.TTL_MS, DAY);
    assert.equal(w.ErNote.registry.purgeExpired(now + DAY), 2);
    assert.equal(w.localStorage.getItem('ernote-draft-sepsis-d_fresh_1'), null);
  });
  test('a v1 draft with no edit time is discarded; one with a stored time keeps it and expires on it', async () => {
    let w = await load('tools/er-note/index.html', { storage: { 'ernote-draft-sepsis': JSON.stringify({ 'ernote-hn': '888' }) } });
    assert.equal(w.localStorage.getItem('ernote-draft-sepsis'), null);
    assert.equal(JSON.parse(w.localStorage.getItem('ernote-registry') || '{"drafts":[]}').drafts.length, 0);
    const edited = Date.now() - 60 * 1000;
    w = await load('tools/er-note/index.html', { storage: { 'ernote-draft-trauma': JSON.stringify({ 'ernote-hn': '999', savedAt: edited }) } });
    const reg = JSON.parse(w.localStorage.getItem('ernote-registry'));
    assert.equal(reg.drafts.length, 1);
    assert.equal(reg.drafts[0].updatedAt, edited);
    assert.equal(w.ErNote.registry.purgeExpired(edited + DAY), 2);
  });
  test('a draft another tab saved after the purge read the clock survives', async () => {
    const w = await load('tools/er-note/index.html');
    const purgeNow = Date.now();
    w.localStorage.setItem('ernote-registry', JSON.stringify({ version: 2, drafts: [{ id: 'd_later_1', template: 'sepsis', hn: '321', cc: '', updatedAt: purgeNow + 50 }] }));
    w.localStorage.setItem('ernote-draft-sepsis-d_later_1', '{}');
    assert.equal(w.ErNote.registry.purgeExpired(purgeNow), 0);
    assert.notEqual(w.localStorage.getItem('ernote-draft-sepsis-d_later_1'), null);
  });
});

describe('ER NOTE templates', () => {
  test('a reopened draft shows its score, and Clear returns it to zero', async () => {
    const w = await load('tools/er-note/chest-pain.html');
    ['heart-history', 'heart-ecg', 'heart-age', 'heart-rf', 'heart-trop'].forEach((n) => pick(w, n, '2'));
    const again = await load('tools/er-note/chest-pain.html', savedDraft(w));
    assert.match(text(again, 'heart-line'), /10\/10/);
    call(() => again.clearNote());
    assert.match(text(again, 'heart-line'), /0\/10/);
    assert.equal(again.ErNote.getCurrentDraftId(), null);
  });
  test('sepsis: vital signs drive the score after a draft is reopened', async () => {
    const w = await load('tools/er-note/sepsis.html');
    setAll(w, { 'sepsis-bp': '120/80', 'sepsis-rr': 16 });
    const again = await load('tools/er-note/sepsis.html', savedDraft(w));
    setAll(again, { 'sepsis-bp': '70/40', 'sepsis-rr': 30 });
    assert.equal(text(again, 'news2-score'), '6');
  });
  test('sepsis: a score chosen by hand is kept, before and after reload', async () => {
    const w = await load('tools/er-note/sepsis.html');
    set(w, 'sepsis-hr', 120);
    click($(w, 'sirs-hr'));
    pick(w, 'news2-hr', '0');
    set(w, 'sepsis-temp', 37);
    assert.equal($(w, 'sirs-hr').checked, false);
    const again = await load('tools/er-note/sepsis.html', savedDraft(w));
    set(again, 'sepsis-temp', 37.2);
    assert.equal($(again, 'sirs-hr').checked, false);
    assert.equal(again.document.querySelector('input[name="news2-hr"]:checked').value, '0');
  });
  test('sepsis: RR 30 selects the ≥25 band, not ≤8 with the same points, also after reload', async () => {
    const band = (w) => [...w.document.querySelectorAll('input[name="news2-rr"]')].findIndex((r) => r.checked);
    const w = await load('tools/er-note/sepsis.html');
    set(w, 'sepsis-rr', 30);
    assert.equal(band(w), 4);
    const again = await load('tools/er-note/sepsis.html', savedDraft(w));
    assert.equal(band(again), 4);
    set(again, 'sepsis-rr', 16);
    assert.equal(band(again), 2);
  });
  test('sepsis: vital signs and lactate reach the copied note; MEWS 2 is medium', async () => {
    const w = await load('tools/er-note/sepsis.html');
    setAll(w, { 'sepsis-bp': '91/52', 'sepsis-lactate': 4.4, 'sepsis-hr': 115 });
    call(() => w.copyNote());
    await flush(10);
    assert.match(w.copied, /BP \(mmHg\): 91\/52/);
    assert.match(w.copied, /Lactate \(mmol\/L\): 4\.4/);
    assert.match(text(w, 'mews-line'), /medium/);
  });
  test('bite: the risk box follows the plan', async () => {
    const w = await load('tools/er-note/mammalian-bite.html');
    const box = () => text(w, 'bite-float-status');
    pick(w, 'bite-animal', 'Dog');
    pick(w, 'rabies-prior', 'Naive');
    const cat = (n) => click(w.document.querySelectorAll('input[name="bite-category"]')[n]);
    cat(2); assert.match(box(), /HIGH.*RIG\+Vax.*III/);
    cat(1); assert.match(box(), /MEDIUM.*Vax/); assert.doesNotMatch(box(), /RIG/);
    cat(0); assert.match(box(), /LOW.*No PEP/);
    pick(w, 'tet-wound', 'dirty / major');
    pick(w, 'tet-history', '≥3 doses, last <5 yr');
    assert.match(box(), /LOW.*None/);
    pick(w, 'tet-history', '≥3 doses, last 5–<10 yr');
    assert.match(box(), /MEDIUM.*Booster/);
    pick(w, 'tet-history', '<3 doses or unknown');
    assert.match(box(), /HIGH.*Td\+TIG/);
  });
  test('trauma: no TIG after 3 doses, GCS needs all parts, 15 is not 13-14, and the band is saved', async () => {
    const w = await load('tools/er-note/trauma.html');
    pick(w, 'tet-wound', 'dirty / major');
    pick(w, 'tet-history', '≥3 doses, last 5–<10 yr');
    assert.equal(text(w, 'tet-plan'), 'Td/Tdap booster only');
    const band = (x) => x.document.querySelector('input[name="trauma-d"]:checked')?.value;
    pick(w, 'gcs-e', '4');
    assert.match(text(w, 'gcs-total'), /incomplete/);
    assert.equal(band(w), undefined);
    pick(w, 'gcs-v', '5'); pick(w, 'gcs-m', '6');
    assert.equal(band(w), 'Awake / obeying');
    pick(w, 'gcs-v', '4');
    assert.equal(band(w), 'GCS 13–14');
    const again = await load('tools/er-note/trauma.html', savedDraft(w));
    assert.equal(band(again), 'GCS 13–14');
  });
  test('general note: a chip saves the draft, and the sidebar lists it', async () => {
    const w = await load('tools/er-note/general-er-note.html');
    set(w, 'ernote-hn', 'HN-77');
    click(w.document.querySelector('.chip'));
    assert.ok(w.ErNote.getCurrentDraftId());
    assert.match(text(w, 'sidebar-list'), /HN-77/);
  });

  test('sepsis: equal-score bands chosen by hand reload as chosen', async () => {
    for (const [group, idx] of [['news2-rr', 0], ['news2-rr', 4], ['news2-sbp', 0], ['mews-rr', 3]]) {
      const radios = (x) => x.document.querySelectorAll(`input[name="${group}"]`);
      const w = await load('tools/er-note/sepsis.html');
      click(radios(w)[idx]);
      const again = await load('tools/er-note/sepsis.html', savedDraft(w));
      assert.equal([...radios(again)].findIndex((r) => r.checked), idx, `${group} ${idx}`);
      set(again, 'sepsis-temp', 37);
      assert.equal([...radios(again)].findIndex((r) => r.checked), idx, `${group} ${idx} after edit`);
    }
  });
  test('sepsis: a band restored without its position is flagged until chosen again', async () => {
    const radios = (x) => x.document.querySelectorAll('input[name="news2-rr"]');
    const flagged = (x) => Boolean(radios(x)[0].closest('.field-row').querySelector('.band-review'));
    const w = await load('tools/er-note/sepsis.html');
    click(radios(w)[0]);
    set(w, 'sepsis-hr', 70);
    const old = savedDraft(w);
    const key = Object.keys(old.storage).find((k) => k.startsWith('ernote-draft-sepsis-'));
    const data = JSON.parse(old.storage[key]);
    delete data['score-band-index'];
    old.storage[key] = JSON.stringify(data);
    const again = await load('tools/er-note/sepsis.html', old);
    assert.equal(flagged(again), true);
    assert.equal(text(again, 'news2-score'), '3');
    click(radios(again)[0]);
    assert.equal(flagged(again), false);
    call(() => again.clearNote());
    assert.equal(again.document.querySelectorAll('.band-review').length, 0);
  });
});
