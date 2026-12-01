const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const INDEX_PATH = path.join(__dirname, '..', 'index.html');

function loadIndexDom({ storage = {}, pointerFine = false } = {}) {
    const html = fs.readFileSync(INDEX_PATH, 'utf8');
    const dom = new JSDOM(html, {
        url: 'http://localhost/index.html',
        runScripts: 'dangerously',
        beforeParse(window) {
            Object.entries(storage).forEach(([k, v]) => window.localStorage.setItem(k, v));
            window.matchMedia = function (q) {
                return { matches: pointerFine && q === '(pointer: fine)', addEventListener() {}, removeEventListener() {} };
            };
            // Keep jsdom from attempting navigation on link activation.
            window.addEventListener('click', (e) => {
                if (e.target.closest && e.target.closest('a')) e.preventDefault();
            });
        }
    });
    return dom.window;
}

const V1_V2 = {
    rtpa: ['orders/rtpa.html', 'orders/rtpa-v2.html'],
    nstemi: ['orders/nstemi.html', 'orders/nstemi-v2.html'],
    nihss: ['tools/nihss.html', 'tools/nihss-v2.html'],
    antivenom: ['orders/antivenom.html', 'orders/antivenom-v2.html']
};

const EVERY_DESTINATION = [
    'orders/anaphylaxis.html', 'orders/antivenom-v2.html', 'orders/antivenom.html', 'orders/heparin.html',
    'orders/nstemi-v2.html', 'orders/nstemi.html', 'orders/pe.html', 'orders/rtpa-v2.html', 'orders/rtpa.html',
    'orders/sedation.html', 'orders/stemi.html', 'tools/Urgent-Clinic-Home-Medication.html',
    'tools/abx-renal-dosing.html', 'tools/burn-manager.html', 'tools/drip-calculator.html',
    'tools/electrolyte-hub.html', 'tools/er-note/index.html', 'tools/mgso4-calculator.html',
    'tools/nihss-v2.html', 'tools/nihss.html', 'tools/resus-timer.html', 'tools/rsi-checklist.html',
    'tools/score-hub.html', 'tools/tb-calculator.html'
];

function visibleTitles(doc) {
    return [...doc.querySelectorAll('.group:not([hidden]) .item:not([hidden]) .row-link')].map(a => a.textContent);
}

function type(win, value) {
    const input = win.document.getElementById('hub-search');
    input.value = value;
    input.dispatchEvent(new win.Event('input'));
    return input;
}

describe('Portal register (index.html)', () => {
    test('every order and tool is reachable, with no collapsed section', () => {
        const doc = loadIndexDom().document;
        const hrefs = new Set([...doc.querySelectorAll('.row a[href], .row .ver-btn')].map(el => el.getAttribute('href') || el.dataset.href));
        EVERY_DESTINATION.forEach(h => assert.ok(hrefs.has(h), `missing link to ${h}`));
        assert.equal(doc.querySelectorAll('main [aria-expanded="false"]').length, 0, 'no section starts collapsed');
        assert.equal(doc.querySelectorAll('.row[hidden], .item[hidden], .group[hidden]').length, 0, 'every row visible at rest');
    });

    test('active orders and tools lead the page as one list, in the set order', () => {
        const doc = loadIndexDom().document;
        const firstGroup = doc.querySelector('.group');
        assert.equal(firstGroup.getAttribute('aria-labelledby'), 'g-active');
        const codes = [...firstGroup.querySelectorAll('.row-code')].map(c => c.textContent);
        assert.deepEqual(codes, ['01', '02', 'T1', 'T2', 'T5', 'T3', 'T4', 'T6', 'T7', 'T8']);
        assert.equal(firstGroup.querySelector('.group-count').textContent, '10');
    });

    test('unfinished work sits apart in an always-open Prototype section at the foot', () => {
        const doc = loadIndexDom().document;
        const groups = [...doc.querySelectorAll('.group')];
        const proto = groups[groups.length - 1];
        assert.equal(proto.getAttribute('aria-labelledby'), 'g-proto');
        assert.equal(doc.getElementById('g-proto').textContent, 'Prototype');
        assert.equal(proto.hidden, false);
        const keys = [...proto.querySelectorAll('.row')].map(r => r.dataset.key).sort();
        assert.deepEqual(keys, ['abx', 'anaphylaxis', 'antivenom', 'ernote', 'heparin', 'pe', 'resus', 'rsi', 'sedation', 'stemi']);
        groups.slice(0, -1).forEach(g => g.querySelectorAll('.row').forEach(r =>
            assert.equal(keys.includes(r.dataset.key), false, `${r.dataset.key} is active, not prototype`)));
        assert.ok(proto.querySelector('.group-note').textContent.length > 0, 'prototype caution note');
    });

    test('dual-version items offer V1 and V2 as toggle buttons; the row opens V1 by default', () => {
        const doc = loadIndexDom().document;
        Object.entries(V1_V2).forEach(([key, [v1, v2]]) => {
            const row = doc.querySelector(`.row[data-key="${key}"]`);
            assert.ok(row, `${key} row`);
            assert.equal(row.querySelector('.ver-btn[data-ver="v1"]').dataset.href, v1);
            assert.equal(row.querySelector('.ver-btn[data-ver="v2"]').dataset.href, v2);
            assert.equal(row.querySelector('.row-link').getAttribute('href'), v1);
            assert.equal(row.querySelector('.ver-btn[data-ver="v1"]').getAttribute('aria-pressed'), 'true');
            assert.equal(row.querySelector('.ver-btn[data-ver="v2"]').getAttribute('aria-pressed'), 'false');
        });
    });

    test('choosing V2 is remembered: the row link and aria-pressed follow it, and survive a reload', () => {
        const win = loadIndexDom();
        const row = win.document.querySelector('.row[data-key="nstemi"]');
        row.querySelector('.ver-btn[data-ver="v2"]').click();
        assert.equal(win.localStorage.getItem('er-hub-ver-nstemi'), 'v2');
        assert.equal(row.querySelector('.row-link').getAttribute('href'), 'orders/nstemi-v2.html');
        assert.equal(row.querySelector('.ver-btn[data-ver="v2"]').getAttribute('aria-pressed'), 'true');

        const reloaded = loadIndexDom({ storage: { 'er-hub-ver-nstemi': 'v2' } }).document;
        assert.equal(reloaded.querySelector('.row[data-key="nstemi"] .row-link').getAttribute('href'), 'orders/nstemi-v2.html');
    });

    test('V1/V2 only selects: nothing opens and recent gains no entry until the row is clicked', () => {
        const win = loadIndexDom();
        const row = win.document.querySelector('.row[data-key="rtpa"]');
        const v2 = row.querySelector('.ver-btn[data-ver="v2"]');
        assert.equal(v2.tagName, 'BUTTON');
        assert.equal(v2.type, 'button');
        assert.equal(v2.closest('a'), null, 'no link around the button');
        v2.click();
        assert.equal(win.localStorage.getItem('er-hub-recent'), null);
        assert.equal(win.document.getElementById('recent').hidden, true);

        row.querySelector('.row-link').click();
        assert.deepEqual(JSON.parse(win.localStorage.getItem('er-hub-recent')), ['rtpa']);
    });

    test('switching the version updates an existing recent entry at once', () => {
        const win = loadIndexDom({ storage: { 'er-hub-recent': JSON.stringify(['tb', 'rtpa']) } });
        const recent = () => win.document.querySelector('.recent-link[data-key="rtpa"]');
        win.document.querySelector('.row[data-key="rtpa"] .ver-btn[data-ver="v2"]').click();
        assert.equal(recent().getAttribute('href'), 'orders/rtpa-v2.html');
        assert.match(recent().textContent, /V2$/);
        assert.deepEqual(JSON.parse(win.localStorage.getItem('er-hub-recent')), ['tb', 'rtpa'], 'order unchanged');
    });

    test('only the V1/V2 switch is coloured: the card stays white and V1 and V2 differ', () => {
        const read = f => fs.readFileSync(path.join(__dirname, '..', 'shared', 'ui', f), 'utf8');
        const css = read('portal.css');
        const value = v => read('tokens.css').match(new RegExp(`--color-ver${v}: ([^;]+);`))[1];
        assert.notEqual(value(1), value(2));
        [1, 2].forEach(v => assert.ok(css.includes(`.ver-btn[data-ver="v${v}"][aria-pressed="true"] { background: var(--color-ver${v}); }`)));
        assert.equal(/\.row:has\(\.ver-btn/.test(css), false, 'no row colour');
    });

    test('a corrupt stored version is ignored and V1 stays the default', () => {
        const doc = loadIndexDom({ storage: { 'er-hub-ver-rtpa': 'v9' } }).document;
        assert.equal(doc.querySelector('.row[data-key="rtpa"] .row-link').getAttribute('href'), 'orders/rtpa.html');
    });

    test('recent: hidden when empty, lists the last items opened, most recent first, at most four', () => {
        const fresh = loadIndexDom().document;
        assert.equal(fresh.getElementById('recent').hidden, true);

        const doc = loadIndexDom({
            storage: { 'er-hub-recent': JSON.stringify(['pe', 'rtpa', 'bogus', 'drip', 'tb', 'burn']), 'er-hub-ver-rtpa': 'v2' }
        }).document;
        const links = [...doc.querySelectorAll('.recent-link')];
        assert.equal(doc.getElementById('recent').hidden, false);
        assert.deepEqual(links.map(a => a.dataset.key), ['pe', 'rtpa', 'drip', 'tb']);
        assert.equal(links.find(a => a.dataset.key === 'rtpa').getAttribute('href'), 'orders/rtpa-v2.html');
    });

    test('opening a row records it at the front of recent', () => {
        const win = loadIndexDom({ storage: { 'er-hub-recent': JSON.stringify(['tb']) } });
        win.document.querySelector('.row[data-key="stemi"] .row-link').click();
        assert.deepEqual(JSON.parse(win.localStorage.getItem('er-hub-recent')), ['stemi', 'tb']);
    });

    test('inherited property names in recent are ignored', () => {
        const doc = loadIndexDom({ storage: { 'er-hub-recent': JSON.stringify(['constructor', '__proto__', 'tb']) } }).document;
        assert.equal(doc.querySelectorAll('.recent-link').length, 1);
    });

    test('a corrupt recent entry does not break the page', () => {
        const doc = loadIndexDom({ storage: { 'er-hub-recent': '{not json' } }).document;
        assert.equal(doc.getElementById('recent').hidden, true);
        assert.ok(doc.querySelectorAll('.row').length >= 20);
    });

    test('search filters by title, Thai keyword and code, and hides empty groups', () => {
        const win = loadIndexDom();
        const doc = win.document;
        type(win, 'งู');
        assert.deepEqual(visibleTitles(doc), ['Antivenom Standing Order']);
        assert.equal(doc.querySelector('[aria-labelledby="g-active"]').hidden, true);
        assert.equal(doc.querySelector('[aria-labelledby="g-proto"]').hidden, false);

        type(win, 't3');
        assert.deepEqual(visibleTitles(doc), ['Electrolyte & Acid-Base Hub']);

        type(win, 'stroke');
        assert.deepEqual(visibleTitles(doc).sort(), ['NIHSS Score Sheet', 'rt-PA Stroke FAST TRACK']);
    });

    test('a search with no match shows the empty state; clearing restores every row and count', () => {
        const win = loadIndexDom();
        const doc = win.document;
        const total = doc.querySelectorAll('.row').length;
        type(win, 'zzzz');
        assert.equal(doc.getElementById('hub-empty').hidden, false);
        const input = type(win, '');
        assert.equal(doc.getElementById('hub-empty').hidden, true);
        assert.equal(visibleTitles(doc).length, total);
        input.value = 'pe';
        input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.equal(input.value, '');
        assert.equal(visibleTitles(doc).length, total);
    });

    test('Enter in search opens the first visible row', () => {
        const win = loadIndexDom();
        const input = type(win, 'heparin');
        let opened = null;
        win.document.querySelector('.row[data-key="heparin"] .row-link').addEventListener('click', () => { opened = 'heparin'; });
        input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
        assert.equal(opened, 'heparin');
    });

    test('search sits behind the top-bar magnifier: hidden at rest, the button opens and closes it', () => {
        const win = loadIndexDom({ pointerFine: true });
        const doc = win.document;
        const find = doc.getElementById('hub-find');
        const btn = doc.getElementById('hub-search-btn');
        const input = doc.getElementById('hub-search');
        assert.ok(doc.querySelector('.bar #hub-search-btn svg'), 'magnifier icon in the top bar');
        assert.equal(find.hidden, true);
        assert.notEqual(doc.activeElement, input, 'no autofocus on load');
        btn.click();
        assert.equal(find.hidden, false);
        assert.equal(btn.getAttribute('aria-expanded'), 'true');
        assert.equal(doc.activeElement, input);
        type(win, 'pe');
        btn.click();
        assert.equal(find.hidden, true);
        assert.equal(input.value, '');
        assert.equal(btn.getAttribute('aria-expanded'), 'false');
        assert.equal(doc.querySelectorAll('.item[hidden]').length, 0, 'closing restores every row');
    });

    test('typing anywhere opens search: "/" opens it empty, a letter opens it with that letter', () => {
        const win = loadIndexDom();
        const doc = win.document;
        const input = doc.getElementById('hub-search');
        doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true }));
        assert.equal(doc.getElementById('hub-find').hidden, false);
        assert.equal(input.value, '');
        input.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        assert.equal(doc.getElementById('hub-find').hidden, true);

        doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
        assert.equal(input.value, 'h');
        doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true, cancelable: true }));
        assert.equal(input.value, 'h', 'shortcuts with modifiers are ignored');
    });

    test('recent shows the items alone, with no visible label, and all UI text is English', () => {
        const doc = loadIndexDom({ storage: { 'er-hub-recent': JSON.stringify(['pe']) } }).document;
        const recent = doc.getElementById('recent');
        assert.equal(recent.textContent.trim(), 'Massive PE Fibrinolysis');
        const visibleText = [...doc.querySelectorAll('body *')]
            .filter(el => !el.closest('script, style'))
            .map(el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''))
            .join(' ');
        assert.equal(/[\u0E00-\u0E7F]/.test(visibleText), false, 'no Thai text in the UI');
    });

    test('the search field has an accessible name and the version groups are labelled', () => {
        const doc = loadIndexDom().document;
        assert.ok(doc.querySelector('label[for="hub-search"]'));
        doc.querySelectorAll('.ver').forEach(g => assert.ok(g.getAttribute('aria-label')));
        doc.querySelectorAll('.ver-btn').forEach(a => assert.ok(a.getAttribute('aria-label')));
    });

    test('the old 3D flip and tilt machinery is gone', () => {
        const html = fs.readFileSync(INDEX_PATH, 'utf8');
        ['flip-card-container', 'version-flip-btn', 'prototype-toggle', 'MAX_TILT'].forEach(s =>
            assert.equal(html.includes(s), false, `${s} should be removed`));
    });
});
