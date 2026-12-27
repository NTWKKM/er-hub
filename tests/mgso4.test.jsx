// @vitest-environment jsdom
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, text, set, click } from './helpers/page.jsx';

afterAll(unload);

describe('MgSO4 calculator', () => {
  test('the 1.5 g/h step-up is hidden at 2 g/h and shown once any 1 g/h criterion is ticked', async () => {
    const w = await load('tools/mgso4-calculator.html');
    assert.doesNotMatch(text(w, 'recurrent-stepup'), /1\.5 g\/h/);
    assert.ok($(w, 'rate-2g').classList.contains('is-active'));
    for (const id of ['crit-bmi', 'crit-cr', 'crit-uo']) {
      click($(w, id));
      assert.match(text(w, 'recurrent-stepup'), /1\.5 g\/h/);
      assert.ok($(w, 'rate-1g').classList.contains('is-active'));
      click($(w, id));
      assert.doesNotMatch(text(w, 'recurrent-stepup'), /1\.5 g\/h/);
      assert.ok($(w, 'rate-2g').classList.contains('is-active'));
    }
  });
  test('urine-output threshold shows the exact comparison boundary and ignores out-of-range weights', async () => {
    const w = await load('tools/mgso4-calculator.html');
    set(w, 'ob-weight', '65');
    assert.match(text(w, 'uo-threshold'), /Notify แพทย์.*< 32\.5 mL\/h.*< 130 mL/);
    set(w, 'ob-weight', '64.5');
    assert.match(text(w, 'uo-threshold'), /< 32\.25 mL\/h.*< 129 mL/);
    set(w, 'ob-weight', '25');
    assert.equal(text(w, 'uo-threshold'), 'ใส่น้ำหนักเพื่อคำนวณเกณฑ์ Notify แพทย์ (0.5 mL/kg/h)');
    set(w, 'ob-weight', '250');
    assert.equal(text(w, 'uo-threshold'), 'ใส่น้ำหนักเพื่อคำนวณเกณฑ์ Notify แพทย์ (0.5 mL/kg/h)');
    set(w, 'ob-weight', '');
    assert.equal(text(w, 'uo-threshold'), 'ใส่น้ำหนักเพื่อคำนวณเกณฑ์ Notify แพทย์ (0.5 mL/kg/h)');
    assert.match(text(w, 'antidote-banner-body'), /สงสัยพิษ MgSO4 — หยุดยา \/ พิจารณา Antidote/);
  });
});
