import { CLINICAL_ENGINE } from '../../engines/clinical-engine.js';

export const SCORE_REGISTRY = [
  { tabKey: 'aws', title: 'AWS Score (CIWA-Ar)', desc: 'ประเมินภาวะถอนสุรา Alcohol Withdrawal Syndrome (เต็ม 67 คะแนน)', keywords: ['aws', 'ciwa', 'alcohol', 'ถอนเหล้า', 'สุรา', 'มือสั่น', 'เหงื่อแตก', 'withdrawal'] },
  { tabKey: 'sepsis', subKey: 'news2', title: 'Sepsis: NEWS2 Score', desc: 'National Early Warning Score 2 คัดกรองผู้ป่วยวิกฤต/Sepsis', keywords: ['sepsis', 'news2', 'news', 'early warning', 'ติดเชื้อ', 'ความดันต่ำ', 'หายใจเร็ว', 'เสี่ยงสูง'] },
  { tabKey: 'sepsis', subKey: 'mews', title: 'Sepsis: MEWS Score', desc: 'Modified Early Warning Score ประเมินสัญญาณชีพทรุด', keywords: ['mews', 'sepsis', 'warning', 'ทรุด'] },
  { tabKey: 'sepsis', subKey: 'sirs', title: 'Sepsis: SIRS Criteria', desc: 'Systemic Inflammatory Response Syndrome (เกณฑ์ SIRS)', keywords: ['sirs', 'sepsis', 'ไข้', 'wbc', 'ชีพจรเร็ว'] },
  { tabKey: 'sepsis', subKey: 'abx', title: 'Sepsis: Empiric Antibiotics', desc: 'แนวทางการให้ยาปฏิชีวนะตามตำแหน่งการติดเชื้อ SSC 2026', keywords: ['abx', 'antibiotics', 'ยาฆ่าเชื้อ', 'ยาปฏิชีวนะ', 'ceftriaxone', 'meropenem', 'pip tazo', 'ปอดอักเสบ', 'uti', 'sepsis'] },
  { tabKey: 'abcd2', title: 'ABCD2 Score (TIA)', desc: 'ประเมินความเสี่ยงเกิด Stroke ซ้ำหลัง Transient Ischemic Attack', keywords: ['abcd2', 'tia', 'stroke', 'สมองขาดเลือดชั่วคราว', 'ปากเบี้ยว', 'อ่อนแรงครึ่งซีก'] },
  { tabKey: 'heart', title: 'HEART Score', desc: 'ประเมินความเสี่ยง MACE ในผู้ป่วยเจ็บแน่นหน้าอก (Chest Pain)', keywords: ['heart', 'chest pain', 'เจ็บหน้าอก', 'แน่นหน้าอก', 'acs', 'mace', 'ecg', 'troponin'] },
  { tabKey: 'grace', title: 'GRACE Score', desc: 'ประเมินความเสี่ยงและอัตราการเสียชีวิตใน ACS / NSTEMI', keywords: ['grace', 'nstemi', 'stemi', 'acs', 'กล้ามเนื้อหัวใจขาดเลือด', 'killip', 'troponin'] },
  { tabKey: 'pe', subKey: 'wells', title: 'PE: Wells Score', desc: 'ประเมินความน่าจะเป็นของลิ่มเลือดอุดกั้นในปอด (Pulmonary Embolism)', keywords: ['wells', 'pe', 'pulmonary embolism', 'ลิ่มเลือดอุดกั้นปอด', 'เหนื่อยเฉียบพลัน', 'dvt'] },
  { tabKey: 'pe', subKey: 'geneva', title: 'PE: Revised Geneva Score', desc: 'เกณฑ์ Geneva ประเมิน PE probability', keywords: ['geneva', 'pe', 'pulmonary embolism', 'd-dimer'] },
  { tabKey: 'pe', subKey: 'perc', title: 'PE: PERC Rule', desc: 'Pulmonary Embolism Rule-out Criteria (8/8 rule out PE)', keywords: ['perc', 'pe', 'rule out', 'pulmonary embolism'] },
];

export const INITIAL_CHOICES = {
  'aws-nausea': '0', 'aws-tremor': '0', 'aws-sweats': '0', 'aws-anxiety': '0', 'aws-agitation': '0',
  'aws-tactile': '0', 'aws-auditory': '0', 'aws-visual': '0', 'aws-headache': '0', 'aws-orientation': '0',
  'mews-sbp': '0', 'mews-hr': '0', 'mews-rr': '0', 'mews-temp': '0', 'mews-avpu': '0',
  'news-rr': '0', 'news-spo2': '0', 'news-o2': '0', 'news-sbp': '0', 'news-hr': '0', 'news-avpu': '0', 'news-temp': '0',
  'sepsis-source-select': 'unknown',
  'abcd2-age': '0', 'abcd2-bp': '0', 'abcd2-clinical': '0', 'abcd2-duration': '0', 'abcd2-dm': '0',
  'heart-history': '0', 'heart-ecg': '0', 'heart-age': '0', 'heart-risk': '0', 'heart-trop': '0',
  'grace-killip': '1',
  'geneva-age': '0', 'geneva-hr': '0',
};

export const INITIAL_CHECKS = {
  'sirs-temp': false, 'sirs-hr': false, 'sirs-rr': false, 'sirs-wbc': false,
  'grace-arrest': false, 'grace-st': false, 'grace-enzyme': false,
  'wells-dvt': false, 'wells-alt': false, 'wells-hr': false, 'wells-immob': false, 'wells-prev': false, 'wells-hemo': false, 'wells-ca': false, 'wells-assessed': false,
  'geneva-prev': false, 'geneva-surg': false, 'geneva-ca': false, 'geneva-leg-pain': false, 'geneva-hemo': false, 'geneva-palp': false, 'geneva-assessed': false,
  'perc-age': false, 'perc-hr': false, 'perc-spo2': false, 'perc-prev': false, 'perc-surg': false, 'perc-hemo': false, 'perc-estrogen': false, 'perc-leg': false,
};

export const INITIAL_GRACE = {
  'grace-age': '',
  'grace-hr': '',
  'grace-sbp': '',
  'grace-cr': '',
};

const AWS_IDS = ['aws-nausea', 'aws-tremor', 'aws-sweats', 'aws-anxiety', 'aws-agitation', 'aws-tactile', 'aws-auditory', 'aws-visual', 'aws-headache', 'aws-orientation'];
const NEWS_IDS = ['news-rr', 'news-spo2', 'news-o2', 'news-sbp', 'news-hr', 'news-avpu', 'news-temp'];
const MEWS_IDS = ['mews-sbp', 'mews-hr', 'mews-rr', 'mews-temp', 'mews-avpu'];
const PERC_IDS = ['perc-age', 'perc-hr', 'perc-spo2', 'perc-prev', 'perc-surg', 'perc-hemo', 'perc-estrogen', 'perc-leg'];

export function evalAWS(choices) {
  const score = AWS_IDS.reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score < 10) {
    return {
      display: `${score} / 67`,
      badgeClass: 'risk-badge risk-low',
      badgeText: 'Mild Withdrawal',
      html: 'คะแนน < 10: <strong>Mild alcohol withdrawal</strong> — ไม่จำเป็นต้องให้ Benzodiazepines ทันที ติดตามอาการและประเมิน CIWA-Ar ทุก 4-8 ชั่วโมง',
    };
  }
  if (score <= 19) {
    return {
      display: `${score} / 67`,
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Moderate Withdrawal',
      html: 'คะแนน 10-19: <strong>Moderate withdrawal</strong> — แนะนำเริ่ม <strong>Lorazepam 2-4 mg PO/IV</strong> หรือ <strong>Diazepam 10-20 mg PO/IV</strong> ทุก 1-2 ชั่วโมง จนกว่า CIWA < 10 และประเมินสัญญาณชีพซ้ำทุก 1-2 ชั่วโมง',
    };
  }
  return {
    display: `${score} / 67`,
    badgeClass: 'risk-badge risk-vhigh',
    badgeText: 'Severe Withdrawal',
    html: 'คะแนน ≥ 20: <strong>Severe withdrawal (High Risk of Delirium Tremens & Seizures)</strong> — แนะนำให้ <strong>Lorazepam 4 mg IV</strong> หรือ <strong>Diazepam 20 mg IV</strong> ทุก 1 ชั่วโมง พิจารณา Admit Monitored Bed/ICU และให้ Thiamine 100-500 mg IV ก่อนฉีด Glucose',
  };
}

export function evalSIRS(checks) {
  const score = ['sirs-temp', 'sirs-hr', 'sirs-rr', 'sirs-wbc'].reduce((s, id) => s + (checks[id] ? 1 : 0), 0);
  return {
    display: `${score} / 4`,
    badgeClass: score >= 2 ? 'risk-badge risk-high' : 'risk-badge risk-low',
    badgeText: score >= 2 ? 'SIRS POSITIVE (≥ 2)' : 'SIRS Negative (< 2)',
  };
}

export function evalNEWS2(choices) {
  // A parameter cleared on purpose ('' — SpO2 after a scale change) makes the score incomplete, not 0
  // points. An absent key keeps its 0-point default, as before.
  const missing = NEWS_IDS.filter((id) => choices[id] === '');
  if (missing.length > 0) {
    // A missing band can only add points, so a tier the known parameters already reach is a floor: escalate
    // on it now, but never show the known subtotal as the NEWS2 score.
    const known = NEWS_IDS.filter((id) => choices[id] !== '').map((id) => parseInt(choices[id], 10) || 0);
    const knownSum = known.reduce((a, b) => a + b, 0);
    const ask = 'เลือกช่วง SpO2 ของ scale ที่ใช้เพื่อคำนวณคะแนนให้ครบ';
    if (knownSum >= 7) {
      return {
        display: '--',
        badgeClass: 'risk-badge risk-vhigh',
        badgeText: 'Incomplete — already High Risk (≥ 7 without SpO2)',
        html: `<strong>NEWS2 ยังไม่ครบ แต่พารามิเตอร์ที่ทราบรวมกันได้ ≥ 7 แล้ว: High Risk</strong> — ตามแพทย์ฉุกเฉิน/แพทย์เจ้าของไข้ทันที เฝ้าระวังระบบทางเดินหายใจและสัญญาณชีพแบบต่อเนื่อง — ${ask}`,
        incomplete: true,
      };
    }
    if (knownSum >= 5) {
      return {
        display: '--',
        badgeClass: 'risk-badge risk-mod',
        badgeText: 'Incomplete — at least Medium Risk (≥ 5 without SpO2)',
        html: `<strong>NEWS2 ยังไม่ครบ แต่พารามิเตอร์ที่ทราบรวมกันได้ ≥ 5 แล้ว: อย่างน้อย Medium Risk</strong> — รายงานแพทย์ทันที ประเมินสัญญาณชีพซ้ำทุก 1 ชั่วโมง — ${ask}`,
        incomplete: true,
      };
    }
    if (known.includes(3)) {
      return {
        display: '--',
        badgeClass: 'risk-badge risk-mod',
        badgeText: 'Incomplete — at least Low-Medium Risk (single parameter = 3)',
        html: `<strong>NEWS2 ยังไม่ครบ แต่มี 3 คะแนนในข้อใดข้อหนึ่งแล้ว: อย่างน้อย Low-Medium Risk</strong> — <strong>พยาบาลแจ้งทีมแพทย์ให้มาประเมินผู้ป่วย</strong> และประเมินสัญญาณชีพซ้ำทุก 1 ชั่วโมง — ${ask}`,
        incomplete: true,
      };
    }
    return {
      display: '--',
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Incomplete — select SpO2 band',
      html: '<strong>NEWS2 ยังไม่ครบ</strong> — เลือกช่วง SpO2 ของ scale ที่ใช้ก่อนแปลผลคะแนน',
      incomplete: true,
    };
  }
  let score = 0;
  let singleThree = false;
  NEWS_IDS.forEach((id) => {
    const val = parseInt(choices[id], 10) || 0;
    if (val === 3) singleThree = true;
    score += val;
  });
  if (score >= 7) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-vhigh',
      badgeText: 'High Clinical Risk (≥ 7)',
      html: '<strong>NEWS2 ≥ 7: High Risk</strong> — ตามแพทย์ฉุกเฉิน/แพทย์เจ้าของไข้ทันที เฝ้าระวังระบบทางเดินหายใจและสัญญาณชีพแบบต่อเนื่อง พิจารณาเคลื่อนย้ายเข้า ICU/Step-down unit',
    };
  }
  if (score >= 5) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Medium Clinical Risk (5-6)',
      html: '<strong>NEWS2 5-6: Medium Risk</strong> — รายงานแพทย์ทันที ประเมินสัญญาณชีพซ้ำทุก 1 ชั่วโมง',
    };
  }
  if (singleThree) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Low-Medium Risk (Single parameter = 3)',
      html: '<strong>NEWS2 มี 3 คะแนนในข้อใดข้อหนึ่ง: Low-Medium Risk</strong> — ประเมินผู้ป่วยด่วนโดยพยาบาล/แพทย์เวร, <strong>พยาบาลแจ้งทีมแพทย์ให้มาประเมินผู้ป่วย</strong> และประเมินสัญญาณชีพซ้ำทุก 1 ชั่วโมง',
    };
  }
  return {
    display: String(score),
    badgeClass: 'risk-badge risk-low',
    badgeText: 'Low Clinical Risk (0-4)',
    html: '<strong>NEWS2 0-4: Low Risk</strong> — ประเมินสัญญาณชีพตามรอบปกติทุก 4-6 ชั่วโมง',
  };
}

export function evalMEWS(choices) {
  const score = MEWS_IDS.reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score >= 5) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-vhigh',
      badgeText: 'High Risk (≥ 5)',
      html: '<strong>MEWS ≥ 5: High Risk</strong> — ตามแพทย์ฉุกเฉิน/แพทย์เจ้าของไข้ทันที เฝ้าระวังสัญญาณชีพอย่างใกล้ชิดและพิจารณาเคลื่อนย้ายเข้า ICU/High Dependency Unit',
    };
  }
  if (score >= 2) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Medium Risk (2-4)',
      html: '<strong>MEWS 2-4: Medium Risk</strong> — รายงานแพทย์/พยาบาลเจ้าของไข้ ประเมินสัญญาณชีพซ้ำทุก 1-2 ชั่วโมง',
    };
  }
  return {
    display: String(score),
    badgeClass: 'risk-badge risk-low',
    badgeText: 'Low Risk (0-1)',
    html: '<strong>MEWS 0-1: Low Risk</strong> — ประเมินสัญญาณชีพตามรอบปกติทุก 4-6 ชั่วโมง',
  };
}

export const SEPSIS_ABX = {
  unknown: {
    title: 'Unknown / Undifferentiated Sepsis:',
    html: `<strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD<br><em>หากมีภาวะเสี่ยงต่อ Pseudomonas infection:</em> Cefepime 2 g IV q 8h หรือ Piperacillin/Tazobactam 4.5 g IV q 6h<br><em>หากสงสัย MRSA:</em> เพิ่ม Vancomycin 15-20 mg/kg IV q 8-12h`,
  },
  pulmonary: {
    title: 'Pulmonary Sepsis (Community-Acquired Pneumonia / Severe CAP):',
    html: `<strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD + Azithromycin 500 mg IV OD (หรือ Levofloxacin 750 mg IV OD)<br><em>หากเป็น Hospital-Acquired Pneumonia (HAP/VAP):</em> Cefepime 2 g IV q 8h (หรือ Pip/Tazo 4.5 g IV q 6h) + Levofloxacin 750 mg IV OD`,
  },
  intraabdominal: {
    title: 'Intra-abdominal Infection / Peritonitis / Severe Cholangitis:',
    html: `<strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD + Metronidazole 500 mg IV q 8h<br><em>หรือ High-risk / Nosocomial:</em> Piperacillin/Tazobactam 4.5 g IV q 6h (หรือ Meropenem 1 g IV q 8h)`,
  },
  uti: {
    title: 'Urinary Tract Infection / Acute Pyelonephritis / Urosepsis:',
    html: `<strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD<br><em>หากมีประวัติ ESBL หรือ Septic Shock:</em> Meropenem 1 g IV q 8h (หรือ Ertapenem 1 g IV OD)`,
  },
  softtissue: {
    title: 'Skin & Soft Tissue / Cellulitis / Necrotizing Fasciitis:',
    html: `<strong>Non-necrotizing Cellulitis:</strong> Cefazolin 2 g IV q 8h<br><strong>Necrotizing Fasciitis / Severe SSTI:</strong> Meropenem 1 g IV q 8h + Vancomycin 15-20 mg/kg IV q 8-12h + Clindamycin 600-900 mg IV q 8h (เพื่อยับยั้ง Toxin) ร่วมกับปรึกษา ศัลยกรรม Debridement ทันที`,
  },
  cns: {
    title: 'Central Nervous System (Acute Bacterial Meningitis):',
    html: `<strong>Empiric Regimen:</strong> Ceftriaxone 2 g IV q 12h + Vancomycin 15-20 mg/kg IV q 8-12h + Dexamethasone 10 mg IV (ก่อนหรือพร้อมยาปฏิชีวนะ)<br><em>หากอายุ > 50 ปี หรือมีภูมิคุ้มกันบกพร่อง:</em> เพิ่ม Ampicillin 2 g IV q 4h (เพื่อครอบคลุม Listeria monocytogenes)`,
  },
};

export function evalABCD2(choices) {
  const score = ['abcd2-age', 'abcd2-bp', 'abcd2-clinical', 'abcd2-duration', 'abcd2-dm']
    .reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score >= 6) {
    return {
      display: `${score} / 7`,
      badgeClass: 'risk-badge risk-vhigh',
      badgeText: 'High 2-Day Stroke Risk (8.1%)',
      html: '<strong>ABCD2 6-7 (High Risk):</strong> แนะนำให้รับผู้ป่วยไว้ในโรงพยาบาล (Admit Stroke Unit/ER observation) ทำ CT/MRI Brain และพิจารณาให้ Dual Antiplatelet (DAPT: ASA + Clopidogrel)',
    };
  }
  if (score >= 4) {
    return {
      display: `${score} / 7`,
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Moderate 2-Day Stroke Risk (4.1%)',
      html: '<strong>ABCD2 4-5 (Moderate Risk):</strong> แนะนำสังเกตอาการในโรงพยาบาล หรือนัดติดตามคลินิกโรคหลอดเลือดสมองด่วนภายใน 24 ชม. และพิจารณาเริ่ม DAPT',
    };
  }
  return {
    display: `${score} / 7`,
    badgeClass: 'risk-badge risk-low',
    badgeText: 'Low 2-Day Stroke Risk (1.0%)',
    html: '<strong>ABCD2 0-3 (Low Risk):</strong> ความเสี่ยงต่ำ พิจารณาตรวจหาสาเหตุ TIA แบบผู้ป่วยนอก (Carotid Doppler, Echo, Holter) และเริ่ม Single Antiplatelet (Aspirin 81-325 mg/day)',
  };
}

export function evalHEART(choices) {
  const score = ['heart-history', 'heart-ecg', 'heart-age', 'heart-risk', 'heart-trop']
    .reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score >= 7) {
    return {
      display: `${score} / 10`,
      badgeClass: 'risk-badge risk-vhigh',
      badgeText: 'High Risk (50.1-65.0% MACE)',
      html: '<strong>HEART Score 7-10 (High Risk):</strong> ความเสี่ยงสูงต่อการเกิด MACE — แนะนำ Admit ให้อยู่ใน Monitored Bed, เริ่มยาตามแนวทาง ACS, ปรึกษาอายุรแพทย์หัวใจเพื่อส่งทำ Coronary Angiogram ด่วน',
    };
  }
  if (score >= 4) {
    return {
      display: `${score} / 10`,
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Moderate Risk (12.0-16.6% MACE)',
      html: '<strong>HEART Score 4-6 (Moderate Risk):</strong> ความเสี่ยงปานกลาง — แนะนำ Admit / Observe ดูอาการ ตรวจติดตาม serial Troponin และทำ Non-invasive stress testing',
    };
  }
  return {
    display: `${score} / 10`,
    badgeClass: 'risk-badge risk-low',
    badgeText: 'Low Risk (0.9-1.7% MACE)',
    html: '<strong>HEART Score 0-3 (Low Risk):</strong> ความเสี่ยงต่ำ โอกาสเกิด MACE ต่ำ สามารถพิจารณาให้ผู้ป่วยกลับบ้านได้อย่างปลอดภัยพร้อมนัดตรวจติดตาม',
  };
}

export function evalGRACE(grace, choices, checks) {
  const age = parseFloat(grace['grace-age']);
  const hr = parseFloat(grace['grace-hr']);
  const sbp = parseFloat(grace['grace-sbp']);
  const cr = parseFloat(grace['grace-cr']);
  if (![age, hr, sbp, cr].every((v) => v > 0)) {
    return {
      display: '--',
      badgeClass: 'risk-badge',
      badgeText: '--',
      html: 'กรอก Age, HR, SBP และ Creatinine ให้ครบเพื่อคำนวณ GRACE Score',
    };
  }
  const outOfRange = [];
  if (age < 18 || age > 120) outOfRange.push('Age (18–120 ปี)');
  if (hr < 20 || hr > 300) outOfRange.push('HR (20–300 bpm)');
  if (sbp < 40 || sbp > 300) outOfRange.push('SBP (40–300 mmHg)');
  if (cr < 0.1 || cr > 20) outOfRange.push('Creatinine (0.1–20 mg/dL)');
  if (outOfRange.length > 0) {
    return {
      display: '--',
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Out of Range',
      html: `ค่าที่กรอกอยู่นอกช่วงที่คำนวณได้: <strong>${outOfRange.join(', ')}</strong> — กรุณาตรวจสอบค่าอีกครั้ง`,
    };
  }
  const score = CLINICAL_ENGINE.calcGRACE({
    age,
    hr,
    sbp,
    cr,
    cardArr: Boolean(checks['grace-arrest']),
    stDev: Boolean(checks['grace-st']),
    elevMk: Boolean(checks['grace-enzyme']),
    killip: choices['grace-killip'],
  }).score;

  if (score > 140) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-vhigh',
      badgeText: 'High Risk (> 140)',
      html: '<strong>GRACE Score > 140 (High Risk):</strong> อัตราการเสียชีวิตในโรงพยาบาล > 3% — แนะนำ <strong>Early Invasive Strategy (CAG ภายใน 24 ชั่วโมง)</strong>',
    };
  }
  if (score >= 109) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Intermediate Risk (109-140)',
      html: '<strong>GRACE Score 109-140 (Intermediate Risk):</strong> อัตราการเสียชีวิตในโรงพยาบาล 1-3% — แนะนำ Invasive Strategy ภายใน 72 ชั่วโมง',
    };
  }
  return {
    display: String(score),
    badgeClass: 'risk-badge risk-low',
    badgeText: 'Low Risk (< 109)',
    html: '<strong>GRACE Score < 109 (Low Risk):</strong> อัตราการเสียชีวิตในโรงพยาบาล < 1% — แนะนำ Selective Invasive Strategy / Ischemia-guided approach',
  };
}

export function evalWells(checks) {
  let score = 0;
  if (checks['wells-dvt']) score += 3.0;
  if (checks['wells-alt']) score += 3.0;
  if (checks['wells-hr']) score += 1.5;
  if (checks['wells-immob']) score += 1.5;
  if (checks['wells-prev']) score += 1.5;
  if (checks['wells-hemo']) score += 1.0;
  if (checks['wells-ca']) score += 1.0;

  let tier3Label = '3-Tier: Low Risk (< 2.0 — 1.3%)';
  if (score > 6.0) tier3Label = '3-Tier: High Risk (> 6.0 — 37.5%)';
  else if (score >= 2.0) tier3Label = '3-Tier: Moderate Risk (2.0-6.0 — 16.2%)';

  if (score > 4.0) {
    return {
      display: score.toFixed(1),
      badgeClass: 'risk-badge risk-high',
      badgeText: 'PE Likely (> 4.0)',
      html: '<strong>Wells Score > 4.0 (PE Likely):</strong> แนะนำส่งตรวจ <strong>CTA Pulmonary Angiogram ด่วน</strong> และพิจารณาเริ่ม Empiric Anticoagulation (เช่น LMWH/Heparin) หากไม่มีข้อห้าม<br><small style="color: var(--graphite); margin-top: 4px; display: inline-block;">' + tier3Label + '</small>',
    };
  }
  return {
    display: score.toFixed(1),
    badgeClass: 'risk-badge risk-low',
    badgeText: 'PE Unlikely (≤ 4.0)',
    html: '<strong>Wells Score ≤ 4.0 (PE Unlikely):</strong> แนะนำส่งตรวจ <strong>High Sensitivity D-dimer</strong> หากผล D-dimer ปกติ (< 500 ng/mL หรือ age-adjusted) สามารถ Rule out PE ได้โดยไม่ต้องทำ CTA<br><small style="color: var(--graphite); margin-top: 4px; display: inline-block;">' + tier3Label + '</small>',
  };
}

export function evalGeneva(choices, checks) {
  let score = (parseInt(choices['geneva-age'], 10) || 0) + (parseInt(choices['geneva-hr'], 10) || 0);
  if (checks['geneva-prev']) score += 3;
  if (checks['geneva-surg']) score += 2;
  if (checks['geneva-ca']) score += 2;
  if (checks['geneva-leg-pain']) score += 3;
  if (checks['geneva-hemo']) score += 2;
  if (checks['geneva-palp']) score += 4;

  if (score >= 11) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-vhigh',
      badgeText: 'High Risk (74% PE Probability)',
      html: '<strong>Geneva ≥ 11 (High Risk):</strong> โอกาสเป็น PE สูงถึง 74% — ส่งตรวจ CTA Pulmonary Angiogram ทันที',
    };
  }
  if (score >= 4) {
    return {
      display: String(score),
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Intermediate Risk (28% PE Probability)',
      html: '<strong>Geneva 4-10 (Intermediate Risk):</strong> แนะนำส่ง D-dimer หรือ CTA Pulmonary Angiogram ตามความเหมาะสม',
    };
  }
  return {
    display: String(score),
    badgeClass: 'risk-badge risk-low',
    badgeText: 'Low Risk (8% PE Probability)',
    html: '<strong>Geneva 0-3 (Low Risk):</strong> โอกาสเป็น PE ต่ำ (8%) — แนะนำส่ง D-dimer เพื่อ Rule-out',
  };
}

export function evalPERC(checks) {
  const count = PERC_IDS.reduce((n, id) => n + (checks[id] ? 1 : 0), 0);
  if (count === 8) {
    return {
      display: `${count} / 8`,
      badgeClass: 'risk-badge risk-low',
      badgeText: 'PERC Negative (8/8 met — PE Ruled Out)',
      html: '<strong>PERC 8/8 ครบทุกข้อ: Rule-Out PE สำเร็จ! (PERC Negative)</strong> โอกาสเป็น PE < 1.5% ไม่จำเป็นต้องส่งตรวจ D-dimer หรือ CTA Pulmonary Angiogram เพิ่มเติม',
    };
  }
  return {
    display: `${count} / 8`,
    badgeClass: 'risk-badge risk-high',
    badgeText: 'PERC Positive (Rule-out failed)',
    html: 'เข้าเกณฑ์ไม่ครบ 8 ข้อ (' + count + '/8): มีปัจจัยเสี่ยง (PERC Positive) ไม่สามารถ Rule out PE ได้ แนะนำพิจารณาตรวจ D-dimer เพิ่มเติมในผู้ป่วยกลุ่ม Low risk',
  };
}

// Concise bedside management text per score tier (mirrors the evaluators above + SSC 2026 bundle).
function awsManagement(choices) {
  const score = AWS_IDS.reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score < 10) return 'ยังไม่จำเป็นต้องให้ Benzo ทันที — ติดตามอาการและประเมิน CIWA-Ar ทุก 4–8 ชม.';
  if (score <= 19) return 'Lorazepam 2–4 mg หรือ Diazepam 10–20 mg PO/IV q1–2h จน CIWA < 10, ติดตาม V/S q1–2h';
  return 'Lorazepam 4 mg IV หรือ Diazepam 20 mg IV q1h, พิจารณา Monitored bed/ICU, Thiamine 100–500 mg IV ก่อน Glucose';
}

function news2Management(news2) {
  if (news2.incomplete) {
    if (news2.badgeText.includes('High Risk')) return 'ตามแพทย์ฉุกเฉินทันที เฝ้าระวังต่อเนื่อง — เลือกช่วง SpO2 ตาม scale ให้ครบ';
    if (news2.badgeText.includes('Low-Medium')) return 'พยาบาลแจ้งทีมแพทย์ประเมินด่วน ประเมิน V/S ทุก 1 ชม. — เลือกช่วง SpO2 ให้ครบ';
    if (news2.badgeText.includes('Medium Risk')) return 'รายงานแพทย์ทันที ประเมิน V/S ทุก 1 ชม. — เลือกช่วง SpO2 ตาม scale ให้ครบ';
    return 'เลือกช่วง SpO2 ของ scale ที่ใช้เพื่อแปลผลให้ครบ';
  }
  const score = parseInt(news2.display, 10) || 0;
  if (score >= 7) return 'ตามแพทย์ฉุกเฉิน/แพทย์เจ้าของไข้ทันที เฝ้าระวังต่อเนื่อง พิจารณา ICU/Step-down';
  if (score >= 5) return 'รายงานแพทย์ทันที ประเมิน V/S ซ้ำทุก 1 ชม.';
  if (news2.badgeText.includes('Single parameter = 3')) return 'พยาบาลแจ้งทีมแพทย์ประเมินด่วน และประเมิน V/S ซ้ำทุก 1 ชม.';
  return 'ประเมิน V/S ตามรอบปกติทุก 4–6 ชม.';
}

function mewsManagement(choices) {
  const score = MEWS_IDS.reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score >= 5) return 'ตามแพทย์ฉุกเฉินทันที เฝ้าระวังใกล้ชิด พิจารณา ICU/HDU';
  if (score >= 2) return 'รายงานแพทย์/พยาบาลเจ้าของไข้ ประเมิน V/S ซ้ำทุก 1–2 ชม.';
  return 'ประเมิน V/S ตามรอบปกติทุก 4–6 ชม.';
}

function sirsManagement(checks) {
  const score = ['sirs-temp', 'sirs-hr', 'sirs-rr', 'sirs-wbc'].reduce((s, id) => s + (checks[id] ? 1 : 0), 0);
  if (score >= 2) {
    return 'SIRS ≥ 2 ไม่ยืนยัน Sepsis โดยลำพัง — ประเมินทันทีว่าสงสัยการติดเชื้อ/Sepsis หรือภาวะช็อกหรือไม่ (SSC 2026): กรณี Possible sepsis ไม่มีช็อก → ตรวจประเมินด่วน (Lactate, H/C) และให้ IV Abx ใน 3 ชม. หากยังสงสัยการติดเชื้อ; กรณี Probable/Definite sepsis หรือ Septic shock → เริ่ม 1-hr Sepsis bundle ทันที (IV Abx ใน 1 ชม., NSS 30 mL/kg ใน 3 ชม. หาก MAP < 65 หรือ Lactate ≥ 4, NE เป้า MAP ≥ 65 [60–65 ในอายุ ≥ 65 ปี], พิจารณา De-resuscitation หลังพ้นระยะช็อก)';
  }
  return 'เฝ้าระวังอาการติดเชื้อและติดตาม V/S ตามรอบ (SSC 2026: แนะนำใช้ NEWS2/SIRS ร่วมกับอาการทางคลินิก)';
}

function abcd2Management(choices) {
  const score = ['abcd2-age', 'abcd2-bp', 'abcd2-clinical', 'abcd2-duration', 'abcd2-dm']
    .reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score >= 6) return 'Admit Stroke Unit/Observe, ทำ CT/MRI Brain และพิจารณา DAPT (ASA + Clopidogrel)';
  if (score >= 4) return 'Observe หรือนัดคลินิก Stroke ด่วนภายใน 24 ชม. และพิจารณาเริ่ม DAPT';
  return 'ประเมินสาเหตุ TIA แบบ OPD (Carotid Doppler, Echo, Holter), เริ่ม Single Antiplatelet';
}

function heartManagement(choices) {
  const score = ['heart-history', 'heart-ecg', 'heart-age', 'heart-risk', 'heart-trop']
    .reduce((sum, id) => sum + (parseInt(choices[id], 10) || 0), 0);
  if (score >= 7) return 'Admit Monitored bed, เริ่มยาตามแนวทาง ACS, ปรึกษา Cardio ส่งทำ CAG ด่วน';
  if (score >= 4) return 'Admit/Observe, ติดตาม serial Troponin และทำ Non-invasive stress test';
  return 'ความเสี่ยง MACE ต่ำ พิจารณาให้กลับบ้านพร้อมนัดติดตามได้';
}

function graceManagement(graceRes) {
  if (graceRes.display === '--') return 'กรอก Age, HR, SBP และ Cr ให้ครบ (อยู่ในช่วงปกติ) เพื่อประเมิน';
  const score = parseInt(graceRes.display, 10);
  if (score > 140) return 'Early Invasive Strategy (CAG ภายใน 24 ชม.)';
  if (score >= 109) return 'Invasive Strategy ภายใน 72 ชม.';
  return 'Selective Invasive / Ischemia-guided approach';
}

function wellsManagement(wells, peRuledOutByPerc) {
  const score = wells && wells.display !== '—' ? parseFloat(wells.display) : NaN;
  if (Number.isNaN(score)) return 'ประเมินเกณฑ์ Wells PE ให้ครบก่อนแปลผล';
  if (score > 4.0) return 'ส่ง CTA Pulmonary Angiogram ด่วน และพิจารณา Empiric Anticoagulation หากไม่มีข้อห้าม';
  if (peRuledOutByPerc) {
    return 'Low risk + PERC ครบ 8/8: Rule out PE สำเร็จ (< 1.5%) ไม่ต้องส่ง D-dimer/CTA เพิ่ม';
  }
  return 'ส่ง hs-D-dimer (ถ้าปกติ < 500 ng/mL หรือ age-adjusted → Rule out PE)';
}

function genevaManagement(geneva, peRuledOutByPerc) {
  const score = geneva && geneva.display !== '—' ? parseInt(geneva.display, 10) : NaN;
  if (Number.isNaN(score)) return 'ประเมินเกณฑ์ Revised Geneva ให้ครบก่อนแปลผล';
  if (score >= 11) return 'ส่ง CTA Pulmonary Angiogram ทันที';
  if (score >= 4) return 'ส่ง D-dimer หรือ CTA Pulmonary Angiogram ตามความเหมาะสม';
  if (peRuledOutByPerc) {
    return 'Low risk + PERC ครบ 8/8: Rule out PE สำเร็จ (< 1.5%) ไม่ต้องส่ง D-dimer/CTA เพิ่ม';
  }
  return 'ส่ง D-dimer เพื่อ Rule out PE';
}

function percSummary(checks, { peLowBoth, peNotLow }, perc) {
  const count = PERC_IDS.reduce((n, id) => n + (checks[id] ? 1 : 0), 0);
  if (count === 8) {
    if (peNotLow) {
      return {
        badgeClass: 'risk-badge risk-mod',
        badgeText: 'PERC Not Applicable (pretest probability not Low — cannot rule out PE)',
        management: 'ใช้ PERC Rule out PE ไม่ได้ — PERC ต้องใช้เฉพาะกลุ่ม Low pretest probability (Wells < 2 และ Geneva < 4); ให้ยึดแนวทาง Wells/Geneva/D-dimer/CTA แทน',
      };
    }
    if (!peLowBoth) {
      return {
        badgeClass: 'risk-badge risk-mod',
        badgeText: 'PERC 8/8 — Confirm Low risk (Wells < 2 & Geneva < 4)',
        management: 'PERC ครบ 8/8 แต่ยังไม่ได้ยืนยันการประเมิน Wells PE และ Revised Geneva ให้ครบ — ใช้ Rule out PE (< 1.5%) ได้เฉพาะเมื่อยืนยันทั้ง Wells < 2 และ Geneva < 4',
      };
    }
    return {
      badgeClass: perc.badgeClass,
      badgeText: perc.badgeText,
      management: 'Low pretest probability (Wells < 2 และ Geneva < 4) และ PERC ครบ 8/8 — Rule out PE สำเร็จ (< 1.5%) ไม่ต้องส่ง D-dimer/CTA เพิ่ม',
    };
  }
  return {
    badgeClass: perc.badgeClass,
    badgeText: perc.badgeText,
    management: 'Rule out ไม่สำเร็จ — พิจารณาตรวจ D-dimer เพิ่มเติมในกลุ่ม Low risk',
  };
}

export function evalPEResults({ checks, wells, geneva, perc }) {
  const wellsAssessed = Boolean(checks['wells-assessed']);
  const genevaAssessed = Boolean(checks['geneva-assessed']);
  const percAllMet = PERC_IDS.every((id) => Boolean(checks[id]));
  const wellsScore = wells && wells.display !== '—' ? parseFloat(wells.display) : NaN;
  const genevaScore = geneva && geneva.display !== '—' ? parseInt(geneva.display, 10) : NaN;
  const peLowBoth = wellsAssessed && genevaAssessed
    && !Number.isNaN(wellsScore) && wellsScore < 2.0
    && !Number.isNaN(genevaScore) && genevaScore < 4;
  const peNotLow = (!Number.isNaN(wellsScore) && wellsScore >= 2.0) || (!Number.isNaN(genevaScore) && genevaScore >= 4);
  const peRuledOutByPerc = percAllMet && peLowBoth;
  const percRes = percSummary(checks, { peLowBoth, peNotLow }, perc);

  const wellsHtml = peRuledOutByPerc
    ? '<strong>Wells Score &lt; 2.0 (Low risk) + PERC 8/8:</strong> Rule out PE สำเร็จ (&lt; 1.5%) ไม่ต้องส่ง D-dimer/CTA เพิ่ม<br><small style="color: var(--graphite); margin-top: 4px; display: inline-block;">3-Tier: Low Risk (&lt; 2.0 — 1.3%)</small>'
    : wells.html;

  const genevaHtml = peRuledOutByPerc
    ? '<strong>Geneva 0-3 (Low Risk) + PERC 8/8:</strong> Rule out PE สำเร็จ (&lt; 1.5%) ไม่ต้องส่ง D-dimer/CTA เพิ่ม'
    : geneva.html;

  let percHtml = perc.html;
  if (percAllMet && peNotLow) {
    percHtml = '<strong>PERC Not Applicable (pretest probability not Low — cannot rule out PE):</strong> ใช้ PERC Rule out PE ไม่ได้ — PERC ต้องใช้เฉพาะกลุ่ม Low pretest probability (Wells &lt; 2 และ Geneva &lt; 4); ให้ยึดแนวทาง Wells/Geneva/D-dimer/CTA แทน';
  } else if (percAllMet && !peLowBoth) {
    percHtml = '<strong>PERC 8/8 — Confirm Low risk (Wells &lt; 2 &amp; Geneva &lt; 4):</strong> PERC ครบ 8/8 แต่ยังไม่ได้ยืนยันการประเมิน Wells PE และ Revised Geneva ให้ครบ — ใช้ Rule out PE (&lt; 1.5%) ได้เฉพาะเมื่อยืนยันทั้ง Wells &lt; 2 และ Geneva &lt; 4';
  }

  return {
    wells: { ...wells, html: wellsHtml, management: wellsManagement(wells, peRuledOutByPerc) },
    geneva: { ...geneva, html: genevaHtml, management: genevaManagement(geneva, peRuledOutByPerc) },
    perc: { ...perc, badgeClass: percRes.badgeClass, badgeText: percRes.badgeText, html: percHtml, management: percRes.management },
  };
}

export function buildSummaryRows({ choices, checks, aws, news2, mews, sirs, abcd2, heart, graceRes, wells, geneva, perc, peResults }) {
  const pe = peResults || evalPEResults({ checks, wells, geneva, perc });
  return [
    { key: 'aws', tabKey: 'aws', name: 'AWS (CIWA-Ar)', display: aws.display, badgeClass: aws.badgeClass, badgeText: aws.badgeText, management: awsManagement(choices) },
    { key: 'news2', tabKey: 'sepsis', subKey: 'news2', name: 'NEWS2', display: news2.display, badgeClass: news2.badgeClass, badgeText: news2.badgeText, management: news2Management(news2) },
    { key: 'mews', tabKey: 'sepsis', subKey: 'mews', name: 'MEWS', display: mews.display, badgeClass: mews.badgeClass, badgeText: mews.badgeText, management: mewsManagement(choices) },
    { key: 'sirs', tabKey: 'sepsis', subKey: 'sirs', name: 'SIRS', display: sirs.display, badgeClass: sirs.badgeClass, badgeText: sirs.badgeText, management: sirsManagement(checks) },
    { key: 'abcd2', tabKey: 'abcd2', name: 'ABCD2 (TIA)', display: abcd2.display, badgeClass: abcd2.badgeClass, badgeText: abcd2.badgeText, management: abcd2Management(choices) },
    { key: 'heart', tabKey: 'heart', name: 'HEART Score', display: heart.display, badgeClass: heart.badgeClass, badgeText: heart.badgeText, management: heartManagement(choices) },
    { key: 'grace', tabKey: 'grace', name: 'GRACE Score', display: graceRes.display, badgeClass: graceRes.badgeClass, badgeText: graceRes.badgeText, management: graceManagement(graceRes) },
    { key: 'wells', tabKey: 'pe', subKey: 'wells', name: 'Wells PE', display: pe.wells.display, badgeClass: pe.wells.badgeClass, badgeText: pe.wells.badgeText, management: pe.wells.management },
    { key: 'geneva', tabKey: 'pe', subKey: 'geneva', name: 'Revised Geneva', display: pe.geneva.display, badgeClass: pe.geneva.badgeClass, badgeText: pe.geneva.badgeText, management: pe.geneva.management },
    { key: 'perc', tabKey: 'pe', subKey: 'perc', name: 'PERC Rule', display: pe.perc.display, badgeClass: pe.perc.badgeClass, badgeText: pe.perc.badgeText, management: pe.perc.management },
  ];
}

export function formatSummaryText(rows) {
  const lines = ['Clinical Score & Risk Summary'];
  rows.forEach((r) => {
    lines.push(`- ${r.name}: ${r.display} [${r.badgeText}] — ${r.management}`);
  });
  return lines.join('\n');
}
