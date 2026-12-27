// Pure state, draft persistence (24 h TTL) and plain-text note compiler for Urgent Clinic Home Medication.

export const STORAGE_KEY = 'er-hub-home-med-draft';
export const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
// The ibuprofen syrup dose field was once in teaspoons and is now in mL: a draft without this
// marker may hold a teaspoon value, so its dose is cleared for re-entry instead of being read as mL.
const IBU_SYRUP_UNIT = 'mL';
const IBU_SYRUP_DOSE = 'home-med-ibu-syr-tsp';
// HRIG 300 IU / 2 mL = 150 IU/mL.
const HRIG_IU_PER_ML = 150;

export function readDraft() {
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { return {}; }
  if (!saved) return {};
  try {
    const parsed = JSON.parse(saved);
    const age = Date.now() - Number(parsed && parsed.savedAt);
    if (!parsed || !parsed.fields || !(age >= 0 && age < DRAFT_TTL_MS)) {
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      return {};
    }
    const fields = { ...parsed.fields };
    if (parsed.ibuSyrupUnit !== IBU_SYRUP_UNIT && fields[IBU_SYRUP_DOSE]) delete fields[IBU_SYRUP_DOSE];
    // The HRIG volume is derived, never restored: an older draft may hold a volume that disagrees with its dose.
    if ('home-med-hrig-unit' in fields || 'home-med-hrig-ml' in fields) fields['home-med-hrig-ml'] = hrigVolumeMl(fields['home-med-hrig-unit']);
    return fields;
  } catch {
    return {};
  }
}

export function isDraftExpired() {
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { return false; }
  if (!saved) return false;
  try {
    const parsed = JSON.parse(saved);
    const age = Date.now() - Number(parsed && parsed.savedAt);
    return !parsed || !parsed.fields || !(age >= 0 && age < DRAFT_TTL_MS);
  } catch {
    return true;
  }
}

export function writeDraft(fields) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), ibuSyrupUnit: IBU_SYRUP_UNIT, fields }));
  } catch { /* storage full */ }
}

export function removeDraft() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
}

export const MUTUALLY_EXCLUSIVE_PAIRS = [
  ['home-med-allergy-none', 'home-med-allergy-yes'],
  ['home-med-erig-small', 'home-med-erig-large'],
  ['home-med-dt-1dose', 'home-med-dt-course'],
  ['home-med-rabies-booster-1dose', 'home-med-rabies-booster-2dose'],
];

export function applyCheck(prev, id, on) {
  const next = { ...prev, [id]: on };
  if (on) {
    for (const [a, b] of MUTUALLY_EXCLUSIVE_PAIRS) {
      if (id === a) next[b] = false;
      else if (id === b) next[a] = false;
    }
  }
  return next;
}

// Auto-calculate ERIG (40 IU/kg, max 3000 IU) and HRIG (20 IU/kg, max 1500 IU) from body weight.
// No weight clears them so the previous patient's dose never stays behind.
export function applyWeight(prev, val) {
  const bw = parseFloat(val);
  const hasWeight = bw > 0;
  const erigUnit = hasWeight ? Math.min(Math.round(bw * 40), 3000) : 0;
  const hrigUnit = hasWeight ? Math.min(Math.round(bw * 20), 1500) : 0;
  return {
    ...prev,
    'home-med-weight': val,
    'home-med-erig-weight': val,
    'home-med-erig-unit': hasWeight ? String(erigUnit) : '',
    'home-med-erig-vials': hasWeight ? String(Math.ceil(erigUnit / 1000)) : '',
    'home-med-hrig-unit': hasWeight ? String(hrigUnit) : '',
    'home-med-hrig-ml': hasWeight ? hrigVolumeMl(hrigUnit) : '',
  };
}

// HRIG volume for a dose: rounded DOWN to 0.01 mL, so it never delivers more than the dose
// while understating it by under 1.5 IU.
export function hrigVolumeMl(units) {
  const u = parseFloat(units);
  if (!(u > 0)) return '';
  return (Math.floor((u / HRIG_IU_PER_ML) * 100 + 1e-9) / 100).toFixed(2);
}

// An edited HRIG dose recalculates its volume, so the two can never disagree.
export function applyHrigUnit(prev, val) {
  return { ...prev, 'home-med-hrig-unit': val, 'home-med-hrig-ml': hrigVolumeMl(val) };
}

// ERIG vials to request: the small-wound option requests one vial; otherwise (or once it is cleared)
// the weight-based count stands. Shared by the copied note, the on-screen field and filled printing.
export function effectiveErigVials(f) {
  if (f['home-med-erig-small']) return '1';
  return String(f['home-med-erig-vials'] ?? '');
}

export function compileHomeMedNote(f) {
  const val = (id) => String(f[id] ?? '').trim();
  const checked = (id) => Boolean(f[id]);
  const lines = [];

  const hn = val('ernote-hn');
  if (hn) lines.push('HN: ' + hn, '');

  lines.push('## Diagnosis & Metadata');
  const diag = val('home-med-diag');
  if (diag) lines.push('Diagnosis: ' + diag);
  const woundCat = val('home-med-wound-cat');
  if (woundCat) lines.push('Wound Category: ' + woundCat);
  const weight = val('home-med-weight');
  if (weight) lines.push('BW: ' + weight + ' kg');

  if (checked('home-med-has-underlying')) {
    lines.push('โรคประจำตัว: PU, ตับ, หัวใจ, Stroke (เลี่ยง NSAIDs)');
  }

  const allergyDetail = val('home-med-allergy-detail');
  if (checked('home-med-allergy-yes')) {
    lines.push('ประวัติแพ้ยา: แพ้ยา ' + (allergyDetail || ''));
  } else if (checked('home-med-allergy-none')) {
    lines.push('ประวัติแพ้ยา: ไม่แพ้ยา');
  }
  lines.push('');

  lines.push('## Home Medications & Immunization');

  const addCheck = (id, text) => {
    if (checked(id)) lines.push('- ' + text);
  };
  const addCheckQty = (id, text, qtyId, unit) => {
    if (!checked(id)) return;
    const qty = val(qtyId);
    lines.push('- ' + text + (qty ? ' (' + qty + ' ' + unit + ')' : ''));
  };
  const addSyrup = (id, name, sig) => {
    if (!checked(id)) return;
    const tsp = val(id + '-tsp');
    const qty = val(id + '-qty');
    lines.push('- ' + name + ' sig: ' + (tsp || '___') + ' ' + sig + ' (' + (qty || '___') + ' ขวด) [Pediatric]');
  };
  const addCheckDetail = (id, text, detailId) => {
    if (!checked(id)) return;
    const det = val(detailId);
    lines.push('- ' + text + (det ? ': ' + det : ''));
  };

  // 1. สัตว์/คนกัด
  addCheck('home-med-amox-500', 'Amoxicillin (500 mg) 1x3 po pc (15 cap) [Adult]');
  addCheck('home-med-coamox-1g', 'Co-amoxiclav (1 g) 1x2 po pc (10 tab) [Adult]');
  addCheck('home-med-doxy-100', 'Doxycycline (100mg) 1x2 po pc (10 cap) [Adult]');
  addCheck('home-med-cipro-500', 'Ciprofloxacin (500mg) 1x2 po pc (10 tab) [Adult]');
  addCheck('home-med-clinda-300', '+ Clindamycin (300mg) 1x3 po pc (15 cap) [Adult]');

  addSyrup('home-med-amox-syr', 'Amoxicillin syrup (250 mg/5 mL)', 'tsp tid po pc');
  addSyrup('home-med-coamox-syr', 'Co-amoxiclav syrup (400+57mg/5 mL)', 'tsp bid po pc');
  addSyrup('home-med-cotri-susp', 'Cotrimoxazole susp. (40+200/5mL)', 'tsp bid po pc');
  addSyrup('home-med-metro-susp', '+ Metronidazole susp. (200mg/5mL) 60 ml', 'tsp tid po pc');

  // 2. บาดแผล/แผลสด
  addCheck('home-med-diclox-500', 'Dicloxacillin (500mg) 1x4 po ac hs (8 cap) [Adult]');
  addCheck('home-med-cepha-250', 'Cephalexin (250mg) 2x3 po ac (12 cap) [Adult]');
  addCheck('home-med-clinda-300-wound', 'Clindamycin (300 mg) 1x3 po pc (6 cap) [Adult]');

  addSyrup('home-med-diclox-syr', 'Dicloxacillin syrup (125 mg/5mL)', 'tsp qid po ac hs');
  addSyrup('home-med-cepha-syr', 'Cephalexin syrup (125 mg/5mL)', 'tsp po tid ac');
  addCheck('home-med-diclox-250-cap', 'Dicloxacillin (250mg) capsule 1x4 po ac hs (8 cap) [Pediatric]');
  addSyrup('home-med-eryth-syr', 'Erythromycin syrup (125 mg/5mL)', 'tsp po qid ac');

  // 3. Analgesics
  addCheckQty('home-med-para-500-1tab', 'Paracetamol (500 mg) 1 tab po prn q 6 hr', 'home-med-para-500-1tab-qty', 'tab');
  addCheckQty('home-med-para-500-2tab', 'Paracetamol (500 mg) 2 tab po prn q 6 hr (for BW >= 67 kg)', 'home-med-para-500-2tab-qty', 'tab');
  addCheckDetail('home-med-para-other', 'Paracetamol อื่นๆ', 'home-med-para-other-detail');
  addCheckQty('home-med-ibu-200', 'Ibuprofen (200 mg) 2x3 po pc', 'home-med-ibu-200-qty', 'tab');
  addCheckQty('home-med-naprox-250', 'Naproxen (250 mg) 1x2 po pc', 'home-med-naprox-250-qty', 'tab');
  addCheckQty('home-med-vine', 'ยาเถาวัลย์เปรียง 2x3 po pc', 'home-med-vine-qty', 'cap');
  addCheckQty('home-med-tramadol-50', 'Tramadol (50 mg) 1 cap po prn q 8 hr', 'home-med-tramadol-50-qty', 'cap');

  addSyrup('home-med-para-syr', 'Paracetamol syrup (120mg/5mL)', 'tsp po prn q 6 hr');
  addCheckQty('home-med-para-325', 'Paracetamol (325mg) 1 tab po prn q6hr', 'home-med-para-325-qty', 'tab');
  addSyrup('home-med-ibu-syr', 'Ibuprofen syrup (100 mg/5mL)', 'mL po prn q 6 hr');
  addCheckQty('home-med-ibu-200-child', 'Ibuprofen (200 mg) 1x3 po pc', 'home-med-ibu-200-child-qty', 'tab');

  // 4. ยาอื่นๆ
  addCheckQty('home-med-plygesal', 'ยาไพลจีซาล (ยานวดแก้ปวดกล้ามเนื้อ) ทาถูนวดบริเวณที่ปวด วันละ 2 ครั้ง เช้า เย็น', 'home-med-plygesal-qty', 'หลอด');
  addCheckQty('home-med-aloe', 'เจลว่านหางจระเข้ (รักษาแผลไฟไหม้ น้ำร้อนลวก) ทาบริเวณแผล วันละ 3-4 ครั้ง', 'home-med-aloe-qty', 'หลอด');
  addCheckDetail('home-med-other-drug', 'ยาอื่นๆ', 'home-med-other-drug-detail');

  // 5. Emergency Immunization
  addCheck('home-med-dt-1dose', 'dT: 1 dose (0.5 mL IM)');
  addCheck('home-med-dt-course', 'dT: 1 course (0.5 mL IM at 0, 1, 7 months)');

  if (checked('home-med-erig')) {
    const erigUnit = val('home-med-erig-unit');
    const erigVials = effectiveErigVials(f).trim();
    const erigVialSelect = checked('home-med-erig-small')
      ? 'แผลเล็ก/1 Vial'
      : (checked('home-med-erig-large') ? 'แผลใหญ่/เบิกตามน้ำหนัก' : '');
    lines.push('- ERIG (Max 40 IU/kg): sig ฉีดรอบแผล + IM ส่วนที่เหลือ ไม่เกิน ' + (erigUnit || '___') + ' Unit, เบิก ' + (erigVials || '___') + ' Vial (' + erigVialSelect + ')');
    if (checked('home-med-erig-obs')) {
      lines.push('  (ให้สังเกตอาการหลังฉีด 30 นาที)');
    }
  }
  if (checked('home-med-hrig')) {
    const hrigUnit = val('home-med-hrig-unit');
    const hrigMl = val('home-med-hrig-ml');
    lines.push('- HRIG (Max 20 IU/kg): sig ' + (hrigUnit || '___') + ' Unit (' + (hrigMl || '___') + ' ml) ฉีดรอบแผล + IM ส่วนที่เหลือ');
  }

  addCheck('home-med-rabies-booster-1dose', 'Rabies vaccine: Booster 1 dose IM (Last dose < 6 mo)');
  addCheck('home-med-rabies-booster-2dose', 'Rabies vaccine: Booster 2 dose IM (Last dose ≥ 6 mo)');
  addCheck('home-med-rabies-course-id', 'Rabies vaccine 1 course: ID (กรณีมี Bleeding tendency)');
  addCheck('home-med-rabies-course-im', 'Rabies vaccine 1 course: IM');

  const rabiesNote = val('home-med-rabies-note');
  if (rabiesNote) lines.push('  หมายเหตุ: ' + rabiesNote);

  const doctor = val('home-med-doctor');
  if (doctor) lines.push('', 'แพทย์ผู้สั่งการรักษา: ' + doctor);

  return lines.join('\n').trim() || '(no content)';
}
