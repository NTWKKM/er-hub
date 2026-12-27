// Pure calculation, lab-range, HIS note, and A4 print worksheet model for ElectrolyteHub.jsx.
// Keeps every clinical threshold, formula, and printed wording identical to ELECTROLYTE_ENGINE.
import { ELECTROLYTE_ENGINE } from '../../engines/electrolyte-engine.js';

export const ENTER_WEIGHT = '-- (enter weight)';

export const NA_FLUID_LABELS = {
  nacl_3: '3% NaCl (Hypertonic) — 513 mEq/L',
  nacl_09: '0.9% NaCl (Normal Saline) — 154 mEq/L',
  lr: "Lactated Ringer's — 130 mEq/L",
  nacl_045: '0.45% NaCl — 77 mEq/L (Caution: Hypotonic)',
  d5w: '5% Dextrose in Water (D5W) — 0 mEq/L (Contraindicated in Hyponatremia)',
};

export const K_FLUID_LABELS = {
  '1000_nss': '0.9% NaCl (NSS) 1,000 mL',
  '1000_half_nss': '0.45% NaCl 1,000 mL',
  '1000_d5w': 'D5W 1,000 mL',
  '500_nss': '0.9% NaCl 500 mL',
};

export const LAB_RANGES = {
  'fs-na': { min: 135, max: 145 }, 'na-measured': { min: 135, max: 145 },
  'gap-na': { min: 135, max: 145 }, 'hyperna-val': { min: 135, max: 145 },
  'fs-k': { min: 3.5, max: 5.0 }, 'hypok-val': { min: 3.5, max: 5.0 },
  'fs-cl': { min: 96, max: 106 }, 'gap-cl': { min: 96, max: 106 },
  'fs-hco3': { min: 22, max: 29 }, 'acid-hco3-curr': { min: 22, max: 29 }, 'gap-hco3': { min: 22, max: 29 },
  'fs-bun': { min: 7, max: 20 }, 'gap-bun': { min: 7, max: 20 },
  'fs-cr': { min: 0.6, max: 1.2 }, 'fe-s-cr': { min: 0.6, max: 1.2 },
  'fs-glu': { min: 70, max: 140 }, 'na-glucose': { min: 70, max: 140 }, 'gap-glu': { min: 70, max: 140 },
  'fs-egfr': { min: 90, max: 999 },
  'fs-ica': { min: 1.15, max: 1.33 }, 'min-ica': { min: 1.15, max: 1.33 },
  'fs-total-ca': { min: 8.5, max: 10.5 }, 'min-total-ca': { min: 8.5, max: 10.5 }, 'fe-s-ca': { min: 8.5, max: 10.5 },
  'fs-alb': { min: 3.5, max: 5.0 }, 'min-ca-alb': { min: 3.5, max: 5.0 }, 'gap-alb': { min: 3.5, max: 5.0 },
  'fs-mg': { min: 1.7, max: 2.4 }, 'min-mg': { min: 1.7, max: 2.4 },
  'fs-po4': { min: 2.5, max: 4.5 }, 'min-po4': { min: 2.5, max: 4.5 },
  'fs-ph': { min: 7.35, max: 7.45 }, 'acid-ph': { min: 7.35, max: 7.45 },
  'fs-pco2': { min: 35, max: 45 }, 'acid-pco2': { min: 35, max: 45 },
  'fs-osm': { min: 275, max: 295 }, 'gap-meas-osm': { min: 275, max: 295 },
  'fs-ethanol': { min: 0, max: 0 },
  'fs-u-na': { min: 20, max: 40 }, 'gap-u-na': { min: 20, max: 40 },
  'fs-u-k': { min: 20, max: 80 }, 'gap-u-k': { min: 20, max: 80 },
  'fs-u-cl': { min: 20, max: 40 }, 'gap-u-cl': { min: 20, max: 40 },
  'fs-u-cr': { min: 20, max: 300 }, 'fe-u-cr': { min: 20, max: 300 },
  'fs-u-urea': { min: 200, max: 1500 }, 'fe-u-urea': { min: 200, max: 1500 },
  'fs-u-urate': { min: 15, max: 60 }, 'fe-u-urate': { min: 15, max: 60 },
  'fe-u-ca': { min: 5, max: 20 },
  'fe-s-urea': { min: 15, max: 45 },
  'fe-s-urate': { min: 3.5, max: 7.2 },
};

// Map every synced input ID to its canonical state key so all tabs stay in 2-way sync.
export const FIELD_KEY_BY_ID = {
  'fs-na': 'na', 'na-measured': 'na', 'gap-na': 'na', 'hyperna-val': 'na',
  'fs-k': 'k', 'hypok-val': 'k',
  'fs-cl': 'cl', 'gap-cl': 'cl',
  'fs-hco3': 'hco3', 'acid-hco3-curr': 'hco3', 'gap-hco3': 'hco3',
  'fs-bun': 'bun', 'gap-bun': 'bun',
  'fs-cr': 'cr', 'fe-s-cr': 'cr',
  'fs-glu': 'glu', 'na-glucose': 'glu', 'gap-glu': 'glu',
  'fs-ica': 'ica', 'min-ica': 'ica',
  'fs-total-ca': 'totalCa', 'min-total-ca': 'totalCa', 'fe-s-ca': 'totalCa',
  'fs-alb': 'alb', 'min-ca-alb': 'alb', 'gap-alb': 'alb',
  'fs-mg': 'mg', 'min-mg': 'mg',
  'fs-po4': 'po4', 'min-po4': 'po4',
  'fs-ph': 'ph', 'acid-ph': 'ph',
  'fs-pco2': 'pco2', 'acid-pco2': 'pco2',
  'fs-osm': 'osm', 'gap-meas-osm': 'osm',
  'fs-ethanol': 'ethanol', 'gap-ethanol': 'ethanol',
  'fs-u-na': 'uNa', 'gap-u-na': 'uNa',
  'fs-u-k': 'uK', 'gap-u-k': 'uK',
  'fs-u-cl': 'uCl', 'gap-u-cl': 'uCl',
  'fs-u-ph': 'uPh', 'gap-u-ph': 'uPh',
  'fs-u-cr': 'uCr', 'fe-u-cr': 'uCr',
  'fs-u-urea': 'uUrea', 'fe-u-urea': 'uUrea',
  'fs-u-urate': 'uUrate', 'fe-u-urate': 'uUrate',
  'na-target-slider': 'naTargetDelta', 'na-target-delta': 'naTargetDelta',
  'k-iv-rate-slider': 'kIvRate', 'k-iv-rate-input': 'kIvRate',
};

export const INITIAL_ELECTROLYTE_FIELDS = {
  // Patient demographics
  'pt-hn': '',
  'pt-weight': '',
  'pt-age': '',
  'pt-sex': 'male',
  // Synced labs
  na: '', k: '', cl: '', hco3: '', bun: '', cr: '', glu: '',
  'fs-egfr': '',
  ica: '', totalCa: '', alb: '', mg: '', po4: '', ph: '', pco2: '',
  osm: '', ethanol: '', uNa: '', uK: '', uCl: '', uPh: '', uCr: '', uUrea: '', uUrate: '',
  'fe-s-urea': '', 'fe-s-urate': '', 'fe-u-ca': '',
  // Controls & clinical options
  'na-fluid-choice': 'nacl_3',
  naTargetDelta: '6',
  'k-iv-route': 'peripheral',
  'k-iv-fluid': '1000_nss',
  'k-iv-meq': '40',
  kIvRate: '100',
  'acid-formulation': '75',
  'acid-hco3-target': '15',
  'acid-severe-switch': false,
  'acid-etiology': 'lactic_sepsis',
  'acid-aki-stage': '',
  'min-mg-arrhythmia': false,
  // Tab 6 diagnostic workup wizards
  'w-na-tonicity': 'hypo', 'w-na-uosm': 'concentrated', 'w-na-vol': 'euvolemic', 'w-na-una': 'high',
  'w-hyperna-uosm': 'dilute', 'w-hyperna-ddavp': 'good',
  'w-k-spot': 'high', 'w-k-bp': 'normal', 'w-k-ab': 'alkalosis', 'w-k-ucl': 'high',
  'w-hyperk-shift': 'none', 'w-hyperk-gfr': 'normal', 'w-hyperk-spot': 'low',
  'w-acido-ag': 'high', 'w-acido-uag': 'neg', 'w-acido-uph': 'alk',
  'w-alkalo-ucl': 'low', 'w-alkalo-bp': 'normal',
  'w-ca-type': 'hyper', 'w-ca-pth': 'high', 'w-ca-cccr': 'high',
  wizardTouched: {},
};

export const NORMAL_LAB_TEMPLATE = {
  'pt-weight': '60', 'pt-age': '60',
  na: '140', k: '4.0', cl: '106', hco3: '24', bun: '15', cr: '1.0', glu: '100', 'fs-egfr': '90',
  ica: '1.22', totalCa: '9.5', alb: '4.0', mg: '2.0', po4: '3.5', ph: '7.40', pco2: '40',
  osm: '290', ethanol: '0', uNa: '30', uK: '40', uCl: '30', uPh: '6.0', uCr: '100', uUrea: '800', uUrate: '35',
  'fe-s-urea': '32', 'fe-s-urate': '5.0', 'fe-u-ca': '10',
};

export const PATIENT_LAB_CLEAR_PATCH = {
  'pt-hn': '', 'pt-weight': '', 'pt-age': '',
  na: '', k: '', cl: '', hco3: '', bun: '', cr: '', glu: '', 'fs-egfr': '',
  ica: '', totalCa: '', alb: '', mg: '', po4: '', ph: '', pco2: '',
  osm: '', ethanol: '', uNa: '', uK: '', uCl: '', uPh: '', uCr: '', uUrea: '', uUrate: '',
  'acid-aki-stage': '', 'fe-s-urea': '', 'fe-s-urate': '', 'fe-u-ca': '',
  'acid-severe-switch': false, 'min-mg-arrhythmia': false,
  'k-iv-route': 'peripheral', 'k-iv-fluid': '1000_nss', 'k-iv-meq': '40', kIvRate: '100',
  'na-fluid-choice': 'nacl_3',
  wizardTouched: {},
};

export function labColorClass(id, valStr) {
  if (valStr === '' || valStr === null || valStr === undefined) return '';
  const num = parseFloat(valStr);
  if (Number.isNaN(num)) return '';
  const range = LAB_RANGES[id];
  if (!range) return '';
  if (num < range.min) return 'lab-low';
  if (num > range.max) return 'lab-high';
  return 'lab-normal';
}

export function fieldKey(id) {
  return FIELD_KEY_BY_ID[id] || id;
}

function numOrNull(str) {
  const s = String(str ?? '').trim();
  if (s === '') return null;
  const n = parseFloat(s);
  return Number.isNaN(n) ? null : n;
}

function intOrNull(str) {
  const s = String(str ?? '').trim();
  if (s === '') return null;
  const n = parseInt(s, 10);
  return Number.isNaN(n) ? null : n;
}

function formatWorkupHtml(w) {
  return `<div><strong>${w.category}</strong><br>${w.primaryCauses ? w.primaryCauses.join(', ') : ''}<br><em>${w.treatment || w.nextAction || ''}</em></div>`;
}

function formatWorkupPlain(w) {
  return [w.category, w.primaryCauses ? w.primaryCauses.join(', ') : '', w.treatment || w.nextAction || '']
    .filter(Boolean)
    .join(' — ');
}

export function computeElectrolyteView(f) {
  const weight = numOrNull(f['pt-weight']);
  const age = intOrNull(f['pt-age']);
  const sex = f['pt-sex'] || 'male';
  const egfr = numOrNull(f['fs-egfr']);
  const alb = numOrNull(f.alb);
  const gluStr = String(f.glu ?? '').trim();
  const glu = gluStr !== '' ? parseFloat(gluStr) : 100;

  // 1. TBW & Context
  let tbw = null;
  let tbwText = '--';
  if (weight !== null && age !== null) {
    tbw = ELECTROLYTE_ENGINE.calcTBW(weight, sex, age);
    tbwText = `${tbw} L`;
  } else if (weight !== null) {
    tbwText = '-- (enter age)';
  }

  let renalTierText = '--';
  let renalTierColor = 'var(--graphite)';
  if (egfr !== null) {
    if (egfr < 30) {
      renalTierText = `eGFR ${egfr} mL/min (Severe AKI/ESRD - Dose Adjust!)`;
      renalTierColor = 'var(--signal-red)';
    } else if (egfr < 60) {
      renalTierText = `eGFR ${egfr} mL/min (Moderate CKD)`;
      renalTierColor = 'var(--signal-amber)';
    } else {
      renalTierText = `eGFR ${egfr} mL/min (Normal / Mild)`;
      renalTierColor = 'var(--signal-emerald)';
    }
  }

  let albStatusText = '--';
  let albStatusColor = 'var(--graphite)';
  if (alb !== null) {
    if (alb < 3.0) {
      albStatusText = `${alb} g/dL (Severe Hypoalbuminemia)`;
      albStatusColor = 'var(--signal-amber)';
    } else {
      albStatusText = `${alb} g/dL (Normal)`;
      albStatusColor = 'var(--signal-emerald)';
    }
  }

  // 2. Sodium
  const measNa = numOrNull(f.na);
  const naGlu = numOrNull(f.glu);
  let corrNaHillier = '--';
  let corrNaKatz = '--';
  let naContraShow = false;
  let bolusText = '100 - 150 mL';
  let bolusColor = '#fef08a';
  let bolusSubtitle = 'Infuse over 10-20 minutes';
  let deltaNaLiterText = '-- mEq/L';
  let adrogueRateText = '-- mL/hr';
  let adrogueRateColor = 'var(--signal-orange)';
  let naFluidAlertShow = false;
  let naOdsWarning = '';
  let isPseudoHyponatremia = false;

  if (measNa !== null) {
    const naGluVal = naGlu !== null ? naGlu : 100;
    const hillierVal = ELECTROLYTE_ENGINE.calcCorrectedSodium(measNa, naGluVal, 'hillier');
    const katzVal = ELECTROLYTE_ENGINE.calcCorrectedSodium(measNa, naGluVal, 'katz');
    corrNaHillier = String(hillierVal);
    corrNaKatz = String(katzVal);
    isPseudoHyponatremia = measNa < 135 && naGlu !== null && hillierVal >= 135;
    if (measNa >= 135 || isPseudoHyponatremia) {
      naContraShow = true;
      bolusText = 'CONTRAINDICATED';
      bolusColor = '#fca5a5';
      bolusSubtitle = isPseudoHyponatremia
        ? `Hyperglycemic Pseudohyponatremia (Corrected Na⁺ ${hillierVal} ≥ 135 mEq/L) — Treat hyperglycemia; 3% NaCl contraindicated`
        : `Na⁺ ${measNa} ≥ 135 mEq/L — 3% NaCl is contraindicated`;
      deltaNaLiterText = 'N/A';
      adrogueRateText = isPseudoHyponatremia ? 'Blocked (Corrected Na⁺ ≥ 135)' : 'Blocked (Na⁺ ≥ 135)';
      adrogueRateColor = 'var(--signal-red)';
    } else {
      const isPediatric = age !== null && age < 15;
      const bolus = ELECTROLYTE_ENGINE.calcHyponatremiaBolus(isPediatric ? weight : (weight || 60), isPediatric);
      bolusText = bolus ? `${bolus.bolusRange || `${bolus.bolusMl} mL`}` : ENTER_WEIGHT;
      bolusColor = '#fef08a';
      bolusSubtitle = isPediatric ? 'Pediatric 2 mL/kg over 10-20 min' : 'Adult fixed bolus over 10-20 min';
      const fluid = f['na-fluid-choice'] || 'nacl_3';
      const deltaTarget = numOrNull(f.naTargetDelta) ?? 6;
      if (deltaTarget > 8 || (measNa < 105 && deltaTarget > 6)) {
        naOdsWarning = measNa < 105
          ? `ODS ALERT: Target ΔNa⁺ ${deltaTarget} mEq/L/24h exceeds 4–6 mEq/L safety limit for severe hyponatremia (Na⁺ < 105).`
          : `ODS ALERT: Target ΔNa⁺ ${deltaTarget} mEq/L/24h exceeds maximum 8 mEq/L/24h ceiling.`;
      }
      const deltaLiter = ELECTROLYTE_ENGINE.calcAdrogueMadias(measNa, fluid, tbw);
      deltaNaLiterText = deltaLiter === null ? '-- mEq/L' : `${deltaLiter > 0 ? '+' : ''}${deltaLiter} mEq/L`;
      naFluidAlertShow = deltaLiter !== null && deltaLiter <= 0;
      const infusion = ELECTROLYTE_ENGINE.calcHyponatremiaInfusionRate(deltaTarget, deltaLiter);
      if (infusion && infusion.mlPerHour > 0) {
        adrogueRateText = `${infusion.mlPerHour} mL/hr`;
      } else {
        adrogueRateText = deltaLiter === null ? ENTER_WEIGHT : '-- mL/hr';
      }
    }
  }

  let fwdLitersText = '-- L';
  let fwdD5wRateText = '-- mL/hr';
  if (measNa !== null && measNa > 145) {
    const fwd = ELECTROLYTE_ENGINE.calcFreeWaterDeficit(measNa, tbw, 140);
    fwdLitersText = fwd ? `${fwd.totalFwdLiters} L` : ENTER_WEIGHT;
    fwdD5wRateText = fwd ? `${fwd.d5wHourlyRateMlHr} mL/hr` : ENTER_WEIGHT;
  } else if (measNa !== null) {
    fwdLitersText = '0.0 L';
    fwdD5wRateText = '0 mL/hr (Na ≤ 145 mEq/L — No Free Water Deficit)';
  }

  // 3. Potassium
  // The engine rejects K⁺ ≤ 0. Such a value is reported as invalid and treated as not entered,
  // so no deficit, infusion or KCl order is built from it (and render never throws).
  const kEntered = numOrNull(f.k);
  const kInvalid = kEntered !== null && !(kEntered > 0);
  const hypok = kInvalid ? null : kEntered;
  const kHypoContraShow = hypok !== null && hypok < 3.5;
  let hypokSeverityText = kInvalid ? 'Invalid K⁺ value' : '--';
  let hypokSeverityHtml = kInvalid ? '<span style="color:var(--clin-danger); font-weight:700;">Invalid K⁺ value — not used for any order</span>' : '--';
  let hypokDeficitText = '-- mEq';
  if (hypok !== null) {
    const kDef = ELECTROLYTE_ENGINE.calcPotassiumDeficit(hypok);
    if (hypok >= 5.0) {
      hypokSeverityText = 'Hyperkalemic (≥5.0) — See Part A Protocol';
      hypokSeverityHtml = '<span style="color:var(--clin-danger); font-weight:700;">Hyperkalemic (≥5.0) — See Part A Protocol</span>';
      hypokDeficitText = '0 mEq';
    } else {
      hypokSeverityText = kDef.severity;
      hypokSeverityHtml = kDef.severity;
      hypokDeficitText = `~${kDef.deficitMeq} mEq`;
    }
  }

  const kRoute = f['k-iv-route'] || 'peripheral';
  const isCentralK = kRoute === 'central';
  const kFluidSel = f['k-iv-fluid'] || '1000_nss';
  const kFluidVol = kFluidSel.startsWith('500') ? 500 : 1000;
  const kclMeqAdded = numOrNull(f['k-iv-meq']);
  const kPumpRate = numOrNull(f.kIvRate);

  let kInfusion = null;
  let kDeliveryRateText = '4.0 mEq/hr';
  let kDurationText = '10 hrs per 1,000 mL bottle (40 mEq/L)';
  let kAlertClass = 'alert-box alert-success';
  let kAlertHtml = '';

  if (kInvalid) {
    kDeliveryRateText = '0.0 mEq/hr';
    kDurationText = 'N/A — enter a valid serum K⁺';
    kAlertClass = 'alert-box alert-danger';
    kAlertHtml = `<span><strong>NOT CALCULATED:</strong> Serum K⁺ ${kEntered} mEq/L is not a valid value. Correct it before planning IV KCl.</span>`;
  } else if (hypok !== null && hypok >= 5.0) {
    kInfusion = null;
    kDeliveryRateText = '0.0 mEq/hr';
    kDurationText = 'N/A — IV KCl Infusion is Blocked';
    kAlertClass = 'alert-box alert-danger';
    kAlertHtml = `<span><strong>CONTRAINDICATED:</strong> Serum K⁺ is ${hypok} mEq/L (≥ 5.0 mEq/L). Intravenous Potassium infusion is <strong>STRICTLY CONTRAINDICATED</strong> (risk of fatal hyperkalemic arrest). Follow Emergency Hyperkalemia Protocol in Part A above!</span>`;
  } else {
    kInfusion = ELECTROLYTE_ENGINE.calcPotassiumInfusion({
      fluidVolumeMl: kFluidVol,
      kclMeqAdded,
      pumpRateMlHr: kPumpRate,
      isCentralLine: isCentralK,
      serumK: hypok,
    });
    if (kInfusion) {
      kDeliveryRateText = `${kInfusion.rateMeqHr} mEq/hr`;
      kDurationText = `${kInfusion.bottleDurationHrs} hrs per ${kFluidVol} mL bottle (${kInfusion.concMeqL} mEq/L)`;
      if (kInfusion.safety.isBlocked) {
        kAlertClass = 'alert-box alert-danger';
        kAlertHtml = `<span><strong>BLOCKED:</strong> ${kInfusion.safety.warnings.join('<br>')}</span>`;
      } else if (!kInfusion.safety.isSafe) {
        kAlertClass = 'alert-box alert-warning';
        kAlertHtml = `<span><strong>CAUTION:</strong> ${kInfusion.safety.warnings.join('<br>')}</span>`;
      } else {
        kAlertClass = 'alert-box alert-success';
        kAlertHtml = `<span>✓ Safe infusion for ${isCentralK ? 'Central Venous Line' : 'Peripheral line'} (${kInfusion.rateMeqHr} mEq/hr, ${kInfusion.concMeqL} mEq/L).</span>`;
      }
    } else {
      // No valid KCl amount or pump rate: never leave the initial example values on screen.
      kDeliveryRateText = '-- (enter KCl mEq and pump rate)';
      kDurationText = '-- (enter KCl mEq and pump rate)';
    }
  }

  // 4. Acidosis & Bicarbonate
  const currHco3 = numOrNull(f.hco3);
  const targetHco3 = parseFloat(f['acid-hco3-target']) || 15;
  const isSevereAcid = Boolean(f['acid-severe-switch']);
  const bicarbForm = f['acid-formulation'] || '75';
  const ph = numOrNull(f.ph);
  const etiology = f['acid-etiology'] || 'lactic_sepsis';
  const isToxAlkalinization = etiology === 'toxicology_tca' || etiology === 'toxicology_salicylate';
  const isAlkalemic = ph !== null && (isToxAlkalinization ? ph > 7.55 : (ph >= 7.45 || (currHco3 !== null && currHco3 >= 28 && ph >= 7.40)));
  let bicarbDeficit = null;
  let bicarbTotalText = '--';
  let bicarbHalfText = 'Enter serum HCO₃⁻';
  let bicarbFormBadge = bicarbForm === '75' ? '7.5% GPO (44.6 mEq/amp)' : '8.4% Int (50 mEq/amp)';
  let bicarbPushHtml =
    bicarbForm === '75'
      ? 'Give <strong>1 - 2 ampules (50 - 100 mL = 44.6 - 89.2 mEq of 7.5% NaHCO₃)</strong> slow IV push over 2 - 5 min in severe cardiac instability.'
      : 'Give <strong>1 - 2 ampules (50 - 100 mL = 50 - 100 mEq of 8.4% NaHCO₃)</strong> slow IV push over 2 - 5 min in severe cardiac instability.';
  let bicarbRecipeHtml =
    bicarbForm === '75'
      ? 'Add <strong>3.5 ampules (175 mL = 156 mEq) of 7.5% NaHCO₃</strong> into <strong>825-850 mL D5W</strong> (or <strong>2 ampules in 400-500 mL D5W</strong>) to yield ~150 mEq/L. Infuse at <strong>100 - 250 mL/hr</strong>.'
      : 'Add <strong>3 ampules (150 mL = 150 mEq) of 8.4% NaHCO₃</strong> into <strong>850-1000 mL D5W</strong> to yield ~150 mEq/L. Infuse at <strong>100 - 250 mL/hr</strong>.';

  if (isAlkalemic) {
    bicarbTotalText = '0';
    bicarbHalfText = isToxAlkalinization
      ? 'Target pH exceeded (pH > 7.55) — Hold Sodium Bicarbonate'
      : 'Alkalemia present (pH ≥ 7.45) — Sodium Bicarbonate is contraindicated';
  } else if (currHco3 !== null && weight === null) {
    bicarbTotalText = '--';
    bicarbHalfText = 'Enter weight';
  } else if (currHco3 !== null) {
    bicarbDeficit = ELECTROLYTE_ENGINE.calcBicarbonateDeficit(weight, currHco3, targetHco3, isSevereAcid);
    if (bicarbDeficit) {
      bicarbTotalText = `${bicarbDeficit.deficitMeq}`;
      bicarbHalfText =
        bicarbForm === '75'
          ? `50% Target: ~${bicarbDeficit.halfDeficitMeq} mEq in 4-8h (~${bicarbDeficit.ampules75HalfExact} amp / ${bicarbDeficit.volume75MlHalf} mL of 7.5%)`
          : `50% Target: ~${bicarbDeficit.halfDeficitMeq} mEq in 4-8h (~${bicarbDeficit.ampules84HalfExact} amp / ${bicarbDeficit.volume84MlHalf} mL of 8.4%)`;
    } else {
      bicarbTotalText = '0';
      bicarbHalfText = 'Target reached (No deficit, Current HCO₃⁻ ≥ Target)';
    }
  }

  const pco2 = parseFloat(f.pco2) || 35;
  const akiStage = intOrNull(f['acid-aki-stage']);
  const bicarbDecision = ELECTROLYTE_ENGINE.evaluateBicarbonateIndication({ etiology, ph, akinStage: akiStage, pco2 });

  const salicylateShow = etiology === 'toxicology_salicylate';
  const salRep = salicylateShow ? ELECTROLYTE_ENGINE.calcSalicylateAlkalinization({ weightKg: weight, formulation: bicarbForm }) : null;
  const salicylateRecipe = salRep ? salRep.recipe : '';
  const salicylateRate = salRep ? (salRep.recommendedRateMlHr ?? ENTER_WEIGHT) : '';

  let acidGuidanceClass = 'alert-box alert-warning';
  let acidGuidanceHtml = `<span><strong>${bicarbDecision.summary}</strong></span>`;
  if (bicarbDecision.contraindicated) {
    acidGuidanceClass = 'alert-box alert-danger';
  } else if (bicarbDecision.recommended) {
    acidGuidanceClass = 'alert-box alert-success';
    if (etiology === 'lactic_sepsis' && akiStage >= 2) {
      acidGuidanceHtml =
        '<span><strong>BICAR-ICU Landmark Evidence (Lancet 2018):</strong> In severe acidemia (pH ≤ 7.20) with AKI Stage 2-3 (n=182), NaHCO₃ infusion significantly <strong>reduced 28-day mortality from 63% to 46%</strong> (p=0.0283, ARR 17%, NNT=6), <strong>reduced RRT requirement from 73% to 51%</strong> (p=0.002, ARR 22%, NNT=5), and increased RRT-free days to 24 vs 20 days (p=0.006).</span>';
    }
  }
  if (bicarbDecision.recommended && bicarbDecision.cautions.length) {
    acidGuidanceClass = 'alert-box alert-warning';
    acidGuidanceHtml += `<div><strong>${bicarbDecision.cautions.join('<br>')}</strong></div>`;
  }

  // 5. Calcium, Magnesium & Phosphate
  const ica = numOrNull(f.ica);
  const totCa = numOrNull(f.totalCa);
  // A negative Mg²⁺ is rejected by the engine: reported as invalid, never dosed.
  const mgEntered = numOrNull(f.mg);
  const mgInvalid = mgEntered !== null && !(mgEntered >= 0);
  const mg = mgInvalid ? null : mgEntered;
  const po4 = numOrNull(f.po4);
  const isArrhythmia = Boolean(f['min-mg-arrhythmia']);

  let caStatus = '--';
  let caStatusColor = 'var(--color-on-dark)';
  let caDesc = 'Enter lab values';
  let caTreatHtml = '<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--graphite);">Enter Direct Ionized Calcium or Total Calcium to see real-time protocol.</p>';
  if (ica !== null || totCa !== null) {
    const caEval = ELECTROLYTE_ENGINE.evaluateCalcium(ica || 0, totCa || 0, alb || 4.0);
    if (caEval.status.includes('hypo')) {
      caStatus = caEval.status.includes('severe') ? 'SEVERE HYPO' : 'HYPOCALCEMIA';
      caStatusColor = '#f87171';
      caDesc = caEval.primaryType === 'ionized' ? `iCa ${ica} mmol/L (Normal 1.15 - 1.33)` : `Total Ca ${totCa} mg/dL (Payne Corrected: ${caEval.payneCorrectedCa || totCa} mg/dL)`;
      caTreatHtml = '<strong>Acute Hypocalcemia Protocol:</strong><p style="margin:4px 0 0; color:var(--ink);">• <strong>10% Calcium Gluconate 10-20 mL (1-2g) in 100 mL D5W</strong> IV over 10-20 min.<br>• Follow with infusion: <strong>10-20g in 1,000 mL D5W at 0.5 - 1.5 mg elemental Ca/kg/hr</strong> (10% Ca Gluconate = 9.3 mg elemental Ca/mL of undiluted stock; calculate the pump rate from the final bag concentration).</p>';
    } else if (caEval.status.includes('hyper')) {
      caStatus = caEval.status.includes('crisis') ? 'HYPER CRISIS' : 'HYPERCALCEMIA';
      caStatusColor = '#fbbf24';
      caDesc = caEval.primaryType === 'ionized' ? `iCa ${ica} mmol/L (High > 1.33)` : `Total Ca ${totCa} mg/dL (Payne Corrected: ${caEval.payneCorrectedCa || totCa} mg/dL)`;
      caTreatHtml = '<strong>Hypercalcemia Protocol (IV Calcium Contraindicated):</strong><p style="margin:4px 0 0; color:var(--ink);">• <strong>0.9% NaCl Normal Saline 200 - 500 mL/hr</strong> (target UO 100-150 mL/hr).<br>• <strong>Calcitonin 4 - 8 IU/kg SC/IM q12h</strong> (rapid onset in 4-6h).<br>• <strong>Zoledronic acid 4 mg IV</strong> over 15 min (or Pamidronate 60-90 mg).</p>';
    } else {
      caStatus = 'NORMAL';
      caStatusColor = '#34d399';
      caDesc = caEval.primaryType === 'ionized' ? `iCa ${ica} mmol/L (Normal)` : `Total Ca ${totCa} mg/dL (Payne Corrected: ${caEval.payneCorrectedCa || totCa} mg/dL)`;
      caTreatHtml = `<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--signal-emerald);">✓ Serum Calcium is within physiological normal range${caEval.isPseudohypocalcemia ? ' (Pseudohypocalcemia normalized by Albumin correction)' : ''}.</p>`;
    }
  }

  let mgStatus = '--';
  let mgStatusColor = 'var(--color-on-dark)';
  let mgDesc = mgInvalid ? 'Mg²⁺ value is not valid (negative): not used for any order' : 'Enter lab values';
  let mgTreatHtml = '<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--graphite);">Enter Serum Magnesium to calculate infusion rate and dosing.</p>';
  if (mg !== null) {
    const mgRep = ELECTROLYTE_ENGINE.calcMgRepletion(mg, isArrhythmia, egfr);
    const egfrLabel = egfr === null ? '-- (assume normal; reduce 50% if eGFR < 30)' : `${egfr} mL/min`;
    if (mgRep.contraindicated) {
      mgStatus = 'HYPERMAGNESEMIA';
      mgStatusColor = '#f87171';
      mgDesc = `Mg²⁺ ${mg} mg/dL (Elevated > 2.4)`;
      mgTreatHtml = '<strong>Hypermagnesemia Protocol (IV Mg Contraindicated):</strong><p style="margin:4px 0 0; color:var(--ink);">Discontinue all Magnesium sources. If symptomatic (hypotension/loss of DTR/arrhythmia), give <strong>10% Calcium Gluconate 10-20 mL IV</strong> over 5-10 min to antagonize neuromuscular effects.</p>';
    } else if (isArrhythmia || mg < 1.0) {
      mgStatus = mg < 1.7 ? 'SEVERE HYPO / ARREST' : 'ARRHYTHMIA / ARREST';
      mgStatusColor = '#f87171';
      mgDesc = `Mg²⁺ ${mg} mg/dL (eGFR ${egfrLabel})`;
      mgTreatHtml = `<strong>Emergency MgSO₄ Dosing:</strong><p style="margin:4px 0 0; color:var(--ink);">• <strong>${mgRep.emergencyPush}</strong>.<br>• Maintenance: <strong>${mgRep.maintenanceInfusion}</strong>.<br>• ${mgRep.monitoring}</p>`;
    } else if (mg < 1.7) {
      mgStatus = 'HYPOMAGNESEMIA';
      mgStatusColor = '#fbbf24';
      mgDesc = `Mg²⁺ ${mg} mg/dL (eGFR ${egfrLabel})`;
      mgTreatHtml = `<strong>MgSO₄ Repletion Regimen:</strong><p style="margin:4px 0 0; color:var(--ink);">• IV Option: <strong>${mgRep.ivOption}</strong>.<br>• Oral Option: <strong>${mgRep.oralRegimen}</strong>.</p>`;
    } else {
      mgStatus = 'NORMAL';
      mgStatusColor = '#34d399';
      mgDesc = `Mg²⁺ ${mg} mg/dL (Normal 1.7 - 2.4)`;
      mgTreatHtml = '<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--signal-emerald);">✓ Serum Magnesium is within normal physiological range.</p>';
    }
  }

  let po4Status = '--';
  let po4StatusColor = 'var(--color-on-dark)';
  let po4Desc = 'Enter lab values';
  let caPo4ProductText = 'Ca × PO₄ = --';
  let caPo4ProductColor = 'var(--signal-emerald)';
  let po4GuidanceHtml = 'Enter PO₄ to evaluate precipitation gate and weight-adjusted dose.';
  if (po4 !== null) {
    const po4Rep = ELECTROLYTE_ENGINE.calcPhosphateRepletion(po4, totCa, weight);
    // The engine returns null for an impossible value (negative); 0 mg/dL is a valid, critical result.
    if (!po4Rep) {
      po4Status = 'INVALID';
      po4StatusColor = '#f87171';
      po4Desc = `PO₄³⁻ ${po4} mg/dL (invalid value)`;
    } else if (po4 < 1.0) {
      po4Status = 'SEVERE HYPO';
      po4StatusColor = '#f87171';
      po4Desc = `PO₄³⁻ ${po4} mg/dL (Critical < 1.0)`;
    } else if (po4 < 2.5) {
      po4Status = 'HYPOPHOSPHATEMIA';
      po4StatusColor = '#fbbf24';
      po4Desc = `PO₄³⁻ ${po4} mg/dL (Moderate 1.0 - 2.4)`;
    } else if (po4 > 4.5) {
      po4Status = 'HYPERPHOSPHATEMIA';
      po4StatusColor = '#f87171';
      po4Desc = `PO₄³⁻ ${po4} mg/dL (Elevated > 4.5)`;
    } else {
      po4Status = 'NORMAL';
      po4StatusColor = '#34d399';
      po4Desc = `PO₄³⁻ ${po4} mg/dL (Normal 2.5 - 4.5)`;
    }
    if (po4Rep && po4Rep.caPo4Product !== null) {
      caPo4ProductText = `Ca × PO₄ = ${po4Rep.caPo4Product} mg²/dL²`;
      caPo4ProductColor = po4Rep.isPrecipitationRisk ? 'var(--signal-red)' : 'var(--signal-emerald)';
    } else {
      caPo4ProductText = 'Ca × PO₄ = -- (enter Total Ca mg/dL)';
      caPo4ProductColor = ica !== null && ica > 1.33 ? 'var(--signal-red)' : 'var(--graphite)';
    }
    const icaHyperWarn = totCa === null && ica !== null && ica > 1.33
      ? `<br><strong style="color:var(--clin-danger);">⚠️ Hypercalcemia (iCa²⁺ ${ica} mmol/L > 1.33) — enter Total Ca to verify Ca × PO₄ &lt; 55 before IV phosphate!</strong>`
      : '';
    if (!po4Rep) {
      po4GuidanceHtml = `<strong>Invalid phosphate value:</strong> PO₄ ${po4} mg/dL cannot be evaluated — re-enter serum phosphate (≥ 0 mg/dL).`;
    } else if (po4 < 2.5 && !(weight > 0)) {
      po4GuidanceHtml = `<strong>Dose:</strong> ${ENTER_WEIGHT}${icaHyperWarn}`;
    } else if (po4 < 2.5 && po4Rep) {
      po4GuidanceHtml = `<strong>Dose:</strong> ${po4Rep.recommendedDoseMmol} mmol IV (${po4Rep.infusionDuration}).<br><strong>Safety:</strong> ${po4Rep.safetyGate}${icaHyperWarn}`;
    } else if (po4 > 4.5 && po4Rep) {
      po4GuidanceHtml = `<strong>Hyperphosphatemia Alert (IV Phosphate Contraindicated):</strong><br><strong>Management:</strong> ${po4Rep.management}<br><strong>Safety:</strong> ${po4Rep.safetyGate}${icaHyperWarn}`;
    } else if (po4 >= 2.5 && po4 <= 4.5) {
      po4GuidanceHtml = `✓ Serum Phosphate is within normal range (2.5 - 4.5 mg/dL).${icaHyperWarn}`;
    }
  }

  // 6. Gaps & Fractional Excretions
  const naGap = numOrNull(f.na);
  const clGap = numOrNull(f.cl);
  const hco3Gap = numOrNull(f.hco3);
  let gapCorrText = '--';
  let gapInterpText = '--';
  let deltaRatioText = '--';
  let deltaInterpText = 'Enter Na⁺, Cl⁻, and HCO₃⁻ to calculate Delta-Delta ratio.';
  let correctedAgValue = null;
  if (naGap !== null && clGap !== null && hco3Gap !== null) {
    const agResult = ELECTROLYTE_ENGINE.calcAnionGap(naGap, clGap, hco3Gap, alb || 4.0);
    if (agResult) {
      correctedAgValue = agResult.correctedAg;
      gapCorrText = String(agResult.correctedAg);
      gapInterpText = agResult.interpretation;
      const dd = ELECTROLYTE_ENGINE.calcDeltaDelta(agResult.correctedAg, hco3Gap);
      if (dd && dd.deltaRatio !== null) {
        deltaRatioText = String(dd.deltaRatio);
        deltaInterpText = dd.interpretation;
      } else {
        deltaRatioText = '--';
        deltaInterpText = dd ? dd.interpretation : '--';
      }
    }
  }

  const measOsm = numOrNull(f.osm);
  const bun = numOrNull(f.bun);
  const ethanol = numOrNull(f.ethanol);
  let osmGapText = '--';
  const gluEntered = numOrNull(f.glu); // the gap needs the measured glucose, not the sodium-correction default
  if (measOsm !== null && naGap !== null && gluEntered !== null && bun !== null) {
    const osmGap = ELECTROLYTE_ENGINE.calcOsmolarGap(measOsm, naGap, gluEntered, bun, ethanol !== null ? ethanol : 0);
    if (osmGap) osmGapText = `${osmGap.osmolarGap > 0 ? '+' : ''}${osmGap.osmolarGap}`;
  }

  const uNa = numOrNull(f.uNa);
  const uK = numOrNull(f.uK);
  const uCl = numOrNull(f.uCl);
  let uagInterpText = 'Enter Urine Na⁺, K⁺, and Cl⁻ to calculate Urine Anion Gap';
  let measuredUag = null; // null unless all three urine electrolytes are entered
  // Measured urine pH: null when blank or outside the physiological 4.0–9.0 range, never a wizard default.
  const uPhEntered = numOrNull(f.uPh);
  const measuredUrinePh = uPhEntered !== null && uPhEntered >= 4.0 && uPhEntered <= 9.0 ? uPhEntered : null;
  if (uNa !== null && uK !== null && uCl !== null) {
    const uGaps = ELECTROLYTE_ENGINE.calcUrineGaps(uNa, uK, uCl);
    if (uGaps) measuredUag = uGaps.urineAnionGap;
    if (uGaps) uagInterpText = `${uGaps.uagInterpretation} (UAG = ${uGaps.urineAnionGap} mEq/L)`;
  }

  const uCr = numOrNull(f.uCr);
  const sCr = numOrNull(f.cr);
  let feNaVal = '-- %';
  let feNaInterp = 'Requires U_Na, S_Na, U_Cr, S_Cr';
  let feUreaVal = '-- %';
  let feUreaInterp = 'Requires U_Urea, S_Urea, U_Cr, S_Cr';
  let feUrateVal = '-- %';
  let feUrateInterp = 'Requires U_Urate, S_Urate, U_Cr, S_Cr';
  let feCccrVal = '--';
  let feCccrInterp = 'Requires U_Ca, S_Ca, U_Cr, S_Cr';
  if (uCr !== null && sCr !== null) {
    const sUreaInput = numOrNull(f['fe-s-urea']);
    const sUrea = sUreaInput !== null ? sUreaInput : bun !== null ? Math.round(bun * 2.14 * 10) / 10 : 0;
    const fe = ELECTROLYTE_ENGINE.calcFractionalExcretions({
      uNa: uNa ?? 0,
      sNa: naGap ?? 0,
      uUrea: numOrNull(f.uUrea) ?? 0,
      sUrea,
      uUrate: numOrNull(f.uUrate) ?? 0,
      sUrate: numOrNull(f['fe-s-urate']) ?? 0,
      uCr,
      sCr,
      uCa: numOrNull(f['fe-u-ca']) ?? 0,
      sCa: totCa ?? 0,
    });
    feNaVal = fe.feNa !== undefined ? `${fe.feNa} %` : '-- %';
    feNaInterp = fe.feNaInterp || feNaInterp;
    feUreaVal = fe.feUrea !== undefined ? `${fe.feUrea} %` : '-- %';
    feUreaInterp = fe.feUreaInterp || feUreaInterp;
    feUrateVal = fe.feUrate !== undefined ? `${fe.feUrate} %` : '-- %';
    feUrateInterp = fe.feUrateInterp || feUrateInterp;
    feCccrVal = fe.cccr !== undefined ? `${fe.cccr}` : '--';
    feCccrInterp = fe.cccrInterp || feCccrInterp;
  }

  // 7. Diagnostic Workup Wizards
  const naWorkup = ELECTROLYTE_ENGINE.evaluateHyponatremiaWorkup({
    serumOsm: f['w-na-tonicity'] === 'hyper' ? 305 : f['w-na-tonicity'] === 'iso' ? 285 : 260,
    uOsm: f['w-na-uosm'] === 'dilute' ? 80 : 350,
    volumeStatus: f['w-na-vol'],
    uNa: f['w-na-una'] === 'high' ? 45 : 15,
  });
  const hyperNaWorkup = ELECTROLYTE_ENGINE.evaluateHypernatremiaWorkup({
    uOsm: f['w-hyperna-uosm'] === 'dilute' ? 150 : f['w-hyperna-uosm'] === 'intermediate' ? 500 : 900,
    responseToDdavp: f['w-hyperna-ddavp'],
  });
  const kWorkup = ELECTROLYTE_ENGINE.evaluateHypokalemiaWorkup({
    spotUKCrRatio: f['w-k-spot'] === 'low' ? 1.0 : 2.5,
    bpStatus: f['w-k-bp'],
    acidBaseStatus: f['w-k-ab'],
    uCl: f['w-k-ucl'] === 'low' ? 10 : 30,
  });
  const hyperKWorkup = ELECTROLYTE_ENGINE.evaluateHyperkalemiaWorkup({
    isHemolyzed: f['w-hyperk-shift'] === 'hemolysis',
    transcellularTrigger: f['w-hyperk-shift'] === 'shift',
    gfr: f['w-hyperk-gfr'] === 'low' ? 20 : 70,
    spotUKCrRatio: f['w-hyperk-spot'] === 'low' ? 1.2 : 3.0,
  });
  const acidoWorkup = ELECTROLYTE_ENGINE.evaluateMetabolicAcidosisWorkup({
    anionGap: f['w-acido-ag'] === 'high' ? 18 : 8,
    uag: f['w-acido-uag'] === 'neg' ? -15 : 15,
    urinePh: f['w-acido-uph'] === 'alk' ? 6.2 : 5.0,
    serumK: hypok,
  });
  const alkaloWorkup = ELECTROLYTE_ENGINE.evaluateMetabolicAlkalosisWorkup({
    uCl: f['w-alkalo-ucl'] === 'low' ? 10 : 35,
    bpStatus: f['w-alkalo-bp'],
  });
  const caWorkup = ELECTROLYTE_ENGINE.evaluateCalciumWorkup({
    isHypercalcemia: f['w-ca-type'] === 'hyper',
    pthStatus: f['w-ca-pth'] === 'high' ? 'elevated' : 'suppressed',
    cccr: f['w-ca-cccr'] === 'low' ? 0.005 : 0.03,
  });

  // 8. A4 Print Orders HTML (always live and in sync with screen decisions)
  const ordersList = [];
  if (measNa !== null) {
    if (isPseudoHyponatremia) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-urgent);">Pseudohyponatremia</strong> (Measured Na⁺ ${measNa}, Corrected Na⁺ ${corrNaHillier} mEq/L)</td><td>Hyperglycemia-induced osmotic shift — <strong>3% NaCl is CONTRAINDICATED</strong>. Treat hyperglycemia (insulin + isotonic saline per DKA/HHS protocol).</td><td>--</td><td>Recheck Na⁺ and Glucose q2-4h</td></tr>`);
    } else if (measNa < 135) {
      const fluidText = NA_FLUID_LABELS[f['na-fluid-choice']] || f['na-fluid-choice'];
      const odsCeilingText = measNa < 105 ? 'Max +4–6 mEq/L/24h (High ODS risk, Na⁺ < 105)' : 'Max +8 mEq/L/24h';
      ordersList.push(`<tr><td><strong style="color:var(--clin-danger);">Hyponatremia</strong> (Na⁺ ${measNa} mEq/L)</td><td>• <strong>Acute Emergency:</strong> 3% NaCl ${bolusText} IV over 10-20 min (for seizures/herniation)<br>• <strong>Maintenance:</strong> ${fluidText} at ${adrogueRateText}${naOdsWarning ? `<br><strong style="color:var(--clin-danger);">${naOdsWarning}</strong>` : ''}</td><td>Bolus ${bolusText} / Drip ${adrogueRateText}</td><td>Recheck Na⁺ in 20m post-bolus, then q4h (${odsCeilingText})</td></tr>`);
    } else if (measNa > 145) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-danger);">Hypernatremia</strong> (Na⁺ ${measNa} mEq/L)</td><td>5% Dextrose in Water (D5W) IV infusion + Enteral free water via NG tube (FWD: ${fwdLitersText})</td><td><strong>${fwdD5wRateText}</strong></td><td>Serum Na⁺ q4h (Max drop ≤ 10 mEq/L in 24h)</td></tr>`);
    } else {
      ordersList.push(`<tr><td><strong>Serum Sodium</strong></td><td>Normal range (135 - 145 mEq/L) — No hypertonic / hypotonic sodium correction indicated</td><td>--</td><td>Routine daily labs</td></tr>`);
    }
  }

  // RCUK 2025 insulin-glucose safeguard: low pre-treatment glucose needs a follow-on 10% glucose infusion.
  const kGlu = numOrNull(f.glu);
  // The infusion is conditional on insulin actually being given (and, without a known value, on the threshold).
  const INSULIN_GLUCOSE_SAFEGUARD = `<br>• ${kGlu !== null && kGlu < 126 ? '<strong style="color:var(--clin-danger);">Pre-treatment glucose ' + kGlu + ' mg/dL (&lt; 126 mg/dL / 7 mmol/L): once insulin is given, follow with 10% glucose 50 mL/hr for 5 hr</strong>' : 'Once insulin is given, if pre-treatment glucose was &lt; 126 mg/dL (7 mmol/L): follow with 10% glucose 50 mL/hr for 5 hr'}; capillary glucose at 15, 30, 60, 90 and 120 min, then hourly for 6 hr`;
  if (hypok !== null) {
    if (hypok < 3.5 && (!kInfusion || kInfusion.safety.isBlocked)) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-urgent);">Hypokalemia</strong> (K⁺ ${hypok} mEq/L)</td><td><strong style="color:var(--clin-danger);">KCl NOT ORDERED (infusion settings blocked)</strong><br>${kInfusion ? kInfusion.safety.warnings.join('<br>') : 'Invalid infusion settings'}</td><td>--</td><td>Continuous ECG / Telemetry; K⁺ &amp; Mg²⁺ q4h</td></tr>`);
    } else if (hypok < 3.5) {
      const kFluidName = K_FLUID_LABELS[kFluidSel] || kFluidSel;
      ordersList.push(`<tr><td><strong style="color:var(--clin-urgent);">Hypokalemia</strong> (K⁺ ${hypok} mEq/L)</td><td>${kFluidName} + KCl ${kInfusion.kclMeqAdded} mEq via <strong>${kRoute.toUpperCase()}</strong> line (Deficit: ${hypokDeficitText})</td><td><strong>${kInfusion.pumpRateMlHr} mL/hr</strong> (${kDeliveryRateText})</td><td>Continuous ECG / Telemetry; K⁺ &amp; Mg²⁺ q4h</td></tr>`);
    } else if (hypok >= 6.5) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-danger);">Severe Hyperkalemia</strong> (K⁺ ${hypok} mEq/L)</td><td>• <strong>10% Calcium Gluconate 10-20 mL IV</strong> over 2-5 min<br>• <strong>Regular Insulin 10 units IV + D50W 50 mL</strong> over 5 min${INSULIN_GLUCOSE_SAFEGUARD}<br>• <strong>Lokelma 10g PO TID</strong></td><td>Emergency STAT Protocol</td><td>Continuous ECG monitor; Repeat K⁺ in 1-2h</td></tr>`);
    } else if (hypok >= 6.0) {
      // RCUK 2025: moderate hyperkalemia (6.0-6.4) gets an insulin-glucose shift whether or not the ECG has changed.
      ordersList.push(`<tr><td><strong style="color:var(--clin-danger);">Moderate Hyperkalemia</strong> (K⁺ ${hypok} mEq/L)</td><td>• <strong>Obtain 12-lead ECG STAT</strong> (if ECG changes: add 10% Calcium Gluconate 10-20 mL IV)<br>• <strong>Regular Insulin 10 units IV + D50W 50 mL</strong> over 5 min (K⁺ 6.0-6.4, RCUK 2025)${INSULIN_GLUCOSE_SAFEGUARD}<br>• <strong>Lokelma 10g PO TID</strong> / potassium excretion measures; IV KCl contraindicated</td><td>Insulin-glucose shift + ECG</td><td>Continuous ECG monitor; Capillary glucose q1h for 6h; Repeat K⁺ in 1-2h</td></tr>`);
    } else if (hypok >= 5.5) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-danger);">Moderate Hyperkalemia</strong> (K⁺ ${hypok} mEq/L)</td><td>• <strong>Obtain 12-lead ECG STAT</strong> (if ECG changes: give 10% Calcium Gluconate 10-20 mL IV + Regular Insulin 10U + D50W 50 mL)${INSULIN_GLUCOSE_SAFEGUARD}<br>• <strong>Lokelma 10g PO TID</strong> / potassium excretion measures; IV KCl contraindicated</td><td>ECG-guided STAT Protocol</td><td>Continuous ECG monitor; Repeat K⁺ in 1-2h</td></tr>`);
    } else if (hypok >= 5.0) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-urgent);">Mild hyperkalemia</strong> (K⁺ ${hypok} mEq/L, ≥ 5.0)</td><td>IV potassium contraindicated</td><td>--</td><td>Repeat K⁺; review ECG, medications and renal function</td></tr>`);
    } else {
      ordersList.push(`<tr><td><strong>Serum Potassium</strong></td><td>Target range (3.5 - 5.0 mEq/L) — No acute potassium intervention required</td><td>--</td><td>Routine monitoring</td></tr>`);
    }
  }

  if (currHco3 !== null || ph !== null) {
    const acidLabs = `pH ${ph === null ? '--' : ph}, HCO₃⁻ ${currHco3 === null ? '--' : currHco3} mEq/L`;
    const needsDeficit = ['nagma_diarrhea_rta', 'toxicology_toxic_alcohol'].includes(etiology);
    const isDka = etiology === 'dka';
    const indicated = bicarbDecision.recommended && !isAlkalemic && (!needsDeficit || bicarbDeficit !== null);
    const isSalicylate = etiology === 'toxicology_salicylate';
    const isTca = etiology === 'toxicology_tca';
    // TCA alkalinization is a weight-based bolus, not a deficit replacement: it skips the deficit gate.
    const noDeficitOrReached = !isSalicylate && !isDka && !isTca && (currHco3 === null || bicarbDeficit === null || bicarbDeficit.halfDeficitMeq === 0);
    if (indicated && isTca) {
      const tcaBolus = weight > 0 ? `<strong>${Math.round(weight)}-${Math.round(weight * 2)} mEq</strong> NaHCO₃ IV bolus (1-2 mEq/kg)` : ENTER_WEIGHT;
      ordersList.push(`<tr><td><strong style="color:var(--clin-neuro);">TCA / Sodium Channel Blocker Toxicity</strong> (${acidLabs})</td><td>${[bicarbDecision.summary, ...bicarbDecision.cautions].join('<br>')}<br>Repeat bolus for QRS &gt; 100 ms; hold if blood pH &gt; 7.55.</td><td>${tcaBolus}</td><td>12-lead ECG (QRS) and ABG / VBG after each bolus; Serum K⁺ and Na⁺ q2-4h</td></tr>`);
    } else if (indicated && isSalicylate) {
      const pSal = ELECTROLYTE_ENGINE.calcSalicylateAlkalinization({ weightKg: weight, formulation: bicarbForm });
      ordersList.push(`<tr><td><strong style="color:var(--clin-neuro);">Metabolic Acidosis</strong> (${acidLabs})</td><td>${[bicarbDecision.summary, ...bicarbDecision.cautions].join('<br>')}<br>${pSal.recipe}</td><td>${pSal.recommendedRateMlHr === null ? ENTER_WEIGHT : `<strong>${pSal.recommendedRateMlHr}</strong>`}</td><td>Urine pH q1-2h, ABG / VBG q2h, Serum K⁺ q2-4h</td></tr>`);
    } else if (indicated && noDeficitOrReached) {
      ordersList.push(`<tr><td><strong style="color:var(--clin-urgent);">Metabolic Acidosis — REVIEW</strong> (${acidLabs})</td><td>${bicarbDecision.summary}<br><em>${currHco3 === null ? 'Enter serum HCO₃⁻ to calculate deficit: no infusion ordered.' : !(weight > 0) ? 'Enter weight to calculate deficit: no infusion ordered.' : 'Target reached / calculated replacement is 0 mEq: no infusion ordered.'}</em></td><td>--</td><td>ABG / VBG and Serum HCO₃⁻ recheck</td></tr>`);
    } else if (indicated) {
      const isDka = etiology === 'dka';
      ordersList.push(`<tr><td><strong style="color:var(--clin-neuro);">Metabolic Acidosis</strong> (${acidLabs})</td><td>${[bicarbDecision.summary, ...bicarbDecision.cautions].join('<br>')}${isDka ? '' : `<br>${bicarbFormBadge}: Isotonic NaHCO₃ in D5W (~150 mEq/L)<br><em>${bicarbHalfText}</em>`}</td><td>${isDka ? 'Over 2 hours' : '<strong>100 - 250 mL/hr</strong> (titrated)'}</td><td>ABG / VBG, Serum K⁺, and Ionized Ca²⁺ q2-4h</td></tr>`);
    } else {
      const reason = isAlkalemic
        ? `Alkalemia: IV bicarbonate not ordered. ${bicarbDecision.contraindicated ? '' : bicarbDecision.summary}`
        : bicarbDecision.recommended
          ? `IV bicarbonate not ordered: ${bicarbHalfText}`
          : bicarbDecision.summary;
      ordersList.push(`<tr><td><strong>Acid-Base Status</strong></td><td>${acidLabs}<br>${reason}</td><td>--</td><td>Monitor underlying condition</td></tr>`);
    }
  }

  const normalMinerals = [];
  [
    { name: 'Calcium', status: caStatus, desc: caDesc, html: caTreatHtml, monitor: 'Continuous ECG; Ionized Ca²⁺ q4h' },
    { name: 'Magnesium', status: mgStatus, desc: mgDesc, html: mgTreatHtml, rate: 'Infusion ≤ 1.0 g/hr (0.5 g/hr if eGFR &lt; 30)', monitor: 'Deep tendon reflexes, RR, and Mg²⁺ q4h' },
    { name: 'Phosphate', status: po4Status, desc: po4Desc, html: po4GuidanceHtml, monitor: 'Monitor K⁺ and Ca²⁺' },
  ].forEach((m) => {
    if (m.status === '--') return;
    if (m.status === 'NORMAL') {
      normalMinerals.push(`${m.name}: ${m.desc}`);
      return;
    }
    ordersList.push(`<tr><td><strong style="color:var(--color-accent-mid);">${m.name}: ${m.status}</strong> (${m.desc})</td><td>${m.html}</td><td>${(!m.status.startsWith('HYPER') && m.rate) || 'See order'}</td><td>${m.monitor}</td></tr>`);
  });
  if (normalMinerals.length > 0) {
    ordersList.push(`<tr><td><strong>Minerals (Ca / Mg / PO₄)</strong></td><td>${normalMinerals.join('<br>')}</td><td>--</td><td>Routine monitoring</td></tr>`);
  }

  const printOrdersHtml =
    ordersList.length > 0
      ? ordersList.join('')
      : '<tr><td colspan="4" style="text-align:center; color:var(--color-muted); padding:12px;">No laboratory values entered.</td></tr>';

  const esc = (v) =>
    v === undefined || v === null || v === ''
      ? '--'
      : String(v)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
  const naAssessLabel = measNa === null
    ? '--'
    : isPseudoHyponatremia
      ? 'Hyperglycemic Na⁺ shift (Corrected ≥ 135)'
      : measNa < 135
        ? 'Hyponatremia'
        : measNa > 145
          ? 'Hypernatremia'
          : 'Normonatremia';
  const printAssessHtml = `
    <tr><td><strong>Serum Sodium</strong></td><td>${esc(f.na)} mEq/L</td><td>Corrected: ${corrNaHillier} mEq/L</td><td>${naAssessLabel}</td></tr>
    <tr><td><strong>Serum Potassium</strong></td><td>${esc(f.k)} mEq/L</td><td>Deficit: ${hypokDeficitText}</td><td>${hypokSeverityText}</td></tr>
    <tr><td><strong>Anion Gap</strong></td><td>Na ${esc(f.na)} | Cl ${esc(f.cl)} | HCO₃ ${esc(f.hco3)}</td><td>Corrected AG: ${gapCorrText} mEq/L</td><td>${gapInterpText} (ΔΔ = ${deltaRatioText})</td></tr>
    <tr><td><strong>Osmolar Gap</strong></td><td>Meas: ${esc(f.osm)} mOsm/kg</td><td>Gap: ${osmGapText} mOsm/kg</td><td>${osmGapText !== '--' && parseFloat(osmGapText) > 10 ? 'High Osmolar Gap (>10)' : osmGapText !== '--' ? 'Normal' : '--'}</td></tr>
    <tr><td><strong>Fractional Excretions</strong></td><td>U_Cr ${esc(f.uCr)} | S_Cr ${esc(f.cr)}</td><td>FE_Na: ${feNaVal} | FE_Urea: ${feUreaVal}</td><td>${feNaInterp}</td></tr>
  `;

  const wt = f.wizardTouched || {};
  const workupLines = [];
  // Each row prints the workup that matches the direction of the disorder.
  // Default Tab 6 wizard selections are NOT asserted as diagnoses unless the clinician interacted with that wizard or entered defining urine/osmolality labs.
  if (measNa !== null && measNa < 135 && isPseudoHyponatremia) {
    // Hyperglycemic (translocational) shift: no hypotonic / SIADH workup and no fluid restriction.
    workupLines.push(`<p><strong>• Hyperglycemia-related hyponatremia:</strong> Measured Na⁺ ${measNa}, glucose-corrected Na⁺ ${corrNaHillier} mEq/L — osmotic shift, not hypotonic hyponatremia. Treat the hyperglycemia; no hypotonic workup or fluid restriction.</p>`);
  } else if (measNa !== null && measNa < 135) {
    const naAssessed = Boolean(wt.na) || uNa !== null || measOsm !== null;
    workupLines.push(`<p><strong>• Hyponatremia:</strong> ${naAssessed ? formatWorkupPlain(naWorkup) : 'Complete Diagnostic Work-up tab (assess tonicity, U_Osm, volume status, and U_Na before assigning etiology).'}</p>`);
  } else if (measNa !== null && measNa > 145) {
    const hyperNaAssessed = Boolean(wt.hyperna) || measOsm !== null;
    workupLines.push(`<p><strong>• Hypernatremia:</strong> ${hyperNaAssessed ? formatWorkupPlain(hyperNaWorkup) : 'Complete Diagnostic Work-up tab (assess U_Osm and DDAVP response before assigning etiology).'}</p>`);
  }
  if (hypok !== null && hypok < 3.5) {
    const kAssessed = Boolean(wt.k) || uK !== null;
    workupLines.push(`<p><strong>• Hypokalemia:</strong> ${kAssessed ? formatWorkupPlain(kWorkup) : 'Complete Diagnostic Work-up tab (enter spot U_K/Cr, BP, acid-base, and U_Cl before assigning etiology).'}</p>`);
  } else if (hypok !== null && hypok >= 5.0) {
    const hyperKAssessed = Boolean(wt.hyperk) || uK !== null;
    workupLines.push(`<p><strong>• Hyperkalemia:</strong> ${hyperKAssessed ? formatWorkupPlain(hyperKWorkup) : 'Complete Diagnostic Work-up tab (rule out pseudohyperkalemia/shift, assess eGFR and spot U_K/Cr).'}</p>`);
  }
  // A metabolic disorder needs an abnormal HCO₃⁻ that is not opposed by the pH; pH alone cannot tell
  // metabolic from respiratory, so an abnormal pH without that gets an undifferentiated line instead.
  // A low HCO₃⁻ with a raised corrected anion gap establishes a metabolic acidosis on its own: an
  // alkalemic pH (a mixed disorder) does not erase it. A low HCO₃⁻ with a normal gap in alkalemia may be
  // compensation for a respiratory alkalosis, so it stays undifferentiated.
  const pco2Entered = numOrNull(f.pco2);
  const highAgLowHco3 = correctedAgValue !== null && correctedAgValue > 10 && currHco3 !== null && currHco3 < 22;
  const metabolicAcidosis = highAgLowHco3 || (currHco3 !== null && currHco3 < 22 && !(ph !== null && ph > 7.45));
  const metabolicAlkalosis = currHco3 !== null && currHco3 > 28 && !(ph !== null && ph < 7.35);
  if (metabolicAcidosis) {
    // The differential follows the calculated corrected gap when there is one, so it cannot contradict the
    // gap that admitted the line; without labs it falls back to the wizard's Step 1 selection. The UAG and
    // urine pH are the measured ones too (null when not entered), never the wizard defaults.
    const printAcidoWorkup = correctedAgValue !== null
      ? ELECTROLYTE_ENGINE.evaluateMetabolicAcidosisWorkup({
        anionGap: correctedAgValue,
        uag: measuredUag,
        urinePh: measuredUrinePh,
        serumK: hypok,
      })
      : acidoWorkup;
    workupLines.push(`<p><strong>• Metabolic Acidosis:</strong> ${formatWorkupPlain(printAcidoWorkup)}</p>`);
  } else if (metabolicAlkalosis) {
    const alkaloAssessed = Boolean(wt.alkalo) || uCl !== null;
    workupLines.push(`<p><strong>• Metabolic Alkalosis:</strong> ${alkaloAssessed ? formatWorkupPlain(alkaloWorkup) : 'Complete Diagnostic Work-up tab (enter U_Cl and BP status before assigning etiology).'}</p>`);
  } else if (ph !== null && (ph < 7.35 || ph > 7.45)) {
    workupLines.push(`<p><strong>• Acid-Base Disorder (undifferentiated):</strong> pH ${ph}, pCO₂ ${pco2Entered === null ? '--' : pco2Entered} mmHg, HCO₃⁻ ${currHco3 === null ? '--' : currHco3} mEq/L — no metabolic component established from HCO₃⁻; assess a respiratory cause (pCO₂) before a metabolic workup.</p>`);
  }
  if (ica !== null || totCa !== null) {
    const caAssessed = Boolean(wt.ca);
    workupLines.push(`<p><strong>• Calcium Disorder:</strong> ${caAssessed ? formatWorkupPlain(caWorkup) : 'Complete Diagnostic Work-up tab (confirm PTH status and CCCR before assigning etiology).'}</p>`);
  }
  const printWorkupHtml = workupLines.length > 0
    ? workupLines.join('')
    : '<p style="color:var(--color-muted);">No abnormal electrolyte/acid-base labs entered for differential workup.</p>';

  return {
    tbwText, renalTierText, renalTierColor, albStatusText, albStatusColor,
    measNa, corrNaHillier, corrNaKatz, naContraShow, isPseudoHyponatremia, naOdsWarning, bolusText, bolusColor, bolusSubtitle,
    deltaNaLiterText, adrogueRateText, adrogueRateColor, naFluidAlertShow,
    fwdLitersText, fwdD5wRateText,
    hypok, kInvalid, kHypoContraShow, hypokSeverityText, hypokSeverityHtml, hypokDeficitText,
    kInfusion, kDeliveryRateText, kDurationText, kAlertClass, kAlertHtml,
    currHco3, ph, isAlkalemic, isToxAlkalinization, bicarbDeficit, bicarbDecision,
    bicarbTotalText, bicarbHalfText, bicarbFormBadge, bicarbPushHtml, bicarbRecipeHtml,
    salicylateShow, salicylateRecipe, salicylateRate, acidGuidanceClass, acidGuidanceHtml,
    caStatus, caStatusColor, caDesc, caTreatHtml,
    mgStatus, mgStatusColor, mgDesc, mgTreatHtml,
    po4Status, po4StatusColor, po4Desc, caPo4ProductText, caPo4ProductColor, po4GuidanceHtml,
    gapCorrText, gapInterpText, deltaRatioText, deltaInterpText, osmGapText, uagInterpText,
    feNaVal, feNaInterp, feUreaVal, feUreaInterp, feUrateVal, feUrateInterp, feCccrVal, feCccrInterp,
    wNaHtml: formatWorkupHtml(naWorkup),
    wHyperNaHtml: formatWorkupHtml(hyperNaWorkup),
    wKHtml: formatWorkupHtml(kWorkup),
    wHyperKHtml: formatWorkupHtml(hyperKWorkup),
    wAcidoHtml: formatWorkupHtml(acidoWorkup),
    wAlkaloHtml: formatWorkupHtml(alkaloWorkup),
    wCaHtml: formatWorkupHtml(caWorkup),
    printOrdersHtml,
    printAssessHtml,
    printWorkupHtml,
  };
}

export function buildElectrolyteHisNote(f, v) {
  const hn = String(f['pt-hn'] ?? '').trim() || '--';
  const weight = f['pt-weight'];
  const age = f['pt-age'];
  const sex = f['pt-sex'] || 'male';
  const egfr = f['fs-egfr'] || '--';
  const alb = f.alb || '--';
  const glu = f.glu || '--';

  const sections = [];
  sections.push(
    `[ER CLINICAL ELECTROLYTE & ACID-BASE ASSESSMENT]\nPatient HN: ${hn} | Age: ${age}y | Sex: ${sex} | Weight: ${weight} kg | TBW: ${v.tbwText} | eGFR: ${egfr} mL/min\n--------------------------------------------------------`,
  );

  const measNaStr = String(f.na ?? '').trim();
  const measNaNum = measNaStr !== '' ? parseFloat(measNaStr) : null;
  if (measNaNum !== null && measNaNum < 135 && v.isPseudoHyponatremia) {
    sections.push(`1. SODIUM (Hyperglycemic Osmotic Shift):
     - Measured Na⁺: ${measNaStr} mEq/L (Glucose: ${glu} mg/dL) | Corrected Na⁺ (Hillier): ${v.corrNaHillier} mEq/L
     - Hyperglycemia-related osmotic shift (not hypotonic hyponatremia); 3% NaCl contraindicated — treat hyperglycemia.`);
  } else if (measNaNum !== null && measNaNum < 135) {
    const fluidText = NA_FLUID_LABELS[f['na-fluid-choice']] || f['na-fluid-choice'];
    const odsCeilingText = measNaNum < 105 ? 'Max +4–6 mEq/L/24h (High ODS risk, Na⁺ < 105)' : 'Max +8 mEq/L/24h';
    sections.push(`1. SODIUM (Hyponatremia):
     - Measured Na⁺: ${measNaStr} mEq/L (Glucose: ${glu} mg/dL)
     - Corrected Na⁺ (Hillier): ${v.corrNaHillier} mEq/L
     - Emergency 3% NaCl Bolus: ${v.bolusText} over 10-20 min if herniation/seizures
     - Slow Infusion Plan: ${fluidText} at ${v.adrogueRateText} (${odsCeilingText})`);
  } else if (measNaNum !== null && measNaNum > 145) {
    sections.push(`1. SODIUM (Hypernatremia):
     - Serum Na⁺: ${measNaStr} mEq/L
     - Free Water Deficit (FWD): ${v.fwdLitersText}
     - Infusion Order: D5W at ${v.fwdD5wRateText} (Max drop ≤ 10 mEq/L/24h)`);
  }

  const kVal = String(f.k ?? '').trim();
  const kRoute = f['k-iv-route'] || 'peripheral';
  if (kVal !== '') {
    const kPlan = v.kInvalid
      ? 'NOT ORDERED. Invalid K⁺ value'
      : !(parseFloat(kVal) < 3.5)
      ? 'None (no hypokalemia)'
      : !v.kInfusion
        ? 'NOT ORDERED. Invalid infusion settings'
        : v.kInfusion.safety.isBlocked
          ? `NOT ORDERED. ${v.kInfusion.safety.warnings.join(' ')}`
          : `KCl delivered at ${v.kDeliveryRateText} via ${kRoute.toUpperCase()} line. Check Mg²⁺.`;
    sections.push(`2. POTASSIUM:
     - Serum K⁺: ${kVal} mEq/L | Deficit: ${v.hypokDeficitText}
     - Infusion: ${kPlan}`);
  }

  const hco3Val = String(f.hco3 ?? '').trim();
  const bForm = f['acid-formulation'] || '75';
  if (hco3Val !== '' || v.gapCorrText !== '--') {
    sections.push(`3. ACID-BASE & BICARBONATE:
     - Serum HCO₃⁻: ${hco3Val || '--'} mEq/L | Blood pH: ${f.ph || '--'}
     - Bicarbonate Deficit: ${v.bicarbTotalText} mEq (${bForm === '75' ? '7.5% Thailand / GPO' : '8.4% Int'})
     - Albumin-Corrected Anion Gap: ${v.gapCorrText} mEq/L (Modern ISE baseline 4-10)
     - Delta-Delta Ratio: ${v.deltaRatioText} (${v.deltaInterpText})`);
  }

  const icaVal = String(f.ica ?? '').trim();
  const totCaVal = String(f.totalCa ?? '').trim();
  const mgVal = String(f.mg ?? '').trim();
  const po4Val = String(f.po4 ?? '').trim();
  if (icaVal !== '' || totCaVal !== '' || mgVal !== '' || po4Val !== '') {
    let minText = '4. MINERALS (Ca / Mg / PO₄):';
    if (icaVal !== '' || totCaVal !== '') {
      minText += `\n   - Calcium: ${icaVal !== '' ? `iCa ${icaVal} mmol/L` : `Total Ca ${totCaVal} mg/dL (Albumin ${alb} g/dL)`} [${v.caStatus}]`;
    }
    if (mgVal !== '') minText += `\n   - Magnesium: ${mgVal} mg/dL [${v.mgStatus}, eGFR ${egfr} mL/min]`;
    if (po4Val !== '') minText += `\n   - Phosphate: ${po4Val} mg/dL [${v.po4Status}, ${v.caPo4ProductText}]`;
    sections.push(minText);
  }

  if (v.feNaVal !== '-- %' || v.osmGapText !== '--') {
    sections.push(`5. GAPS & RENAL EXCRETION:
     - Serum Osmolar Gap: ${v.osmGapText} mOsm/kg
     - FE_Na: ${v.feNaVal} | FE_Urea: ${v.feUreaVal} | CCCR: ${v.feCccrVal}`);
  }

  sections.push('--------------------------------------------------------\nGrounded in 2026 Evidence-Based Critical Care Consensus (KDIGO/IFCC/BICAR-ICU).');
  return sections.join('\n\n');
}
