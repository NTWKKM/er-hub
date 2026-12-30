// @vitest-environment jsdom
import { describe, test, afterAll, vi } from 'vitest';
import assert from 'node:assert/strict';
import { loadSync, unload, $, click, setValue, flush } from './helpers/page.jsx';
import SeverePreeclampsia from '../src/pages/orders/SeverePreeclampsia.jsx';
import PretermLabor from '../src/pages/orders/PretermLabor.jsx';

afterAll(unload);

describe('SeverePreeclampsia standing order', () => {
  test('renders Myasthenia gravis alert linking to mgso4-calculator and audited units', async () => {
    const w = await loadSync(SeverePreeclampsia, '/orders/severe-preeclampsia');
    const text = w.document.body.textContent;
    assert.match(text, /Myasthenia gravis/);
    assert.ok(w.document.querySelector('a[href="#/tools/mgso4-calculator"]'));
    assert.match(text, /Cr > 1\.1 mg\/dL/);
    assert.match(text, /RR < 14 \/min/);
    assert.doesNotMatch(text, /Cr > 1\.1 g\/dL/);
    assert.doesNotMatch(text, /RR < 14 tpm/);
    assert.ok(w.document.querySelector('.ob-alert--danger.clinical-warning'));
    assert.match($(w, 'print-area').textContent, /1\. Labetalol 20 mg IV/);
    assert.match($(w, 'print-area').textContent, /2\. หากยัง ≥ 160\/110 mmHg → Labetalol 40 mg IV/);
    assert.match($(w, 'print-area').textContent, /3\. หากยัง ≥ 160\/110 mmHg → Labetalol 80 mg IV/);
    assert.match($(w, 'print-area').textContent, /หยุดให้และเปลี่ยนเป็นเฝ้าระวัง BP หาก BP < 160\/110 mmHg/);
  });

  test('holds print when total IV fluid exceeds 80 mL/h and validates RLS rate range', async () => {
    const w = await loadSync(SeverePreeclampsia, '/orders/severe-preeclampsia');
    const printSpy = vi.spyOn(w, 'print').mockImplementation(() => {});
    setValue($(w, 'hn'), '123456');
    setValue($(w, 'weight'), '65');
    setValue($(w, 'rls-rate'), '250');
    await flush(10);

    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 0, 'blocks invalid RLS rate > 200');
    assert.match(w.document.body.textContent, /RLS rate ต้องอยู่ระหว่าง 0–200 mL\/h/);

    setValue($(w, 'rls-rate'), '40');
    await flush(10);
    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 0, 'holds print when total fluid 90 > 80 mL/h');
    assert.match($(w, 'oab-status').textContent, /Read the warning/);
    assert.match(w.document.body.textContent, /สารน้ำรวม = 90 mL\/h/);

    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 1, 'second press prints after confirmation');
  });

  test('auto-fills UO q4h threshold and switches maintenance rate to 25 mL/h when criteria checked', async () => {
    const w = await loadSync(SeverePreeclampsia, '/orders/severe-preeclampsia');
    setValue($(w, 'weight'), '60');
    await flush(10);
    assert.match($(w, 'print-area').textContent, /< 120 mL/);
    assert.match(w.document.body.textContent, /Maintenance rate: 50 mL\/h/);

    click($(w, 'crit-cr'));
    await flush(10);
    assert.match(w.document.body.textContent, /Maintenance rate: 25 mL\/h/);
  });

  test('holds print when Severe HTN + Labetalol CI checked, prints on second press', async () => {
    const w = await loadSync(SeverePreeclampsia, '/orders/severe-preeclampsia');
    const printSpy = vi.spyOn(w, 'print').mockImplementation(() => {});
    setValue($(w, 'hn'), '123456');
    setValue($(w, 'weight'), '65');
    click($(w, 'severe-htn'));
    click($(w, 'labetalol-ci'));
    await flush(10);

    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 0, 'first press holds print');
    assert.match($(w, 'oab-status').textContent, /Read the warning/);
    assert.match(w.document.body.textContent, /Hydralazine 10 mg IV/);

    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 1, 'second press prints after confirmation');
  });

  test('blank order button switches sheet to blank template and prints', async () => {
    const w = await loadSync(SeverePreeclampsia, '/orders/severe-preeclampsia');
    const printSpy = vi.spyOn(w, 'print').mockImplementation(() => {});
    setValue($(w, 'hn'), '999999');
    setValue($(w, 'weight'), '70');
    await flush(10);

    click($(w, 'oab-blank'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 1);
    assert.match($(w, 'print-area').textContent, /Blank template/);
    assert.doesNotMatch($(w, 'print-area').textContent, /999999/);
  });
});

describe('PretermLabor standing order', () => {
  test('auto-calculates Vancomycin dose capped at 2,000 mg and applies audited typo fixes', async () => {
    const w = await loadSync(PretermLabor, '/orders/preterm-labor');
    setValue($(w, 'weight'), '110');
    await flush(10);
    assert.match($(w, 'print-area').textContent, /Vancomycin 2000 mg/);
    assert.match($(w, 'print-area').textContent, /max 45 microdrop\/min/);
    assert.match($(w, 'print-area').textContent, /Amoxicillin/);
    assert.doesNotMatch($(w, 'print-area').textContent, /amoxycillin/i);
    assert.match($(w, 'print-area').textContent, /total 1,080 mL/);
    assert.match($(w, 'print-area').textContent, /nominal 1 g\/hr; actual ~0\.93 g\/hr/);
  });

  test('validates optional GA clearing and non-empty RLS rate range', async () => {
    const w = await loadSync(PretermLabor, '/orders/preterm-labor');
    const printSpy = vi.spyOn(w, 'print').mockImplementation(() => {});
    setValue($(w, 'hn'), '777777');
    setValue($(w, 'weight'), '60');
    setValue($(w, 'ga'), '10');
    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 0);
    assert.match(w.document.body.textContent, /GA ต้องอยู่ระหว่าง 14–45 สัปดาห์/);

    // Clearing optional GA should clear its error
    setValue($(w, 'ga'), '');
    click($(w, 'gen-rls'));
    await flush(10);
    setValue($(w, 'rls-rate'), '600');
    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 0);
    assert.doesNotMatch(w.document.body.textContent, /GA ต้องอยู่ระหว่าง 14–45 สัปดาห์/);
    assert.match(w.document.body.textContent, /RLS rate ต้องอยู่ระหว่าง 0–500 mL\/hr/);

    setValue($(w, 'rls-rate'), '80');
    click($(w, 'oab-print'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 1);
  });

  test('shows GA >= 32 wk alerts for Indomethacin and Neuroprotection and 10 mL warning for Terbutaline SC', async () => {
    const w = await loadSync(PretermLabor, '/orders/preterm-labor');
    setValue($(w, 'ga'), '33');
    click($(w, 'indomethacin'));
    click($(w, 'neuroprotection'));
    click($(w, 'terb-sc'));
    await flush(10);
    const text = w.document.body.textContent;
    assert.match(text, /แจ้งเตือน GA ≥ 32 สัปดาห์/);
    assert.match(text, /10 mL สูงผิดปกติ/);
    assert.equal(w.document.querySelectorAll('.ob-alert.clinical-warning').length, 2);
  });

  test('blank order button renders blank 4-column template and calls print', async () => {
    const w = await loadSync(PretermLabor, '/orders/preterm-labor');
    const printSpy = vi.spyOn(w, 'print').mockImplementation(() => {});
    setValue($(w, 'hn'), '888888');
    setValue($(w, 'weight'), '60');
    click($(w, 'dexa'));
    await flush(10);

    click($(w, 'oab-blank'));
    await flush(10);
    assert.equal(printSpy.mock.calls.length, 1);
    assert.match($(w, 'print-area').textContent, /Blank template/);
    assert.doesNotMatch($(w, 'print-area').textContent, /888888/);
    assert.doesNotMatch($(w, 'print-area').textContent, /☑/);
  });
});
