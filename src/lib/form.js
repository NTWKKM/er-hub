/**
 * Controlled-field binder: `set('weight')` is an onChange handler that writes the field's
 * value (or `checked` for a checkbox) into the form state, then runs `after` (an edit
 * retracts a rendered order, see useOrderPrint).
 */
export function fieldSetter(setF, after) {
  return (k) => (e) => {
    const t = e.target;
    const v = t.type === 'checkbox' ? t.checked : t.value;
    setF((p) => ({ ...p, [k]: v }));
    if (after) after();
  };
}

/** Radio binder: props for one radio of group `k` with value `val`. */
export function radioProps(f, set, k, val, name = k) {
  return { type: 'radio', name, value: val, checked: f[k] === val, onChange: set(k) };
}
