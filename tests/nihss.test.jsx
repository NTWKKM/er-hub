// @vitest-environment jsdom
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, setValue, click, flush } from './helpers/page.jsx';

afterAll(unload);
const cellOf = (w, key) => w.document.querySelector(`.cell[data-key="${key}"]`);

describe('NIHSS V2', () => {
  test('score cells are dropdowns, blank by default; examiner cells are text', async () => {
    const w = await load('tools/nihss-v2.html');
    assert.equal(cellOf(w, '1a-1').tagName, 'SELECT');
    assert.equal(w.document.querySelector('input[data-key="sig-1"]').type, 'text');
    const selects = w.document.querySelectorAll('select.cell');
    assert.equal(selects.length, 45);
    selects.forEach((s) => { assert.equal(s.options[0].value, ''); assert.equal(s.options[0].textContent, ''); assert.equal(s.value, ''); });
  });
  test('totals follow every column, UN counts as answered', async () => {
    const w = await load('tools/nihss-v2.html');
    setValue(cellOf(w, '1a-1'), '2');
    setValue(cellOf(w, '5a-1'), '3');
    setValue(cellOf(w, '6a-1'), 'UN');
    assert.equal(text(w, 'total-1'), '5');
    setValue(cellOf(w, '1a-2'), '1');
    assert.equal(text(w, 'total-2'), '1');
  });
  test('blank print clears the sheet for the dialog and restores it on afterprint', async () => {
    const w = await load('tools/nihss-v2.html');
    setValue(cellOf(w, '1a-1'), '3');
    setValue(cellOf(w, '5a-1'), '4');
    assert.equal(text(w, 'total-1'), '7');
    let atPrint = null;
    w.print = () => { atPrint = [cellOf(w, '1a-1').value, text(w, 'total-1')]; };
    click([...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Print blank NIHSS'));
    assert.deepEqual(atPrint, ['', '']);
    assert.equal(cellOf(w, '1a-1').value, '', 'stays blank until afterprint fires');
    act(() => { w.dispatchEvent(new w.Event('afterprint')); });
    assert.equal(cellOf(w, '1a-1').value, '3');
    assert.equal(text(w, 'total-1'), '7');
  });
  test('?print-blank-direct=true prints a blank sheet at once', async () => {
    const w = await load('tools/nihss-v2.html', { search: '?print-blank-direct=true' });
    await flush(80);
    assert.equal(w.prints.length, 1);
  });
});

describe('NIHSS V1', () => {
  test('blur clamps to the item maximum, keeps X for untestable, clears junk; totals add up', async () => {
    const w = await load('tools/nihss.html');
    const c = cellOf(w, '1a-1');
    setValue(c, '9');
    act(() => { c.dispatchEvent(new w.FocusEvent('blur')); c.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
    assert.equal(c.value, '3');
    const u = cellOf(w, '5a-1');
    setValue(u, 'x');
    act(() => { u.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
    assert.equal(u.value, 'X');
    setValue(cellOf(w, '2-1'), '2');
    assert.equal(text(w, 'total-1'), '5');
    const sig = cellOf(w, 'sig-1');
    setValue(sig, 'Dr A 10:30');
    act(() => { sig.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
    assert.equal(sig.value, 'Dr A 10:30', 'the examiner signature is never cleared');
  });
  test('each item 7 X reason caps its length so the printed sheet stays on one A4 page', async () => {
    const w = await load('tools/nihss.html');
    const reasons = w.document.querySelectorAll('input.x-reason');
    assert.equal(reasons.length, 3);
    reasons.forEach((r) => assert.equal(r.maxLength, 60));
  });
  test('decimal entries truncate on blur so displayed score matches total', async () => {
    const w = await load('tools/nihss.html');
    for (const [key, raw, expected] of [['1a-1', '1.5', '1'], ['1b-1', '0.9', '0'], ['1c-1', '.5', '0']]) {
      const c = cellOf(w, key);
      setValue(c, raw);
      act(() => { c.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
      assert.equal(c.value, expected, `${key} with ${raw}`);
    }
    assert.equal(text(w, 'total-1'), '1');
  });
});
