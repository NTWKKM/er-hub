import { useEffect, useRef, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const ACTIVATION_TIMEOUT_MS = 5000;

// Offline PWA: the service worker precaches every page; a new deploy waits until the user
// chooses Update, so an order being written is never reloaded under them.
export function UpdateToast() {
  const [busy, setBusy] = useState(false);
  const [registration, setRegistration] = useState(null);
  const acceptedRef = useRef(false);
  const controllerReadyRef = useRef(false);
  const reloadingRef = useRef(false);
  const retryTimerRef = useRef(null);

  const clearRetryTimer = () => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  };

  const triggerReload = () => {
    if (reloadingRef.current) return;
    reloadingRef.current = true;
    clearRetryTimer();
    window.location.reload();
  };

  const resetPending = () => {
    clearRetryTimer();
    acceptedRef.current = false;
    setBusy(false);
  };

  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (reg) setRegistration(reg);
    },
    // Replace vite-plugin-pwa's automatic reload so a tab reloads only after its own user accepts.
    onNeedReload() {
      controllerReadyRef.current = true;
      if (acceptedRef.current) triggerReload();
    },
    onRegisterError(e) { console.warn('SW registration failed:', e); },
  });

  useEffect(() => {
    if (!registration) return undefined;
    // Look for a new deploy at most hourly, and whenever the app comes back to the screen.
    const check = () => { if (navigator.onLine !== false) registration.update().catch(() => {}); };
    const intervalId = window.setInterval(check, 60 * 60 * 1000);
    const onVisibility = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [registration]);

  useEffect(() => clearRetryTimer, []);

  if (!needRefresh) return null;
  return (
    <div id="sw-update-toast" role="alert" aria-live="assertive">
      <span>New version available</span>
      <button
        id="sw-refresh-btn"
        type="button"
        disabled={busy}
        onClick={() => {
          if (controllerReadyRef.current) {
            triggerReload();
            return;
          }
          acceptedRef.current = true;
          setBusy(true);
          clearRetryTimer();
          retryTimerRef.current = window.setTimeout(resetPending, ACTIVATION_TIMEOUT_MS);
          Promise.resolve(updateServiceWorker(false)).catch(resetPending);
        }}
      >{busy ? 'Updating...' : 'Update'}</button>
    </div>
  );
}
