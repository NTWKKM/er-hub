/* eslint-disable */
// Antimicrobial Renal Dosing (Stanford) — ED MNRH: the page's original script, run on the React-rendered page.
// Listeners carry the page's AbortSignal and go when the page unmounts.
import { ABX_ENGINE } from '../../../engines/abx-engine.js';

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

  // Patient Calculation State
  let patientState = {
      sex: 'M',
      rrt: 'none',
      weightBasis: 'auto',
      calc: null
  };

  // Active Indication Filter: 'all' or specific protocol key (e.g. 'cap', 'meningitis_ca')
  let activeIndication = 'all';

  // Currently selected active drug for detailed prescription note
  let activeRxDrugId = null;

  // Search Filter String
  let currentSearchQuery = '';

  // Discordant Only Filter
  let filterDiscordantOnly = false;

  // Initialization
  onReady(() => {
      // Inject Standard Top Navigation Bar if components loaded
      if (typeof ED_COMPONENTS !== 'undefined' && typeof ED_COMPONENTS.injectNavBar === 'function') {
          ED_COMPONENTS.injectNavBar(
              '../index.html',
              '../docs/logo-top-bar.png',
              'Antimicrobial Renal Dosing Guide (CrCl & eGFR) — Prototype, Stanford Antimicrobial Safety Protocol (2026)',
              'Abx Renal Dosing'
          );
      }

      if (typeof ABX_ENGINE === 'undefined') {
          console.error("ABX_ENGINE failed to load.");
          showToast("Warning: Dosing engine offline");
          return;
      }

      // Wire input events
      const inputs = ['in-age', 'in-weight', 'in-height', 'in-scr'];
      inputs.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
              el.addEventListener('input', calculateAll, { signal });
              el.addEventListener('change', calculateAll, { signal });
          }
      });

      // Initial calculation run
      calculateAll();
  });

  // Toggle Module 1 Collapsible Body
  function toggleRenalModule() {
      const body = document.getElementById('renal-module-body');
      const btn = document.getElementById('btn-toggle-renal');
      const summaryBar = document.querySelector('.renal-summary-bar');
      const icon = document.getElementById('renal-toggle-icon');
      const text = document.getElementById('renal-toggle-text');
      if (!body) return;
      const isCollapsed = body.classList.contains('collapsed');
      if (isCollapsed) {
          body.classList.remove('collapsed');
          if (btn) btn.setAttribute('aria-expanded', 'true');
          if (summaryBar) summaryBar.setAttribute('aria-expanded', 'true');
          if (icon) icon.textContent = '▲';
          if (text) text.textContent = '▲ ย่อข้อมูลผู้ป่วย';
      } else {
          body.classList.add('collapsed');
          if (btn) btn.setAttribute('aria-expanded', 'false');
          if (summaryBar) summaryBar.setAttribute('aria-expanded', 'false');
          if (icon) icon.textContent = '▼';
          if (text) text.textContent = 'ปรับข้อมูลผู้ป่วย';
      }
  }

  // Numeric Stepper Helper
  function stepVal(id, delta, min, max, precision = 0) {
      const el = document.getElementById(id);
      if (!el) return;
      let current = parseFloat(el.value) || 0;
      let next = current + delta;
      if (min !== undefined && next < min) next = min;
      if (max !== undefined && next > max) next = max;
      el.value = precision > 0 ? next.toFixed(precision) : Math.round(next);
      calculateAll();
  }

  // Toggle Sex
  function setSex(s) {
      patientState.sex = s;
      document.getElementById('btn-sex-m').classList.toggle('active', s === 'M');
      document.getElementById('btn-sex-f').classList.toggle('active', s === 'F');
      calculateAll();
  }

  // Toggle Renal Replacement (RRT)
  function setRRT(r) {
      patientState.rrt = r;
      document.getElementById('btn-rrt-none').classList.toggle('active', r === 'none');
      document.getElementById('btn-rrt-hd').classList.toggle('active', r === 'hd');
      document.getElementById('btn-rrt-crrt').classList.toggle('active', r === 'crrt');
      calculateAll();
  }

  // Toggle Weight Calculation Basis
  function setWeightBasis(basis) {
      patientState.weightBasis = basis;
      document.getElementById('btn-wt-auto').classList.toggle('active', basis === 'auto');
      document.getElementById('btn-wt-tbw').classList.toggle('active', basis === 'TBW');
      document.getElementById('btn-wt-ibw').classList.toggle('active', basis === 'IBW');
      document.getElementById('btn-wt-abw').classList.toggle('active', basis === 'ABW');
      calculateAll();
  }

  // Switch View Mode ('table' vs 'cards')
  function setViewMode(mode) {
      const btnTable = document.getElementById('btn-view-table');
      const btnCards = document.getElementById('btn-view-cards');
      const tableWrap = document.getElementById('abx-table-container');
      const cardsWrap = document.getElementById('abx-cards-container');

      if (mode === 'table') {
          btnTable.classList.add('active');
          btnCards.classList.remove('active');
          tableWrap.style.display = 'block';
          cardsWrap.style.display = 'none';
      } else {
          btnCards.classList.add('active');
          btnTable.classList.remove('active');
          tableWrap.style.display = 'none';
          cardsWrap.style.display = 'flex';
      }
  }

  // Search Filter
  function handleSearch(val) {
      currentSearchQuery = (val || '').trim().toLowerCase();
      renderDualAbxTable();
      renderAntibioticCards();
  }

  // Toggle Discordant Only Filter
  function toggleDiscordantFilter() {
      filterDiscordantOnly = !filterDiscordantOnly;
      const btn = document.getElementById('btn-filter-discordant');
      btn.classList.toggle('active', filterDiscordantOnly);
      renderDualAbxTable();
      renderAntibioticCards();
  }

  // Filter by Disease Protocol Chips
  function selectIndicationFilter(indKey) {
      activeIndication = indKey;
      const chips = [
          { id: 'chip-all', key: 'all' },
          { id: 'chip-meningitis', key: 'meningitis_ca' },
          { id: 'chip-cap', key: 'cap' },
          { id: 'chip-hap_vap', key: 'hap_vap' },
          { id: 'chip-uti_pyelo', key: 'uti_pyelo' },
          { id: 'chip-intra_abdominal', key: 'intra_abdominal' },
          { id: 'chip-skin_soft_tissue', key: 'skin_soft_tissue' },
          { id: 'chip-sepsis_unknown', key: 'sepsis_unknown' }
      ];
      chips.forEach(c => {
          const el = document.getElementById(c.id);
          if (el) el.classList.toggle('active', c.key === indKey);
      });

      const badge = document.getElementById('active-indication-badge');
      const guidanceBox = document.getElementById('indication-guidance-box');
      const guidanceBody = document.getElementById('guidance-body');

      if (indKey === 'all') {
          badge.textContent = 'All Antimicrobials';
          guidanceBox.style.display = 'none';
          activeRxDrugId = null;
      } else {
          const indObj = ABX_ENGINE.DISEASE_PROTOCOLS[indKey];
          if (indObj) {
              badge.textContent = indObj.name;
              guidanceBody.textContent = indObj.clinicalGuidance || indObj.notes;
              guidanceBox.style.display = 'block';

              const allowedDrugs = (indObj.primaryDrugs || []).concat(indObj.altDrugs || []);
              if (!allowedDrugs.includes(activeRxDrugId)) {
                  activeRxDrugId = null;
              }
          }
      }

      renderDualAbxTable();
      renderAntibioticCards();
      updatePrescriptionPreview();
  }

  // Main Calculation Engine Dispatcher
  function calculateAll() {
      if (typeof ABX_ENGINE === 'undefined') return;

      const valMsg = document.getElementById('patient-validation-msg');
      const ageEl = document.getElementById('in-age');
      const weightEl = document.getElementById('in-weight');
      const heightEl = document.getElementById('in-height');
      const scrEl = document.getElementById('in-scr');

      const rawAge = ageEl ? ageEl.value.trim() : '';
      const rawWeight = weightEl ? weightEl.value.trim() : '';
      const rawHeight = heightEl ? heightEl.value.trim() : '';
      const rawScr = scrEl ? scrEl.value.trim() : '';

      const age = parseFloat(rawAge);
      const weight = parseFloat(rawWeight);
      const height = parseFloat(rawHeight);
      const scr = parseFloat(rawScr);

      const isAgeValid = rawAge !== '' && !isNaN(age) && Number.isFinite(age) && age >= 1 && age <= 120;
      const isWeightValid = rawWeight !== '' && !isNaN(weight) && Number.isFinite(weight) && weight >= 20 && weight <= 300;
      const isHeightValid = rawHeight !== '' && !isNaN(height) && Number.isFinite(height) && height >= 80 && height <= 250;
      const isScrValid = rawScr !== '' && !isNaN(scr) && Number.isFinite(scr) && scr >= 0.1 && scr <= 30.0;

      if (!isAgeValid || !isWeightValid || !isHeightValid || !isScrValid) {
          if (valMsg) {
              let errs = [];
              if (!isAgeValid) errs.push('Age (1-120 yr)');
              if (!isWeightValid) errs.push('Weight (20-300 kg)');
              if (!isHeightValid) errs.push('Height (80-250 cm)');
              if (!isScrValid) errs.push('SCr (0.1-30.0 mg/dL)');
              valMsg.textContent = `Invalid clinical inputs: Please verify ${errs.join(', ')}.`;
              valMsg.style.display = 'block';
          }

          patientState.calc = null;
          updateSummaryBar(null, null, null, null, null, null, null);
          renderClearanceCards(null, null);
          renderWeightRationale(null, null, null, null, null);
          renderDiscordanceBanner(null, null, null, null);
          renderDualAbxTable();
          renderAntibioticCards();
          updatePrescriptionPreview();
          return;
      }

      if (valMsg) valMsg.style.display = 'none';

      const ptPayload = {
          age,
          sex: patientState.sex,
          weightKg: weight,
          heightCm: height,
          scr,
          rrt: patientState.rrt,
          isHD: patientState.rrt === 'hd',
          isCRRT: patientState.rrt === 'crrt',
          weightType: patientState.weightBasis
      };

      // Cockcroft-Gault CrCl
      const crclRes = ABX_ENGINE.calcCrCl(ptPayload, patientState.weightBasis);
      // CKD-EPI 2021 eGFR
      const egfrVal = ABX_ENGINE.calcEGFR_CKD_EPI_2021(scr, age, patientState.sex);

      // BSA & Absolute GFR
      const bsa = ABX_ENGINE.calcBSA(weight, height);
      const absGfr = (egfrVal != null && bsa) ? ABX_ENGINE.calcAbsoluteGFR(egfrVal, bsa) : null;
      const bmi = ABX_ENGINE.calcBMI(weight, height);
      const ibw = ABX_ENGINE.calcIBW(height, patientState.sex);
      const abw = (ibw && weight) ? ABX_ENGINE.calcABW(weight, ibw) : null;

      patientState.calc = {
          crclRes,
          crcl: crclRes ? crclRes.crcl : null,
          egfr: egfrVal,
          absGfr,
          bsa,
          bmi,
          ibw,
          abw,
          weightUsed: crclRes ? crclRes.weightUsed : weight,
          weightType: crclRes ? crclRes.weightType : 'TBW'
      };

      // Update Summary Bar in Collapsed Module 1 Header
      updateSummaryBar(age, weight, height, scr, crclRes, egfrVal, bsa);

      // Render Output Cards
      renderClearanceCards(crclRes, egfrVal);
      renderWeightRationale(bmi, ibw, abw, weight, crclRes);
      renderDiscordanceBanner(crclRes?.crcl, egfrVal, absGfr, bsa);
      renderDualAbxTable();
      renderAntibioticCards();
      updatePrescriptionPreview();
  }

  // Update Live Summary Bar in Module 1 (Always Visible)
  function updateSummaryBar(age, weight, height, scr, crclRes, egfrVal, bsa) {
      const sumPt = document.getElementById('summary-pt-info');
      const sumCrcl = document.getElementById('summary-crcl-val');
      const sumEgfr = document.getElementById('summary-egfr-val');
      const sumDisc = document.getElementById('summary-disc-badge');

      if (!age || !weight || isNaN(age) || isNaN(weight)) {
          if (sumCrcl) sumCrcl.textContent = '--';
          if (sumEgfr) sumEgfr.textContent = '--';
          if (sumDisc) sumDisc.style.display = 'none';
          return;
      }

      if (sumPt) {
          const sexText = patientState.sex === 'M' ? 'ชาย' : 'หญิง';
          const rrtText = patientState.rrt === 'hd' ? ', HD' : (patientState.rrt === 'crrt' ? ', CRRT' : '');
          sumPt.textContent = `${sexText} ${age} ปี, ${weight} kg, ${height} cm, SCr ${scr} mg/dL${rrtText}`;
      }

      if (sumCrcl) {
          if (patientState.rrt === 'hd') sumCrcl.textContent = 'IHD';
          else if (patientState.rrt === 'crrt') sumCrcl.textContent = 'CRRT';
          else sumCrcl.textContent = (crclRes && crclRes.crcl != null && !isNaN(crclRes.crcl)) ? crclRes.crcl.toFixed(1) : '--';
      }

      if (sumEgfr) {
          sumEgfr.textContent = (egfrVal != null && !isNaN(egfrVal)) ? egfrVal.toFixed(1) : '--';
      }

      if (sumDisc) {
          const isDisc = (patientState.rrt === 'none' && crclRes?.crcl && egfrVal && typeof ABX_ENGINE !== 'undefined' && ABX_ENGINE.evaluateDiscordance(crclRes.crcl, egfrVal, bsa)?.isDiscordant);
          sumDisc.style.display = isDisc ? 'inline-flex' : 'none';
      }
  }

  // Render Clearance Cards (CrCl vs eGFR)
  function renderClearanceCards(crclRes, egfrVal) {
      const outCrcl = document.getElementById('out-crcl');
      const badgeCrcl = document.getElementById('badge-crcl-tier');
      const outEgfr = document.getElementById('out-egfr');
      const badgeEgfr = document.getElementById('badge-egfr-tier');

      if (patientState.rrt === 'hd') {
          outCrcl.textContent = 'IHD';
          badgeCrcl.textContent = 'HEMODIALYSIS';
          badgeCrcl.className = 'tier-badge tier-purple';
      } else if (patientState.rrt === 'crrt') {
          outCrcl.textContent = 'CRRT';
          badgeCrcl.textContent = 'CONTINUOUS RRT';
          badgeCrcl.className = 'tier-badge tier-teal';
      } else if (crclRes && crclRes.crcl != null && !isNaN(crclRes.crcl) && Number.isFinite(crclRes.crcl) && crclRes.crcl >= 0) {
          const c = crclRes.crcl;
          outCrcl.textContent = c.toFixed(1);
          if (c >= 50) {
              badgeCrcl.textContent = 'Tier ≥ 50 (Mild/Normal)';
              badgeCrcl.className = 'tier-badge tier-green';
          } else if (c >= 30) {
              badgeCrcl.textContent = 'Tier 30-49 (Moderate)';
              badgeCrcl.className = 'tier-badge tier-amber';
          } else if (c >= 10) {
              badgeCrcl.textContent = 'Tier 10-29 (Severe)';
              badgeCrcl.className = 'tier-badge tier-orange';
          } else {
              badgeCrcl.textContent = 'Tier < 10 (End Stage)';
              badgeCrcl.className = 'tier-badge tier-red';
          }
      } else {
          outCrcl.textContent = '--';
          badgeCrcl.textContent = 'Renal Function Required';
          badgeCrcl.className = 'tier-badge tier-amber';
      }

      // eGFR Rendering
      if (egfrVal != null && !isNaN(egfrVal) && Number.isFinite(egfrVal) && egfrVal >= 0) {
          outEgfr.textContent = egfrVal.toFixed(1);
          if (egfrVal >= 90) {
              badgeEgfr.textContent = 'G1 Normal (≥90)';
              badgeEgfr.className = 'tier-badge tier-green';
          } else if (egfrVal >= 60) {
              badgeEgfr.textContent = 'G2 Mild (60-89)';
              badgeEgfr.className = 'tier-badge tier-green';
          } else if (egfrVal >= 45) {
              badgeEgfr.textContent = 'G3a Mild-Mod (45-59)';
              badgeEgfr.className = 'tier-badge tier-amber';
          } else if (egfrVal >= 30) {
              badgeEgfr.textContent = 'G3b Mod-Sev (30-44)';
              badgeEgfr.className = 'tier-badge tier-orange';
          } else if (egfrVal >= 15) {
              badgeEgfr.textContent = 'G4 Severe (15-29)';
              badgeEgfr.className = 'tier-badge tier-red';
          } else {
              badgeEgfr.textContent = 'G5 Failure (<15)';
              badgeEgfr.className = 'tier-badge tier-red';
          }
      } else {
          outEgfr.textContent = '--';
          badgeEgfr.textContent = '--';
          badgeEgfr.className = 'tier-badge tier-teal';
      }
  }

  // Render Weight Strategy & Anthropometric Indicators
  function renderWeightRationale(bmi, ibw, abw, tbw, crclRes) {
      const outType = document.getElementById('out-weight-type');
      const outUsed = document.getElementById('out-weight-used');
      const outDesc = document.getElementById('out-weight-rationale');
      const outBmi = document.getElementById('out-bmi');
      const outIbw = document.getElementById('out-ibw');
      const outAbw = document.getElementById('out-abw');
      const outBsa = document.getElementById('out-bsa');
      const outAbsGfr = document.getElementById('out-absgfr');

      if (outBmi) outBmi.textContent = (bmi != null && !isNaN(bmi)) ? bmi.toFixed(1) : '--';
      if (outIbw) outIbw.textContent = (ibw != null && !isNaN(ibw)) ? ibw.toFixed(1) : '--';
      if (outAbw) outAbw.textContent = (abw != null && !isNaN(abw)) ? abw.toFixed(1) : '--';
      if (outBsa) outBsa.textContent = patientState.calc?.bsa ? patientState.calc.bsa.toFixed(2) + ' m²' : '--';
      if (outAbsGfr) outAbsGfr.textContent = patientState.calc?.absGfr ? patientState.calc.absGfr.toFixed(1) : '--';

      const type = crclRes ? crclRes.weightType : 'TBW';
      const w = crclRes ? crclRes.weightUsed : tbw;

      if (outType) outType.textContent = type;
      if (outUsed) outUsed.textContent = (w != null && !isNaN(w) && Number.isFinite(w)) ? w.toFixed(1) : '--';

      if (!outDesc) return;
      if (w == null || isNaN(w)) {
          outDesc.textContent = 'Enter patient weight and parameters to evaluate dosing strategy.';
          return;
      }

      if (type === 'ABW') {
          outDesc.textContent = `Patient is clinically obese (BMI ${bmi ? bmi.toFixed(1) : '--'} ≥ 30 or TBW > 120% IBW). 40% Adjusted Body Weight (IBW + 0.4 × [TBW - IBW]) is selected to prevent medication overdosing while maintaining therapeutic efficacy.`;
      } else if (type === 'TBW' && ibw && tbw < ibw) {
          outDesc.textContent = `Patient actual weight (${tbw.toFixed(1)} kg) is less than Ideal Body Weight (${ibw.toFixed(1)} kg). Using Total Body Weight (TBW) prevents overestimating renal clearance in underweight/cachectic patients.`;
      } else if (type === 'IBW') {
          outDesc.textContent = `Normal weight tier. Using Devine Ideal Body Weight (${ibw ? ibw.toFixed(1) : '--'} kg) per standard Cockcroft-Gault clinical protocol.`;
      } else {
          outDesc.textContent = `Using standard body weight calculation (${type}).`;
      }
  }

  // Render Discordance Alert Banner
  function renderDiscordanceBanner(crcl, egfr, absGfr, bsa) {
      const banner = document.getElementById('discordance-banner');
      const title = document.getElementById('discordance-heading');
      const text = document.getElementById('discordance-text');

      if (patientState.rrt !== 'none') {
          banner.className = 'discordance-banner';
          banner.style.display = 'none';
          return;
      }

      if (!crcl || !egfr) {
          banner.style.display = 'none';
          return;
      }

      const disc = ABX_ENGINE.evaluateDiscordance(crcl, egfr, bsa);
      if (disc && disc.isDiscordant) {
          banner.className = 'discordance-banner active-discordant';
          banner.style.display = 'block';
          title.textContent = 'Clearance Tier Discordance Detected (CrCl vs eGFR)';
          text.innerHTML = `
              Cockcroft-Gault CrCl (<strong>${crcl.toFixed(1)} mL/min</strong> [${disc.tierCrCl}]) and eGFR (<strong>${egfr.toFixed(1)} mL/min/1.73m²</strong> [${disc.tierEGFR}]) place this patient into <strong>DIFFERENT dosage adjustment tiers</strong>.<br>
              <strong>Clinical Action:</strong> For narrow therapeutic index antibiotics (e.g. <em>Vancomycin, Aminoglycosides</em>), use the more conservative (lower clearance) tier to prevent accumulation/toxicity. For beta-lactams in septic shock, administer full loading dose to avoid underdosing.
          `;
      } else {
          banner.className = 'discordance-banner concordant';
          banner.style.display = 'block';
          title.textContent = '✓ Clearance Estimates Concordant';
          text.textContent = 'Cockcroft-Gault CrCl and CKD-EPI 2021 eGFR align in the same dosage tier. Renal dosing adjustments are consistent.';
      }
  }

  // ======================================================================
  // DUAL CLEARANCE DRUG TABLE RENDERER (7-Column Full-Width Minimal)
  // ======================================================================
  function renderDualAbxTable() {
      const tbody = document.getElementById('abx-table-body');
      if (!tbody) return;
      tbody.innerHTML = '';

      let drugList = getFilteredDrugList();

      const patientRenalStatus = getRenalStatus();

      let discordantCount = 0;

      drugList.forEach(item => {
          const drug = item.drug;
          const dual = (typeof ABX_ENGINE.calculateDualDose === 'function')
              ? ABX_ENGINE.calculateDualDose(drug.id, patientRenalStatus, activeIndication !== 'all' ? activeIndication : null)
              : null;

          const isDisc = dual ? dual.isDoseDiscordant : false;
          if (isDisc) discordantCount++;

          // Filter out if discordant only is active and drug is concordant
          if (filterDiscordantOnly && !isDisc) return;

          const tr = document.createElement('tr');
          if (isDisc) tr.classList.add('row-discordant');
          if (activeRxDrugId === drug.id) tr.classList.add('row-selected');

          // CrCl Dose representation
          const crclDoseStr = dual?.doseCrCl ? `${dual.doseCrCl.recommendedDose} ${dual.doseCrCl.interval}` : '--';
          // eGFR Dose representation
          const egfrDoseStr = dual?.doseEGFR ? `${dual.doseEGFR.recommendedDose} ${dual.doseEGFR.interval}` : '--';

          // Feature pearls (loading, infusion, dialysis)
          let pearls = [];
          if (drug.id === 'vancomycin') pearls.push('Load 25-30 mg/kg TBW');
          if (drug.id === 'pip_tazo') pearls.push('Extended 4h; Sepsis 4.5g load');
          if (drug.id === 'cefepime') pearls.push('Extended 4h; CIN risk');
          if (drug.id === 'meropenem') pearls.push('Extended 3h; Avoid valproate');
          if (drug.id === 'colistin') pearls.push('Load 300 mg CBA (9 MU)');
          if (drug.renalTiers?.hd?.postHD) pearls.push(`HD: ${drug.renalTiers.hd.postHD}`);

          const pearlsHtml = pearls.length > 0
              ? pearls.map(p => `<span style="display:block; font-size:0.75rem; color:var(--text-muted); margin-bottom:2px;">${p}</span>`).join('')
              : `<span style="font-size:0.75rem; color:var(--text-muted);">Standard administration</span>`;

          tr.innerHTML = `
              <td>
                  <div style="display:flex; align-items:baseline; gap:6px; flex-wrap:wrap;">
                      <strong style="color:var(--text-main); font-size:0.92rem;">${drug.name}</strong>
                      <span style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${drug.route || 'IV'}</span>
                  </div>
                  <div style="display:flex; align-items:center; gap:6px; margin-top:2px;">
                      <span class="badge-class" style="font-size:0.7rem; padding:1px 6px;">${drug.class}</span>
                      ${item.role ? `<span style="font-size:0.7rem; font-weight:800; color:var(--brand-green-dark);">${item.role}</span>` : ''}
                  </div>
              </td>
              <td style="font-size:0.82rem; color:var(--text-muted); white-space:nowrap;">${drug.stdDose}</td>
              <td>
                  <span class="dose-pill-crcl ${isDisc ? 'dose-pill-discordant' : ''}">${crclDoseStr}</span>
                  <div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Tier: ${dual?.tierCrCl || '--'}</div>
              </td>
              <td>
                  <span class="dose-pill-egfr ${isDisc ? 'dose-pill-discordant' : ''}">${egfrDoseStr}</span>
                  <div style="font-size:0.68rem; color:var(--text-muted); margin-top:2px;">Tier: ${dual?.tierEGFR || '--'}</div>
              </td>
              <td>
                  ${isDisc
                      ? `<span class="status-badge-discordant" title="${dual.discordanceAdvice}">ต่างกัน (Discordant)</span>`
                      : dual?.doseCrCl ? `<span class="status-badge-concordant">✓ สอดคล้อง</span>` : 'ต้องมีค่าไต'
                  }
              </td>
              <td style="line-height:1.35; max-width:280px;">${pearlsHtml}</td>
              <td style="text-align:right; white-space:nowrap;">
                  <button type="button" class="btn-table-action primary" onclick="selectAndCopyDrug('${drug.id}')" title="Select for Prescription Note">
                      สั่งยานี้
                  </button>
                  <button type="button" class="btn-table-action" onclick="openTierModal('${drug.id}')" title="View Stanford 6-Tier Adjustment Table">
                      ตาราง 6 ระดับ
                  </button>
              </td>
          `;

          tbody.appendChild(tr);
      });

      const countEl = document.getElementById('discordant-count');
      if (countEl) countEl.textContent = discordantCount;

      const badgeEl = document.getElementById('table-count-badge');
      if (badgeEl) badgeEl.textContent = `${drugList.length} รายการ`;
  }

  // Global Keyboard Shortcuts (Escape to close modal per modern web accessibility)
  window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
          closeTierModal();
      }
  }, { signal });

  // The renal status every dose on the page is worked out from. RRT travels with it: on dialysis the
  // tier is hd or crrt whatever the calculated clearance.
  function getRenalStatus() {
      return {
          rrt: patientState.rrt,
          isHD: patientState.rrt === 'hd',
          isCRRT: patientState.rrt === 'crrt',
          crcl: patientState.calc?.crcl,
          egfr: patientState.calc?.egfr,
          absGfr: patientState.calc?.absGfr,
          bsa: patientState.calc?.bsa
      };
  }

  // Helper to retrieve filtered drug list
  function getFilteredDrugList() {
      let list;
      const renalStatusForFilter = getRenalStatus();

      if (activeIndication === 'all') {
          list = Object.values(ABX_ENGINE.STANFORD_ABX_DB).map(d => ({
              drug: d,
              role: null,
              calculated: ABX_ENGINE.calculateDose(d.id, renalStatusForFilter, null)
          }));
      } else {
          list = ABX_ENGINE.filterByIndication(activeIndication, renalStatusForFilter)
              .map(item => ({ drug: item.drugInfo, role: item.role, calculated: item.calculated }));
      }

      if (currentSearchQuery) {
          list = list.filter(item => {
              const name = (item.drug.name || '').toLowerCase();
              const dClass = (item.drug.class || '').toLowerCase();
              const id = (item.drug.id || '').toLowerCase();
              return name.includes(currentSearchQuery) || dClass.includes(currentSearchQuery) || id.includes(currentSearchQuery);
          });
      }

      return list;
  }

  // Render Dynamic Antibiotic Cards (Detailed Card View)
  function renderAntibioticCards() {
      const container = document.getElementById('abx-cards-container');
      if (!container) return;
      container.innerHTML = '';

      let drugList = getFilteredDrugList();

      const currentTier = ABX_ENGINE.getRenalTier(patientState.calc?.crcl, patientState.rrt === 'hd', patientState.rrt === 'crrt');

      drugList.forEach(item => {
          const drug = item.drug;
          const dCalc = item.calculated;

          const card = document.createElement('article');
          card.className = 'abx-card';
          card.id = `abx-card-${drug.id}`;

          // Feature tags (loading dose, extended infusion, post-HD)
          let featureTagsHtml = '';
          if (drug.id === 'vancomycin') {
              featureTagsHtml += `<span class="feature-tag feature-tag-load">Load: 25-30 mg/kg TBW</span>`;
              featureTagsHtml += `<span class="feature-tag feature-tag-extended">Infuse &le; 1000 mg/hr</span>`;
          } else if (drug.id === 'pip_tazo') {
              featureTagsHtml += `<span class="feature-tag feature-tag-load">Sepsis Load: 4.5g / 30min</span>`;
              featureTagsHtml += `<span class="feature-tag feature-tag-extended">4-Hour Extended Infusion</span>`;
          } else if (drug.id === 'cefepime') {
              featureTagsHtml += `<span class="feature-tag feature-tag-extended">3-4h Extended Infusion</span>`;
          } else if (drug.id === 'meropenem') {
              featureTagsHtml += `<span class="feature-tag feature-tag-extended">3-Hour Extended Infusion</span>`;
          } else if (drug.id === 'colistin') {
              featureTagsHtml += `<span class="feature-tag feature-tag-load">Load: 300 mg CBA (9 MU)</span>`;
          }

          if (drug.renalTiers?.hd?.postHD) {
              featureTagsHtml += `<span class="feature-tag feature-tag-dialysis">Dialysis: ${drug.renalTiers.hd.postHD}</span>`;
          }

          const recDose = dCalc ? dCalc.recommendedDose : 'Renal data required';
          const recInterval = dCalc ? dCalc.interval : '';
          const recInfusion = dCalc ? dCalc.infusion : '--';

          // 6-Tier Table rows
          const tiers = drug.renalTiers || {};
          const tierKeys = [
              { k: 'crcl_gt_50', label: 'CrCl > 50 mL/min (Mild/Normal)' },
              { k: 'crcl_30_50', label: 'CrCl 30–50 mL/min (Moderate)' },
              { k: 'crcl_10_29', label: 'CrCl 10–29 mL/min (Severe)' },
              { k: 'crcl_lt_10', label: 'CrCl < 10 mL/min (End Stage)' },
              { k: 'hd', label: 'Hemodialysis (IHD / HD)' },
              { k: 'crrt', label: 'Continuous RRT (CRRT)' }
          ];

          let tierRowsHtml = tierKeys.map(tk => {
              const td = tiers[tk.k] || { dose: '--', freq: '--', infusion: '--' };
              const isActive = (currentTier === tk.k);
              return `
                  <tr class="${isActive ? 'active-tier' : ''}">
                      <td>${tk.label}</td>
                      <td><strong>${td.dose}</strong></td>
                      <td>${td.freq}</td>
                      <td>${td.infusion || 'IV'}</td>
                      <td>${td.postHD ? `<em>Post-HD: ${td.postHD}</em>` : (td.notes || '-')}</td>
                  </tr>
              `;
          }).join('');

          card.innerHTML = `
              <div class="abx-card-header">
                  <div>
                      <h3 class="abx-card-title">${drug.name}</h3>
                      <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">
                          Standard: <strong>${drug.stdDose}</strong>
                      </div>
                  </div>
                  <div style="display: flex; gap: 6px; align-items: center;">
                      <span class="badge-class">${drug.class}</span>
                      ${item.role ? `<span class="badge-class" style="background:var(--brand-green-light); color:var(--brand-green-dark); font-weight:800;">${item.role}</span>` : ''}
                  </div>
              </div>

              <!-- Live Dose Micro-HUD -->
              <div class="dose-hud-box">
                  <div class="dose-hud-left">
                      <span class="dose-hud-label">Recommended Dose for Current Renal Tier</span>
                      <div style="display: flex; align-items: baseline; gap: 8px;">
                          <span class="dose-hud-value">${recDose}</span>
                          <span class="dose-hud-freq">${recInterval}</span>
                      </div>
                      <span class="dose-hud-infusion">${recInfusion}</span>
                  </div>
                  <div style="text-align: right;">
                      <button type="button" class="btn-action-copy" onclick="selectAndCopyDrug('${drug.id}')">
                          Select &amp; Copy Rx
                      </button>
                  </div>
              </div>

              <div class="feature-tags-row">${featureTagsHtml}</div>

              <!-- Stanford 6-Tier Accordion -->
              <div>
                  <button type="button" class="abx-expand-trigger" id="btn-exp-${drug.id}" onclick="toggleExpand('${drug.id}')" aria-expanded="false" aria-controls="exp-${drug.id}">
                      <span>▼ View Complete Stanford 6-Tier Dosing Table</span>
                  </button>
                  <div class="abx-expand-content" id="exp-${drug.id}">
                      <table class="renal-table">
                          <thead>
                              <tr>
                                  <th>Renal Function Tier</th>
                                  <th>Dose</th>
                                  <th>Interval</th>
                                  <th>Infusion</th>
                                  <th>Dialysis &amp; Notes</th>
                              </tr>
                          </thead>
                          <tbody>
                              ${tierRowsHtml}
                          </tbody>
                      </table>
                  </div>
              </div>

              <!-- Safety Box -->
              <div class="safety-box">
                  <strong>Safety &amp; Administration:</strong> ${drug.safetyNotes || drug.clinicalNotes || 'Monitor clinical response and renal function.'}
              </div>
          `;

          container.appendChild(card);
      });
  }

  // Toggle 6-Tier Matrix in Cards View
  function toggleExpand(drugId) {
      const btn = document.getElementById(`btn-exp-${drugId}`);
      const content = document.getElementById(`exp-${drugId}`);
      if (!btn || !content) return;

      const isOpen = content.classList.contains('open');
      content.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      btn.innerHTML = !isOpen ? '▲ Hide Stanford 6-Tier Table' : '▼ View Complete Stanford 6-Tier Dosing Table';
  }

  // Open 6-Tier Stanford Reference Modal
  function openTierModal(drugId) {
      const drug = ABX_ENGINE.STANFORD_ABX_DB[drugId];
      if (!drug) return;

      const modal = document.getElementById('tier-modal');
      const title = document.getElementById('modal-drug-title');
      const body = document.getElementById('modal-content-body');

      title.textContent = `${drug.name} — Stanford 6-Tier Renal Dosing Matrix`;

      const currentTier = ABX_ENGINE.getRenalTier(patientState.calc?.crcl, patientState.rrt === 'hd', patientState.rrt === 'crrt');
      const egfrTier = (patientState.rrt === 'hd') ? 'hd' : ((patientState.rrt === 'crrt') ? 'crrt' : ABX_ENGINE.getRenalTier(patientState.calc?.absGfr ?? patientState.calc?.egfr));

      const tiers = drug.renalTiers || {};
      const tierKeys = [
          { k: 'crcl_gt_50', label: 'CrCl > 50 mL/min (Mild/Normal)' },
          { k: 'crcl_30_50', label: 'CrCl 30–50 mL/min (Moderate)' },
          { k: 'crcl_10_29', label: 'CrCl 10–29 mL/min (Severe)' },
          { k: 'crcl_lt_10', label: 'CrCl < 10 mL/min (End Stage)' },
          { k: 'hd', label: 'Hemodialysis (IHD / HD)' },
          { k: 'crrt', label: 'Continuous RRT (CRRT)' }
      ];

      let rowsHtml = tierKeys.map(tk => {
          const td = tiers[tk.k] || { dose: '--', freq: '--', infusion: '--' };
          const isCrClActive = (currentTier === tk.k);
          const isEGFRActive = (egfrTier === tk.k);

          let activeBadges = [];
          if (isCrClActive) activeBadges.push('<span class="tier-badge tier-green">CrCl Active</span>');
          if (isEGFRActive) activeBadges.push('<span class="tier-badge tier-teal">eGFR Active</span>');

          return `
              <tr class="${isCrClActive ? 'active-tier' : ''}">
                  <td>
                      <strong>${tk.label}</strong>
                      <div style="margin-top: 4px;">${activeBadges.join(' ')}</div>
                  </td>
                  <td><strong style="color:var(--brand-green-dark);">${td.dose}</strong></td>
                  <td><strong>${td.freq}</strong></td>
                  <td>${td.infusion || 'IV'}</td>
                  <td>${td.postHD ? `<em>Post-HD: ${td.postHD}</em>` : (td.notes || '-')}</td>
              </tr>
          `;
      }).join('');

      body.innerHTML = `
          <div style="margin-bottom: 12px; font-size: 0.88rem; color: var(--text-muted);">
              Standard Normal Dose: <strong>${drug.stdDose}</strong> | Class: <strong>${drug.class}</strong>
          </div>
          <table class="renal-table">
              <thead>
                  <tr>
                      <th>Renal Function Tier</th>
                      <th>Dose</th>
                      <th>Interval</th>
                      <th>Infusion Duration</th>
                      <th>Dialysis &amp; Specific Notes</th>
                  </tr>
              </thead>
              <tbody>
                  ${rowsHtml}
              </tbody>
          </table>
          <div class="safety-box" style="margin-top: 14px;">
              <strong>Safety Notes &amp; Pearls:</strong> ${drug.safetyNotes || drug.clinicalNotes || 'Monitor clinical response.'}
          </div>
          <div style="margin-top: 16px; text-align: right;">
              <button type="button" class="btn-action-copy" onclick="selectAndCopyDrug('${drug.id}'); closeTierModal();">
                  สั่งยานี้ (Generate Rx Note)
              </button>
          </div>
      `;

      modal.classList.add('open');
  }

  function closeTierModal() {
      const modal = document.getElementById('tier-modal');
      if (modal) modal.classList.remove('open');
  }

  // Select Drug & Update Live Note Generator
  function selectAndCopyDrug(drugId) {
      activeRxDrugId = drugId;
      renderDualAbxTable();
      updatePrescriptionPreview();
      copyPrescriptionNote();
  }

  // Update Prescription Live Preview
  function updatePrescriptionPreview() {
      const previewEl = document.getElementById('rx-note-text');
      if (!previewEl) return;

      if (!activeRxDrugId) {
          previewEl.textContent = 'Please calculate parameters and select an antimicrobial from the table to view clinical prescription note.';
          return;
      }

      const drug = ABX_ENGINE.STANFORD_ABX_DB[activeRxDrugId];
      if (!drug) return;

      // Rejected inputs must not reach a prescription
      if (!patientState.calc) {
          previewEl.textContent = 'Enter valid age, weight, height and SCr to generate the prescription note.';
          return;
      }

      const ptPayload = {
          age: document.getElementById('in-age')?.value,
          sex: patientState.sex,
          weightKg: document.getElementById('in-weight')?.value,
          heightCm: document.getElementById('in-height')?.value,
          scr: document.getElementById('in-scr')?.value,
          rrt: patientState.rrt,
          weightType: patientState.calc?.weightType || patientState.weightBasis
      };

      const note = ABX_ENGINE.formatPrescriptionNote({
          patient: ptPayload,
          crcl: patientState.calc?.crcl,
          egfr: patientState.calc?.egfr,
          drugId: activeRxDrugId,
          indicationId: activeIndication !== 'all' ? activeIndication : null
      });

      previewEl.textContent = note;
  }

  // Copy Prescription Note to Clipboard
  function copyPrescriptionNote() {
      const previewEl = document.getElementById('rx-note-text');
      if (!previewEl) return;
      const text = previewEl.textContent;

      if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text)
              .then(() => showToast("✓ Prescription note copied (Zero-PHI compliant)"))
              .catch(() => fallbackCopy(text));
      } else {
          fallbackCopy(text);
      }
  }

  function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
          document.execCommand('copy');
          showToast("✓ Prescription note copied (Zero-PHI compliant)");
      } catch (err) {
          showToast("Could not copy note");
      }
      document.body.removeChild(ta);
  }

  function showToast(msg) {
      const toast = document.getElementById('toast-msg');
      if (!toast) return;
      toast.textContent = msg;
      toast.style.display = 'block';
      setTimeout(() => {
          toast.style.display = 'none';
      }, 2500);
  }
  readyQueue.forEach((fn) => fn());

  // Page functions stay reachable as globals, as on the static page (console, tests)
  const exposed = { toggleRenalModule, stepVal, setSex, setRRT, setWeightBasis, setViewMode, handleSearch, toggleDiscordantFilter, selectIndicationFilter, calculateAll, updateSummaryBar, renderClearanceCards, renderWeightRationale, renderDiscordanceBanner, renderDualAbxTable, getRenalStatus, getFilteredDrugList, renderAntibioticCards, toggleExpand, openTierModal, closeTierModal, selectAndCopyDrug, updatePrescriptionPreview, copyPrescriptionNote, fallbackCopy, showToast };
  Object.assign(window, exposed);

  const handlers = {
    h0(event) { toggleRenalModule(); },
    h1(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleRenalModule();}; },
    h2(event) { event.stopPropagation(); toggleRenalModule(); },
    h3(event) { event.preventDefault(); },
    h4(event) { stepVal('in-age', -1, 1, 120); },
    h5(event) { stepVal('in-age', 1, 1, 120); },
    h6(event) { setSex('M'); },
    h7(event) { setSex('F'); },
    h8(event) { stepVal('in-weight', -1, 20, 300); },
    h9(event) { stepVal('in-weight', 1, 20, 300); },
    h10(event) { stepVal('in-height', -1, 80, 250); },
    h11(event) { stepVal('in-height', 1, 80, 250); },
    h12(event) { stepVal('in-scr', -0.1, 0.1, 30.0, 1); },
    h13(event) { stepVal('in-scr', 0.1, 0.1, 30.0, 1); },
    h14(event) { setRRT('none'); },
    h15(event) { setRRT('hd'); },
    h16(event) { setRRT('crrt'); },
    h17(event) { setWeightBasis('auto'); },
    h18(event) { setWeightBasis('TBW'); },
    h19(event) { setWeightBasis('IBW'); },
    h20(event) { setWeightBasis('ABW'); },
    h21(event) { setViewMode('table'); },
    h22(event) { setViewMode('cards'); },
    h23(event) { handleSearch(event.currentTarget.value); },
    h24(event) { toggleDiscordantFilter(); },
    h25(event) { selectIndicationFilter('all'); },
    h26(event) { selectIndicationFilter('meningitis_ca'); },
    h27(event) { selectIndicationFilter('cap'); },
    h28(event) { selectIndicationFilter('hap_vap'); },
    h29(event) { selectIndicationFilter('uti_pyelo'); },
    h30(event) { selectIndicationFilter('intra_abdominal'); },
    h31(event) { selectIndicationFilter('skin_soft_tissue'); },
    h32(event) { selectIndicationFilter('sepsis_unknown'); },
    h33(event) { copyPrescriptionNote(); },
    h34(event) { closeTierModal(event); },
    h35(event) { event.stopPropagation(); },
    h36(event) { closeTierModal(); }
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
