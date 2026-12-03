/* eslint-disable */
// TB Calculator — ED MNRH: the page's original script, run on the React-rendered page.
// Listeners carry the page's AbortSignal and go when the page unmounts.


export function mount() {
  const ac = new AbortController();
  const { signal } = ac;
  // DOMContentLoaded work ran after the whole script; it still does.
  const readyQueue = [];
  const onReady = (fn) => { readyQueue.push(fn); };
  const ED_COMPONENTS = { injectNavBar() {} }; // the top bar is React's

  // Timers the page starts stop with it
  const timers = { interval: new Set(), timeout: new Set(), frame: new Set() };
  const setInterval = (fn, ms, ...a) => { const id = window.setInterval(fn, ms, ...a); timers.interval.add(id); return id; };
  const setTimeout = (fn, ms, ...a) => { const id = window.setTimeout(fn, ms, ...a); timers.timeout.add(id); return id; };
  const requestAnimationFrame = (fn) => { const id = window.requestAnimationFrame(fn); timers.frame.add(id); return id; };

  function setWeight(val) {
      const wInput = document.getElementById('tb-weight');
      const wSlider = document.getElementById('tb-weight-slider');
      wInput.value = val;
      wSlider.value = val;
      calculateTBDoses();
  }

  function adjustWeight(delta) {
      const wInput = document.getElementById('tb-weight');
      let current = parseFloat(wInput.value) || 0;
      let next = Math.min(150, Math.max(2, current + delta));
      setWeight(next);
  }

  function suggestTablets(dose, sizes) {
      let suggestions = [];
      sizes.sort((a,b) => b - a);
    
      // Try single size exact match or half-tablet
      for (let s of sizes) {
          let tabs = dose / s;
          if (tabs > 0 && (tabs % 0.5 === 0)) {
              suggestions.push(`${tabs} เม็ด (${s}mg)`);
          }
      }
    
      // Combination
      if (suggestions.length === 0) {
          let remaining = dose;
          let combo = [];
          for (let s of sizes) {
              if (remaining >= s) {
                  let count = Math.floor(remaining / s);
                  combo.push(`${count} เม็ด (${s}mg)`);
                  remaining = remaining % s;
              }
          }
          if (remaining === 0 && combo.length > 0) {
               suggestions.push(combo.join(" + "));
          }
      }
    
      if (suggestions.length > 0) {
          return `➔ ${suggestions.join(" หรือ ")}`;
      }
      return `➔ จัดขนาดให้ใกล้เคียง ${dose} mg`;
  }

  // Band tables list whole kg. Look them up by completed kg, so 35.5 kg stays in the 30-35 kg band
  // and no weight falls between two bands or rounds up into a heavier one.
  const WEIGHT_BANDS_DR = [[30,35],[36,45],[46,55],[56,70],[71,9999]];
  function getDrBandIndex(weight) {
      const kg = Math.floor(weight);
      return WEIGHT_BANDS_DR.findIndex(([lo,hi]) => kg >= lo && kg <= hi);
  }

  // Shorter Bdq regimen (CPG 2022 ตาราง 6.3)
  const SHORTER_REGIMEN_TABLE = {
      pto: { bands:[500,500,750,750,1000], unit:"mg/day (15-20 mg/kg)" },
      z:   { bands:[1000,1000,1500,1500,2000], unit:"mg/day (20-30 mg/kg)" },
      h:   { bands:[400,400,600,600,600], unit:"mg/day high-dose (10-15 mg/kg)" },
      e:   { bands:[800,800,1200,1200,1200], unit:"mg/day (15-25 mg/kg)" },
      lfx: { fixed:"750 mg/day (ไม่ใช้ weight-based)" },
      mfx: { fixed:"400 mg/day (ไม่ใช้ weight-based)" },
      cfz: { fixed:"100 mg/day (ไม่ใช้ weight-based)" },
      bdq: { fixed:"400 mg/day × 2 สัปดาห์ แล้ว 200 mg 3×/สัปดาห์ × 22 สัปดาห์" }
  };

  // Individualized Longer Regimen (CPG 2022 ตาราง 6.4-6.6)
  const MDR_DRUG_GROUPS = {
      lfx: {label:"Levofloxacin", group:"A"},
      mfx: {label:"Moxifloxacin", group:"A"},
      bdq: {label:"Bedaquiline", group:"A"},
      lzd: {label:"Linezolid", group:"A"},
      cfz: {label:"Clofazimine", group:"B"},
      cs:  {label:"Cycloserine/Terizidone", group:"B"},
      e:   {label:"Ethambutol", group:"C"},
      dlm: {label:"Delamanid", group:"C"},
      z:   {label:"Pyrazinamide", group:"C"},
      ipm: {label:"Imipenem-cilastatin/Meropenem", group:"C"},
      am:  {label:"Amikacin", group:"C"},
      eto: {label:"Ethionamide/Prothionamide", group:"C"},
      pas: {label:"PAS", group:"C"}
  };

  const MDR_DOSE_TABLE = {
      lfx:  {bands:[3,3,4,4,4], unit:"เม็ด (250mg)", max:"1.5g"},
      mfx:  {bands:[1,1,1,1,1], unit:"เม็ด (400mg, standard dose)", max:"400mg"},
      bdq:  {fixed:"4 เม็ด (100mg) วันละครั้ง ×2 สัปดาห์ แล้ว 2 เม็ด 3×/สัปดาห์ ×22 สัปดาห์", max:"400mg"},
      lzd:  {bands:[null,null,1,1,1], unit:"เม็ด (600mg)", max:"1.2g", note:"<15 ปี ใช้ตารางเด็กแยก"},
      cfz:  {bands:[1,1,1,1,1], unit:"เม็ด (100mg)", max:"100mg"},
      cs:   {bands:[2,2,3,3,3], unit:"แคปซูล (250mg)", max:"1g"},
      e:    {bands:[2,2,3,3,3], unit:"เม็ด (400mg)", max:"-"},
      dlm:  {fixed:"2 เม็ด (50mg) วันละ 2 ครั้ง", max:"200mg"},
      z:    {bands:[2,3,3,3,4], unit:"เม็ด (500mg)", max:"-"},
      am:   {bands:["2.5mL","3mL","3-4mL","4mL","4mL"], unit:"(500mg/2mL)", max:"1g"},
      eto:  {bands:[2,2,3,3,4], unit:"เม็ด (250mg)", max:"1g"},
      pas:  {bands:["1bd","1bd","1bd","1bd","1-1.5bd"], unit:"(4g/ซอง)", max:"12g"},
      ipm:  {fixed:"2 vials (1g+1g) bd — ต้องคู่กับ clavulanic acid, หรือ Meropenem 1 vial×3/วัน หรือ 2 vials bd", max:"-"}
  };

  function updateMdrLongerRegimen() {
      const weight = parseFloat(document.getElementById('tb-weight').value) || 0;
      const checked = [...document.querySelectorAll('.mdr-drug:checked')];
      const countA = checked.filter(c => MDR_DRUG_GROUPS[c.value].group === 'A').length;
      const countB = checked.filter(c => MDR_DRUG_GROUPS[c.value].group === 'B').length;
      const countC = checked.filter(c => MDR_DRUG_GROUPS[c.value].group === 'C').length;
      const ab = countA + countB;

      let status;
      if (ab >= 4) status = `A+B = ${ab} ตัว — ครบเกณฑ์ ไม่ต้องใช้ C`;
      else if (ab === 3) status = countC >= 1
          ? `A+B=3 + C=${countC} — ครบเกณฑ์`
          : `A+B=3 ต้องเพิ่ม Group C อีก 1-2 ตัว`;
      else if (ab === 2) status = countC >= 3
          ? `A+B=2 + C=${countC} — ครบเกณฑ์`
          : `A+B=2 ต้องเพิ่ม Group C อย่างน้อย 3 ตัว (ตอนนี้มี ${countC})`;
      else status = `ต้องเลือกยาอย่างน้อย 4 ตัวรวมกัน (Group A ควรมาก่อน)`;
    
      const statusEl = document.getElementById('mdr-rule-status');
      if (statusEl) statusEl.innerText = status;

      const bandIdx = getDrBandIndex(weight);
      let html = (weight > 0 && weight < 30) || bandIdx === -1
          ? "<p style='color:var(--clin-urgent);margin:8px 0;'>น้ำหนัก &lt; 30 kg — ใช้ตารางเด็กแยกต่างหาก ปรึกษาผู้เชี่ยวชาญ</p>"
          : (checked.length === 0
              ? "<p style='color:var(--color-muted);margin:8px 0;'>กรุณาเลือกยาด้านบนเพื่อแสดงขนาดยา</p>"
              : "<div class='clinical-table-wrapper'><table class='clinical-table'><thead><tr><th>ยา</th><th>ขนาด</th></tr></thead><tbody>");

      if (weight >= 30 && bandIdx !== -1 && checked.length > 0) {
          checked.forEach(cb => {
              const d = MDR_DOSE_TABLE[cb.value];
              const label = MDR_DRUG_GROUPS[cb.value].label;
              let doseText;
              if (d.fixed) {
                  doseText = d.fixed;
              } else {
                  const v = d.bands[bandIdx];
                  if (v === null) {
                      doseText = d.note || "ปรึกษาตารางเด็ก";
                  } else {
                      const maxStr = d.max !== "-" ? ` (max ${d.max})` : "";
                      doseText = `${v} ${d.unit}${maxStr}`;
                  }
              }
              const renal = document.getElementById('tb-renal').value;
              if (renal === 'ckd-severe') {
                  if (cb.value === 'z' || cb.value === 'e' || cb.value === 'lfx') {
                      doseText += ' <span class="dose-warn-badge">ปรับกิน 3 วัน/สัปดาห์ (เช่น จ-พ-ศ หรือหลังฟอกไต)</span>';
                  } else if (cb.value === 'am') {
                      doseText += ' <span class="dose-warn-badge">ปรับกิน 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)</span>';
                  }
              }
              html += `<tr><td class="drug-name-col">${label}</td><td class="dose-value">${doseText}</td></tr>`;
          });
          html += "</tbody></table></div>";
      }
      const outputEl = document.getElementById('mdr-dose-output');
      if (outputEl) outputEl.innerHTML = html;

      const warnEl = document.getElementById('inline-warn-mdr-longer');
      if (warnEl) {
          warnEl.innerHTML = getInlineRxWarning(checked.map(cb => cb.value));
      }
  }

  // Regimens for hepatitis / DILI (WHO Treatment of TB 4th ed. 2010, sections 8.3-8.4);
  // stop thresholds, re-challenge thresholds and order (H -> R -> Z, 1 week apart) from Thailand NTP 2021 p. 62.
  // Each drug key is dosed by hepDrugDose() inside calculateTBDoses.
  // rechallenge: which drugs the scenario still re-introduces. scope is the caveat shown over the
  // on-screen steps ('' = the general steps apply); hideSteps drops the steps when none apply.
  const RECHALLENGE_WHEN = 'AST/ALT < 2x ULN, total bilirubin < 1.5 mg/dL และอาการหายแล้ว';
  const HEP_REGIMENS = {
      'interim': { code: 'E + Lfx + S (หรือ Am)', drugs: ['e', 'lfx', 's', 'am'],
          duration: `ชั่วคราว จนกว่า ${RECHALLENGE_WHEN} แล้วเริ่มยาใหม่ทีละตัว (ไม่นับเป็นระยะการรักษา)`,
          rechallenge: { scope: '', note: `H → 1 สัปดาห์ → R → 1 สัปดาห์ → Z (เลี่ยง Z ถ้าเคยตัวเหลือง)` } },
      'no-z':    { code: '2HRE / 7HR', drugs: ['h', 'r', 'e'],
          duration: 'H + R + E 2 เดือน ต่อด้วย H + R 7 เดือน (รวม 9 เดือน)',
          rechallenge: { scope: 'Z เป็นสาเหตุ / เคยตัวเหลือง: ข้ามขั้นที่ 4 (ไม่เริ่ม Z) — re-challenge H แล้ว R',
                         note: `H → 1 สัปดาห์ → R; ไม่เริ่ม Z ซ้ำ` } },
      'no-h':    { code: '6-9 RZE', drugs: ['r', 'z', 'e'],
          duration: 'R + Z + E นาน 6-9 เดือน',
          rechallenge: { scope: 'H เป็นสาเหตุ: ข้ามขั้นที่ 2 (ไม่เริ่ม H ซ้ำ) — re-challenge R แล้ว Z; ถ้าเคยตัวเหลือง ไม่เริ่ม Z และใช้ 2HRE / 7HR ไม่ได้ (ไม่มี H) — ปรึกษาผู้เชี่ยวชาญ',
                         note: `R → 1 สัปดาห์ → Z (ถ้าเคยตัวเหลือง ไม่เริ่ม Z และใช้ 2HRE/7HR ไม่ได้ — ปรึกษาผู้เชี่ยวชาญ); ไม่เริ่ม H ซ้ำ (H เป็นสาเหตุ)` } },
      'no-r':    { code: '2HES / 10HE', drugs: ['h', 'e', 's', 'am'],
          duration: 'H + E + S 2 เดือน ต่อด้วย H + E 10 เดือน (รวม 12 เดือน)',
          rechallenge: { scope: 'R เป็นสาเหตุ: ข้ามขั้นที่ 3 และ 4 (ไม่เริ่ม R ซ้ำ; สูตร 2HES / 10HE ไม่มี Z) — re-challenge เฉพาะ H',
                         note: `H; ไม่เริ่ม R ซ้ำ (R เป็นสาเหตุ)` } },
      'no-hr':   { code: '18-24 SE + Lfx', drugs: ['s', 'am', 'e', 'lfx'],
          duration: 'S + E + Levofloxacin นาน 18-24 เดือน — ปรึกษาผู้เชี่ยวชาญ',
          rechallenge: { scope: 'สูตรนี้ไม่มี H และ R: ไม่ re-challenge H หรือ R — ให้ S/Am + E + Lfx จนครบ 18-24 เดือน และตรวจ LFT เป็นระยะ',
                         hideSteps: true, note: null } }
  };

  const RENAL_ADJUST_DRUGS = ['z', 'e', 'am', 'lfx']; // Lfx 750-1000 mg 3x/week (MSF TB guide, Appendix 12)
  const HEPATOTOXIC_DRUGS = ['h', 'r', 'z', 'eto', 'pto'];

  // skipLiver: the hepatitis box is itself the liver regimen, so it carries no "drug affects the liver" line.
  function getInlineRxWarning(drugKeysInRegimen, { skipLiver = false } = {}) {
      const renal = document.getElementById('tb-renal').value;
      const liver = skipLiver ? 'normal' : document.getElementById('tb-liver').value;
      let parts = [];
      if (renal === 'ckd-severe') {
          const affected = drugKeysInRegimen.filter(k => RENAL_ADJUST_DRUGS.includes(k));
          if (affected.length > 0) {
              const names = affected.map(k => k.toUpperCase()).join('/');
              parts.push(`ไตวายรุนแรง (CrCl &lt; 30 หรือฟอกไต): ${names} ในสูตรนี้ต้องปรับเป็น 3 วัน/สัปดาห์ (ขนาด mg/kg เท่าเดิม)`);
          }
      }
      if (liver === 'abnormal') {
          const affected = drugKeysInRegimen.filter(k => HEPATOTOXIC_DRUGS.includes(k));
          if (affected.length > 0) {
              const names = affected.map(k => k.toUpperCase()).join('/');
              parts.push(`ตับอักเสบ: ${names} ในสูตรนี้มีผลต่อตับ — ติดตาม AST/ALT ใกล้ชิด พิจารณาสูตรทางเลือกถ้าจำเป็น`);
          }
      }
      if (parts.length === 0) return '';
      return `<div class="inline-rx-warning" style="background:var(--clin-warn-bg);color:var(--clin-urgent-deep);padding:8px 12px;border-radius:6px;margin-bottom:10px;font-size:0.85em;line-height:1.5;">${parts.join('<br>')}</div>`;
  }

  let lastLiver = null; // liver function at the previous calculation, to undo the automatic hepatitis switch

  function calculateTBDoses() {
      const weight = parseFloat(document.getElementById('tb-weight').value) || 0;
      const patientType = document.getElementById('tb-patient-type').value;
      const isPediatric = patientType === 'pediatric';
      const renal = document.getElementById('tb-renal').value;
      const liver = document.getElementById('tb-liver').value;

      // Hepatitis replaces the standard regimen: the standard choice is disabled and the select moves to
      // the hepatitis regimen, so the screen never shows 2HRZE with a liver warning. Back to normal liver
      // function returns to the standard regimen. Other regimens (TPT, H-mono, MDR) keep their own boxes.
      const specialSel = document.getElementById('tb-special');
      specialSel.querySelector('option[value="none"]').disabled = liver === 'abnormal';
      if (liver === 'abnormal' && specialSel.value === 'none') specialSel.value = 'hepatitis';
      if (liver === 'normal' && lastLiver === 'abnormal' && specialSel.value === 'hepatitis') specialSel.value = 'none';
      lastLiver = liver;
      const special = specialSel.value;

      // Hide all result boxes first
      document.getElementById('result-adult').classList.remove('active');
      document.getElementById('result-pediatric').classList.remove('active');
      document.getElementById('result-tpt').classList.remove('active');
      document.getElementById('result-bpal').classList.remove('active');
      document.getElementById('result-mdr-shorter').classList.remove('active');
      document.getElementById('result-mdr-longer').classList.remove('active');
      document.getElementById('result-hmono').classList.remove('active');
      document.getElementById('result-hepatitis').classList.remove('active');

      const warningBox = document.getElementById('clinical-warning');
      warningBox.style.display = 'none';
      warningBox.innerHTML = '';

      let lfxDose = weight >= 50 ? 1000 : 750;
      if (isPediatric) lfxDose = Math.min(1500, Math.round(weight * 15));

      let hHighDose;
      if (weight >= 30) {
          const bandIdx = getDrBandIndex(weight);
          hHighDose = bandIdx !== -1 ? SHORTER_REGIMEN_TABLE.h.bands[bandIdx] : 600;
      } else {
          hHighDose = Math.round(weight * 12.5);
      }
      if (isPediatric) hHighDose = Math.min(600, Math.round(weight * 15));

      // Handle Warnings (stacked, non-exclusive)
      let warnings = [];
      if (special === 'h-mono') {
          warnings.push(`<strong>H-monoresistance:</strong> แนะนำใช้สูตร 6(H)RZELfx (Levofloxacin ${lfxDose} mg/day)`);
      }
      if (special === 'mdr-longer' && document.querySelector('.mdr-drug[value="am"]:checked') && renal === 'ckd-severe') {
          warnings.push(`<strong>Amikacin + ไตวายรุนแรง (CrCl &lt; 30):</strong> ยามีพิษต่อไตสูง ต้องปรับความถี่เป็น 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต) หรือพิจารณาหลีกเลี่ยง (อ้างอิงหลักการทั่วไป ควรปรึกษาเภสัชกร/ผู้เชี่ยวชาญก่อนใช้)`);
      }
      if (renal === 'ckd-severe') {
          warnings.push(`<strong>ไตวายรุนแรง (CrCl &lt; 30 หรือฟอกไต):</strong> ปรับลดยา Z และ E เป็น <strong>3 วัน/สัปดาห์</strong> (ขนาด mg/kg เท่าเดิม — ถ้าฟอกไตให้กินหลังฟอกไต, ถ้าไม่ได้ฟอกไตให้กินตามตารางปกติเช่น จ-พ-ศ) ส่วน H และ R ให้ขนาดเดิมทุกวัน`);
      }
      if (liver === 'abnormal' && special !== 'hepatitis') {
          warnings.push(`<strong>ตับอักเสบ:</strong> หลีกเลี่ยงยาทำลายตับ (H, R, Z) หากเอนไซม์ตับสูงกว่า 3 เท่า ควรพิจารณาสูตรปราศจากยาทำลายตับ (เช่น SE Lfx)`);
      }

      if (warnings.length > 0) {
          warningBox.style.display = 'block';
          warningBox.innerHTML = warnings.join('<div style="margin:8px 0;border-top:1px solid var(--clin-warn-tint);"></div>');
      } else {
          warningBox.style.display = 'none';
          warningBox.innerHTML = '';
      }

      // Calculate Adult (Thailand CPG 2018 Table 3.1 & CPG 2022 Table 5.1)
      let hDose, rDose, zDose, eDose, fdc4Tabs, fdc2Tabs;
      if (weight < 35) {
          hDose = Math.round(weight * 5);
          rDose = Math.round(weight * 10);
          zDose = Math.round(weight * 25);
          eDose = Math.round(weight * 15);
          fdc4Tabs = "คำนวณยาเดี่ยวตามน้ำหนักตัว (< 35 kg)";
          fdc2Tabs = "คำนวณยาเดี่ยวตามน้ำหนักตัว (< 35 kg)";
      } else if (weight <= 49) {
          hDose = 300; rDose = 450; zDose = 1000; eDose = 800;
          fdc4Tabs = "≈3 เม็ด วันละครั้ง";
          fdc2Tabs = "≈3 เม็ด (ชนิด 75/150) หรือ 1.5 เม็ด (150/300)";
      } else if (weight <= 69) {
          hDose = 300; rDose = 600; zDose = 1500; eDose = 1000;
          fdc4Tabs = "≈4 เม็ด วันละครั้ง";
          fdc2Tabs = "≈2 เม็ด (ชนิด 150/300)";
      } else {
          hDose = 300; rDose = 600; zDose = 2000; eDose = 1200;
          fdc4Tabs = "คำนวณยาเดี่ยวตามน้ำหนักตัว (≥ 70 kg) — ค่าอ้างอิง H300/R600/Z2000/E1200";
          fdc2Tabs = "คำนวณยาเดี่ยวตามน้ำหนักตัว (≥ 70 kg)";
      }
      if (renal === 'ckd-severe' && weight >= 35) {
          fdc4Tabs += "\nไตวายรุนแรง: ไม่แนะนำ FDC (ต้องใช้ยาเดี่ยวเพื่อปรับ Z/E เป็น 3 วัน/สัปดาห์)";
      }

      // Renal: Z and E by mg/kg, three days a week (NTP 2021 Table 5.9: Z 20-30, E 15-20 mg/kg). The daily band
      // doses do not fit: 800 mg of E at 35 kg is 22.9 mg/kg. Screen and note share these numbers.
      if (renal === 'ckd-severe') {
          zDose = Math.min(2000, Math.round(weight * 25));
          eDose = Math.min(1200, Math.round(weight * 15));
      }

      // Calculate Ranges for Adult (mg/kg)
      let hMinA = Math.min(300, Math.round(weight * 4)), hMaxA = Math.min(300, Math.round(weight * 6));
      let rMinA = Math.min(600, Math.round(weight * 8)), rMaxA = Math.min(600, Math.round(weight * 12));
      let zMinA = Math.min(2000, Math.round(weight * 20)), zMaxA = Math.min(2000, Math.round(weight * 30));
      let eMinA = Math.min(1200, Math.round(weight * 15)), eMaxA = Math.min(1200, Math.round(weight * 20));

      // Populate Adult & Child Dose Warn Badges
      const shortWarnText = 'ปรับกิน 3 วัน/สัปดาห์ (เช่น จ-พ-ศ หรือหลังฟอกไต)';
      const adultZWarn = document.getElementById('adult-z-warn');
      const adultEWarn = document.getElementById('adult-e-warn');
      const childZWarn = document.getElementById('child-z-warn');
      const childEWarn = document.getElementById('child-e-warn');
      const hmonoZWarn = document.getElementById('hmono-z-warn');
      const hmonoEWarn = document.getElementById('hmono-e-warn');

      if (renal === 'ckd-severe') {
          if (adultZWarn) { adultZWarn.innerText = shortWarnText; adultZWarn.style.display = 'inline-block'; }
          if (adultEWarn) { adultEWarn.innerText = shortWarnText; adultEWarn.style.display = 'inline-block'; }
          if (childZWarn) { childZWarn.innerText = shortWarnText; childZWarn.style.display = 'inline-block'; }
          if (childEWarn) { childEWarn.innerText = shortWarnText; childEWarn.style.display = 'inline-block'; }
          if (hmonoZWarn) { hmonoZWarn.innerText = shortWarnText; hmonoZWarn.style.display = 'inline-block'; }
          if (hmonoEWarn) { hmonoEWarn.innerText = shortWarnText; hmonoEWarn.style.display = 'inline-block'; }
      } else {
          if (adultZWarn) { adultZWarn.innerText = ''; adultZWarn.style.display = 'none'; }
          if (adultEWarn) { adultEWarn.innerText = ''; adultEWarn.style.display = 'none'; }
          if (childZWarn) { childZWarn.innerText = ''; childZWarn.style.display = 'none'; }
          if (childEWarn) { childEWarn.innerText = ''; childEWarn.style.display = 'none'; }
          if (hmonoZWarn) { hmonoZWarn.innerText = ''; hmonoZWarn.style.display = 'none'; }
          if (hmonoEWarn) { hmonoEWarn.innerText = ''; hmonoEWarn.style.display = 'none'; }
      }

      const zFreqStr = renal === 'ckd-severe' ? 'mg (3 วัน/สัปดาห์)' : 'mg/day';
      const eFreqStr = renal === 'ckd-severe' ? 'mg (3 วัน/สัปดาห์)' : 'mg/day';

      document.getElementById('adult-h-val').innerText = `${hDose} mg/day`;
      document.getElementById('adult-h-range').innerText = `(Range: ${hMinA} - ${hMaxA} mg)`;
      document.getElementById('adult-r-val').innerText = `${rDose} mg/day`;
      document.getElementById('adult-r-range').innerText = `(Range: ${rMinA} - ${rMaxA} mg)`;
      document.getElementById('adult-z-val').innerText = `${zDose} ${zFreqStr}`;
      document.getElementById('adult-z-range').innerText = `(Range: ${zMinA} - ${zMaxA} mg)`;
      document.getElementById('adult-e-val').innerText = `${eDose} ${eFreqStr}`;
      document.getElementById('adult-e-range').innerText = `(Range: ${eMinA} - ${eMaxA} mg)`;
    
      document.getElementById('adult-h-tabs').innerText = suggestTablets(hDose, [300, 100]);
      document.getElementById('adult-r-tabs').innerText = suggestTablets(rDose, [600, 450, 300, 150]);
      document.getElementById('adult-z-tabs').innerText = suggestTablets(zDose, [1000, 500, 400]);
      document.getElementById('adult-e-tabs').innerText = suggestTablets(eDose, [500, 400]);
    
      document.getElementById('fdc-4-val').innerText = fdc4Tabs;
      document.getElementById('fdc-2-val').innerText = fdc2Tabs;

      // Calculate Pediatric
      let cH = Math.min(300, Math.round(weight * 10));
      let cR = Math.min(600, Math.round(weight * 15));
      let cZ = Math.min(2000, Math.round(weight * 35));
      let cE = Math.min(1200, Math.round(weight * 20));
    
      let hMinC = Math.min(300, Math.round(weight * 10)), hMaxC = Math.min(300, Math.round(weight * 15));
      let rMinC = Math.min(600, Math.round(weight * 10)), rMaxC = Math.min(600, Math.round(weight * 20));
      let zMinC = Math.min(2000, Math.round(weight * 30)), zMaxC = Math.min(2000, Math.round(weight * 40));
      let eMinC = Math.min(1200, Math.round(weight * 15)), eMaxC = Math.min(1200, Math.round(weight * 25));

      document.getElementById('child-h-val').innerText = `${cH} mg/day`;
      document.getElementById('child-h-range').innerText = `(Range: ${hMinC} - ${hMaxC} mg)`;
      document.getElementById('child-h-syrup-val').innerText = `${(cH / 10).toFixed(1)} mL/day`;
    
      document.getElementById('child-r-val').innerText = `${cR} mg/day`;
      document.getElementById('child-r-range').innerText = `(Range: ${rMinC} - ${rMaxC} mg)`;
      document.getElementById('child-z-val').innerText = `${cZ} ${zFreqStr}`;
      document.getElementById('child-z-range').innerText = `(Range: ${zMinC} - ${zMaxC} mg)`;
      document.getElementById('child-e-val').innerText = `${cE} ${eFreqStr}`;
      document.getElementById('child-e-range').innerText = `(Range: ${eMinC} - ${eMaxC} mg)`;

      const bandKg = Math.floor(weight); // completed kg, as in getDrBandIndex
      let rhzVal = "";
      let rhVal = "";
      if (bandKg >= 4 && bandKg <= 7) { rhzVal = "1 เม็ด"; rhVal = "1 เม็ด"; }
      else if (bandKg >= 8 && bandKg <= 11) { rhzVal = "2 เม็ด"; rhVal = "2 เม็ด"; }
      else if (bandKg >= 12 && bandKg <= 15) { rhzVal = "3 เม็ด"; rhVal = "3 เม็ด"; }
      else if (bandKg >= 16 && bandKg <= 24) { rhzVal = "4 เม็ด"; rhVal = "4 เม็ด"; }
      else { 
          rhzVal = weight < 4 ? "ยาน้ำ" : "ใช้สูตรผู้ใหญ่"; 
          rhVal = weight < 4 ? "ยาน้ำ" : "ใช้สูตรผู้ใหญ่"; 
      }
    
      document.getElementById('child-rhz-val').innerText = rhzVal.includes("เม็ด") ? `${rhzVal} วันละครั้ง` : rhzVal;
      document.getElementById('child-rh-val').innerText = rhVal.includes("เม็ด") ? `${rhVal} วันละครั้ง` : rhVal;

      // Populate H-mono Table
      const activeR = isPediatric ? cR : rDose;
      const activeZ = isPediatric ? cZ : zDose;
      const activeE = isPediatric ? cE : eDose;

      document.getElementById('hmono-r-val').innerText = `${activeR} mg/day`;
      document.getElementById('hmono-r-tabs').innerText = suggestTablets(activeR, [600, 450, 300, 150]);
      document.getElementById('hmono-z-val').innerText = `${activeZ} ${zFreqStr}`;
      document.getElementById('hmono-z-tabs').innerText = suggestTablets(activeZ, [1000, 500, 400]);
      document.getElementById('hmono-e-val').innerText = `${activeE} ${eFreqStr}`;
      document.getElementById('hmono-e-tabs').innerText = suggestTablets(activeE, [500, 400]);
      document.getElementById('hmono-lfx-val').innerText = `${lfxDose} ${zFreqStr}`;
      document.getElementById('hmono-lfx-tabs').innerText = suggestTablets(lfxDose, [500, 250]);
      document.getElementById('hmono-h-val').innerText = `${hHighDose} mg/day`;
      document.getElementById('hmono-h-tabs').innerText = suggestTablets(hHighDose, [300, 100]);

      // Hepatitis / DILI regimens: same weight-based H/R/Z/E as the standard regimen, single drugs only
      // (no FDC, since every adult FDC carries the drugs being withheld).
      const activeH = isPediatric ? cH : hDose;
      const sDose = Math.min(1000, Math.round(weight * 15)); // Streptomycin 15 mg/kg, max 1 g
      const sDoseElderly = Math.min(750, Math.round(weight * 10)); // age > 59: 10 mg/kg, max 750 mg
      const amDose = Math.min(1000, Math.round(weight * 15)); // Amikacin 15 mg/kg, max 1 g
      // CKD-severe covers CrCl < 30 without dialysis too, so the post-dialysis timing is conditional.
      const injFreq = renal === 'ckd-severe' ? '2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)' : 'IM/IV วันละครั้ง';
      // rx: the recommended dose the calculated mg comes from, shown under the drug name
      // (the same mg/kg the standard adult and pediatric tables print).
      const hepDrugDose = {
          h:   { name: 'Isoniazid (H)', mg: activeH, freq: 'mg/day', tabs: suggestTablets(activeH, [300, 100]),
                 rx: isPediatric ? '10 (10-15) mg/kg/day • max 300 mg' : '5 (4-6) mg/kg/day • max 300 mg' },
          r:   { name: 'Rifampicin (R)', mg: activeR, freq: 'mg/day', tabs: suggestTablets(activeR, [600, 450, 300, 150]),
                 rx: isPediatric ? '15 (10-20) mg/kg/day • max 600 mg' : '10 (8-12) mg/kg/day • max 600 mg' },
          z:   { name: 'Pyrazinamide (Z)', mg: activeZ, freq: zFreqStr, tabs: suggestTablets(activeZ, [1000, 500, 400]),
                 rx: isPediatric ? '35 (30-40) mg/kg/day • max 2,000 mg' : '25 (20-30) mg/kg/day • max 2,000 mg' },
          e:   { name: 'Ethambutol (E)', mg: activeE, freq: eFreqStr, tabs: suggestTablets(activeE, [500, 400]),
                 rx: isPediatric ? '20 (15-25) mg/kg/day • max 1,200 mg' : '15 (15-20) mg/kg/day • max 1,200 mg' },
          lfx: { name: 'Levofloxacin (Lfx)', mg: lfxDose, freq: zFreqStr, tabs: suggestTablets(lfxDose, [500, 250]),
                 rx: isPediatric ? '15 mg/kg/day • max 1,500 mg' : '< 50 kg: 750 mg/day • ≥ 50 kg: 1,000 mg/day' },
          s:   { name: 'Streptomycin (S)', mg: sDose, freq: `mg ${injFreq}`,
                 tabs: `ฉีด IM — อายุ > 59 ปี ลดเป็น ${sDoseElderly} mg (10 mg/kg, max 750 mg)`,
                 rx: '15 (12-18) mg/kg/day • max 1 g' },
          am:  { name: 'หรือ Amikacin (Am)', mg: amDose, freq: `mg ${injFreq}`,
                 tabs: 'ใช้แทน Streptomycin (ไม่ให้ร่วมกัน) — ตรวจการได้ยินและ creatinine',
                 rx: '15 (15-20) mg/kg/day • max 1 g' }
      };
      const hepKey = document.getElementById('tb-hep-regimen').value;
      const hepRegimen = HEP_REGIMENS[hepKey] || HEP_REGIMENS['interim'];
      document.getElementById('hep-regimen-summary').textContent = `${hepRegimen.code} — ${hepRegimen.duration}`;
      const rechallengeScope = document.getElementById('hep-rechallenge-scope');
      rechallengeScope.textContent = hepRegimen.rechallenge.scope;
      rechallengeScope.style.display = hepRegimen.rechallenge.scope ? '' : 'none';
      document.getElementById('hep-rechallenge-steps').style.display = hepRegimen.rechallenge.hideSteps ? 'none' : '';
      const hepRows = hepRegimen.drugs.map(k => {
          const d = hepDrugDose[k];
          return `<tr data-drug="${k}"><td class="drug-name-col">${d.name}<small>${d.rx}</small></td><td class="dose-value">${d.mg} ${d.freq}</td><td class="dose-value">${d.tabs}</td></tr>`;
      }).join('');
      document.getElementById('hep-dose-output').innerHTML =
          `<div class="clinical-table-wrapper"><table class="clinical-table"><thead><tr><th>ยา</th><th>ขนาดยา</th><th>คำแนะนำจำนวนเม็ด / หมายเหตุ</th></tr></thead><tbody>${hepRows}</tbody></table></div>`;

      // Calculate TPT (CPG 2022 Table 9.2)
      let tpt3hpH = null, tpt3hpRpt = null; // null: below the lightest 3HP band (child 10 kg, adult 30 kg)
      if (isPediatric) {
          if (bandKg >= 10 && bandKg <= 15) { tpt3hpH = 300; tpt3hpRpt = 300; }
          else if (bandKg >= 16 && bandKg <= 23) { tpt3hpH = 500; tpt3hpRpt = 450; }
          else if (bandKg >= 24 && bandKg <= 30) { tpt3hpH = 600; tpt3hpRpt = 600; }
          else if (bandKg > 30) { tpt3hpH = 700; tpt3hpRpt = 750; }
      } else if (weight >= 30) {
          tpt3hpH = 900; tpt3hpRpt = 900;
      }
    
      // NTP 2021 Table 9.2 splits children at age 10: H 10 / R 15 mg/kg below, H 5 / R 10 mg/kg from 10 years.
      const oldH = Math.min(300, Math.round(weight * 5)), oldR = Math.min(600, Math.round(weight * 10));
      const tptDose = (young, old, adult) => isPediatric ? `อายุ < 10 ปี: ${young} | อายุ ≥ 10 ปี: ${old}` : adult;
      const no3hp = `ไม่มีขนาด 3HP สำหรับน้ำหนัก < ${isPediatric ? 10 : 30} kg — ปรึกษาผู้เชี่ยวชาญ`;
      document.getElementById('tpt-3hp-val').innerText = tpt3hpH === null ? no3hp : `H ${tpt3hpH} mg + Rpt ${tpt3hpRpt} mg`;
      document.getElementById('tpt-1hp-val').innerText = `H 300 mg + Rpt 600 mg${isPediatric ? ' (เฉพาะอายุ ≥ 13 ปี)' : ''}`;
      document.getElementById('tpt-4r-val').innerText = `Rifampicin ${tptDose(`${cR} mg`, `${oldR} mg`, `${rDose} mg`)}`;
      document.getElementById('tpt-3hr-val').innerText = tptDose(`H ${cH} mg + R ${cR} mg`, `H ${oldH} mg + R ${oldR} mg`, `H ${hDose} mg + R ${rDose} mg`);
      document.getElementById('tpt-6h-val').innerText = `Isoniazid ${tptDose(`${cH} mg`, `${oldH} mg`, `${hDose} mg`)}`;

      // Populate Inline Warnings for active result boxes
      document.getElementById('inline-warn-adult').innerHTML = getInlineRxWarning(['h','r','z','e']);
      document.getElementById('inline-warn-pediatric').innerHTML = getInlineRxWarning(['h','r','z','e']);
      document.getElementById('inline-warn-tpt').innerHTML = getInlineRxWarning(['h']);
      document.getElementById('inline-warn-mdr-shorter').innerHTML = getInlineRxWarning(['pto','z','h','e','lfx','mfx','cfz','bdq']);
      document.getElementById('inline-warn-hmono').innerHTML = getInlineRxWarning(['r','z','e','lfx','h']);
      document.getElementById('inline-warn-hepatitis').innerHTML = getInlineRxWarning(hepRegimen.drugs.filter(k => k !== 'am'), { skipLiver: true }); // Am frequency sits in its own dose cell

      // Display Logic
      if (special === 'tpt') {
          document.getElementById('result-tpt').classList.add('active');
      } else if (special === 'h-mono') {
          document.getElementById('result-hmono').classList.add('active');
      } else if (special === 'hepatitis') {
          document.getElementById('result-hepatitis').classList.add('active');
      } else if (special === 'mdr-bpal') {
          document.getElementById('result-bpal').classList.add('active');
      } else if (special === 'mdr-shorter') {
          document.getElementById('result-mdr-shorter').classList.add('active');
          const bandIdx = getDrBandIndex(weight);
          if (weight < 30 || bandIdx === -1) {
              document.getElementById('mdr-shorter-output').innerHTML =
                  "<p style='color:var(--clin-urgent);margin:8px 0;'>น้ำหนัก &lt; 30 kg — ปรึกษาผู้เชี่ยวชาญ</p>";
          } else {
              let rows = "";
              const labels = {
                  pto: "Prothionamide/Ethionamide",
                  z: "Pyrazinamide",
                  h: "Isoniazid (high-dose)",
                  e: "Ethambutol",
                  lfx: "Levofloxacin",
                  mfx: "Moxifloxacin",
                  cfz: "Clofazimine",
                  bdq: "Bedaquiline"
              };
              Object.keys(SHORTER_REGIMEN_TABLE).forEach(key => {
                  const d = SHORTER_REGIMEN_TABLE[key];
                  const label = labels[key] || key;
                  let val = d.fixed || `${d.bands[bandIdx]} ${d.unit}`;
                  if (key === 'lfx' && renal === 'ckd-severe') {
                      val = '750 mg (3 วัน/สัปดาห์)';
                  }
                  if ((key === 'z' || key === 'e') && renal === 'ckd-severe') {
                      val = `${d.bands[bandIdx]} mg (3 วัน/สัปดาห์) <span class="dose-warn-badge">ปรับกิน 3 วัน/สัปดาห์ (เช่น จ-พ-ศ หรือหลังฟอกไต)</span>`;
                  }
                  rows += `<tr><td class="drug-name-col">${label}</td><td class="dose-value">${val}</td></tr>`;
              });
              document.getElementById('mdr-shorter-output').innerHTML =
                  `<div class="clinical-table-wrapper"><table class="clinical-table"><thead><tr><th>ยา</th><th>ขนาด</th></tr></thead><tbody>${rows}</tbody></table></div>
                   <div style="background:var(--clin-warn-bg);color:var(--clin-urgent-deep);padding:8px 12px;margin-top:8px;border-radius:6px;font-size:0.9em;">ใช้เฉพาะผู้ป่วยที่เข้าเกณฑ์ shorter all-oral Bdq regimen แล้วเท่านั้น (CPG 2022 แผนภูมิ 6.1) — ยืนยันเกณฑ์กับผู้เชี่ยวชาญก่อนใช้</div>`;
          }
      } else if (special === 'mdr-longer') {
          document.getElementById('result-mdr-longer').classList.add('active');
          updateMdrLongerRegimen();
      } else if (isPediatric) {
          document.getElementById('result-pediatric').classList.add('active');
      } else {
          document.getElementById('result-adult').classList.add('active');
      }

      // Build Note
      // The MDR tables keep their weight-band mg; renal impairment changes only their frequency.
      let rxNote = `[TB RX NOTE - CPG 2022]\n`;
      rxNote += `Patient: BW ${weight} kg | Category: ${isPediatric ? 'Pediatric (<15 yrs)' : 'Adult (≥15 yrs)'} | Renal: ${renal} | Liver: ${liver}\n`;
    
      const stripArrow = (str) => str.replace('➔ ', '');

      if (special === 'tpt') {
          rxNote += `Preventive Regimen (TPT):\n`;
          rxNote += tpt3hpH === null ? `- ${no3hp}\n` : `- 3HP: H ${tpt3hpH}mg + Rpt ${tpt3hpRpt}mg qWK x12\n`;
      } else if (special === 'h-mono') {
          const zTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
          const eTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
          rxNote += `H-monoresistance Regimen [6(H)RZELfx x 6 เดือน]:\n`;
          rxNote += `- RIF (${activeR}mg): ${stripArrow(suggestTablets(activeR, [600, 450, 300, 150]))}\n`;
          rxNote += `- PZA (${activeZ}mg)${zTag}: ${stripArrow(suggestTablets(activeZ, [1000, 500, 400]))}\n`;
          rxNote += `- EMB (${activeE}mg)${eTag}: ${stripArrow(suggestTablets(activeE, [500, 400]))}\n`;
          rxNote += `- Levofloxacin (${lfxDose}mg)${zTag}: ${stripArrow(suggestTablets(lfxDose, [500, 250]))}\n`;
          rxNote += `- High-dose INH (พิจารณาใช้กรณี Low-level INH resistance): ${hHighDose} mg/day\n`;
      } else if (special === 'hepatitis') {
          rxNote += `Hepatitis / DILI Regimen [${hepRegimen.code}]: ${hepRegimen.duration}\n`;
          hepRegimen.drugs.forEach(k => {
              const d = hepDrugDose[k];
              rxNote += `- ${d.name}: ${d.mg} ${d.freq} [${d.rx}] (${stripArrow(d.tabs)})\n`;
          });
          rxNote += hepRegimen.rechallenge.note
              ? `- Re-challenge เมื่อ ${RECHALLENGE_WHEN}: ${hepRegimen.rechallenge.note}; ขนาดปกติตั้งแต่แรก; ตรวจ AST/ALT และ total bilirubin ภายใน 1 สัปดาห์หลังเพิ่มยาแต่ละตัว ถ้ากลับสูงตามเกณฑ์ให้หยุดยาตัวนั้นและห้ามใช้อีก; ห้าม re-challenge ถ้าเป็น fulminant hepatitis\n`
              : `- ${hepRegimen.rechallenge.scope}\n`;
      } else if (special === 'mdr-bpal') {
          rxNote += `MDR/RR-TB BPaL / BPaLM (WHO 2025/2026 6-Month Regimen):\n`;
          rxNote += `- Bedaquiline: 400 mg OD x 2 wks, then 200 mg 3x/wk\n`;
          rxNote += `- Pretomanid: 200 mg OD\n`;
          rxNote += `- Linezolid: 600 mg OD (adjust to 300 mg if side effects)\n`;
          rxNote += `- Moxifloxacin: 400 mg OD (เฉพาะ BPaLM)\n`;
      } else if (special === 'mdr-shorter') {
          if (weight < 30) {
              rxNote += `MDR/RR-TB Shorter All-Oral Bdq Regimen:\n`;
              rxNote += `- น้ำหนัก < 30 kg: ใช้ตารางเด็ก ปรึกษาผู้เชี่ยวชาญ\n`;
          } else {
              const bandIdx = getDrBandIndex(weight);
              const zTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
              const eTag = renal === 'ckd-severe' ? ' [3 วัน/สัปดาห์]' : '';
              rxNote += `MDR/RR-TB Shorter All-Oral Bdq Regimen:\n`;
              rxNote += `- Bdq: 400mg/d x2wk, 200mg 3x/wk x22wk\n`;
              rxNote += `- Lfx: 750mg${zTag || '/d'} | Mfx: 400mg/d | Cfz: 100mg/d\n`;
              rxNote += `- Pto: ${SHORTER_REGIMEN_TABLE.pto.bands[bandIdx]}mg/d\n`;
              rxNote += `- PZA: ${SHORTER_REGIMEN_TABLE.z.bands[bandIdx]}mg/d${zTag}\n`;
              rxNote += `- INH (high-dose): ${SHORTER_REGIMEN_TABLE.h.bands[bandIdx]}mg/d\n`;
              rxNote += `- EMB: ${SHORTER_REGIMEN_TABLE.e.bands[bandIdx]}mg/d${eTag}\n`;
          }
      } else if (special === 'mdr-longer') {
          rxNote += `MDR/RR-TB Individualized Longer Regimen:\n`;
          const checked = [...document.querySelectorAll('.mdr-drug:checked')];
          if (checked.length === 0) {
              rxNote += `- ยังไม่ได้เลือกตัวยา\n`;
          } else if (weight < 30) {
              rxNote += `- น้ำหนัก < 30 kg: ใช้ตารางเด็ก ปรึกษาผู้เชี่ยวชาญ\n`;
          } else {
              const bandIdx = getDrBandIndex(weight);
              checked.forEach(cb => {
                  const d = MDR_DOSE_TABLE[cb.value];
                  const label = MDR_DRUG_GROUPS[cb.value].label;
                  let doseText = d.fixed ? d.fixed : (d.bands[bandIdx] === null ? (d.note || "ปรึกษาตารางเด็ก") : `${d.bands[bandIdx]} ${d.unit}`);
                  if (['z', 'e', 'am', 'lfx'].includes(cb.value) && renal === 'ckd-severe') {
                      doseText += ' [3 วัน/สัปดาห์]';
                  }
                  rxNote += `- ${label}: ${doseText}\n`;
              });
          }
      } else if (renal === 'ckd-severe') {
          const rH = isPediatric ? cH : hDose;
          const rR = isPediatric ? cR : rDose;
          const rZ = isPediatric ? cZ : zDose;
          const rE = isPediatric ? cE : eDose;
          rxNote += `Regimen (Renal Adjustment CrCl < 30):\n`;
          rxNote += `- INH (${rH}mg) OD: ${stripArrow(suggestTablets(rH, [300, 100]))}\n`;
          rxNote += `- RIF (${rR}mg) OD: ${stripArrow(suggestTablets(rR, [600, 450, 300, 150]))}\n`;
          rxNote += `- PZA (${rZ}mg) 3 วัน/สัปดาห์: ${stripArrow(suggestTablets(rZ, [1000, 500, 400]))}\n`;
          rxNote += `- EMB (${rE}mg) 3 วัน/สัปดาห์: ${stripArrow(suggestTablets(rE, [500, 400]))}\n`;
      } else if (isPediatric) {
          rxNote += `Pediatric Regimen (2HRZE / 4HR):\n`;
          rxNote += `- INH: ${cH} mg/day (${(cH/10).toFixed(1)} mL of 10mg/mL syrup)\n`;
          rxNote += `- RIF: ${cR} mg/day [ ${stripArrow(suggestTablets(cR, [600, 450, 300, 150]))} ]\n`;
          rxNote += `- PZA: ${cZ} mg/day [ ${stripArrow(suggestTablets(cZ, [1000, 500, 400]))} ]\n`;
          rxNote += `- EMB: ${cE} mg/day [ ${stripArrow(suggestTablets(cE, [500, 400]))} ]\n`;
          if (rhzVal.includes("เม็ด")) {
              rxNote += `- 3-FDC Child: ${rhzVal} | 2-FDC Child: ${rhVal}\n`;
          }
      } else {
          rxNote += `Adult Regimen (2HRZE / 4HR):\n`;
          rxNote += `- 4-FDC: ${fdc4Tabs} PO OD\n`;
          rxNote += `- 2-FDC: ${fdc2Tabs} PO OD\n`;
          rxNote += `หรือยาเดี่ยว (Single Drugs):\n`;
          rxNote += `  • INH (${hDose}mg): ${stripArrow(suggestTablets(hDose, [300, 100]))}\n`;
          rxNote += `  • RIF (${rDose}mg): ${stripArrow(suggestTablets(rDose, [600, 450, 300, 150]))}\n`;
          rxNote += `  • PZA (${zDose}mg): ${stripArrow(suggestTablets(zDose, [1000, 500, 400]))}\n`;
          rxNote += `  • EMB (${eDose}mg): ${stripArrow(suggestTablets(eDose, [500, 400]))}\n`;
      }

      // Universal Renal & Liver Notes Append (for special regimens & overall clinical safety)
      if (special !== 'none' && special !== 'tpt' && renal === 'ckd-severe') {
          rxNote += `⚠️ หมายเหตุปรับยาตามภาวะไต (CrCl < 30 หรือฟอกไต): ปรับยา Z, E และ Lfx เป็น 3 วัน/สัปดาห์ (ขนาด mg/kg เท่าเดิม)\n`;
      }
      if (special === 'mdr-longer' && document.querySelector('.mdr-drug[value="am"]:checked') && renal === 'ckd-severe') {
          rxNote += `⚠️ Amikacin (Nephrotoxic): ไตวายรุนแรง ปรับเป็น 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต) (ควรปรึกษาเภสัชกร)\n`;
      }
      if (liver === 'abnormal' && special !== 'hepatitis') {
          rxNote += `⚠️ หมายเหตุภาวะตับ: เอนไซม์ตับสูง >3x หลีกเลี่ยงยาทำลายตับ (H, R, Z)\n`;
      }

      const noteEl = document.getElementById('clinical-note-text');
      if (noteEl) {
          noteEl.textContent = rxNote;
          noteEl.innerText = rxNote;
      }
  }

  function copyPrescriptionNote() {
      const noteText = document.getElementById('clinical-note-text').textContent || document.getElementById('clinical-note-text').innerText;
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(noteText).then(() => {
          const toast = document.getElementById('toast');
          toast.style.display = 'block';
          setTimeout(() => toast.style.display = 'none', 2500);
      }).catch(() => {});
  }

  const weightInput = document.getElementById('tb-weight');
  const weightSlider = document.getElementById('tb-weight-slider');
  weightInput.addEventListener('input', (e) => { weightSlider.value = e.target.value; calculateTBDoses(); }, { signal });
  weightSlider.addEventListener('input', (e) => { weightInput.value = e.target.value; calculateTBDoses(); }, { signal });

  document.querySelectorAll('input:not(#tb-weight):not(#tb-weight-slider), select').forEach(el => {
      el.addEventListener('input', calculateTBDoses, { signal });
      el.addEventListener('change', calculateTBDoses, { signal });
  });

  document.querySelectorAll('.mdr-drug').forEach(cb => {
      cb.addEventListener('change', () => {
          updateMdrLongerRegimen();
          calculateTBDoses();
      }, { signal });
  });

  onReady(() => {
      if (typeof ED_COMPONENTS !== 'undefined' && ED_COMPONENTS.injectNavBar) {
          ED_COMPONENTS.injectNavBar(undefined, '../docs/logo-top-bar.png', 'TB Weight-Based Dosing Calculator — CPG การรักษาวัณโรค พ.ศ. 2561 & 2565 (2022)', 'TB Dose Calc CPG 2022');
      }
      calculateTBDoses();
  });
  readyQueue.forEach((fn) => fn());

  // Page functions stay reachable as globals, as on the static page (console, tests)
  const exposed = { setWeight, adjustWeight, suggestTablets, getDrBandIndex, updateMdrLongerRegimen, getInlineRxWarning, calculateTBDoses, copyPrescriptionNote };
  Object.assign(window, exposed);

  const handlers = {
    h0(event) { event.preventDefault(); },
    h1(event) { adjustWeight(-1); },
    h2(event) { adjustWeight(1); },
    h3(event) { setWeight(25); },
    h4(event) { setWeight(35); },
    h5(event) { setWeight(50); },
    h6(event) { setWeight(70); },
    h7(event) { copyPrescriptionNote(); }
  };
  return {
    handlers,
    cleanup() {
      ac.abort();
      timers.interval.forEach((id) => window.clearInterval(id));
      timers.timeout.forEach((id) => window.clearTimeout(id));
      timers.frame.forEach((id) => window.cancelAnimationFrame(id));
      Object.keys(exposed).forEach((k) => { if (window[k] === exposed[k]) delete window[k]; });
    },
  };
}
