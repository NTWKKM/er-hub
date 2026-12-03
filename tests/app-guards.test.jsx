// @vitest-environment jsdom
/**
 * App-wide guards on the rendered React pages: every route renders, every visible form control
 * has an accessible name (WCAG 1.3.1 / 4.1.2), and the standing orders never block with alert().
 */
import { test, describe, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, unload, flush } from './helpers/page.jsx';
import { ROUTES } from '../src/route-table.js';
import { PAGE_LOADERS } from '../src/pages/loaders.js';

afterAll(unload);

const CONTROLS = 'input:not([type=hidden]):not([type=radio]):not([type=checkbox]):not([type=button]):not([type=submit]),select,textarea';

/** Visible naming text of a label-like element, ignoring the control itself. */
function nameText(node, control) {
    // The referenced node may itself be the naming image (aria-labelledby → <img alt>)
    if (node !== control && node.matches('img[alt]')) return node.getAttribute('alt').trim();
    const clone = node.cloneNode(true);
    clone.querySelectorAll('input,select,textarea,script,style').forEach(n => n.remove());
    const own = clone.textContent.trim();
    if (own) return own;
    // A label may be named only through an image or aria-label inside it
    return [...node.querySelectorAll('[aria-label],img[alt]')]
        .filter(n => n !== control)
        .map(n => (n.getAttribute('aria-label') || n.getAttribute('alt') || '').trim())
        .join(' ').trim();
}

/** True when the control gets a non-empty name from a source that actually resolves. */
function hasAccessibleName(el, doc) {
    if ((el.getAttribute('aria-label') || '').trim()) return true;
    const labelledBy = (el.getAttribute('aria-labelledby') || '').trim();
    if (labelledBy) {
        const text = labelledBy.split(/\s+/).map(id => doc.getElementById(id)).filter(Boolean)
            .map(n => nameText(n, el)).join(' ').trim();
        if (text) return true;
    }
    const wrapping = el.closest('label');
    if (wrapping && nameText(wrapping, el)) return true;
    if (el.id) {
        for (const lbl of doc.querySelectorAll('label[for]')) {
            if (lbl.getAttribute('for') === el.id && nameText(lbl, el)) return true;
        }
    }
    return false;
}

function unlabelled(doc) {
    return [...doc.querySelectorAll(CONTROLS)]
        .filter(el => !hasAccessibleName(el, doc))
        .map(el => el.id || el.getAttribute('data-key') || el.outerHTML.slice(0, 60));
}

describe('accessible-name rule fixtures', () => {
    const check = (html) => { const d = document.implementation.createHTMLDocument(''); d.body.innerHTML = html; return unlabelled(d); };
    test('rejects a dangling aria-labelledby reference', () => {
        assert.deepEqual(check('<input id="a" aria-labelledby="missing">'), ['a']);
    });
    test('rejects aria-labelledby that resolves to an empty element', () => {
        assert.deepEqual(check('<span id="t"> </span><input id="a" aria-labelledby="t">'), ['a']);
    });
    test('rejects an empty label[for] and an empty wrapping label', () => {
        assert.deepEqual(check('<label for="a"></label><input id="a"><label><input id="b"></label>'), ['a', 'b']);
    });
    test('accepts valid label[for], wrapping label, aria-label, and aria-labelledby', () => {
        assert.deepEqual(check(
            '<label for="a">Weight</label><input id="a">' +
            '<label>Age <input id="b"></label>' +
            '<input id="c" aria-label="HN">' +
            '<span id="t">Creatinine</span><input id="d" aria-labelledby="t">' +
            '<img id="i" alt="Height" src="x.png"><input id="e" aria-labelledby="i">'
        ), []);
    });
});

function duplicateIds(doc) {
    const seen = new Set();
    const dups = new Set();
    for (const el of doc.querySelectorAll('[id]')) {
        if (!el.id) continue;
        if (seen.has(el.id)) dups.add(el.id);
        seen.add(el.id);
    }
    return [...dups];
}

function brokenRelativeLinks(doc) {
    return [...doc.querySelectorAll('a[href]')]
        .map((a) => a.getAttribute('href'))
        .filter((h) => /^\.\.\//.test(h));
}

describe('every route', () => {
  test('the route table and the page loaders list the same pages', () => {
    assert.deepEqual(ROUTES.map((r) => r.path).sort(), Object.keys(PAGE_LOADERS).sort());
  });
  for (const r of ROUTES) {
    test(`${r.path}: renders without errors, every form control labelled, unique ids, no ../ links`, async () => {
      const errors = [];
      const onError = (e) => errors.push(e.error || e.message);
      window.addEventListener('error', onError);
      const origError = console.error;
      console.error = (...a) => { errors.push(a.join(' ')); };
      try {
        const w = await load(r.legacy);
        await flush(20);
        assert.ok(w.document.querySelector('#root').children.length > 0, 'page rendered');
        assert.deepEqual(unlabelled(w.document), []);
        assert.deepEqual(duplicateIds(w.document), []);
        assert.deepEqual(brokenRelativeLinks(w.document), []);
      } finally {
        console.error = origError;
        window.removeEventListener('error', onError);
      }
      assert.deepEqual(errors, []);
    });
  }
});

describe('standing orders', () => {
  test('use non-blocking validation, never alert()', () => {
    const dir = path.join(__dirname, '..', 'src', 'pages', 'orders');
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => /\.jsx?$/.test(f));
    const offenders = files.filter((f) => /\balert\(/.test(fs.readFileSync(path.join(dir, f), 'utf8')));
    assert.deepEqual(offenders, []);
  });
});
