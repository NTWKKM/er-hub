/**
 * Regression tests for the audit follow-up (ADR-49, v3.12.0): prototype pages, minor defects,
 * pediatric anaphylaxis doses, TB in renal failure, and the service worker.
 */
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load, $, text, set, setAll, pick } = require('./helpers/page.js');

const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const submit = (w, id) => $(w, id).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
const settle = (ms = 30) => new Promise(r => setTimeout(r, ms));

// The draft a page saved, as another visit to the same page would find it
function savedDraft(w) {
    const storage = {};
    for (let i = 0; i < w.localStorage.length; i++) storage[w.localStorage.key(i)] = w.localStorage.getItem(w.localStorage.key(i));
    return { storage, search: '?draft=' + w.ErNote.getCurrentDraftId() };
}

describe('Anaphylaxis', () => {
    const order = async (age, weight, ticks = ['h1', 'h2', 'steroid', 'neb']) => {
        const w = await load('orders/anaphylaxis.html');
        setAll(w, { hn: '1', weight, age });
        ticks.forEach(t => $(w, 'chk-' + t).click());
        submit(w, 'ana-form');
        return w;
    };
    test('antihistamines and steroid are not ordered unless chosen', async () => {
        const w = await order(40, 60, []);
        ['h1', 'h2', 'steroid'].forEach(id => assert.equal(text(w, 'p-chk-' + id), '☐', id));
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
    test('adult doses start at 12 years', async () => {
        const w = await order(12, 45);
        assert.match(text(w, 'p-h1-dose'), /Chlorpheniramine 10 mg/);
        assert.match(text(w, 'p-steroid-dose'), /Hydrocortisone 200 mg/);
        assert.match(text(w, 'p-glucagon-dose'), /1-5 mg/);
    });
});

describe('TB in severe renal impairment (NTP 2021 Table 5.9)', () => {
    const run = (w, values) => {
        Object.entries(values).forEach(([id, v]) => { $(w, id).value = String(v); });
        w.calculateTBDoses();
    };
    test('screen and note show one dose, inside Z 20-30 and E 15-20 mg/kg', async () => {
        const w = await load('tools/tb-calculator.html');
        for (const kg of [35, 45, 50, 60, 69, 75, 80]) {
            run(w, { 'tb-patient-type': 'adult', 'tb-special': 'none', 'tb-renal': 'ckd-severe', 'tb-weight': kg });
            const z = parseInt(text(w, 'adult-z-val'), 10), e = parseInt(text(w, 'adult-e-val'), 10);
            assert.ok(z / kg >= 20 && z / kg <= 30, `Z ${z} at ${kg}`);
            assert.ok(e / kg >= 14.9 && e / kg <= 20, `E ${e} at ${kg}`);
            assert.match(text(w, 'clinical-note-text'), new RegExp(`PZA \\(${z}mg\\).*EMB \\(${e}mg\\)`));
        }
    });
    test('normal renal function keeps the NTP weight bands', async () => {
        const w = await load('tools/tb-calculator.html');
        run(w, { 'tb-patient-type': 'adult', 'tb-special': 'none', 'tb-renal': 'normal', 'tb-weight': 60 });
        assert.match(text(w, 'adult-z-val'), /1500/);
        assert.match(text(w, 'adult-e-val'), /1000/);
    });
    test('levofloxacin goes to three days a week', async () => {
        const w = await load('tools/tb-calculator.html');
        run(w, { 'tb-patient-type': 'adult', 'tb-special': 'h-mono', 'tb-renal': 'ckd-severe', 'tb-weight': 60 });
        assert.match(text(w, 'hmono-lfx-val'), /3 วัน\/สัปดาห์/);
        assert.match(text(w, 'clinical-note-text'), /Levofloxacin \(1000mg\) \[3 วัน/);
    });
    test('an adult under 30 kg gets no 3HP dose', async () => {
        const w = await load('tools/tb-calculator.html');
        run(w, { 'tb-patient-type': 'adult', 'tb-special': 'tpt', 'tb-renal': 'normal', 'tb-weight': 29.5 });
        assert.doesNotMatch(text(w, 'tpt-3hp-val'), /900/);
    });
});

describe('Antimicrobial renal dosing on RRT', () => {
    const open = async rrt => {
        const w = await load('tools/abx-renal-dosing.html');
        setAll(w, { 'in-age': 60, 'in-weight': 60, 'in-height': 165, 'in-scr': 1.2 });
        w.setRRT(rrt);
        return w;
    };
    test('note and card give the RRT dose, not the clearance dose', async () => {
        for (const [rrt, label] of [['hd', 'Hemodialysis'], ['crrt', 'CRRT']]) {
            const w = await open(rrt);
            for (const id of ['cefepime', 'vancomycin', 'meropenem']) {
                const tier = w.ABX_ENGINE.STANFORD_ABX_DB[id].renalTiers[rrt];
                w.selectAndCopyDrug(id);
                const note = text(w, 'rx-note-text');
                assert.ok(note.includes(tier.dose) && note.includes(tier.freq), `${rrt} ${id}: ${note.slice(0, 160)}`);
                assert.ok(note.includes('RRT: ' + label));
                assert.equal($(w, 'abx-card-' + id).querySelector('.dose-hud-value').textContent, tier.dose);
            }
        }
    });
    test('rejected inputs give no dose and no prescription', async () => {
        const w = await open('none');
        w.selectAndCopyDrug('meropenem');
        assert.match(text(w, 'rx-note-text'), /Rx: Meropenem/);
        set(w, 'in-weight', 10);
        assert.doesNotMatch(text(w, 'rx-note-text'), /Rx:/);
        const row = [...w.document.querySelectorAll('#abx-table-body tr')].find(r => r.innerHTML.includes("'meropenem'"));
        assert.equal(row.children[2].querySelector('.dose-pill-crcl').textContent, '--');
        assert.doesNotMatch(row.textContent, /สอดคล้อง/);
    });
});

describe('ER NOTE', () => {
    test('a reopened draft shows its score, and Clear returns it to zero', async () => {
        const w = await load('tools/er-note/chest-pain.html');
        ['heart-history', 'heart-ecg', 'heart-age', 'heart-rf', 'heart-trop'].forEach(n => pick(w, n, '2'));
        const again = await load('tools/er-note/chest-pain.html', savedDraft(w));
        await settle();
        assert.match(text(again, 'heart-line'), /10\/10/);
        w.clearNote();
        assert.match(text(w, 'heart-line'), /0\/10/);
    });
    test('sepsis: vital signs drive the score after a draft is reopened', async () => {
        const w = await load('tools/er-note/sepsis.html');
        setAll(w, { 'sepsis-bp': '120/80', 'sepsis-rr': 16 });
        const again = await load('tools/er-note/sepsis.html', savedDraft(w));
        await settle();
        setAll(again, { 'sepsis-bp': '70/40', 'sepsis-rr': 30 });
        assert.equal(text(again, 'news2-score'), '6');
    });
    test('sepsis: a score chosen by hand is kept, before and after reload', async () => {
        const w = await load('tools/er-note/sepsis.html');
        set(w, 'sepsis-hr', 120);
        $(w, 'sirs-hr').click();
        pick(w, 'news2-hr', '0');
        set(w, 'sepsis-temp', 37);
        assert.equal($(w, 'sirs-hr').checked, false);
        const again = await load('tools/er-note/sepsis.html', savedDraft(w));
        await settle();
        set(again, 'sepsis-temp', 37.2);
        assert.equal($(again, 'sirs-hr').checked, false);
        assert.equal(again.document.querySelector('input[name="news2-hr"]:checked').value, '0');
    });
    test('sepsis: vital signs and lactate reach the copied note', async () => {
        const w = await load('tools/er-note/sepsis.html');
        setAll(w, { 'sepsis-bp': '91/52', 'sepsis-lactate': 4.4 });
        w.copyNote();
        await settle();
        assert.match(w.copied, /BP \(mmHg\): 91\/52/);
        assert.match(w.copied, /Lactate \(mmol\/L\): 4\.4/);
    });
    test('MEWS tiers match the Score Hub (2 is medium)', async () => {
        const w = await load('tools/er-note/sepsis.html');
        set(w, 'sepsis-hr', 115);
        assert.match(text(w, 'mews-line'), /medium/);
    });
    test('bite: the risk box follows the plan', async () => {
        const w = await load('tools/er-note/mammalian-bite.html');
        const box = () => text(w, 'bite-float-status');
        pick(w, 'bite-animal', 'Dog');
        pick(w, 'rabies-prior', 'Naive');
        const cat = n => w.document.querySelectorAll('input[name="bite-category"]')[n].click();
        cat(2); assert.match(box(), /HIGH.*RIG\+Vax.*III/);
        cat(1); assert.match(box(), /MEDIUM.*Vax/); assert.doesNotMatch(box(), /RIG/);
        cat(0); assert.match(box(), /LOW.*No PEP/);
        pick(w, 'tet-wound', 'dirty / major');
        pick(w, 'tet-history', '≥3 doses, last ≤10 yr');
        assert.match(box(), /LOW.*None/);
        pick(w, 'tet-history', '<3 doses or unknown');
        assert.match(box(), /HIGH.*Td\+TIG/);
    });
    test('trauma: no TIG after 3 doses, GCS needs all parts, 15 is not 13-14', async () => {
        const w = await load('tools/er-note/trauma.html');
        pick(w, 'tet-wound', 'dirty / major');
        pick(w, 'tet-history', '≥3 doses, last >5 yr (dirty)');
        assert.equal(text(w, 'tet-plan'), 'Td/Tdap booster only');
        const band = () => w.document.querySelector('input[name="trauma-d"]:checked')?.value;
        pick(w, 'gcs-e', '4');
        assert.match(text(w, 'gcs-total'), /incomplete/);
        assert.equal(band(), undefined);
        pick(w, 'gcs-v', '5'); pick(w, 'gcs-m', '6');
        assert.equal(band(), 'Awake / obeying');
        pick(w, 'gcs-v', '4');
        assert.equal(band(), 'GCS 13–14');
    });
    test('general note: a chip saves the draft', async () => {
        const w = await load('tools/er-note/general-er-note.html');
        w.document.querySelector('.chip').click();
        assert.ok(w.ErNote.getCurrentDraftId());
    });
});

describe('RSI checklist', () => {
    test('age 0 is an infant and a blank weight gives no dose', async () => {
        const w = await load('tools/rsi-checklist.html');
        setAll(w, { weight: 4, age: 0, height: 52 });
        assert.match(text(w, 'eq-results'), /ETT Size: 3\.0/);
        assert.match(text(w, 'vent-results'), /24 - 32 mL/);
        set(w, 'weight', '');
        assert.doesNotMatch(text(w, 'induction-card'), /mL/);
    });
    test('a child is ventilated by weight, and small volumes keep two decimals', async () => {
        const w = await load('tools/rsi-checklist.html');
        setAll(w, { age: 5, height: 110, weight: 18 });
        assert.match(text(w, 'vent-results'), /108 - 144 mL/);
        setAll(w, { weight: 3, age: 0 });
        assert.match(text(w, 'induction-card'), /0\.09 mL/);
    });
});

describe('Resuscitation timer', () => {
    test('undo takes the dose off the totals', async () => {
        const w = await load('tools/resus-timer.html');
        w.startCode(); w.giveEpi(); w.giveEpi(); w.undoLastEvent();
        assert.equal(text(w, 'stat-epi'), '1');
        assert.equal(text(w, 'badge-epi-count'), 'Dose #2');
        w.copyEMRSummary();
        assert.match(w.copied, /Total Epinephrine: 1 dose\(s\) \(1 mg\)/);
        w.giveAmio(); w.giveAmio();
        assert.equal($(w, 'btn-med-amio').disabled, true);
        w.undoLastEvent();
        assert.equal($(w, 'btn-med-amio').disabled, false);
        assert.equal(text(w, 'amio-dose-label'), '150 mg');
    });
    test('a child is never logged with adult milligrams or joules', async () => {
        const w = await load('tools/resus-timer.html');
        set(w, 'patient-mode', 'infant');
        w.startCode(); w.giveEpi(); w.recordRhythm('VF', true); w.deliverShock(); w.giveAmio();
        w.copyEMRSummary();
        assert.match(w.copied, /Epinephrine #1 \(0\.01 mg\/kg/);
        assert.match(w.copied, /Shock #1 Delivered \(2 J\/kg\)/);
        assert.match(w.copied, /Amiodarone #1 \(5 mg\/kg/);
        assert.doesNotMatch(w.copied, /200J|300 mg IV|Total Epinephrine: .* mg\)/);
    });
    test('a typed note is text, and Reset clears the checklists', async () => {
        const w = await load('tools/resus-timer.html');
        w.startCode();
        $(w, 'custom-note-input').value = '<img src=x>';
        w.addCustomNote();
        assert.equal(w.document.querySelectorAll('#timeline-container img').length, 0);
        w.document.querySelector('input[type="checkbox"]').click();
        w.confirmReset();
        assert.equal(w.document.querySelectorAll('input[type="checkbox"]:checked').length, 0);
        assert.equal(text(w, 'stat-outcome'), 'Ready');
    });
});

describe('Orders', () => {
    test('antivenom V1 ticks no antivenom without an indication', async () => {
        const w = await load('orders/antivenom.html');
        setAll(w, { weight: 60, age: 40 });
        assert.doesNotMatch(text(w, 'p-antivenom-options'), /☑/);
        w.document.querySelector('.ind-hemato').click();
        assert.match(text(w, 'p-antivenom-options'), /☑ Green pit viper antivenom 3 vials/);
    });
    test('blank antivenom forms tick nothing, and the filled order keeps paracetamol', async () => {
        for (const name of ['antivenom', 'antivenom-v2']) {
            const w = await load(`orders/${name}.html`);
            $(w, 'print-blank-btn').click();
            assert.match(text(w, 'p-paracetamol'), /^☐/, name);
            set(w, 'weight', 60);
            assert.match(text(w, 'p-paracetamol'), /^☑/, name);
        }
    });
    ['stemi', 'pe', 'heparin', 'sedation', 'anaphylaxis'].forEach(name => {
        test(`${name}: editing the form takes the stale order off the page`, async () => {
            const w = await load(`orders/${name}.html`);
            setAll(w, { hn: '1', weight: 60 });
            if ($(w, 'age')) set(w, 'age', 50);
            submit(w, w.document.querySelector('form').id);
            const hidden = () => $(w, 'results-container').classList.contains('hidden');
            assert.equal(hidden(), false);
            set(w, 'weight', 95);
            assert.equal(hidden(), true);
        });
    });
    test('no order prints NaN for a missing weight', async () => {
        for (const name of ['nstemi', 'nstemi-v2', 'antivenom', 'antivenom-v2']) {
            const w = await load(`orders/${name}.html`);
            set(w, 'hn', '1');
            assert.equal(text(w, 'p-weight'), '--', name);
        }
    });
    test('NSTEMI: hint follows GRACE, a falling troponin has one sign, Cr prints without HR and SBP', async () => {
        for (const name of ['nstemi', 'nstemi-v2']) {
            const w = await load(`orders/${name}.html`);
            setAll(w, { weight: 60, age: 85, creatinine: 3, 'troponin-h0': 100, 'troponin-h1': 50 });
            assert.match(text(w, 'p-cr'), /^3/, name);
            assert.match(text(w, 'p-troponin-values'), /→ -50\.0%/, name);
            setAll(w, { hr: 130, sbp: 90 });
            assert.match(text(w, 'dapt-hint-box'), /Hold P2Y12/, name);
        }
    });
    test('NSTEMI V2 Clear removes validation errors', async () => {
        const w = await load('orders/nstemi-v2.html');
        set(w, 'weight', 5);
        $(w, 'create-order-btn').click();
        $(w, 'clear-btn').click();
        assert.equal(w.document.querySelectorAll('.inline-error-msg, .field-error').length, 0);
    });
    test('NSTEMI V1 and V2 print the same anticoagulant block', async () => {
        const block = async name => {
            const w = await load(`orders/${name}.html`);
            setAll(w, { weight: 72, age: 70, creatinine: 1.1 });
            pick(w, 'sex', 'female');
            pick(w, 'anticoag-choice', 'enox');
            const filled = text(w, 'p-anticoag');
            $(w, 'print-blank-btn').click();
            return [filled, text(w, 'p-anticoag')];
        };
        assert.deepEqual(await block('nstemi'), await block('nstemi-v2'));
    });
});

describe('Tools', () => {
    test('Home Medication: clearing the weight clears ERIG and HRIG', async () => {
        const w = await load('tools/Urgent-Clinic-Home-Medication.html');
        set(w, 'home-med-weight', 60);
        assert.equal($(w, 'home-med-erig-unit').value, '2400');
        set(w, 'home-med-weight', '');
        assert.equal($(w, 'home-med-erig-unit').value + $(w, 'home-med-hrig-unit').value, '');
    });
    test('Burn: cyanide needs lactate 10, and unmeasured urine gives no advice', async () => {
        const w = await load('tools/burn-manager.html');
        $(w, 'chk-enclosed').click();
        set(w, 'input-cohb', 0);
        set(w, 'input-lactate', 9.5);
        assert.doesNotMatch(text(w, 'val-cn-presumptive-result'), /Cyanokit\) ทันที/);
        set(w, 'input-lactate', 10);
        assert.match(text(w, 'val-cn-presumptive-result'), /Lactate ≥ 10/);
        set(w, 'input-measured-uo', '');
        assert.match(text(w, 'titration-status-title'), /ยังไม่ได้กรอก/);
    });
    test('Burn: a click that moves one pixel still un-paints', async () => {
        const w = await load('tools/burn-manager.html');
        const part = w.document.querySelector('#svg-anterior .body-part');
        w.document.elementFromPoint = () => part;
        const click = () => ['pointerdown', 'pointermove', 'pointerup', 'click'].forEach(t => part.dispatchEvent(new w.MouseEvent(t, { bubbles: true })));
        click();
        assert.ok(part.classList.contains('deg-2'));
        await settle(80);
        click();
        assert.ok(part.classList.contains('deg-0'));
    });
    test('Electrolyte: FE urea 35-50%, K 5.4 and Reset', async () => {
        const w = await load('tools/electrolyte-hub.html');
        setAll(w, { 'fe-u-cr': 100, 'fe-s-cr': 2, 'fe-u-urea': 400, 'fe-s-urea': 20 });
        assert.match(text(w, 'disp-fe-urea-interp'), /Indeterminate/);
        set(w, 'fs-k', 5.4);
        $(w, 'min-mg-arrhythmia').click();
        $(w, 'btn-print').click();
        assert.match(text(w, 'print-orders-body'), /Mild hyperkalemia/);
        $(w, 'btn-reset').click();
        assert.equal($(w, 'min-mg-arrhythmia').checked, false);
        assert.equal($(w, 'fs-k').value, '');
    });
    test('Electrolyte: a value typed on one tab reaches the others', async () => {
        const w = await load('tools/electrolyte-hub.html');
        set(w, 'gap-na', 128);
        assert.equal($(w, 'fs-na').value, '128');
        assert.equal($(w, 'na-measured').value, '128');
        assert.equal(text(w, 'disp-corr-na-hillier'), '128');
    });
});

describe('Platform', () => {
    test('the legacy portal redirect forwards no query (it can hold the HN)', () => {
        const src = read('index.html');
        assert.doesNotMatch(src, /location\.replace\([^)]*location\.(search|hash)/);
    });
    test('the service worker does not use Navigation Preload, whose HTML may come from the HTTP cache', () => {
        const src = read('service-worker.js');
        assert.doesNotMatch(src, /navigationPreload\.enable|preloadResponse/);
        assert.match(src, /navigationPreload\.disable\(\)/);
    });
    test('eGFR has one implementation', () => {
        const formula = /0\.9938/;
        const files = fs.readdirSync(path.join(__dirname, '..', 'shared')).filter(f => f.endsWith('.js') && formula.test(read('shared/' + f)));
        assert.deepEqual(files, ['clinical-engine.js']);
    });
});

describe('Lactic acidosis: NaHCO3 at pH 7.15, or 7.20 with AKI (ADR-49)', () => {
    const PAGE = 'tools/electrolyte-hub.html';
    const { ELECTROLYTE_ENGINE: engine } = require('../shared/electrolyte-engine.js');
    const base = { 'pt-weight': 60, 'fs-hco3': 8 };
    const open = async values => { const w = await load(PAGE); setAll(w, values); return w; };
    const printed = w => { $(w, 'btn-print').click(); return text(w, 'print-orders-body'); };

    test('engine: every pH and AKI combination', () => {
        const given = (ph, akinStage) => engine.evaluateBicarbonateIndication({ etiology: 'lactic_sepsis', ph, akinStage }).recommended;
        for (const aki of [null, 0, 1, 2]) {
            assert.equal(given(7.10, aki), true);
            assert.equal(given(7.15, aki), true);
            assert.equal(given(7.16, aki), aki === 2);
            assert.equal(given(7.20, aki), aki === 2);
            assert.equal(given(7.21, aki), false);
            assert.equal(given(undefined, aki), false);
        }
    });

    test('pH 7.18 gives no order until AKI stage 2-3 is chosen', async () => {
        const w = await open({ ...base, 'fs-ph': 7.18 });
        assert.match(text(w, 'disp-acid-guidance'), /Select AKI stage/);
        assert.doesNotMatch(printed(w), /100 - 250 mL\/hr/);
        set(w, 'acid-aki-stage', 1);
        assert.match(text(w, 'disp-acid-guidance'), /NOT recommended/);
        assert.doesNotMatch(printed(w), /100 - 250 mL\/hr/);
        set(w, 'acid-aki-stage', 2);
        assert.match(text(w, 'disp-acid-guidance'), /BICAR-ICU/);
        assert.match(printed(w), /100 - 250 mL\/hr/);
    });

    test('pH 7.12 prints the order without AKI', async () => {
        assert.match(printed(await open({ ...base, 'fs-ph': 7.12, 'acid-aki-stage': 0 })), /pH ≤ 7.15: NaHCO3 indicated.*100 - 250 mL\/hr/);
    });

    test('Clear forgets the AKI stage of the previous patient', async () => {
        const w = await open({ ...base, 'fs-ph': 7.18, 'acid-aki-stage': 2 });
        $(w, 'btn-clear-labs').click();
        assert.equal($(w, 'acid-aki-stage').value, '');
        setAll(w, { ...base, 'fs-ph': 7.18 });
        assert.doesNotMatch(printed(w), /100 - 250 mL\/hr/);
    });

    test('hypercapnia caution reaches the screen and the printed order', async () => {
        const w = await open({ ...base, 'fs-ph': 7.10, 'fs-pco2': 60 });
        assert.match(text(w, 'disp-acid-guidance'), /RESPIRATORY CAUTION/);
        assert.match(printed(w), /RESPIRATORY CAUTION/);
        assert.doesNotMatch(printed(await open({ ...base, 'fs-ph': 7.10 })), /RESPIRATORY CAUTION/);
    });
});

describe('Review follow-up (v3.12.0)', () => {
    test('burn: the shock +25% obeys the 2x catch-up ceiling and says so', () => {
        const BurnEngine = require('../shared/burn-engine.js');
        const at = (hoursElapsed, isHypotensive) => BurnEngine.calculateFluidRequirements({ weightKg: 70, tbsaPct: 40, ageYears: 40, hoursElapsed, isHypotensive });
        assert.equal(at(0, true).first8hHourlyRate, 438); // 350 x 1.25, below the 700 ceiling
        assert.equal(at(0, true).isFirst8hRateCapped, false);
        assert.equal(at(4, false).isFirst8hRateCapped, false); // 700 is the ceiling itself
        const shock = at(4, true);
        assert.equal(shock.first8hHourlyRate, 700);
        assert.equal(shock.isFirst8hRateCapped, true);
        assert.equal(shock.first8hFormulaRate, 875);
        assert.equal(shock.parklandFirst8hHourlyRate, 1400);
    });
    test('drip: clearing the drug clears a weight alert', async () => {
        const w = await load('tools/drip-calculator.html');
        set(w, 'weight-input', 10);
        await settle(100);
        assert.equal($(w, 'weight-error').hidden, false);
        set(w, 'drug-select', '');
        assert.equal($(w, 'weight-error').hidden, true);
    });
    const printed = w => { $(w, 'btn-print').click(); return text(w, 'print-orders-body'); };
    test('electrolyte: the salicylate order prints the card rate, or asks for weight', async () => {
        const w = await load('tools/electrolyte-hub.html');
        setAll(w, { 'fs-hco3': 12, 'fs-ph': 7.30, 'acid-etiology': 'toxicology_salicylate' });
        assert.match(printed(w), /enter weight/);
        assert.doesNotMatch(printed(w), /100 - 250 mL\/hr/);
        set(w, 'pt-weight', 100);
        assert.match(text(w, 'disp-salicylate-rate'), /200 mL\/hr/);
        assert.match(printed(w), /200 mL\/hr \(1\.5 - 2\.0 mL\/kg\/hr\)/);
    });
    test('electrolyte: a replacement shown as 0 mEq prints no rate and is flagged', async () => {
        const w = await load('tools/electrolyte-hub.html');
        setAll(w, { 'pt-weight': 30, 'fs-ph': 7.30, 'acid-etiology': 'nagma_diarrhea_rta', 'acid-hco3-curr': 14.95 });
        const sheet = printed(w);
        assert.match(sheet, /REVIEW/);
        assert.doesNotMatch(sheet, /100 - 250 mL\/hr/);
        set(w, 'acid-hco3-curr', 10);
        assert.match(printed(w), /100 - 250 mL\/hr/);
    });
    test('sepsis: a SIRS RR box ticked by hand stays after reload, even when RR agrees', async () => {
        const w = await load('tools/er-note/sepsis.html');
        $(w, 'sirs-rr').click(); // PaCO2 < 32, before RR is known
        set(w, 'sepsis-rr', 24);
        const again = await load('tools/er-note/sepsis.html', savedDraft(w));
        await settle();
        set(again, 'sepsis-rr', 18);
        assert.equal($(again, 'sirs-rr').checked, true);
        again.clearNote();
        set(again, 'sepsis-rr', 24);
        set(again, 'sepsis-rr', 18);
        assert.equal($(again, 'sirs-rr').checked, false);
    });
    test('sepsis: RR 30 selects the ≥25 band, not ≤8 with the same points, also after reload', async () => {
        const band = w => [...w.document.querySelectorAll('input[name="news2-rr"]')].findIndex(r => r.checked);
        const w = await load('tools/er-note/sepsis.html');
        set(w, 'sepsis-rr', 30);
        assert.equal(band(w), 4);
        const again = await load('tools/er-note/sepsis.html', savedDraft(w));
        await settle();
        assert.equal(band(again), 4);
        set(again, 'sepsis-rr', 16);
        assert.equal(band(again), 2);
    });
    test('resus: undoing ROSC restores the shown status; a dose undo does not change it', async () => {
        const w = await load('tools/resus-timer.html');
        w.startCode(); w.giveEpi(); w.undoLastEvent();
        assert.equal(text(w, 'stat-outcome'), 'In Progress');
        w.achieveROSC();
        assert.equal(text(w, 'stat-outcome'), 'ROSC Achieved');
        w.undoLastEvent();
        assert.equal(text(w, 'stat-outcome'), 'Paused');
        w.copyEMRSummary();
        assert.match(w.copied, /Outcome: In Progress/);
    });
    test('burn: the ceiling rounds down, never above twice the scheduled rate', () => {
        const BurnEngine = require('../shared/burn-engine.js');
        // 2 x 70 x 33 = 4,620 mL; twice the scheduled rate is 577.5 mL/hr
        const f = BurnEngine.calculateFluidRequirements({ weightKg: 70, tbsaPct: 33, ageYears: 40, hoursElapsed: 7.5, isHypotensive: true });
        assert.equal(f.first8hHourlyRate, 577);
        assert.equal(BurnEngine.calculateFluidRequirements({ weightKg: 70, tbsaPct: 33, ageYears: 40, hoursElapsed: 7.5 }).first8hHourlyRate, 577);
    });
    test('electrolyte: a zero weight gives no salicylate rate, on screen or on paper', async () => {
        const { ELECTROLYTE_ENGINE } = require('../shared/electrolyte-engine.js');
        [0, -5, NaN, undefined].forEach(weightKg => assert.equal(ELECTROLYTE_ENGINE.calcSalicylateAlkalinization({ weightKg }).recommendedRateMlHr, null));
        const w = await load('tools/electrolyte-hub.html');
        setAll(w, { 'pt-weight': 0, 'fs-hco3': 12, 'fs-ph': 7.30, 'acid-etiology': 'toxicology_salicylate' });
        assert.match(text(w, 'disp-salicylate-rate'), /enter weight/);
        assert.doesNotMatch(printed(w), /mL\/hr \(1\.5/);
        set(w, 'pt-weight', 45);
        assert.match(text(w, 'disp-salicylate-rate'), /^120 mL\/hr/); // 90 raised to the 120 floor, as before
    });
    test('sepsis: a NEWS2 band chosen by hand stays after reload, even when it matches the vital sign', async () => {
        const band = w => [...w.document.querySelectorAll('input[name="news2-rr"]')].findIndex(r => r.checked);
        const w = await load('tools/er-note/sepsis.html');
        w.document.querySelectorAll('input[name="news2-rr"]')[4].click(); // ≥25 by hand, before RR is known
        set(w, 'sepsis-rr', 30);
        const again = await load('tools/er-note/sepsis.html', savedDraft(w));
        await settle();
        set(again, 'sepsis-rr', 16);
        assert.equal(band(again), 4);
    });
    test('sepsis: both equal-score bands chosen by hand reload as chosen (≤8 and ≥25 both score 3)', async () => {
        for (const [group, idx] of [['news2-rr', 0], ['news2-rr', 4], ['news2-sbp', 0], ['news2-sbp', 4], ['mews-rr', 0], ['mews-rr', 3]]) {
            const radios = w => w.document.querySelectorAll(`input[name="${group}"]`);
            const w = await load('tools/er-note/sepsis.html');
            radios(w)[idx].click();
            const again = await load('tools/er-note/sepsis.html', savedDraft(w));
            await settle();
            assert.equal([...radios(again)].findIndex(r => r.checked), idx, `${group} band ${idx}`);
            set(again, 'sepsis-temp', 37); // a later vital-sign change leaves it alone
            assert.equal([...radios(again)].findIndex(r => r.checked), idx, `${group} band ${idx} after edit`);
        }
    });
    test('sepsis: a band restored without its position is flagged for review until chosen again', async () => {
        const radios = w => w.document.querySelectorAll('input[name="news2-rr"]');
        const flagged = w => Boolean(radios(w)[0].closest('.field-row').querySelector('.band-review'));
        const w = await load('tools/er-note/sepsis.html');
        radios(w)[0].click(); // ≤8 by hand
        set(w, 'sepsis-hr', 70); // pick in a group with no shared points: no flag there
        const old = savedDraft(w);
        const key = Object.keys(old.storage).find(k => k.startsWith('ernote-draft-sepsis-'));
        const data = JSON.parse(old.storage[key]);
        delete data['score-band-index']; // as saved before band positions existed
        old.storage[key] = JSON.stringify(data);
        const again = await load('tools/er-note/sepsis.html', old);
        await settle();
        assert.equal(flagged(again), true);
        assert.equal(text(again, 'news2-score'), '3'); // the points are right either way
        // A later save keeps it unreviewed, so the next visit asks again
        set(again, 'sepsis-temp', 37);
        const third = await load('tools/er-note/sepsis.html', savedDraft(again));
        await settle();
        assert.equal(flagged(third), true);
        radios(third)[0].click();
        assert.equal(flagged(third), false);
        const fourth = await load('tools/er-note/sepsis.html', savedDraft(third));
        await settle();
        assert.equal(flagged(fourth), false);
        assert.equal([...radios(fourth)].findIndex(r => r.checked), 0);
        // no flag for a group whose restored points no other band shares
        assert.equal(Boolean(fourth.document.querySelector('input[name="news2-o2"]').closest('.field-row').querySelector('.band-review')), false);
        fourth.clearNote();
        assert.equal(fourth.document.querySelectorAll('.band-review').length, 0);
    });
    test('ER NOTE loads a draft only after every template script has run', () => {
        // A 0 ms timer alone can fire between two <script> elements in a browser (not in jsdom), before the
        // template renders its IX/TX fields or listens for 'ernote:refresh'
        const src = read('tools/er-note/er-note.js');
        assert.match(src, /addEventListener\('DOMContentLoaded', loadDraft\)/);
        assert.doesNotMatch(src, /^\s*setTimeout\(loadDraft, 0\);/m);
    });
    test('sepsis: clicking the flagged band that is already selected confirms it', async () => {
        const radios = w => w.document.querySelectorAll('input[name="news2-rr"]');
        const flagged = w => Boolean(radios(w)[0].closest('.field-row').querySelector('.band-review'));
        const w = await load('tools/er-note/sepsis.html');
        radios(w)[4].click(); // ≥25, which a point-only draft restores as the last band scoring 3
        const old = savedDraft(w);
        const key = Object.keys(old.storage).find(k => k.startsWith('ernote-draft-sepsis-'));
        const data = JSON.parse(old.storage[key]);
        delete data['score-band-index'];
        old.storage[key] = JSON.stringify(data);
        const again = await load('tools/er-note/sepsis.html', old);
        await settle();
        assert.equal(radios(again)[4].checked, true);
        assert.equal(flagged(again), true);
        radios(again)[4].click(); // already checked: no native 'change'
        assert.equal(flagged(again), false);
        const next = await load('tools/er-note/sepsis.html', savedDraft(again));
        await settle();
        assert.equal(flagged(next), false);
        assert.equal([...radios(next)].findIndex(r => r.checked), 4);
    });
    test('sepsis: a draft saved before ownership was stored keeps every choice it restores', async () => {
        const w = await load('tools/er-note/sepsis.html');
        $(w, 'sirs-rr').click();
        setAll(w, { 'sepsis-rr': 24, 'sepsis-hr': 120 });
        const old = savedDraft(w);
        const key = Object.keys(old.storage).find(k => k.startsWith('ernote-draft-sepsis-'));
        const data = JSON.parse(old.storage[key]);
        delete data['score-manual-ids'];
        delete data['score-band-index'];
        old.storage[key] = JSON.stringify(data);
        const again = await load('tools/er-note/sepsis.html', old);
        await settle();
        setAll(again, { 'sepsis-rr': 18, 'sepsis-hr': 70 });
        assert.equal($(again, 'sirs-rr').checked, true);
        assert.equal($(again, 'sirs-hr').checked, true);
        assert.equal(again.document.querySelector('input[name="news2-hr"]:checked').closest('label').textContent.trim(), '111–130');
        set(again, 'sepsis-temp', 39); // an unticked, unmet box still follows the vital signs
        assert.equal($(again, 'sirs-temp').checked, true);
    });
    test('RSI: an adult IBW under 1 kg is rejected; a small infant keeps its volumes', async () => {
        const w = await load('tools/rsi-checklist.html');
        setAll(w, { age: 35, weight: 70, height: 97.7 }); // Devine ≈ 0.5 kg
        assert.doesNotMatch(text(w, 'vent-results'), /mL/);
        setAll(w, { age: 0, weight: 0.8, height: 35 });
        assert.match(text(w, 'vent-results'), /5 - 6 mL/);
    });
    test('RSI: an adult height that gives no IBW gives no tidal volume', async () => {
        const w = await load('tools/rsi-checklist.html');
        setAll(w, { age: 35, weight: 70, height: 90 });
        assert.doesNotMatch(text(w, 'vent-results'), /mL/);
        assert.match(text(w, 'vent-results'), /IBW/);
        assert.match(text(w, 'induction-card'), /mL/);
        set(w, 'height', 170);
        assert.match(text(w, 'vent-results'), /Tidal Volume/);
    });
});
