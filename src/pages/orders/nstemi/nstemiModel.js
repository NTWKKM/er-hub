import { CLINICAL_ENGINE } from '../../../engines/clinical-engine.js';
import { NSTEMI_ANTICOAG } from '../../../engines/nstemi-anticoag.js';

// Shared state rules of the NSTEMI order (V1 and V2): eGFR, the enoxaparin frequency that
// follows the eGFR band, and withdrawal of an anticoagulant the eGFR contraindicates.

export const MIN_AGE = 18;
export const { FONDA_MIN_EGFR, ENOX_MIN_EGFR } = NSTEMI_ANTICOAG;
export const { ENOX_OD_EGFR } = CLINICAL_ENGINE;

export const INITIAL = {
  hn: '', weight: '', age: '', sex: null, creatinine: '', asaAllergy: 'no', fromRpc: false,
  tropH0: '', tropH1: '', tropH3: '', hr: '', sbp: '', cardiacArrest: false, stDeviation: false,
  elevatedMarkers: false, killip: '1', vh: [false, false, false, false, false, false], h1: [false, false],
  daptAsa: false, p2y12: null, anticoag: null, enoxFreq: 'q12h', useTime: false,
  override: { fonda: false, enox: false }, pending: { fonda: false, enox: false }, lastBand: null,
};

export function egfrOf(s, { intAge = false } = {}) {
  const cr = parseFloat(s.creatinine);
  const age = intAge ? parseInt(s.age, 10) : parseFloat(s.age);
  if (Number.isNaN(cr) || Number.isNaN(age) || age < MIN_AGE || !s.sex) return null;
  if (intAge && !(cr > 0)) return null;
  return CLINICAL_ENGINE.calcEGFRExact(cr, age, s.sex);
}

/**
 * Format eGFR for display without rounding across anticoagulant CI boundaries (< 30 / < 15).
 * Returns one truncated decimal (e.g. "29.8" for 29.836, "14.9" for 14.968) whenever Math.round
 * would mask a value below the threshold; otherwise returns the rounded integer string.
 */
export function formatEgfr(egfr) {
  if (egfr === null || egfr === undefined || Number.isNaN(egfr)) return '--';
  const belowThresholdRoundedUp =
    (egfr < FONDA_MIN_EGFR && Math.round(egfr) >= FONDA_MIN_EGFR) ||
    (egfr < ENOX_MIN_EGFR && Math.round(egfr) >= ENOX_MIN_EGFR);
  if (belowThresholdRoundedUp) return (Math.floor(egfr * 10) / 10).toFixed(1);
  return String(Math.round(egfr));
}

export function ciOf(egfr) {
  const known = egfr !== null && !Number.isNaN(egfr);
  return {
    known,
    fonda: known && egfr < FONDA_MIN_EGFR,
    enox: known && egfr < ENOX_MIN_EGFR,
    recFonda: known && egfr >= FONDA_MIN_EGFR,
    recEnox: known && egfr >= ENOX_MIN_EGFR && egfr < FONDA_MIN_EGFR,
    recHep: known && egfr < ENOX_MIN_EGFR,
  };
}

/**
 * Apply the rules that follow every edit:
 * - the eGFR band selects the enoxaparin frequency only when the band changes, so a manual
 *   choice survives later edits;
 * - a choice the eGFR contraindicates is withdrawn unless it was confirmed (override);
 * - an override lapses once the choice is no longer contraindicated or no longer chosen;
 * - ASA allergy unticks ASA (both V1 and V2).
 */
export function normalize(s, { intAge = false, keepPending = false, asaUnticks = true } = {}) {
  const egfr = egfrOf(s, { intAge });
  const next = { ...s, override: { ...s.override }, pending: keepPending ? s.pending : { fonda: false, enox: false } };
  const band = CLINICAL_ENGINE.enoxFreqForEgfr(egfr);
  if (band && band !== s.lastBand) {
    next.enoxFreq = band;
    next.lastBand = band;
  }
  const ci = ciOf(egfr);
  ['fonda', 'enox'].forEach((drug) => {
    if (ci[drug] && next.anticoag === drug && !next.override[drug]) next.anticoag = null;
    if (!ci[drug] || next.anticoag !== drug) next.override[drug] = false;
  });
  if (asaUnticks && next.asaAllergy === 'yes') next.daptAsa = false;
  return next;
}

export function anticoagOrder(s, egfr) {
  return { choice: s.anticoag || undefined, weight: parseFloat(s.weight) || 0, egfr, freq: s.enoxFreq || 'q12h' };
}

export const KILLIP_ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

export function troponinLines(s) {
  const h0 = parseFloat(s.tropH0);
  const h1 = parseFloat(s.tropH1);
  const h3 = parseFloat(s.tropH3);
  let r1 = null;
  let r3 = null;
  if (!Number.isNaN(h0) && h0 > 0) {
    if (!Number.isNaN(h1)) r1 = ((h1 - h0) / h0 * 100).toFixed(1);
    if (!Number.isNaN(h3)) r3 = ((h3 - h0) / h0 * 100).toFixed(1);
  }
  const pct = (v) => `${Number(v) >= 0 ? '+' : ''}${v}%`;
  const lines = [];
  if (!Number.isNaN(h0)) lines.push(`H0: ${h0}`);
  if (!Number.isNaN(h1)) lines.push(`H1: ${h1}` + (r1 !== null ? ` → ${pct(r1)}` : ''));
  if (!Number.isNaN(h3)) lines.push(`H3: ${h3}` + (r3 !== null ? ` → ${pct(r3)}` : ''));
  return lines;
}

// Blank printed form (was the ED_BLANK_PRINT manifest).
export const BLANK = {
  hn: '............', sticker: 'HN: ....................', weight: '........', egfr: '........', age: '......',
  hr: '......', sbp: '......', cr: '......', asa: '........', killip: '......', grace: '......',
};

export function prasugrelCont(weight, age) {
  // Prasugrel maintenance 5 mg if weight < 60 kg or age >= 75
  const reduced = (weight > 0 && weight < 60) || (age >= 75);
  return { dose: reduced ? 5 : 10, reduced };
}
