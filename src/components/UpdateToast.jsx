import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

// Offline PWA: the service worker precaches every page; a new deploy waits until the user
// chooses Update, so an order being written is never reloaded under them.
export function UpdateToast() {
  const [busy, setBusy] = useState(false);
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      // Look for a new deploy at most hourly, and whenever the app comes back to the screen.
      const check = () => { if (navigator.onLine !== false) reg.update().catch(() => {}); };
      setInterval(check, 60 * 60 * 1000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    },
    onRegisterError(e) { console.warn('SW registration failed:', e); },
  });
  if (!needRefresh) return null;
  return (
    <div id="sw-update-toast" role="alert" aria-live="assertive">
      <span>New version available</span>
      <button
        id="sw-refresh-btn"
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          updateServiceWorker(true);
          setTimeout(() => window.location.reload(), 1200);
        }}
      >{busy ? 'Updating...' : 'Update'}</button>
    </div>
  );
}
