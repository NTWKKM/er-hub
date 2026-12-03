// Pure calculation and form-sync helpers for Sepsis.jsx (SIRS, NEWS2, MEWS, vital-sign auto-link).
// Preserves exact band tables, ownership persistence, and legacy-draft review flagging.

export const SCORE_BANDS = {
  'news2-rr': ['rr', [[8, 3], [11, 1], [20, 0], [24, 2], [Infinity, 3]]],
  'news2-hr': ['hr', [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [Infinity, 3]]],
  'news2-sbp': ['sbp', [[90, 3], [100, 2], [110, 1], [219, 0], [Infinity, 3]]],
  'news2-temp': ['temp', [[35.0, 3], [36.0, 1], [38.0, 0], [39.0, 1], [Infinity, 2]]],
  'news2-spo2': ['spo2', [[91, 3], [93, 2], [95, 1], [Infinity, 0]]],
  'mews-sbp': ['sbp', [[70, 3], [80, 2], [100, 1], [199, 0], [Infinity, 2]]],
  'mews-hr': ['hr', [[40, 2], [50, 1], [100, 0], [110, 1], [129, 2], [Infinity, 3]]],
  'mews-rr': ['rr', [[8.99, 2], [14, 0], [20, 1], [29, 2], [Infinity, 3]]],
  'mews-temp': ['temp', [[34.99, 2], [38.4, 0], [Infinity, 2]]],
};

export const SIRS_IDS = ['sirs-temp', 'sirs-hr', 'sirs-rr', 'sirs-wbc'];
export const SIRS_AUTO_IDS = ['sirs-temp', 'sirs-hr', 'sirs-rr'];
export const NEWS2_NAMES = ['news2-rr', 'news2-spo2', 'news2-o2', 'news2-sbp', 'news2-hr', 'news2-conscious', 'news2-temp'];
export const MEWS_NAMES = ['mews-sbp', 'mews-hr', 'mews-rr', 'mews-temp', 'mews-avpu'];
export const VITAL_IDS = new Set(['sepsis-temp', 'sepsis-hr', 'sepsis-rr', 'sepsis-bp', 'sepsis-spo2']);
export const SCORE_GROUP_NAMES = new Set([...NEWS2_NAMES, ...MEWS_NAMES]);
export const BAND_REVIEW_TEXT = 'ตรวจสอบช่วงที่เลือก: draft เดิมบันทึกเฉพาะคะแนน และมีช่วงอื่นที่ได้คะแนนเท่ากัน กรุณาเลือกช่วงที่ถูกต้องอีกครั้ง';

export const INITIAL_SEPSIS_SCORES = {
  sirs: 0,
  sirsRisk: 'low',
  sirsCopy: 'SIRS: 0/4',
  news2: 0,
  news2Risk: 'low',
  news2Copy: 'NEWS2: 0 (low risk)',
  mews: 0,
  mewsRisk: 'low',
  mewsCopy: 'MEWS: 0 (low risk)',
  overallRisk: 'low',
  reviewGroups: {},
};

function readVitals(form) {
  const num = (id) => {
    const el = form.querySelector(`#${id}`);
    return el ? parseFloat(el.value) : NaN;
  };
  return {
    temp: num('sepsis-temp'),
    hr: num('sepsis-hr'),
    rr: num('sepsis-rr'),
    sbp: num('sepsis-bp'),
    spo2: num('sepsis-spo2'),
  };
}

function bandIndex(name, v) {
  const [vital, bands] = SCORE_BANDS[name];
  return Number.isNaN(v[vital]) ? null : bands.findIndex((b) => v[vital] <= b[0]);
}

function sirsFromVitals(v) {
  return { 'sirs-temp': v.temp > 38 || v.temp < 36, 'sirs-hr': v.hr > 90, 'sirs-rr': v.rr > 20 };
}

const bandRadios = (form, name) => form.querySelectorAll(`input[name="${name}"]`);
const checkedRadio = (form, name) => form.querySelector(`input[name="${name}"]:checked`);

function storedOwnership(form) {
  const el = form.querySelector('#score-manual-ids');
  if (!el) return null;
  try {
    const ids = JSON.parse(el.value);
    return Array.isArray(ids) ? ids : null;
  } catch {
    return null;
  }
}

function storedBands(form) {
  const el = form.querySelector('#score-band-index');
  if (!el) return null;
  try {
    const b = JSON.parse(el.value);
    return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
  } catch {
    return null;
  }
}

export function storeOwnership(form, reviewSet) {
  const ownershipField = form.querySelector('#score-manual-ids');
  const bandField = form.querySelector('#score-band-index');
  if (!ownershipField || !bandField) return;
  const sirs = SIRS_AUTO_IDS.filter((id) => {
    const el = form.querySelector(`#${id}`);
    return el && el.dataset.manual;
  });
  const groups = Object.keys(SCORE_BANDS).filter((name) => {
    const c = checkedRadio(form, name);
    return c && !c.dataset.autoLinked;
  });
  ownershipField.value = JSON.stringify(sirs.concat(groups));
  const bands = {};
  Object.keys(SCORE_BANDS).forEach((name) => {
    const i = [...bandRadios(form, name)].findIndex((r) => r.checked);
    if (i >= 0) bands[name] = reviewSet.has(name) ? -1 : i;
  });
  bandField.value = JSON.stringify(bands);
}

export function autoLinkVitals(form) {
  const v = readVitals(form);
  Object.entries(sirsFromVitals(v)).forEach(([id, active]) => {
    const cb = form.querySelector(`#${id}`);
    if (!cb || cb.dataset.manual) return;
    cb.checked = active;
    cb.classList.toggle('auto-filled', active);
  });
  Object.keys(SCORE_BANDS).forEach((name) => {
    const existing = checkedRadio(form, name);
    if (existing && !existing.dataset.autoLinked) return;
    if (existing) {
      existing.checked = false;
      delete existing.dataset.autoLinked;
    }
    const idx = bandIndex(name, v);
    const target = idx === null ? null : bandRadios(form, name)[idx];
    if (target) {
      target.checked = true;
      target.dataset.autoLinked = 'true';
    }
  });
}

export function relinkVitalsOnLoad(form, reviewSet) {
  const v = readVitals(form);
  const manualIds = storedOwnership(form);
  Object.entries(sirsFromVitals(v)).forEach(([id, active]) => {
    const cb = form.querySelector(`#${id}`);
    if (!cb) return;
    const manual = manualIds ? manualIds.includes(id) : cb.checked || active;
    if (manual) cb.dataset.manual = 'true';
    else delete cb.dataset.manual;
    cb.classList.toggle('auto-filled', !manual && cb.checked);
  });
  const savedBands = storedBands(form);
  Object.keys(SCORE_BANDS).forEach((name) => {
    const radios = bandRadios(form, name);
    radios.forEach((r) => delete r.dataset.autoLinked);
    const restored = checkedRadio(form, name);
    const saved = savedBands && radios[savedBands[name]];
    if (saved && restored && saved.value === restored.value) saved.checked = true;
    const shared = restored && [...radios].filter((r) => r.value === restored.value).length > 1;
    if (shared && (!savedBands || savedBands[name] === -1)) reviewSet.add(name);
    else reviewSet.delete(name);
    const checked = checkedRadio(form, name);
    if (!checked || !manualIds || manualIds.includes(name)) return;
    const idx = bandIndex(name, v);
    const band = idx === null ? checked : radios[idx];
    band.checked = true;
    band.dataset.autoLinked = 'true';
    if (idx !== null) reviewSet.delete(name);
  });
  storeOwnership(form, reviewSet);
}

export function clearSepsisOwnership(form, reviewSet) {
  SIRS_AUTO_IDS.forEach((id) => {
    const cb = form.querySelector(`#${id}`);
    if (cb) {
      delete cb.dataset.manual;
      cb.classList.remove('auto-filled');
    }
  });
  Object.keys(SCORE_BANDS).forEach((name) => {
    bandRadios(form, name).forEach((r) => delete r.dataset.autoLinked);
  });
  const ownershipField = form.querySelector('#score-manual-ids');
  const bandField = form.querySelector('#score-band-index');
  if (ownershipField) ownershipField.value = '[]';
  if (bandField) bandField.value = '{}';
  reviewSet.clear();
}

export function computeSepsisScores(form, reviewSet) {
  if (!form) return INITIAL_SEPSIS_SCORES;
  let sirs = 0;
  SIRS_IDS.forEach((id) => {
    const el = form.querySelector(`#${id}`);
    if (el && el.checked) sirs += parseInt(el.dataset.pt || '1', 10);
  });
  const sirsRisk = sirs >= 2 ? 'high' : sirs === 1 ? 'medium' : 'low';

  let news2 = 0;
  let anyNews2Three = false;
  NEWS2_NAMES.forEach((name) => {
    const c = checkedRadio(form, name);
    if (c) {
      const pts = parseInt(c.value, 10) || 0;
      news2 += pts;
      if (pts >= 3) anyNews2Three = true;
    }
  });
  let news2Risk = 'low';
  if (news2 >= 7) news2Risk = 'high';
  else if (news2 >= 5) news2Risk = 'medium';
  else if (anyNews2Three) news2Risk = 'low-medium';

  let mews = 0;
  MEWS_NAMES.forEach((name) => {
    const c = checkedRadio(form, name);
    if (c) mews += parseInt(c.value, 10) || 0;
  });
  const mewsRisk = mews >= 5 ? 'high' : mews >= 2 ? 'medium' : 'low';

  let overallRisk = 'low';
  if (sirsRisk === 'high' || news2Risk === 'high' || mewsRisk === 'high') overallRisk = 'high';
  else if (sirsRisk === 'medium' || news2Risk === 'medium' || news2Risk === 'low-medium' || mewsRisk === 'medium') overallRisk = 'medium';

  const reviewGroups = {};
  reviewSet.forEach((k) => { reviewGroups[k] = true; });

  return {
    sirs,
    sirsRisk,
    sirsCopy: `SIRS: ${sirs}/4`,
    news2,
    news2Risk,
    news2Copy: `NEWS2: ${news2} (${news2Risk} risk)`,
    mews,
    mewsRisk,
    mewsCopy: `MEWS: ${mews} (${mewsRisk} risk)`,
    overallRisk,
    reviewGroups,
  };
}
