// Pure TB dosing calculation model (Thailand CPG 2018 / 2022, NTP 2021, WHO 2025/2026).

export const WEIGHT_BANDS_DR = [[30, 35], [36, 45], [46, 55], [56, 70], [71, 9999]];

export function getDrBandIndex(weight) {
  const kg = Math.floor(weight);
  return WEIGHT_BANDS_DR.findIndex(([lo, hi]) => kg >= lo && kg <= hi);
}

export function suggestTablets(dose, sizes, allowHalf = true) {
  const sorted = [...sizes].sort((a, b) => b - a);
  const suggestions = [];

  for (const s of sorted) {
    const tabs = dose / s;
    if (tabs > 0 && (allowHalf ? tabs % 0.5 === 0 : Number.isInteger(tabs))) {
      suggestions.push(`${tabs} เม็ด (${s}mg)`);
    }
  }

  if (suggestions.length === 0) {
    let remaining = dose;
    const combo = [];
    for (const s of sorted) {
      if (remaining >= s) {
        const count = Math.floor(remaining / s);
        combo.push(`${count} เม็ด (${s}mg)`);
        remaining %= s;
      }
    }
    if (remaining === 0 && combo.length > 0) {
      suggestions.push(combo.join(' + '));
    }
  }

  if (suggestions.length > 0) return `➔ ${suggestions.join(' หรือ ')}`;
  return `➔ จัดขนาดให้ใกล้เคียง ${dose} mg`;
}

// Shorter Bdq regimen (CPG 2022 ตาราง 6.3)
export const SHORTER_REGIMEN_TABLE = {
  pto: { bands: [500, 500, 750, 750, 1000], unit: 'mg/day (15-20 mg/kg)' },
  z: { bands: [1000, 1000, 1500, 1500, 2000], unit: 'mg/day (20-30 mg/kg)' },
  h: { bands: [400, 400, 600, 600, 600], unit: 'mg/day high-dose (10-15 mg/kg)' },
  e: { bands: [800, 800, 1200, 1200, 1200], unit: 'mg/day (15-25 mg/kg)' },
  lfx: { fixed: 'Levofloxacin 750 mg/day (แนะนำ) หรือ Moxifloxacin 400 mg/day (เลือก 1 ตัว)' },
  cfz: { fixed: '100 mg/day (ไม่ใช้ weight-based)' },
  bdq: { fixed: '400 mg/day × 2 สัปดาห์ แล้ว 200 mg 3×/สัปดาห์ × 22 สัปดาห์' },
};

// Individualized Longer Regimen (CPG 2022 ตาราง 6.4-6.6)
export const MDR_DRUG_GROUPS = {
  lfx: { label: 'Levofloxacin', group: 'A' },
  mfx: { label: 'Moxifloxacin', group: 'A' },
  bdq: { label: 'Bedaquiline', group: 'A' },
  lzd: { label: 'Linezolid', group: 'A' },
  cfz: { label: 'Clofazimine', group: 'B' },
  cs: { label: 'Cycloserine/Terizidone', group: 'B' },
  e: { label: 'Ethambutol', group: 'C' },
  dlm: { label: 'Delamanid', group: 'C' },
  z: { label: 'Pyrazinamide', group: 'C' },
  ipm: { label: 'Imipenem-cilastatin/Meropenem', group: 'C' },
  am: { label: 'Amikacin', group: 'C' },
  eto: { label: 'Ethionamide/Prothionamide', group: 'C' },
  pas: { label: 'PAS', group: 'C' },
};

export const MDR_DOSE_TABLE = {
  lfx: { bands: [3, 3, 4, 4, 4], unit: 'เม็ด (250mg)', max: '1.5g' },
  mfx: { bands: [1, 1, 1, 1, 1], unit: 'เม็ด (400mg, standard dose)', max: '400mg' },
  bdq: { fixed: '4 เม็ด (100mg) วันละครั้ง ×2 สัปดาห์ แล้ว 2 เม็ด 3×/สัปดาห์ ×22 สัปดาห์', max: '400mg' },
  lzd: { bands: [null, null, 1, 1, 1], unit: 'เม็ด (600mg)', max: '1.2g', note: '<15 ปี ใช้ตารางเด็กแยก' },
  cfz: { bands: [1, 1, 1, 1, 1], unit: 'เม็ด (100mg)', max: '100mg' },
  cs: { bands: [2, 2, 3, 3, 3], unit: 'แคปซูล (250mg)', max: '1g' },
  e: { bands: [2, 2, 3, 3, 3], unit: 'เม็ด (400mg)', max: '-' },
  dlm: { fixed: '2 เม็ด (50mg) วันละ 2 ครั้ง', max: '200mg' },
  z: { bands: [2, 3, 3, 3, 4], unit: 'เม็ด (500mg)', max: '-' },
  am: { bands: ['2.5mL', '3mL', '3-4mL', '4mL', '4mL'], unit: '(500mg/2mL)', max: '1g' },
  eto: { bands: [2, 2, 3, 3, 4], unit: 'เม็ด (250mg)', max: '1g' },
  pas: { bands: ['1bd', '1bd', '1bd', '1bd', '1-1.5bd'], unit: '(4g/ซอง)', max: '12g' },
  ipm: { fixed: '2 vials (1g+1g) bd — ต้องคู่กับ clavulanic acid, หรือ Meropenem 1 vial×3/วัน หรือ 2 vials bd', max: '-' },
};

export const RECHALLENGE_WHEN = 'AST/ALT < 2x ULN, total bilirubin < 1.5 mg/dL และอาการหายแล้ว';

export const HEP_REGIMENS = {
  interim: {
    code: 'E + Lfx + S (หรือ Am)',
    drugs: ['e', 'lfx', 's', 'am'],
    duration: `ชั่วคราว จนกว่า ${RECHALLENGE_WHEN} แล้วเริ่มยาใหม่ทีละตัว (ไม่นับเป็นระยะการรักษา)`,
    rechallenge: { scope: '', note: 'H → 1 สัปดาห์ → R → 1 สัปดาห์ → Z (เลี่ยง Z ถ้าเคยตัวเหลือง)' },
  },
  'no-z': {
    code: '2HRE / 7HR',
    drugs: ['h', 'r', 'e'],
    duration: 'H + R + E 2 เดือน ต่อด้วย H + R 7 เดือน (รวม 9 เดือน)',
    rechallenge: {
      scope: 'Z เป็นสาเหตุ / เคยตัวเหลือง: ข้ามขั้นที่ 4 (ไม่เริ่ม Z) — re-challenge H แล้ว R',
      note: 'H → 1 สัปดาห์ → R; ไม่เริ่ม Z ซ้ำ',
    },
  },
  'no-h': {
    code: '6-9 RZE',
    drugs: ['r', 'z', 'e'],
    duration: 'R + Z + E นาน 6-9 เดือน',
    rechallenge: {
      scope: 'H เป็นสาเหตุ: ข้ามขั้นที่ 2 (ไม่เริ่ม H ซ้ำ) — re-challenge R แล้ว Z; ถ้าเคยตัวเหลือง ไม่เริ่ม Z และใช้ 2HRE / 7HR ไม่ได้ (ไม่มี H) — ปรึกษาผู้เชี่ยวชาญ',
      note: 'R → 1 สัปดาห์ → Z (ถ้าเคยตัวเหลือง ไม่เริ่ม Z และใช้ 2HRE/7HR ไม่ได้ — ปรึกษาผู้เชี่ยวชาญ); ไม่เริ่ม H ซ้ำ (H เป็นสาเหตุ)',
    },
  },
  'no-r': {
    code: '2HES / 10HE',
    drugs: ['h', 'e', 's', 'am'],
    duration: 'H + E + S 2 เดือน ต่อด้วย H + E 10 เดือน (รวม 12 เดือน)',
    rechallenge: {
      scope: 'R เป็นสาเหตุ: ข้ามขั้นที่ 3 และ 4 (ไม่เริ่ม R ซ้ำ; สูตร 2HES / 10HE ไม่มี Z) — re-challenge เฉพาะ H',
      note: 'H; ไม่เริ่ม R ซ้ำ (R เป็นสาเหตุ)',
    },
  },
  'no-hr': {
    code: '18-24 SE + Lfx',
    drugs: ['s', 'am', 'e', 'lfx'],
    duration: 'S + E + Levofloxacin นาน 18-24 เดือน — ปรึกษาผู้เชี่ยวชาญ',
    rechallenge: {
      scope: 'สูตรนี้ไม่มี H และ R: ไม่ re-challenge H หรือ R — ให้ S/Am + E + Lfx จนครบ 18-24 เดือน และตรวจ LFT เป็นระยะ',
      hideSteps: true,
      note: null,
    },
  },
};

const RENAL_ADJUST_DRUGS = ['z', 'e', 'am', 'lfx', 'cs'];
// Cycloserine is not just spaced out in severe renal impairment: its dose is reduced.
const CS_RENAL_TEXT = 'CS ต้องลดขนาดเป็น 250 mg/day หรือ 500 mg 3 วัน/สัปดาห์ (หลังฟอกไต)';
const AM_RENAL_TEXT = 'AM ปรับเป็น 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)';
const HEPATOTOXIC_DRUGS = ['h', 'r', 'z', 'eto', 'pto'];
const SHORT_WARN_TEXT = 'ปรับกิน 3 วัน/สัปดาห์ (เช่น จ-พ-ศ หรือหลังฟอกไต)';

export function getInlineRxWarning(drugKeysInRegimen, renal, liver, { skipLiver = false } = {}) {
  const effLiver = skipLiver ? 'normal' : liver;
  const parts = [];
  if (renal === 'ckd-severe') {
    const affected = drugKeysInRegimen.filter((k) => RENAL_ADJUST_DRUGS.includes(k) && k !== 'cs' && k !== 'am');
    const instr = [];
    if (affected.length > 0) {
      const names = affected.map((k) => k.toUpperCase()).join('/');
      instr.push(`${names} ในสูตรนี้ต้องปรับเป็น 3 วัน/สัปดาห์ (ขนาด mg/kg เท่าเดิม)`);
    }
    if (drugKeysInRegimen.includes('am')) instr.push(AM_RENAL_TEXT);
    if (drugKeysInRegimen.includes('cs')) instr.push(CS_RENAL_TEXT);
    if (instr.length > 0) parts.push(`ไตวายรุนแรง (CrCl &lt; 30 หรือฟอกไต): ${instr.join('; ')}`);
  }
  if (effLiver === 'abnormal') {
    const affected = drugKeysInRegimen.filter((k) => HEPATOTOXIC_DRUGS.includes(k));
    if (affected.length > 0) {
      const names = affected.map((k) => k.toUpperCase()).join('/');
      parts.push(`ตับอักเสบ: ${names} ในสูตรนี้มีผลต่อตับ — ติดตาม AST/ALT ใกล้ชิด พิจารณาสูตรทางเลือกถ้าจำเป็น`);
    }
  }
  if (parts.length === 0) return '';
  return `<div class="inline-rx-warning" style="background:var(--clin-warn-bg);color:var(--clin-urgent-deep);padding:8px 12px;border-radius:6px;margin-bottom:10px;font-size:0.85em;line-height:1.5;">${parts.join('<br>')}</div>`;
}

export function computeTB({ weightRaw, patientType, renal, liver, special, hepKey, mdrDrugs }) {
  const weight = parseFloat(weightRaw) || 0;
  const hasWeight = weight > 0;
  const isPediatric = patientType === 'pediatric';
  const bandKg = Math.floor(weight);

  let lfxDose = hasWeight ? (weight >= 50 ? 1000 : 750) : null;
  if (hasWeight && isPediatric) lfxDose = Math.min(1500, Math.round(weight * 15));

  let hHighDose;
  if (!hasWeight) {
    hHighDose = null;
  } else if (weight >= 30) {
    const bandIdx = getDrBandIndex(weight);
    hHighDose = bandIdx !== -1 ? SHORTER_REGIMEN_TABLE.h.bands[bandIdx] : 600;
  } else {
    hHighDose = Math.round(weight * 12.5);
  }
  if (hasWeight && isPediatric) hHighDose = Math.min(600, Math.round(weight * 15));

  // Stacked clinical warnings
  const warnings = [];
  if (special === 'h-mono') {
    warnings.push(`<strong>H-monoresistance:</strong> แนะนำใช้สูตร 6(H)RZELfx (Levofloxacin ${lfxDose === null ? '--' : `${lfxDose} mg/day`})`);
  }
  if (special === 'mdr-longer' && mdrDrugs.includes('am') && renal === 'ckd-severe') {
    warnings.push('<strong>Amikacin + ไตวายรุนแรง (CrCl &lt; 30):</strong> ยามีพิษต่อไตสูง ต้องปรับความถี่เป็น 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต) หรือพิจารณาหลีกเลี่ยง (อ้างอิงหลักการทั่วไป ควรปรึกษาเภสัชกร/ผู้เชี่ยวชาญก่อนใช้)');
  }
  if (renal === 'ckd-severe') {
    warnings.push('<strong>ไตวายรุนแรง (CrCl &lt; 30 หรือฟอกไต):</strong> ปรับลดยา Z และ E เป็น <strong>3 วัน/สัปดาห์</strong> (ขนาด mg/kg เท่าเดิม — ถ้าฟอกไตให้กินหลังฟอกไต, ถ้าไม่ได้ฟอกไตให้กินตามตารางปกติเช่น จ-พ-ศ) ส่วน H และ R ให้ขนาดเดิมทุกวัน');
  }
  if (liver === 'abnormal' && special !== 'hepatitis') {
    warnings.push('<strong>ตับอักเสบ:</strong> หลีกเลี่ยงยาทำลายตับ (H, R, Z) หากเอนไซม์ตับสูงกว่า 3 เท่า ควรพิจารณาสูตรปราศจากยาทำลายตับ (เช่น SE Lfx)');
  }
  const warningHtml = warnings.join('<div style="margin:8px 0;border-top:1px solid var(--clin-warn-tint);"></div>');

  // Adult dosing (Thailand CPG 2018 Table 3.1 & CPG 2022 Table 5.1)
  let hDose; let rDose; let zDose; let eDose; let fdc4Tabs; let fdc2Tabs;
  if (bandKg < 35) {
    hDose = Math.round(weight * 5);
    rDose = Math.round(weight * 10);
    zDose = Math.round(weight * 25);
    eDose = Math.round(weight * 15);
    fdc4Tabs = 'คำนวณยาเดี่ยวตามน้ำหนักตัว (< 35 kg)';
    fdc2Tabs = 'คำนวณยาเดี่ยวตามน้ำหนักตัว (< 35 kg)';
  } else if (bandKg <= 49) {
    hDose = 300; rDose = 450; zDose = 1000; eDose = 800;
    fdc4Tabs = '≈3 เม็ด วันละครั้ง';
    fdc2Tabs = '≈3 เม็ด (ชนิด 75/150) หรือ 1.5 เม็ด (150/300)';
  } else if (bandKg <= 69) {
    hDose = 300; rDose = 600; zDose = 1500; eDose = 1000;
    fdc4Tabs = '≈4 เม็ด วันละครั้ง';
    fdc2Tabs = '≈2 เม็ด (ชนิด 150/300)';
  } else {
    hDose = 300; rDose = 600; zDose = 2000; eDose = 1200;
    fdc4Tabs = 'คำนวณยาเดี่ยวตามน้ำหนักตัว (≥ 70 kg) — ค่าอ้างอิง H300/R600/Z2000/E1200';
    fdc2Tabs = 'คำนวณยาเดี่ยวตามน้ำหนักตัว (≥ 70 kg)';
  }
  if (renal === 'ckd-severe' && bandKg >= 35) {
    fdc4Tabs = `ไม่แนะนำ 4-FDC ในไตวายรุนแรง — ใช้ยาเดี่ยวปรับความถี่ Z/E\n(ค่าอ้างอิงตามน้ำหนัก: ${fdc4Tabs})`;
  }
  if (renal === 'ckd-severe') {
    zDose = Math.min(2000, Math.round(weight * 25));
    eDose = Math.min(1200, Math.round(weight * 15));
  }

  const hMinA = Math.min(300, Math.round(weight * 4)); const hMaxA = Math.min(300, Math.round(weight * 6));
  const rMinA = Math.min(600, Math.round(weight * 8)); const rMaxA = Math.min(600, Math.round(weight * 12));
  const zMinA = Math.min(2000, Math.round(weight * 20)); const zMaxA = Math.min(2000, Math.round(weight * 30));
  const eMinA = Math.min(1200, Math.round(weight * 15)); const eMaxA = Math.min(1200, Math.round(weight * 20));

  const zFreqStr = renal === 'ckd-severe' ? 'mg (3 วัน/สัปดาห์)' : 'mg/day';
  const eFreqStr = renal === 'ckd-severe' ? 'mg (3 วัน/สัปดาห์)' : 'mg/day';
  const shortWarn = renal === 'ckd-severe' ? SHORT_WARN_TEXT : '';

  // Pediatric dosing
  const cH = Math.min(300, Math.round(weight * 10));
  const cR = Math.min(600, Math.round(weight * 15));
  const cZ = Math.min(2000, Math.round(weight * 35));
  const cE = Math.min(1200, Math.round(weight * 20));

  const hMinC = Math.min(300, Math.round(weight * 10)); const hMaxC = Math.min(300, Math.round(weight * 15));
  const rMinC = Math.min(600, Math.round(weight * 10)); const rMaxC = Math.min(600, Math.round(weight * 20));
  const zMinC = Math.min(2000, Math.round(weight * 30)); const zMaxC = Math.min(2000, Math.round(weight * 40));
  const eMinC = Math.min(1200, Math.round(weight * 15)); const eMaxC = Math.min(1200, Math.round(weight * 25));

  let rhzVal = '';
  let rhVal = '';
  if (bandKg >= 4 && bandKg <= 7) { rhzVal = '1 เม็ด'; rhVal = '1 เม็ด'; }
  else if (bandKg >= 8 && bandKg <= 11) { rhzVal = '2 เม็ด'; rhVal = '2 เม็ด'; }
  else if (bandKg >= 12 && bandKg <= 15) { rhzVal = '3 เม็ด'; rhVal = '3 เม็ด'; }
  else if (bandKg >= 16 && bandKg <= 24) { rhzVal = '4 เม็ด'; rhVal = '4 เม็ด'; }
  else {
    rhzVal = weight < 4 ? 'ยาน้ำ' : 'ใช้สูตรผู้ใหญ่';
    rhVal = weight < 4 ? 'ยาน้ำ' : 'ใช้สูตรผู้ใหญ่';
  }

  const activeH = isPediatric ? cH : hDose;
  const activeR = isPediatric ? cR : rDose;
  const activeZ = isPediatric ? cZ : zDose;
  const activeE = isPediatric ? cE : eDose;

  // Hepatitis / DILI
  const sDose = Math.min(1000, Math.round(weight * 15));
  const sDoseElderly = Math.min(750, Math.round(weight * 10));
  const amDose = Math.min(1000, Math.round(weight * 15));
  const injFreq = renal === 'ckd-severe' ? '2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)' : 'IM/IV วันละครั้ง';
  const hepDrugDose = {
    h: { name: 'Isoniazid (H)', mg: activeH, freq: 'mg/day', tabs: suggestTablets(activeH, [300, 100]), rx: isPediatric ? '10 (10-15) mg/kg/day • max 300 mg' : '5 (4-6) mg/kg/day • max 300 mg' },
    r: { name: 'Rifampicin (R)', mg: activeR, freq: 'mg/day', tabs: suggestTablets(activeR, [600, 450, 300, 150], false), rx: isPediatric ? '15 (10-20) mg/kg/day • max 600 mg' : '10 (8-12) mg/kg/day • max 600 mg' },
    z: { name: 'Pyrazinamide (Z)', mg: activeZ, freq: zFreqStr, tabs: suggestTablets(activeZ, [1000, 500, 400]), rx: isPediatric ? '35 (30-40) mg/kg/day • max 2,000 mg' : '25 (20-30) mg/kg/day • max 2,000 mg' },
    e: { name: 'Ethambutol (E)', mg: activeE, freq: eFreqStr, tabs: suggestTablets(activeE, [500, 400]), rx: isPediatric ? '20 (15-25) mg/kg/day • max 1,200 mg' : '15 (15-20) mg/kg/day • max 1,200 mg' },
    lfx: { name: 'Levofloxacin (Lfx)', mg: lfxDose, freq: zFreqStr, tabs: lfxDose === null ? '' : suggestTablets(lfxDose, [500, 250]), rx: isPediatric ? '15 mg/kg/day • max 1,500 mg' : '< 50 kg: 750 mg/day • ≥ 50 kg: 1,000 mg/day' },
    s: { name: 'Streptomycin (S)', mg: sDose, freq: `mg ${injFreq}`, tabs: `ฉีด IM — อายุ > 59 ปี ลดเป็น ${sDoseElderly} mg (10 mg/kg, max 750 mg)`, rx: '15 (12-18) mg/kg/day • max 1 g' },
    am: { name: 'หรือ Amikacin (Am)', mg: amDose, freq: `mg ${injFreq}`, tabs: 'ใช้แทน Streptomycin (ไม่ให้ร่วมกัน) — ตรวจการได้ยินและ creatinine', rx: '15 (15-20) mg/kg/day • max 1 g' },
  };
  const hepRegimen = HEP_REGIMENS[hepKey] || HEP_REGIMENS.interim;
  const hepRows = hepRegimen.drugs.map((k) => {
    const d = hepDrugDose[k];
    const doseDisplay = d.mg === null ? '--' : `${d.mg} ${d.freq}`;
    const tabsDisplay = d.mg === null ? '' : d.tabs;
    return `<tr data-drug="${k}"><td class="drug-name-col">${d.name}<small>${d.rx}</small></td><td class="dose-value">${doseDisplay}</td><td class="dose-value">${tabsDisplay}</td></tr>`;
  }).join('');
  const hepDoseHtml = `<div class="clinical-table-wrapper"><table class="clinical-table"><thead><tr><th>ยา</th><th>ขนาดยา</th><th>คำแนะนำจำนวนเม็ด / หมายเหตุ</th></tr></thead><tbody>${hepRows}</tbody></table></div>`;

  // TPT (CPG 2022 Table 9.2)
  let tpt3hpH = null; let tpt3hpRpt = null;
  if (isPediatric) {
    if (bandKg >= 10 && bandKg <= 15) { tpt3hpH = 300; tpt3hpRpt = 300; }
    else if (bandKg >= 16 && bandKg <= 23) { tpt3hpH = 500; tpt3hpRpt = 450; }
    else if (bandKg >= 24 && bandKg <= 30) { tpt3hpH = 600; tpt3hpRpt = 600; }
    else if (bandKg > 30) { tpt3hpH = 700; tpt3hpRpt = 750; }
  } else if (weight >= 30) {
    tpt3hpH = 900; tpt3hpRpt = 900;
  }
  const oldH = Math.min(300, Math.round(weight * 5));
  const oldR = Math.min(600, Math.round(weight * 10));
  const tptDose = (young, old, adult) => (isPediatric ? `อายุ < 10 ปี: ${young} | อายุ ≥ 10 ปี: ${old}` : adult);
  const no3hp = `ไม่มีขนาด 3HP สำหรับน้ำหนัก < ${isPediatric ? 10 : 30} kg — ปรึกษาผู้เชี่ยวชาญ`;

  // MDR Shorter HTML
  const drBandIdx = getDrBandIndex(weight);
  let mdrShorterHtml = '';
  if (weight < 30 || drBandIdx === -1) {
    mdrShorterHtml = "<p style='color:var(--clin-urgent);margin:8px 0;'>น้ำหนัก &lt; 30 kg — ปรึกษาผู้เชี่ยวชาญ</p>";
  } else {
    const labels = {
      pto: 'Prothionamide/Ethionamide', z: 'Pyrazinamide', h: 'Isoniazid (high-dose)', e: 'Ethambutol',
      lfx: 'Fluoroquinolone (เลือก 1 ตัว)', cfz: 'Clofazimine', bdq: 'Bedaquiline',
    };
    const rows = Object.keys(SHORTER_REGIMEN_TABLE).map((key) => {
      const d = SHORTER_REGIMEN_TABLE[key];
      const label = labels[key] || key;
      let val = d.fixed || `${d.bands[drBandIdx]} ${d.unit}`;
      if (key === 'lfx' && renal === 'ckd-severe') val = 'Levofloxacin 750 mg (3 วัน/สัปดาห์) [แนะนำ] หรือ Moxifloxacin 400 mg/day (เลือก 1 ตัว)';
      if ((key === 'z' || key === 'e') && renal === 'ckd-severe') {
        val = `${d.bands[drBandIdx]} mg (3 วัน/สัปดาห์) <span class="dose-warn-badge">ปรับกิน 3 วัน/สัปดาห์ (เช่น จ-พ-ศ หรือหลังฟอกไต)</span>`;
      }
      return `<tr><td class="drug-name-col">${label}</td><td class="dose-value">${val}</td></tr>`;
    }).join('');
    mdrShorterHtml = `<div class="clinical-table-wrapper"><table class="clinical-table"><thead><tr><th>ยา</th><th>ขนาด</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div style="background:var(--clin-warn-bg);color:var(--clin-urgent-deep);padding:8px 12px;margin-top:8px;border-radius:6px;font-size:0.9em;">ใช้เฉพาะผู้ป่วยที่เข้าเกณฑ์ shorter all-oral Bdq regimen แล้วเท่านั้น (CPG 2022 แผนภูมิ 6.1) — ยืนยันเกณฑ์กับผู้เชี่ยวชาญก่อนใช้</div>`;
  }

  // MDR Longer status & table HTML
  const countA = mdrDrugs.filter((v) => MDR_DRUG_GROUPS[v]?.group === 'A').length;
  const countB = mdrDrugs.filter((v) => MDR_DRUG_GROUPS[v]?.group === 'B').length;
  const countC = mdrDrugs.filter((v) => MDR_DRUG_GROUPS[v]?.group === 'C').length;
  const ab = countA + countB;
  let mdrRuleStatus;
  if (ab >= 4) mdrRuleStatus = `A+B = ${ab} ตัว — ครบเกณฑ์ ไม่ต้องใช้ C`;
  else if (ab === 3) mdrRuleStatus = countC >= 1 ? `A+B=3 + C=${countC} — ครบเกณฑ์` : 'A+B=3 ต้องเพิ่ม Group C อีก 1-2 ตัว';
  else if (ab === 2) mdrRuleStatus = countC >= 3 ? `A+B=2 + C=${countC} — ครบเกณฑ์` : `A+B=2 ต้องเพิ่ม Group C อย่างน้อย 3 ตัว (ตอนนี้มี ${countC})`;
  else mdrRuleStatus = 'ต้องเลือกยาอย่างน้อย 4 ตัวรวมกัน (Group A ควรมาก่อน)';

  let mdrLongerHtml;
  if ((weight > 0 && weight < 30) || drBandIdx === -1) {
    mdrLongerHtml = "<p style='color:var(--clin-urgent);margin:8px 0;'>น้ำหนัก &lt; 30 kg — ใช้ตารางเด็กแยกต่างหาก ปรึกษาผู้เชี่ยวชาญ</p>";
  } else if (mdrDrugs.length === 0) {
    mdrLongerHtml = "<p style='color:var(--color-muted);margin:8px 0;'>กรุณาเลือกยาด้านบนเพื่อแสดงขนาดยา</p>";
  } else {
    const rows = mdrDrugs.map((v) => {
      const d = MDR_DOSE_TABLE[v];
      const label = MDR_DRUG_GROUPS[v].label;
      let doseText;
      if (d.fixed) doseText = d.fixed;
      else {
        const bv = d.bands[drBandIdx];
        if (bv === null) doseText = d.note || 'ปรึกษาตารางเด็ก';
        else doseText = `${bv} ${d.unit}${d.max !== '-' ? ` (max ${d.max})` : ''}`;
      }
      if (renal === 'ckd-severe') {
        if (v === 'z' || v === 'e' || v === 'lfx') doseText += ' <span class="dose-warn-badge">ปรับกิน 3 วัน/สัปดาห์ (เช่น จ-พ-ศ หรือหลังฟอกไต)</span>';
        else if (v === 'cs') doseText += ' <span class="dose-warn-badge">ปรับเป็น 250 mg/day หรือ 500 mg 3 วัน/สัปดาห์ (หลังฟอกไต)</span>';
        else if (v === 'am') doseText += ' <span class="dose-warn-badge">ปรับฉีด 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)</span>';
      }
      return `<tr><td class="drug-name-col">${label}</td><td class="dose-value">${doseText}</td></tr>`;
    }).join('');
    mdrLongerHtml = `<div class='clinical-table-wrapper'><table class='clinical-table'><thead><tr><th>ยา</th><th>ขนาด</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // Active result panel
  let activeBox = isPediatric ? 'pediatric' : 'adult';
  if (special === 'tpt') activeBox = 'tpt';
  else if (special === 'h-mono') activeBox = 'hmono';
  else if (special === 'hepatitis') activeBox = 'hepatitis';
  else if (special === 'mdr-bpal') activeBox = 'bpal';
  else if (special === 'mdr-shorter') activeBox = 'mdr-shorter';
  else if (special === 'mdr-longer') activeBox = 'mdr-longer';

  // Clinical note
  let rxNote = '[TB RX NOTE - CPG 2022]\n';
  if (!hasWeight) {
    rxNote += `Patient: BW -- kg | Category: ${isPediatric ? 'Pediatric (<15 yrs)' : 'Adult (≥15 yrs)'} | Renal: ${renal} | Liver: ${liver}\n`;
    rxNote += 'กรุณากรอกน้ำหนักตัว (> 0 kg) เพื่อคำนวณขนาดยา\n';
  } else {
  rxNote += `Patient: BW ${weight} kg | Category: ${isPediatric ? 'Pediatric (<15 yrs)' : 'Adult (≥15 yrs)'} | Renal: ${renal} | Liver: ${liver}\n`;
  const stripArrow = (str) => str.replace('➔ ', '');

  if (special === 'tpt') {
    rxNote += 'Preventive Regimen (TPT):\n';
    rxNote += tpt3hpH === null ? `- ${no3hp}\n` : `- 3HP: H ${tpt3hpH}mg + Rpt ${tpt3hpRpt}mg qWK x12\n`;
    rxNote += `- 1HP (อายุ ≥ 13 ปี): ${weight >= 30 ? 'H 300mg + Rpt 600mg OD x 1 mo' : 'ปรึกษาผู้เชี่ยวชาญ (<30 kg)'}\n`;
    rxNote += `- 3HR: ${tptDose(`H ${cH}mg + R ${cR}mg`, `H ${oldH}mg + R ${oldR}mg`, `H ${oldH}mg + R ${oldR}mg`)} OD x 3 mo\n`;
    rxNote += `- 4R: ${tptDose(`R ${cR}mg`, `R ${oldR}mg`, `R ${oldR}mg`)} OD x 4 mo\n`;
    rxNote += `- 6H: ${tptDose(`H ${cH}mg`, `H ${oldH}mg`, `H ${oldH}mg`)} OD x 6 mo\n`;
  } else if (special === 'h-mono') {
    const zTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
    const eTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
    rxNote += 'H-monoresistance Regimen [6(H)RZELfx x 6 เดือน]:\n';
    rxNote += `- RIF (${activeR}mg): ${stripArrow(suggestTablets(activeR, [600, 450, 300, 150], false))}\n`;
    rxNote += `- PZA (${activeZ}mg)${zTag}: ${stripArrow(suggestTablets(activeZ, [1000, 500, 400]))}\n`;
    rxNote += `- EMB (${activeE}mg)${eTag}: ${stripArrow(suggestTablets(activeE, [500, 400]))}\n`;
    rxNote += `- Levofloxacin (${lfxDose === null ? '--' : `${lfxDose}mg`})${zTag}: ${lfxDose === null ? '--' : stripArrow(suggestTablets(lfxDose, [500, 250]))}\n`;
    rxNote += `- High-dose INH (พิจารณาใช้กรณี Low-level INH resistance): ${hHighDose === null ? '--' : `${hHighDose} mg/day`}\n`;
  } else if (special === 'hepatitis') {
    rxNote += `Hepatitis / DILI Regimen [${hepRegimen.code}]: ${hepRegimen.duration}\n`;
    hepRegimen.drugs.forEach((k) => {
      const d = hepDrugDose[k];
      if (d.mg === null) {
        rxNote += `- ${d.name}: -- [${d.rx}]\n`;
      } else {
        rxNote += `- ${d.name}: ${d.mg} ${d.freq} [${d.rx}] (${stripArrow(d.tabs)})\n`;
      }
    });
    rxNote += hepRegimen.rechallenge.note
      ? `- Re-challenge เมื่อ ${RECHALLENGE_WHEN}: ${hepRegimen.rechallenge.note}; ขนาดปกติตั้งแต่แรก; ตรวจ AST/ALT และ total bilirubin ภายใน 1 สัปดาห์หลังเพิ่มยาแต่ละตัว ถ้ากลับสูงตามเกณฑ์ให้หยุดยาตัวนั้นและห้ามใช้อีก; ห้าม re-challenge ถ้าเป็น fulminant hepatitis\n`
      : `- ${hepRegimen.rechallenge.scope}\n`;
  } else if (special === 'mdr-bpal') {
    rxNote += 'MDR/RR-TB BPaL / BPaLM (WHO 2025/2026 6-Month Regimen):\n';
    rxNote += '- Bedaquiline: 400 mg OD x 2 wks, then 200 mg 3x/wk\n';
    rxNote += '- Pretomanid: 200 mg OD\n';
    rxNote += '- Linezolid: 600 mg OD (adjust to 300 mg if side effects)\n';
    rxNote += '- Moxifloxacin: 400 mg OD (เฉพาะ BPaLM)\n';
  } else if (special === 'mdr-shorter') {
    if (weight < 30) {
      rxNote += 'MDR/RR-TB Shorter All-Oral Bdq Regimen:\n';
      rxNote += '- น้ำหนัก < 30 kg: ใช้ตารางเด็ก ปรึกษาผู้เชี่ยวชาญ\n';
    } else {
      const zTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
      const eTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
      rxNote += 'MDR/RR-TB Shorter All-Oral Bdq Regimen:\n';
      rxNote += '- Bdq: 400mg/d x2wk, 200mg 3x/wk x22wk\n';
      rxNote += `- FQ (เลือก 1 ตัว): Lfx 750mg${zTag || '/d'} (แนะนำ) หรือ Mfx 400mg/d | Cfz: 100mg/d\n`;
      rxNote += `- Pto: ${SHORTER_REGIMEN_TABLE.pto.bands[drBandIdx]}mg/d\n`;
      rxNote += `- PZA: ${SHORTER_REGIMEN_TABLE.z.bands[drBandIdx]}mg/d${zTag}\n`;
      rxNote += `- INH (high-dose): ${SHORTER_REGIMEN_TABLE.h.bands[drBandIdx]}mg/d\n`;
      rxNote += `- EMB: ${SHORTER_REGIMEN_TABLE.e.bands[drBandIdx]}mg/d${eTag}\n`;
    }
  } else if (special === 'mdr-longer') {
    rxNote += 'MDR/RR-TB Individualized Longer Regimen:\n';
    if (mdrDrugs.length === 0) rxNote += '- ยังไม่ได้เลือกตัวยา\n';
    else if (weight < 30) rxNote += '- น้ำหนัก < 30 kg: ใช้ตารางเด็ก ปรึกษาผู้เชี่ยวชาญ\n';
    else {
      mdrDrugs.forEach((v) => {
        const d = MDR_DOSE_TABLE[v];
        const label = MDR_DRUG_GROUPS[v].label;
        let doseText = d.fixed ? d.fixed : (d.bands[drBandIdx] === null ? (d.note || 'ปรึกษาตารางเด็ก') : `${d.bands[drBandIdx]} ${d.unit}`);
        if (['z', 'e', 'lfx'].includes(v) && renal === 'ckd-severe') doseText += ' [3 วัน/สัปดาห์]';
        if (v === 'am' && renal === 'ckd-severe') doseText += ' [2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)]';
        if (v === 'cs' && renal === 'ckd-severe') doseText += ' [ปรับเป็น 250 mg/day หรือ 500 mg 3 วัน/สัปดาห์ (หลังฟอกไต)]';
        rxNote += `- ${label}: ${doseText}\n`;
      });
    }
  } else if (renal === 'ckd-severe') {
    rxNote += `${isPediatric ? 'Pediatric ' : ''}Regimen (Renal Adjustment CrCl < 30):\n`;
    rxNote += isPediatric
      ? `- INH (${activeH}mg) OD: ${(activeH / 10).toFixed(1)} mL of 10mg/mL syrup (or ${stripArrow(suggestTablets(activeH, [300, 100]))})\n`
      : `- INH (${activeH}mg) OD: ${stripArrow(suggestTablets(activeH, [300, 100]))}\n`;
    rxNote += `- RIF (${activeR}mg) OD: ${stripArrow(suggestTablets(activeR, [600, 450, 300, 150], false))}\n`;
    rxNote += `- PZA (${activeZ}mg) 3 วัน/สัปดาห์: ${stripArrow(suggestTablets(activeZ, [1000, 500, 400]))}\n`;
    rxNote += `- EMB (${activeE}mg) 3 วัน/สัปดาห์: ${stripArrow(suggestTablets(activeE, [500, 400]))}\n`;
  } else if (isPediatric) {
    rxNote += 'Pediatric Regimen (2HRZE / 4HR):\n';
    rxNote += `- INH: ${cH} mg/day (${(cH / 10).toFixed(1)} mL of 10mg/mL syrup)\n`;
    rxNote += `- RIF: ${cR} mg/day [ ${stripArrow(suggestTablets(cR, [600, 450, 300, 150], false))} ]\n`;
    rxNote += `- PZA: ${cZ} mg/day [ ${stripArrow(suggestTablets(cZ, [1000, 500, 400]))} ]\n`;
    rxNote += `- EMB: ${cE} mg/day [ ${stripArrow(suggestTablets(cE, [500, 400]))} ]\n`;
    if (rhzVal.includes('เม็ด')) rxNote += `- 3-FDC Child: ${rhzVal} | 2-FDC Child: ${rhVal}\n`;
  } else {
    rxNote += 'Adult Regimen (2HRZE / 4HR):\n';
    rxNote += `- 4-FDC: ${fdc4Tabs} PO OD\n`;
    rxNote += `- 2-FDC: ${fdc2Tabs} PO OD\n`;
    rxNote += 'หรือยาเดี่ยว (Single Drugs):\n';
    rxNote += `  • INH (${hDose}mg): ${stripArrow(suggestTablets(hDose, [300, 100]))}\n`;
    rxNote += `  • RIF (${rDose}mg): ${stripArrow(suggestTablets(rDose, [600, 450, 300, 150], false))}\n`;
    rxNote += `  • PZA (${zDose}mg): ${stripArrow(suggestTablets(zDose, [1000, 500, 400]))}\n`;
    rxNote += `  • EMB (${eDose}mg): ${stripArrow(suggestTablets(eDose, [500, 400]))}\n`;
  }

  // Oral drugs spaced to 3 days/week; injectables (S/Am) carry their own adjustment in the dose rows.
  const activeRenalDrugs = special === 'mdr-bpal'
    ? []
    : special === 'mdr-longer'
      ? mdrDrugs.filter((k) => ['z', 'e', 'lfx'].includes(k))
      : special === 'hepatitis'
        ? hepRegimen.drugs.filter((k) => ['z', 'e', 'lfx'].includes(k))
        : ['z', 'e', ...(special === 'h-mono' || special === 'mdr-shorter' ? ['lfx'] : [])];
  const csRenal = special === 'mdr-longer' && mdrDrugs.includes('cs');
  if (special !== 'none' && special !== 'tpt' && renal === 'ckd-severe' && (activeRenalDrugs.length > 0 || csRenal)) {
    const parts = [];
    if (activeRenalDrugs.length > 0) parts.push(`ปรับยา ${activeRenalDrugs.map((k) => k.toUpperCase()).join(', ')} เป็น 3 วัน/สัปดาห์ (ขนาด mg/kg เท่าเดิม)`);
    if (csRenal) parts.push(CS_RENAL_TEXT);
    rxNote += `⚠️ หมายเหตุปรับยาตามภาวะไต (CrCl < 30 หรือฟอกไต): ${parts.join('; ')}\n`;
  }
  if (special === 'mdr-longer' && mdrDrugs.includes('am') && renal === 'ckd-severe') {
    rxNote += '⚠️ Amikacin (Nephrotoxic): ไตวายรุนแรง ปรับเป็น 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต) (ควรปรึกษาเภสัชกร)\n';
  }
  if (liver === 'abnormal' && special !== 'hepatitis' && special !== 'mdr-bpal') {
    rxNote += '⚠️ หมายเหตุภาวะตับ: เอนไซม์ตับสูง >3x หลีกเลี่ยงยาทำลายตับ (H, R, Z)\n';
  }
  }

  return {
    activeBox,
    warningHtml,
    shortWarn,
    adult: {
      hVal: hasWeight ? `${hDose} mg/day` : '--', hRange: hasWeight ? `(Range: ${hMinA} - ${hMaxA} mg)` : '', hTabs: hasWeight ? suggestTablets(hDose, [300, 100]) : '',
      rVal: hasWeight ? `${rDose} mg/day` : '--', rRange: hasWeight ? `(Range: ${rMinA} - ${rMaxA} mg)` : '', rTabs: hasWeight ? suggestTablets(rDose, [600, 450, 300, 150], false) : '',
      zVal: hasWeight ? `${zDose} ${zFreqStr}` : '--', zRange: hasWeight ? `(Range: ${zMinA} - ${zMaxA} mg)` : '', zTabs: hasWeight ? suggestTablets(zDose, [1000, 500, 400]) : '',
      eVal: hasWeight ? `${eDose} ${eFreqStr}` : '--', eRange: hasWeight ? `(Range: ${eMinA} - ${eMaxA} mg)` : '', eTabs: hasWeight ? suggestTablets(eDose, [500, 400]) : '',
      fdc4: hasWeight ? fdc4Tabs : 'กรุณากรอกน้ำหนักตัว (> 0 kg)', fdc2: hasWeight ? fdc2Tabs : 'กรุณากรอกน้ำหนักตัว (> 0 kg)',
    },
    child: {
      hVal: hasWeight ? `${cH} mg/day` : '--', hRange: hasWeight ? `(Range: ${hMinC} - ${hMaxC} mg)` : '', hSyrup: hasWeight ? `${(cH / 10).toFixed(1)} mL/day` : '--',
      rVal: hasWeight ? `${cR} mg/day` : '--', rRange: hasWeight ? `(Range: ${rMinC} - ${rMaxC} mg)` : '',
      zVal: hasWeight ? `${cZ} ${zFreqStr}` : '--', zRange: hasWeight ? `(Range: ${zMinC} - ${zMaxC} mg)` : '',
      eVal: hasWeight ? `${cE} ${eFreqStr}` : '--', eRange: hasWeight ? `(Range: ${eMinC} - ${eMaxC} mg)` : '',
      rhz: hasWeight ? (rhzVal.includes('เม็ด') ? `${rhzVal} วันละครั้ง` : rhzVal) : 'กรุณากรอกน้ำหนักตัว (> 0 kg)',
      rh: hasWeight ? (rhVal.includes('เม็ด') ? `${rhVal} วันละครั้ง` : rhVal) : 'กรุณากรอกน้ำหนักตัว (> 0 kg)',
    },
    hmono: {
      rVal: hasWeight ? `${activeR} mg/day` : '--', rTabs: hasWeight ? suggestTablets(activeR, [600, 450, 300, 150], false) : '',
      zVal: hasWeight ? `${activeZ} ${zFreqStr}` : '--', zTabs: hasWeight ? suggestTablets(activeZ, [1000, 500, 400]) : '',
      eVal: hasWeight ? `${activeE} ${eFreqStr}` : '--', eTabs: hasWeight ? suggestTablets(activeE, [500, 400]) : '',
      lfxVal: lfxDose === null ? '--' : `${lfxDose} ${zFreqStr}`, lfxTabs: lfxDose === null ? '' : suggestTablets(lfxDose, [500, 250]),
      hVal: hHighDose === null ? '--' : `${hHighDose} mg/day`, hTabs: hHighDose === null ? '' : suggestTablets(hHighDose, [300, 100]),
    },
    hep: {
      summary: `${hepRegimen.code} — ${hepRegimen.duration}`,
      scope: hepRegimen.rechallenge.scope,
      hideSteps: Boolean(hepRegimen.rechallenge.hideSteps),
      doseHtml: hepDoseHtml,
    },
    tpt: {
      hp3: tpt3hpH === null ? no3hp : `H ${tpt3hpH} mg + Rpt ${tpt3hpRpt} mg`,
      hp1: `H 300 mg + Rpt 600 mg${isPediatric ? ' (เฉพาะอายุ ≥ 13 ปี)' : ''}`,
      // Adult TPT is weight-based (H 5 mg/kg max 300, R 10 mg/kg max 600), not the active-TB weight bands.
      r4: `Rifampicin ${tptDose(`${cR} mg`, `${oldR} mg`, `${oldR} mg`)}`,
      hr3: tptDose(`H ${cH} mg + R ${cR} mg`, `H ${oldH} mg + R ${oldR} mg`, `H ${oldH} mg + R ${oldR} mg`),
      h6: `Isoniazid ${tptDose(`${cH} mg`, `${oldH} mg`, `${oldH} mg`)}`,
    },
    inlineWarn: {
      adult: getInlineRxWarning(['h', 'r', 'z', 'e'], renal, liver),
      pediatric: getInlineRxWarning(['h', 'r', 'z', 'e'], renal, liver),
      tpt: getInlineRxWarning(['h'], renal, liver),
      mdrShorter: getInlineRxWarning(['pto', 'z', 'h', 'e', 'lfx', 'mfx', 'cfz', 'bdq'], renal, liver),
      mdrLonger: getInlineRxWarning(mdrDrugs, renal, liver),
      hmono: getInlineRxWarning(['r', 'z', 'e', 'lfx', 'h'], renal, liver),
      hepatitis: getInlineRxWarning(hepRegimen.drugs.filter((k) => k !== 'am'), renal, liver, { skipLiver: true }),
    },
    mdrShorterHtml,
    mdrRuleStatus,
    mdrLongerHtml,
    rxNote,
  };
}
