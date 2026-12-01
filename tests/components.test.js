const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { ED_COMPONENTS } = require('../shared/components.js');

describe('ED_COMPONENTS.fmtDate', () => {
  test('formats a known date correctly (Thai locale)', () => {
    const d = new Date(2026, 0, 15); // Jan 15, 2026
    const result = ED_COMPONENTS.fmtDate(d);
    assert.ok(result.includes('15'));
    assert.ok(result.includes('2569')); // Thai year 2026 + 543 = 2569
  });

  test('returns "..." for null/undefined', () => {
    assert.equal(ED_COMPONENTS.fmtDate(null), '...');
    assert.equal(ED_COMPONENTS.fmtDate(undefined), '...');
  });
});

describe('ED_COMPONENTS.fmtTime', () => {
  test('formats a known time with Thai น. suffix', () => {
    const d = new Date(2026, 0, 15, 9, 30);
    const result = ED_COMPONENTS.fmtTime(d);
    assert.ok(result.includes('09'));
    assert.ok(result.includes('30'));
    assert.ok(result.includes('น.'));
  });

  test('returns "..." for null', () => {
    assert.equal(ED_COMPONENTS.fmtTime(null), '...');
  });
});

describe('ED_COMPONENTS.parseTitle', () => {
  test('correctly parses and truncates NSTEMI title', () => {
    const title = 'NSTEMI Standing Order — MNRH-ED Guideline: ESC 2023 NSTEMI Guidelines | Anticoag: 2025 ACC/AHA ACS | eGFR: CKD-EPI 2021 | Version 2.1.1';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleFull, title);
    assert.equal(parsed.titleShort, 'NSTEMI V2.1.1');
  });

  test('correctly parses and truncates rt-PA Stroke title', () => {
    const title = 'rt-PA Stroke FAST TRACK — MNRH-ED Guideline: Thai Stroke Society 2020 | Version 2.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'rt-PA Stroke V2.0');
  });

  test('correctly parses and truncates STEMI title', () => {
    const title = 'STEMI Standing Order — MNRH-ED Guideline: Thai ACS 2020 (rev. Dec 2022) | Version 1.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'STEMI V1.0');
  });

  test('correctly parses and truncates Massive PE title', () => {
    const title = 'Massive PE Fibrinolysis — MNRH-ED Guideline: ESC 2019 PE Guidelines (rev. Dec 2022) | Version 1.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'Massive PE V1.0');
  });

  test('correctly parses and truncates Heparin title', () => {
    const title = 'Heparin Protocol — MNRH-ED Guideline: Siriraj Heparin Guideline (Modified) | Version 1.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'Heparin V1.0');
  });

  test('correctly parses and truncates Antivenom title', () => {
    const title = 'Antivenom Standing Order — MNRH-ED Guideline: MNRH Antivenom Guideline | Version 1.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'Antivenom V1.0');
  });

  test('correctly parses and truncates Sedation title', () => {
    const title = 'Post-Intubation Sedation — MNRH-ED Guideline: ER Standing Order for Sedation | Version 1.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'Sedation V1.0');
  });

  test('correctly parses and truncates Drip Calculator title', () => {
    const title = 'IV Infusion Drip Calculator — MNRH-ED Clinical Tool | Version 1.0';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleShort, 'Drip Calc V1.0');
  });

  test('returns original title if no em-dash is present', () => {
    const title = 'Some Other Title';
    const parsed = ED_COMPONENTS.parseTitle(title);
    assert.equal(parsed.titleFull, title);
    assert.equal(parsed.titleShort, title);
  });
});

describe('ED_COMPONENTS.splitTitle', () => {
  test('name and source line, without the MNRH-ED prefix or pipes', () => {
    assert.deepEqual(
      ED_COMPONENTS.splitTitle('NSTEMI Standing Order — MNRH-ED Guideline: ESC 2023 NSTEMI Guidelines \u00A0|\u00A0 eGFR: CKD-EPI 2021 \u00A0|\u00A0 Version 2.1.2'),
      { name: 'NSTEMI Standing Order', detail: 'ESC 2023 NSTEMI Guidelines, eGFR: CKD-EPI 2021, Version 2.1.2' });
    assert.deepEqual(ED_COMPONENTS.splitTitle('Urgent Clinic Home Medication — MNRH-ED | v1.0'), { name: 'Urgent Clinic Home Medication', detail: 'v1.0' });
    assert.deepEqual(ED_COMPONENTS.splitTitle('Clinical Score & Risk Hub'), { name: 'Clinical Score & Risk Hub', detail: '' });
  });

  test('a V2 order does not repeat its version in the short title', () => {
    assert.equal(ED_COMPONENTS.parseTitle('NSTEMI Standing Order V2 — ACC/AHA ACS 2025 | Version 2.1.2').titleShort, 'NSTEMI V2');
  });
});

describe('ED_COMPONENTS.injectNavBar', () => {
  test('injects top-nav, logo, title, and nav-ver-display with online indicator', () => {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<!DOCTYPE html><html><body><div id="main-content"></div></body></html>');
    global.document = dom.window.document;
    global.window = dom.window;
    Object.defineProperty(dom.window.navigator, 'onLine', { value: true, configurable: true });
    global.navigator = dom.window.navigator;
    global.localStorage = { getItem: () => 'v52 · 19/08/2569', setItem: () => {} };

    ED_COMPONENTS.injectNavBar('../index.html', '../docs/logo.png', 'Test Title — Detail | Version 1.0', 'Test V1.0');

    const nav = document.querySelector('header.top-nav');
    assert.ok(nav, 'Top nav element should be injected');

    const homeLink = nav.querySelector('.nav-home');
    assert.equal(homeLink.getAttribute('href'), '../index.html');

    const verDisplay = nav.querySelector('#nav-ver-display');
    assert.ok(verDisplay, '#nav-ver-display should exist');
    assert.equal(verDisplay.getAttribute('style'), null, 'the bar is styled by shared/ui/top-bar.css, not inline');

    assert.equal(homeLink.textContent, 'MNRH-ED Hub');
    assert.equal(nav.querySelectorAll('h1').length, 1, 'the page name is the h1');
    assert.equal(nav.querySelector('.nav-title-full').textContent, 'Test Title');
    assert.equal(nav.querySelector('.nav-title-short').textContent, 'Test V1.0');
    assert.equal(nav.querySelector('.nav-detail').textContent, 'Detail, Version 1.0');

    const verText = nav.querySelector('#nav-ver-text');
    assert.ok(verText, '#nav-ver-text should exist');
    assert.equal(verText.textContent, 'v52 · 19/08/2569');

    const statusDot = nav.querySelector('#online-status');
    assert.ok(statusDot, '#online-status should exist');
    assert.equal(statusDot.textContent, 'Online');
    assert.equal(statusDot.getAttribute('aria-label'), 'Online');

    const skipLink = document.querySelector('a.skip-link');
    assert.ok(skipLink, '.skip-link element should exist');
    assert.equal(skipLink.getAttribute('href'), '#main-content');
    assert.equal(skipLink.textContent, 'Skip to content');

    const skipStyle = document.querySelector('#ed-skip-link-style');
    assert.ok(skipStyle, '#ed-skip-link-style should exist');
    assert.ok(skipStyle.textContent.includes('position: absolute'), 'skip-link style should have absolute positioning');
    assert.ok(skipStyle.textContent.includes('@media print'), 'skip-link style should include @media print');
  });
});

describe('Top bar V1/V2 switch', () => {
  function open(url, title, confirmResult) {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<!DOCTYPE html><html><body><input id="hn"><input type="checkbox" id="c" checked><div class="container"><button role="radio" aria-checked="true" id="r1"></button><button role="radio" aria-checked="false" id="r2"></button></div></body></html>', { url });
    const store = {};
    const asked = [];
    global.document = dom.window.document;
    global.window = dom.window;
    global.localStorage = { getItem: () => null, setItem: (k, v) => { store[k] = v; } };
    dom.window.confirm = (m) => { asked.push(m); return confirmResult; };
    ED_COMPONENTS.injectNavBar(undefined, undefined, title);
    const click = (ver) => {
      const ev = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true });
      const a = dom.window.document.querySelector(`.nav-switch-link[data-ver="${ver}"]`);
      a.addEventListener('click', e => { ev.blocked = e.defaultPrevented; e.preventDefault(); }, { once: true });
      a.dispatchEvent(ev);
      return ev.blocked;
    };
    return { dom, doc: dom.window.document, store, asked, click };
  }

  test('all eight V1/V2 pages get the switch, others do not', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const links = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').match(/data-href="[^"]+"/g).map(s => s.slice(11, -1));
    assert.equal(links.length, 8);
    links.forEach(h => assert.equal(ED_COMPONENTS.pageVersions('/' + h).current, h.includes('-v2') ? 'v2' : 'v1', h));
    ['/orders/stemi.html', '/orders/pe.html', '/tools/tb-calculator.html', '/index.html'].forEach(h => assert.equal(ED_COMPONENTS.pageVersions(h), null));
  });

  test('marks the open version, links the other, and drops V2 from the name', () => {
    const { doc } = open('http://localhost/orders/nstemi-v2.html', 'NSTEMI Standing Order V2 — ACC/AHA ACS 2025 | Version 2.1.2');
    assert.equal(doc.querySelector('.nav-switch [aria-current]').textContent, 'V2');
    assert.equal(doc.querySelector('.nav-switch-link[data-ver="v1"]').getAttribute('href'), 'nstemi.html');
    assert.equal(doc.querySelector('.nav-title-full').textContent, 'NSTEMI Standing Order');
    assert.equal(doc.querySelector('.nav-title-short').textContent, 'NSTEMI');
  });

  test('an untouched form switches at once and the portal remembers it', () => {
    const p = open('http://localhost/orders/rtpa.html', 'rt-PA', false);
    assert.equal(p.click('v2'), false);
    assert.deepEqual(p.asked, []);
    assert.equal(p.store['er-hub-ver-rtpa'], 'v2');
  });

  test('entered data asks first; cancelling stays and remembers nothing', () => {
    const p = open('http://localhost/orders/rtpa.html', 'rt-PA', false);
    p.doc.getElementById('hn').value = '123';
    p.doc.getElementById('hn').dispatchEvent(new p.dom.window.Event('input', { bubbles: true }));
    assert.equal(p.click('v2'), true);
    assert.equal(p.asked.length, 1);
    assert.equal(p.store['er-hub-ver-rtpa'], undefined);
    p.doc.getElementById('hn').value = '';
    assert.equal(p.click('v2'), false, 'cleared form switches without asking');
  });

  test('a custom radio (rt-PA V1 dose button) counts as entered data until it is reset', () => {
    const p = open('http://localhost/orders/rtpa.html', 'rt-PA', false);
    const set = (a, b) => ['r1', 'r2'].forEach((id, i) => p.doc.getElementById(id).setAttribute('aria-checked', String([a, b][i])));
    set(false, true);
    assert.equal(p.click('v2'), true);
    set(true, false);
    assert.equal(p.click('v2'), false);
  });
});

describe('Top bar details', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const read = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p), 'utf8');

  test('the skip link has a focusable target on a page without #main-content', () => {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<!DOCTYPE html><html><body><div class="sheet"></div></body></html>', { url: 'http://localhost/tools/nihss.html' });
    global.document = dom.window.document;
    global.window = dom.window;
    global.localStorage = { getItem: () => null, setItem: () => {} };
    ED_COMPONENTS.injectNavBar(undefined, undefined, 'NIHSS');
    const target = document.querySelector(document.querySelector('.skip-link').getAttribute('href'));
    assert.ok(target.classList.contains('sheet'));
    assert.equal(target.getAttribute('tabindex'), '-1');
  });

  test('NIHSS keeps its heading and home link when the bar is not inserted', () => {
    ['nihss', 'nihss-v2'].forEach(f => {
      const html = read('tools', f + '.html');
      assert.match(html, /@media screen \{ body:has\(> \.top-nav\) :is\(\.title-bar, \.toolbar-left\) \{ display: none; \} \}/, f);
      assert.match(html, /<div class="toolbar-left">\s*<a href="\.\.\/index\.html">/, f);
    });
  });

  test('every page with the injected bar has a skip target', () => {
    ['orders', 'tools'].forEach(dir => fs.readdirSync(path.join(__dirname, '..', dir)).filter(f => f.endsWith('.html')).forEach(f =>
      assert.match(read(dir, f), /id="main-content"|<main|class="(container|sheet)[ "]/, `${dir}/${f}`)));
  });

  test('the guideline source stays on narrow screens where the page heading used to show it', () => {
    ['mgso4-calculator', 'burn-manager', 'abx-renal-dosing', 'resus-timer'].forEach(f => assert.match(read('tools', f + '.html'), /<body[^>]* data-bar-source>/, f));
    assert.ok(read('shared', 'ui', 'top-bar.css').includes('[data-bar-source] .nav-detail { display: block; }'));
  });
});

describe('ED_COMPONENTS.injectStrokeHeader', () => {
  test('injects stroke header with authentic Base64 logo, decoding="sync", and loading="eager"', () => {
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<!DOCTYPE html><html><body><div id="stroke-header-target"></div></body></html>');
    global.document = dom.window.document;
    global.window = dom.window;

    assert.ok(ED_COMPONENTS.MNRH_LOGO_BASE64, 'MNRH_LOGO_BASE64 must be defined');
    assert.ok(ED_COMPONENTS.MNRH_LOGO_BASE64.startsWith('data:image/png;base64,'), 'MNRH_LOGO_BASE64 must be a PNG data URI');

    ED_COMPONENTS.injectStrokeHeader('stroke-header-target', 'Alteplase');
    const el = document.getElementById('stroke-header-target');
    assert.ok(el, 'Container should exist');
    const img = el.querySelector('img.stroke-print-logo');
    assert.ok(img, 'Must contain stroke-print-logo img element');
    assert.ok(img.getAttribute('src').startsWith('data:image/png;base64,'), 'Logo img src must be Base64 data URI');
    assert.equal(img.getAttribute('decoding'), 'sync', 'Image decoding must be sync for print readiness');
    assert.equal(img.getAttribute('loading'), 'eager', 'Image loading must be eager');
    assert.ok(img.getAttribute('onerror').includes('Logo_of_Maharat_Nakhon_Ratchasima-removebg-preview.png'), 'Must have fallback onerror');
    assert.equal(img.getAttribute('data-fallback'), '../docs/Logo_of_Maharat_Nakhon_Ratchasima-removebg-preview.png', 'Must have data-fallback');
    assert.ok(el.textContent.includes('Standing order for Alteplase Stroke fast track'), 'Must have correct drug title');
  });
});