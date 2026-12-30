import { CLINICAL_ENGINE } from '../../engines/clinical-engine.js';

export const SCORE_REGISTRY = [
  { tabKey: 'aws', subKey: 'aws-wetterling', title: 'AWS (Wetterling 1997)', desc: 'Alcohol Withdrawal Scale 2 มิติ Somatic (S) + Mental (M) (เต็ม 33 คะแนน)', keywords: ['aws', 'wetterling', 'alcohol', 'somatic', 'mental', 'ถอนเหล้า', 'สุรา', 'withdrawal'] },
  { tabKey: 'aws', subKey: 'ciwa', title: 'AWS Score (CIWA-Ar)', desc: 'ประเมินภาวะถอนสุรา Alcohol Withdrawal Syndrome (เต็ม 67 คะแนน)', keywords: ['aws', 'ciwa', 'alcohol', 'ถอนเหล้า', 'สุรา', 'มือสั่น', 'เหงื่อแตก', 'withdrawal'] },
  { tabKey: 'sepsis', subKey: 'news2', title: 'Sepsis: NEWS2 Score', desc: 'National Early Warning Score 2 คัดกรองผู้ป่วยวิกฤต/Sepsis', keywords: ['sepsis', 'news2', 'news', 'early warning', 'ติดเชื้อ', 'ความดันต่ำ', 'หายใจเร็ว', 'เสี่ยงสูง'] },
  { tabKey: 'sepsis', subKey: 'mews', title: 'Sepsis: MEWS Score', desc: 'Modified Early Warning Score ประเมินสัญญาณชีพทรุด', keywords: ['mews', 'sepsis', 'warning', 'ทรุด'] },
  { tabKey: 'sepsis', subKey: 'sirs', title: 'Sepsis: SIRS Criteria', desc: 'Systemic Inflammatory Response Syndrome (เกณฑ์ SIRS)', keywords: ['sirs', 'sepsis', 'ไข้', 'wbc', 'ชีพจรเร็ว'] },
  { tabKey: 'sepsis', subKey: 'abx', title: 'Sepsis: Empiric Antibiotics', desc: 'แนวทางการให้ยาปฏิชีวนะตามตำแหน่งการติดเชื้อ SSC 2026', keywords: ['abx', 'antibiotics', 'ยาฆ่าเชื้อ', 'ยาปฏิชีวนะ', 'ceftriaxone', 'meropenem', 'pip tazo', 'ปอดอักเสบ', 'uti', 'sepsis'] },
  { tabKey: 'abcd2', title: 'ABCD2 Score (TIA)', desc: 'ประเมินความเสี่ยงเกิด Stroke ซ้ำหลัง Transient Ischemic Attack', keywords: ['abcd2', 'tia', 'stroke', 'สมองขาดเลือดชั่วคราว', 'ปากเบี้ยว', 'อ่อนแรงครึ่งซีก'] },
  { tabKey: 'cardiac', subKey: 'heart', title: 'HEART Score', desc: 'ประเมินความเสี่ยง MACE ในผู้ป่วยเจ็บแน่นหน้าอก (Chest Pain)', keywords: ['heart', 'chest pain', 'เจ็บหน้าอก', 'แน่นหน้าอก', 'acs', 'mace', 'ecg', 'troponin'] },
  { tabKey: 'cardiac', subKey: 'grace', title: 'GRACE Score', desc: 'ประเมินความเสี่ยงและอัตราการเสียชีวิตใน ACS / NSTEMI', keywords: ['grace', 'nstemi', 'stemi', 'acs', 'กล้ามเนื้อหัวใจขาดเลือด', 'killip', 'troponin'] },
  { tabKey: 'pe', subKey: 'wells', title: 'PE: Wells Score', desc: 'ประเมินความน่าจะเป็นของลิ่มเลือดอุดกั้นในปอด (Pulmonary Embolism)', keywords: ['wells', 'pe', 'pulmonary embolism', 'ลิ่มเลือดอุดกั้นปอด', 'เหนื่อยเฉียบพลัน', 'dvt'] },
  { tabKey: 'pe', subKey: 'geneva', title: 'PE: Revised Geneva Score', desc: 'เกณฑ์ Geneva ประเมิน PE probability', keywords: ['geneva', 'pe', 'pulmonary embolism', 'd-dimer'] },
  { tabKey: 'pe', subKey: 'perc', title: 'PE: PERC Rule', desc: 'Pulmonary Embolism Rule-out Criteria (8/8 rule out PE)', keywords: ['perc', 'pe', 'rule out', 'pulmonary embolism'] },
];

export const INITIAL_CHOICES = {
  'aws-nausea': '0', 'aws-tremor': '0', 'aws-sweats': '0', 'aws-anxiety': '0', 'aws-agitation': '0',
  'aws-tactile': '0', 'aws-auditory': '0', 'aws-visual': '0', 'aws-headache': '0', 'aws-orientation': '0',
  'awsw-pulse': '0', 'awsw-dbp': '0', 'awsw-temp': '0', 'awsw-rr': '0', 'awsw-persp': '0', 'awsw-tremor': '0',
  'awsw-agitation': '0', 'awsw-contact': '0', 'awsw-orient': '0', 'awsw-halluc': '0', 'awsw-anxiety': '0',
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

export const AWS_WETTERLING_SOMATIC = [
  {
    id: 'awsw-pulse',
    label: 'Pulse rate/min',
    th: 'ชีพจร (ครั้ง/นาที)',
    // Original Wetterling 1997 table omits exact 100 bpm (<100 vs 101–110); closed as ≤100 = 0 pt (verify with local protocol if 1 pt is preferred).
    options: [
      { val: '0', text: '≤100' },
      { val: '1', text: '101-110' },
      { val: '2', text: '111-120' },
      { val: '3', text: '>120' },
    ],
  },
  {
    id: 'awsw-dbp',
    label: 'Diastolic BP (mmHg)',
    th: 'ความดันโลหิต Diastolic (mmHg)',
    // Original Wetterling 1997 table omits exact 95 mmHg (<95 vs 96–100); closed as ≤95 = 0 pt (verify with local protocol if 1 pt is preferred).
    options: [
      { val: '0', text: '≤95' },
      { val: '1', text: '96-100' },
      { val: '2', text: '101-105' },
      { val: '3', text: '>105' },
    ],
  },
  {
    id: 'awsw-temp',
    label: 'Temperature (°C)',
    th: 'อุณหภูมิร่างกาย (°C)',
    options: [
      { val: '0', text: '<37.0' },
      { val: '1', text: '37.0-37.5' },
      { val: '2', text: '37.6-38.0' },
      { val: '3', text: '>38.0' },
    ],
  },
  {
    id: 'awsw-rr',
    label: 'Respiratory rate/min',
    th: 'อัตราการหายใจ (ครั้ง/นาที)',
    options: [
      { val: '0', text: '<20' },
      { val: '1', text: '20-24' },
      { val: '2', text: '>24' },
    ],
  },
  {
    id: 'awsw-persp',
    label: 'Perspiration',
    th: 'เหงื่อออก',
    options: [
      { val: '0', text: 'None' },
      { val: '1', text: 'Mild (wet hands)' },
      { val: '2', text: 'Moderate (forehead)' },
      { val: '3', text: 'Severe (profuse)' },
    ],
  },
  {
    id: 'awsw-tremor',
    label: 'Tremor',
    th: 'มือสั่น',
    options: [
      { val: '0', text: 'None' },
      { val: '1', text: 'Mild (arms raised & finger spread)' },
      { val: '2', text: 'Moderate (fingers spread)' },
      { val: '3', text: 'Severe (spontaneous)' },
    ],
  },
];

export const AWS_WETTERLING_MENTAL = [
  {
    id: 'awsw-agitation',
    label: 'Agitation',
    th: 'ความกระสับกระส่าย',
    options: [
      { val: '0', text: 'None' },
      { val: '1', text: 'Restless' },
      { val: '2', text: 'Rolling in bed' },
      { val: '3', text: 'Try to leave bed' },
      { val: '4', text: 'In rage' },
    ],
  },
  {
    id: 'awsw-contact',
    label: 'Contact',
    th: 'การสื่อสาร/ตอบสนอง',
    options: [
      { val: '0', text: 'Short talk possible' },
      { val: '1', text: 'Easily distractible' },
      { val: '2', text: 'Drifting contact' },
      { val: '3', text: 'Dialogue impossible' },
    ],
  },
  {
    id: 'awsw-orient',
    label: 'Orientation (time, place, person, situation)',
    th: 'การรับรู้วันเวลาสถานที่บุคคลสถานการณ์',
    options: [
      { val: '0', text: 'Fully aware' },
      { val: '1', text: 'One sphere disturbed' },
      { val: '2', text: 'Two spheres disturbed' },
      { val: '3', text: 'Totally confused' },
    ],
  },
  {
    id: 'awsw-halluc',
    label: 'Hallucinations',
    th: 'ประสาทหลอน',
    options: [
      { val: '0', text: 'None' },
      { val: '1', text: 'Uncertain' },
      { val: '2', text: 'One kind present' },
      { val: '3', text: 'Two kinds present' },
      { val: '4', text: 'All kinds' },
    ],
  },
  {
    id: 'awsw-anxiety',
    label: 'Anxiety',
    th: 'ความวิตกกังวล',
    options: [
      { val: '0', text: 'None' },
      { val: '1', text: 'Mild (only if asked)' },
      { val: '2', text: 'Severe (spontaneous complaint)' },
    ],
  },
];

const AWSW_SOMATIC_MAX = AWS_WETTERLING_SOMATIC.reduce(
  (sum, item) => sum + Math.max(...item.options.map((o) => parseInt(o.val, 10))),
  0,
);
const AWSW_MENTAL_MAX = AWS_WETTERLING_MENTAL.reduce(
  (sum, item) => sum + Math.max(...item.options.map((o) => parseInt(o.val, 10))),
  0,
);
const AWSW_TOTAL_MAX = AWSW_SOMATIC_MAX + AWSW_MENTAL_MAX;

export function evalAWSWetterling(choices) {
  const somatic = AWS_WETTERLING_SOMATIC.reduce((sum, item) => sum + (parseInt(choices[item.id], 10) || 0), 0);
  const mental = AWS_WETTERLING_MENTAL.reduce((sum, item) => sum + (parseInt(choices[item.id], 10) || 0), 0);
  const total = somatic + mental;
  if (total <= 5) {
    return {
      somatic,
      mental,
      total,
      somaticMax: AWSW_SOMATIC_MAX,
      mentalMax: AWSW_MENTAL_MAX,
      totalMax: AWSW_TOTAL_MAX,
      display: `${total} / ${AWSW_TOTAL_MAX}`,
      badgeClass: 'risk-badge risk-low',
      badgeText: 'Mild AWS (≤ 5)',
      management: 'Supportive care, Thiamine 100 mg IV/IM, reassess q4h',
      html: `คะแนน <strong>${total}</strong> (S=${somatic}, M=${mental}) — <strong>Mild AWS (≤ 5)</strong>: ให้การดูแลแบบประคับประคอง (Supportive care), <strong>Thiamine 100 mg IV/IM</strong> และประเมินซ้ำทุก 4 ชั่วโมง`,
    };
  }
  if (total <= 9) {
    return {
      somatic,
      mental,
      total,
      somaticMax: AWSW_SOMATIC_MAX,
      mentalMax: AWSW_MENTAL_MAX,
      totalMax: AWSW_TOTAL_MAX,
      display: `${total} / ${AWSW_TOTAL_MAX}`,
      badgeClass: 'risk-badge risk-mod',
      badgeText: 'Moderate AWS (6-9)',
      management: 'Diazepam 10 mg PO/IV or Lorazepam 2 mg, monitor q1-2h',
      html: `คะแนน <strong>${total}</strong> (S=${somatic}, M=${mental}) — <strong>Moderate AWS (6-9)</strong>: แนะนำให้ <strong>Diazepam 10 mg PO/IV</strong> หรือ <strong>Lorazepam 2 mg</strong> และติดตามอาการ/สัญญาณชีพทุก 1-2 ชั่วโมง`,
    };
  }
  return {
    somatic,
    mental,
    total,
    somaticMax: AWSW_SOMATIC_MAX,
    mentalMax: AWSW_MENTAL_MAX,
    totalMax: AWSW_TOTAL_MAX,
    display: `${total} / ${AWSW_TOTAL_MAX}`,
    badgeClass: 'risk-badge risk-vhigh',
    badgeText: 'Severe AWS (≥ 10)',
    management: 'IV benzodiazepine protocol, ICU/close monitoring, rule out DT/delirium/seizure, thiamine before dextrose',
    html: `คะแนน <strong>${total}</strong> (S=${somatic}, M=${mental}) — <strong>Severe AWS (≥ 10)</strong>: เริ่ม <strong>IV Benzodiazepine protocol</strong>, พิจารณา <strong>ICU / close monitoring</strong>, แยกภาวะ DT / delirium / seizure และให้ <strong>Thiamine ก่อน Dextrose</strong>`,
  };
}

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

export function buildSummaryRows({ choices, checks, aws, awsWetterling, news2, mews, sirs, abcd2, heart, graceRes, wells, geneva, perc, peResults }) {
  const pe = peResults || evalPEResults({ checks, wells, geneva, perc });
  const awsW = awsWetterling || evalAWSWetterling(choices || {});
  return [
    { key: 'aws-wetterling', tabKey: 'aws', subKey: 'aws-wetterling', name: 'AWS (Wetterling 1997)', display: awsW.display, badgeClass: awsW.badgeClass, badgeText: awsW.badgeText, management: awsW.management },
    { key: 'aws', tabKey: 'aws', subKey: 'ciwa', name: 'AWS (CIWA-Ar)', display: aws.display, badgeClass: aws.badgeClass, badgeText: aws.badgeText, management: awsManagement(choices) },
    { key: 'news2', tabKey: 'sepsis', subKey: 'news2', name: 'NEWS2', display: news2.display, badgeClass: news2.badgeClass, badgeText: news2.badgeText, management: news2Management(news2) },
    { key: 'mews', tabKey: 'sepsis', subKey: 'mews', name: 'MEWS', display: mews.display, badgeClass: mews.badgeClass, badgeText: mews.badgeText, management: mewsManagement(choices) },
    { key: 'sirs', tabKey: 'sepsis', subKey: 'sirs', name: 'SIRS', display: sirs.display, badgeClass: sirs.badgeClass, badgeText: sirs.badgeText, management: sirsManagement(checks) },
    { key: 'abcd2', tabKey: 'abcd2', name: 'ABCD2 (TIA)', display: abcd2.display, badgeClass: abcd2.badgeClass, badgeText: abcd2.badgeText, management: abcd2Management(choices) },
    { key: 'heart', tabKey: 'cardiac', subKey: 'heart', name: 'HEART Score', display: heart.display, badgeClass: heart.badgeClass, badgeText: heart.badgeText, management: heartManagement(choices) },
    { key: 'grace', tabKey: 'cardiac', subKey: 'grace', name: 'GRACE Score', display: graceRes.display, badgeClass: graceRes.badgeClass, badgeText: graceRes.badgeText, management: graceManagement(graceRes) },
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

function wetterlingToRow(item) {
  const byVal = Object.fromEntries(item.options.map((o) => [o.val, o.text]));
  return {
    item: item.label,
    cells: ['0', '1', '2', '3', '4'].map((v) => byVal[v] || '—'),
  };
}

export const SCORE_CHEAT_SHEETS = {
  'aws-wetterling': {
    key: 'aws-wetterling',
    title: 'Alcohol Withdrawal Scale (AWS) — Wetterling et al., 1997',
    subtitle: '2-part bedside reference: Somatic (S) + Mental (M) subscales',
    source: 'Original text: Wetterling et al., 1997 — Note: original table omits exact 100 bpm / 95 mmHg; closed here as ≤100 / ≤95 = 0 pt (verify with local protocol if scoring 1 pt is preferred).',
    formula: `Total (T) = Somatic (S) + Mental (M)  |  Max: S = ${AWSW_SOMATIC_MAX}, M = ${AWSW_MENTAL_MAX}, T = ${AWSW_TOTAL_MAX}`,
    outcomeHeader: 'Clinical Risk',
    sections: [
      {
        heading: `Somatic (S) Subscale (6 items, max ${AWSW_SOMATIC_MAX})`,
        columns: ['Item', '0', '1', '2', '3', '4'],
        rows: AWS_WETTERLING_SOMATIC.map(wetterlingToRow),
      },
      {
        heading: `Mental (M) Subscale (5 items, max ${AWSW_MENTAL_MAX})`,
        columns: ['Item', '0', '1', '2', '3', '4'],
        rows: AWS_WETTERLING_MENTAL.map(wetterlingToRow),
      },
    ],
    legend: [
      { range: '≤ 5', label: 'Mild AWS', cls: 'risk-badge risk-low', outcome: 'Low DT risk', management: 'Supportive care, Thiamine 100 mg IV/IM, reassess q4h' },
      { range: '6–9', label: 'Moderate AWS', cls: 'risk-badge risk-mod', outcome: 'Autonomic hyperactivity; benzo threshold', management: 'Diazepam 10 mg PO/IV or Lorazepam 2 mg, monitor q1–2h' },
      { range: '≥ 10', label: 'Severe AWS', cls: 'risk-badge risk-vhigh', outcome: 'High seizure & DT risk', management: 'IV benzodiazepine protocol, ICU/close monitoring, rule out DT/delirium/seizure, thiamine before dextrose' },
    ],
  },
  ciwa: {
    key: 'ciwa',
    title: 'CIWA-Ar (Clinical Institute Withdrawal Assessment for Alcohol)',
    subtitle: '10-item symptom-triggered withdrawal scale (Max 67)',
    source: 'Original text: Sullivan et al., 1989 (CIWA-Ar)',
    formula: 'Total = Sum of items 1–9 (0–7 pts each) + item 10 Orientation (0–4 pts)  |  Max = 67',
    outcomeHeader: 'Clinical Risk',
    sections: [
      {
        heading: 'Scoring Parameters — Items 1–9 (0–7 pts each)',
        columns: ['Parameter', '0 pts', '1 pt', '4 pts', '7 pts'],
        rows: [
          { item: '1. Nausea & Vomiting', cells: ['None', 'Mild, no vomiting', 'Intermittent dry heaves', 'Constant / frequent vomiting'] },
          { item: '2. Tremor', cells: ['None', 'Felt at fingertips', 'Moderate, arms extended', 'Severe, arms not extended'] },
          { item: '3. Paroxysmal Sweats', cells: ['None', 'Palms moist', 'Beads on forehead', 'Drenching sweats'] },
          { item: '4. Anxiety', cells: ['None, at ease', 'Mildly anxious', 'Moderately anxious', 'Acute panic states'] },
          { item: '5. Agitation', cells: ['Normal activity', 'Slightly increased', 'Moderately fidgety/restless', 'Paces / thrashing'] },
          { item: '6. Tactile Disturbances', cells: ['None', 'Mild itching / pins & needles', 'Moderate hallucinations', 'Continuous hallucinations'] },
          { item: '7. Auditory Disturbances', cells: ['None', 'Mild harshness', 'Moderate hallucinations', 'Continuous hallucinations'] },
          { item: '8. Visual Disturbances', cells: ['None', 'Mild light sensitivity', 'Moderate hallucinations', 'Continuous hallucinations'] },
          { item: '9. Headache / Fullness', cells: ['None', 'Very mild', 'Moderate', 'Extremely severe'] },
        ],
      },
      {
        heading: 'Item 10: Orientation & Sensorium (0–4 pts)',
        columns: ['Parameter', '0 pts', '1 pt', '2 pts', '3 pts', '4 pts'],
        rows: [
          { item: '10. Orientation', cells: ['Oriented', 'Uncertain about date', 'Disoriented date 1–2 days', 'Disoriented date > 2 days', 'Disoriented place / person'] },
        ],
      },
    ],
    legend: [
      { range: '0–9', label: 'Mild Withdrawal', cls: 'risk-badge risk-low', outcome: 'Minimal withdrawal', management: 'ไม่ต้องให้ Benzo ทันที — ติดตามอาการและประเมิน CIWA-Ar ทุก 4–8 ชม.' },
      { range: '10–19', label: 'Moderate Withdrawal', cls: 'risk-badge risk-mod', outcome: 'Symptom-triggered benzo threshold', management: 'Lorazepam 2–4 mg หรือ Diazepam 10–20 mg PO/IV q1–2h จน CIWA < 10' },
      { range: '≥ 20', label: 'Severe Withdrawal', cls: 'risk-badge risk-vhigh', outcome: 'High seizure & DT risk', management: 'Lorazepam 4 mg IV หรือ Diazepam 20 mg IV q1h, ICU/Monitored bed, Thiamine ก่อน Glucose' },
    ],
  },
  news2: {
    key: 'news2',
    title: 'NEWS2 (National Early Warning Score 2)',
    subtitle: 'SSC 2026 primary physiological screening tool',
    source: 'Royal College of Physicians (RCP), 2017 / SSC 2026',
    formula: 'Total = RR + SpO2 (Scale 1 or 2) + Air/O2 + SBP + HR + ACVPU + Temp  |  Max = 20 (single param = 3 triggers escalation)',
    outcomeHeader: 'Response / Clinical Risk',
    sections: [
      {
        heading: 'Physiological Parameters (SpO2 Scale 2 เฉพาะ confirmed hypercapnic respiratory failure + documented clinician decision เท่านั้น มิฉะนั้นใช้ Scale 1)',
        columns: ['Parameter', '3', '2', '1', '0', '1', '2', '3'],
        rows: [
          { item: 'Respiration Rate (/min)', cells: ['≤ 8', '—', '9–11', '12–20', '—', '21–24', '≥ 25'] },
          { item: 'SpO2 Scale 1 (%)', cells: ['≤ 91', '92–93', '94–95', '≥ 96', '—', '—', '—'] },
          { item: 'SpO2 Scale 2 (%, target 88–92; confirmed hypercapnic RF only)', cells: ['≤ 83', '84–85', '86–87', '88–92 / ≥93 Air', '93–94 O2', '95–96 O2', '≥ 97 O2'] },
          { item: 'Air or Oxygen', cells: ['—', 'Oxygen', '—', 'Air', '—', '—', '—'] },
          { item: 'Systolic BP (mmHg)', cells: ['≤ 90', '91–100', '101–110', '111–219', '—', '—', '≥ 220'] },
          { item: 'Pulse (/min)', cells: ['≤ 40', '—', '41–50', '51–90', '91–110', '111–130', '≥ 131'] },
          { item: 'Consciousness (ACVPU)', cells: ['—', '—', '—', 'Alert', '—', '—', 'CVPU'] },
          { item: 'Temperature (°C)', cells: ['≤ 35.0', '—', '35.1–36.0', '36.1–38.0', '38.1–39.0', '≥ 39.1', '—'] },
        ],
      },
    ],
    legend: [
      { range: '0–4', label: 'Low Risk', cls: 'risk-badge risk-low', outcome: 'Low risk — routine q4–6h', management: 'ประเมินสัญญาณชีพตามรอบปกติทุก 4–6 ชม.' },
      { range: 'Single = 3', label: 'Low-Medium Risk', cls: 'risk-badge risk-mod', outcome: 'Urgent single-param review (RCP 2017)', management: 'พยาบาลแจ้งทีมแพทย์ประเมินด่วน และประเมิน V/S ซ้ำทุก 1 ชม.' },
      { range: '5–6', label: 'Medium Risk', cls: 'risk-badge risk-mod', outcome: 'Medium — urgent response & q1h obs (RCP 2017)', management: 'รายงานแพทย์ทันที ประเมิน V/S ซ้ำทุก 1 ชม.' },
      { range: '≥ 7', label: 'High Risk', cls: 'risk-badge risk-vhigh', outcome: 'High — emergency response / critical care assessment (RCP 2017)', management: 'ตามแพทย์ฉุกเฉินทันที เฝ้าระวังต่อเนื่อง พิจารณา ICU/Step-down' },
    ],
  },
  mews: {
    key: 'mews',
    title: 'MEWS (Modified Early Warning Score)',
    subtitle: 'Bedside physiological deterioration screen',
    source: 'Subbe et al., 2001',
    formula: 'Total = SBP + HR + RR + Temp + AVPU  |  Max = 14 (≥ 5 predicts ICU admission / death)',
    outcomeHeader: 'ICU / Mortality Risk',
    sections: [
      {
        heading: 'Scoring Parameters',
        columns: ['Parameter', '3', '2', '1', '0', '1', '2', '3'],
        rows: [
          { item: 'Systolic BP (mmHg)', cells: ['≤ 70', '71–80', '81–100', '101–199', '—', '≥ 200', '—'] },
          { item: 'Heart Rate (/min)', cells: ['—', '≤ 40', '41–50', '51–100', '101–110', '111–129', '≥ 130'] },
          { item: 'Respiratory Rate (/min)', cells: ['—', '< 9', '—', '9–14', '15–20', '21–29', '≥ 30'] },
          { item: 'Temperature (°C)', cells: ['—', '< 35.0', '—', '35.0–38.4', '—', '≥ 38.5', '—'] },
          { item: 'AVPU Score', cells: ['—', '—', '—', 'Alert', 'Voice', 'Pain', 'Unresp.'] },
        ],
      },
    ],
    legend: [
      { range: '0–1', label: 'Low Risk', cls: 'risk-badge risk-low', outcome: 'Low risk (routine obs)', management: 'ประเมิน V/S ตามรอบปกติทุก 4–6 ชม.' },
      { range: '2–4', label: 'Medium Risk', cls: 'risk-badge risk-mod', outcome: 'Increased clinical concern (q1–2h obs)', management: 'รายงานแพทย์/พยาบาลเจ้าของไข้ ประเมิน V/S ซ้ำทุก 1–2 ชม.' },
      { range: '≥ 5', label: 'High Risk', cls: 'risk-badge risk-vhigh', outcome: 'Death OR 5.4 (95% CI 2.8–10.7); ICU admission OR 10.9 (95% CI 2.2–55.6) (Subbe 2001)', management: 'ตามแพทย์ฉุกเฉินทันที เฝ้าระวังใกล้ชิด พิจารณา ICU/HDU' },
    ],
  },
  sirs: {
    key: 'sirs',
    title: 'SIRS Criteria (Systemic Inflammatory Response Syndrome)',
    subtitle: '4-item inflammatory screening (SCC 2026)',
    source: 'Bone et al., 1992 / SSC 2026',
    formula: 'Total = Count of criteria met (1 pt each)  |  Max = 4 (≥ 2 alone does not confirm Sepsis; screen infection & organ dysfunction)',
    outcomeHeader: 'Clinical Significance',
    sections: [
      {
        heading: 'Diagnostic Criteria (1 point each, max 4)',
        columns: ['Criterion', 'Threshold', 'Points'],
        rows: [
          { item: 'Temperature', cells: ['> 38.0 °C or < 36.0 °C', '+1'] },
          { item: 'Heart Rate', cells: ['> 90 /min', '+1'] },
          { item: 'Respiratory Rate / PaCO2', cells: ['> 20 /min or PaCO2 < 32 mmHg', '+1'] },
          { item: 'WBC Count', cells: ['> 12,000, < 4,000 /μL, or > 10% bands', '+1'] },
        ],
      },
    ],
    legend: [
      { range: '0–1', label: 'SIRS Negative', cls: 'risk-badge risk-low', outcome: 'Low systemic inflammation', management: 'เฝ้าระวังอาการติดเชื้อและติดตาม V/S ตามรอบ' },
      { range: '≥ 2', label: 'SIRS Positive', cls: 'risk-badge risk-high', outcome: 'Systemic inflammation — screen organ dysfunction / sepsis', management: 'ไม่ยืนยัน Sepsis โดยลำพัง — Possible sepsis (no shock): ตรวจประเมินด่วนและให้ IV Abx ใน 3 ชม. หากยังสงสัยการติดเชื้อ; Probable/Definite sepsis หรือ Septic shock: 1-hr bundle (IV Abx 1 ชม.; NSS 30 mL/kg ใน 3 ชม. เฉพาะ sepsis-induced hypoperfusion หรือ septic shock พร้อม reassessment)' },
    ],
  },
  abx: {
    key: 'abx',
    title: 'Initial Empiric Antibiotics by Source (SSC 2026)',
    subtitle: 'First-line ED antibiotic reference',
    source: 'Surviving Sepsis Campaign 2026',
    formula: 'Timing rule: Possible sepsis (no shock) → IV Abx ≤ 3 h หากยังสงสัยการติดเชื้อหลังประเมินด่วน  |  Probable/Definite sepsis or Septic shock → IV Abx ≤ 1 h',
    outcomeHeader: 'Mortality Impact',
    sections: [
      {
        heading: 'Empiric Regimen by Suspected Source',
        columns: ['Source', 'First-line Regimen', 'High-Risk / Notes'],
        rows: [
          { item: 'Unknown / Undifferentiated', cells: ['Ceftriaxone 2 g IV OD', 'Pseudomonas: Cefepime 2 g q8h or Pip/Tazo 4.5 g q6h; MRSA: + Vancomycin'] },
          { item: 'Pulmonary (CAP / HAP)', cells: ['Ceftriaxone 2 g OD + Azithromycin 500 mg OD', 'HAP/VAP: Cefepime or Pip/Tazo + Levofloxacin 750 mg OD'] },
          { item: 'Intra-abdominal', cells: ['Ceftriaxone 2 g OD + Metronidazole 500 mg q8h', 'High-risk: Pip/Tazo 4.5 g q6h or Meropenem 1 g q8h'] },
          { item: 'UTI / Urosepsis', cells: ['Ceftriaxone 2 g IV OD', 'ESBL/Shock: Meropenem 1 g q8h or Ertapenem 1 g OD'] },
          { item: 'Skin & Soft Tissue', cells: ['Non-nec: Cefazolin 2 g IV q8h', 'Nec. fasciitis: Meropenem + Vancomycin + Clindamycin + Surgery'] },
          { item: 'CNS (Meningitis)', cells: ['Ceftriaxone 2 g q12h + Vancomycin + Dexamethasone 10 mg', 'Age > 50 or immunocompromised: + Ampicillin 2 g q4h'] },
        ],
      },
    ],
    legend: [
      { range: 'Possible', label: 'No Shock', cls: 'risk-badge risk-mod', outcome: 'Delayed treatment worsens risk if infection persists', management: 'ตรวจประเมินด่วน (Lactate, H/C) และให้ IV Abx ภายใน 3 ชม. หากยังสงสัยการติดเชื้อ' },
      { range: 'Probable', label: 'Sepsis / Shock', cls: 'risk-badge risk-vhigh', outcome: '~7.6% mortality increase per hr delay in shock', management: 'เริ่ม 1-hr Sepsis bundle และให้ IV Abx ภายใน 1 ชม.' },
    ],
  },
  abcd2: {
    key: 'abcd2',
    title: 'ABCD2 Score for TIA',
    subtitle: '2-day stroke risk stratification (Max 7)',
    source: 'Johnston et al., 2007 (Lancet)',
    formula: 'Total = Age (0–1) + BP (0–1) + Clinical (0–2) + Duration (0–2) + DM (0–1)  |  Max = 7',
    outcomeHeader: 'Stroke Risk (2d / 7d / 90d)',
    sections: [
      {
        heading: 'Scoring Parameters',
        columns: ['Component', '0 pts', '1 pt', '2 pts'],
        rows: [
          { item: 'Age', cells: ['< 60 years', '≥ 60 years', '—'] },
          { item: 'Blood Pressure (initial)', cells: ['< 140/90 mmHg', 'SBP ≥ 140 or DBP ≥ 90', '—'] },
          { item: 'Clinical Features', cells: ['Other', 'Speech disturbance without weakness', 'Unilateral weakness'] },
          { item: 'Duration of Symptoms', cells: ['< 10 min', '10–59 min', '≥ 60 min'] },
          { item: 'Diabetes Mellitus', cells: ['No', 'Yes', '—'] },
        ],
      },
    ],
    legend: [
      { range: '0–3', label: 'Low Risk', cls: 'risk-badge risk-low', outcome: '1.0% / 1.2% / 3.1%', management: 'OPD workup (Carotid Doppler, Echo, Holter), Single Antiplatelet' },
      { range: '4–5', label: 'Moderate Risk', cls: 'risk-badge risk-mod', outcome: '4.1% / 5.9% / 9.8%', management: 'Observe หรือนัด Stroke Clinic ด่วนภายใน 24 ชม., พิจารณา DAPT' },
      { range: '6–7', label: 'High Risk', cls: 'risk-badge risk-vhigh', outcome: '8.1% / 11.7% / 17.8% (Johnston 2007)', management: 'Admit Stroke Unit, CT/MRI Brain, พิจารณา DAPT (ASA + Clopidogrel)' },
    ],
  },
  heart: {
    key: 'heart',
    title: 'HEART Score for Chest Pain',
    subtitle: '6-week MACE risk stratification (Max 10)',
    source: 'Six et al., 2008 / Backus et al., 2013',
    formula: 'Total = History + ECG + Age + Risk factors + Troponin (0–2 pts each)  |  Max = 10',
    outcomeHeader: '6-Week MACE',
    sections: [
      {
        heading: 'Scoring Parameters',
        columns: ['Component', '0 pts', '1 pt', '2 pts'],
        rows: [
          { item: 'History', cells: ['Slightly suspicious', 'Moderately suspicious', 'Highly suspicious'] },
          { item: 'ECG', cells: ['Normal', 'Non-specific repolarization', 'Significant ST deviation'] },
          { item: 'Age', cells: ['< 45 years', '45–64 years', '≥ 65 years'] },
          { item: 'Risk Factors*', cells: ['No known risk factors', '1–2 risk factors', '≥ 3 or history of atherosclerosis'] },
          { item: 'Troponin (initial)', cells: ['≤ normal limit', '1–3× normal limit', '> 3× normal limit'] },
        ],
      },
    ],
    legend: [
      { range: '0–3', label: 'Low Risk', cls: 'risk-badge risk-low', outcome: '0.9–1.7% MACE', management: 'พิจารณาให้กลับบ้านอย่างปลอดภัยพร้อมนัดตรวจติดตาม' },
      { range: '4–6', label: 'Moderate Risk', cls: 'risk-badge risk-mod', outcome: '12–16.6% MACE', management: 'Admit/Observe, serial Troponin, Non-invasive stress test' },
      { range: '7–10', label: 'High Risk', cls: 'risk-badge risk-vhigh', outcome: '50.1–65% MACE (Backus 2013)', management: 'Admit Monitored Bed, เริ่มยา ACS, ปรึกษา Cardio ทำ CAG ด่วน' },
    ],
  },
  grace: {
    key: 'grace',
    title: 'GRACE ACS Risk Score',
    subtitle: 'In-hospital mortality risk in NSTEMI/ACS (separate ESC 6-month cutoffs: < 89 low, 89–118 intermediate, > 118 high)',
    source: 'Fox et al., 2006 (BMJ) / ESC ACS Guidelines (in-hospital bands shown; 6-mo mortality uses separate cutoffs < 89 / 89–118 / > 118)',
    formula: 'Total = Age + HR + SBP + Creatinine + Killip + Cardiac Arrest (+39) + ST Deviation (+28) + Elevated Markers (+14)',
    outcomeHeader: 'In-Hospital Mortality',
    sections: [
      {
        heading: 'GRACE Point Bands (matching clinical-engine.js)',
        columns: ['Variable', 'Point Bands'],
        rows: [
          { item: 'Age (years)', cells: ['<30: 0 | 30–39: +8 | 40–49: +25 | 50–59: +41 | 60–69: +58 | 70–79: +75 | 80–89: +91 | ≥90: +100'] },
          { item: 'Heart Rate (bpm)', cells: ['<50: 0 | 50–69: +3 | 70–89: +9 | 90–109: +15 | 110–149: +24 | 150–199: +38 | ≥200: +46'] },
          { item: 'Systolic BP (mmHg)', cells: ['<80: +58 | 80–99: +53 | 100–119: +43 | 120–139: +34 | 140–159: +24 | 160–199: +10 | ≥200: 0'] },
          { item: 'Creatinine (mg/dL)', cells: ['<0.4: +1 | 0.4–0.79: +4 | 0.8–1.19: +7 | 1.2–1.59: +10 | 1.6–1.99: +13 | 2.0–3.99: +21 | ≥4.0: +28'] },
          { item: 'Killip Class', cells: ['I (No HF): 0 | II (Rales/S3): +20 | III (Pulmonary edema): +39 | IV (Cardiogenic shock): +59'] },
          { item: 'Cardiac Arrest at Admission', cells: ['+39 pts'] },
          { item: 'ST-Segment Deviation', cells: ['+28 pts'] },
          { item: 'Elevated Cardiac Markers', cells: ['+14 pts'] },
        ],
      },
    ],
    legend: [
      { range: '< 109', label: 'Low Risk', cls: 'risk-badge risk-low', outcome: '< 1% in-hospital mortality', management: 'Selective Invasive / Ischemia-guided approach' },
      { range: '109–140', label: 'Intermediate Risk', cls: 'risk-badge risk-mod', outcome: '1–3% in-hospital mortality', management: 'Invasive Strategy ภายใน 72 ชม.' },
      { range: '> 140', label: 'High Risk', cls: 'risk-badge risk-vhigh', outcome: '> 3% in-hospital mortality (Fox 2006 / ESC)', management: 'Early Invasive Strategy (CAG ภายใน 24 ชม.)' },
    ],
  },
  wells: {
    key: 'wells',
    title: "Wells' Criteria for Pulmonary Embolism",
    subtitle: 'Pretest probability (2-tier & 3-tier)',
    source: 'Wells et al., 2000 (Thromb Haemost)',
    formula: 'Max = 12.5  |  2-Tier: ≤ 4.0 PE Unlikely vs > 4.0 PE Likely  |  PERC eligible only if Wells < 2.0 (Low) & Geneva < 4',
    outcomeHeader: 'PE Prevalence',
    sections: [
      {
        heading: 'Clinical Criteria',
        columns: ['Criterion', 'Points'],
        rows: [
          { item: 'Clinical signs & symptoms of DVT', cells: ['+3.0'] },
          { item: 'PE is #1 diagnosis or equally likely', cells: ['+3.0'] },
          { item: 'Heart rate > 100 /min', cells: ['+1.5'] },
          { item: 'Immobilization ≥ 3d or surgery in previous 4 wk', cells: ['+1.5'] },
          { item: 'Previous objectively diagnosed PE or DVT', cells: ['+1.5'] },
          { item: 'Hemoptysis', cells: ['+1.0'] },
          { item: 'Malignancy (active or treated within 6 mo)', cells: ['+1.0'] },
        ],
      },
    ],
    legend: [
      { range: '< 2.0', label: '3-Tier Low (2-Tier Unlikely ≤ 4.0)', cls: 'risk-badge risk-low', outcome: '1.3% PE prevalence', management: 'ใช้ PERC Rule ได้ (หาก 8/8 & Geneva < 4 → Rule out PE) มิฉะนั้นส่ง hs-D-dimer' },
      { range: '2.0–6.0', label: '3-Tier Moderate (≤ 4.0 Unlikely / > 4.0 Likely)', cls: 'risk-badge risk-mod', outcome: '16.2% PE prevalence', management: '≤ 4.0: ส่ง hs-D-dimer  |  > 4.0: ส่ง CTA Pulmonary Angiogram ด่วน' },
      { range: '> 6.0', label: '3-Tier High (2-Tier Likely > 4.0)', cls: 'risk-badge risk-high', outcome: '37.5–40.6% PE prevalence', management: 'ส่ง CTA Pulmonary Angiogram ด่วน + พิจารณา Empiric Anticoagulation' },
    ],
  },
  geneva: {
    key: 'geneva',
    title: 'Revised Geneva Score for PE',
    subtitle: 'Objective clinical prediction rule',
    source: 'Le Gal et al., 2006 (Ann Intern Med)',
    formula: 'Total = Sum of objective criteria  |  Max = 22 (PERC eligible only if Geneva < 4 & Wells < 2.0)',
    outcomeHeader: 'PE Prevalence',
    sections: [
      {
        heading: 'Clinical Criteria',
        columns: ['Criterion', 'Points'],
        rows: [
          { item: 'Age > 65 years', cells: ['+1'] },
          { item: 'Heart rate 75–94 / ≥ 95 bpm', cells: ['+3 / +5'] },
          { item: 'Previous DVT or PE', cells: ['+3'] },
          { item: 'Surgery or fracture within 1 month', cells: ['+2'] },
          { item: 'Active malignancy', cells: ['+2'] },
          { item: 'Unilateral lower limb pain', cells: ['+3'] },
          { item: 'Hemoptysis', cells: ['+2'] },
          { item: 'Pain on lower-limb deep venous palpation & unilateral edema', cells: ['+4'] },
        ],
      },
    ],
    legend: [
      { range: '0–3', label: 'Low Risk', cls: 'risk-badge risk-low', outcome: '~8% PE prevalence (Le Gal 2006)', management: 'ส่ง D-dimer เพื่อ Rule out (หรือ PERC 8/8 เมื่อ Wells < 2)' },
      { range: '4–10', label: 'Intermediate Risk', cls: 'risk-badge risk-mod', outcome: '~28% PE prevalence (Le Gal 2006)', management: 'ส่ง D-dimer หรือ CTA Pulmonary Angiogram ตามความเหมาะสม' },
      { range: '≥ 11', label: 'High Risk', cls: 'risk-badge risk-vhigh', outcome: '~74% PE prevalence (Le Gal 2006)', management: 'ส่ง CTA Pulmonary Angiogram ทันที' },
    ],
  },
  perc: {
    key: 'perc',
    title: 'PERC Rule (Pulmonary Embolism Rule-out Criteria)',
    subtitle: 'Applies ONLY to Low pretest probability (Wells < 2 & Geneva < 4)',
    source: 'Kline et al., 2008 (Ann Emerg Med)',
    formula: 'Apply ONLY when pretest probability is Low (Wells < 2.0 AND Geneva < 4)  |  ALL 8/8 criteria must be negative to rule out PE',
    outcomeHeader: 'PE Probability (Low-Risk)',
    sections: [
      {
        heading: '8 Criteria (ALL must be negative to rule out PE)',
        columns: ['Criterion', 'Rule-out Requirement'],
        rows: [
          { item: '1. Age', cells: ['< 50 years'] },
          { item: '2. Heart Rate', cells: ['< 100 /min'] },
          { item: '3. SpO2 on room air', cells: ['≥ 95%'] },
          { item: '4. Prior DVT or PE', cells: ['None'] },
          { item: '5. Recent surgery / trauma', cells: ['None in past 4 weeks'] },
          { item: '6. Hemoptysis', cells: ['None'] },
          { item: '7. Exogenous estrogen use', cells: ['None'] },
          { item: '8. Unilateral leg swelling', cells: ['None'] },
        ],
      },
    ],
    legend: [
      { range: '8 / 8', label: 'PERC Negative (Low Risk)', cls: 'risk-badge risk-low', outcome: '< 1.5% — below test threshold', management: 'Rule out PE สำเร็จเฉพาะเมื่อ Wells < 2 และ Geneva < 4 (ไม่ต้องส่ง D-dimer/CTA)' },
      { range: '< 8', label: 'PERC Positive', cls: 'risk-badge risk-high', outcome: 'Cannot exclude PE by PERC alone', management: 'Rule out ไม่สำเร็จ — พิจารณาตรวจ D-dimer เพิ่มเติมในกลุ่ม Low risk' },
    ],
  },
};

export function getActiveCheatSheetKey(tab, { awsSub = 'ciwa', sepsisSub = 'news2', cardiacSub = 'heart', peSub = 'wells' } = {}) {
  if (tab === 'aws') return awsSub === 'aws-wetterling' ? 'aws-wetterling' : 'ciwa';
  if (tab === 'sepsis') return SCORE_CHEAT_SHEETS[sepsisSub] ? sepsisSub : 'news2';
  if (tab === 'cardiac') return cardiacSub === 'grace' ? 'grace' : 'heart';
  if (tab === 'pe') return SCORE_CHEAT_SHEETS[peSub] ? peSub : 'wells';
  return SCORE_CHEAT_SHEETS[tab] ? tab : 'ciwa';
}

export function formatCheatSheetText(sheet) {
  if (!sheet) return '';
  const lines = [sheet.title];
  if (sheet.subtitle) lines.push(sheet.subtitle);
  if (sheet.formula) lines.push(sheet.formula);
  lines.push('');
  (sheet.sections || []).forEach((sec) => {
    lines.push(`[${sec.heading}]`);
    lines.push(sec.columns.join(' | '));
    sec.rows.forEach((r) => lines.push([r.item, ...r.cells].join(' | ')));
    lines.push('');
  });
  if (sheet.legend && sheet.legend.length > 0) {
    lines.push(`[Risk Stratification, ${sheet.outcomeHeader || 'Outcome / Mortality'} & Management]`);
    sheet.legend.forEach((l) => {
      const outcomePart = l.outcome ? ` | ${l.outcome}` : '';
      lines.push(`- ${l.range} (${l.label})${outcomePart}: ${l.management}`);
    });
  }
  if (sheet.source) lines.push(`\nSource: ${sheet.source}`);
  return lines.join('\n');
}
