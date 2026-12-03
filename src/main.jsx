import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { LEGACY_ORDER_SLUGS } from './route-table.js';
import './styles/fonts.css';
import './styles/app.css';

// Old portal links: index.html?order=<slug>, #rtpa, or ?hn= / ?weight= opened an order.
// The query is dropped: no page reads it, and it can carry the HN.
(function legacyPortalRedirect() {
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  const rawSlug = params.get('order') || (/^#rtpa\b/.test(hash) ? 'rtpa' : null);
  let slug = rawSlug && LEGACY_ORDER_SLUGS.includes(rawSlug) ? rawSlug : null;
  if (!slug && (params.has('hn') || params.has('weight'))) slug = 'rtpa';
  if (slug) window.history.replaceState(null, '', window.location.pathname + '#/orders/' + slug);
})();

// Caches of the hand-written service worker (er-hub-v1 … v146) are removed only once
// the legacy service-worker.js is no longer controlling the page, so offline fallback
// stays intact until the user activates the new sw.js.
const controllerUrl = navigator.serviceWorker?.controller?.scriptURL || '';
if ('caches' in window && !controllerUrl.endsWith('/service-worker.js')) {
  caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => /^er-hub-v\d+$/.test(k)).map((k) => caches.delete(k))))
    .catch(() => {});
}

// No StrictMode: several tools run their original DOM script once per page (src/pages/tools/scripts),
// and StrictMode's development double-mount would run those scripts twice on the same DOM.
createRoot(document.getElementById('root')).render(<App />);
