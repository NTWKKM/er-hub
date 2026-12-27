// @vitest-environment jsdom
/**
 * Portal register: every order and tool one click away, remembered V1/V2, recent items, search.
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
  test('every page is reachable from the register: active list first, prototypes apart at the foot', async () => {
    const w = await load('/');
    const groups = [...w.document.querySelectorAll('.group')];
    assert.equal(groups.length, 2);
    assert.ok(groups[1].classList.contains('group--proto'));
    assert.match(groups[1].textContent, /Check against the source guideline/);
    const reachable = new Set();
    rows(w).forEach((r) => {
      reachable.add(r.querySelector('.row-link').getAttribute('href'));
      r.querySelectorAll('.ver-btn').forEach((b) => reachable.add(b.dataset.ver));
    });
    const targets = PORTAL_GROUPS.flatMap((g) => g.items.flatMap((i) => [i.v1, i.v2].filter(Boolean)));
    targets.forEach((t) => assert.ok(ROUTES.some((r) => r.path === t), t));
    assert.equal(rows(w).length, 20);
    assert.deepEqual(groups.map((g) => g.querySelector('.group-count').textContent), ['10', '10']);
  });

  test('V1/V2: V1 by default, a choice is remembered and survives a reload; choosing opens nothing', async () => {
    let w = await load('/');
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa');
    click(key(w, 'rtpa').querySelector('.ver-btn[data-ver="v2"]'));
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa-v2');
    assert.equal(key(w, 'rtpa').querySelector('.ver-btn[data-ver="v2"]').getAttribute('aria-pressed'), 'true');
    assert.equal($(w, 'recent').hidden, true, 'choosing a version records nothing');
    w = await load('/', { storage: { 'er-hub-ver-rtpa': 'v2' } });
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa-v2');
    w = await load('/', { storage: { 'er-hub-ver-rtpa': 'bogus' } });
    assert.equal(hrefOf(w, 'rtpa'), '#/orders/rtpa');
  });

  test('recent: the last four opened, newest first, unknown or corrupt entries ignored', async () => {
    let w = await load('/', { storage: { 'er-hub-recent': JSON.stringify(['pe', 'rtpa', 'bogus', 'toString', 'drip', 'tb', 'burn']), 'er-hub-ver-rtpa': 'v2' } });
    const links = [...$(w, 'recent').querySelectorAll('.recent-link')];
    assert.deepEqual(links.map((a) => a.dataset.key), ['pe', 'rtpa', 'drip', 'tb']);
    assert.equal(links[1].getAttribute('href').replace(/^#/, ''), '/orders/rtpa-v2');
    assert.match(links[1].textContent, /V2$/);
    w = await load('/', { storage: { 'er-hub-recent': '{not json' } });
    assert.equal($(w, 'recent').hidden, true);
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
    assert.equal(shown().length, 20);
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

  test('category filter pills filter orders and tools while keeping prototype section separated', async () => {
    const w = await load('/');
    const pills = [...w.document.querySelectorAll('.filter-pill')];
    assert.equal(pills.length, 3);
    assert.equal(pills[0].getAttribute('aria-pressed'), 'true');
    const shown = () => rows(w).filter((r) => !r.closest('.item').hidden).map((r) => r.dataset.key);

    // Standing Orders only (8 orders: 2 active + 6 prototype)
    click(pills[1]);
    assert.equal(pills[1].getAttribute('aria-pressed'), 'true');
    assert.equal(shown().length, 8);
    assert.deepEqual(
      [...w.document.querySelectorAll('.group')].map((g) => g.querySelector('.group-count').textContent),
      ['2', '6']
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
    assert.equal(shown().length, 20);
  });

  test('hide prototypes toggle hides prototype group and reset clears active filter and query', async () => {
    const w = await load('/');
    const protoGroup = w.document.querySelector('.group--proto');
    const hideBtn = $(w, 'hub-hide-proto');
    const resetBtn = $(w, 'hub-reset-filter');

    // Default: prototypes visible, reset hidden
    assert.equal(hideBtn.getAttribute('aria-pressed'), 'false');
    assert.equal(protoGroup.hidden, false);
    assert.equal(resetBtn.hidden, true);

    // Toggle Hide prototypes
    click(hideBtn);
    assert.equal(hideBtn.getAttribute('aria-pressed'), 'true');
    assert.equal(protoGroup.hidden, true);
    click(hideBtn);
    assert.equal(protoGroup.hidden, false);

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

  test('Enter skips hidden prototype matches when hideProto is active and navigates when shown', async () => {
    const w = await load('/');
    click($(w, 'hub-hide-proto'));
    click($(w, 'hub-search-btn'));
    setValue($(w, 'hub-search'), 'anaphylaxis');
    press(w, $(w, 'hub-search'), 'Enter');
    assert.equal(w.localStorage.getItem('er-hub-recent'), null, 'hidden prototype must not be navigated via Enter');
    assert.equal($(w, 'hub-empty').hidden, false, 'empty state shown when only hidden prototypes match');

    click($(w, 'hub-hide-proto'));
    assert.equal($(w, 'hub-empty').hidden, true);
    press(w, $(w, 'hub-search'), 'Enter');
    assert.deepEqual(JSON.parse(w.localStorage.getItem('er-hub-recent')), ['anaphylaxis']);
  });
});
