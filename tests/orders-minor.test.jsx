// @vitest-environment jsdom
/**
 * Small standing orders (STEMI, PE, heparin, sedation, anaphylaxis): hard stops, stale-order
 * retraction, and the print flow of the shared action bar.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, text, set, setAll, submit, click } from './helpers/page.jsx';

afterAll(unload);

const hidden = (w) => $(w, 'results-container').classList.contains('hidden');

describe('STEMI', () => {
  test('checking prior SK after an SK order retracts the earlier order', async () => {
    const w = await load('orders/stemi.html');
    setAll(w, { hn: '5550010', weight: 70, age: 60 });
    click(w.document.querySelector('input[name="fibrinolytic"][value="sk"]'));
    submit(w, 'stemi-form');
    assert.equal(hidden(w), false, 'valid SK order renders');

    click($(w, 'prior-sk'));
    submit(w, 'stemi-form');
    assert.equal(hidden(w), true, 'repeat-SK rejection hides the earlier SK order');
    assert.ok(w.document.querySelector('.clinical-warning'), 'hard stop shows its banner');

    click(w.document.querySelector('input[name="fibrinolytic"][value="tnk"]'));
    submit(w, 'stemi-form');
    assert.equal(hidden(w), false, 'corrected TNK order renders');
    assert.equal(w.document.querySelector('.clinical-warning'), null, 'corrected order clears the earlier banner');
  });

  test('TNK is halved at 75, and clopidogrel loading stops only above 75', async () => {
    const w = await load('orders/stemi.html');
    setAll(w, { hn: '1', weight: 72, age: 75 });
    submit(w, 'stemi-form');
    assert.equal(text(w, 'screen-dose'), 'TNK 20 mg (4 ml)');
    assert.match(text(w, 'p-clopi-stat'), /4 เม็ด/);
    set(w, 'age', 76);
    submit(w, 'stemi-form');
    assert.match(text(w, 'p-clopi-stat'), /1 เม็ด/);
    assert.match(w.document.querySelector('#p-tnk-table .active-row').textContent, /70-79/);
  });
});

describe('Orders', () => {
  ['stemi', 'pe', 'heparin', 'sedation', 'anaphylaxis'].forEach((name) => {
    test(`${name}: editing the form takes the stale order off the page`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { hn: '1', weight: 60 });
      if ($(w, 'age')) set(w, 'age', 50);
      submit(w, w.document.querySelector('form').id);
      assert.equal(hidden(w), false);
      set(w, 'weight', 95);
      assert.equal(hidden(w), true);
    });

    test(`${name}: Print order never prints with a blank required HN`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { weight: 60 });
      if ($(w, 'age')) set(w, 'age', 50);
      const hnRequired = true;
      assert.equal($(w, 'hn').required, hnRequired, 'HN required attribute');
      click($(w, 'oab-print'));
      const held = $(w, 'order-action-bar').classList.contains('is-ready');
      if (held) click($(w, 'oab-print'));
      assert.equal(w.prints.length, hnRequired ? 0 : 1);
      if (hnRequired) assert.equal(w.document.activeElement, $(w, 'hn'), 'focus goes to the blank HN');
    });

    test(`${name}: Print order validates, renders and prints once`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { hn: '7', weight: 5 });
      if ($(w, 'age')) set(w, 'age', 50);
      click($(w, 'oab-print'));
      assert.equal(w.prints.length, 0, 'invalid weight never prints');
      assert.ok(w.document.querySelector('.inline-error-msg'), 'says why');
      set(w, 'weight', 60);
      click($(w, 'oab-print'));
      const held = $(w, 'order-action-bar').classList.contains('is-ready');
      if (held) click($(w, 'oab-print'));
      assert.equal(w.prints.length, 1);
      assert.match(w.prints[0], /HN: 7/);
    });
  });
});

describe('Anaphylaxis', () => {
  const order = async (age, weight, ticks = ['h1', 'h2', 'steroid', 'neb']) => {
    const w = await load('orders/anaphylaxis.html');
    setAll(w, { hn: '1', weight, age });
    ticks.forEach((t) => click($(w, 'chk-' + t)));
    submit(w, 'ana-form');
    return w;
  };
  test('antihistamines and steroid are not ordered unless chosen', async () => {
    const w = await order(40, 60, []);
    ['h1', 'h2', 'steroid'].forEach((id) => assert.equal(text(w, 'p-chk-' + id), '☐', id));
  });
  test('children get age-band and mg/kg adjunct doses', async () => {
    let w = await order(1, 10);
    assert.match(text(w, 'p-h1-dose'), /Chlorpheniramine 2\.5 mg/);
    assert.match(text(w, 'p-h2-dose'), /Famotidine 2\.5 mg/);
    assert.match(text(w, 'p-steroid-dose'), /Hydrocortisone 50 mg.*Dexamethasone 6 mg/);
    assert.match(text(w, 'p-neb-dose'), /2\.5 mg/);
    assert.match(text(w, 'p-glucagon-dose'), /0\.20-0\.30 mg/);
    w = await order(8, 25);
    assert.match(text(w, 'p-h1-dose'), /Chlorpheniramine 5 mg/);
    assert.match(text(w, 'p-steroid-dose'), /Hydrocortisone 100 mg.*Dexamethasone 8 mg/);
    assert.match(text(w, 'p-neb-dose'), /5 mg/);
  });
  test('adult doses start above 12 years (RCUK band 6-12 includes 12)', async () => {
    const child12 = await order(12, 45);
    assert.match(text(child12, 'p-h1-dose'), /Chlorpheniramine 5 mg/);
    assert.match(text(child12, 'p-steroid-dose'), /Hydrocortisone 100 mg/);
    const w = await order(13, 45);
    assert.match(text(w, 'p-h1-dose'), /Chlorpheniramine 10 mg/);
    assert.match(text(w, 'p-steroid-dose'), /Hydrocortisone 200 mg/);
    assert.match(text(w, 'p-glucagon-dose'), /1-5 mg/);
  });
  test('epinephrine 0.01 mg/kg caps at 0.3 mg for a child and 0.5 mg for an adult', async () => {
    let w = await order(8, 35, []);
    assert.equal(text(w, 'screen-epi-dose'), '0.30 mg');
    w = await order(30, 80, []);
    assert.equal(text(w, 'screen-epi-dose'), '0.50 mg');
  });
  test('a beta-blocker holds the print until the alert is read', async () => {
    const w = await load('orders/anaphylaxis.html');
    setAll(w, { hn: '2', weight: 70, age: 50 });
    click($(w, 'hx-bb'));
    assert.equal($(w, 'chk-glucagon').checked, true);
    click($(w, 'oab-print'));
    assert.equal(w.prints.length, 0);
    assert.equal(text(w, 'oab-status'), 'Read the warning on screen, then press Print order again.');
    click($(w, 'oab-print'));
    assert.equal(w.prints.length, 1);
    assert.match(w.prints[0], /Glucagon/);
  });
});

describe('Heparin', () => {
  test('capped bolus names its ceiling and a bleeding risk blocks the standard dose', async () => {
    const w = await load('orders/heparin.html');
    setAll(w, { hn: '3', weight: 100, 'indication-select': 'acs_valve' });
    submit(w, 'heparin-form');
    assert.match(text(w, 'screen-dose'), /Bolus: 5000 units \| Infusion: 1200 units\/hr \(12 mL\/hr\)/);
    assert.match(text(w, 'p-hep-calculation-box'), /70 units\/kg, max 5000 units/);
    click(w.document.querySelector('.risk-ci'));
    assert.equal($(w, 'danger-ci-box').classList.contains('hidden'), false);
    submit(w, 'heparin-form');
    assert.match(text(w, 'screen-dose'), /Individualized/);
    assert.equal($(w, 'p-hep-calculation-box').classList.contains('hidden'), true);
  });
  test('aPTT titration converts mL/hr through the chosen concentration', async () => {
    const w = await load('orders/heparin.html');
    setAll(w, { 'aptt-ratio': 2.0, 'current-rate-ml': 10 });
    click($(w, 'titrate-btn'));
    assert.match(text(w, 'titrate-text'), /10 mL\/hr \(1000 units\/hr\)/);
  });
});

describe('PE', () => {
  test('an absolute contraindication never renders an order', async () => {
    const w = await load('orders/pe.html');
    setAll(w, { hn: '4', weight: 90 });
    click(w.document.querySelector('#card-rtpa-b'));
    submit(w, 'pe-form');
    assert.equal(text(w, 'screen-regimen'), 'rt-PA 0.6 mg/kg (50.0 mg)');
    click(w.document.querySelector('.abs-ci'));
    submit(w, 'pe-form');
    assert.equal(hidden(w), true);
    assert.match(w.document.querySelector('.clinical-warning').textContent, /Absolute Exclusion/);
  });
});

describe('Heparin wording', () => {
  const order = async (indication, weight, conc = '100') => {
    const w = await load('orders/heparin.html');
    setAll(w, { hn: 'TEST', weight, 'indication-select': indication, 'concentration-select': conc });
    submit(w, 'heparin-form');
    return text(w, 'p-hep-calculation-box');
  };
  test('names the ceiling only when it applies', async () => {
    assert.match(await order('dvt_arterial', 60), /4800 units \(80 units\/kg\) - IV drip 1000 units\/hr = 10 mL\/hr \(18 units\/kg\/hr, max 1000 units\/hr\)/);
    assert.match(await order('pe_thrombus', 60), /4800 units \(80 units\/kg\) - IV drip 1080 units\/hr = 10\.8 mL\/hr \(18 units\/kg\/hr\)/);
    assert.match(await order('ami_fibrinolytic', 90), /4000 units \(60 units\/kg, max 4000 units\) - IV drip 1000 units\/hr = 10 mL\/hr \(12 units\/kg\/hr, max 1000 units\/hr\)/);
  });
  test('bag, concentration and mL/hr agree for every concentration and indication', async () => {
    for (const conc of ['100', '50']) {
      for (const indication of ['acs_valve', 'ami_fibrinolytic', 'pe_thrombus', 'dvt_arterial']) {
        const t = await order(indication, 60, conc);
        const m = t.match(/Heparin ([\d,]+) units \+ NSS 100 mL \((\d+) units\/mL\).*IV drip (\d+) units\/hr = ([\d.]+) mL\/hr/);
        assert.ok(m, t);
        const bag = Number(m[1].replace(/,/g, ''));
        assert.equal(m[2], conc);
        assert.equal(bag / 100, Number(conc));
        assert.ok(Math.abs(Number(m[4]) * bag / 100 - Number(m[3])) <= 0.05 * Number(conc) + 1e-9, `${indication} ${conc}`);
      }
    }
  });
});
