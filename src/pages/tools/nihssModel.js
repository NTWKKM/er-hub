// NIHSS sheet arithmetic shared by V1 and V2.

export const NIHSS_ITEMS = ['1a', '1b', '1c', '2', '3', '4', '5a', '5b', '6a', '6b', '7', '8', '9', '10', '11'];
export const NIHSS_MAX = { '1a': 3, '1b': 2, '1c': 2, 2: 2, 3: 3, 4: 3, '5a': 4, '5b': 4, '6a': 4, '6b': 4, 7: 2, 8: 2, 9: 3, 10: 2, 11: 2 };

/**
 * Column totals ('' while a column is empty).
 * V1 (strict false) clamps and truncates entered numbers to 0..item max; V2 (strict true) adds whole numbers
 * within the item maximum, and an untestable 'UN' counts as answered.
 */
export const NIHSS_X_ALLOWED = new Set(['5a', '5b', '6a', '6b', '7', '10']);

/** V1 item 7 X-reason length cap. Printed at 7pt in all three columns, 70 characters still fit
 *  one A4 page and 80 push the examiner row to page 2 (headless Chrome PDF, 2026-12-06); 60 keeps a line spare. */
export const NIHSS_X_REASON_MAX = 60;

export function nihssTotals(cells, { strict }) {
  const out = {};
  for (let col = 1; col <= 3; col += 1) {
    let sum = 0;
    let any = false;
    NIHSS_ITEMS.forEach((k) => {
      const v = String(cells[`${k}-${col}`] || '').trim();
      if (!strict) {
        const num = Number(v);
        if (v !== '' && Number.isFinite(num)) { // one parser: '.5' is 0.5, never NaN from parseInt
          const n = Math.max(0, Math.min(NIHSS_MAX[k] ?? 4, Math.trunc(num)));
          sum += n;
          any = true;
        }
      } else if (/^\d+$/.test(v)) {
        const n = parseInt(v, 10);
        if (n >= 0 && n <= NIHSS_MAX[k]) { sum += n; any = true; }
      } else if (v.toUpperCase() === 'UN') {
        any = true;
      }
    });
    out[col] = any ? sum : '';
  }
  return out;
}

/** V1 cell on blur: 'X' for untestable (items 5a,5b,6a,6b,7,10 only), a number clamped to 0..item max, anything else cleared. */
export function clampNihss(key, raw) {
  const v = raw.trim();
  if (v === '') return raw;
  const item = key.split('-')[0];
  if (/^x$/i.test(v)) return NIHSS_X_ALLOWED.has(item) ? 'X' : '';
  // Same Number parser as the V1 total: trailing text ("1x") is cleared rather than kept as a cell the
  // total silently skips; decimals ("1.5") truncate to match Math.trunc in nihssTotals and clamp to 0..item max.
  const n = Number(v);
  const max = NIHSS_MAX[item];
  if (!Number.isFinite(n)) return '';
  const clamped = Math.max(0, max !== undefined ? Math.min(max, Math.trunc(n)) : Math.trunc(n));
  return String(clamped);
}
