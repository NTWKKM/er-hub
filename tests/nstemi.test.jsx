// @vitest-environment jsdom
/**
 * NSTEMI standing order (V1 and V2): GRACE strata, eGFR-guarded anticoagulant, DAPT, blank forms.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, text, set, setAll, pick, click } from './helpers/page.jsx';

afterAll(unload);

const VERSIONS = ['nstemi', 'nstemi-v2'];

const fillEverything = (w) => {
  w.document.querySelectorAll('#nstemi-form input, #nstemi-form select').forEach((el) => {
    if (el.type === 'checkbox') { if (!el.checked && !el.disabled) click(el); }
    else if (el.type === 'radio') { click([...w.document.querySelectorAll(`input[name="${el.name}"]`)].at(-1)); }
    else if (el.tagName === 'SELECT') set(w, el.id, el.options[el.options.length - 1].value);
    else set(w, el.id, el.type === 'number' ? '77' : 'HN-ZZQ');
  });
};

describe('NSTEMI', () => {
  VERSIONS.forEach((name) => {
    test(`${name}: no risk level is marked without GRACE inputs or a flag`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { hn: '1', weight: 60, age: 60, creatinine: 1 });
      pick(w, 'sex', 'male');
      assert.doesNotMatch(text(w, 'p-strat'), /●/);
      setAll(w, { hr: 70, sbp: 130 });
      assert.match(text(w, 'p-strat'), /● Non-high/);
    });

    test(`${name}: Clear leaves no drug choice for the next patient`, async () => {
      const w = await load(`orders/${name}.html`);
      click($(w, 'dapt-asa'));
      pick(w, 'anticoag-choice', 'enox');
      pick(w, 'enox-freq', 'q24h');
      click($(w, 'oab-clear'));
      assert.equal($(w, 'dapt-asa').checked, false);
      assert.equal(w.document.querySelector('input[name="anticoag-choice"]:checked'), null);
      assert.equal(w.document.querySelector('input[name="enox-freq"]:checked').value, 'q12h');
      assert.match(text(w, 'p-asa-stat'), /☐/);
    });

    test(`${name}: a drug chosen before eGFR contraindicates it is withdrawn until confirmed`, async () => {
      const w = await load(`orders/${name}.html`);
      pick(w, 'anticoag-choice', 'fonda');
      setAll(w, { weight: 60, age: 60, creatinine: 4 });
      pick(w, 'sex', 'male');
      const radio = $(w, 'ac-radio-fonda');
      assert.equal(radio.checked, false, 'withdrawn');
      click(radio);
      assert.equal(radio.checked, false, 'first click only warns');
      click(radio);
      assert.equal(radio.checked, true, 'second click confirms');
      set(w, 'hr', 80);
      assert.equal(radio.checked, true, 'a confirmed override survives later edits');
    });

    test(`${name}: hint follows GRACE, a falling troponin has one sign, Cr prints without HR and SBP`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { weight: 60, age: 85, creatinine: 3, 'troponin-h0': 100, 'troponin-h1': 50 });
      assert.match(text(w, 'p-cr'), /^3/);
      assert.match(text(w, 'p-troponin-values'), /→ -50\.0%/);
      setAll(w, { hr: 130, sbp: 90 });
      assert.match(text(w, 'dapt-hint-box'), /Hold P2Y12/);
    });

    test(`${name}: no order prints NaN for a missing weight`, async () => {
      const w = await load(`orders/${name}.html`);
      set(w, 'hn', '1');
      assert.equal(text(w, 'p-weight'), '--');
    });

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
      setAll(w, { hn: 'HN-ZZQ', weight: 60, age: 60, creatinine: 1 });
      pick(w, 'sex', 'male');
      click($(w, 'print-blank-btn'));
      click($(w, 'oab-print'));
      assert.equal(w.prints.length, 2);
      assert.match(w.prints[1], /HN-ZZQ/);
      assert.equal(text(w, 'p-weight'), '60.0');
    });

    test(`${name}: blank forms leave ASA allergy unanswered`, async () => {
      const w = await load(`orders/${name}.html`);
      click($(w, 'print-blank-btn'));
      assert.doesNotMatch(text(w, 'p-asa'), /No|YES/);
    });

    test(`${name}: low eGFR moves enoxaparin to once daily, and a manual choice survives`, async () => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { weight: 70, age: 70, creatinine: 2.5 });
      pick(w, 'sex', 'female');
      assert.equal(w.document.querySelector('input[name="enox-freq"]:checked').value, 'q24h');
      pick(w, 'enox-freq', 'q12h');
      set(w, 'hr', 90);
      assert.equal(w.document.querySelector('input[name="enox-freq"]:checked').value, 'q12h');
    });
  });
});

describe('NSTEMI V1 and V2 together', () => {
  test('print the same anticoagulant block, filled and blank', async () => {
    const block = async (name) => {
      const w = await load(`orders/${name}.html`);
      setAll(w, { weight: 72, age: 70, creatinine: 1.1 });
      pick(w, 'sex', 'female');
      pick(w, 'anticoag-choice', 'enox');
      const filled = text(w, 'p-anticoag');
      click($(w, 'print-blank-btn'));
      return [filled, text(w, 'p-anticoag')];
    };
    assert.deepEqual(await block('nstemi'), await block('nstemi-v2'));
  });
  test('V2 Clear removes validation errors', async () => {
    const w = await load('orders/nstemi-v2.html');
    set(w, 'weight', 5);
    click($(w, 'oab-print'));
    assert.ok(w.document.querySelector('.inline-error-msg'));
    click($(w, 'oab-clear'));
    assert.equal(w.document.querySelectorAll('.inline-error-msg, .field-error').length, 0);
  });
  test('V2 validates weight, hr, sbp live and #grace-creatinine allows up to 20', async () => {
    const w = await load('orders/nstemi-v2.html');
    assert.equal($(w, 'grace-creatinine').getAttribute('max'), '20');
    set(w, 'weight', 5);
    set(w, 'hr', 5);
    set(w, 'sbp', 10);
    assert.equal(w.document.querySelectorAll('.inline-error-msg').length, 3);
    set(w, 'hr', '');
    set(w, 'sbp', '');
    assert.equal(w.document.querySelectorAll('.inline-error-msg').length, 1);
  });
  test('preview toggle collapses/expands #print-area and #oab-status lists missing fields', async () => {
    const w = await load('orders/nstemi.html');
    const toggle = $(w, 'nstemi-preview-toggle');
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.equal($(w, 'print-area').parentElement.classList.contains('nstemi-preview-collapsed'), true);
    assert.match(text(w, 'oab-status'), /กรอกเพิ่มเพื่อพิมพ์:.*HN.*น้ำหนัก.*อายุ.*เพศ.*Cr/);
    click(toggle);
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal($(w, 'print-area').parentElement.classList.contains('nstemi-preview-collapsed'), false);
    setAll(w, { hn: '12345', weight: 65, age: 60, creatinine: 1.0 });
    pick(w, 'sex', 'male');
    assert.equal(text(w, 'oab-status'), '');
  });
  test('Blank NSTEMI V2 leaves Killip unfilled', async () => {
    const w = await load('orders/nstemi-v2.html');
    click($(w, 'print-blank-btn'));
    assert.equal(text(w, 'p-killip'), '......');
  });
});

describe('NSTEMI V2 GRACE and troponin', () => {
  test('empty and incomplete inputs show no GRACE score', async () => {
    const w = await load('orders/nstemi-v2.html');
    assert.equal(text(w, 'screen-grace'), '--');
    assert.equal(text(w, 'p-grace'), '--');
    assert.equal(text(w, 'screen-risk-label'), '--');
    assert.equal($(w, 'screen-risk-badge').className, 'risk-badge');
    assert.equal($(w, 'grace-row-total').style.display, 'none');
    setAll(w, { age: 65, hr: 80, sbp: 120 });
    assert.equal(text(w, 'screen-grace'), '--');
  });
  test('a complete form scores GRACE exactly and prints Killip in Roman numerals', async () => {
    const w = await load('orders/nstemi-v2.html');
    setAll(w, { age: 65, hr: 80, sbp: 120, creatinine: '1.0' });
    pick(w, 'killip', '2');
    // 58 (age 65) + 9 (HR 80) + 34 (SBP 120) + 7 (Cr 1.0) + 20 (Killip II) = 128
    assert.equal(text(w, 'screen-grace'), '128');
    assert.equal(text(w, 'p-grace'), '128');
    assert.match($(w, 'p-killip').parentElement.textContent, /^Killip: Class II$/);
    assert.equal(text(w, 'grace-val-killip'), 'Class II');
    assert.equal(text(w, 'screen-risk-label'), 'Low-to-Intermediate Risk');
  });
  test('troponin deltas carry one sign', async () => {
    const w = await load('orders/nstemi-v2.html');
    setAll(w, { 'troponin-h0': 100, 'troponin-h1': 125, 'troponin-h3': 80 });
    assert.match(text(w, 'p-troponin-values'), /H1: 125 → \+25\.0%/);
    assert.match(text(w, 'p-troponin-values'), /H3: 80 → -20\.0%/);
    assert.doesNotMatch(text(w, 'p-troponin-values'), /\+-20/);
  });
  test('V1 and V2 tick only what the physician chose, and tick the same items', async () => {
    const DEFAULTS = ['p-regular-diet', 'p-record-vs', 'p-omeprazole', 'p-atorva', 'p-senokot', 'p-ativan', 'p-isdn-cont'];
    const ticks = async (page, { blank = false, dapt = false } = {}) => {
      const w = await load(page);
      const marks = () => Object.fromEntries([...w.document.querySelectorAll('#print-area [id]')]
        .filter((el) => /^\s*[☑☐]/.test(el.textContent)).map((el) => [el.id, el.textContent.trim()[0]]));
      const fill = () => {
        setAll(w, { hn: 'TEST', weight: 60, age: 65, creatinine: '1.2', 'troponin-h0': 100, hr: 90, sbp: 120 });
        pick(w, 'sex', 'male'); pick(w, 'asa-allergy', 'no'); pick(w, 'killip', '1');
        if (dapt) {
          if (!$(w, 'dapt-asa').checked) click($(w, 'dapt-asa'));
          pick(w, 'dapt-p2y12', 'clopi300');
        }
        click($(w, 'oab-print'));
        return marks();
      };
      if (blank) { click($(w, 'print-blank-btn')); return marks(); }
      const first = fill();
      click($(w, 'oab-clear'));
      assert.deepEqual(fill(), first, `${page}: same marks for the next patient after Clear`);
      return first;
    };
    for (const opts of [{}, { dapt: true }, { blank: true }]) {
      const v1 = await ticks('orders/nstemi.html', opts);
      const v2 = await ticks('orders/nstemi-v2.html', opts);
      DEFAULTS.forEach((id) => { assert.equal(v1[id], '☐', `V1 ${id}`); assert.equal(v2[id], '☐', `V2 ${id}`); });
      assert.deepEqual(v2, v1, JSON.stringify(opts));
      if (opts.dapt) assert.equal(v1['p-clopi300-stat'], '☑');
    }
  });
});
