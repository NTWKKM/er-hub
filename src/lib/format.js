// Thai date and time for printed orders (was ED_COMPONENTS.fmtDate / fmtTime and
// ED_PRINT_BOOTSTRAP.getDateTimeHTML).

export function fmtDate(date) {
  if (!date) return '...';
  return date.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Bangkok' });
}

export function fmtTime(date) {
  if (!date) return '...';
  return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' }) + ' น.';
}

export const BLANK_DATE = '_____/_____/_________';
export const BLANK_TIME = '____:____ น.';

// { date, time } for the order's Date/Time columns: handwriting blanks when the clock is off.
export function orderDateTime(useCurrentTime, now = new Date()) {
  return useCurrentTime ? { date: fmtDate(now), time: fmtTime(now) } : { date: BLANK_DATE, time: BLANK_TIME };
}

export function generatedStamp(now = new Date()) {
  return `${fmtDate(now)} ${fmtTime(now)}`;
}
