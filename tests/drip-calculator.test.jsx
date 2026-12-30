// @vitest-environment jsdom
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set, click } from './helpers/page.jsx';

afterAll(unload);

describe('Drip calculator', () => {
  test('starts with blank weight, calm empty prompt, no result, no error until touched, and never writes er-hub-weight', async () => {
    const w = await load('tools/drip-calculator.html');
    assert.equal($(w, 'weight-input').value, '');
    assert.ok($(w, 'result-container').classList.contains('hidden'));
    assert.ok($(w, 'drip-empty-prompt'));
    assert.match(text(w, 'drip-empty-prompt'), /30–250 kg/);
    assert.equal($(w, 'weight-error').hidden, true);
    assert.equal(w.sessionStorage.getItem('er-hub-weight'), null);
    act(() => { $(w, 'weight-input').dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
    assert.equal($(w, 'weight-error').hidden, false);
    assert.equal($(w, 'drip-empty-prompt'), null);
  });

  test('1-tap weight preset pill sets weight, highlights active pill, hides empty prompt, and shows result', async () => {
    const w = await load('tools/drip-calculator.html');
    assert.ok($(w, 'drip-empty-prompt'));
    act(() => { $(w, 'weight-preset-70').click(); });
    assert.equal($(w, 'weight-input').value, '70');
    assert.ok($(w, 'weight-preset-70').classList.contains('active'));
    assert.equal($(w, 'drip-empty-prompt'), null);
    assert.ok(!$(w, 'result-container').classList.contains('hidden'));
    assert.equal(text(w, 'res-weight'), '70');
  });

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
    assert.equal(w.sessionStorage.getItem('er-hub-weight'), null);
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

  test('norepinephrine 0.1 mcg/kg/min at 50 kg, drop factor, and no sessionStorage persistence', async () => {
    const w = await load('tools/drip-calculator.html');
    set(w, 'weight-input', 50);
    assert.equal(text(w, 'res-target'), '0.1 mcg/kg/min');
    const rate = text(w, 'res-rate');
    assert.match(text(w, 'verify-rate'), new RegExp(`^${rate} mL/hr .* @ 60 gtt/mL`));
    act(() => { $(w, 'factor-btn-20').click(); });
    assert.match(text(w, 'verify-rate'), /@ 20 gtt\/mL/);
    set(w, 'weight-input', 72);
    assert.equal(w.sessionStorage.getItem('er-hub-weight'), null);
  });

  test('fentanyl at 100 kg caps at 500 mcg/hr, updates badge/note, and clamps input on blur', async () => {
    const w = await load('tools/drip-calculator.html');
    set(w, 'drug-select', 'fentanyl');
    set(w, 'weight-input', 100);
    set(w, 'dose-input', 10);
    assert.equal(text(w, 'res-target'), '5 mcg/kg/hr');
    assert.equal(text(w, 'res-rate'), '100.0');
    assert.match(text(w, 'near-max-badge'), /Capped at absolute max/);
    assert.match(text(w, 'dose-ceiling-note'), /คำนวณจริงที่ 5 mcg\/kg\/hr ตามเพดาน 500 mcg\/hr/);
    act(() => { $(w, 'dose-input').dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
    assert.equal($(w, 'dose-input').value, '5');
  });

  test('fentanyl at 75 kg clamps to non-aligned 6.66 cleanly with valid input and preserved 0.1 step button', async () => {
    const w = await load('tools/drip-calculator.html');
    set(w, 'drug-select', 'fentanyl');
    set(w, 'weight-input', 75);
    set(w, 'dose-input', 10);
    assert.equal(text(w, 'res-target'), '6.66 mcg/kg/hr');
    act(() => { $(w, 'dose-input').dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
    assert.equal($(w, 'dose-input').value, '6.66');
    assert.equal($(w, 'dose-input').checkValidity(), true);
    click($(w, 'btn-step-up'));
    assert.equal($(w, 'dose-input').value, '6.76');
    click($(w, 'btn-step-down'));
    assert.equal($(w, 'dose-input').value, '6.66');
  });

  test('nitroprusside step reaches max 10 cleanly and single-prep drugs render plain text (no radio)', async () => {
    const w = await load('tools/drip-calculator.html');
    set(w, 'drug-select', 'nitroprusside');
    set(w, 'weight-input', 60);
    assert.equal($(w, 'dose-input').step, '0.05');
    set(w, 'dose-input', 10);
    assert.equal($(w, 'dose-input').checkValidity(), true);
    assert.equal($(w, 'prep-radio-container').querySelectorAll('input[type="radio"]').length, 0);
    assert.match(text(w, 'prep-radio-container'), /50 mg in D5W 250 mL/);
  });

  test('guidelines reference shows selected drug source and citation before weight entry', async () => {
    const w = await load('tools/drip-calculator.html');
    assert.equal($(w, 'weight-input').value, '');
    assert.notEqual(text(w, 'ref-source'), '--');
    assert.notEqual(text(w, 'ref-citation'), '--');
    assert.match(text(w, 'drip-guidelines-pop'), /norepinephrine/i);
    set(w, 'drug-select', '');
    assert.equal(text(w, 'ref-source'), '--');
    assert.equal(text(w, 'ref-citation'), '--');
  });

  test('renders unified single-card 2-column layout with concentration below formula and merged result', async () => {
    const w = await load('tools/drip-calculator.html');
    const workspace = w.document.querySelector('.form-container.drip-workspace');
    assert.ok(workspace);
    const cols = workspace.querySelectorAll('#calc-form .input-layout > .input-column');
    assert.equal(cols.length, 2);
    // Column 1: IV drug, Formula, Concentration
    assert.ok(cols[0].contains($(w, 'drug-select')));
    assert.ok(cols[0].contains($(w, 'prep-radio-container')));
    assert.ok(cols[0].contains($(w, 'concentration-display')));
    assert.equal(
      Boolean($(w, 'prep-radio-container').compareDocumentPosition($(w, 'concentration-display')) & w.Node.DOCUMENT_POSITION_FOLLOWING),
      true,
    );
    // Column 2: Target Dose, Patient Weight
    assert.ok(cols[1].contains($(w, 'dose-input')));
    assert.ok(cols[1].contains($(w, 'dose-slider')));
    assert.ok(cols[1].contains($(w, 'weight-input')));
    assert.ok(cols[1].contains($(w, 'weight')));
    // Merged result panel inside the same single card
    const resultPanel = workspace.querySelector('.workbench-result');
    assert.ok(resultPanel);
    assert.ok(resultPanel.contains($(w, 'result-container')));
    assert.ok(resultPanel.contains($(w, 'verify-card')));
    assert.ok(resultPanel.contains($(w, 'drip-empty-prompt')));
  });
});
