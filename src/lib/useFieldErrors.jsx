import { useCallback, useState } from 'react';

/**
 * Non-blocking validation (was ED_VALIDATE): inline field messages and one clinical
 * warning banner, instead of alert().
 */
export function useFieldErrors() {
  const [errors, setErrors] = useState({});
  const [warning, setWarning] = useState('');

  const fail = useCallback((id, message, { focus = true } = {}) => {
    setErrors((e) => ({ ...e, [id]: message }));
    // Focus after React paints the message (disabled for live as-you-type checks).
    if (focus) setTimeout(() => { const el = document.getElementById(id); if (el) el.focus(); }, 0);
    return false;
  }, []);

  const clear = useCallback((id) => {
    setErrors((e) => {
      if (!(id in e)) return e;
      const n = { ...e };
      delete n[id];
      return n;
    });
    return true;
  }, []);

  /** Numeric [min, max] check of a raw field value. */
  const range = useCallback((id, raw, min, max, message, opts) => {
    const v = parseFloat(raw);
    if (Number.isNaN(v) || v < min || v > max) return fail(id, message, opts);
    return clear(id);
  }, [fail, clear]);

  const clearAll = useCallback(() => { setErrors({}); setWarning(''); }, []);

  const warn = useCallback((message) => { setWarning(message); return false; }, []);
  const clearWarn = useCallback(() => setWarning(''), []);

  return { errors, fail, clear, range, clearAll, warning, warn, clearWarn };
}

export function FieldError({ message }) {
  return message ? <div className="inline-error-msg">{message}</div> : null;
}

export function fieldClass(errors, id, base = '') {
  return [base, errors[id] ? 'field-error' : ''].filter(Boolean).join(' ') || undefined;
}
