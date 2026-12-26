// @vitest-environment jsdom
/**
 * NSTEMI anticoagulant (shared by V1 and V2): enoxaparin helpers, eGFR band, fondaparinux override;
 * rt-PA rescue tips.
 */
import { test, describe, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CLINICAL_ENGINE } from '../src/engines/clinical-engine.js';
import { NSTEMI_ANTICOAG } from '../src/engines/nstemi-anticoag.js';
import { load, unload, $, set, pick, click } from './helpers/page.jsx';

afterAll(unload);

const fill = (win, { weight, age, sex = 'male', cr }) => {
    set(win, 'weight', weight);
    set(win, 'age', age);
    pick(win, 'sex', sex);
    set(win, 'creatinine', cr);
};
const chooseEnox = (win) => pick(win, 'anticoag-choice', 'enox');
const freq = (win) => win.document.querySelector('input[name="enox-freq"]:checked')?.value;

describe('CLINICAL_ENGINE enoxaparin helpers', () => {
    test('standard adult: 1 mg/kg q12h', () => {
        assert.deepEqual(CLINICAL_ENGINE.calcEnoxaparinACS({ weight: 70, age: 60, freq: 'q12h' }),
            { mgPerKg: 1, dose: 70, freq: 'q12h' });
    });
    test('age >= 75 on q12h stays 1 mg/kg (0.75 mg/kg is a STEMI-only regimen)', () => {
        const r = CLINICAL_ENGINE.calcEnoxaparinACS({ weight: 70, age: 80, freq: 'q12h' });
        assert.equal(r.mgPerKg, 1);
        assert.equal(r.dose, 70);
    });
    test('once daily (renal) is 1 mg/kg', () => {
        assert.equal(CLINICAL_ENGINE.calcEnoxaparinACS({ weight: 70, age: 82, freq: 'q24h' }).dose, 70);
    });
    test('eGFR band: < 30 → q24h, >= 30 → q12h, unknown → null', () => {
        assert.equal(CLINICAL_ENGINE.enoxFreqForEgfr(29), 'q24h');
        assert.equal(CLINICAL_ENGINE.enoxFreqForEgfr(30), 'q12h');
        assert.equal(CLINICAL_ENGINE.enoxFreqForEgfr(null), null);
    });
});

for (const page of ['orders/nstemi.html', 'orders/nstemi-v2.html']) {
    describe(`${page} anticoagulation`, () => {
        test('elderly patient gets 1 mg/kg q12h enoxaparin on screen', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 80, cr: 0.9 });
            chooseEnox(win);
            assert.equal(freq(win), 'q12h');
            assert.match(win.document.getElementById('screen-anticoag').textContent, /Enoxaparin 70 mg SC q12h/);
        });

        test('Clear resets the eGFR band so the next patient gets auto frequency again', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 3.0 });      // eGFR ≈ 23 → q24h
            assert.equal(freq(win), 'q24h');
            // Manual q12h override: without a band reset on Clear it would survive to the next patient
            pick(win, 'enox-freq', 'q12h');
            assert.equal(freq(win), 'q12h');
            click($(win, 'oab-clear'));
            fill(win, { weight: 70, age: 60, cr: 3.0 });      // same band, new patient
            assert.equal(freq(win), 'q24h', 'auto-selection must run again after Clear');
        });

        test('enoxaparin label shows a placeholder, not "null mg", when the weight is deleted', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 0.9 });
            chooseEnox(win);
            assert.match(win.document.getElementById('screen-anticoag').textContent, /Enoxaparin 70 mg/);
            set(win, 'weight', '');
            const label = win.document.getElementById('screen-anticoag').textContent;
            assert.doesNotMatch(label, /null/);
            assert.match(label, /Enoxaparin -- mg/);
        });

        test('eGFR < 30 auto-selects once daily, and a manual q12h override survives re-render', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 3.0 });      // eGFR ≈ 23
            assert.equal(freq(win), 'q24h');
            pick(win, 'enox-freq', 'q12h');
            set(win, 'weight', '72');
            assert.equal(freq(win), 'q12h', 'override must not be reset while the eGFR band is unchanged');
        });

        test('fondaparinux at eGFR 30 is selectable without override', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 2.4 });      // eGFR 30 (CKD-EPI 2021)
            assert.equal(CLINICAL_ENGINE.calcEGFR_CKD_EPI_2021(2.4, 60, 'male'), 30);
            const radio = win.document.getElementById('ac-radio-fonda');
            assert.equal(radio.closest('label').classList.contains('ac-disabled'), false);
            click(radio);
            assert.equal(radio.checked, true, 'a single click selects fondaparinux');
        });

        test('fondaparinux below eGFR 30 is contraindicated and needs a confirmed override', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 2.45 });     // eGFR 29
            assert.equal(CLINICAL_ENGINE.calcEGFR_CKD_EPI_2021(2.45, 60, 'male'), 29);
            const radio = win.document.getElementById('ac-radio-fonda');
            const label = radio.closest('label');
            assert.equal(label.classList.contains('ac-disabled'), true);
            click(radio);
            assert.equal(radio.checked, false, 'first click must not select a contraindicated drug');
            assert.equal(label.classList.contains('ac-override-pending'), true);
            click(radio);
            assert.equal(radio.checked, true, 'second click confirms the override');
        });

        test('fondaparinux hint states the eGFR < 30 contraindication', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 3.0 });      // eGFR ≈ 23
            assert.match(win.document.getElementById('ac-fonda-hint').textContent, /CI: eGFR <30/);
            assert.doesNotMatch(win.document.getElementById('ac-fonda-hint').textContent, /CI: eGFR <20/);
        });

        test('unrounded eGFR 29.84 (Cr 2.42, M 60y) stays < 30: displays 29.8, CI fonda, enox q24h', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 2.42 });
            assert.equal(win.document.getElementById('screen-egfr').textContent, '29.8');
            assert.equal(win.document.getElementById('p-egfr').textContent, '29.8');
            assert.match(win.document.getElementById('ac-fonda-hint').textContent, /eGFR 29\.8/);
            const radio = win.document.getElementById('ac-radio-fonda');
            assert.equal(radio.closest('label').classList.contains('ac-disabled'), true);
            assert.equal(freq(win), 'q24h');
            click(radio);
            assert.equal(radio.checked, false, 'first click only warns');
            click(radio);
            assert.equal(radio.checked, true, 'second click confirms override');
        });

        test('unrounded eGFR 14.97 (Cr 4.30, M 60y) stays < 15: displays 14.9, CI enox', async () => {
            const win = await load(page);
            fill(win, { weight: 70, age: 60, cr: 4.30 });
            assert.equal(win.document.getElementById('screen-egfr').textContent, '14.9');
            assert.equal(win.document.getElementById('p-egfr').textContent, '14.9');
            const radio = win.document.getElementById('ac-radio-enox');
            assert.equal(radio.closest('label').classList.contains('ac-disabled'), true);
            assert.match(win.document.getElementById('ac-enox-ci-msg').textContent, /eGFR 14\.9 < 15/);
        });

        test('fondaHint shows eGFR even when weight is not entered', async () => {
            const win = await load(page);
            set(win, 'age', 60);
            pick(win, 'sex', 'male');
            set(win, 'creatinine', 1.0);
            assert.match(win.document.getElementById('ac-fonda-hint').textContent, /eGFR 86/);
        });

        test('heparin with missing weight renders placeholders, never 0 u', async () => {
            assert.deepEqual(NSTEMI_ANTICOAG.heparin(0), { bolus: null, infusion: null });
            assert.equal(NSTEMI_ANTICOAG.screenLabel({ choice: 'hep', weight: 0, freq: 'q12h' }), 'Heparin IV — Bolus -- u → -- u/hr');
            const html = NSTEMI_ANTICOAG.printHTML({ choice: 'hep', weight: 0, egfr: 12, freq: 'q24h' });
            assert.match(html, /\.\.\.\.\.\.\.\.\.\.\.\.\.\.\.\.\.\.\.\. u/);
            assert.doesNotMatch(html, /\b0 u\b|\b0\.0 ml\/hr\b/);
        });
    });
}

describe('NSTEMI V2 P2Y12 hint for high risk', () => {
    test('high-risk hint holds P2Y12 without offering ticagrelor pretreatment', async () => {
        const win = await load('orders/nstemi-v2.html');
        click(win.document.querySelectorAll('.h1-flag')[0]);
        const hint = $(win, 'dapt-hint-box').textContent;
        assert.match(hint, /High Risk:/);
        assert.doesNotMatch(hint, /Ticagrelor 180/);
    });
});

describe('rt-PA post-thrombolysis rescue tips', () => {
    for (const page of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
        test(`${page}: tips popover covers sICH and angioedema and stays off the print`, async () => {
            const doc = (await load(page)).document;
            const btn = doc.querySelector('.btn-rescue-tips');
            const pop = doc.getElementById('rescue-tips-pop');
            assert.ok(btn && pop);
            assert.equal(btn.getAttribute('popovertarget'), 'rescue-tips-pop');
            assert.ok(pop.hasAttribute('popover'));
            assert.match(pop.textContent, /Cryoprecipitate/);
            assert.match(pop.textContent, /Tranexamic acid/);
            assert.match(pop.textContent, /angioedema/i);
            assert.ok(btn.closest('.no-print'));
            assert.equal(doc.getElementById('print-area')?.contains(pop) ?? false, false);
        });
    }
    test('formatEgfr keeps 29.99 and 14.99 strictly below their CI thresholds', async () => {
        const { formatEgfr } = await import('../src/pages/orders/nstemi/nstemiModel.js');
        assert.equal(formatEgfr(29.99), '29.9');
        assert.equal(formatEgfr(14.99), '14.9');
        assert.equal(formatEgfr(30), '30');
        assert.equal(formatEgfr(15), '15');
    });

    test('V1 (alteplase only) does not cite tenecteplase dosing', () => {
        const src = fs.readFileSync(path.join(__dirname, '../src/pages/orders/rtpa/RtpaV1.jsx'), 'utf8');
        assert.doesNotMatch(src, /Tenecteplase 0\.25 mg\/kg single bolus/);
    });
});
