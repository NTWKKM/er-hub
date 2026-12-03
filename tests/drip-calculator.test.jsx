// @vitest-environment jsdom
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set } from './helpers/page.jsx';

afterAll(unload);

describe('Drip calculator', () => {
  test('a weight outside 30-250 kg gives no result instead of another weight', async () => {
    const w = await load('tools/drip-calculator.html');
    for (const bad of ['20', '300', '']) {
      set(w, 'weight-input', bad);
      act(() => { $(w, 'weight-input').dispatchEvent(new w.Event('blur')); });
      assert.equal($(w, 'weight-input').value, bad);
      assert.ok($(w, 'result-container').classList.contains('hidden'), `weight "${bad}"`);
      assert.equal($(w, 'weight-error').hidden, false);
    }
    set(w, 'weight-input', 60);
    assert.equal(text(w, 'res-weight'), '60');
    assert.ok(!$(w, 'result-container').classList.contains('hidden'));
    assert.equal($(w, 'weight-error').hidden, true);
  });

  test('a drug not dosed by weight still calculates, without naming a weight', async () => {
    const w = await load('tools/drip-calculator.html');
    set(w, 'weight-input', '');
    set(w, 'drug-select', 'nicardipine');
    assert.ok(!$(w, 'result-container').classList.contains('hidden'));
    assert.equal(text(w, 'res-weight'), '--');
    assert.equal(text(w, 'res-rate'), '50.0');
  });

  test('clearing the drug clears a weight alert', async () => {
    const w = await load('tools/drip-calculator.html');
    set(w, 'weight-input', 10);
    assert.equal($(w, 'weight-error').hidden, false);
    set(w, 'drug-select', '');
    assert.equal($(w, 'weight-error').hidden, true);
    assert.ok($(w, 'dose-input').disabled);
  });

  test('norepinephrine 0.1 mcg/kg/min at 50 kg, drop factor and the remembered weight', async () => {
    const w = await load('tools/drip-calculator.html');
    assert.equal(text(w, 'res-target'), '0.1 mcg/kg/min');
    const rate = text(w, 'res-rate');
    assert.match(text(w, 'verify-rate'), new RegExp(`^${rate} mL/hr .* @ 60 gtt/mL`));
    act(() => { $(w, 'factor-btn-20').click(); });
    assert.match(text(w, 'verify-rate'), /@ 20 gtt\/mL/);
    set(w, 'weight-input', 72);
    assert.equal(w.sessionStorage.getItem('er-hub-weight'), '72');
  });
});
