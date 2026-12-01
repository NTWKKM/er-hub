const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { ED_PRINT_BOOTSTRAP } = require('../shared/print-bootstrap.js');

const RTPA_V1_PATH = path.join(__dirname, '..', 'orders', 'rtpa.html');
const RTPA_V2_PATH = path.join(__dirname, '..', 'orders', 'rtpa-v2.html');
const PRINT_CSS_PATH = path.join(__dirname, '..', 'shared', 'print.css');

const rtpaV1Html = fs.readFileSync(RTPA_V1_PATH, 'utf8');
const rtpaV2Html = fs.readFileSync(RTPA_V2_PATH, 'utf8');
const printCss = fs.readFileSync(PRINT_CSS_PATH, 'utf8');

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

    dom.window.scrollTo = () => {};
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    return dom.window;
}

describe('rt-PA v1 & v2 Remediation Verification', () => {
    test('Print Privacy: print.css must not force display: block on hidden results-container', () => {
        assert.ok(!printCss.includes('.results-container.hidden'), 'Must not contain .results-container.hidden in print.css');
    });

    test('Print Bootstrap: manual pen entry fallback provides clean underline slots', () => {
        const manualDt = ED_PRINT_BOOTSTRAP.getDateTimeHTML(false);
        assert.ok(manualDt.includes('_____/_____/_________'), 'Date slot must be underscores');
        assert.ok(manualDt.includes('____:____ น.'), 'Time slot must be underscore clock format');
        assert.ok(!manualDt.includes('....................'), 'Must not use dotted line placeholder');
    });

    test('Clinical Typos: rtpa.html (v1) and rtpa-v2.html must have 0 medical typos', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(!content.includes('110mmg'), `${name} must not contain 110mmg`);
            assert.ok(!content.includes('bacteria endocarditis'), `${name} must not contain bacteria endocarditis`);
            assert.ok(!content.includes('intracranial of intraspinal surgery'), `${name} must not contain intracranial of intraspinal`);
            assert.ok(!content.includes('direct factor a inhibitor'), `${name} must not contain direct factor a inhibitor`);
            assert.ok(!content.includes('Lumber puncture'), `${name} must not contain Lumber puncture`);
            assert.ok(!content.includes('Maharat NakhonRatchasima Hospital'), `${name} must not have unspaced NakhonRatchasima`);
            assert.ok(!content.includes('Maharat Nakhonratchasima Hospital'), `${name} must not have lowercase Nakhonratchasima`);

            // Check correct replacements
            assert.ok(content.includes('110 mmHg'), `${name} must contain 110 mmHg`);
            assert.ok(content.includes('infective (bacterial) endocarditis'), `${name} must contain infective (bacterial) endocarditis`);
            assert.ok(content.includes('Intracranial or intraspinal surgery'), `${name} must contain Intracranial or intraspinal surgery`);
            assert.ok(content.includes('direct factor Xa inhibitor'), `${name} must contain direct factor Xa inhibitor`);
            assert.ok(content.includes('Arterial puncture at a non-compressible site'), `${name} must contain Arterial puncture at a non-compressible site`);
            assert.ok(content.includes('Maharat Nakhon Ratchasima Hospital'), `${name} must have standardized hospital name`);
        }
    });

    test('Offline-First Logo Resilience: rtpa.html (v1) and rtpa-v2.html show the embedded Base64 logo', () => {
        const { ED_COMPONENTS } = require('../shared/components.js');
        const fallbackPath = '../docs/Logo_of_Maharat_Nakhon_Ratchasima-removebg-preview.png';

        // One copy of the logo lives in components.js; both pages put it on Page 1 as they load
        for (const [name, page] of [['v1', 'orders/rtpa.html'], ['v2', 'orders/rtpa-v2.html']]) {
            const img = loadHtmlDom(page).document.querySelector('#print-header-container img.stroke-print-logo');
            assert.ok(img, `${name} must contain img.stroke-print-logo element`);
            assert.equal(img.getAttribute('src'), ED_COMPONENTS.MNRH_LOGO_BASE64, `${name} logo src must match ED_COMPONENTS.MNRH_LOGO_BASE64`);
            assert.equal(img.getAttribute('decoding'), 'sync', `${name} logo must specify decoding="sync"`);
            assert.equal(img.getAttribute('loading'), 'eager', `${name} logo must specify loading="eager"`);
            assert.ok(img.getAttribute('onerror')?.includes(fallbackPath), `${name} logo must specify fallback onerror`);
            assert.equal(img.getAttribute('data-fallback'), fallbackPath, `${name} logo must specify data-fallback`);
        }
    });

    test('Offline-First Logo Resilience: ED_COMPONENTS.injectStrokeHeader injects Base64 logo with sync decoding', () => {
        const { JSDOM } = require('jsdom');
        const dom = new JSDOM('<!DOCTYPE html><html><body><div id="test-header"></div></body></html>');
        global.document = dom.window.document;
        global.window = dom.window;
        const { ED_COMPONENTS } = require('../shared/components.js');

        ED_COMPONENTS.injectStrokeHeader('test-header', 'Alteplase');
        const headerEl = dom.window.document.getElementById('test-header');
        assert.ok(headerEl.innerHTML.includes('data:image/png;base64,'), 'injectStrokeHeader must use Base64 data URI by default');
        assert.ok(headerEl.innerHTML.includes('decoding="sync"'), 'injectStrokeHeader must specify decoding="sync"');
        assert.ok(headerEl.innerHTML.includes('loading="eager"'), 'injectStrokeHeader must specify loading="eager"');
        assert.ok(headerEl.innerHTML.includes('Standing order for Alteplase Stroke fast track'), 'injectStrokeHeader must render correct title');

        ED_COMPONENTS.injectStrokeHeader('test-header', 'Tenecteplase');
        assert.ok(headerEl.innerHTML.includes('data:image/png;base64,'), 'Tenecteplase header must also contain Base64 logo');
        assert.ok(headerEl.innerHTML.includes('Standing order for Tenecteplase Stroke fast track'), 'Tenecteplase title must be rendered');
    });

    test('Accessibility: rtpa.html (v1) must have role="radiogroup" and role="radio" with aria-checked', () => {
        assert.ok(rtpaV1Html.includes('role="radiogroup"'), 'Must have role=radiogroup on button-dose-group');
        assert.ok(rtpaV1Html.includes('role="radio"'), 'Must have role=radio on dose-button');
        assert.ok(rtpaV1Html.includes('aria-checked="true"'), 'Must have default aria-checked=true');
        assert.ok(rtpaV1Html.includes('aria-checked="false"'), 'Must have default aria-checked=false');
    });

    test('Stale PHI Reset: DOM purge on clear-btn in rtpa.html (v1)', () => {
        const win = loadHtmlDom('orders/rtpa.html');
        const doc = win.document;

        // Simulate order calculation
        doc.getElementById('hn').value = '1234567';
        doc.getElementById('weight').value = '55';
        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { cancelable: true }));

        // Check values set
        assert.equal(doc.getElementById('result-hn').textContent, '1234567');
        assert.equal(doc.getElementById('result-weight').textContent, '55.00');
        assert.equal(doc.getElementById('total-dose').textContent, '49.50');

        // Click Clear button
        doc.getElementById('clear-btn').click();

        // Check PHI is purged from print-area DOM
        assert.equal(doc.getElementById('result-hn').textContent, '...');
        assert.equal(doc.getElementById('result-weight').textContent, '...');
        assert.equal(doc.getElementById('total-dose').textContent, '...');
        assert.equal(doc.getElementById('push-dose').textContent, '...');
        assert.equal(doc.getElementById('drip-dose').textContent, '...');
        assert.ok(doc.getElementById('results-container').classList.contains('is-order-incomplete'),
            'cleared order must lock printing via is-order-incomplete');
    });

    test('Stale PHI Reset: DOM purge on clear-btn in rtpa-v2.html (v2)', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;

        // Simulate order calculation
        doc.getElementById('hn').value = '9876543';
        doc.getElementById('weight').value = '60';
        doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { cancelable: true }));

        assert.equal(doc.getElementById('result-hn').textContent, '9876543');
        assert.equal(doc.getElementById('result-weight').textContent, '60.00');

        // Click Clear button
        doc.getElementById('clear-btn').click();

        assert.equal(doc.getElementById('result-hn').textContent, '...');
        assert.equal(doc.getElementById('result-weight').textContent, '...');
        assert.ok(doc.getElementById('results-container').classList.contains('is-order-incomplete'),
            'cleared order must lock printing via is-order-incomplete');
    });

    test('Clinical Guidelines: Nicardipine continuation order specifies max 75 ml/hr (15 mg/hr)', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(content.includes('Nicardipine 20 mg + 5DW'), `${name} must contain Nicardipine order`);
            assert.ok(content.includes('titrate ทีละ 10 ml/hr ทุก 5-15 min (max 75 ml/hr หรือ 15 mg/hr)'),
                `${name} must specify titration rate and max 75 ml/hr (15 mg/hr)`);
        }
    });

    test('Clinical Guidelines: DTX target specifies 140–180 mg/dL and treats hypoglycemia < 60 mg/dL', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(!content.includes('keep 80 – 180 mg%'), `${name} must not contain forbidden intensive target 80-180 mg%`);
            assert.ok(content.includes('Serial DTX q 6 hr keep 140 – 180 mg/dL (treat hypoglycemia &lt; 60 mg/dL promptly)'),
                `${name} must specify recommended 140-180 mg/dL target with &lt; encoded`);
        }
    });

    test('Document Structure: Page 3 header specifies Timeline and Pre-evaluation Protocol', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(content.includes('Timeline and Pre-evaluation Protocol for IV rt-PA'),
                `${name} page 3 must have correct timeline title`);
            assert.ok(!content.includes('<div class="stroke-page" id="stroke-page-3">\n            <div class="stroke-page-header">\n                <h4>Maharat Nakhon Ratchasima Hospital</h4>\n                <p><strong>Inclusion and Exclusion Criteria for IV rt-PA</strong></p>'),
                `${name} page 3 header must not duplicate Inclusion and Exclusion Criteria`);
        }
    });

    test('HTML Spec: Record BP list must have valid <ul> nesting inside <li>', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const doc = loadHtmlDom(pagePath).document;
            const items = [...doc.querySelectorAll('#print-area .order-list > li')].filter((el) => el.textContent.startsWith('Record BP ระหว่างให้ rt-PA'));
            assert.equal(items.length, 1, `${pagePath} must have one Record BP item`);
            assert.ok(items[0].querySelector(':scope > ul'), `${pagePath} must wrap the child ul inside li`);
            assert.equal(doc.querySelectorAll('#print-area ul > ul').length, 0, `${pagePath} must not have ul directly following closed li`);
        }
    });

    test('Print Layout: Doctor order cells use order-cell-flex and calibrated .order-row-spacer', () => {
        assert.ok(printCss.includes('.order-cell-flex'), 'print.css must define .order-cell-flex');
        assert.ok(printCss.includes('.order-row-spacer'), 'print.css must define .order-row-spacer');
        const printStart = printCss.indexOf('@media print');
        assert.ok(printStart > 0, 'print.css must define @media print');
        assert.match(printCss.slice(0, printStart),
            /\.order-row-spacer\s*\{\s*height:\s*16\.5em;?\s*\}/,
            'print.css must retain 16.5em for on-screen preview');
        assert.match(printCss.slice(printStart),
            /\.order-row-spacer\s*\{\s*height:\s*11\.5em\s*!important;?\s*\}/,
            'print.css must enforce 11.5em in @media print');
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const win = loadHtmlDom(pagePath);
            const doc = win.document;

            // Structurally inspect doctor order cells containing doctor signature lines
            const allCells = Array.from(doc.querySelectorAll('.grid-cell'));
            const doctorOrderCells = allCells.filter(cell => cell.textContent.includes('ลงชื่อแพทย์'));
            assert.ok(doctorOrderCells.length >= 2, `${pagePath} must have at least 2 doctor order cells`);
            for (const cell of doctorOrderCells) {
                assert.ok(cell.classList.contains('order-cell-flex'),
                    `${pagePath}: doctor order cell must have order-cell-flex class`);
                assert.ok(cell.querySelector('.order-row-spacer'),
                    `${pagePath}: doctor order cell must contain .order-row-spacer for handwritten order area`);
            }

            // Assert that no brittle inline style="height:11.5em" spacer div nodes remain in the DOM
            const inlineSpacers = doc.querySelectorAll('div[style*="11.5em"]');
            assert.equal(inlineSpacers.length, 0,
                `${pagePath} must use clean .order-row-spacer class instead of brittle inline style="height:11.5em"`);

            const htmlContent = fs.readFileSync(path.resolve(__dirname, '..', pagePath), 'utf-8');
            assert.match(htmlContent, /\.order-row-spacer\s*\{\s*height:\s*11\.5em\s*!important;?\s*\}/,
                `${pagePath} must enforce 11.5em in its @media print stylesheet`);
        }
    });

    test('Safety: Page 1 re-syncs on every input change and locks printing while incomplete (ADR-41)', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const win = loadHtmlDom(pagePath);
            const doc = win.document;
            const rc = doc.getElementById('results-container');
            const fire = (id, type = 'input') => doc.getElementById(id).dispatchEvent(new win.Event(type));

            assert.ok(rc.classList.contains('is-order-incomplete'), `${pagePath}: empty form must start incomplete`);
            assert.ok(doc.getElementById('form-print-btn').disabled, `${pagePath}: Print Order disabled while incomplete`);
            assert.ok(doc.getElementById('print-btn').disabled, `${pagePath}: sticky Print Order disabled while incomplete`);

            doc.getElementById('hn').value = '1122334';
            fire('hn');
            doc.getElementById('weight').value = '65';
            fire('weight');
            assert.ok(!rc.classList.contains('is-order-incomplete'), `${pagePath}: HN + valid weight completes the order`);
            assert.ok(!doc.getElementById('form-print-btn').disabled, `${pagePath}: Print Order enabled once complete`);
            assert.equal(doc.getElementById('result-weight').textContent, '65.00');
            assert.equal(doc.getElementById('total-dose').textContent, '58.50');

            // Weight change re-renders Page 1 immediately (no stale dose)
            doc.getElementById('weight').value = '70';
            fire('weight');
            assert.equal(doc.getElementById('total-dose').textContent, '63.00', `${pagePath}: weight change must re-sync total dose`);

            // HN change re-renders Page 1 and Pages 2–4 stickers
            doc.getElementById('hn').value = '9999999';
            fire('hn');
            assert.equal(doc.getElementById('result-hn').textContent, '9999999');
            doc.querySelectorAll('.sync-patient-hn').forEach((node) => assert.equal(node.textContent, '9999999'));

            // Use-current-time toggle switches Page 1 date cells to handwriting placeholders
            const useTime = doc.getElementById('use-current-time');
            useTime.checked = false;
            useTime.dispatchEvent(new win.Event('change'));
            assert.ok(doc.getElementById('order-date').textContent.includes('_____/_____/_________'), `${pagePath}: unchecked time must blank date`);

            // Regimen switch re-renders the dose
            const doseBtn06 = doc.querySelector('.dose-button[data-dose="0.6"]');
            const doseRadio06 = doc.querySelector('input[name="dose-radio"][value="0.6"]');
            if (doseBtn06) {
                doseBtn06.dispatchEvent(new win.Event('click'));
            } else {
                doseRadio06.checked = true;
                doseRadio06.dispatchEvent(new win.Event('change'));
            }
            assert.equal(doc.getElementById('total-dose').textContent, '42.00', `${pagePath}: regimen switch must re-sync total dose`);

            // Invalid weight locks the order again and purges dose values
            doc.getElementById('weight').value = '300';
            fire('weight');
            assert.ok(rc.classList.contains('is-order-incomplete'), `${pagePath}: out-of-range weight must lock printing`);
            assert.equal(doc.getElementById('total-dose').textContent, '...');
        }
    });

    test('Safety: unusual weight (< 35 kg / > 150 kg) needs confirmation; raw Ctrl+P stays blocked until confirmed (ADR-41)', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const win = loadHtmlDom(pagePath);
            const doc = win.document;
            const rc = doc.getElementById('results-container');
            let printed = 0;
            let confirmAnswer = false;
            const prompts = [];
            win.print = () => { printed += 1; };
            win.confirm = (msg) => { prompts.push(msg); return confirmAnswer; };

            doc.getElementById('hn').value = '5550001';
            doc.getElementById('hn').dispatchEvent(new win.Event('input'));
            doc.getElementById('weight').value = '160';
            doc.getElementById('weight').dispatchEvent(new win.Event('input'));
            assert.ok(rc.classList.contains('is-print-unauthorized'), `${pagePath}: > 150 kg must start unauthorized`);

            doc.getElementById('form-print-btn').click();
            assert.equal(printed, 0, `${pagePath}: declined confirmation must not print`);
            assert.match(prompts[0], /lbs/, `${pagePath}: > 150 kg prompt must mention lbs-vs-kg`);
            assert.ok(rc.classList.contains('is-print-unauthorized'));

            confirmAnswer = true;
            doc.getElementById('print-btn').click();
            assert.equal(printed, 1, `${pagePath}: confirmed unusual weight prints`);
            assert.ok(!rc.classList.contains('is-print-unauthorized'), `${pagePath}: confirmation authorizes this HN + weight + regimen`);

            // Any edit revokes the authorization
            doc.getElementById('weight').value = '30';
            doc.getElementById('weight').dispatchEvent(new win.Event('input'));
            assert.ok(rc.classList.contains('is-print-unauthorized'), `${pagePath}: < 35 kg must need fresh confirmation`);
            doc.getElementById('form-print-btn').click();
            assert.match(prompts[2], /< 35 kg/, `${pagePath}: < 35 kg prompt shown`);
            assert.equal(printed, 2);
        }
    });

    test('Safety: a confirmed unusual weight reprints without a second prompt until HN, weight or regimen changes', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const win = loadHtmlDom(pagePath);
            const doc = win.document;
            let printed = 0;
            const prompts = [];
            win.print = () => { printed += 1; };
            win.confirm = (msg) => { prompts.push(msg); return true; };

            doc.getElementById('hn').value = '5550002';
            doc.getElementById('hn').dispatchEvent(new win.Event('input'));
            doc.getElementById('weight').value = '15';
            doc.getElementById('weight').dispatchEvent(new win.Event('input'));

            doc.getElementById('form-print-btn').click();
            assert.equal(prompts.length, 1, `${pagePath}: 15 kg asks once`);
            assert.equal(printed, 1, `${pagePath}: confirmed 15 kg prints`);
            doc.getElementById('form-print-btn').click();
            assert.equal(prompts.length, 1, `${pagePath}: same HN + weight + regimen reprints without asking again`);
            assert.equal(printed, 2);

            doc.getElementById('hn').value = '5550003';
            doc.getElementById('hn').dispatchEvent(new win.Event('input'));
            doc.getElementById('form-print-btn').click();
            assert.equal(prompts.length, 2, `${pagePath}: a new HN needs fresh confirmation`);
            assert.equal(printed, 3, `${pagePath}: confirmed new HN prints`);

            doc.getElementById('weight').value = '9.99';
            doc.getElementById('weight').dispatchEvent(new win.Event('input'));
            doc.getElementById('form-print-btn').click();
            assert.equal(printed, 3, `${pagePath}: 9.99 kg never prints a patient order`);
        }
    });

    test('IME: a composing Enter keeps its default action and does not print', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const win = loadHtmlDom(pagePath);
            const doc = win.document;
            let printed = 0;
            win.print = () => { printed += 1; };
            const hn = doc.getElementById('hn');
            hn.value = '5550004';
            doc.getElementById('weight').value = '70';
            const composing = new win.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
            hn.dispatchEvent(composing);
            assert.equal(composing.defaultPrevented, false, `${pagePath}: composing Enter is not cancelled`);
            assert.equal(printed, 0, `${pagePath}: composing Enter does not print`);
            const plain = new win.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
            hn.dispatchEvent(plain);
            assert.equal(plain.defaultPrevented, true, `${pagePath}: plain Enter is handled`);
            assert.equal(printed, 1, `${pagePath}: plain Enter prints`);
        }
    });

    test('Print CSS: incomplete / unauthorized orders print only the guard warning, Pages 2–4 live inside results-container', () => {
        const css = fs.readFileSync(path.resolve(__dirname, '..', 'shared/rtpa-order.css'), 'utf8');
        assert.match(css, /\.results-container\.is-order-incomplete #print-area,\s*\.results-container\.is-order-incomplete \.stroke-page/);
        assert.match(css, /\.results-container\.is-print-unauthorized #print-area,\s*\.results-container\.is-print-unauthorized \.stroke-page\s*\{\s*display:\s*none !important/);
        assert.match(css, /\.results-container\.is-order-incomplete #print-incomplete-warning/);
        assert.match(css, /\.results-container\.is-print-unauthorized:not\(\.is-order-incomplete\) #print-unconfirmed-warning/);
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const doc = loadHtmlDom(pagePath).document;
            const rc = doc.getElementById('results-container');
            ['stroke-page-1', 'stroke-page-2', 'stroke-page-3', 'print-incomplete-warning', 'print-unconfirmed-warning'].forEach((id) => {
                assert.ok(rc.contains(doc.getElementById(id)), `${pagePath}: #${id} must sit inside #results-container`);
            });
            assert.equal(doc.querySelectorAll('.stroke-page-logo-slot img.stroke-print-logo').length, 3, `${pagePath}: logo cloned into Pages 2–4`);
            assert.equal(doc.getElementById('preview-toggle-btn').getAttribute('aria-expanded'), 'false', `${pagePath}: preview starts collapsed`);
            doc.getElementById('preview-toggle-btn').click();
            assert.ok(!rc.classList.contains('is-preview-collapsed'), `${pagePath}: toggle expands preview`);
        }
    });

    test('Clinical Precision: Weight pre-rounded to 2 decimal places in v1 and v2', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const win = loadHtmlDom(pagePath);
            const doc = win.document;

            doc.getElementById('hn').value = '1122334';
            doc.getElementById('weight').value = '55.548';
            doc.getElementById('rtpa-form').dispatchEvent(new win.Event('submit', { cancelable: true }));

            const rc = doc.getElementById('results-container');
            assert.ok(!rc.classList.contains('hidden'), `${pagePath}: results-container must be visible after submit`);

            // Discriminating test case:
            // 55.548 rounded to 2 decimal places is 55.55 kg.
            // 55.55 kg * 0.9 mg/kg = 49.995 mg -> totalDose rounds to 50.00 mg.
            // idealPush = 50.00 * 0.10 = 5.0 mg -> pushDose = 5.0 mg, dripDose = 45.00 mg.
            // (If unrounded 55.548 kg were used: 55.548 * 0.9 = 49.9932 mg -> totalDose = 49.99 mg, pushDose = 4.9 mg).
            assert.equal(doc.getElementById('result-weight').textContent, '55.55',
                `${pagePath}: rendered weight must be pre-rounded to 55.55`);
            assert.equal(doc.getElementById('total-dose').textContent, '50.00',
                `${pagePath}: total dose must be calculated from rounded 55.55 kg as 50.00 mg`);
            assert.equal(doc.getElementById('push-dose').textContent, '5.0',
                `${pagePath}: push dose must be 5.0 mg`);
            assert.equal(doc.getElementById('drip-dose').textContent, '45.00',
                `${pagePath}: drip dose must be 45.00 mg`);
        }
    });

    test('Design Theme: Slate Canvas (--rtpa-canvas #ECECEE) and elevated surface card container', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(/:root\s*\{[^}]*--rtpa-canvas:\s*#ececee/i.test(content), `${name} :root must define --rtpa-canvas as #ECECEE`);
            assert.ok(/:root\s*\{[^}]*--rtpa-card-edge:\s*#d8d8dc/i.test(content), `${name} :root must define --rtpa-card-edge as #D8D8DC`);
            assert.ok(/body\s*\{[^}]*background-color:\s*var\(--rtpa-canvas\)/i.test(content), `${name} body must use the --rtpa-canvas background`);
            assert.ok(/\.container\s*\{[^}]*background-color:\s*var\(--color-surface\)/i.test(content), `${name} .container must use the --color-surface card`);
            assert.ok(/\.container\s*\{[^}]*border-radius:\s*12px/i.test(content), `${name} .container must have 12px squircle radius`);
            assert.ok(/\.container\s*\{[^}]*border:\s*1px solid var\(--rtpa-card-edge\)/i.test(content), `${name} .container must have the --rtpa-card-edge border`);
        }
    });

    test('Realistic Order Sheet: elevated white paper styling on screen', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(/#print-area\s*\{[^}]*background:\s*var\(--color-surface\)/i.test(content), `${name} #print-area must be the --color-surface paper on screen`);
            assert.ok(/#print-area\s*\{[^}]*border:\s*1px solid var\(--rtpa-card-edge\)/i.test(content), `${name} #print-area must have the --rtpa-card-edge border on screen`);
            assert.ok(/#print-area\s*\{[^}]*box-shadow:/i.test(content), `${name} #print-area must have elevated shadow on screen`);
        }
    });

    test('Table Grid Borders: arithmetic eliminates 2px border duplication', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            assert.ok(/\.grid-header:nth-child\(5n\)\s*\{[^}]*border-right:\s*none/i.test(content), `${name} must remove border-right on 5n header`);
            assert.ok(/\.grid-cell:nth-child\(5n\)\s*\{[^}]*border-right:\s*none/i.test(content), `${name} must remove border-right on 5n cell`);
            assert.ok(/\.order-grid-5col\s*>\s*\.grid-cell:nth-child\(n\+11\)\s*\{[^}]*border-bottom:\s*none/i.test(content),
                `${name} must remove border-bottom on bottom row cells (n+11)`);
        }
    });

    test('Dose & Action Button Ergonomics: neutral warm gray, shared navy accent tokens', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            // Unselected dose controls
            assert.ok(/#c9c6b8/i.test(content), `${name} must style unselected dose controls with #C9C6B8`);
            assert.ok(/#55524b/i.test(content), `${name} must style unselected dose text with #55524B (7.79:1 AAA contrast)`);

            // Calculate & active dose controls
            assert.ok(/\.btn-calculate\s*\{[^}]*background-color:\s*var\(--stroke-primary\)/i.test(content), `${name} .btn-calculate must use the navy --stroke-primary token`);
            assert.ok(/(?:\.dose-button\.active|\.regimen-card\.active)\s*\{[^}]*background(?:-color)?:\s*var\(--stroke-primary\)/i.test(content),
                `${name} active dose control must use --stroke-primary`);

            // Print button controls
            assert.ok(/(?:\.btn-blank-order|#print-blank-btn)\s*\{[^}]*background-color:\s*var\(--color-accent\)/i.test(content),
                `${name} blank-order button must use the navy accent`);
            assert.ok(/(?:\.btn-blank-order:hover|#print-blank-btn:hover)\s*\{[^}]*background-color:\s*var\(--color-accent-deep\)/i.test(content),
                `${name} blank-order hover must use the deep navy`);

            // Keyboard navigation
            assert.ok(/:focus-visible/i.test(content), `${name} must provide :focus-visible styling`);
        }
    });

    test('Ink-Saver Print Styles: @media print enforces transparent backgrounds, border none, box-shadow none', () => {
        for (const [name, content] of [['v1', rtpaV1Html], ['v2', rtpaV2Html]]) {
            const match = content.match(/@media print\s*\{([\s\S]*?)\}\s*<\/style>/i);
            assert.ok(match, `${name} must have @media print in style block`);
            const printRules = match[1];
            assert.ok(/background:\s*transparent\s*!important/i.test(printRules), `${name} @media print must enforce background: transparent`);
            assert.ok(/border:\s*none\s*!important/i.test(printRules), `${name} @media print must enforce border: none`);
            assert.ok(/box-shadow:\s*none\s*!important/i.test(printRules), `${name} @media print must enforce box-shadow: none`);
        }
    });

    test('Ink-Saver Print Styles: .grid-header in rtpa v1 & v2 has transparent background on print (no shading fill)', () => {
        const currentV1Html = fs.readFileSync(RTPA_V1_PATH, 'utf8');
        const currentV2Html = fs.readFileSync(RTPA_V2_PATH, 'utf8');
        const currentPrintCss = fs.readFileSync(PRINT_CSS_PATH, 'utf8');

        for (const [name, content] of [['v1', currentV1Html], ['v2', currentV2Html]]) {
            const match = content.match(/@media print\s*\{([\s\S]*?)\}\s*<\/style>/i);
            assert.ok(match, `${name} must have @media print in style block`);
            const printRules = match[1];
            assert.ok(/\.grid-header\s*\{[^}]*background(?:-color)?:\s*transparent\s*!important/i.test(printRules),
                `${name} @media print must enforce .grid-header transparent background`);
        }

        assert.ok(/\.theme-stroke\s+\.grid-header\s*\{[^}]*background(?:-color)?:\s*transparent\s*!important/i.test(currentPrintCss),
            'print.css must enforce transparent background for .theme-stroke .grid-header');

        const printMediaMatch = currentPrintCss.match(/@media print\s*\{([\s\S]*)\}/i);
        assert.ok(printMediaMatch, 'print.css must have @media print block');
        assert.ok(!/\.grid-header\s*\{[^}]*background-color:\s*#e9ecef/i.test(printMediaMatch[1]),
            'print.css must not apply #e9ecef background to .grid-header in @media print');
        assert.ok(/\.grid-header\s*\{[^}]*background(?:-color)?:\s*transparent\s*!important/i.test(printMediaMatch[1]),
            'print.css must enforce transparent background for all .grid-header on print');
    });

    test('Print Margin Harmony: #print-area matches .stroke-page 195mm width and 3mm padding in v1, v2, and print.css', () => {
        const v1Html = fs.readFileSync(RTPA_V1_PATH, 'utf8');
        const v2Html = fs.readFileSync(RTPA_V2_PATH, 'utf8');
        const currentPrintCss = fs.readFileSync(PRINT_CSS_PATH, 'utf8');

        for (const [name, content] of [['v1', v1Html], ['v2', v2Html]]) {
            assert.match(content, /#print-area\s*\{[^}]*width:\s*195mm\s*!important/i,
                `${name} must set #print-area width to 195mm !important to match pages 2-4`);
            assert.match(content, /#print-area\s*\{[^}]*padding:\s*3mm 0\s*!important/i,
                `${name} must set #print-area padding to 3mm 0 !important to match pages 2-4`);
        }

        assert.match(currentPrintCss, /\.theme-stroke\s+#print-area\s*\{[^}]*width:\s*195mm\s*!important/i,
            'print.css must define .theme-stroke #print-area width: 195mm !important');
        assert.match(currentPrintCss, /\.theme-stroke\s+#print-area\s*\{[^}]*padding:\s*3mm 0\s*!important/i,
            'print.css must define .theme-stroke #print-area padding: 3mm 0 !important');
    });

    test('Print Typography: Blood test results checklist items aligned in a 2-column grid without brittle non-breaking spaces', () => {
        const v1Html = fs.readFileSync(RTPA_V1_PATH, 'utf8');
        const v2Html = fs.readFileSync(RTPA_V2_PATH, 'utf8');

        for (const [name, content] of [['v1', v1Html], ['v2', v2Html]]) {
            const match = content.match(/<strong>Blood test results<\/strong>[\s\S]*?<div\s+style="([^"]*display:\s*grid[^"]*)"\s*>([\s\S]*?)<\/div>\s*<\/td>/i);
            assert.ok(match, `${name} must contain Blood test results followed by a grid container`);
            assert.match(match[1], /grid-template-columns:\s*195px\s+auto/i, `${name} must use 195px auto columns`);
            const gridContent = match[2];
            const box = '<span class="chk-sq" aria-hidden="true"></span>';
            assert.ok(!gridContent.includes('☐'), `${name} grid must use CSS .chk-sq, not ☐ glyphs`);
            assert.match(gridContent, new RegExp(box + '\\s*BS\\s*&lt;\\s*50,\\s*(?:&gt;|>)\\s*400\\s*mg\\/dl', 'i'), `${name} grid must contain BS check`);
            assert.match(gridContent, new RegExp(box + '\\s*Plt\\s*&lt;\\s*100,000', 'i'), `${name} grid must contain Plt check`);
            assert.match(gridContent, new RegExp(box + '\\s*INR\\s*(?:&gt;|>)\\s*1\\.7', 'i'), `${name} grid must contain INR check`);
            assert.match(gridContent, new RegExp(box + '\\s*PTT\\s*prolonged', 'i'), `${name} grid must contain PTT check`);
        }
    });

    test('Accessibility (BUG-1): rtpa.html (v1) WAI-ARIA roving tabindex & 4-way arrow key navigation', () => {
        const win = loadHtmlDom('orders/rtpa.html');
        const doc = win.document;
        const btn09 = doc.querySelector('.dose-button[data-dose="0.9"]');
        const btn06 = doc.querySelector('.dose-button[data-dose="0.6"]');
        const hiddenInput = doc.getElementById('selected-dose-value');

        // Initial state
        assert.equal(btn09.getAttribute('tabindex'), '0', 'Standard dose (0.9) must have tabindex="0" initially');
        assert.equal(btn09.getAttribute('aria-checked'), 'true', 'Standard dose (0.9) must have aria-checked="true" initially');
        assert.ok(btn09.classList.contains('active'), 'Standard dose (0.9) must have active class initially');
        assert.equal(btn06.getAttribute('tabindex'), '-1', 'Alternative dose (0.6) must have tabindex="-1" initially');
        assert.equal(btn06.getAttribute('aria-checked'), 'false', 'Alternative dose (0.6) must have aria-checked="false" initially');
        assert.ok(!btn06.classList.contains('active'), 'Alternative dose (0.6) must not have active class initially');
        assert.equal(hiddenInput.value, '0.9', 'selected dose value must be 0.9 initially');

        // ArrowDown from 0.9 -> switches to 0.6
        btn09.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
        assert.equal(btn06.getAttribute('tabindex'), '0', 'Alternative dose (0.6) must have tabindex="0" after ArrowDown');
        assert.equal(btn06.getAttribute('aria-checked'), 'true', 'Alternative dose (0.6) must have aria-checked="true" after ArrowDown');
        assert.ok(btn06.classList.contains('active'), 'Alternative dose (0.6) must have active class after ArrowDown');
        assert.equal(btn09.getAttribute('tabindex'), '-1', 'Standard dose (0.9) must have tabindex="-1" after ArrowDown');
        assert.equal(btn09.getAttribute('aria-checked'), 'false', 'Standard dose (0.9) must have aria-checked="false" after ArrowDown');
        assert.equal(hiddenInput.value, '0.6', 'selected dose value must update to 0.6');

        // ArrowRight from 0.6 -> wraps to 0.9
        btn06.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
        assert.equal(btn09.getAttribute('tabindex'), '0', 'Standard dose (0.9) must wrap to tabindex="0" on ArrowRight');
        assert.equal(btn09.getAttribute('aria-checked'), 'true', 'Standard dose (0.9) must wrap to aria-checked="true" on ArrowRight');
        assert.equal(hiddenInput.value, '0.9', 'selected dose value must wrap to 0.9');

        // ArrowUp from 0.9 -> wraps to 0.6
        btn09.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
        assert.equal(btn06.getAttribute('tabindex'), '0', 'Alternative dose (0.6) must wrap to tabindex="0" on ArrowUp');
        assert.equal(hiddenInput.value, '0.6', 'selected dose value must be 0.6');

        // ArrowLeft from 0.6 -> wraps to 0.9
        btn06.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
        assert.equal(btn09.getAttribute('tabindex'), '0', 'Standard dose (0.9) must wrap to tabindex="0" on ArrowLeft');
        assert.equal(hiddenInput.value, '0.9', 'selected dose value must be 0.9');

        // Click 0.6 directly
        btn06.click();
        assert.equal(btn06.getAttribute('tabindex'), '0', 'Alternative dose (0.6) must have tabindex="0" after click');
        assert.equal(btn09.getAttribute('tabindex'), '-1', 'Standard dose (0.9) must have tabindex="-1" after clicking 0.6');

        // Clear button resets tabindex
        doc.getElementById('clear-btn').click();
        assert.equal(btn09.getAttribute('tabindex'), '0', 'Clear button must reset 0.9 to tabindex="0"');
        assert.equal(btn09.getAttribute('aria-checked'), 'true', 'Clear button must reset 0.9 to aria-checked="true"');
        assert.ok(btn09.classList.contains('active'), 'Clear button must reset 0.9 to active');
        assert.equal(btn06.getAttribute('tabindex'), '-1', 'Clear button must reset 0.6 to tabindex="-1"');
        assert.equal(btn06.getAttribute('aria-checked'), 'false', 'Clear button must reset 0.6 to aria-checked="false"');
        assert.equal(hiddenInput.value, '0.9', 'Clear button must reset selected dose value to 0.9');
    });

    test('Clinical Safety Awareness (IMP-1) & Form Layout Stabilization in rtpa.html (v1)', () => {
        const v1Content = fs.readFileSync(RTPA_V1_PATH, 'utf8');

        // 1. CSS & Layout Grid checks
        assert.match(v1Content, /\.input-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*minmax\(0,\s*1fr\)/i,
            'v1 must lock .input-layout grid tracks with minmax(0, 1fr) minmax(0, 1fr) to prevent CLS');
        assert.ok(v1Content.includes('.form-section-inputs'), 'v1 must define .form-section-inputs');
        assert.ok(v1Content.includes('.form-section-dose'), 'v1 must define .form-section-dose');
        assert.ok(v1Content.includes('.form-section-time'), 'v1 must define .form-section-time');
        assert.match(v1Content, /\.form-section-time\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/i,
            'v1 .form-section-time must be a full-width dedicated row spanning 1 / -1');
        assert.match(v1Content, /@keyframes\s+fadeInBadge/i, 'v1 must include fadeInBadge keyframe for micro-badge');
        assert.match(v1Content, /animation:\s*fadeInBadge\s+0\.15s\s+ease-out/i, 'v1 must specify fadeInBadge 0.15s ease-out');

        const win = loadHtmlDom('orders/rtpa.html');
        const doc = win.document;
        const weightInput = doc.getElementById('weight');
        const badge = doc.getElementById('max-dose-badge');
        const timeCheckbox = doc.getElementById('use-current-time');
        const btn06 = doc.querySelector('.dose-button[data-dose="0.6"]');
        const clearBtn = doc.getElementById('clear-btn');

        // Form DOM hierarchy check
        const sectionInputs = doc.querySelector('.form-section-inputs');
        const sectionDose = doc.querySelector('.form-section-dose');
        const sectionTime = doc.querySelector('.form-section-time');
        assert.ok(sectionInputs && sectionInputs.contains(doc.getElementById('hn')) && sectionInputs.contains(weightInput),
            'form-section-inputs must contain HN and Weight inputs');
        assert.ok(sectionDose && sectionDose.contains(doc.querySelector('.button-dose-group')),
            'form-section-dose must contain dosage selection buttons');
        assert.ok(sectionTime && sectionTime.contains(timeCheckbox) && sectionTime.contains(badge),
            'form-section-time must contain time checkbox and max dose badge');
        assert.ok(badge.textContent.includes('⚠ Max dose capped'), 'Badge must display "⚠ Max dose capped"');

        // Initial state: badge is hidden
        assert.ok(!badge.classList.contains('visible'), 'Micro-badge must be hidden initially');

        // Standard dose (0.9 mg/kg, max 90 mg):
        // Weight 99 kg -> 99 * 0.9 = 89.1 < 90 mg -> badge hidden
        weightInput.value = '99';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Micro-badge must be hidden when 99 * 0.9 = 89.1 < 90');

        // Weight 100 kg -> 100 * 0.9 = 90 mg (exact max dose, unclamped) -> badge hidden
        weightInput.value = '100';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Micro-badge must remain hidden when 100 * 0.9 = 90 (not exceeding maxDose)');

        // Weight 101 kg -> 101 * 0.9 = 90.9 > 90 mg -> badge visible (capped)
        weightInput.value = '101';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Micro-badge must appear when 101 * 0.9 = 90.9 > 90');

        // Weight 110 kg -> 110 * 0.9 = 99 > 90 mg -> badge visible
        weightInput.value = '110';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Micro-badge must remain visible when 110 * 0.9 > 90');

        // Switch to Alternative dose (0.6 mg/kg, max 60 mg) with weight 90 kg:
        // 90 * 0.6 = 54 < 60 mg -> badge hidden
        weightInput.value = '90';
        weightInput.dispatchEvent(new win.Event('input'));
        btn06.click();
        assert.ok(!badge.classList.contains('visible'), 'Micro-badge must be hidden for 0.6 regimen when 90 * 0.6 = 54 < 60');

        // Weight 100 kg on 0.6 regimen -> 100 * 0.6 = 60 mg (exact max dose, unclamped) -> badge hidden
        weightInput.value = '100';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Micro-badge must remain hidden for 0.6 regimen when 100 * 0.6 = 60 (not exceeding maxDose)');

        // Weight 101 kg on 0.6 regimen -> 101 * 0.6 = 60.6 > 60 mg -> badge visible (capped)
        weightInput.value = '101';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Micro-badge must appear for 0.6 regimen when 101 * 0.6 = 60.6 > 60');

        // Clear button resets weight and hides micro-badge
        clearBtn.click();
        assert.ok(!badge.classList.contains('visible'), 'Clear button must hide the micro-badge');
    });

    test('Clinical Safety Awareness: rtpa-v2.html live calculation micro-badge in dose-hud', () => {
        const v2Content = fs.readFileSync(RTPA_V2_PATH, 'utf8');
        assert.ok(v2Content.includes('id="hud-max-dose-badge"'), 'v2 must contain hud-max-dose-badge');
        assert.ok(v2Content.includes('.micro-badge'), 'v2 must style .micro-badge');
        assert.match(v2Content, /@keyframes\s+fadeInBadge/i, 'v2 must include fadeInBadge keyframe for micro-badge');
        assert.match(v2Content, /animation:\s*fadeInBadge\s+0\.15s\s+ease-out/i, 'v2 must specify fadeInBadge 0.15s ease-out');

        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        const weightInput = doc.getElementById('weight');
        const badge = doc.getElementById('hud-max-dose-badge');
        const clearBtn = doc.getElementById('clear-btn');
        const standardRadio = doc.querySelector('input[name="dose-radio"][value="0.9"]');
        const lowRadio = doc.querySelector('input[name="dose-radio"][value="0.6"]');
        const tnkRadio = doc.querySelector('input[name="dose-radio"][value="tnk"]');

        assert.ok(badge, 'hud-max-dose-badge must exist in DOM');
        assert.ok(badge.textContent.includes('⚠ Max dose capped'), 'Badge must say ⚠ Max dose capped');
        assert.ok(!badge.classList.contains('visible'), 'Micro-badge must be hidden initially');

        // Standard dose (0.9 mg/kg, max 90 mg)
        weightInput.value = '99';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for 0.9 regimen when 99 * 0.9 = 89.1 < 90');

        weightInput.value = '100';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for 0.9 regimen when 100 * 0.9 = 90 (unclamped)');

        weightInput.value = '101';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Badge appears for 0.9 regimen when 101 * 0.9 = 90.9 > 90');

        // Alternative Low dose (0.6 mg/kg, max 60 mg)
        lowRadio.checked = true;
        lowRadio.dispatchEvent(new win.Event('change'));
        weightInput.value = '90';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for 0.6 regimen when 90 * 0.6 = 54 < 60');

        weightInput.value = '100';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for 0.6 regimen when 100 * 0.6 = 60 (unclamped)');

        weightInput.value = '101';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Badge appears for 0.6 regimen when 101 * 0.6 = 60.6 > 60');

        // TNK dose (0.25 mg/kg, max 25 mg)
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change'));
        weightInput.value = '99';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for TNK at 99 kg: 0.25 mg/kg is under 25 mg');

        weightInput.value = '100';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for TNK when 100 * 0.25 = 25 (unclamped)');

        // 100.01 kg: 100.01 * 0.25 = 25.0025 -> rounded to 25.0 mg (unclamped) -> badge hidden
        weightInput.value = '100.01';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for TNK when 100.01 kg rounds to 25.0 mg');

        // 100.1 kg: 100.1 * 0.25 = 25.025 -> rounded to 25.0 mg (unclamped) -> badge hidden
        weightInput.value = '100.1';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!badge.classList.contains('visible'), 'Badge hidden for TNK when 100.1 kg rounds to 25.0 mg');

        // 100.2 kg: 100.2 * 0.25 = 25.05 -> rounded to 25.1 mg (> 25 mg cap, clamped) -> badge visible
        weightInput.value = '100.2';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Badge appears for TNK when 100.2 kg rounds to 25.1 mg (> 25 mg cap)');

        weightInput.value = '101';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(badge.classList.contains('visible'), 'Badge appears for TNK when 101 * 0.25 = 25.25 > 25');

        // Clear button resets
        clearBtn.click();
        assert.ok(!badge.classList.contains('visible'), 'Clear button must hide the live HUD micro-badge');
    });

    test('Clinical UX: rtpa-v2.html smooth fade-in animation on regimen switch and first calculation', () => {
        const v2Content = fs.readFileSync(RTPA_V2_PATH, 'utf8');
        assert.match(v2Content, /@keyframes\s+fadeInValue/i, 'v2 must define fadeInValue keyframe');
        assert.ok(v2Content.includes('.hud-value.animate-fade'), 'v2 must define .hud-value.animate-fade class');

        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        const weightInput = doc.getElementById('weight');
        const hudTotal = doc.getElementById('hud-total-dose');
        const lowRadio = doc.querySelector('input[name="dose-radio"][value="0.6"]');

        // Initially empty (-- mg), animate-fade is not present
        assert.ok(!hudTotal.classList.contains('animate-fade'), 'hud-total must not have animate-fade initially');

        // First calculation from empty -> triggers animate-fade
        weightInput.value = '60';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(hudTotal.classList.contains('animate-fade'), 'hud-total must trigger animate-fade on first calculation from empty');

        // Continuous typing (already has value) -> does not trigger animate-fade
        hudTotal.classList.remove('animate-fade');
        weightInput.value = '65';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.ok(!hudTotal.classList.contains('animate-fade'), 'Continuous typing must not trigger animate-fade (0ms instant update)');

        // Regimen switch -> triggers animate-fade
        lowRadio.checked = true;
        lowRadio.dispatchEvent(new win.Event('change'));
        assert.ok(hudTotal.classList.contains('animate-fade'), 'Regimen switch must trigger animate-fade');
    });

    test('Live Dose Micro-Dashboard: rtpa.html (v1) real-time dose calculation, clinical accents, unit isolation, and mobile grid', () => {
        const v1Content = fs.readFileSync(RTPA_V1_PATH, 'utf8');

        // Verify HTML markup and unit isolation
        assert.ok(v1Content.includes('class="live-dose-line"'), 'v1 must contain live-dose-line container');
        assert.ok(v1Content.includes('id="live-total"'), 'v1 must contain live-total');
        assert.ok(v1Content.includes('id="live-push"'), 'v1 must contain live-push');
        assert.ok(v1Content.includes('id="live-drip"'), 'v1 must contain live-drip');
        assert.ok(v1Content.includes('class="live-dose-unit"'), 'v1 must wrap unit in .live-dose-unit');

        // Verify CSS styling rules
        assert.ok(v1Content.includes('#FEF08A'), 'v1 must style total badge with #FEF08A highlighter');
        assert.ok(v1Content.includes('#0066CC'), 'v1 must style push value with #0066CC clinical blue');
        assert.ok(v1Content.includes('#187C2B'), 'v1 must style drip value with #187C2B clinical green');
        assert.ok(v1Content.includes('padding-left: 55px'), 'v1 must include padding-left: 55px on header for mobile');
        assert.match(v1Content, /grid-template-columns:\s*repeat\(3,\s*1fr\)/i, 'v1 must use 3-column dashboard grid on mobile');

        // DOM verification
        const win = loadHtmlDom('orders/rtpa.html');
        const doc = win.document;
        const liveDoseLine = doc.querySelector('.live-dose-line');
        assert.ok(liveDoseLine, 'v1 must contain live-dose-line element');
        assert.equal(liveDoseLine.getAttribute('role'), 'region', 'v1 live-dose-line must have role="region"');
        assert.equal(liveDoseLine.getAttribute('aria-live'), 'polite', 'v1 live-dose-line must have aria-live="polite"');
        assert.equal(liveDoseLine.getAttribute('aria-atomic'), 'true', 'v1 live-dose-line must have aria-atomic="true"');

        const weightInput = doc.getElementById('weight');
        const liveTotal = doc.getElementById('live-total');
        const livePush = doc.getElementById('live-push');
        const liveDrip = doc.getElementById('live-drip');
        const livePushPct = doc.getElementById('live-push-pct');
        const liveDripPct = doc.getElementById('live-drip-pct');
        const clearBtn = doc.getElementById('clear-btn');
        const btn06 = doc.querySelector('.dose-button[data-dose="0.6"]');
        const btn09 = doc.querySelector('.dose-button[data-dose="0.9"]');

        // 1. Initial state without weight: displays double dash "—"
        assert.equal(liveTotal.textContent, '—', 'Initial Total must be double dash —');
        assert.equal(livePush.textContent, '—', 'Initial Push must be double dash —');
        assert.equal(liveDrip.textContent, '—', 'Initial Drip must be double dash —');
        assert.equal(livePushPct.textContent, '10', 'Initial push pct must be 10%');
        assert.equal(liveDripPct.textContent, '90', 'Initial drip pct must be 90%');

        // 2. Real-time calculation on weight input (without HN): weight = 70 kg, standard 0.9 regimen
        weightInput.value = '70';
        weightInput.dispatchEvent(new win.Event('input'));
        // 70 * 0.9 = 63.00 mg total, 6.3 mg push (10%), 56.70 mg drip (90%)
        assert.equal(liveTotal.textContent, '63.00', 'Total dose for 70 kg at 0.9 must be 63.00 mg');
        assert.equal(livePush.textContent, '6.3', 'Push dose for 70 kg at 0.9 must be 6.3 mg');
        assert.equal(liveDrip.textContent, '56.70', 'Drip dose for 70 kg at 0.9 must be 56.70 mg');
        assert.equal(livePushPct.textContent, '10', 'Push percentage must remain 10');
        assert.equal(liveDripPct.textContent, '90', 'Drip percentage must remain 90');

        // 3. Regimen switch to 0.6 mg/kg (Alternative Asian regimen: 15% push / 85% drip)
        btn06.click();
        // 70 * 0.6 = 42.00 mg total, 6.3 mg push (15%), 35.70 mg drip (85%)
        assert.equal(livePushPct.textContent, '15', 'Switching to 0.6 must update push pct to 15');
        assert.equal(liveDripPct.textContent, '85', 'Switching to 0.6 must update drip pct to 85');
        assert.equal(liveTotal.textContent, '42.00', 'Total dose for 70 kg at 0.6 must be 42.00 mg');
        assert.equal(livePush.textContent, '6.3', 'Push dose for 70 kg at 0.6 must be 6.3 mg');
        assert.equal(liveDrip.textContent, '35.70', 'Drip dose for 70 kg at 0.6 must be 35.70 mg');

        // 4. Weight cap check: 110 kg at 0.9 mg/kg -> capped at 90 mg (9.0 mg push, 81.00 mg drip)
        btn09.click();
        weightInput.value = '110';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.equal(liveTotal.textContent, '90.00', 'Total dose capped at 90.00 mg');
        assert.equal(livePush.textContent, '9.0', 'Push dose capped at 9.0 mg');
        assert.equal(liveDrip.textContent, '81.00', 'Drip dose capped at 81.00 mg');

        // 5. Out-of-range weights (< 10 kg or > 250 kg) reset live dose to "—"
        weightInput.value = '9.99';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.equal(liveTotal.textContent, '—', 'Weight below 10 kg must reset Total to —');
        assert.equal(livePush.textContent, '—', 'Weight below 10 kg must reset Push to —');
        assert.equal(liveDrip.textContent, '—', 'Weight below 10 kg must reset Drip to —');

        weightInput.value = '300';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.equal(liveTotal.textContent, '—', 'Weight above 250 kg must reset Total to —');
        assert.equal(livePush.textContent, '—', 'Weight above 250 kg must reset Push to —');
        assert.equal(liveDrip.textContent, '—', 'Weight above 250 kg must reset Drip to —');

        // 6. Clear button resets live dose dashboard back to "—"
        weightInput.value = '60';
        weightInput.dispatchEvent(new win.Event('input'));
        assert.equal(liveTotal.textContent, '54.00', 'Valid 60 kg must display 54.00');
        clearBtn.click();
        assert.equal(liveTotal.textContent, '—', 'Clear button must reset Total to —');
        assert.equal(livePush.textContent, '—', 'Clear button must reset Push to —');
        assert.equal(liveDrip.textContent, '—', 'Clear button must reset Drip to —');
        assert.equal(livePushPct.textContent, '10', 'Clear button must reset push pct to 10');
        assert.equal(liveDripPct.textContent, '90', 'Clear button must reset drip pct to 90');
    });

    test('Clinical UI & Mobile Layout: rtpa-v2.html unified live dose micro-dashboard and mobile grid', () => {
        const v2Content = fs.readFileSync(RTPA_V2_PATH, 'utf8');

        // Verify unified live-dose-line styling with Soft Yellow badge (#FEF08A), Push (#0066CC), Drip (#187C2B)
        assert.ok(v2Content.includes('.live-dose-line'), 'v2 must include .live-dose-line single-line bar');
        assert.match(v2Content, /--rtpa-total-bg:\s*#FEF08A;/, 'v2 must define the Soft Yellow #FEF08A total badge token');
        assert.match(v2Content, /--rtpa-push:\s*#0066CC;/, 'v2 must define the clinical blue #0066CC push token');
        assert.match(v2Content, /--rtpa-drip:\s*#187C2B;/, 'v2 must define the clinical green #187C2B drip token');
        assert.ok(v2Content.includes('background-color: var(--rtpa-total-bg);'), 'v2 must style total dose with the --rtpa-total-bg badge');
        assert.ok(v2Content.includes('color: var(--rtpa-push);'), 'v2 must style push dose with --rtpa-push');
        assert.ok(v2Content.includes('color: var(--rtpa-drip);'), 'v2 must style drip dose with --rtpa-drip');
        assert.ok(v2Content.includes('opacity: 0.35;'), 'v2 must include disabled opacity for TNK drip');
        assert.ok(v2Content.includes('filter: grayscale(1);'), 'v2 must include disabled grayscale filter for TNK drip');

        // Verify mobile responsive grid & header padding
        assert.ok(v2Content.includes('padding-left: 55px'), 'v2 must include padding-left: 55px on header for mobile');
        assert.match(v2Content, /\.live-dose-line\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*1fr\)/i, 'v2 must adapt live-dose-line to 3-column grid on mobile');

        // DOM verification
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        const hudPreview = doc.getElementById('dose-hud-preview');
        assert.ok(hudPreview, 'v2 must contain dose-hud-preview element');
        assert.equal(hudPreview.getAttribute('role'), 'region', 'v2 dose-hud-preview must have role="region"');
        assert.equal(hudPreview.getAttribute('aria-live'), 'polite', 'v2 dose-hud-preview must have aria-live="polite"');
        assert.equal(hudPreview.getAttribute('aria-atomic'), 'true', 'v2 dose-hud-preview must have aria-atomic="true"');

        const hudTotal = doc.getElementById('hud-total-dose');
        const hudPush = doc.getElementById('hud-push-dose');
        const hudDrip = doc.getElementById('hud-drip-dose');
        const hudMetricDrip = doc.getElementById('hud-metric-drip');

        // Initial state is double dash (—)
        assert.equal(hudTotal.textContent, '—', 'Initial Total must be —');
        assert.equal(hudPush.textContent, '—', 'Initial Push must be —');
        assert.equal(hudDrip.textContent, '—', 'Initial Drip must be —');

        // Switch to TNK -> Drip is disabled and displays —
        const tnkRadio = doc.querySelector('input[name="dose-radio"][value="tnk"]');
        tnkRadio.checked = true;
        tnkRadio.dispatchEvent(new win.Event('change'));
        assert.equal(hudDrip.textContent, '—', 'TNK Drip must display double dash (—)');
        assert.ok(hudMetricDrip.classList.contains('disabled'), 'TNK Drip metric must be disabled (grayed out)');
    });

    test('Button Localization: rtpa.html (v1) and rtpa-v2.html (v2) action buttons are localized to English', () => {
        for (const [name, filePath] of [['v1', 'orders/rtpa.html'], ['v2', 'orders/rtpa-v2.html']]) {
            const win = loadHtmlDom(filePath);
            const doc = win.document;

            const calcBtn = doc.querySelector('.btn-calculate');
            assert.ok(calcBtn, `${name} must contain .btn-calculate`);
            assert.equal(calcBtn.textContent.trim(), 'Print Order', `${name} primary action must be the 1-click Print Order button`);
            assert.equal(calcBtn.id, 'form-print-btn', `${name} primary action must be #form-print-btn`);
            assert.equal(calcBtn.getAttribute('type'), 'submit');
            assert.ok(calcBtn.closest('.action-button-row').contains(doc.getElementById('clear-btn')), `${name} Print Order and Clear Form share one row`);

            const clearBtn = doc.getElementById('clear-btn');
            assert.ok(clearBtn, `${name} must contain #clear-btn`);
            assert.equal(clearBtn.textContent.trim(), 'Clear Form', `${name} clear button text must be localized`);

            const blankBtn = doc.getElementById('print-blank-btn');
            assert.ok(blankBtn, `${name} must contain #print-blank-btn`);
            assert.equal(blankBtn.textContent.trim(), 'Blank Order', `${name} blank order button text must be localized (words, no emoji)`);

            const nihssBtn = doc.getElementById('print-nihss-blank-btn');
            assert.ok(nihssBtn, `${name} must contain #print-nihss-blank-btn`);
            assert.equal(nihssBtn.textContent.trim(), 'Blank NIHSS', `${name} blank nihss button text must be localized (words, no emoji)`);

            const weightLabel = doc.querySelector('label[for="weight"]');
            assert.ok(weightLabel, `${name} must contain label[for="weight"]`);
            assert.equal(weightLabel.textContent.trim(), 'Weight (kg):', `${name} weight label must be localized to Weight (kg):`);
        }

        // Accessibility aria-description checks for v2
        const v2Win = loadHtmlDom('orders/rtpa-v2.html');
        const v2Doc = v2Win.document;

        assert.equal(
            v2Doc.querySelector('.btn-calculate').getAttribute('aria-description'),
            'Validate HN and weight, then print the 4-page A4 standing order',
            'v2 .btn-calculate aria-description must be localized'
        );
        assert.equal(
            v2Doc.getElementById('print-blank-btn').getAttribute('aria-description'),
            'Print blank order form for manual handwriting',
            'v2 #print-blank-btn aria-description must be localized'
        );
        assert.equal(
            v2Doc.getElementById('print-nihss-blank-btn').getAttribute('aria-description'),
            'Print blank NIHSS assessment form',
            'v2 #print-nihss-blank-btn aria-description must be localized'
        );
        assert.equal(
            v2Doc.getElementById('clear-btn').getAttribute('aria-description'),
            'Clear all form inputs and reset calculations',
            'v2 #clear-btn aria-description must be localized'
        );
    });
});


describe('rt-PA packet: BP boundary and TNK Page 4 wording', () => {
    test('Post-lysis SBP 180 / DBP 105 trigger action (target < 180/105), in both notify and Nicardipine lines', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const html = fs.readFileSync(path.join(__dirname, '..', pagePath), 'utf8');
            assert.ok(!/SBP\s*(?:>|&gt;)=?\s*180/.test(html), `${pagePath}: no "> 180" or ">= 180" trigger`);
            assert.ok(!/DBP\s*(?:>|&gt;)=?\s*105/.test(html), `${pagePath}: no "> 105" trigger`);
            assert.match(html, /SBP ≥ 180 or DBP ≥ 105 mmHg notify/, `${pagePath}: notify line uses ≥`);
            assert.match(html, /SBP ≥ 180 mmHg or DBP ≥ 105 mmHg ให้ Notify/, `${pagePath}: Nicardipine line uses ≥`);
        }
    });

    test('SBP 185 / DBP 110 read the same on Pages 1, 2 and 4 (target < 185/110, so 185 is not eligible)', () => {
        for (const pagePath of ['orders/rtpa.html', 'orders/rtpa-v2.html']) {
            const html = fs.readFileSync(path.resolve(__dirname, '..', pagePath), 'utf8');
            assert.ok(!/SBP\s*(?:>|&gt;)\s*185/.test(html), `${pagePath}: no strict "> 185" exclusion`);
            assert.match(html, /SBP &lt; 185 and DBP &lt; 110 mmHg before IVT/, `${pagePath}: Page 2 requires the target before IVT`);
            assert.doesNotMatch(html, /despite adequate treatment/, `${pagePath}: BP is an inclusion target, not a Table 8 exclusion`);
            assert.match(html, /SBP ≥ 185 or DBP ≥ 110 mmHg notify/, `${pagePath}: Page 1 escalation uses ≥`);
            assert.match(html, /SBP &lt;185, DBP &lt; 110 mmHg/, `${pagePath}: Page 4 check uses <`);
        }
    });

    test('Page 2 follows AHA/ASA 2026 Table 8 and is identical on V1 and V2', () => {
        const sections = ['orders/rtpa.html', 'orders/rtpa-v2.html'].map((pagePath) => {
            const page = loadHtmlDom(pagePath).document.getElementById('stroke-page-1');
            const lists = [...page.querySelectorAll('ul.stroke-checklist')].map((ul) => [...ul.children].map((li) => li.textContent.replace(/^YN/, '')));
            return { lists, titles: [...page.querySelectorAll('.stroke-section-title')].map((t) => t.textContent), text: page.textContent };
        });
        assert.deepEqual(sections[0].lists, sections[1].lists);
        assert.deepEqual(sections[0].titles, sections[1].titles);
        const has = (list, re) => list.some((x) => re.test(x));
        const [inclusion, absolute, relative] = sections[0].lists;
        assert.deepEqual(sections[0].lists.map((l) => l.length), [7, 10, 19]);
        assert.ok(has(inclusion, /SBP < 185 and DBP < 110/));
        for (const re of [/extensive clear hypodensity/, /acute intracranial hemorrhage/, /brain injury < 14 days/, /surgery < 14 days/, /spinal cord injury within 3 months/, /Intra-axial/, /endocarditis/, /INR > 1\.7, aPTT > 40 s or PT > 15 s/, /aortic arch dissection/, /ARIA/]) assert.ok(has(absolute, re), `absolute: ${re}`);
        for (const re of [/DOAC/, /previous intracranial hemorrhage/, /surgery within 10 days/, /trauma within 14 days/, /GI\/GU tract bleeding within 21 days/, /brain injury, 14 days to 3 months/, /surgery, 14 days to 3 months/]) {
            assert.ok(has(relative, re), `relative: ${re}`);
            assert.ok(!has(absolute, re), `not absolute: ${re}`);
        }
        assert.doesNotMatch(sections[0].text, /Aged >80|NIHSS> 25|both diabetes and prior|3-4\.5 hr/, 'the 3 to 4.5 h extra list is gone');
        assert.doesNotMatch(sections[0].text, /Active internal bleeding|LMWH|subarachnoid/i, 'no items outside AHA/ASA 2026');
    });

    test('V2 Page 4 abnormal-lab line: stop rt-PA for alteplase, notify for TNK, live and blank', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        win.print = () => {};
        const lab = doc.getElementById('p4-lab-action');
        assert.equal(lab.textContent, 'หยุด rt-PA ทันที');
        const pick = (value) => {
            const radio = doc.querySelector(`input[name="dose-radio"][value="${value}"]`);
            radio.checked = true;
            radio.dispatchEvent(new win.Event('change', { bubbles: true }));
        };
        pick('tnk');
        assert.equal(lab.textContent.trim(), 'notify แพทย์ทันที');
        doc.getElementById('print-blank-btn').click();
        assert.equal(lab.textContent.trim(), 'notify แพทย์ทันที', 'blank TNK sheet has no infusion-stop wording');
        pick('0.9');
        assert.equal(lab.textContent, 'หยุด rt-PA ทันที', 'alteplase wording returns');
        doc.getElementById('print-blank-btn').click();
        assert.equal(lab.textContent, 'หยุด rt-PA ทันที', 'blank alteplase sheet keeps the stop wording');
    });

    test('V2 Page 1 names the selected agent, live and blank, and keeps every other word', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        win.print = () => {};
        // Everything on Page 1 except the dose block, which has its own tests.
        const page1 = () => {
            const copy = doc.querySelector('#print-area .order-grid-5col').cloneNode(true);
            copy.querySelectorAll('#print-med-container, #result-hn, #result-weight, #order-date, #order-date-cont').forEach((el) => el.remove());
            return copy.textContent;
        };
        const alteplaseText = page1();
        const tnkText = alteplaseText
            .replace(' เพื่อพิจารณา stop rt-PA', '')
            .replace('Record BP ระหว่างให้ rt-PA', 'Record BP หลังให้ TNK')
            .replaceAll('rt-PA', 'TNK');
        assert.match(alteplaseText, /ปากบวม เพื่อพิจารณา stop rt-PA/);
        assert.match(alteplaseText, /Record BP ระหว่างให้ rt-PA/);
        assert.match(alteplaseText, /หลังจากได้ rt-PA และ admit แล้ว/);
        assert.match(alteplaseText, /CT Brain NC หลังได้ rt-PA 24 hr/);
        const pick = (value) => {
            const radio = doc.querySelector(`input[name="dose-radio"][value="${value}"]`);
            radio.checked = true;
            radio.dispatchEvent(new win.Event('change', { bubbles: true }));
        };
        pick('tnk');
        assert.equal(page1(), tnkText);
        assert.doesNotMatch(page1(), /rt-PA/);
        doc.getElementById('print-blank-btn').click();
        assert.equal(page1(), tnkText, 'blank TNK sheet names TNK');
        pick('0.6');
        assert.equal(page1(), alteplaseText, 'alteplase wording returns');
        pick('tnk');
        doc.getElementById('clear-btn').click();
        assert.equal(page1(), alteplaseText, 'Clear Form returns to alteplase');
        doc.getElementById('print-blank-btn').click();
        assert.equal(page1(), alteplaseText, 'blank alteplase sheet keeps rt-PA');
    });

    test('V2 Page 4 exam line names the TNK bolus when TNK is selected, including the blank TNK sheet', () => {
        const win = loadHtmlDom('orders/rtpa-v2.html');
        const doc = win.document;
        win.print = () => {};
        const exam = doc.getElementById('p4-exam-drug');
        assert.equal(exam.textContent, 'rt-PA infusion');
        const tnk = doc.querySelector('input[name="dose-radio"][value="tnk"]');
        tnk.checked = true;
        tnk.dispatchEvent(new win.Event('change', { bubbles: true }));
        assert.equal(exam.textContent, 'TNK bolus');
        doc.getElementById('print-blank-btn').click();
        assert.equal(exam.textContent, 'TNK bolus', 'blank TNK sheet keeps the bolus wording');
        const std = doc.querySelector('input[name="dose-radio"][value="0.9"]');
        std.checked = true;
        std.dispatchEvent(new win.Event('change', { bubbles: true }));
        assert.equal(exam.textContent, 'rt-PA infusion');
    });
});
