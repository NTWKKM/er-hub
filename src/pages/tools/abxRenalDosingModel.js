// Pure calculation and view-model helpers for AbxRenalDosing.jsx.
// Keeps every clinical formula, tier threshold, and note format identical to ABX_ENGINE.
import { ABX_ENGINE } from '../../engines/abx-engine.js';

export const TIER_KEYS = [
  { k: 'crcl_gt_50', label: 'CrCl > 50 mL/min (Mild/Normal)' },
  { k: 'crcl_30_50', label: 'CrCl 30–50 mL/min (Moderate)' },
  { k: 'crcl_10_29', label: 'CrCl 10–29 mL/min (Severe)' },
  { k: 'crcl_lt_10', label: 'CrCl < 10 mL/min (End Stage)' },
  { k: 'hd', label: 'Hemodialysis (IHD / HD)' },
  { k: 'crrt', label: 'Continuous RRT (CRRT)' },
];

export const INDICATION_CHIPS = [
  { id: 'chip-all', key: 'all', label: 'All Antimicrobials' },
  { id: 'chip-meningitis', key: 'meningitis_ca', label: 'Meningitis' },
  { id: 'chip-cap', key: 'cap', label: 'CAP' },
  { id: 'chip-hap_vap', key: 'hap_vap', label: 'HAP / VAP' },
  { id: 'chip-uti_pyelo', key: 'uti_pyelo', label: 'Complicated UTI / Pyelo' },
  { id: 'chip-intra_abdominal', key: 'intra_abdominal', label: 'Intra-abdominal' },
  { id: 'chip-skin_soft_tissue', key: 'skin_soft_tissue', label: 'Skin & Soft Tissue' },
  { id: 'chip-sepsis_unknown', key: 'sepsis_unknown', label: 'Sepsis / Septic Shock' },
];

export const INITIAL_ABX_STATE = {
  age: '65',
  sex: 'M',
  weight: '70.0',
  height: '170',
  scr: '1.2',
  rrt: 'none',
  weightBasis: 'auto',
  activeIndication: 'all',
  activeRxDrugId: null,
  searchQuery: '',
  filterDiscordantOnly: false,
  viewMode: 'table',
};

export function stepNumericValue(rawVal, delta, min, max, precision = 0) {
  const current = parseFloat(rawVal) || 0;
  let next = current + delta;
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return precision > 0 ? next.toFixed(precision) : String(Math.round(next));
}

export function getDrugPearls(drug) {
  const pearls = [];
  if (drug.id === 'vancomycin') pearls.push('Load 25-30 mg/kg TBW');
  if (drug.id === 'pip_tazo') pearls.push('Extended 4h; Sepsis 4.5g load');
  if (drug.id === 'cefepime') pearls.push('Extended 4h; CIN risk');
  if (drug.id === 'meropenem') pearls.push('Extended 3h; Avoid valproate');
  if (drug.id === 'colistin') pearls.push('Load 300 mg CBA (9 MU)');
  if (drug.renalTiers?.hd?.postHD) pearls.push(`HD: ${drug.renalTiers.hd.postHD}`);
  return pearls;
}

export function getDrugFeatureTags(drug) {
  const tags = [];
  if (drug.id === 'vancomycin') {
    tags.push({ cls: 'feature-tag feature-tag-load', text: 'Load: 25-30 mg/kg TBW' });
    tags.push({ cls: 'feature-tag feature-tag-extended', text: 'Infuse ≤ 1000 mg/hr' });
  } else if (drug.id === 'pip_tazo') {
    tags.push({ cls: 'feature-tag feature-tag-load', text: 'Sepsis Load: 4.5g / 30min' });
    tags.push({ cls: 'feature-tag feature-tag-extended', text: '4-Hour Extended Infusion' });
  } else if (drug.id === 'cefepime') {
    tags.push({ cls: 'feature-tag feature-tag-extended', text: '3-4h Extended Infusion' });
  } else if (drug.id === 'meropenem') {
    tags.push({ cls: 'feature-tag feature-tag-extended', text: '3-Hour Extended Infusion' });
  } else if (drug.id === 'colistin') {
    tags.push({ cls: 'feature-tag feature-tag-load', text: 'Load: 300 mg CBA (9 MU)' });
  }
  if (drug.renalTiers?.hd?.postHD) {
    tags.push({ cls: 'feature-tag feature-tag-dialysis', text: `Dialysis: ${drug.renalTiers.hd.postHD}` });
  }
  return tags;
}

export function computeAbxView(s) {
  const rawAge = String(s.age ?? '').trim();
  const rawWeight = String(s.weight ?? '').trim();
  const rawHeight = String(s.height ?? '').trim();
  const rawScr = String(s.scr ?? '').trim();

  const age = parseFloat(rawAge);
  const weight = parseFloat(rawWeight);
  const height = parseFloat(rawHeight);
  const scr = parseFloat(rawScr);

  const isAgeValid = rawAge !== '' && !Number.isNaN(age) && Number.isFinite(age) && age >= 1 && age <= 120;
  const isWeightValid = rawWeight !== '' && !Number.isNaN(weight) && Number.isFinite(weight) && weight >= 20 && weight <= 300;
  const isHeightValid = rawHeight !== '' && !Number.isNaN(height) && Number.isFinite(height) && height >= 80 && height <= 250;
  const isScrValid = rawScr !== '' && !Number.isNaN(scr) && Number.isFinite(scr) && scr >= 0.1 && scr <= 30.0;

  let validationMsg = '';
  let calc = null;

  if (!isAgeValid || !isWeightValid || !isHeightValid || !isScrValid) {
    const errs = [];
    if (!isAgeValid) errs.push('Age (1-120 yr)');
    if (!isWeightValid) errs.push('Weight (20-300 kg)');
    if (!isHeightValid) errs.push('Height (80-250 cm)');
    if (!isScrValid) errs.push('SCr (0.1-30.0 mg/dL)');
    validationMsg = `Invalid clinical inputs: Please verify ${errs.join(', ')}.`;
  } else {
    const ptPayload = {
      age,
      sex: s.sex,
      weightKg: weight,
      heightCm: height,
      scr,
      rrt: s.rrt,
      isHD: s.rrt === 'hd',
      isCRRT: s.rrt === 'crrt',
      weightType: s.weightBasis,
    };
    const crclRes = ABX_ENGINE.calcCrCl(ptPayload, s.weightBasis);
    const egfrVal = ABX_ENGINE.calcEGFR_CKD_EPI_2021(scr, age, s.sex);
    const bsa = ABX_ENGINE.calcBSA(weight, height);
    const absGfr = egfrVal != null && bsa ? ABX_ENGINE.calcAbsoluteGFR(egfrVal, bsa) : null;
    const bmi = ABX_ENGINE.calcBMI(weight, height);
    const ibw = ABX_ENGINE.calcIBW(height, s.sex);
    const abw = ibw && weight ? ABX_ENGINE.calcABW(weight, ibw) : null;

    calc = {
      crclRes,
      crcl: crclRes ? crclRes.crcl : null,
      egfr: egfrVal,
      absGfr,
      bsa,
      bmi,
      ibw,
      abw,
      weightUsed: crclRes ? crclRes.weightUsed : weight,
      weightType: crclRes ? crclRes.weightType : 'TBW',
    };
  }

  // Summary bar
  const hasSummary = calc !== null;
  const sexText = s.sex === 'M' ? 'ชาย' : 'หญิง';
  const rrtText = s.rrt === 'hd' ? ', HD' : s.rrt === 'crrt' ? ', CRRT' : '';
  const summaryPtInfo = hasSummary
    ? `${sexText} ${age} ปี, ${weight} kg, ${height} cm, SCr ${scr} mg/dL${rrtText}`
    : null;
  const summaryCrcl = !hasSummary
    ? '--'
    : s.rrt === 'hd'
      ? 'IHD'
      : s.rrt === 'crrt'
        ? 'CRRT'
        : calc.crcl != null && !Number.isNaN(calc.crcl)
          ? calc.crcl.toFixed(1)
          : '--';
  const summaryEgfr = hasSummary && calc.egfr != null && !Number.isNaN(calc.egfr) ? calc.egfr.toFixed(1) : '--';
  const discEval =
    hasSummary && s.rrt === 'none' && calc.crcl && calc.egfr
      ? ABX_ENGINE.evaluateDiscordance(calc.crcl, calc.egfr, calc.bsa)
      : null;
  const summaryDiscVisible = Boolean(discEval && discEval.isDiscordant);

  // Clearance cards
  let outCrcl = '--';
  let badgeCrclText = 'Renal Function Required';
  let badgeCrclClass = 'tier-badge tier-amber';
  if (s.rrt === 'hd') {
    outCrcl = 'IHD';
    badgeCrclText = 'HEMODIALYSIS';
    badgeCrclClass = 'tier-badge tier-purple';
  } else if (s.rrt === 'crrt') {
    outCrcl = 'CRRT';
    badgeCrclText = 'CONTINUOUS RRT';
    badgeCrclClass = 'tier-badge tier-teal';
  } else if (calc && calc.crcl != null && !Number.isNaN(calc.crcl) && Number.isFinite(calc.crcl) && calc.crcl >= 0) {
    const c = calc.crcl;
    outCrcl = c.toFixed(1);
    if (c >= 50) {
      badgeCrclText = 'Tier ≥ 50 (Mild/Normal)';
      badgeCrclClass = 'tier-badge tier-green';
    } else if (c >= 30) {
      badgeCrclText = 'Tier 30-49 (Moderate)';
      badgeCrclClass = 'tier-badge tier-amber';
    } else if (c >= 10) {
      badgeCrclText = 'Tier 10-29 (Severe)';
      badgeCrclClass = 'tier-badge tier-orange';
    } else {
      badgeCrclText = 'Tier < 10 (End Stage)';
      badgeCrclClass = 'tier-badge tier-red';
    }
  }

  let outEgfr = '--';
  let badgeEgfrText = '--';
  let badgeEgfrClass = 'tier-badge tier-teal';
  if (calc && calc.egfr != null && !Number.isNaN(calc.egfr) && Number.isFinite(calc.egfr) && calc.egfr >= 0) {
    const e = calc.egfr;
    outEgfr = e.toFixed(1);
    if (e >= 90) {
      badgeEgfrText = 'G1 Normal (≥90)';
      badgeEgfrClass = 'tier-badge tier-green';
    } else if (e >= 60) {
      badgeEgfrText = 'G2 Mild (60-89)';
      badgeEgfrClass = 'tier-badge tier-green';
    } else if (e >= 45) {
      badgeEgfrText = 'G3a Mild-Mod (45-59)';
      badgeEgfrClass = 'tier-badge tier-amber';
    } else if (e >= 30) {
      badgeEgfrText = 'G3b Mod-Sev (30-44)';
      badgeEgfrClass = 'tier-badge tier-orange';
    } else if (e >= 15) {
      badgeEgfrText = 'G4 Severe (15-29)';
      badgeEgfrClass = 'tier-badge tier-red';
    } else {
      badgeEgfrText = 'G5 Failure (<15)';
      badgeEgfrClass = 'tier-badge tier-red';
    }
  }

  // Weight rationale
  const weightType = calc?.crclRes ? calc.crclRes.weightType : 'TBW';
  const weightUsedVal = calc?.crclRes ? calc.crclRes.weightUsed : calc ? weight : null;
  const outWeightUsed =
    weightUsedVal != null && !Number.isNaN(weightUsedVal) && Number.isFinite(weightUsedVal)
      ? weightUsedVal.toFixed(1)
      : '--';
  const outBmi = calc?.bmi != null && !Number.isNaN(calc.bmi) ? calc.bmi.toFixed(1) : '--';
  const outIbw = calc?.ibw != null && !Number.isNaN(calc.ibw) ? calc.ibw.toFixed(1) : '--';
  const outAbw = calc?.abw != null && !Number.isNaN(calc.abw) ? calc.abw.toFixed(1) : '--';
  const outBsa = calc?.bsa ? `${calc.bsa.toFixed(2)} m²` : '--';
  const outAbsGfr = calc?.absGfr ? calc.absGfr.toFixed(1) : '--';

  let weightRationale = 'Enter patient weight and parameters to evaluate dosing strategy.';
  if (weightUsedVal != null && !Number.isNaN(weightUsedVal)) {
    if (weightType === 'ABW') {
      weightRationale = `Patient is clinically obese (BMI ${calc.bmi ? calc.bmi.toFixed(1) : '--'} ≥ 30 or TBW > 120% IBW). 40% Adjusted Body Weight (IBW + 0.4 × [TBW - IBW]) is selected to prevent medication overdosing while maintaining therapeutic efficacy.`;
    } else if (weightType === 'TBW' && calc.ibw && weight < calc.ibw) {
      weightRationale = `Patient actual weight (${weight.toFixed(1)} kg) is less than Ideal Body Weight (${calc.ibw.toFixed(1)} kg). Using Total Body Weight (TBW) prevents overestimating renal clearance in underweight/cachectic patients.`;
    } else if (weightType === 'IBW') {
      weightRationale = `Normal weight tier. Using Devine Ideal Body Weight (${calc.ibw ? calc.ibw.toFixed(1) : '--'} kg) per standard Cockcroft-Gault clinical protocol.`;
    } else {
      weightRationale = `Using standard body weight calculation (${weightType}).`;
    }
  }

  // Renal status for drug calculations
  const renalStatus = {
    rrt: s.rrt,
    isHD: s.rrt === 'hd',
    isCRRT: s.rrt === 'crrt',
    crcl: calc?.crcl,
    egfr: calc?.egfr,
    absGfr: calc?.absGfr,
    bsa: calc?.bsa,
  };

  // Filtered drug list
  let drugList;
  if (s.activeIndication === 'all') {
    drugList = Object.values(ABX_ENGINE.STANFORD_ABX_DB).map((d) => ({
      drug: d,
      role: null,
      calculated: ABX_ENGINE.calculateDose(d.id, renalStatus, null),
    }));
  } else {
    drugList = ABX_ENGINE.filterByIndication(s.activeIndication, renalStatus).map((item) => ({
      drug: item.drugInfo,
      role: item.role,
      calculated: item.calculated,
    }));
  }

  const q = String(s.searchQuery || '').trim().toLowerCase();
  if (q) {
    drugList = drugList.filter((item) => {
      const name = (item.drug.name || '').toLowerCase();
      const dClass = (item.drug.class || '').toLowerCase();
      const id = (item.drug.id || '').toLowerCase();
      return name.includes(q) || dClass.includes(q) || id.includes(q);
    });
  }

  const indArg = s.activeIndication !== 'all' ? s.activeIndication : null;
  let discordantCount = 0;
  const tableRows = [];
  drugList.forEach((item) => {
    const dual = ABX_ENGINE.calculateDualDose(item.drug.id, renalStatus, indArg);
    const isDisc = Boolean(dual && dual.isDoseDiscordant);
    if (isDisc) discordantCount++;
    if (s.filterDiscordantOnly && !isDisc) return;
    tableRows.push({
      drug: item.drug,
      role: item.role,
      dual,
      isDisc,
      crclDoseStr: dual?.doseCrCl ? `${dual.doseCrCl.recommendedDose} ${dual.doseCrCl.interval}` : '--',
      egfrDoseStr: dual?.doseEGFR ? `${dual.doseEGFR.recommendedDose} ${dual.doseEGFR.interval}` : '--',
      pearls: getDrugPearls(item.drug),
    });
  });

  // Discordance banner
  let discordanceBanner = { visible: false, className: 'discordance-banner', heading: 'Clearance Tier Discordance Detected', mode: 'hidden', disc: null };
  if (hasSummary && s.rrt === 'none' && calc.crcl && calc.egfr) {
    if (discEval && discEval.isDiscordant) {
      discordanceBanner = {
        visible: true,
        className: 'discordance-banner active-discordant',
        heading: 'Clearance Tier Discordance Detected (CrCl vs eGFR)',
        mode: 'discordant',
        disc: discEval,
        crclStr: calc.crcl.toFixed(1),
        egfrStr: calc.egfr.toFixed(1),
        absEgfrStr: (calc.absGfr ?? calc.egfr).toFixed(1),
      };
    } else {
      // Same tier is tier-level agreement only: drug-specific cutoffs can still give different doses,
      // so the banner reports the dose-discordant drugs counted for the table rows.
      discordanceBanner = {
        visible: true,
        className: 'discordance-banner concordant',
        heading: discordantCount > 0
          ? `Clearance Tiers Concordant — Doses Still Differ for ${discordantCount} Drug${discordantCount === 1 ? '' : 's'}`
          : '✓ Clearance Tiers Concordant (Tier-level Only)',
        mode: 'concordant',
        disc: discEval,
        text: discordantCount > 0
          ? `Cockcroft-Gault CrCl and CKD-EPI 2021 eGFR fall in the same renal tier, but ${discordantCount} drug${discordantCount === 1 ? '' : 's'} in the current list still ${discordantCount === 1 ? 'has' : 'have'} different CrCl- and eGFR-based doses (flagged in the table). Review each flagged dose.`
          : 'Cockcroft-Gault CrCl and CKD-EPI 2021 eGFR fall in the same renal tier. Tier agreement does not guarantee identical doses: check the CrCl and eGFR dose for each drug.',
      };
    }
  }

  const currentTier = ABX_ENGINE.getRenalTier(calc?.crcl, s.rrt === 'hd', s.rrt === 'crrt');
  const egfrTier =
    s.rrt === 'hd'
      ? 'hd'
      : s.rrt === 'crrt'
        ? 'crrt'
        : ABX_ENGINE.getRenalTier(calc?.absGfr ?? calc?.egfr);

  const indObj = s.activeIndication !== 'all' ? ABX_ENGINE.DISEASE_PROTOCOLS[s.activeIndication] : null;
  const activeIndicationName = indObj ? indObj.name : 'All Antimicrobials';
  const guidanceText = indObj ? indObj.clinicalGuidance || indObj.notes : '--';
  const guidanceVisible = Boolean(indObj);

  // Prescription note
  let rxNoteText = 'Please calculate parameters and select an antimicrobial from the table to view clinical prescription note.';
  if (s.activeRxDrugId && ABX_ENGINE.STANFORD_ABX_DB[s.activeRxDrugId]) {
    if (!calc) {
      rxNoteText = 'Enter valid age, weight, height and SCr to generate the prescription note.';
    } else {
      rxNoteText = ABX_ENGINE.formatPrescriptionNote({
        patient: {
          // Parsed numbers, as the legacy page passed them (not the raw field text).
          age,
          sex: s.sex,
          weightKg: weight,
          heightCm: height,
          scr,
          rrt: s.rrt,
          weightType: calc.weightType || s.weightBasis,
        },
        crcl: calc.crcl,
        egfr: calc.egfr,
        drugId: s.activeRxDrugId,
        indicationId: indArg,
      });
    }
  }

  return {
    calc,
    validationMsg,
    summaryPtInfo,
    summaryCrcl,
    summaryEgfr,
    summaryDiscVisible,
    outCrcl,
    badgeCrclText,
    badgeCrclClass,
    outEgfr,
    badgeEgfrText,
    badgeEgfrClass,
    weightType,
    outWeightUsed,
    weightRationale,
    outBmi,
    outIbw,
    outAbw,
    outBsa,
    outAbsGfr,
    discordanceBanner,
    drugList,
    tableRows,
    discordantCount,
    totalCount: drugList.length,
    currentTier,
    egfrTier,
    activeIndicationName,
    guidanceText,
    guidanceVisible,
    rxNoteText,
  };
}
