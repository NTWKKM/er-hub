/**
 * STEMI repeat-SK hard stop must retract an earlier order, so raw Ctrl+P cannot print a stale SK sheet.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function loadHtmlDom(relPath) {
    const filePath = path.join(__dirname, '..', relPath);
    const dir = path.dirname(filePath);
    const html = fs.readFileSync(filePath, 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
        const p = path.resolve(dir, src);
        return fs.existsSync(p) ? '<script>' + fs.readFileSync(p, 'utf8') + '</script>' : m;
    });
    const dom = new JSDOM(html, { url: 'file://' + filePath, runScripts: 'dangerously' });
    dom.window.scrollTo = () => {};
    dom.window.print = () => {};
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    return dom.window;
}

test('orders/stemi.html: checking prior SK after an SK order retracts the earlier order', () => {
    const win = loadHtmlDom('orders/stemi.html');
    const doc = win.document;
    const form = doc.getElementById('stemi-form');
    const rc = doc.getElementById('results-container');
    const submit = () => form.dispatchEvent(new win.Event('submit', { cancelable: true }));

    doc.getElementById('hn').value = '5550010';
    doc.getElementById('weight').value = '70';
    doc.getElementById('age').value = '60';
    doc.querySelector('input[name="fibrinolytic"][value="sk"]').checked = true;
    submit();
    assert.equal(rc.classList.contains('hidden'), false, 'valid SK order renders');

    doc.getElementById('prior-sk').checked = true;
    submit();
    assert.equal(rc.classList.contains('hidden'), true, 'repeat-SK rejection hides the earlier SK order');
    assert.ok(doc.querySelector('.clinical-warning'), 'hard stop shows its banner');

    doc.querySelector('input[name="fibrinolytic"][value="tnk"]').checked = true;
    submit();
    assert.equal(rc.classList.contains('hidden'), false, 'corrected TNK order renders');
    assert.equal(doc.querySelector('.clinical-warning'), null, 'corrected order clears the earlier banner');
});
