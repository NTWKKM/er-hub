import { LEGACY_ORDER_SLUGS } from '../route-table.js';

/**
 * Resolve old portal links: index.html?order=<slug>, #rtpa, #/rtpa, or ?hn= / ?weight=.
 * An explicit valid ?order= query always takes precedence over the fragment fallback.
 */
export function resolveLegacyOrderSlug(search, hash) {
  const params = new URLSearchParams(search);
  const querySlug = params.get('order');
  if (querySlug && LEGACY_ORDER_SLUGS.includes(querySlug)) return querySlug;
  if (/^#\/?rtpa(?:$|[/?#])/.test(hash)) return 'rtpa';
  if ((!hash || hash === '#' || hash === '#/') && (params.has('hn') || params.has('weight'))) return 'rtpa';
  return null;
}

const isLegacyWorker = (worker) => typeof worker?.scriptURL === 'string' && worker.scriptURL.endsWith('/service-worker.js');

/**
 * Remove legacy hand-written SW caches (er-hub-v1 ... v146) only after the new sw.js
 * controls the page and no legacy service-worker.js registration remains active/waiting/installing,
 * so open legacy-controlled tabs never lose their offline cache (e.g. er-hub-v146).
 */
export async function cleanupLegacyCaches(sw = globalThis.navigator?.serviceWorker, cachesApi = globalThis.caches) {
  if (!cachesApi || typeof cachesApi.keys !== 'function') return [];
  const controllerUrl = sw?.controller?.scriptURL || '';
  if (!controllerUrl.endsWith('/sw.js')) return [];
  if (typeof sw?.getRegistrations === 'function') {
    const regs = await sw.getRegistrations();
    const hasLegacyReg = regs.some((reg) => isLegacyWorker(reg.active) || isLegacyWorker(reg.waiting) || isLegacyWorker(reg.installing));
    if (hasLegacyReg) return [];
  }
  const keys = await cachesApi.keys();
  const legacy = keys.filter((k) => /^er-hub-v\d+$/.test(k));
  await Promise.all(legacy.map((k) => cachesApi.delete(k)));
  return legacy;
}
