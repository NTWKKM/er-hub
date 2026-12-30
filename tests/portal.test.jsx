// @vitest-environment jsdom
/**
 * Portal register: every order and tool one click away, remembered V1/V2, domain badges, top-bar filters, search.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { loadSync, unload, $, click, setValue } from './helpers/page.jsx';
import { Portal } from '../src/pages/Portal.jsx';

const load = async (path, opts) => loadSync(Portal, path, opts);
import { PORTAL_GROUPS, ROUTES } from '../src/route-table.js';

afterAll(unload);
const rows = (w) => [...w.document.querySelectorAll('.row[data-key]')];
const key = (w, k) => w.document.querySelector(`.row[data-key="${k}"]`);
const hrefOf = (w, k) => '#' + key(w, k).querySelector('.row-link').getAttribute('href').replace(/^#/, '');
const press = (w, el, k) => act(() => { el.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); });

describe('Portal', () => {
  test('every page is reachable from the register: active list first, prototypes collapsed behind disclosure at the foot', async () => {
    const w = await load('/');
    const groups = [...w.document.querySelectorAll('.group')];
    assert.equal(groups.length, 2);
    assert.ok(groups[1].classList.contains('group--proto'));
    assert.equal(groups[1].hidden, true, 'prototypes collapsed by default at rest');
    assert.equal($(w, 'hub-hide-proto').getAttribute('aria-expanded'), 'false');
    assert.match($(w, 'hub-hide-proto').textContent, /Show prototypes \(10\)/);
    click($(w, 'hub-hide-proto'));
    assert.equal(groups[1].hidden, false, 'disclosure expands prototypes');
    assert.match(groups[1].textContent, /Check against the source guideline/);
    const reachable = new Set();
    rows(w).forEach((r) => {
      reachable.add(r.querySelector('.row-link').getAttribute('href'));
      r.querySelectorAll('.ver-btn').forEach((b) => reachable.add(b.dataset.ver));
    });
    const targets = PORTAL_GROUPS.flatMap((g) => g.items.flatMap((i) => [i.v1, i.v2].filter(Boolean)));
    targets.forEach((t) => assert.ok(ROUTES.some((r) => r.path === t), t));
    assert.equal(rows(w).length, 22);
    assert.deepEqual(groups.map((g) => g.querySelector('.group-count').textContent), ['12', '10']);
    assert.deepEqual(
      [...groups[0].querySelectorAll('.row[data-key]')].map((r) => r.dataset.key),
      ['rtpa', 'nstemi', 'drip', 'nihss', 'tb', 'electrolyte', 'burn', 'mgso4', 'homemed', 'score', 'severe-preeclampsia', 'preterm-labor']
    );
  });

  test('V1/V2: V1 by default, a choice is remembered and survives a reload; choosing opens nothing', async () => {
    let w = await load('/');
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa');
    click(key(w, 'rtpa').querySelector('.ver-btn[data-ver="v2"]'));
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa-v2');
    assert.equal(key(w, 'rtpa').querySelector('.ver-btn[data-ver="v2"]').getAttribute('aria-pressed'), 'true');
    assert.equal($(w, 'recent'), null, 'recent section removed');
    w = await load('/', { storage: { 'er-hub-ver-rtpa': 'v2' } });
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa-v2');
    w = await load('/', { storage: { 'er-hub-ver-rtpa': 'bogus' } });
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa');
  });

  test('recent section is absent and every row carries a valid clinical domain badge', async () => {
    const valid = new Set(['neuro', 'cardiac', 'pulm', 'resus', 'burn', 'nephro', 'ob', 'tox', 'doc']);
    const w = await load('/', { storage: { 'er-hub-recent': JSON.stringify(['pe', 'rtpa']) } });
    assert.equal($(w, 'recent'), null);
    assert.equal(w.document.querySelectorAll('.recent-link').length, 0);
    const allRows = rows(w);
    assert.equal(allRows.length, 22);
    allRows.forEach((r) => {
      const dom = r.dataset.domain;
      assert.ok(valid.has(dom), `invalid domain "${dom}" on ${r.dataset.key}`);
      assert.equal(r.querySelector('.row-icon').dataset.domain, dom);
    });
  });

  test('search behind the magnifier filters by title, Thai keyword and code, with an empty state', async () => {
    const w = await load('/');
    assert.equal($(w, 'hub-find').hidden, true);
    click($(w, 'hub-search-btn'));
    assert.equal($(w, 'hub-find').hidden, false);
    assert.equal($(w, 'hub-search-btn').getAttribute('aria-expanded'), 'true');
    const shown = () => rows(w).filter((r) => !r.closest('.item').hidden).map((r) => r.dataset.key);
    setValue($(w, 'hub-search'), 'งู');
    assert.deepEqual(shown(), ['antivenom']);
    setValue($(w, 'hub-search'), 't3');
    assert.deepEqual(shown(), ['electrolyte']);
    assert.equal(w.document.querySelector('#g-proto').closest('.group').hidden, true, 'an empty group hides');
    setValue($(w, 'hub-search'), 'zzzz');
    assert.equal($(w, 'hub-empty').hidden, false);
    setValue($(w, 'hub-search'), '');
    assert.equal(shown().length, 12, 'collapses back to active 12 when search clears');
    press(w, $(w, 'hub-search'), 'Escape');
    assert.equal($(w, 'hub-find').hidden, true);
  });

  test('typing anywhere opens search with that letter', async () => {
    const w = await load('/');
    press(w, w.document.body, 'h');
    await act(async () => { await new Promise((r) => setTimeout(r, 5)); });
    assert.equal($(w, 'hub-find').hidden, false);
    assert.equal($(w, 'hub-search').value, 'h');
  });

  test('uses one search trigger and opens search on Thai IME Process key', async () => {
    const w = await load('/');
    assert.equal(w.document.querySelectorAll('.hub-search-trigger').length, 0);
    assert.ok($(w, 'hub-search-btn'));
    assert.equal($(w, 'hub-find').hidden, true);
    press(w, w.document.body, 'Process');
    await act(async () => { await new Promise((r) => setTimeout(r, 5)); });
    assert.equal($(w, 'hub-find').hidden, false);
    assert.equal($(w, 'hub-search').value, '');
  });

  test('category filter pills live inside header.bar, hide while searching, and filter orders/tools', async () => {
    const w = await load('/');
    const bar = w.document.querySelector('header.bar');
    const filters = bar.querySelector('.hub-filters');
    assert.ok(filters, '.hub-filters sits inside header.bar');
    assert.equal(w.document.querySelectorAll('.hub-filters').length, 1);
    assert.equal(filters.hidden, false);
    const pills = [...filters.querySelectorAll('.filter-pill')];
    assert.equal(pills.length, 3);
    assert.equal(pills[0].getAttribute('aria-pressed'), 'true');
    assert.equal(pills[1].getAttribute('aria-label'), 'Standing Orders');
    assert.equal(pills[2].getAttribute('aria-label'), 'Clinical Tools');
    const shown = () => rows(w).filter((r) => !r.closest('.item').hidden).map((r) => r.dataset.key);

    // Collapsed by default: only active items visible, disclosure count tracks active filter
    click(pills[1]);
    assert.equal(shown().length, 4);
    assert.match($(w, 'hub-hide-proto').textContent, /Show prototypes \(6\)/);
    click($(w, 'hub-hide-proto'));
    assert.equal(shown().length, 10);
    assert.deepEqual(
      [...w.document.querySelectorAll('.group')].map((g) => g.querySelector('.group-count').textContent),
      ['4', '6']
    );

    // Clinical Tools only (12 tools: 8 active + 4 prototype)
    click(pills[2]);
    assert.equal(pills[2].getAttribute('aria-pressed'), 'true');
    assert.equal(shown().length, 12);
    assert.deepEqual(
      [...w.document.querySelectorAll('.group')].map((g) => g.querySelector('.group-count').textContent),
      ['8', '4']
    );

    // Back to All
    click(pills[0]);
    assert.equal(shown().length, 22);

    // Filters hide when searching (.bar.is-searching)
    click($(w, 'hub-search-btn'));
    assert.ok(bar.classList.contains('is-searching'));
    assert.equal(filters.hidden, true);
    press(w, $(w, 'hub-search'), 'Escape');
    assert.equal(bar.classList.contains('is-searching'), false);
    assert.equal(filters.hidden, false);
  });

  test('prototype disclosure toggles collapsed by default and reset clears active filter and query', async () => {
    const w = await load('/');
    const protoGroup = w.document.querySelector('.group--proto');
    const protoBtn = $(w, 'hub-hide-proto');
    const resetBtn = $(w, 'hub-reset-filter');

    // Default: prototypes collapsed, reset hidden
    assert.equal(protoBtn.getAttribute('aria-expanded'), 'false');
    assert.equal(protoGroup.hidden, true);
    assert.equal(resetBtn.hidden, true);

    // Toggle Show/Hide prototypes
    click(protoBtn);
    assert.equal(protoBtn.getAttribute('aria-expanded'), 'true');
    assert.equal(protoGroup.hidden, false);
    assert.match(protoBtn.textContent, /Hide prototypes/);
    click(protoBtn);
    assert.equal(protoGroup.hidden, true);
    assert.match(protoBtn.textContent, /Show prototypes \(10\)/);

    // Filter + query shows reset button, clicking resets both
    const pills = [...w.document.querySelectorAll('.filter-pill')];
    click(pills[1]); // Standing Orders
    click($(w, 'hub-search-btn'));
    setValue($(w, 'hub-search'), 'rtpa');
    assert.equal(resetBtn.hidden, false);
    click(resetBtn);
    assert.equal(pills[0].getAttribute('aria-pressed'), 'true');
    assert.equal($(w, 'hub-search').value, '');
    assert.equal(resetBtn.hidden, true);
  });

  test('search still finds and navigates to prototypes while collapsed by default', async () => {
    const w = await load('/');
    assert.equal(w.document.querySelector('.group--proto').hidden, true);
    click($(w, 'hub-search-btn'));
    setValue($(w, 'hub-search'), 'anaphylaxis');
    assert.equal(w.document.querySelector('.group--proto').hidden, false);
    assert.equal($(w, 'hub-empty').hidden, true);
    press(w, $(w, 'hub-search'), 'Enter');
    assert.equal(w.localStorage.getItem('er-hub-recent'), null);
  });
});
