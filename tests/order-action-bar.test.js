const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const COMPONENTS = fs.readFileSync(path.join(ROOT, 'shared', 'components.js'), 'utf8');

function mount(bodyHtml, { pointerFine = false } = {}) {
    const dom = new JSDOM(`<!DOCTYPE html><html><body>${bodyHtml}</body></html>`, {
        url: 'http://localhost/orders/test.html',
        runScripts: 'outside-only'
    });
    const win = dom.window;
    win.matchMedia = (q) => ({ matches: pointerFine && q === '(pointer: fine)', addEventListener() {}, removeEventListener() {} });
    let printed = 0;
    win.print = () => { printed++; };
    win.scrollTo = () => {};
    win.eval(COMPONENTS);
    return { win, doc: win.document, printed: () => printed };
}

const SUBMIT_PAGE = `
<form id="f"><input id="hn" required><input id="weight" required>
  <button type="submit" class="btn btn-calculate">Calculate</button>
  <button type="button" id="print-blank-btn">Blank</button>
  <button type="button" id="clear-btn">Clear</button>
</form>
<div id="results-container" class="hidden"><div id="print-area">order</div><button id="print-btn">Print</button></div>
<div id="screen-alert" style="display:none">beta blocker</div>`;

function wireSubmitPage(win, { warnWhen } = {}) {
    const doc = win.document;
    doc.getElementById('f').addEventListener('submit', (e) => {
        e.preventDefault();
        if (Number(doc.getElementById('weight').value) < 30) return; // page validation stops it
        doc.getElementById('screen-alert').style.display = warnWhen && warnWhen() ? 'block' : 'none';
        doc.getElementById('results-container').classList.remove('hidden');
    });
    doc.getElementById('clear-btn').addEventListener('click', () => {
        doc.getElementById('f').reset();
        doc.getElementById('results-container').classList.add('hidden');
    });
}

describe('Shared order action bar (ED_COMPONENTS.injectActionBar)', () => {
    test('proxy mode: Print order clicks the page button, mirrors its disabled state and says why', async () => {
        const { win, doc } = mount(`
            <div class="action-button-row"><button id="form-print-btn" disabled>Print</button><button id="clear-btn">Clear</button></div>
            <div class="blank-row"><button id="print-blank-btn">Blank</button><button id="print-nihss-blank-btn">NIHSS</button></div>`);
        let proxied = 0;
        const src = doc.getElementById('form-print-btn');
        src.addEventListener('click', () => { proxied++; });
        win.ED_COMPONENTS.injectActionBar({
            mode: 'proxy', primary: 'form-print-btn', disabledHint: 'Enter HN and weight to print',
            secondary: [{ id: 'print-blank-btn', label: 'Blank order' }, { id: 'print-nihss-blank-btn', label: 'Blank NIHSS' }]
        });
        const print = doc.getElementById('oab-print');
        assert.equal(print.disabled, true);
        assert.equal(doc.getElementById('oab-status').textContent, 'Enter HN and weight to print');

        src.disabled = false;
        await new Promise((r) => setTimeout(r, 0)); // MutationObserver callback
        assert.equal(print.disabled, false);
        assert.equal(doc.getElementById('oab-status').textContent, '');
        print.click();
        assert.equal(proxied, 1);
        assert.deepEqual([...doc.querySelectorAll('.oab-btn')].map((b) => b.textContent.trim()),
            ['Clear', 'Blank order', 'Blank NIHSS', 'Print order']);
    });

    test('the page buttons and the wrappers left empty are hidden on screen, never removed', () => {
        const { win, doc } = mount(`
            <div class="action-button-row"><button id="form-print-btn">Print</button><button id="clear-btn">Clear</button></div>
            <div class="sticky"><div class="sticky-inner"><button id="print-btn">Print</button></div></div>`);
        win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'form-print-btn', hide: ['print-btn'] });
        ['form-print-btn', 'clear-btn', 'print-btn'].forEach((id) => {
            assert.ok(doc.getElementById(id), `${id} still in the DOM`);
            assert.ok(doc.getElementById(id).classList.contains('oab-source'), `${id} hidden on screen`);
        });
        assert.ok(doc.querySelector('.action-button-row').classList.contains('oab-source'));
        assert.ok(doc.querySelector('.sticky-inner').classList.contains('oab-source'));
        assert.ok(doc.querySelector('.sticky').classList.contains('oab-source'));
        assert.ok(doc.body.classList.contains('has-action-bar'));
    });

    test('secondary and Clear drive the page buttons', () => {
        const { win, doc } = mount(`<button id="create-order-btn">Go</button><button id="print-blank-btn">Blank</button><button id="clear-btn">Clear</button>`);
        const hits = [];
        ['print-blank-btn', 'clear-btn'].forEach((id) => doc.getElementById(id).addEventListener('click', () => hits.push(id)));
        win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'create-order-btn', secondary: [{ id: 'print-blank-btn', label: 'Blank order' }] });
        doc.querySelector('.oab-secondary').click();
        doc.getElementById('oab-clear').click();
        assert.deepEqual(hits, ['print-blank-btn', 'clear-btn']);
    });

    test('submit mode: one click calculates and prints a valid order', () => {
        const { win, doc, printed } = mount(SUBMIT_PAGE);
        wireSubmitPage(win);
        win.ED_COMPONENTS.injectActionBar({ mode: 'submit', form: 'f', hide: ['print-btn'] });
        doc.getElementById('hn').value = '123';
        doc.getElementById('weight').value = '70';
        doc.getElementById('oab-print').click();
        assert.equal(doc.getElementById('results-container').classList.contains('hidden'), false);
        assert.equal(printed(), 1);
    });

    test('submit mode: an invalid form neither prints nor leaves a stale order on screen', () => {
        const { win, doc, printed } = mount(SUBMIT_PAGE);
        wireSubmitPage(win);
        win.ED_COMPONENTS.injectActionBar({ mode: 'submit', form: 'f' });
        const hn = doc.getElementById('hn');
        const weight = doc.getElementById('weight');
        hn.value = '123'; weight.value = '70';
        doc.getElementById('oab-print').click();
        assert.equal(printed(), 1);

        weight.value = '10'; // page validation now fails
        doc.getElementById('oab-print').click();
        assert.equal(printed(), 1, 'no second print');
        assert.equal(doc.getElementById('results-container').classList.contains('hidden'), true, 'earlier order retracted');

        hn.value = ''; weight.value = ''; // native required check fails
        doc.getElementById('oab-print').click();
        assert.equal(printed(), 1);
    });

    test('submit mode: a visible warning holds the print until a second click; editing the form re-arms it', () => {
        const { win, doc, printed } = mount(SUBMIT_PAGE);
        let warn = true;
        wireSubmitPage(win, { warnWhen: () => warn });
        win.ED_COMPONENTS.injectActionBar({ mode: 'submit', form: 'f', hold: '.clinical-warning, #screen-alert' });
        doc.getElementById('hn').value = '1';
        doc.getElementById('weight').value = '60';
        const btn = doc.getElementById('oab-print');
        btn.click();
        assert.equal(printed(), 0, 'held for the warning');
        assert.match(doc.getElementById('oab-status').textContent, /warning/);
        assert.ok(doc.getElementById('order-action-bar').classList.contains('is-ready'));
        btn.click();
        assert.equal(printed(), 1, 'second click prints');

        btn.click(); // still ready: prints the order on screen again
        assert.equal(printed(), 2);
        doc.getElementById('weight').dispatchEvent(new win.Event('input', { bubbles: true }));
        assert.equal(doc.getElementById('order-action-bar').classList.contains('is-ready'), false, 'edit re-arms');
        warn = false;
        btn.click();
        assert.equal(printed(), 3, 'no warning now: one click prints');
    });

    test('Clear resets the held state and the status line', () => {
        const { win, doc } = mount(SUBMIT_PAGE);
        wireSubmitPage(win, { warnWhen: () => true });
        win.ED_COMPONENTS.injectActionBar({ mode: 'submit', form: 'f', hold: '#screen-alert' });
        doc.getElementById('hn').value = '1';
        doc.getElementById('weight').value = '60';
        doc.getElementById('oab-print').click();
        doc.getElementById('oab-clear').click();
        assert.equal(doc.getElementById('order-action-bar').classList.contains('is-ready'), false);
        assert.equal(doc.getElementById('oab-status').textContent, '');
        assert.equal(doc.getElementById('results-container').classList.contains('hidden'), true);
    });

    test('the bar replaces the float bar and focuses an empty HN only on a fine pointer', () => {
        const touch = mount(`<input id="hn"><button id="create-order-btn">Go</button>`);
        touch.win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'create-order-btn' });
        assert.notEqual(touch.doc.activeElement, touch.doc.getElementById('hn'));
        touch.win.ED_COMPONENTS.showFloatBar();
        assert.equal(touch.doc.getElementById('float-print-bar'), null, 'float bar suppressed');

        const desk = mount(`<input id="hn"><button id="create-order-btn">Go</button>`, { pointerFine: true });
        desk.win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'create-order-btn' });
        assert.equal(desk.doc.activeElement, desk.doc.getElementById('hn'));
    });

    test('missing primary returns null and mounts nothing; a second call reuses the bar', () => {
        const { win, doc } = mount(`<button id="clear-btn">Clear</button>`);
        assert.equal(win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'nope' }), null);
        assert.equal(doc.getElementById('order-action-bar'), null);
        assert.equal(doc.getElementById('clear-btn').classList.contains('oab-source'), false);
        doc.body.insertAdjacentHTML('beforeend', '<button id="go">Go</button>');
        const a = win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'go' });
        const b = win.ED_COMPONENTS.injectActionBar({ mode: 'proxy', primary: 'go' });
        assert.equal(a, b);
        assert.equal(doc.querySelectorAll('#order-action-bar').length, 1);
    });
});

describe('Every standing order mounts the action bar against ids it really has', () => {
    const pages = fs.readdirSync(path.join(ROOT, 'orders')).filter((f) => f.endsWith('.html'));
    test('all 11 order pages are wired', () => assert.equal(pages.length, 11));
    pages.forEach((file) => {
        test(`orders/${file}`, () => {
            const html = fs.readFileSync(path.join(ROOT, 'orders', file), 'utf8');
            assert.ok(html.includes('href="../shared/ui/action-bar.css"'), 'stylesheet linked');
            const m = html.match(/typeof ED_COMPONENTS\.injectActionBar === 'function'\) ED_COMPONENTS\.injectActionBar\((\{.*?\})\);/);
            assert.ok(m, 'guarded mount call');
            const cfg = JSON.parse(m[1]);
            const doc = new JSDOM(html).window.document;
            if (cfg.mode === 'submit') {
                const form = doc.getElementById(cfg.form);
                assert.ok(form, `form #${cfg.form}`);
                assert.ok(form.querySelector('[type="submit"]'), 'form has a submit button');
                assert.ok(doc.getElementById('results-container'), '#results-container');
            } else {
                assert.ok(doc.getElementById(cfg.primary), `#${cfg.primary}`);
            }
            (cfg.secondary || []).forEach((s) => assert.ok(doc.getElementById(s.id), `#${s.id}`));
            (cfg.hide || []).forEach((id) => assert.ok(doc.getElementById(id), `#${id}`));
            assert.ok(doc.getElementById('clear-btn'), '#clear-btn');
        });
    });
});
