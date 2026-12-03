// NIHSS sheet arithmetic shared by V1 and V2.

export const NIHSS_ITEMS = ['1a', '1b', '1c', '2', '3', '4', '5a', '5b', '6a', '6b', '7', '8', '9', '10', '11'];
export const NIHSS_MAX = { '1a': 3, '1b': 2, '1c': 2, 2: 2, 3: 3, 4: 3, '5a': 4, '5b': 4, '6a': 4, '6b': 4, 7: 2, 8: 2, 9: 3, 10: 2, 11: 2 };

/**
 * Column totals ('' while a column is empty).
 * V1 (strict false) adds any number typed; V2 (strict true) adds whole numbers within the item maximum,
 * and an untestable 'UN' counts as answered.
 */
export function nihssTotals(cells, { strict }) {
  const out = {};
  for (let col = 1; col <= 3; col += 1) {
    let sum = 0;
    let any = false;
    NIHSS_ITEMS.forEach((k) => {
      const v = String(cells[`${k}-${col}`] || '').trim();
      if (!strict) {
        if (v !== '' && !Number.isNaN(Number(v))) { sum += parseInt(v, 10); any = true; }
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

/** V1 cell on blur: 'X' for untestable, a number clamped to 0..item max, anything else cleared. */
export function clampNihss(key, raw) {
  const v = raw.trim();
  if (v === '') return raw;
  if (/^x$/i.test(v)) return 'X';
  const n = parseInt(v, 10);
  const max = NIHSS_MAX[key.split('-')[0]];
  if (Number.isNaN(n)) return '';
  if (max !== undefined && n > max) return String(max);
  if (n < 0) return '0';
  return raw;
}
