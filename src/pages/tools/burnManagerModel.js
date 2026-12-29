import { BurnEngine } from '../../engines/burn-engine.js';

export const MODEL_COL_CLASSES = {
  '0': 'model-col-0',
  '1': 'model-col-1',
  '5': 'model-col-5',
  '10': 'model-col-10',
  '15': 'model-col-15',
  adult: 'model-col-adult',
};

const COL_NAMES = {
  '0': '<1y (Infant)',
  '1': '1-4y (Toddler)',
  '5': '5-9y (Child)',
  '10': '10-14y',
  '15': '15-17y (Adolescent)',
  adult: 'Adult (≥18y)',
};

const SPECIAL_AREAS = [
  'head_ant', 'head_post', 'hand_r_ant', 'hand_r_post', 'hand_l_ant', 'hand_l_post',
  'foot_r_ant', 'foot_r_post', 'foot_l_ant', 'foot_l_post', 'genitalia',
];

// Upper bound of the current-rate field; no recommended rate is shown above it.
const RATE_MAX_ML_HR = 5000;
// Lower bound of the current-rate field; no recommended rate is shown below it.
const RATE_MIN_ML_HR = 1;

const TIER_COLORS = {
  NORMAL_OR_LOW: { bg: 'var(--color-paper-3)', color: 'var(--color-ink-2)', text: 'Normal (<10%)' },
  MILD_EXPOSURE: { bg: 'var(--color-warn-soft)', color: 'var(--color-warn)', text: 'Mild (10-20%)' },
  MODERATE: { bg: 'var(--color-warn-soft)', color: 'var(--color-warn)', text: 'Moderate (20-30%)' },
  MODERATE_TO_SEVERE: { bg: 'var(--color-error-line)', color: 'var(--color-error)', text: 'Mod-Severe (30–40%)' },
  SEVERE: { bg: 'var(--color-error-line)', color: 'var(--color-error)', text: 'Severe (40-60%)' },
  LETHAL: { bg: 'var(--color-error)', color: 'var(--color-paper-2)', text: 'Lethal (>60%)' },
};

export const INITIAL_INHAL = {
  stridor: false, retraction: false, coma: false, faceburn: false, neckburn: false,
  enclosed: false, soot: false, singed: false, hoarseness: false, carbonaceous: false,
};

export const INITIAL_HBO = {
  syncope: false, neuro: false, cardiac: false, acidosis: false,
};

export const INITIAL_ACCORDIONS = {
  'sec-fluid': true,
  'sec-airway': false,
  'sec-toxico': false,
  'sec-escharotomy': false,
  'body-painter-section': false,
};

export function computeBurnView(s) {
  const hasAge = String(s.age).trim() !== '' && Number(s.age) >= 0;
  const age = hasAge ? Number(s.age) : 25;
  const hasWeight = Number(s.weight) > 0;
  const weight = hasWeight ? Number(s.weight) : 0;
  const elapsed = Number(s.elapsed) || 0;
  const prehospital = Number(s.prehospital) || 0;
  const isElectrical = s.mechanism === 'electrical';
  const hasPigmenturia = Boolean(s.pigmenturia) || isElectrical;
  const isHypo = Boolean(s.hypotensive);

  // 1. Lund-Browder
  const col = BurnEngine.getLundBrowderAgeColumn(age);
  const colName = COL_NAMES[col] || col;
  const lundBadge = `Lund-Browder Bracket: ${colName}${hasAge ? '' : ' — ยังไม่ได้ระบุอายุ'}`;
  const modelColClass = MODEL_COL_CLASSES[col] || 'model-col-adult';
  const regionPcts = BurnEngine.getRegionPercentages(col);

  const T = BurnEngine.LUND_BROWDER_TABLE;
  const headTotal = T ? (T.head_ant[col] + T.head_post[col]).toFixed(1) : '0.0';
  const refHead = T ? `${headTotal}% (Ant ${T.head_ant[col]}%, Post ${T.head_post[col]}%)` : '--';
  const thighEach = T ? (T.thigh_r_ant[col] + T.thigh_r_post[col]).toFixed(1) : '0.0';
  const refThigh = T ? `${(thighEach * 2).toFixed(1)}% (ข้างละ ${thighEach}%)` : '--';
  const legEach = T ? (T.leg_lower_r_ant[col] + T.leg_lower_r_post[col]).toFixed(1) : '0.0';
  const refLeg = T ? `${(legEach * 2).toFixed(1)}% (ข้างละ ${legEach}%)` : '--';

  // 2. TBSA
  const hasPaintedRegions = Object.keys(s.paintedRegions).length > 0;
  const directVal = parseFloat(s.directTbsa);
  const useDirectEntry = s.isDirectMode || (!hasPaintedRegions && !Number.isNaN(directVal) && directVal > 0);

  let resuscitativeTbsa = 0;
  let tbsaRes = null;
  let deg2Badge; let deg3Badge; let deg1Badge; let showDeg31 = true;

  if (useDirectEntry) {
    resuscitativeTbsa = !Number.isNaN(directVal) ? Math.max(0, Math.min(100, directVal)) : 0;
    deg2Badge = `Direct Entry: ${resuscitativeTbsa.toFixed(1)}%`;
    deg3Badge = '';
    deg1Badge = '';
    showDeg31 = false;
  } else {
    tbsaRes = BurnEngine.calculateTBSA(age, s.paintedRegions);
    resuscitativeTbsa = tbsaRes.tbsaResuscitative;
    deg2Badge = `2nd Deg: ${tbsaRes.deg2Pct}%`;
    deg3Badge = `3rd Deg: ${tbsaRes.deg3Pct}%`;
    deg1Badge = `1st Deg (Excl): ${tbsaRes.deg1Pct}%`;
  }

  let severityClass = 'severity-minor';
  if (resuscitativeTbsa >= 40) severityClass = 'severity-critical';
  else if (resuscitativeTbsa >= 20) severityClass = 'severity-major';
  else if (resuscitativeTbsa >= 10) severityClass = 'severity-moderate';

  // 3. Fluid Resuscitation
  const fluid = BurnEngine.calculateFluidRequirements({
    weightKg: weight,
    tbsaPct: resuscitativeTbsa,
    ageYears: age,
    isElectrical,
    hoursElapsed: elapsed,
    prehospitalFluidGivenMl: prehospital,
    isHypotensive: isHypo,
    shockBolusMlKg: s.bolusMlKg,
  });

  // No recommended rate may leave the range the current-rate field accepts (≤ 5000 mL/hr). In shock the
  // +25% also obeys the catch-up ceiling (ADR-48, 2× the scheduled rate) that caps the formula rates.
  const catchUpCeiling = fluid.catchUpCeilingMlHr > 0 ? fluid.catchUpCeilingMlHr : null;
  const rateLimit = isHypo && catchUpCeiling !== null ? Math.min(RATE_MAX_ML_HR, catchUpCeiling) : RATE_MAX_ML_HR;
  const limitLabel = rateLimit < RATE_MAX_ML_HR
    ? `เพดาน catch-up ${rateLimit.toLocaleString()} mL/hr (2 เท่าของอัตราตามแผน)`
    : `อัตราสูงสุดที่กรอกได้ ${RATE_MAX_ML_HR.toLocaleString()} mL/hr`;

  const capNote = (formulaRate) => `<br><strong style="color: var(--color-error);">จำกัดไว้ไม่เกิน 2 เท่าของอัตราตามแผน (สูตรคำนวณได้ ${formulaRate.toLocaleString()} mL/hr) ห้ามเร่งชดเชย ให้ titrate ตาม urine output</strong>`;

  // The % a raise actually adds once rounded; "+25%" only when that rounds to 25.
  const raisePct = (from, to) => Math.round(((to - from) / from) * 1000) / 10;
  const raiseLabel = (from, to) => {
    const pct = raisePct(from, to);
    return Math.round(pct) === 25 ? '+25%' : `+${pct}%`;
  };
  // In shock a card names the raise actually added. The ADR-48 ceiling can cut it short (a partial increase)
  // or leave the rate at the baseline (no increase); "ถึงเพดาน" is claimed only when the ceiling did the cutting.
  const shockRaise = (rate, baseline, capped) => {
    if (!(baseline > 0)) return { kind: 'nobase', pct: 0 };
    const raised = BurnEngine.scaleRate(baseline, 1.25);
    const cut = capped && rate < raised;
    if (rate <= baseline) return { kind: cut ? 'none' : 'unchanged', pct: 0 };
    return { kind: cut ? 'partial' : 'full', pct: raisePct(baseline, rate), label: raiseLabel(baseline, rate) };
  };
  const shockLine = (rate, baseline, capped) => {
    const r = shockRaise(rate, baseline, capped);
    const text = r.kind === 'full'
      ? `ปรับเพิ่ม ${r.label} สำหรับภาวะช็อก (Baseline: ${baseline} mL/hr)`
      : r.kind === 'partial'
        ? `ปรับเพิ่มสำหรับภาวะช็อกได้เพียง +${r.pct}% เพราะถึงเพดานแล้ว ไม่ครบ +25% (Baseline: ${baseline} mL/hr)`
        : r.kind === 'none'
          ? `ภาวะช็อก: ไม่ปรับเพิ่ม +25% เพราะอัตราตามสูตรถึงเพดานแล้ว (Baseline: ${baseline} mL/hr)`
          : r.kind === 'unchanged'
            ? `ภาวะช็อก: อัตราไม่เปลี่ยนจากอัตราตามสูตร (Baseline: ${baseline} mL/hr)`
            : 'ภาวะช็อก: ยังไม่มีอัตราตามสูตรให้ปรับเพิ่ม (Baseline: 0 mL/hr)';
    return `<span style="color: var(--color-error); font-weight: 700;">${text}</span>`;
  };
  let timeRemainingHtml = isHypo
    ? shockLine(fluid.first8hHourlyRate, fluid.baselineFirst8hRate, fluid.isFirst8hRateCapped)
    : (elapsed >= 8.0 ? 'อัตราชดเชยเวลาที่เหลือใน 24 ชม.' : 'เวลาที่เหลือใน 8 ชม. แรก (หักลบก่อนถึง รพ.)');
  if (fluid.isFirst8hRateCapped) timeRemainingHtml += capNote(fluid.first8hFormulaRate);

  let parklandTimeHtml = isHypo
    ? shockLine(fluid.parklandFirst8hHourlyRate, fluid.parklandBaselineFirst8hRate, fluid.isParklandFirst8hRateCapped)
    : (elapsed >= 8.0 ? 'อัตราชดเชยเวลาที่เหลือใน 24 ชม.' : 'เวลาที่เหลือใน 8 ชม. แรก (หักลบก่อนถึง รพ.)');
  if (fluid.isParklandFirst8hRateCapped) parklandTimeHtml += capNote(fluid.parklandFirst8hFormulaRate);

  // The formula cards are estimates. One above the active titration limit (5,000 mL/hr, or in shock the ADR-48
  // ceiling) says so and points to the titration advice, which never exceeds that limit.
  const overLimitNote = (rate) => (hasWeight && rate > rateLimit
    ? `<br><strong style="color: var(--color-error);">ค่าประมาณตามสูตร ไม่ใช่อัตราที่สั่ง: เกิน${limitLabel} — ใช้อัตราในคำแนะนำ Titration ด้านล่าง</strong>`
    : '');
  timeRemainingHtml += overLimitNote(fluid.first8hHourlyRate);
  parklandTimeHtml += overLimitNote(fluid.parklandFirst8hHourlyRate);
  const shockBadge = (rate, baseline, capped) => {
    const r = shockRaise(rate, baseline, capped);
    const raised = r.kind === 'full' ? `Shock ${r.label}`
      : r.kind === 'partial' ? `Shock +${r.pct}% (ถึงเพดาน)`
        : r.kind === 'none' ? 'Shock: ถึงเพดาน ไม่ +25%'
          : r.kind === 'unchanged' ? 'Shock: อัตราไม่เปลี่ยน' : 'Shock: ไม่มีอัตราให้ปรับ';
    return hasWeight && rate > rateLimit ? `${raised} · ค่าประมาณ` : raised;
  };
  const modifiedShockBadge = shockBadge(fluid.first8hHourlyRate, fluid.baselineFirst8hRate, fluid.isFirst8hRateCapped);
  const parklandShockBadge = shockBadge(fluid.parklandFirst8hHourlyRate, fluid.parklandBaselineFirst8hRate, fluid.isParklandFirst8hRateCapped);

  const lblFirst8hRate = elapsed >= 8.0
    ? `อัตราชดเชยหลัง 8 ชม. (Catch-up: ${Math.max(1, 24 - elapsed)}h Left)`
    : 'อัตรา 8 ชม. แรก (First 8h Rate)';

  // 4. Urine Output & Titration
  const targetUO = BurnEngine.getTargetUrineOutput(weight, age, isElectrical, hasPigmenturia);
  const targetUoText = hasWeight
    ? `${targetUO.targetMlKgHr} mL/kg/hr (${targetUO.targetMlHrMin}${targetUO.targetMlHrMin !== targetUO.targetMlHrMax ? '-' + targetUO.targetMlHrMax : ''} mL/hr)`
    : '--';
  const hasUO = String(s.measuredUo).trim() !== '';
  const measuredUO = Number(s.measuredUo) || 0;
  // Titrate from the rate the patient is actually receiving; only a blank field falls back to the formula
  // baseline. A non-blank rate must be 1–5000 mL/hr (the range the UI states), otherwise no titration advice
  // is given. Every recommended rate stays inside that same range (floored at 1, capped at the active limit).
  const rateRaw = String(s.currentRate ?? '').trim();
  // Unparseable text in the number field arrives as '' with badInput set: invalid, not blank.
  const rateBadInput = Boolean(s.currentRateBadInput) && rateRaw === '';
  const currentRateNum = rateRaw === '' ? null : Number(rateRaw);
  const currentRateInvalid = rateBadInput || (currentRateNum !== null && !(Number.isFinite(currentRateNum) && currentRateNum >= 1 && currentRateNum <= RATE_MAX_ML_HR));
  const titrationBaseRate = currentRateNum !== null && !currentRateInvalid ? currentRateNum : fluid.baselineFirst8hRate;
  const titration = BurnEngine.getUrineOutputTitration(titrationBaseRate, measuredUO, targetUO, isHypo, weight, s.bolusMlKg);
  // A recommendation is a rate the field would accept: never below 1 mL/hr, never above the active limit.
  const clampRate = (r) => Math.max(RATE_MIN_ML_HR, Math.min(r, rateLimit));
  const recRate = clampRate(titration.suggestedRate);
  const recMin = clampRate(titration.adjustedRateMin);
  const recMax = clampRate(titration.adjustedRateMax);
  const isRecFloored = titration.adjustedRateMin < RATE_MIN_ML_HR || titration.suggestedRate < RATE_MIN_ML_HR;
  // A blank rate with a 0 mL/hr formula baseline (e.g. prehospital fluid already met the 8 h target) leaves
  // nothing to titrate from: ask for the rate being given instead of advising from 0.
  const noBaseRate = currentRateNum === null && !(fluid.baselineFirst8hRate > 0);
  const isRecRateLimited = titration.suggestedRate > rateLimit;
  const isRecLimited = isRecRateLimited || titration.adjustedRateMax > rateLimit;
  // The shock formula estimate is labelled with what was actually added, as on the cards (ADR-48 can cut the +25%).
  const formulaRaise = shockRaise(fluid.first8hHourlyRate, fluid.baselineFirst8hRate, fluid.isFirst8hRateCapped);
  const formulaEstimateLabel = formulaRaise.kind === 'full'
    ? formulaRaise.label
    : formulaRaise.kind === 'partial' ? `+${formulaRaise.pct}% — ถึงเพดาน ไม่ครบ +25%`
      : formulaRaise.kind === 'none' ? 'ไม่ปรับเพิ่ม — ถึงเพดาน'
        : formulaRaise.kind === 'unchanged' ? 'ไม่ปรับเพิ่ม' : 'ไม่มีอัตราให้ปรับ';
  const formulaEstimateNote = `<span style="color:var(--color-ink-2);">(ค่าประมาณตามสูตรสำหรับภาวะช็อก ${formulaEstimateLabel}: ${fluid.first8hHourlyRate} mL/hr)</span>`;
  const limitNote = (isRecLimited ? ` — จำกัดไว้ไม่เกิน${limitLabel}` : '')
    + (isRecFloored ? ` — ไม่ต่ำกว่าอัตราต่ำสุดที่กรอกได้ ${RATE_MIN_ML_HR} mL/hr` : '');

  let titrationClass = `titration-box ${titration.status === 'SHOCK_HYPOTENSION' ? 'alert-shock' : (titration.status === 'UNDER_RESUSCITATION' ? 'alert-under' : '')}`;
  let titrationTitleHtml; let titrationDescHtml;
  if (!hasWeight) {
    titrationClass = 'titration-box alert-under';
    titrationTitleHtml = 'กรุณาใส่น้ำหนักผู้ป่วย';
    titrationDescHtml = 'ยังคำนวณอัตราสารน้ำ, bolus และเป้าหมายปัสสาวะไม่ได้';
  } else if (currentRateInvalid) {
    // Only the rate adjustment waits for a valid entry; shock still gets its bolus now.
    titrationClass = isHypo ? 'titration-box alert-shock' : 'titration-box alert-under';
    titrationTitleHtml = 'อัตราที่ให้อยู่ไม่ถูกต้อง';
    const rateFix = 'กรอกอัตราสารน้ำที่ให้อยู่ระหว่าง 1–5,000 mL/hr หรือเว้นว่างเพื่อใช้อัตราตามสูตร — ยังไม่แสดงคำแนะนำปรับอัตรา';
    titrationDescHtml = isHypo
      ? `<strong style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ${titration.bolusAdvice}</strong><br>${rateFix}`
      : rateFix;
  } else if (noBaseRate && (isHypo || hasUO)) {
    // No formula rate to start from: shock keeps its bolus; neither a "≤ 0 mL/hr" limit nor a ceiling is claimed.
    titrationClass = isHypo ? 'titration-box alert-shock' : 'titration-box alert-under';
    const askRate = 'อัตราตามสูตรช่วงนี้เป็น 0 mL/hr (เช่น สารน้ำก่อนถึง รพ. ครบเป้าแล้ว) จึงไม่มีอัตราตั้งต้นให้ปรับ — กรอกอัตราสารน้ำที่ให้อยู่จริงเพื่อรับคำแนะนำปรับอัตรา';
    titrationTitleHtml = isHypo
      ? '<span style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ให้ IV Fluid Bolus ทันที — กรอกอัตราที่ให้อยู่จริงเพื่อรับคำแนะนำปรับอัตรา</span>'
      : 'กรอกอัตราที่ให้อยู่จริงเพื่อรับคำแนะนำปรับอัตรา';
    titrationDescHtml = isHypo
      ? `<strong>${titration.bolusAdvice}</strong><br><span style="color:var(--color-error); font-weight:600;">${askRate}</span>`
      : askRate;
  } else if (!hasUO && !isHypo) {
    titrationClass = 'titration-box';
    titrationTitleHtml = 'ยังไม่ได้กรอกปริมาณปัสสาวะ';
    titrationDescHtml = 'กรอกปริมาณปัสสาวะ 1 ชม. ล่าสุดเพื่อรับคำแนะนำปรับอัตราสารน้ำ';
  } else if (isHypo && currentRateNum !== null && currentRateNum >= rateLimit) {
    // Already at or above the ceiling: bolus only, never an increase; a rate above it is brought down to it.
    const atOrAbove = currentRateNum > rateLimit ? 'สูงกว่า' : 'อยู่ที่';
    titrationTitleHtml = `<span style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ให้ IV Fluid Bolus ทันที — ห้ามเพิ่มอัตรา: อัตราที่ให้อยู่ (${currentRateNum} mL/hr) ${atOrAbove}${limitLabel}</span>`;
    titrationDescHtml = `<strong>${titration.bolusAdvice}</strong><br><span style="color:var(--color-error); font-weight:600;">${currentRateNum > rateLimit ? `ปรับลดอัตราลงไม่เกิน ${rateLimit.toLocaleString()} mL/hr และ` : ''}ประเมินหาสาเหตุอื่นของภาวะช็อก (เลือดออก, ระบบหัวใจ) แทนการเพิ่มสารน้ำ</span><br>${formulaEstimateNote}`;
  } else if (isHypo && currentRateNum !== null) {
    // One instruction, from the rate being given; the formula estimate is labelled apart.
    titrationTitleHtml = `<span style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ให้ IV Fluid Bolus ทันที และปรับเพิ่มอัตราที่ให้อยู่ (${currentRateNum} mL/hr) เป็น ${recRate} mL/hr (${isRecRateLimited ? 'ถึงเพดาน' : raiseLabel(currentRateNum, recRate)})</span>`;
    titrationDescHtml = `<strong>${titration.bolusAdvice}</strong><br><span style="color:var(--color-error); font-weight:600;">ช่วงปรับที่แนะนำจากอัตราที่ให้อยู่: ${recMin}-${recMax} mL/hr${limitNote}</span><br>${formulaEstimateNote}`;
  } else if (isHypo && Math.min(fluid.first8hHourlyRate, rateLimit) <= fluid.baselineFirst8hRate) {
    // Blank rate, but the formula rate is already at the limit: the bolus only, never described as an increase.
    const shownRate = Math.min(fluid.first8hHourlyRate, rateLimit);
    const overNote = fluid.baselineFirst8hRate > shownRate ? ` (อัตราตามสูตร ${fluid.baselineFirst8hRate.toLocaleString()} mL/hr เกินขีดจำกัด)` : '';
    titrationTitleHtml = `<span style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ให้ IV Fluid Bolus ทันที — ห้ามเพิ่มอัตรา: ให้ไม่เกิน ${shownRate.toLocaleString()} mL/hr (${limitLabel})${overNote}</span>`;
    titrationDescHtml = `<strong>${titration.bolusAdvice}</strong><br><span style="color:var(--color-error); font-weight:600;">อัตราตามสูตรถึงขีดจำกัดแล้ว ไม่มีการปรับเพิ่ม +25% — ประเมินหาสาเหตุอื่นของภาวะช็อก (เลือดออก, ระบบหัวใจ) แทนการเพิ่มสารน้ำ</span>`;
  } else if (isHypo) {
    const shownRate = Math.min(fluid.first8hHourlyRate, rateLimit);
    const increaseLabel = shownRate < fluid.first8hHourlyRate
      ? `ถึงขีดจำกัด — ${limitLabel}`
      : formulaRaise.kind === 'partial' ? `+${formulaRaise.pct}% — ถึงเพดาน ไม่ครบ +25%` : formulaRaise.label;
    titrationTitleHtml = `<span style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ให้ IV Fluid Bolus ทันที และปรับเพิ่มเรทสูตรหลักด้านบนเป็น ${shownRate} mL/hr (${increaseLabel}) แล้ว</span>`;
    titrationDescHtml = `<strong>${titration.bolusAdvice}</strong><br><span style="color:var(--color-error); font-weight:600;">อัตราสารน้ำในการ์ดสูตรหลัก (Modified Brooke & Parkland) ด้านบนถูกปรับเพิ่มสำหรับภาวะช็อกแล้ว ตามป้ายบนการ์ดแต่ละใบ (ช่วงปรับที่แนะนำ: ${recMin}-${recMax} mL/hr${limitNote})</span>`;
  } else if (isRecRateLimited && titration.status === 'UNDER_RESUSCITATION' && recRate <= titrationBaseRate) {
    // The cap leaves no room to increase: never advise an increase or a gradual titration upward.
    titrationTitleHtml = `Urine output ต่ำกว่าเป้าหมาย (${measuredUO} mL/hr < ${targetUO.targetMlHrMin} mL/hr) — ห้ามเพิ่มอัตรา: ${limitLabel}`;
    titrationDescHtml = `ให้ไม่เกิน ${recRate.toLocaleString()} mL/hr และประเมินหาสาเหตุอื่นของปัสสาวะออกน้อย (Abdominal Compartment Syndrome, Myoglobinuria, ระบบหัวใจ) แทนการเพิ่มสารน้ำ`;
  } else if (isRecRateLimited && titration.status === 'UNDER_RESUSCITATION') {
    titrationTitleHtml = `Urine output ต่ำกว่าเป้าหมาย (${measuredUO} mL/hr < ${targetUO.targetMlHrMin} mL/hr) → ปรับเพิ่มอัตราสารน้ำได้ถึง ${recRate.toLocaleString()} mL/hr (ถึงขีดจำกัด)`;
    titrationDescHtml = `${titration.bolusAdvice} | อัตราสารน้ำที่แนะนำ: ${recRate} mL/hr (ช่วงปรับ ${recMin}-${recMax} mL/hr${limitNote})`;
  } else if (isRecRateLimited && titration.status === 'ON_TARGET') {
    // The formula baseline is above the limit: "keep the rate" would mean an over-limit rate.
    titrationTitleHtml = `Urine output อยู่ในเกณฑ์เป้าหมาย (${measuredUO} mL/hr) → ให้ไม่เกิน ${recRate.toLocaleString()} mL/hr (อัตราตามสูตร ${titrationBaseRate.toLocaleString()} mL/hr เกิน${limitLabel})`;
    titrationDescHtml = `${titration.bolusAdvice} | อัตราสารน้ำที่แนะนำ: ${recRate} mL/hr (ช่วงปรับ ${recMin}-${recMax} mL/hr${limitNote})`;
  } else if (isRecRateLimited && titration.status === 'OVER_RESUSCITATION') {
    // The cap cuts deeper than 10–30% (e.g. 7,500 → 5,000): the title names the capped rate, not the %.
    titrationTitleHtml = `Urine output สูงเกินเป้าหมาย (${measuredUO} mL/hr > ${targetUO.targetMlHrMax} mL/hr) → ปรับลดอัตราสารน้ำเป็นไม่เกิน ${recRate.toLocaleString()} mL/hr (อัตราตามสูตร ${titrationBaseRate.toLocaleString()} mL/hr เกิน${limitLabel})`;
    titrationDescHtml = `${titration.bolusAdvice} | อัตราสารน้ำที่แนะนำ: ${recRate} mL/hr (ช่วงปรับ ${recMin}-${recMax} mL/hr${limitNote})`;
  } else if (titration.status === 'OVER_RESUSCITATION' && recRate >= titrationBaseRate) {
    // Already at the 1 mL/hr floor: no further decrease is advised.
    titrationTitleHtml = `Urine output สูงเกินเป้าหมาย (${measuredUO} mL/hr > ${targetUO.targetMlHrMax} mL/hr) — อัตราที่ให้อยู่ (${titrationBaseRate} mL/hr) อยู่ที่อัตราต่ำสุดที่กรอกได้ (${RATE_MIN_ML_HR} mL/hr) แล้ว ไม่ปรับลดต่อ`;
    titrationDescHtml = `คงไว้ไม่ต่ำกว่า ${RATE_MIN_ML_HR} mL/hr และพิจารณาแผนสารน้ำต่อตามดุลยพินิจแพทย์ (เฝ้าระวัง UO และ Vital Signs ทุก 1 ชั่วโมง)`;
  } else {
    titrationTitleHtml = titration.message;
    titrationDescHtml = `${titration.bolusAdvice} | อัตราสารน้ำที่แนะนำ: ${recRate} mL/hr (ช่วงปรับ ${recMin}-${recMax} mL/hr${limitNote})`;
  }

  // The active titration plan in plain text, for the EMR note (formula estimates are reported separately there).
  const plain = (h) => String(h).replace(/<br\s*\/?>/g, '; ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const titrationPlain = `${plain(titrationTitleHtml)} — ${plain(titrationDescHtml)}`;
  const currentRateText = rateBadInput
    ? 'incomplete / non-numeric entry — invalid, no titration advice'
    : currentRateNum === null
    ? 'not entered (titration from formula baseline)'
    : currentRateInvalid ? `${rateRaw} mL/hr — invalid, no titration advice` : `${currentRateNum} mL/hr`;

  // 5. Inhalation Injury Triage
  const isLargeTbsa = resuscitativeTbsa > 40;
  const inhalChecklist = {
    stridor: s.inhal.stridor,
    respiratoryDistress: s.inhal.retraction,
    impairedReflexes: s.inhal.coma,
    extensiveDeepFacialBurn: s.inhal.faceburn,
    circumferentialNeckBurn: s.inhal.neckburn,
    enclosedSpace: s.inhal.enclosed,
    sootInMouthOrNose: s.inhal.soot,
    singedNasalHair: s.inhal.singed,
    hoarseness: s.inhal.hoarseness,
    carbonaceousSputum: s.inhal.carbonaceous,
    largeTbsaBurn: isLargeTbsa,
  };
  const inhalEval = BurnEngine.evaluateInhalationRisk(inhalChecklist);
  let inhalStyle; let inhalTitleHtml; let inhalDescHtml; let inhalTitlePlain;
  if (inhalEval.recommendation === 'IMMEDIATE_INTUBATION') {
    inhalStyle = { background: 'var(--color-error-soft)', borderColor: 'var(--color-error-line)' };
    inhalTitlePlain = 'ข้อบ่งชี้ใส่ท่อช่วยหายใจทันที (Immediate Intubation Indicated):';
    inhalTitleHtml = `<span style="color:var(--color-error);">${inhalTitlePlain}</span>`;
    inhalDescHtml = `<span style="color:var(--color-error);">พบอาการวิกฤต: ${inhalEval.criticalSigns.join(', ')}<br><strong>คำแนะนำ:</strong> ${inhalEval.ettRecommendation}</span>`;
  } else if (inhalEval.recommendation === 'CLOSE_SERIAL_MONITORING_OR_EARLY_INTUBATION') {
    inhalStyle = { background: 'var(--color-warn-soft)', borderColor: 'var(--color-warn-line)' };
    inhalTitlePlain = 'มีความเสี่ยงสูดดมควันพิษ (High Suspicion Inhalation Injury):';
    inhalTitleHtml = `<span style="color:var(--color-warn);">${inhalTitlePlain}</span>`;
    inhalDescHtml = `<span style="color:var(--color-warn);">พบสัญญาณเตือน: ${inhalEval.warningSigns.join(', ')}<br>ให้ 100% Humidified O2 ทาง NRB และประเมินอาการทางเดินหายใจซ้ำทุก 15-30 นาที</span>`;
  } else {
    inhalStyle = { background: 'var(--color-paper-2)', borderColor: 'var(--color-rule-2)' };
    inhalTitlePlain = 'ไม่พบสัญญาณวิกฤตของทางเดินหายใจส่วนบน:';
    inhalTitleHtml = `<span style="color:var(--color-ink);">${inhalTitlePlain}</span>`;
    inhalDescHtml = '<span style="color:var(--color-ink-2);">เฝ้าระวังอาการตามมาตรฐานและประเมินซ้ำเป็นระยะ</span>';
  }

  // 6. Smoke Toxicology: CO & Cyanide
  const hasCohb = String(s.cohb ?? '').trim() !== '';
  const cohb = hasCohb ? (Number(s.cohb) || 0) : 0;
  const isPreg = Boolean(s.pregnant);
  const meetsCohbThresh = hasCohb && cohb >= (isPreg ? 15 : 25);
  const manualHboCriteria = s.hboManual.syncope || s.hboManual.neuro || s.hboManual.cardiac || s.hboManual.acidosis;
  const coAssessment = BurnEngine.getCOAssessment(cohb, isPreg, {
    syncopeOrComa: inhalChecklist.impairedReflexes || s.hboManual.syncope,
    neurologicDeficit: s.hboManual.neuro,
    cardiacIschemia: s.hboManual.cardiac,
    severeAcidosis: s.hboManual.acidosis,
  });
  const coClearance = hasCohb && BurnEngine.estimateCOClearanceTime
    ? BurnEngine.estimateCOClearanceTime(cohb, 5, s.coO2 || 'nrb_100').timeFormatted
    : '--';
  const isHboIndicated = coAssessment.meetsHboCriteria || manualHboCriteria;
  const coBadge = hasCohb
    ? (TIER_COLORS[coAssessment.severityTier] || TIER_COLORS.NORMAL_OR_LOW)
    : { bg: 'var(--color-paper-3)', color: 'var(--color-ink-2)', text: 'ยังไม่ได้ระบุ COHb' };
  const coResultHtml = isHboIndicated
    ? `<div style="background: var(--color-error-soft); border: 1.5px solid var(--color-error-line); border-radius: 6px; padding: 8px 10px; color: var(--color-error);"><strong style="display: block; font-size: var(--text-xs);">เข้าเกณฑ์ส่งพิจารณา Hyperbaric Oxygen (HBO)</strong><div style="margin-top: 2px; font-size: var(--text-xs); color: var(--color-error);">• อาการ: ${coAssessment.symptomsDescription}<br>• แผนรักษา: ให้ 100% High-Flow O2 ทันที และประสานส่งต่อศูนย์ HBO Therapy ที่ใกล้ที่สุด</div></div>`
    : !hasCohb
      ? '<div style="background: var(--color-paper-2); border: 1.5px solid var(--color-rule-2); border-radius: 6px; padding: 8px 10px; color: var(--color-ink-2);"><strong style="display: block; font-size: var(--text-xs);">ยังไม่ได้ระบุระดับ COHb</strong><div style="margin-top: 2px; font-size: var(--text-xs); color: var(--color-ink-2);">• กรอกค่า COHb (%) หรือติ๊กอาการทางคลินิกเพื่อประเมินข้อบ่งชี้ HBO Therapy (หากสงสัยพิษ CO ให้ 100% High-Flow O2 ทาง NRB ทันที)</div></div>'
      : `<div style="background: var(--color-success-soft); border: 1.5px solid var(--color-success-line); border-radius: 6px; padding: 8px 10px; color: var(--color-success);"><strong style="display: block; font-size: var(--text-xs);">ยังไม่เข้าเกณฑ์ข้อบ่งชี้ส่ง HBO Therapy</strong><div style="margin-top: 2px; font-size: var(--text-xs); color: var(--color-success);">• อาการ: ${coAssessment.symptomsDescription}<br>• แผนรักษา: ให้ 100% High-Flow O2 ผ่าน Non-Rebreather Mask ต่อเนื่องจนระดับ COHb < 5-10%</div></div>`;

  const cnDosing = BurnEngine.getCyanideAntidoteDosing(weight);
  const cyanideDoseText = cnDosing.isValid
    ? `${cnDosing.hydroxocobalaminG} g IV (${cnDosing.hydroxocobalaminMg.toLocaleString()} mg)`
    : 'กรุณาใส่น้ำหนักผู้ป่วย';
  const thiosulfateText = cnDosing.isValid
    ? `${(cnDosing.sodiumThiosulfateMg / 1000).toFixed(1)} g (${cnDosing.sodiumThiosulfateMl} mL 25%)`
    : '--';

  const lactateVal = Number(s.lactate) || 0;
  const cnPresumptive = BurnEngine.evaluatePresumptiveCyanideToxicity({
    enclosedSpace: inhalChecklist.enclosedSpace,
    alteredConsciousnessOrCPR: inhalChecklist.impairedReflexes || s.hboManual.syncope,
    persistentHypotension: isHypo,
    lactateGte10: lactateVal >= 10.0,
    cohbGt10: hasCohb && cohb > 10,
  });
  const cnPresumptiveStyle = cnPresumptive.isPresumptiveCyanide
    ? { background: 'var(--color-error-soft)', borderColor: 'var(--color-error-line)', color: 'var(--color-error)' }
    : { background: 'var(--color-paper-2)', borderColor: 'var(--color-rule-2)', color: 'var(--color-ink-2)' };
  const cnPresumptiveHtml = cnPresumptive.isPresumptiveCyanide
    ? `<strong>เข้าเกณฑ์สงสัยพิษไซยาไนด์รุนแรง (ATLS 11th Ch 9):</strong> พบข้อบ่งชี้ ${cnPresumptive.criteriaMetCount} ข้อ (${cnPresumptive.criteriaList.join(', ')}) → แนะนำให้ <strong>Hydroxocobalamin (Cyanokit)</strong> ทันที`
    : `<strong>เกณฑ์สงสัย ATLS 11th:</strong> เข้าเกณฑ์ ${cnPresumptive.criteriaMetCount}/5 ข้อ (ไฟไหม้ในที่ปิด + โคม่า/CPR + ช็อก + Lactate ≥8-10 + COHb >10%)`;

  // 7. ABA Referral Criteria
  const hasSpecialAreas = hasPaintedRegions && Object.keys(s.paintedRegions).some(
    (k) => SPECIAL_AREAS.includes(k) && s.paintedRegions[k] > 0,
  );
  const has3rdDeg = hasPaintedRegions && Object.values(s.paintedRegions).some((deg) => deg >= 3);
  const autoCriteria = {
    aba_tbsa10: resuscitativeTbsa >= 10,
    aba_special_areas: hasSpecialAreas,
    aba_full_thickness: has3rdDeg || Boolean(tbsaRes && tbsaRes.deg3Pct > 0),
    aba_electrical: isElectrical,
    aba_chemical: s.mechanism === 'chemical',
    aba_inhalation: inhalEval.recommendation !== 'OBSERVE',
    aba_pediatric: age < 15,
  };
  const abaItems = (BurnEngine.ABA_REFERRAL_CRITERIA || []).map((item, idx) => {
    const checked = s.abaManual[item.id] !== undefined
      ? Boolean(s.abaManual[item.id])
      : Boolean(autoCriteria[item.id]);
    return { ...item, idx, checked };
  });
  const abaCount = abaItems.filter((i) => i.checked).length;

  return {
    col, colName, lundBadge, modelColClass, regionPcts, refHead, refThigh, refLeg,
    resuscitativeTbsa, useDirectEntry, deg2Badge, deg3Badge, deg1Badge, showDeg31, severityClass,
    fluid, hasWeight, isHypo,
    first8hRate: hasWeight ? `${fluid.first8hHourlyRate} mL/hr` : '--',
    first8hOverLimit: hasWeight && fluid.first8hHourlyRate > rateLimit,
    total24h: hasWeight ? `${fluid.modifiedBrookeTotalMl.toLocaleString()} mL` : '--',
    first8hTarget: hasWeight ? `${fluid.first8hTargetMl.toLocaleString()} mL` : '--',
    next16hRate: hasWeight ? `${fluid.next16hHourlyRate} mL/hr` : '--',
    parklandFirst8hRate: hasWeight ? `${fluid.parklandFirst8hHourlyRate} mL/hr` : '--',
    parklandOverLimit: hasWeight && fluid.parklandFirst8hHourlyRate > rateLimit,
    limitLabel,
    parklandTotal: hasWeight ? `${fluid.parklandTotalMl.toLocaleString()} mL` : '--',
    parklandFirst8hTarget: hasWeight ? `${fluid.parklandFirst8hTargetMl.toLocaleString()} mL` : '--',
    parklandNext16hRate: hasWeight ? `${fluid.parklandNext16hHourlyRate} mL/hr` : '--',
    shockBolusVol: hasWeight && isHypo && titration.bolusTotalMl != null ? `${titration.bolusTotalMl.toLocaleString()} mL` : '--',
    prehospitalRate: `${fluid.prehospitalInitialRateMlHr} mL/hr`,
    guidelineCoeff: `${fluid.guidelineCoefficient} mL/kg/%`,
    pedsRate: `${fluid.pediatricMaintenance.hourlyRateMlHr} mL/hr`,
    lblTotal24h: isHypo ? 'ยอดรวม 24 ชม. (แผนกู้ชีพ)' : 'ยอดรวม 24 ชม.',
    lblFirst8hTarget: isHypo ? 'ยอด 8 ชม. แรก (รวม Bolus)' : 'ยอด 8 ชม. แรก (50%)',
    lblFirst8hRate,
    timeRemainingHtml, parklandTimeHtml, modifiedShockBadge, parklandShockBadge,
    targetUoText, titrationClass, titrationTitleHtml, titrationDescHtml, titrationPlain, currentRateText,
    isLargeTbsa, inhalStyle, inhalTitleHtml, inhalDescHtml, inhalTitlePlain,
    hboThresholdLabel: isPreg ? 'เกณฑ์ COHb ≥15% (หญิงตั้งครรภ์)' : 'เกณฑ์ COHb ≥25%',
    meetsCohbThresh, coClearance, coBadge, coResultHtml,
    cyanideDoseText, thiosulfateText, cnPresumptiveStyle, cnPresumptiveHtml,
    abaItems, abaCount,
  };
}

export function buildBurnEmrNote(s, v, mechLabel) {
  const ageStr = String(s.age ?? '').trim() || '--';
  const weightStr = String(s.weight ?? '').trim() || '--';
  const elapsedStr = String(s.elapsed ?? '').trim() || '--';
  const prehospitalStr = String(s.prehospital ?? '').trim() || '--';
  const cohbStr = String(s.cohb ?? '').trim() || '--';
  const lactateStr = String(s.lactate ?? '').trim() || '--';
  const weight = Number(s.weight);
  const hasValidWeight = Number.isFinite(weight) && weight > 0;
  const shockBolusNote = v.isHypo
    ? (hasValidWeight
      ? `\n- Resuscitation Shock Bolus: Warmed LR ${Math.round(weight * s.bolusMlKg).toLocaleString()} mL (${s.bolusMlKg} mL/kg) IV in 15-30 min`
      : '\n- Resuscitation Shock Bolus: กรุณาใส่น้ำหนักผู้ป่วย')
    : '';
  const pedsMaintenanceNote = (hasValidWeight && weight <= 30)
    ? `\n  * Pediatric Maintenance Fluid: D5LR ${v.pedsRate} (Holliday-Segar for <= 30 kg)`
    : '';
  return `[MNRH ED BURN RESUSCITATION NOTE]
  - Patient: Age ${ageStr} yo, Weight ${weightStr} kg
  - Burn Mechanism: ${mechLabel} | Time post-burn: ${elapsedStr} hours | Prehospital fluid: ${prehospitalStr} mL
  - Total Resuscitative %TBSA: ${v.resuscitativeTbsa.toFixed(1)}% (2nd & 3rd Degree, Lund & Browder age-adjusted)${shockBolusNote}
  - Fluid Resuscitation Plan:
    * EMS Initial Rate: ${v.prehospitalRate} (ATLS Table 8-3)
    * Modified Brooke / ATLS 11th (${v.guidelineCoeff}):
      - Total 24h: ${v.total24h}
      - 1st 8h / Catch-up Infusion Rate (formula estimate, not the active titration rate): ${v.first8hRate} (Warmed Lactated Ringer's)
      - Next 16h Infusion Rate: ${v.next16hRate}
    * Classic Parkland (4 mL/kg/%):
      - Total 24h: ${v.parklandTotal}
      - 1st 8h / Catch-up Infusion Rate (formula estimate): ${v.parklandFirst8hRate}
      - Next 16h Infusion Rate: ${v.parklandNext16hRate}${pedsMaintenanceNote}
    * Target Urine Output: ${v.targetUoText}
    * Current Infusion Rate: ${v.currentRateText}
    * Active Titration Plan: ${v.titrationPlain}
  - Toxicology & Airway:
    * Inhalation Risk: ${v.inhalTitlePlain}
    * Carbon Monoxide: COHb ${cohbStr === '--' ? '--' : `${cohbStr}%`} (${v.coBadge.text}) | Est. 100% O2 Clearance Time: ${v.coClearance}
    * Cyanide Antidotes: Cyanokit ${v.cyanideDoseText} | Alt: Na Thiosulfate 25% ${v.thiosulfateText} (Lactate ${lactateStr} mmol/L)
  - ABA 2023 Referral Criteria: ${v.abaCount}/10 ข้อ met`;
}
