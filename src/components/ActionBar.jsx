import { useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';

const PRINT_ICON = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/**
 * The shared sticky order action bar (#order-action-bar, shared/ui/action-bar.css):
 * Clear, the page's blank-form buttons, and Print order, always in the same place.
 * @param {object} p
 * @param {() => void} [p.onClear]
 * @param {Array<{label:string, onClick?:() => void, id?:string, className?:string, popoverTarget?:string}>} [p.tips]
 * @param {Array<{label:string, onClick:() => void, id?:string}>} [p.secondary]
 * @param {() => void} p.onPrint
 * @param {boolean} [p.printDisabled]
 * @param {string} [p.status]
 * @param {boolean} [p.ready] a held print waits for a second press
 */
export function ActionBar({ onClear, tips = [], secondary = [], onPrint, printDisabled = false, status = '', ready = false }) {
  useLayoutEffect(() => {
    document.body.classList.add('has-action-bar');
    return () => document.body.classList.remove('has-action-bar');
  }, []);

  // Land in HN on desktop when the page opens empty, so typing starts at once.
  useEffect(() => {
    if (window.location.hash.includes('print-blank-direct=true')) return;
    const hn = document.getElementById('hn');
    const fine = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches;
    if (hn && !hn.value && fine && (document.activeElement === document.body || !document.activeElement)) {
      hn.focus({ preventScroll: true });
    }
  }, []);

  return (
    <div id="order-action-bar" className={'order-action-bar no-print' + (ready ? ' is-ready' : '')} role="region" aria-label="Order actions">
      <div className="oab-inner">
        {onClear && <button type="button" id="oab-clear" className="oab-btn oab-clear" onClick={onClear}>Clear</button>}
        {tips.map((t) => (
          <button
            key={t.label}
            type="button"
            id={t.id}
            className={'oab-btn oab-tip' + (t.className ? ' ' + t.className : '')}
            popoverTarget={t.popoverTarget}
            aria-haspopup={t.popoverTarget ? 'dialog' : undefined}
            onClick={t.onClick}
          >{t.label}</button>
        ))}
        <p className="oab-status" id="oab-status" aria-live="polite">{status}</p>
        {secondary.map((s) => (
          <button key={s.label} type="button" id={s.id} className="oab-btn oab-secondary" onClick={s.onClick}>{s.label}</button>
        ))}
        <button
          type="button"
          id="oab-print"
          className="oab-btn oab-primary"
          disabled={printDisabled}
          aria-disabled={printDisabled ? 'true' : 'false'}
          onClick={() => { if (!printDisabled) onPrint(); }}
        >{PRINT_ICON}<span>Print order</span></button>
      </div>
    </div>
  );
}

export const HOLD_MESSAGE = 'Read the warning on screen, then press Print order again.';

/**
 * Submit-and-print flow of the standing orders (was injectActionBar mode "submit").
 * Print validates and renders the order, then prints at once; when the rendered order
 * shows a clinical warning it holds and waits for a second press. Any edit retracts the
 * order so a stale one can never print.
 * @param {() => ({ok:boolean, hold?:boolean} | boolean)} generate validates, renders, reports
 */
export function useOrderPrint(generate) {
  const [shown, setShown] = useState(false);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('');

  const invalidate = useCallback(() => {
    setShown(false);
    setReady(false);
    setStatus('');
  }, []);

  const submit = useCallback(() => {
    let r;
    flushSync(() => { r = generate(); });
    const ok = r === true || (r && r.ok);
    flushSync(() => setShown(!!ok));
    return { ok: !!ok, hold: !!(r && r.hold) };
  }, [generate]);

  const onPrint = useCallback(() => {
    if (ready) { setReady(false); setStatus(''); window.print(); return; }
    setStatus('');
    // The legacy bar printed through form.requestSubmit(), so a blank required field (the HN)
    // stopped the print. Keep that gate; range errors stay with the page's own inline messages.
    const form = document.querySelector('form');
    const missing = form ? Array.from(form.elements).find((el) => el.validity && el.validity.valueMissing) : null;
    if (missing) {
      if (typeof missing.reportValidity === 'function') missing.reportValidity();
      missing.focus();
      return;
    }
    const r = submit();
    if (!r.ok) return;
    if (r.hold) {
      setReady(true);
      setStatus(HOLD_MESSAGE);
      return;
    }
    window.print();
  }, [ready, submit]);

  return { shown, setShown, ready, status, setStatus, invalidate, submit, onPrint };
}

// After Enter submits the form, the rendered order is below it (was ED_PRINT_BOOTSTRAP.showResults).
export function scrollToResults() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}
