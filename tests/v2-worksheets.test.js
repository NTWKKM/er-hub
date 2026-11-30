const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function loadHtmlDom(relPath) {
    const filePath = path.join(__dirname, '..', relPath);
    let html = fs.readFileSync(filePath, 'utf8');
    const dir = path.dirname(filePath);

    // Inline local scripts for deterministic node:test execution
    html = html.replace(/<script src="([^"]+)"><\/script>/g, (match, src) => {
        if (src.startsWith('http')) return match;
        const scriptPath = path.resolve(dir, src);
        if (fs.existsSync(scriptPath)) {
            return '<script>' + fs.readFileSync(scriptPath, 'utf8') + '</script>';
        }
        return match;
    });

    const dom = new JSDOM(html, {
        url: 'file://' + filePath,
        runScripts: 'dangerously'
    });

    // Ensure DOMContentLoaded handlers run
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    return dom.window;
}

describe('NSTEMI V2 Worksheet (orders/nstemi-v2.html) DOM Execution', () => {
    test('Initializes with empty inputs displaying placeholder "--" without phantom GRACE score', () => {
        const win = loadHtmlDom('orders/nstemi-v2.html');
        const doc = win.document;

        assert.equal(doc.getElementById('screen-grace').textContent, '--');
        assert.equal(doc.getElementById('p-grace').textContent, '--');
        assert.equal(doc.getElementById('screen-risk-label').textContent, '--');
        assert.equal(doc.getElementById('screen-risk-badge').className, 'risk-badge');
        assert.equal(doc.getElementById('grace-row-placeholder').style.display, '');
        assert.equal(doc.getElementById('grace-row-total').style.display, 'none');
    });

    test('Incomplete form inputs do not trigger GRACE calculation or phantom points', () => {
        const win = loadHtmlDom('orders/nstemi-v2.html');
        const doc = win.document;

        // Fill age, hr, sbp but leave creatinine empty
        doc.getElementById('age').value = '65';
        doc.getElementById('hr').value = '80';
        doc.getElementById('sbp').value = '120';
        doc.getElementById('age').dispatchEvent(new win.Event('input', { bubbles: true }));

        assert.equal(doc.getElementById('screen-grace').textContent, '--');
        assert.equal(doc.getElementById('p-grace').textContent, '--');
        assert.equal(doc.getElementById('screen-risk-label').textContent, '--');
    });

    test('Complete form calculates exact GRACE score and formats Killip as Roman numeral', () => {
        const win = loadHtmlDom('orders/nstemi-v2.html');
        const doc = win.document;

        doc.getElementById('age').value = '65';
        doc.getElementById('hr').value = '80';
        doc.getElementById('sbp').value = '120';
        doc.getElementById('creatinine').value = '1.0';

        // Select Killip II
        const killip2 = doc.querySelector('input[name="killip"][value="2"]');
        if (killip2) {
            killip2.checked = true;
            killip2.dispatchEvent(new win.Event('change', { bubbles: true }));
        }
        doc.getElementById('nstemi-form').dispatchEvent(new win.Event('input', { bubbles: true }));

        // Expected score: 58 (age 65) + 9 (hr 80) + 34 (sbp 120) + 7 (cr 1.0) + 20 (Killip II) = 128
        assert.equal(doc.getElementById('screen-grace').textContent, '128');
        assert.equal(doc.getElementById('p-grace').textContent, '128');
        assert.match(doc.getElementById('p-killip').parentElement.textContent, /^Killip: Class II$/);
        assert.equal(doc.getElementById('grace-val-killip').textContent, 'Class II');
        assert.equal(doc.getElementById('screen-risk-label').textContent, 'Low-to-Intermediate Risk');
        assert.equal(doc.getElementById('grace-row-total').style.display, '');
    });

    test('Troponin delta percentage correctly formats positive and negative signs', () => {
        const win = loadHtmlDom('orders/nstemi-v2.html');
        const doc = win.document;

        // Baseline H0 = 100
        doc.getElementById('troponin-h0').value = '100';

        // Rising delta H1 = 125 (+25.0%)
        doc.getElementById('troponin-h1').value = '125';
        doc.getElementById('nstemi-form').dispatchEvent(new win.Event('input', { bubbles: true }));
        assert.ok(doc.getElementById('p-troponin-values').innerHTML.includes('H1: 125 → +25.0%'),
            `Expected "+25.0%", got: ${doc.getElementById('p-troponin-values').innerHTML}`);

        // Falling delta H3 = 80 (-20.0%)
        doc.getElementById('troponin-h3').value = '80';
        doc.getElementById('nstemi-form').dispatchEvent(new win.Event('input', { bubbles: true }));
        assert.ok(doc.getElementById('p-troponin-values').innerHTML.includes('H3: 80 → -20.0%'),
            `Expected "-20.0%", got: ${doc.getElementById('p-troponin-values').innerHTML}`);
        assert.ok(!doc.getElementById('p-troponin-values').innerHTML.includes('+-20.0%'),
            'Must not contain "+-20.0%" malformed sign');
    });
});

describe('NIHSS V2 Worksheet (tools/nihss-v2.html) DOM Execution', () => {
    test('Score cells are select dropdowns and examiner signature fields are text inputs', () => {
        const win = loadHtmlDom('tools/nihss-v2.html');
        const doc = win.document;

        const scoreCell = doc.querySelector('.cell[data-key="1a-1"]');
        const sigCell = doc.querySelector('input[data-key="sig-1"]');

        assert.equal(scoreCell.tagName, 'SELECT');
        assert.equal(sigCell.tagName, 'INPUT');
        assert.equal(sigCell.type, 'text');
    });

    test('Selecting scores updates total sum in real time across columns', () => {
        const win = loadHtmlDom('tools/nihss-v2.html');
        const doc = win.document;

        const cell1a = doc.querySelector('.cell[data-key="1a-1"]');
        const cell5a = doc.querySelector('.cell[data-key="5a-1"]');
        const cell6a = doc.querySelector('.cell[data-key="6a-1"]');

        cell1a.value = '2';
        cell1a.dispatchEvent(new win.Event('change'));

        cell5a.value = '3';
        cell5a.dispatchEvent(new win.Event('change'));

        cell6a.value = 'UN';
        cell6a.dispatchEvent(new win.Event('change'));

        assert.equal(doc.getElementById('total-1').textContent, '5');

        // Column 2
        const cell1a_col2 = doc.querySelector('.cell[data-key="1a-2"]');
        cell1a_col2.value = '1';
        cell1a_col2.dispatchEvent(new win.Event('change'));
        assert.equal(doc.getElementById('total-2').textContent, '1');
    });

    test('Unselected score options default to blank empty string instead of dashes', () => {
        const win = loadHtmlDom('tools/nihss-v2.html');
        const doc = win.document;

        const selectCells = doc.querySelectorAll('select.cell');
        assert.equal(selectCells.length, 45, 'Must have 45 score select cells (15 items x 3 timepoints)');

        selectCells.forEach(select => {
            const firstOpt = select.options[0];
            assert.equal(firstOpt.value, '', 'First option value must be empty string');
            assert.equal(firstOpt.textContent, '', 'First option text must be completely blank');
            assert.equal(select.value, '', 'Initial select value must be empty string');
        });
    });

    test('printBlank() temporarily clears all selections and restores them after print', () => {
        const win = loadHtmlDom('tools/nihss-v2.html');
        const doc = win.document;

        let printCalled = false;
        win.print = () => { printCalled = true; };

        const cell1a = doc.querySelector('.cell[data-key="1a-1"]');
        const cell5a = doc.querySelector('.cell[data-key="5a-1"]');

        cell1a.value = '3';
        cell5a.value = '4';
        cell1a.dispatchEvent(new win.Event('change'));

        assert.equal(doc.getElementById('total-1').textContent, '7');

        win.printBlank();

        assert.equal(printCalled, true);
        assert.equal(cell1a.value, '3');
        assert.equal(cell5a.value, '4');
        assert.equal(doc.getElementById('total-1').textContent, '7');
    });

    test('Table headers have dedicated width classes and 2-line structure for post 1h column', () => {
        const win = loadHtmlDom('tools/nihss-v2.html');
        const doc = win.document;

        const thPost1h = doc.querySelector('thead th.col-chk-post1h');
        assert.ok(thPost1h, 'Header for post-1h column should have .col-chk-post1h class');
        assert.ok(thPost1h.innerHTML.includes('หลังให้ยา 1 ชม.'), 'Header must contain Thai line "หลังให้ยา 1 ชม."');
        assert.ok(thPost1h.innerHTML.includes('(Post 1h)'), 'Header must contain English line "(Post 1h)"');

        const thPost24h = doc.querySelector('thead th.col-chk-post24h');
        assert.ok(thPost24h, 'Header for post-24h column should have .col-chk-post24h class');
        assert.ok(thPost24h.innerHTML.includes('24 ชั่วโมง'), 'Header must contain Thai line "24 ชั่วโมง"');
        assert.ok(thPost24h.innerHTML.includes('(Post 24h)'), 'Header must contain English line "(Post 24h)"');
    });
});

describe('rt-PA & Tenecteplase Stroke Worksheet (orders/rtpa-v2.html) DOM Execution', () => {
    test('Default selection is Alteplase 0.9 mg/kg and updates live HUD accordingly', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        const standardRadio = doc.querySelector('input[name="dose-radio"][value="0.9"]');
        assert.ok(standardRadio && standardRadio.checked, 'Alteplase 0.9 mg/kg must be checked by default');

        // Enter weight = 60 kg
        doc.getElementById('weight').value = '60';
        doc.getElementById('weight').dispatchEvent(new win.Event('input', { bubbles: true }));

        // 60 kg * 0.9 = 54 mg total, 5.4 mg push (10%), 48.6 mg drip (90%)
        assert.equal(doc.getElementById('hud-total-dose').textContent, '54.00');
        assert.equal(doc.getElementById('hud-total-unit').textContent, 'mg');
        assert.equal(doc.getElementById('hud-push-dose').textContent, '5.4');
        assert.equal(doc.getElementById('hud-push-unit').textContent, 'mg');
        assert.equal(doc.getElementById('hud-drip-dose').textContent, '48.60');
        assert.equal(doc.getElementById('hud-drip-unit').textContent, 'mg');
        assert.equal(doc.getElementById('hud-regimen-badge').textContent, '0.9 mg/kg');
        assert.equal(doc.getElementById('hud-push-title').textContent, 'Push (10%)');
        assert.equal(doc.getElementById('hud-drip-title').textContent, 'Drip (90%)');
        assert.equal(doc.getElementById('hud-metric-drip').classList.contains('disabled'), false);
    });

    test('Selecting Tenecteplase (TNK 0.25 mg/kg) updates live HUD with single bolus push', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        doc.getElementById('weight').value = '60';
        const tnkRadio = doc.querySelector('input[name="dose-radio"][value="tnk"]');
        assert.ok(tnkRadio, 'TNK radio option must exist');
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change', { bubbles: true }));

        // 60 to <70 kg band = 17.5 mg (3.5 mL of 5 mg/mL)
        assert.equal(doc.getElementById('hud-total-dose').textContent, '17.5');
        assert.equal(doc.getElementById('hud-total-unit').textContent, 'mg (3.5 mL)');
        assert.equal(doc.getElementById('hud-push-dose').textContent, '17.5');
        assert.equal(doc.getElementById('hud-push-unit').textContent, 'mg (3.5 mL)');
        assert.equal(doc.getElementById('hud-drip-dose').textContent, '—');
        assert.equal(doc.getElementById('hud-regimen-badge').textContent, 'TNK 0.25 mg/kg');
        assert.equal(doc.getElementById('hud-push-title').textContent, 'Push (Single Bolus)');
        assert.equal(doc.getElementById('hud-drip-title').textContent, 'Drip');
        assert.equal(doc.getElementById('hud-metric-drip').classList.contains('disabled'), true);
        assert.equal(doc.getElementById('hud-metric-drip').getAttribute('aria-disabled'), 'true');
    });

    test('Form submission with Tenecteplase generates correct print order structure', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        doc.getElementById('hn').value = '123456';
        doc.getElementById('weight').value = '70';
        const tnkRadio = doc.querySelector('input[name="dose-radio"][value="tnk"]');
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change', { bubbles: true }));

        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));

        // Check print results container is visible
        assert.equal(doc.getElementById('results-container').classList.contains('hidden'), false);
        assert.equal(doc.getElementById('result-hn').textContent, '123456');
        assert.equal(doc.getElementById('result-weight').textContent, '70.00');

        const printHeader = doc.getElementById('print-drug-header');
        assert.ok(printHeader.textContent.includes('Tenecteplase'), 'Print order header must specify Tenecteplase');

        const printDetails = doc.getElementById('print-drug-details');
        assert.ok(printDetails.textContent.includes('20.0'), 'Print details must include the 70 to <80 kg band dose 20.0 mg');
        assert.ok(printDetails.textContent.includes('4.0'), 'Print details must include 4.0 mL volume');
        assert.ok(printDetails.innerHTML.includes('<li>ฉีดทาง IV push'), 'Must not have leading dash in IV push bullet');
        assert.ok(printDetails.innerHTML.includes('<li><u>ไม่ต้องต่อ IV drip</u></li>'), 'Must not have leading dash in no drip bullet');
    });

    test('Demographics row places HN, weight, and current time checkbox in the same patient-fields-grid container', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        const grid = doc.querySelector('.patient-section .patient-fields-grid');
        assert.ok(grid, 'patient-fields-grid must exist inside patient-section');

        const hnInput = grid.querySelector('#hn');
        const weightInput = grid.querySelector('#weight');
        const timeCheckbox = grid.querySelector('#use-current-time');

        assert.ok(hnInput, 'HN input must be inside patient-fields-grid');
        assert.ok(weightInput, 'Weight input must be inside patient-fields-grid');
        assert.ok(timeCheckbox, 'use-current-time checkbox must be inside patient-fields-grid');
        assert.ok(timeCheckbox.checked, 'use-current-time must be checked by default');

        const hnGroup = hnInput.closest('.inline-input-group');
        const weightGroup = weightInput.closest('.inline-input-group');
        assert.ok(hnGroup, 'HN input must be in .inline-input-group for single-line inline layout');
        assert.ok(weightGroup, 'Weight input must be in .inline-input-group for single-line inline layout');
        assert.equal(grid.querySelector('label[for="hn"]').textContent, 'HN:');
        assert.equal(grid.querySelector('label[for="weight"]').textContent, 'Weight (kg):');
    });

    test('Consecutive form submissions with updated weight do not throw TypeError and update print area cleanly', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        // Submit 1 (Alteplase 0.9, 60 kg -> 54 mg total)
        doc.getElementById('hn').value = '111222';
        doc.getElementById('weight').value = '60';
        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));

        assert.equal(doc.getElementById('result-weight').textContent, '60.00');
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('54.00'));

        // Submit 2 (Alteplase 0.9, updated weight 65 kg -> 58.50 mg total)
        doc.getElementById('weight').value = '65';
        assert.doesNotThrow(() => {
            doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        }, 'Second submit must not throw TypeError');

        assert.equal(doc.getElementById('result-weight').textContent, '65.00');
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('58.50'));
    });

    test('Switching regimens back and forth between Tenecteplase and Alteplase generates correct DOM structure', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        doc.getElementById('hn').value = '333444';
        doc.getElementById('weight').value = '60';

        // 1. Submit TNK
        const tnkRadio = doc.querySelector('input[name="dose-radio"][value="tnk"]');
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
        assert.equal(doc.getElementById('hud-push-title').textContent, 'Push (Single Bolus)');
        assert.equal(doc.getElementById('hud-drip-title').textContent, 'Drip');
        assert.equal(doc.getElementById('hud-metric-drip').classList.contains('disabled'), true);
        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));

        assert.ok(doc.getElementById('print-drug-header').textContent.includes('Tenecteplase'));
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('17.5'));

        // 2. Switch to Alteplase 0.9 and submit
        const stdRadio = doc.querySelector('input[name="dose-radio"][value="0.9"]');
        stdRadio.checked = true;
        stdRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
        assert.equal(doc.getElementById('hud-push-title').textContent, 'Push (10%)');
        assert.equal(doc.getElementById('hud-drip-title').textContent, 'Drip (90%)');
        assert.equal(doc.getElementById('hud-metric-drip').classList.contains('disabled'), false);
        assert.doesNotThrow(() => {
            doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        }, 'Submitting Alteplase 0.9 after TNK must not throw');

        assert.ok(doc.getElementById('print-drug-header').textContent.includes('Alteplase'));
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('54.00'));

        // 3. Switch to Alteplase 0.6 and submit
        const lowRadio = doc.querySelector('input[name="dose-radio"][value="0.6"]');
        lowRadio.checked = true;
        lowRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
        assert.equal(doc.getElementById('hud-push-title').textContent, 'Push (15%)');
        assert.equal(doc.getElementById('hud-drip-title').textContent, 'Drip (85%)');
        assert.equal(doc.getElementById('hud-metric-drip').classList.contains('disabled'), false);
        assert.doesNotThrow(() => {
            doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        }, 'Submitting Alteplase 0.6 must not throw');

        assert.ok(doc.getElementById('print-drug-header').textContent.includes('0.6'));
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('36.00'));

        // 4. Switch back to TNK and submit
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
        assert.equal(doc.getElementById('hud-push-title').textContent, 'Push (Single Bolus)');
        assert.equal(doc.getElementById('hud-drip-title').textContent, 'Drip');
        assert.equal(doc.getElementById('hud-metric-drip').classList.contains('disabled'), true);
        assert.doesNotThrow(() => {
            doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
        }, 'Submitting TNK again must not throw');

        assert.ok(doc.getElementById('print-drug-header').textContent.includes('Tenecteplase'));
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('17.5'));
    });

    test('Blank Order print after calculation contains zero residual numeric doses (ADR-10 clean purge)', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        win.print = () => {};

        // 1. Calculate Alteplase 0.9 for 60 kg (54.00 mg)
        doc.getElementById('hn').value = '555666';
        doc.getElementById('weight').value = '60';
        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));

        assert.ok(doc.getElementById('print-drug-details').textContent.includes('54.00'));

        // Click print blank order
        doc.getElementById('print-blank-btn').click();

        // Print details must NOT contain previously calculated 54.00, 5.4, or 48.60 mg
        let detailsText = doc.getElementById('print-drug-details').textContent;
        assert.ok(!detailsText.includes('54.00'), 'Blank order must not contain 54.00 mg');
        assert.ok(!detailsText.includes('48.60'), 'Blank order must not contain 48.60 mg');
        assert.ok(detailsText.includes('.....'), 'Blank order must contain underline / placeholder slots');

        // 2. Calculate Tenecteplase for 60 kg (17.5 mg, 3.5 mL)
        const tnkRadio = doc.querySelector('input[name="dose-radio"][value="tnk"]');
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change', { bubbles: true }));
        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));

        assert.ok(doc.getElementById('print-drug-header').textContent.includes('Tenecteplase'));
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('17.5'));
        assert.ok(doc.getElementById('print-drug-details').textContent.includes('3.5'));

        // Click print blank order
        doc.getElementById('print-blank-btn').click();

        // Print details must keep TNK header & placeholders, but NOT contain 17.5 mg, 3.5 mL or the band
        assert.ok(doc.getElementById('print-drug-header').textContent.includes('Tenecteplase'));
        detailsText = doc.getElementById('print-drug-details').textContent;
        assert.ok(!detailsText.includes('17.5'), 'Blank TNK order must not contain 17.5 mg');
        assert.ok(!detailsText.includes('3.5'), 'Blank TNK order must not contain calculated 3.5 mL volume');
        assert.ok(detailsText.includes('.....'), 'Blank TNK order must contain underline / placeholder slots');
    });
});




describe('Antivenom V2 Worksheet (orders/antivenom-v2.html) allergy detail', () => {
    test('Horse serum allergy free-text detail reaches the print order', () => {
        const win = loadHtmlDom('orders/antivenom-v2.html');
        const doc = win.document;
        doc.querySelector('input[name="horse-allergy"][value="yes"]').checked = true;
        doc.getElementById('horse-allergy-detail').value = 'urticaria, wheezing';
        doc.getElementById('horse-allergy-detail').dispatchEvent(new win.Event('input', { bubbles: true }));
        assert.match(doc.getElementById('p-horse-allergy').textContent, /YES \(Allergy\) — urticaria, wheezing/);
    });

    test('Allergy detail is rendered as text, not HTML', () => {
        const win = loadHtmlDom('orders/antivenom-v2.html');
        const doc = win.document;
        doc.querySelector('input[name="horse-allergy"][value="yes"]').checked = true;
        doc.getElementById('horse-allergy-detail').value = '<img src=x onerror=alert(1)>';
        doc.getElementById('horse-allergy-detail').dispatchEvent(new win.Event('input', { bubbles: true }));
        assert.equal(doc.getElementById('p-horse-allergy').querySelector('img'), null);
    });

    test('No allergy prints "No" even if stale detail text remains', () => {
        const win = loadHtmlDom('orders/antivenom-v2.html');
        const doc = win.document;
        doc.getElementById('horse-allergy-detail').value = 'stale';
        doc.getElementById('horse-allergy-detail').dispatchEvent(new win.Event('input', { bubbles: true }));
        assert.equal(doc.getElementById('p-horse-allergy').textContent, 'No');
    });
});

describe('Printed order wording', () => {
    const fire = (win, id, value) => {
        const el = win.document.getElementById(id);
        el.value = value;
        el.dispatchEvent(new win.Event('input', { bubbles: true }));
        el.dispatchEvent(new win.Event('change', { bubbles: true }));
    };
    const pick = (win, name, value) => win.document.querySelector(`input[name="${name}"][value="${value}"]`).click();

    test('Blank NSTEMI V2 leaves Killip unfilled', () => {
        const win = loadHtmlDom('orders/nstemi-v2.html');
        win.print = () => {};
        win.document.getElementById('print-blank-btn').click();
        assert.equal(win.document.getElementById('p-killip').parentElement.textContent, 'Killip: Class ......');
    });

    test('NSTEMI V1 and V2 tick only what the physician chose, and tick the same items', () => {
        const DEFAULTS = ['p-regular-diet', 'p-record-vs', 'p-omeprazole', 'p-atorva', 'p-senokot', 'p-ativan', 'p-isdn-cont'];
        const ticks = (page, { blank = false, dapt = false } = {}) => {
            const win = loadHtmlDom(page);
            const doc = win.document;
            win.print = () => {};
            win.alert = () => {};
            const marks = () => Object.fromEntries([...doc.querySelectorAll('#print-area [id]')]
                .filter((el) => /^\s*[☑☐]/.test(el.textContent)).map((el) => [el.id, el.textContent.trim()[0]]));
            const fill = () => {
                for (const [id, v] of Object.entries({ hn: 'TEST', weight: '60', age: '65', creatinine: '1.2', 'troponin-h0': '100', hr: '90', sbp: '120' })) fire(win, id, v);
                pick(win, 'sex', 'male'); pick(win, 'asa-allergy', 'no'); pick(win, 'killip', '1');
                if (dapt) {
                    const asa = doc.getElementById('dapt-asa');
                    if (!asa.checked) asa.click();
                    pick(win, 'dapt-p2y12', 'clopi300');
                }
                doc.getElementById('create-order-btn').click();
                return marks();
            };
            if (blank) { doc.getElementById('print-blank-btn').click(); return marks(); }
            const first = fill();
            doc.getElementById('clear-btn').click();
            assert.deepEqual(fill(), first, `${page}: same marks for the next patient after Clear`);
            return first;
        };
        for (const opts of [{}, { dapt: true }, { blank: true }]) {
            const v1 = ticks('orders/nstemi.html', opts);
            const v2 = ticks('orders/nstemi-v2.html', opts);
            DEFAULTS.forEach((id) => {
                assert.equal(v1[id], '☐', `V1 ${id}`);
                assert.equal(v2[id], '☐', `V2 ${id}`);
            });
            assert.deepEqual(v2, v1, JSON.stringify(opts));
            if (opts.dapt) assert.equal(v1['p-clopi300-stat'], '☑');
        }
    });

    test('Heparin names the ceiling only when it applies', () => {
        const order = (indication, weight) => {
            const win = loadHtmlDom('orders/heparin.html');
            fire(win, 'hn', 'TEST');
            fire(win, 'weight', String(weight));
            fire(win, 'indication-select', indication);
            win.document.querySelector('button[type="submit"]').click();
            return win.document.getElementById('p-hep-calculation-box').textContent.replace(/\s+/g, ' ');
        };
        assert.match(order('dvt_arterial', 60), /4800 units \(80 units\/kg\) - IV drip 1000 units\/hr = 10 mL\/hr \(18 units\/kg\/hr, max 1000 units\/hr\)/);
        assert.match(order('pe_thrombus', 60), /4800 units \(80 units\/kg\) - IV drip 1080 units\/hr = 10\.8 mL\/hr \(18 units\/kg\/hr\)/);
        assert.match(order('ami_fibrinolytic', 90), /4000 units \(60 units\/kg, max 4000 units\) - IV drip 1000 units\/hr = 10 mL\/hr \(12 units\/kg\/hr, max 1000 units\/hr\)/);
    });

    test('Heparin bag, concentration and mL/hr agree for every concentration and indication', () => {
        const concentrations = [...loadHtmlDom('orders/heparin.html').document.getElementById('concentration-select').options].map((o) => o.value);
        assert.deepEqual(concentrations, ['100', '50']);
        for (const conc of concentrations) {
            for (const indication of ['acs_valve', 'ami_fibrinolytic', 'pe_thrombus', 'dvt_arterial']) {
                const win = loadHtmlDom('orders/heparin.html');
                fire(win, 'hn', 'TEST');
                fire(win, 'weight', '60');
                fire(win, 'indication-select', indication);
                fire(win, 'concentration-select', conc);
                win.document.querySelector('button[type="submit"]').click();
                const text = win.document.getElementById('p-hep-calculation-box').textContent.replace(/\s+/g, ' ');
                const m = text.match(/Heparin ([\d,]+) units \+ NSS 100 mL \((\d+) units\/mL\).*IV drip (\d+) units\/hr = ([\d.]+) mL\/hr/);
                assert.ok(m, text);
                const bag = Number(m[1].replace(/,/g, ''));
                assert.equal(m[2], conc);
                assert.equal(bag / 100, Number(conc), `${indication}: bag holds ${conc} units/mL`);
                assert.ok(Math.abs(Number(m[4]) * bag / 100 - Number(m[3])) <= 0.05 * Number(conc) + 1e-9, `${indication} ${conc}: rate delivers the ordered units/hr`);
            }
        }
    });

    test('Antivenom V2 prints each antivenom once and ticks the right one for every snake', () => {
        const cases = {
            hematotoxin: { green_pit_viper: 'Green pit viper', malayan_pit_viper: 'Malayan pit viper', russell_viper: "Russell's viper", unknown_hemato: 'Hematotoxin' },
            neurotoxin: { cobra: 'Cobra', king_cobra: 'King cobra', malayan_krait: 'Malayan krait', banded_krait: 'Neurotoxin', unknown_neuro: 'Neurotoxin' }
        };
        for (const [venom, snakes] of Object.entries(cases)) {
            for (const [key, name] of Object.entries(snakes)) {
                const win = loadHtmlDom('orders/antivenom-v2.html');
                const doc = win.document;
                win.print = () => {};
                win.alert = () => {};
                fire(win, 'hn', 'TEST'); fire(win, 'weight', '60'); fire(win, 'age', '40');
                pick(win, 'sex', 'male'); pick(win, 'horse-allergy', 'no'); pick(win, 'penicillin-allergy', 'no');
                pick(win, 'snake-type', venom);
                const short = venom === 'hematotoxin' ? 'hemato' : 'neuro';
                fire(win, `${short}-snake-select`, key);
                doc.querySelector(`#ind-${short}-block input[type="checkbox"]`).click();
                doc.getElementById('create-order-btn').click();
                const lines = [...doc.querySelectorAll('#p-antivenom-options .antivenom-opt')].map((el) => el.textContent);
                assert.equal(lines.length, 8, `${key}: eight antivenoms`);
                assert.equal(new Set(lines.map((l) => l.slice(2))).size, 8, `${key}: no repeated line`);
                const ticked = lines.filter((l) => l.startsWith('☑'));
                assert.equal(ticked.length, 1, `${key}: one ticked`);
                assert.ok(ticked[0].startsWith(`☑ ${name} antivenom`), `${key}: ${ticked[0]}`);
            }
        }
    });
});
