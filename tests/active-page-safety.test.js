/**
 * Regression tests for the 2026-12-01 audit of the active pages (ADR-48, v3.11.4).
 * Each test reproduces a defect a clinician could have met on the page itself.
 */
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { load, $, text, set, setAll, pick } = require('./helpers/page.js');
const BurnEngine = require('../shared/burn-engine.js');
const { ELECTROLYTE_ENGINE } = require('../shared/electrolyte-engine.js');

const rows = w => text(w, 'print-orders-body');

describe('Score Hub GRACE', () => {
    test('recalculates from the inputs', async () => {
        const w = await load('tools/score-hub.html');
        setAll(w, { 'grace-age': 85, 'grace-hr': 130, 'grace-sbp': 80, 'grace-cr': 3 });
        // 91 + 24 + 53 + 21 = 189, plus 14 for the elevated-enzyme box ticked by default
        assert.equal(text(w, 'grace-score-val'), '203');
        assert.match(text(w, 'grace-risk-badge'), /High Risk/);
    });
    test('a blank field shows no score', async () => {
        const w = await load('tools/score-hub.html');
        set(w, 'grace-sbp', '');
        assert.equal(text(w, 'grace-score-val'), '--');
    });
});

const ORDERS = ['nstemi', 'nstemi-v2', 'antivenom', 'antivenom-v2'];

function fillEverything(w) {
    w.document.querySelectorAll('input, select').forEach(el => {
        if (el.type === 'checkbox') { if (!el.checked) el.click(); }
        else if (el.type === 'radio') { [...w.document.querySelectorAll(`input[name="${el.name}"]`)].at(-1).click(); }
        else if (el.tagName === 'SELECT') { el.selectedIndex = el.options.length - 1; el.dispatchEvent(new w.Event('change', { bubbles: true })); }
        else { el.value = el.type === 'number' ? '77' : 'HN-ZZQ'; el.dispatchEvent(new w.Event('input', { bubbles: true })); }
    });
}

describe('Blank order forms', () => {
    ORDERS.forEach(name => {
        test(`${name}: blank sheet is identical whatever was entered before`, async () => {
            const clean = await load(`orders/${name}.html`);
            $(clean, 'print-blank-btn').click();
            const used = await load(`orders/${name}.html`);
            fillEverything(used);
            $(used, 'print-blank-btn').click();
            assert.doesNotMatch(used.prints[0], /HN-ZZQ/);
            assert.equal(used.prints[0], clean.prints[0]);
        });

        test(`${name}: Print order after a blank print is the filled order`, async () => {
            const w = await load(`orders/${name}.html`);
            setAll(w, { hn: 'HN-ZZQ', weight: 60, age: 60 });
            if ($(w, 'creatinine')) set(w, 'creatinine', 1);
            pick(w, 'sex', 'male');
            const ind = w.document.querySelector('.ind-hemato');
            if (ind) ind.click();
            $(w, 'print-blank-btn').click();
            $(w, 'create-order-btn').click();
            assert.equal(w.prints.length, 2);
            assert.match(w.prints[1], /HN-ZZQ/);
            assert.equal(text(w, 'p-weight'), '60.0');
        });

        test(`${name}: the filled order returns after the blank print dialog closes`, async () => {
            const w = await load(`orders/${name}.html`);
            set(w, 'hn', 'HN-ZZQ');
            $(w, 'print-blank-btn').click();
            w.dispatchEvent(new w.Event('afterprint'));
            assert.equal(text(w, 'p-hn'), 'HN-ZZQ');
        });
    });

    test('NSTEMI blank forms leave ASA allergy unanswered', async () => {
        for (const name of ['nstemi', 'nstemi-v2']) {
            const w = await load(`orders/${name}.html`);
            $(w, 'print-blank-btn').click();
            assert.doesNotMatch(text(w, 'p-asa'), /No|YES/, name);
        }
    });
});

describe('NSTEMI', () => {
    ['nstemi', 'nstemi-v2'].forEach(name => {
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
            $(w, 'dapt-asa').click();
            pick(w, 'anticoag-choice', 'enox');
            pick(w, 'enox-freq', 'q24h');
            $(w, 'clear-btn').click();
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
            radio.click();
            assert.equal(radio.checked, false, 'first click only warns');
            radio.click();
            assert.equal(radio.checked, true, 'second click confirms');
            set(w, 'hr', 80);
            assert.equal(radio.checked, true, 'a confirmed override survives later edits');
        });
    });
});

describe('TB calculator', () => {
    const run = (w, values) => {
        Object.entries(values).forEach(([id, v]) => { $(w, id).value = String(v); });
        w.calculateTBDoses();
    };
    const ped = { 'tb-patient-type': 'pediatric', 'tb-renal': 'normal' };

    test('a child between two 3HP bands takes the lighter band; below 10 kg gets no dose', async () => {
        const w = await load('tools/tb-calculator.html');
        for (const [kg, want] of [[12, 'H 300 mg + Rpt 300 mg'], [15.5, 'H 300 mg + Rpt 300 mg'], [16, 'H 500 mg + Rpt 450 mg'],
            [23.5, 'H 500 mg + Rpt 450 mg'], [30.5, 'H 600 mg + Rpt 600 mg'], [31, 'H 700 mg + Rpt 750 mg']]) {
            run(w, { ...ped, 'tb-special': 'tpt', 'tb-weight': kg });
            assert.equal(text(w, 'tpt-3hp-val'), want, `${kg} kg`);
        }
        for (const kg of [5, 9.5]) {
            run(w, { ...ped, 'tb-special': 'tpt', 'tb-weight': kg });
            assert.doesNotMatch(text(w, 'tpt-3hp-val'), /\d+ mg/, `${kg} kg`);
            assert.doesNotMatch(text(w, 'clinical-note-text'), /700|null/, `${kg} kg note`);
        }
    });

    test('a child between two dispersible FDC bands is never sent to the adult regimen', async () => {
        const w = await load('tools/tb-calculator.html');
        for (const [kg, tabs] of [[7.5, 1], [11.5, 2], [15.5, 3], [24.5, 4]]) {
            run(w, { ...ped, 'tb-special': 'none', 'tb-weight': kg });
            assert.match(text(w, 'child-rhz-val'), new RegExp(`^${tabs} เม็ด`), `${kg} kg`);
        }
        run(w, { ...ped, 'tb-special': 'none', 'tb-weight': 25 });
        assert.equal(text(w, 'child-rhz-val'), 'ใช้สูตรผู้ใหญ่');
    });

    test('every half kilogram from 30 kg has an MDR band', async () => {
        const w = await load('tools/tb-calculator.html');
        for (let kg = 30; kg <= 90; kg += 0.5) {
            run(w, { 'tb-patient-type': 'adult', 'tb-special': 'mdr-shorter', 'tb-weight': kg });
            assert.doesNotMatch(text(w, 'clinical-note-text'), /undefined/, `${kg} kg`);
            assert.doesNotMatch(text(w, 'mdr-shorter-output'), /undefined|< 30 kg/, `${kg} kg`);
        }
        run(w, { 'tb-patient-type': 'adult', 'tb-special': 'mdr-shorter', 'tb-weight': 35.5 });
        assert.match(text(w, 'clinical-note-text'), /Pto: 500mg/);
    });

    test('preventive therapy in children splits at age 10 (NTP 2021 Table 9.2)', async () => {
        const w = await load('tools/tb-calculator.html');
        run(w, { ...ped, 'tb-special': 'tpt', 'tb-weight': 12 });
        assert.equal(text(w, 'tpt-6h-val'), 'Isoniazid อายุ < 10 ปี: 120 mg | อายุ ≥ 10 ปี: 60 mg');
        assert.equal(text(w, 'tpt-4r-val'), 'Rifampicin อายุ < 10 ปี: 180 mg | อายุ ≥ 10 ปี: 120 mg');
        assert.equal(text(w, 'tpt-3hr-val'), 'อายุ < 10 ปี: H 120 mg + R 180 mg | อายุ ≥ 10 ปี: H 60 mg + R 120 mg');
        assert.match(text(w, 'tpt-1hp-val'), /13 ปี/);
    });

    test('renal note: adult doses stay under the ceiling, children keep pediatric doses', async () => {
        const w = await load('tools/tb-calculator.html');
        run(w, { 'tb-patient-type': 'adult', 'tb-special': 'none', 'tb-renal': 'ckd-severe', 'tb-weight': 110 });
        assert.match(text(w, 'clinical-note-text'), /PZA \(2000mg\)/);
        assert.match(text(w, 'clinical-note-text'), /EMB \(1200mg\)/);
        run(w, { 'tb-patient-type': 'pediatric', 'tb-weight': 20 });
        assert.match(text(w, 'clinical-note-text'), /INH \(200mg\).*RIF \(300mg\).*PZA \(700mg\).*EMB \(400mg\)/);
    });
});

describe('Electrolyte Hub', () => {
    const open = async values => {
        const w = await load('tools/electrolyte-hub.html');
        setAll(w, values);
        return w;
    };
    const printed = async (values, before) => {
        const w = await open(values);
        if (before) before(w);
        $(w, 'btn-print').click();
        return rows(w);
    };

    test('high or low minerals are never printed as normal', async () => {
        assert.match(await printed({ 'fs-total-ca': 15 }), /Calcium: HYPER CRISIS.*IV Calcium Contraindicated/);
        assert.match(await printed({ 'fs-mg': 6 }), /Magnesium: HYPERMAGNESEMIA.*IV Mg Contraindicated/);
        assert.match(await printed({ 'fs-po4': 0.8, 'pt-weight': 50 }), /Phosphate: SEVERE HYPO.*13 mmol IV/);
        for (const v of [{ 'fs-total-ca': 15 }, { 'fs-mg': 6 }, { 'fs-po4': 0.8 }]) {
            assert.doesNotMatch(await printed(v), /within|physiological/i);
        }
    });

    test('low magnesium does not hide low calcium', async () => {
        const out = await printed({ 'fs-mg': 1.2, 'fs-ica': 0.8 });
        assert.match(out, /Magnesium: HYPOMAGNESEMIA.*0\.5 g\/hr if eGFR < 30/);
        assert.match(out, /Calcium: SEVERE HYPO.*Calcium Gluconate/);
    });

    test('unmeasured minerals are not reported at all', async () => {
        assert.doesNotMatch(await printed({ 'fs-na': 140 }), /Calcium|Magnesium|Phosphate|Minerals/);
    });

    test('hypermagnesemia blocks MgSO4 even with arrhythmia (ADR-30)', async () => {
        const out = await printed({ 'fs-mg': 6 }, w => $(w, 'min-mg-arrhythmia').click());
        assert.doesNotMatch(out, /MgSO₄ \d|MgSO4 \d/);
        assert.equal(ELECTROLYTE_ENGINE.calcMgRepletion(6, true).emergencyPush, undefined);
        assert.match(ELECTROLYTE_ENGINE.calcMgRepletion(2.0, true).emergencyPush, /IV push/);
    });

    test('a KCl setting blocked on screen is not printed or noted as an order', async () => {
        const w = await open({ 'fs-k': 2.8, 'k-iv-rate-input': 800 });
        assert.match(text(w, 'k-safety-alert'), /BLOCKED/);
        $(w, 'btn-print').click();
        assert.match(rows(w), /KCl NOT ORDERED/);
        assert.doesNotMatch(rows(w), /800 mL\/hr/);
        $(w, 'btn-gen-note').click();
        assert.match($(w, 'his-note-text').value, /NOT ORDERED/);
    });

    test('a safe KCl setting still prints', async () => {
        assert.match(await printed({ 'fs-k': 2.8 }), /KCl 40 mEq.*100 mL\/hr \(4 mEq\/hr\)/);
    });

    test('the bicarbonate order follows the decision on screen', async () => {
        const base = { 'pt-weight': 60, 'fs-hco3': 8 };
        assert.match(await printed({ ...base, 'fs-ph': 7.10, 'acid-etiology': 'dka', 'acid-aki-stage': 2 }), /CONTRAINDICATED if pH ≥ 6.90/);
        assert.doesNotMatch(await printed({ ...base, 'fs-ph': 7.10, 'acid-etiology': 'dka', 'acid-aki-stage': 2 }), /100 - 250 mL\/hr/);
        assert.match(await printed({ ...base, 'fs-ph': 6.85, 'acid-etiology': 'dka' }), /Over 2 hours/);
        assert.match(await printed({ ...base, 'fs-ph': 7.10, 'acid-aki-stage': 2 }), /Isotonic NaHCO₃.*100 - 250 mL\/hr/);
        assert.match(await printed({ ...base, 'fs-ph': 7.10, 'acid-etiology': 'nagma_diarrhea_rta' }), /100 - 250 mL\/hr/);
        assert.doesNotMatch(await printed({ 'fs-ph': 7.50, 'fs-hco3': 30, 'acid-etiology': 'toxicology_tca' }), /100 - 250 mL\/hr/);
    });

    test('no pH, HN, eGFR or weight is invented', async () => {
        const w = await open({ 'fs-hco3': 20, 'fs-mg': 1.2 });
        $(w, 'btn-print').click();
        assert.match(rows(w), /pH --/);
        assert.match(rows(w), /Enter blood pH/);
        assert.match(rows(w), /eGFR --/);
        assert.doesNotMatch(text(w, 'p-hn-disp'), /MOCK/);
        $(w, 'btn-gen-note').click();
        assert.match($(w, 'his-note-text').value, /HN: -- /);
        assert.match(text(w, 'disp-bicarb-half'), /Enter weight/);
    });

    test('3% NaCl: age 0 is a child, and no weight gives no weight-based rate', async () => {
        let w = await open({ 'pt-age': 0, 'pt-weight': 4, 'fs-na': 115 });
        assert.equal(text(w, 'disp-3pct-bolus'), '8 mL');
        w = await open({ 'pt-age': 3, 'fs-na': 115 });
        assert.match(text(w, 'disp-3pct-bolus'), /enter weight/);
        assert.match(text(w, 'disp-adrogue-rate'), /enter weight/);
        w = await open({ 'fs-na': 160 });
        assert.match(text(w, 'disp-fwd-d5w-rate'), /enter weight/);
        w = await open({ 'pt-age': 40, 'fs-na': 115 });
        assert.equal(text(w, 'disp-3pct-bolus'), '100 - 150 mL');
        assert.equal(ELECTROLYTE_ENGINE.calcTBW(4, 'female', 0), ELECTROLYTE_ENGINE.calcTBW(4, 'female', 1));
    });

    test('printed calcium follows the corrected value on screen', async () => {
        assert.match(await printed({ 'fs-total-ca': 8.0, 'fs-alb': 2.0 }), /Calcium: Total Ca 8 mg\/dL \(Payne Corrected: 9.6/);
        assert.doesNotMatch(await printed({ 'fs-total-ca': 8.0, 'fs-alb': 2.0 }), /Gluconate/);
    });

    test('the normal template reads as normal, and delta-delta needs a raised gap', async () => {
        const w = await load('tools/electrolyte-hub.html');
        $(w, 'btn-load-normal-labs').click();
        assert.match(text(w, 'disp-gap-interp'), /^Normal Anion Gap/);
        assert.match(text(w, 'disp-delta-interp'), /Not applicable/);
        assert.match(ELECTROLYTE_ENGINE.calcDeltaDelta(8, 12).interpretation, /Not applicable/);
        assert.doesNotMatch(ELECTROLYTE_ENGINE.calcAnionGap(140, 102, 24, 4).interpretation, /HAGMA/);
        assert.match(ELECTROLYTE_ENGINE.calcAnionGap(140, 105, 15, 4).interpretation, /HAGMA/);
    });
});

describe('Burn Hub', () => {
    test('age 0 is an infant and a blank weight gives no rate', async () => {
        const w = await load('tools/burn-manager.html');
        setAll(w, { 'input-direct-tbsa': 20, 'input-weight': 8, 'input-age': 0 });
        assert.match(text(w, 'badge-guideline-coeff'), /^3 /);
        assert.match(text(w, 'lund-column-badge'), /Infant/);
        assert.match(text(w, 'val-target-uo-text'), /^1\.0/);
        set(w, 'input-weight', '');
        $(w, 'check-hypotensive').click();
        ['val-first8h-rate', 'val-parkland-first8h-rate', 'val-target-uo-text', 'val-shock-bolus-vol'].forEach(id =>
            assert.equal(text(w, id), '--', id));
        assert.match(text(w, 'titration-status-title'), /น้ำหนัก/);
        set(w, 'input-age', '');
        assert.match(text(w, 'lund-column-badge'), /ยังไม่ได้ระบุอายุ/);
    });

    test('catch-up rate never exceeds twice the scheduled rate', () => {
        const at = hoursElapsed => BurnEngine.calculateFluidRequirements({ weightKg: 70, tbsaPct: 40, ageYears: 40, hoursElapsed });
        for (let h = 0; h <= 30; h += 0.1) {
            const f = at(h);
            assert.ok(f.first8hHourlyRate <= 700 && f.parklandFirst8hHourlyRate <= 1400, `${h.toFixed(1)} h: ${f.first8hHourlyRate}`);
        }
        assert.equal(at(0).first8hHourlyRate, 350);
        assert.equal(at(4).first8hHourlyRate, 700);
        assert.equal(at(4).isFirst8hRateCapped, false);
        assert.equal(at(7.5).isFirst8hRateCapped, true);
        assert.equal(at(7.5).first8hFormulaRate, 5600);
        assert.equal(at(8).first8hHourlyRate, 350);
    });

    test('the cap is stated on screen', async () => {
        const w = await load('tools/burn-manager.html');
        setAll(w, { 'input-direct-tbsa': 40, 'input-weight': 70, 'input-age': 40, 'input-elapsed': 7.5 });
        assert.equal(text(w, 'val-first8h-rate'), '700 mL/hr');
        assert.match(text(w, 'val-time-remaining-desc'), /5,600 mL\/hr/);
        set(w, 'input-elapsed', 1);
        assert.doesNotMatch(text(w, 'val-time-remaining-desc'), /จำกัด/);
    });
});

describe('Drip calculator', () => {
    const settle = () => new Promise(r => setTimeout(r, 100));

    test('a weight outside 30-250 kg gives no result instead of another weight', async () => {
        const w = await load('tools/drip-calculator.html');
        for (const bad of ['20', '300', '']) {
            set(w, 'weight-input', bad);
            $(w, 'weight-input').dispatchEvent(new w.Event('blur'));
            await settle();
            assert.equal($(w, 'weight-input').value, bad);
            assert.ok($(w, 'result-container').classList.contains('hidden'), `weight "${bad}"`);
            assert.equal($(w, 'weight-error').hidden, false);
        }
        set(w, 'weight-input', 60);
        await settle();
        assert.equal(text(w, 'res-weight'), '60');
        assert.ok(!$(w, 'result-container').classList.contains('hidden'));
        assert.equal($(w, 'weight-error').hidden, true);
    });

    test('a drug not dosed by weight still calculates, without naming a weight', async () => {
        const w = await load('tools/drip-calculator.html');
        set(w, 'weight-input', '');
        set(w, 'drug-select', 'nicardipine');
        await settle();
        assert.ok(!$(w, 'result-container').classList.contains('hidden'));
        assert.equal(text(w, 'res-weight'), '--');
        assert.equal(text(w, 'res-rate'), '50.0');
    });
});
