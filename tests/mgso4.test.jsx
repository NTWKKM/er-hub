// @vitest-environment jsdom
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, text, set, click } from './helpers/page.jsx';

afterAll(unload);

describe('MgSO4 calculator', () => {
  test('the 1.5 g/h step-up is hidden at 2 g/h and shown once a 1 g/h criterion is ticked', async () => {
    const w = await load('tools/mgso4-calculator.html');
    assert.doesNotMatch(text(w, 'recurrent-stepup'), /1\.5 g\/h/);
    assert.ok($(w, 'rate-2g').classList.contains('is-active'));
    click($(w, 'crit-cr'));
    assert.match(text(w, 'recurrent-stepup'), /1\.5 g\/h/);
    assert.ok($(w, 'rate-1g').classList.contains('is-active'));
  });
  test('urine-output threshold shows the exact comparison boundary', async () => {
    const w = await load('tools/mgso4-calculator.html');
    set(w, 'ob-weight', '65');
    assert.match(text(w, 'uo-threshold'), /< 32\.5 mL\/h.*< 130 mL/);
    set(w, 'ob-weight', '64.5');
    assert.match(text(w, 'uo-threshold'), /< 32\.25 mL\/h.*< 129 mL/);
    set(w, 'ob-weight', '');
    assert.equal(text(w, 'uo-threshold'), 'ใส่น้ำหนักเพื่อคำนวณ 0.5 mL/kg/h');
  });
});
