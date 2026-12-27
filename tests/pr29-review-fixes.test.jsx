// @vitest-environment jsdom
/**
 * Regression tests for PR 29 review findings:
 * - RouteErrorBoundary recovery (portal link + reload)
 * - PageShell SkipLink independent of barTitle
 * - UpdateToast listener dedup/cleanup, per-tab opt-in reload, and activation failure retry
 * - Legacy #/rtpa redirect and safe legacy cache cleanup
 * - Sedation Print path rejects empty / whitespace-only HN
 */
import { describe, test, vi, beforeEach, afterEach, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { RouteErrorBoundary } from '../src/App.jsx';
import { PageShell } from '../src/components/PageShell.jsx';
import { resolveLegacyOrderSlug, cleanupLegacyCaches } from '../src/lib/legacyBoot.js';
import { load, unload, $, set, click } from './helpers/page.jsx';

const swMock = vi.hoisted(() => ({
  options: null,
  needRefresh: false,
  updateServiceWorker: vi.fn(() => Promise.resolve()),
}));

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW(options) {
    swMock.options = options;
    return {
      needRefresh: [swMock.needRefresh, vi.fn()],
      offlineReady: [false, vi.fn()],
      updateServiceWorker: swMock.updateServiceWorker,
    };
  },
}));

import { UpdateToast } from '../src/components/UpdateToast.jsx';

afterAll(unload);

describe('RouteErrorBoundary', () => {
  let host;
  let root;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  test('catches lazy route failure and offers portal link and reload recovery', () => {
    const Boom = () => { throw new Error('ChunkLoadError'); };
    const origError = console.error;
    console.error = () => {};
    try {
      act(() => {
        root.render(
          <MemoryRouter initialEntries={['/orders/sedation']}>
            <RouteErrorBoundary>
              <Boom />
            </RouteErrorBoundary>
          </MemoryRouter>,
        );
      });
    } finally {
      console.error = origError;
    }

    const alertEl = host.querySelector('[role="alert"]');
    assert.ok(alertEl, 'renders alert recovery UI');
    const portalLink = alertEl.querySelector('a[href="/"]');
    assert.ok(portalLink, 'renders link back to portal');
    const reloadBtn = alertEl.querySelector('button');
    assert.ok(reloadBtn, 'renders reload button');
  });
});

describe('PageShell SkipLink', () => {
  let host;
  let root;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  test('renders SkipLink even when barTitle is omitted, while omitting TopBar', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <PageShell title="No Bar Page" sheets={[]}>
            <main id="main-content">Hello</main>
          </PageShell>
        </MemoryRouter>,
      );
    });
    const skip = host.querySelector('a.skip-link');
    assert.ok(skip, 'SkipLink must render without barTitle');
    assert.equal(skip.getAttribute('href'), '#main-content');
    assert.equal(host.querySelector('.top-bar'), null, 'TopBar stays conditional on barTitle');
  });
});

describe('UpdateToast', () => {
  let host;
  let root;
  let origLocation;
  let reloadSpy;

  beforeEach(() => {
    vi.useFakeTimers();
    swMock.options = null;
    swMock.needRefresh = true;
    swMock.updateServiceWorker = vi.fn(() => Promise.resolve());
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    origLocation = window.location;
    reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...origLocation, reload: reloadSpy },
    });
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    Object.defineProperty(window, 'location', { configurable: true, value: origLocation });
    vi.useRealTimers();
  });

  test('deduplicates update checks across repeated onRegisteredSW calls and cleans up on unmount', () => {
    const update = vi.fn(() => Promise.resolve());
    const reg = { update };
    act(() => { root.render(<UpdateToast />); });
    act(() => {
      swMock.options.onRegisteredSW('/sw.js', reg);
      swMock.options.onRegisteredSW('/sw.js', reg);
    });

    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    assert.equal(update.mock.calls.length, 1, 'visibilitychange triggers one check, not duplicates');

    vi.advanceTimersByTime(60 * 60 * 1000);
    assert.equal(update.mock.calls.length, 2, 'hourly interval triggers one check');

    act(() => { root.unmount(); });
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(60 * 60 * 1000);
    assert.equal(update.mock.calls.length, 2, 'listeners and interval are removed after unmount');
  });

  test('does not reload tab on external onNeedReload until this tab accepts Update', () => {
    act(() => { root.render(<UpdateToast />); });
    act(() => { swMock.options.onNeedReload(); });
    assert.equal(reloadSpy.mock.calls.length, 0, 'unaccepted tab must not auto-reload');

    const btn = host.querySelector('#sw-refresh-btn');
    act(() => { btn.click(); });
    assert.equal(reloadSpy.mock.calls.length, 1, 'reloads once after user accepts');
  });

  test('reloads once on onNeedReload after Update click, never on a fixed delay', () => {
    act(() => { root.render(<UpdateToast />); });
    const btn = host.querySelector('#sw-refresh-btn');
    act(() => { btn.click(); });
    assert.equal(swMock.updateServiceWorker.mock.calls.length, 1);

    vi.advanceTimersByTime(1500);
    assert.equal(reloadSpy.mock.calls.length, 0, 'no fixed-delay reload before controller takeover');

    act(() => { swMock.options.onNeedReload(); });
    act(() => { swMock.options.onNeedReload(); });
    assert.equal(reloadSpy.mock.calls.length, 1, 'single reload on takeover');
  });

  test('keeps page loaded and allows retry if activation fails or times out', async () => {
    swMock.updateServiceWorker = vi.fn(() => Promise.reject(new Error('activation failed')));
    act(() => { root.render(<UpdateToast />); });
    const btn = host.querySelector('#sw-refresh-btn');
    await act(async () => {
      btn.click();
      await Promise.resolve();
    });
    assert.equal(reloadSpy.mock.calls.length, 0, 'must not reload on activation failure');
    assert.equal(btn.disabled, false, 'button re-enabled for retry');
    assert.equal(btn.textContent, 'Update');
  });
});

describe('legacyBoot helpers', () => {
  test('resolveLegacyOrderSlug recognizes #/rtpa while keeping explicit valid ?order= ahead', () => {
    assert.equal(resolveLegacyOrderSlug('', '#/rtpa'), 'rtpa');
    assert.equal(resolveLegacyOrderSlug('', '#rtpa'), 'rtpa');
    assert.equal(resolveLegacyOrderSlug('', '#/rtpa-v2'), null);
    assert.equal(resolveLegacyOrderSlug('?order=heparin', '#/rtpa'), 'heparin');
    assert.equal(resolveLegacyOrderSlug('?order=unknown', '#/rtpa'), 'rtpa');
    assert.equal(resolveLegacyOrderSlug('?hn=12345', ''), 'rtpa');
    assert.equal(resolveLegacyOrderSlug('?weight=70', '#/'), 'rtpa');
    assert.equal(resolveLegacyOrderSlug('?hn=12345', '#/tools/drip-calculator'), null);
    assert.equal(resolveLegacyOrderSlug('?weight=70', '#/orders/nstemi'), null);
  });

  test('cleanupLegacyCaches preserves er-hub-v146 while legacy SW may still control a client', async () => {
    const deleted = [];
    const cachesApi = {
      keys: async () => ['er-hub-v146', 'er-hub-docs'],
      delete: async (k) => { deleted.push(k); return true; },
    };

    // No controller yet
    await cleanupLegacyCaches({ controller: null }, cachesApi);
    assert.deepEqual(deleted, []);

    // Legacy controller
    await cleanupLegacyCaches({ controller: { scriptURL: 'https://example.test/er-hub/service-worker.js' } }, cachesApi);
    assert.deepEqual(deleted, []);

    // New sw.js controller, but a legacy registration still exists
    await cleanupLegacyCaches({
      controller: { scriptURL: 'https://example.test/er-hub/sw.js' },
      getRegistrations: async () => [{ active: { scriptURL: 'https://example.test/er-hub/service-worker.js' } }],
    }, cachesApi);
    assert.deepEqual(deleted, []);

    // New sw.js controller and no legacy registration remaining
    await cleanupLegacyCaches({
      controller: { scriptURL: 'https://example.test/er-hub/sw.js' },
      getRegistrations: async () => [{ active: { scriptURL: 'https://example.test/er-hub/sw.js' } }],
    }, cachesApi);
    assert.deepEqual(deleted, ['er-hub-v146']);
  });
});

describe('Sedation HN validation on Print path', () => {
  test('rejects empty and whitespace-only HN before rendering or printing', async () => {
    const w = await load('orders/sedation.html');
    set(w, 'weight', '60');
    set(w, 'hn', '   ');
    click($(w, 'oab-print'));
    assert.equal(w.prints.length, 0, 'whitespace HN must not print');
    assert.ok($(w, 'results-container').classList.contains('hidden'), 'order stays hidden');
    assert.ok($(w, 'hn').classList.contains('field-error'), 'HN input marked invalid');
    assert.match(w.document.querySelector('.inline-error-msg').textContent, /กรุณากรอก HN/);
  });
});
