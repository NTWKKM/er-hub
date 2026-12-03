// @vitest-environment jsdom
/**
 * Antivenom standing order, V1 and V2: live sheet, indication gate, blank forms, allergies.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, text, set, setAll, pick, click } from './helpers/page.jsx';

afterAll(unload);

const fillEverything = (w) => {
  w.document.querySelectorAll('#antivenom-form input, #antivenom-form select').forEach((el) => {
    if (el.type === 'checkbox') { if (!el.checked) click(el); }
    else if (el.type === 'radio') { click([...w.document.querySelectorAll(`input[name="${el.name}"]`)].at(-1)); }
    else if (el.tagName === 'SELECT') set(w, el.id, el.options[el.options.length - 1].value);
    else set(w, el.id, el.type === 'number' ? '77' : 'HN-ZZQ');
  });
};

describe('Antivenom V1', () => {
  test('horse allergy detail shows only with an allergy', async () => {
    const w = await load('orders/antivenom.html');
    pick(w, 'horse-allergy', 'yes');
    assert.equal($(w, 'horse-allergy-detail').style.display, 'block');
    pick(w, 'horse-allergy', 'no');
    assert.equal($(w, 'horse-allergy-detail').style.display, 'none');
  });
  test('snake selection reaches the printed sheet', async () => {
    const w = await load('orders/antivenom.html');
    set(w, 'hemato-snake-select', 'russell_viper');
    assert.match(text(w, 'p-snake-name'), /งูแมวเซา/);
  });
  test('ticks no antivenom without an indication', async () => {
    const w = await load('orders/antivenom.html');
    setAll(w, { weight: 60, age: 40 });
    assert.doesNotMatch(text(w, 'p-antivenom-options'), /☑/);
    click(w.document.querySelector('.ind-hemato'));
    assert.match(text(w, 'p-antivenom-options'), /☑ Green pit viper antivenom 3 vials/);
  });
  test('Print order needs a valid weight and an indication', async () => {
    const w = await load('orders/antivenom.html');
    setAll(w, { hn: '123456', age: 45 });
    click($(w, 'oab-print'));
    assert.equal(w.prints.length, 0);
    set(w, 'weight', 60);
    click($(w, 'oab-print'));
    assert.equal(w.prints.length, 0, 'no indication, no print');
    assert.ok(w.document.querySelector('.clinical-warning'));
    click(w.document.querySelector('.ind-hemato'));
    click($(w, 'oab-print'));
    assert.equal(w.prints.length, 1);
    assert.match(w.prints[0], /HN: 123456/);
  });
  test('choosing a krait ticks the krait-bite indication', async () => {
    const w = await load('orders/antivenom.html');
    pick(w, 'snake-type', 'neurotoxin');
    set(w, 'neuro-snake-select', 'malayan_krait');
    assert.equal($(w, 'ind-krait-bite').checked, true);
    set(w, 'neuro-snake-select', 'cobra');
    assert.equal($(w, 'ind-krait-bite').checked, false);
  });
});

describe('Antivenom V2', () => {
  test('horse serum allergy free-text detail reaches the order, as text', async () => {
    const w = await load('orders/antivenom-v2.html');
    pick(w, 'horse-allergy', 'yes');
    set(w, 'horse-allergy-detail', 'urticaria, wheezing');
    assert.match(text(w, 'p-horse-allergy'), /YES \(Allergy\) — urticaria, wheezing/);
    set(w, 'horse-allergy-detail', '<img src=x onerror=alert(1)>');
    assert.equal($(w, 'p-horse-allergy').querySelector('img'), null);
  });
  test('no allergy prints "No" even if stale detail text remains', async () => {
    const w = await load('orders/antivenom-v2.html');
    set(w, 'horse-allergy-detail', 'stale');
    assert.equal(text(w, 'p-horse-allergy'), 'No');
  });
  test('prints each antivenom once and ticks the right one for every snake', async () => {
    const cases = {
      hematotoxin: { green_pit_viper: 'Green pit viper', malayan_pit_viper: 'Malayan pit viper', russell_viper: "Russell's viper", unknown_hemato: 'Hematotoxin' },
      neurotoxin: { cobra: 'Cobra', king_cobra: 'King cobra', malayan_krait: 'Malayan krait', banded_krait: 'Neurotoxin', unknown_neuro: 'Neurotoxin' },
    };
    for (const [venom, snakes] of Object.entries(cases)) {
      for (const [key, name] of Object.entries(snakes)) {
        const w = await load('orders/antivenom-v2.html');
        setAll(w, { hn: 'TEST', weight: 60, age: 40 });
        pick(w, 'sex', 'male');
        pick(w, 'snake-type', venom);
        const short = venom === 'hematotoxin' ? 'hemato' : 'neuro';
        set(w, `${short}-snake-select`, key);
        click(w.document.querySelector(`#ind-${short}-block input[type="checkbox"]`));
        click($(w, 'oab-print'));
        const lines = [...w.document.querySelectorAll('#p-antivenom-options .antivenom-opt')].map((el) => el.textContent);
        assert.equal(lines.length, 8, `${key}: eight antivenoms`);
        assert.equal(new Set(lines.map((l) => l.slice(2))).size, 8, `${key}: no repeated line`);
        const ticked = lines.filter((l) => l.startsWith('☑'));
        assert.equal(ticked.length, 1, `${key}: one ticked`);
        assert.ok(ticked[0].startsWith(`☑ ${name} antivenom`), `${key}: ${ticked[0]}`);
        assert.equal(w.prints.length, 1, key);
      }
    }
  });
});

describe('Blank antivenom forms', () => {
  ['antivenom', 'antivenom-v2'].forEach((name) => {
    test(`${name}: blank sheet is identical whatever was entered before`, async () => {
      const clean = await load(`orders/${name}.html`);
      click($(clean, 'print-blank-btn'));
      const cleanSheet = clean.prints[0];
      const used = await load(`orders/${name}.html`);
      fillEverything(used);
      click($(used, 'print-blank-btn'));
      assert.doesNotMatch(used.prints[0], /HN-ZZQ/);
      assert.equal(used.prints[0], cleanSheet);
    });
    test(`${name}: Print order after a blank print is the filled order`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { hn: 'HN-ZZQ', weight: 60, age: 60 });
      pick(w, 'sex', 'male');
      click(w.document.querySelector('.ind-hemato'));
      click($(w, 'print-blank-btn'));
      click($(w, 'oab-print'));
      assert.equal(w.prints.length, 2);
      assert.match(w.prints[1], /HN-ZZQ/);
      assert.equal(text(w, 'p-weight'), '60.0');
    });
    test(`${name}: the filled order returns after the blank print dialog closes`, async () => {
      const w = await load(`orders/${name}.html`);
      set(w, 'hn', 'HN-ZZQ');
      click($(w, 'print-blank-btn'));
      assert.equal(text(w, 'p-hn'), '............');
      click({ click: () => w.dispatchEvent(new w.Event('afterprint')) });
      assert.equal(text(w, 'p-hn'), 'HN-ZZQ');
    });
    test(`${name}: blank form ticks nothing, and the filled order keeps paracetamol`, async () => {
      const w = await load(`orders/${name}.html`);
      click($(w, 'print-blank-btn'));
      assert.match(text(w, 'p-paracetamol'), /^☐/);
      set(w, 'weight', 60);
      assert.match(text(w, 'p-paracetamol'), /^☑/);
    });
    test(`${name}: no order prints NaN for a missing weight`, async () => {
      const w = await load(`orders/${name}.html`);
      set(w, 'hn', '1');
      assert.equal(text(w, 'p-weight'), '--');
    });
  });
});
