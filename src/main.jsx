import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { resolveLegacyOrderSlug, cleanupLegacyCaches } from './lib/legacyBoot.js';
import './styles/fonts.css';
import './styles/app.css';

// Old portal links: index.html?order=<slug>, #rtpa, #/rtpa, or ?hn= / ?weight= opened an order.
// The query is dropped: no page reads it, and it can carry the HN.
(function legacyPortalRedirect() {
  const slug = resolveLegacyOrderSlug(window.location.search, window.location.hash);
  if (slug) window.history.replaceState(null, '', window.location.pathname + '#/orders/' + slug);
  else if (window.location.search) window.history.replaceState(null, '', window.location.pathname + window.location.hash);
})();

cleanupLegacyCaches().catch(() => {});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
