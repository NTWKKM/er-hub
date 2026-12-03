/* eslint-disable */
// Burn Management & Resuscitation Hub | ATLS 11th Ed, ABA 2023: the page's original script, run on the React-rendered page.
// Listeners carry the page's AbortSignal and go when the page unmounts.
import { BurnEngine } from '../../../engines/burn-engine.js';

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

  (function () {
      'use strict';

      // ═══════════════════════════════════════════════
      // State
      // ═══════════════════════════════════════════════
      let activeDegree = 2; // 0=Unburned, 1=1st deg, 2=2nd deg, 3=3rd deg
      const paintedRegions = {}; // regionKey -> degree (0, 1, 2, 3)
      let isDirectMode = false;
      let selectedBolusMlKg = 20;
      const abaManualStates = {};
      let isPointerDragging = false;
      let pointerHandledTarget = null;

      // ═══════════════════════════════════════════════
      // DOM Elements
      // ═══════════════════════════════════════════════
      const inputAge = document.getElementById('input-age');
      const inputWeight = document.getElementById('input-weight');
      const sliderWeight = document.getElementById('slider-weight');
      const inputElapsed = document.getElementById('input-elapsed');
      const sliderElapsed = document.getElementById('slider-elapsed');
      const inputPrehospital = document.getElementById('input-prehospital');
      const selectMechanism = document.getElementById('select-mechanism');
      const checkPigmenturia = document.getElementById('check-pigmenturia');
      const lundColumnBadge = document.getElementById('lund-column-badge');

      const valResuscitativeTbsa = document.getElementById('val-resuscitative-tbsa');
      const inputDirectTbsa = document.getElementById('input-direct-tbsa');
      const valDeg1Badge = document.getElementById('val-deg1-badge');
      const valDeg2Badge = document.getElementById('val-deg2-badge');
      const valDeg3Badge = document.getElementById('val-deg3-badge');
      const tbsaBanner = document.getElementById('tbsa-banner');

      const valFirst8hRate = document.getElementById('val-first8h-rate');
      const valTotal24h = document.getElementById('val-total-24h');
      const valFirst8hTarget = document.getElementById('val-first8h-target');
      const valNext16hRate = document.getElementById('val-next16h-rate');
      const valParklandFirst8hRate = document.getElementById('val-parkland-first8h-rate');
      const valParklandTotal = document.getElementById('val-parkland-total');
      const valParklandFirst8hTarget = document.getElementById('val-parkland-first8h-target');
      const valParklandNext16hRate = document.getElementById('val-parkland-next16h-rate');
      const badgeGuidelineCoeff = document.getElementById('badge-guideline-coeff');
      const pedsMaintenanceBanner = document.getElementById('peds-maintenance-banner');
      const valPedsRate = document.getElementById('val-peds-rate');
      const lblFirst8hRate = document.getElementById('lbl-first8h-rate');
      const lblParklandFirst8hRate = document.getElementById('lbl-parkland-first8h-rate');

      const valTargetUoText = document.getElementById('val-target-uo-text');
      const inputMeasuredUo = document.getElementById('input-measured-uo');
      const checkHypotensive = document.getElementById('check-hypotensive');
      const shockBolusPanel = document.getElementById('shock-bolus-panel');
      const valShockBolusVol = document.getElementById('val-shock-bolus-vol');
      const titrationAdviceBox = document.getElementById('titration-advice-box');
      const titrationStatusTitle = document.getElementById('titration-status-title');
      const titrationStatusDesc = document.getElementById('titration-status-desc');

      const inputCohb = document.getElementById('input-cohb');
      const checkPregnant = document.getElementById('check-pregnant');
      const selectCoO2 = document.getElementById('select-co-o2');
      const valCoClearanceTime = document.getElementById('val-co-clearance-time');
      const coAssessmentResult = document.getElementById('co-assessment-result');
      const inputLactate = document.getElementById('input-lactate');
      const valCnPresumptiveResult = document.getElementById('val-cn-presumptive-result');
      const valCyanideDose = document.getElementById('val-cyanide-dose');

      const inhalTriageBox = document.getElementById('inhal-triage-box');
      const inhalTriageTitle = document.getElementById('inhal-triage-title');
      const inhalTriageDesc = document.getElementById('inhal-triage-desc');

      const abaContainer = document.getElementById('aba-criteria-container');
      const abaReferralBadge = document.getElementById('aba-referral-badge');
      const abaReferralBanner = document.getElementById('aba-referral-banner');
      const bodyMapperWrapper = document.getElementById('body-mapper-wrapper');

      // ═══════════════════════════════════════════════
      // Body Painter: Click & Drag Paintbrush System
      // ═══════════════════════════════════════════════

      function paintBodyPart(partEl, deg) {
          if (!partEl || !partEl.id || !partEl.id.startsWith('part-')) return;
          const regionId = partEl.id.replace('part-', '');
          isDirectMode = false;
        
          partEl.classList.remove('deg-0', 'deg-1', 'deg-2', 'deg-3');
          if (deg === 0) {
              delete paintedRegions[regionId];
              partEl.classList.add('deg-0');
          } else {
              paintedRegions[regionId] = deg;
              partEl.classList.add(`deg-${deg}`);
          }
      }

      function toggleBodyPart(partEl) {
          if (!partEl || !partEl.id || !partEl.id.startsWith('part-')) return;
          const regionId = partEl.id.replace('part-', '');
          isDirectMode = false;
          let newDeg = activeDegree;
          if (paintedRegions[regionId] === activeDegree) {
              newDeg = 0;
          }
          paintBodyPart(partEl, newDeg);
          recalculateAll(false);
      }

      // Setup painting listeners on all body parts
      document.querySelectorAll('.body-part').forEach(part => {
          // Pointerenter for drag-to-paint
          part.addEventListener('pointerenter', function () {
              if (isPointerDragging) {
                  paintBodyPart(this, activeDegree);
                  recalculateAll(false);
              }
          }, { signal });

          // Click handler (handles keyboard/mouse click if not already handled by pointerdown)
          part.addEventListener('click', function () {
              if (pointerHandledTarget === this) {
                  pointerHandledTarget = null;
                  return;
              }
              toggleBodyPart(this);
          }, { signal });
      });

      // Track pointer drag & clicks across SVGs
      ['svg-anterior', 'svg-posterior'].forEach(svgId => {
          const svgEl = document.getElementById(svgId);
          if (!svgEl) return;

          svgEl.addEventListener('pointerdown', function (e) {
              isPointerDragging = true;
              pointerHandledTarget = null;
              const target = (e.target && e.target.classList && e.target.classList.contains('body-part'))
                  ? e.target
                  : (document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null);
              if (target && target.classList && target.classList.contains('body-part')) {
                  pointerHandledTarget = target;
                  toggleBodyPart(target);
              }
          }, { signal });

          svgEl.addEventListener('pointermove', function (e) {
              if (isPointerDragging && document.elementFromPoint) {
                  const target = document.elementFromPoint(e.clientX, e.clientY);
                  // The part pressed was already toggled; a one-pixel move must not paint it back
                  if (target && target !== pointerHandledTarget && target.classList && target.classList.contains('body-part')) {
                      paintBodyPart(target, activeDegree);
                      recalculateAll(false);
                  }
              }
          }, { signal });
      });

      document.addEventListener('pointerup', function () {
          isPointerDragging = false;
          setTimeout(() => { pointerHandledTarget = null; }, 50);
      }, { signal });

      // ═══════════════════════════════════════════════
      // Dynamic % Labels & Pediatric Proportions
      // ═══════════════════════════════════════════════

      const MODEL_COL_CLASSES = {
          '0': 'model-col-0',
          '1': 'model-col-1',
          '5': 'model-col-5',
          '10': 'model-col-10',
          '15': 'model-col-15',
          'adult': 'model-col-adult'
      };

      function updateBodyModelAndLabels(ageColumn) {
          const col = ageColumn || 'adult';
          const colClass = MODEL_COL_CLASSES[col] || 'model-col-adult';

          // 1. Update body model scale class on wrapper
          if (bodyMapperWrapper) {
              bodyMapperWrapper.className = `body-mapper-wrapper ${colClass}`;
          }

          // 2. Update dynamic % labels on SVG regions
          const pcts = BurnEngine.getRegionPercentages(col);
          for (const [regionKey, pct] of Object.entries(pcts)) {
              const lblEl = document.getElementById(`lbl-${regionKey}`);
              if (lblEl) {
                  lblEl.textContent = `${pct}%`;
              }
          }
      }

      // ═══════════════════════════════════════════════
      // Initialize ABA Criteria Checklist
      // ═══════════════════════════════════════════════
      function initAbaCriteriaList() {
          if (!abaContainer || !BurnEngine.ABA_REFERRAL_CRITERIA) return;
          abaContainer.innerHTML = '';
          BurnEngine.ABA_REFERRAL_CRITERIA.forEach((item, idx) => {
              const label = document.createElement('label');
              label.className = 'check-card';
              label.id = `card-${item.id}`;
              label.style.padding = '4px 8px';
              label.style.fontSize = 'var(--text-xs)';
              label.innerHTML = `
                  <input type="checkbox" id="${item.id}" class="aba-chk">
                  <div><strong>${idx + 1}.</strong> ${item.text}</div>
              `;
              abaContainer.appendChild(label);
          });
          abaContainer.querySelectorAll('.aba-chk').forEach(chk => {
              chk.addEventListener('change', function () {
                  abaManualStates[this.id] = this.checked;
                  recalculateAll(false);
              }, { signal });
          });
      }
      initAbaCriteriaList();

      // ═══════════════════════════════════════════════
      // Event Wiring
      // ═══════════════════════════════════════════════

      // Degree Selector Buttons
      document.querySelectorAll('.degree-btn').forEach(btn => {
          btn.addEventListener('click', function () {
              document.querySelectorAll('.degree-btn').forEach(b => b.classList.remove('active'));
              this.classList.add('active');
              activeDegree = Number(this.dataset.degree);
          }, { signal });
      });

      // Shock Bolus Buttons
      document.querySelectorAll('.bolus-btn').forEach(btn => {
          btn.addEventListener('click', function () {
              document.querySelectorAll('.bolus-btn').forEach(b => {
                  b.classList.remove('active');
                  b.style.background = 'var(--color-paper-2)';
                  b.style.color = 'var(--color-error)';
                  b.style.borderColor = 'var(--color-error)';
              });
              this.classList.add('active');
              this.style.background = 'var(--color-error)';
              this.style.color = 'var(--color-paper-2)';
              this.style.borderColor = 'var(--color-error)';
              selectedBolusMlKg = Number(this.dataset.bolus) || 20;
              recalculateAll(false);
          }, { signal });
      });

      // Preset Buttons
      document.querySelectorAll('.preset-btn').forEach(btn => {
          btn.addEventListener('click', function () {
              isDirectMode = false;
              const presetId = this.dataset.preset;
              const preset = BurnEngine.ANATOMICAL_PRESETS && BurnEngine.ANATOMICAL_PRESETS[presetId];
              if (preset && Array.isArray(preset.regions)) {
                  preset.regions.forEach(regKey => {
                      const partEl = document.getElementById(`part-${regKey}`);
                      if (partEl) {
                          paintBodyPart(partEl, activeDegree);
                      }
                  });
                  recalculateAll(false);
              }
          }, { signal });
      });

      // Reset Button
      document.getElementById('quick-reset-btn').addEventListener('click', function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          isDirectMode = false;
          document.querySelectorAll('.body-part').forEach(p => {
              p.classList.remove('deg-1', 'deg-2', 'deg-3');
              p.classList.add('deg-0');
          });
          for (const k in paintedRegions) delete paintedRegions[k];
          if (inputDirectTbsa) inputDirectTbsa.value = '0';
          for (const k in abaManualStates) delete abaManualStates[k];
          recalculateAll(false);
      }, { signal });

      // Palm +1% Button
      document.getElementById('btn-palm-plus').addEventListener('click', function () {
          const currentDirect = parseFloat(inputDirectTbsa ? inputDirectTbsa.value : 0) || 0;
          const newDirect = Math.min(100, currentDirect + 1.0);
          isDirectMode = true;
          if (inputDirectTbsa) inputDirectTbsa.value = newDirect.toFixed(1);
          recalculateAll(true);
      }, { signal });

      // Accordion Header Toggle Listeners
      document.querySelectorAll('.accordion-header').forEach(header => {
          const syncExpanded = () => header.setAttribute('aria-expanded', String(header.parentElement.classList.contains('open')));
          syncExpanded();
          new MutationObserver(syncExpanded).observe(header.parentElement, { attributes: true, attributeFilter: ['class'] });
          header.addEventListener('click', function (e) {
              if (e.target && e.target.id === 'quick-reset-btn') return;
              this.parentElement.classList.toggle('open');
          }, { signal });
          header.addEventListener('keydown', function (e) {
              if (e.target !== header) return;
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); header.click(); }
          }, { signal });
      });

      // Expand All / Collapse All Buttons
      const btnExpandAll = document.getElementById('btn-expand-all');
      if (btnExpandAll) {
          btnExpandAll.addEventListener('click', function () {
              document.querySelectorAll('.accordion-item').forEach(item => item.classList.add('open'));
          }, { signal });
      }

      const btnCollapseAll = document.getElementById('btn-collapse-all');
      if (btnCollapseAll) {
          btnCollapseAll.addEventListener('click', function () {
              document.querySelectorAll('.accordion-item').forEach(item => item.classList.remove('open'));
          }, { signal });
      }

      // Quick link smooth scroll (Auto-expands Section 5)
      const linkToPainter = document.getElementById('link-to-painter');
      if (linkToPainter) {
          linkToPainter.addEventListener('click', function (e) {
              e.preventDefault();
              const painterSec = document.getElementById('body-painter-section');
              if (painterSec) {
                  painterSec.classList.add('open');
                  if (painterSec.scrollIntoView) {
                      painterSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
              }
          }, { signal });
      }

      // Input Synchronization
      if (inputDirectTbsa) {
          inputDirectTbsa.addEventListener('input', () => {
              isDirectMode = true;
              recalculateAll(true);
          }, { signal });
      }
      inputWeight.addEventListener('input', () => { sliderWeight.value = inputWeight.value; recalculateAll(false); }, { signal });
      sliderWeight.addEventListener('input', () => { inputWeight.value = sliderWeight.value; recalculateAll(false); }, { signal });
      inputElapsed.addEventListener('input', () => { sliderElapsed.value = inputElapsed.value; recalculateAll(false); }, { signal });
      sliderElapsed.addEventListener('input', () => { inputElapsed.value = sliderElapsed.value; recalculateAll(false); }, { signal });
      inputAge.addEventListener('input', () => recalculateAll(false), { signal });
      inputPrehospital.addEventListener('input', () => recalculateAll(false), { signal });
      selectMechanism.addEventListener('change', () => recalculateAll(false), { signal });
      checkPigmenturia.addEventListener('change', () => recalculateAll(false), { signal });
      inputMeasuredUo.addEventListener('input', () => recalculateAll(false), { signal });
      checkHypotensive.addEventListener('change', () => recalculateAll(false), { signal });
      inputCohb.addEventListener('input', () => recalculateAll(false), { signal });
      checkPregnant.addEventListener('change', () => recalculateAll(false), { signal });
      if (selectCoO2) selectCoO2.addEventListener('change', () => recalculateAll(false), { signal });
      if (inputLactate) inputLactate.addEventListener('input', () => recalculateAll(false), { signal });
      document.querySelectorAll('.inhal-chk').forEach(c => c.addEventListener('change', () => recalculateAll(false), { signal }));
      document.querySelectorAll('.hbo-manual-chk').forEach(c => c.addEventListener('change', () => recalculateAll(false), { signal }));

      // ═══════════════════════════════════════════════
      // Master Recalculation Function
      // ═══════════════════════════════════════════════
      function recalculateAll(isDirectEntry) {
          isDirectEntry = isDirectEntry || false;
          // Age 0 is an infant, so only a blank field falls back to adult; a blank weight stays unknown.
          const hasAge = inputAge.value.trim() !== '' && Number(inputAge.value) >= 0;
          const age = hasAge ? Number(inputAge.value) : 25;
          const hasWeight = Number(inputWeight.value) > 0;
          const weight = hasWeight ? Number(inputWeight.value) : 0;
          const elapsed = Number(inputElapsed.value) || 0;
          const prehospital = Number(inputPrehospital.value) || 0;
          const isElectrical = selectMechanism.value === 'electrical';
          const hasPigmenturia = checkPigmenturia.checked || isElectrical;

          // 1. Lund-Browder Column & Pediatric Model
          const col = BurnEngine.getLundBrowderAgeColumn(age);
          const colNames = { '0': '<1y (Infant)', '1': '1-4y (Toddler)', '5': '5-9y (Child)', '10': '10-14y', '15': '15-17y (Adolescent)', 'adult': 'Adult (≥18y)' };
          lundColumnBadge.textContent = `Lund-Browder Bracket: ${colNames[col] || col}${hasAge ? '' : ' — ยังไม่ได้ระบุอายุ'}`;
          updateBodyModelAndLabels(col);

          // Sync Lund-Browder Reference Card
          const lundRefActiveTag = document.getElementById('lund-ref-active-tag');
          const refValHead = document.getElementById('ref-val-head');
          const refValThigh = document.getElementById('ref-val-thigh');
          const refValLeg = document.getElementById('ref-val-leg');
          if (lundRefActiveTag) lundRefActiveTag.textContent = `${colNames[col] || col} Bracket`;
          if (refValHead && BurnEngine.LUND_BROWDER_TABLE) {
              const headTotal = (BurnEngine.LUND_BROWDER_TABLE.head_ant[col] + BurnEngine.LUND_BROWDER_TABLE.head_post[col]).toFixed(1);
              refValHead.textContent = `${headTotal}% (Ant ${BurnEngine.LUND_BROWDER_TABLE.head_ant[col]}%, Post ${BurnEngine.LUND_BROWDER_TABLE.head_post[col]}%)`;
          }
          if (refValThigh && BurnEngine.LUND_BROWDER_TABLE) {
              const thighEach = (BurnEngine.LUND_BROWDER_TABLE.thigh_r_ant[col] + BurnEngine.LUND_BROWDER_TABLE.thigh_r_post[col]).toFixed(1);
              refValThigh.textContent = `${(thighEach * 2).toFixed(1)}% (ข้างละ ${thighEach}%)`;
          }
          if (refValLeg && BurnEngine.LUND_BROWDER_TABLE) {
              const legEach = (BurnEngine.LUND_BROWDER_TABLE.leg_lower_r_ant[col] + BurnEngine.LUND_BROWDER_TABLE.leg_lower_r_post[col]).toFixed(1);
              refValLeg.textContent = `${(legEach * 2).toFixed(1)}% (ข้างละ ${legEach}%)`;
          }

          // 2. TBSA Calculation
          let resuscitativeTbsa = 0;
          let tbsaRes = null;
          const hasPaintedRegions = Object.keys(paintedRegions).length > 0;
          const directTbsaValue = inputDirectTbsa ? parseFloat(inputDirectTbsa.value) : 0;
          const useDirectEntry = isDirectMode || isDirectEntry || (!hasPaintedRegions && !isNaN(directTbsaValue) && directTbsaValue > 0);

          if (useDirectEntry && inputDirectTbsa) {
              const rawVal = parseFloat(inputDirectTbsa.value);
              resuscitativeTbsa = !isNaN(rawVal) ? Math.max(0, Math.min(100, rawVal)) : 0;
              valResuscitativeTbsa.textContent = resuscitativeTbsa.toFixed(1);
              valDeg2Badge.textContent = `Direct Entry: ${resuscitativeTbsa.toFixed(1)}%`;
              valDeg3Badge.textContent = '';
              valDeg1Badge.textContent = '';
              valDeg3Badge.style.display = 'none';
              valDeg1Badge.style.display = 'none';
          } else {
              tbsaRes = BurnEngine.calculateTBSA(age, paintedRegions);
              resuscitativeTbsa = tbsaRes.tbsaResuscitative;
              valResuscitativeTbsa.textContent = resuscitativeTbsa.toFixed(1);
              if (inputDirectTbsa && document.activeElement !== inputDirectTbsa) {
                  inputDirectTbsa.value = resuscitativeTbsa > 0 ? resuscitativeTbsa.toFixed(1) : '0';
              }
              valDeg2Badge.textContent = `2nd Deg: ${tbsaRes.deg2Pct}%`;
              valDeg3Badge.textContent = `3rd Deg: ${tbsaRes.deg3Pct}%`;
              valDeg1Badge.textContent = `1st Deg (Excl): ${tbsaRes.deg1Pct}%`;
              valDeg3Badge.style.display = '';
              valDeg1Badge.style.display = '';
          }

          // TBSA Banner severity color styling
          if (tbsaBanner) {
              tbsaBanner.classList.remove('severity-minor', 'severity-moderate', 'severity-major', 'severity-critical');
              if (resuscitativeTbsa >= 40) tbsaBanner.classList.add('severity-critical');
              else if (resuscitativeTbsa >= 20) tbsaBanner.classList.add('severity-major');
              else if (resuscitativeTbsa >= 10) tbsaBanner.classList.add('severity-moderate');
              else tbsaBanner.classList.add('severity-minor');
          }

          const isHypo = checkHypotensive.checked;

          // 3. Fluid Resuscitation Schedule
          const fluid = BurnEngine.calculateFluidRequirements({
              weightKg: weight,
              tbsaPct: resuscitativeTbsa,
              ageYears: age,
              isElectrical: isElectrical,
              hoursElapsed: elapsed,
              prehospitalFluidGivenMl: prehospital,
              isHypotensive: isHypo,
              shockBolusMlKg: selectedBolusMlKg
          });

          badgeGuidelineCoeff.textContent = `${fluid.guidelineCoefficient} mL/kg/%`;
          const badgeModifiedBrooke = document.getElementById('badge-modified-brooke-coeff');
          if (badgeModifiedBrooke) badgeModifiedBrooke.textContent = `${fluid.guidelineCoefficient} mL/kg/%`;
          valFirst8hRate.textContent = `${fluid.first8hHourlyRate} mL/hr`;
          valTotal24h.textContent = `${fluid.modifiedBrookeTotalMl.toLocaleString()} mL`;
          valFirst8hTarget.textContent = `${fluid.first8hTargetMl.toLocaleString()} mL`;
          valNext16hRate.textContent = `${fluid.next16hHourlyRate} mL/hr`;

          if (valParklandFirst8hRate) valParklandFirst8hRate.textContent = `${fluid.parklandFirst8hHourlyRate} mL/hr`;
          if (valParklandTotal) valParklandTotal.textContent = `${fluid.parklandTotalMl.toLocaleString()} mL`;
          if (valParklandFirst8hTarget) valParklandFirst8hTarget.textContent = `${fluid.parklandFirst8hTargetMl.toLocaleString()} mL`;
          if (valParklandNext16hRate) valParklandNext16hRate.textContent = `${fluid.parklandNext16hHourlyRate} mL/hr`;

          // Mini-stat Labels
          const lblTotal24h = document.getElementById('lbl-total-24h');
          const lblFirst8hTarget = document.getElementById('lbl-first8h-target');
          const lblParklandTotal = document.getElementById('lbl-parkland-total');
          const lblParklandFirst8hTarget = document.getElementById('lbl-parkland-first8h-target');

          if (lblTotal24h && lblFirst8hTarget && lblParklandTotal && lblParklandFirst8hTarget) {
              if (isHypo) {
                  lblTotal24h.textContent = 'ยอดรวม 24 ชม. (แผนกู้ชีพ)';
                  lblFirst8hTarget.textContent = `ยอด 8 ชม. แรก (รวม Bolus)`;
                  lblParklandTotal.textContent = 'ยอดรวม 24 ชม. (แผนกู้ชีพ)';
                  lblParklandFirst8hTarget.textContent = `ยอด 8 ชม. แรก (รวม Bolus)`;
              } else {
                  lblTotal24h.textContent = 'ยอดรวม 24 ชม.';
                  lblFirst8hTarget.textContent = 'ยอด 8 ชม. แรก (50%)';
                  lblParklandTotal.textContent = 'ยอดรวม 24 ชม.';
                  lblParklandFirst8hTarget.textContent = 'ยอด 8 ชม. แรก (50%)';
              }
          }

          if (lblFirst8hRate && lblParklandFirst8hRate) {
              if (elapsed >= 8.0) {
                  const hoursLeft = Math.max(1, 24 - elapsed);
                  lblFirst8hRate.textContent = `อัตราชดเชยหลัง 8 ชม. (Catch-up: ${hoursLeft}h Left)`;
                  lblParklandFirst8hRate.textContent = `อัตราชดเชยหลัง 8 ชม. (Catch-up: ${hoursLeft}h Left)`;
              } else {
                  lblFirst8hRate.textContent = 'อัตรา 8 ชม. แรก (First 8h Rate)';
                  lblParklandFirst8hRate.textContent = 'อัตรา 8 ชม. แรก (First 8h Rate)';
              }
          }

          // Shock Visual State
          const boxModifiedRate = document.getElementById('box-modified-rate');
          const boxParklandRate = document.getElementById('box-parkland-rate');
          const badgeModifiedShock = document.getElementById('badge-modified-shock');
          const badgeParklandShock = document.getElementById('badge-parkland-shock');
          const valTimeRemainingDesc = document.getElementById('val-time-remaining-desc');
          const valParklandTimeDesc = document.getElementById('val-parkland-time-desc');

          if (isHypo) {
              if (badgeModifiedShock) badgeModifiedShock.style.display = 'inline-block';
              if (badgeParklandShock) badgeParklandShock.style.display = 'inline-block';
              if (boxModifiedRate) { boxModifiedRate.style.borderColor = 'var(--color-error-line)'; boxModifiedRate.style.background = 'var(--color-error-soft)'; }
              if (boxParklandRate) { boxParklandRate.style.borderColor = 'var(--color-error-line)'; boxParklandRate.style.background = 'var(--color-error-soft)'; }
              if (valTimeRemainingDesc) valTimeRemainingDesc.innerHTML = `<span style="color: var(--color-error); font-weight: 700;">ปรับเพิ่ม +25% สำหรับภาวะช็อก (Baseline: ${fluid.baselineFirst8hRate} mL/hr)</span>`;
              if (valParklandTimeDesc) valParklandTimeDesc.innerHTML = `<span style="color: var(--color-error); font-weight: 700;">ปรับเพิ่ม +25% สำหรับภาวะช็อก (Baseline: ${fluid.parklandBaselineFirst8hRate} mL/hr)</span>`;
          } else {
              if (badgeModifiedShock) badgeModifiedShock.style.display = 'none';
              if (badgeParklandShock) badgeParklandShock.style.display = 'none';
              if (boxModifiedRate) { boxModifiedRate.style.borderColor = 'var(--color-warn-line)'; boxModifiedRate.style.background = ''; }
              if (boxParklandRate) { boxParklandRate.style.borderColor = 'var(--color-rule)'; boxParklandRate.style.background = ''; }
              if (valTimeRemainingDesc) valTimeRemainingDesc.textContent = elapsed >= 8.0 ? 'อัตราชดเชยเวลาที่เหลือใน 24 ชม.' : 'เวลาที่เหลือใน 8 ชม. แรก (หักลบก่อนถึง รพ.)';
              if (valParklandTimeDesc) valParklandTimeDesc.textContent = elapsed >= 8.0 ? 'อัตราชดเชยเวลาที่เหลือใน 24 ชม.' : 'เวลาที่เหลือใน 8 ชม. แรก (หักลบก่อนถึง รพ.)';
          }

          // Catch-up ceiling: say what the formula asked for, so the cap is never silent
          const capNote = (formulaRate) => `<br><strong style="color: var(--color-error);">จำกัดไว้ไม่เกิน 2 เท่าของอัตราตามแผน (สูตรคำนวณได้ ${formulaRate.toLocaleString()} mL/hr) ห้ามเร่งชดเชย ให้ titrate ตาม urine output</strong>`;
          if (valTimeRemainingDesc && fluid.isFirst8hRateCapped) valTimeRemainingDesc.insertAdjacentHTML('beforeend', capNote(fluid.first8hFormulaRate));
          if (valParklandTimeDesc && fluid.isParklandFirst8hRateCapped) valParklandTimeDesc.insertAdjacentHTML('beforeend', capNote(fluid.parklandFirst8hFormulaRate));

          // Prehospital Initial Rate
          const valPrehospitalRate = document.getElementById('val-prehospital-rate');
          if (valPrehospitalRate) valPrehospitalRate.textContent = `${fluid.prehospitalInitialRateMlHr} mL/hr`;

          // Pediatric Maintenance Banner
          if (fluid.requiresMaintenanceDextrose) {
              pedsMaintenanceBanner.style.display = 'block';
              valPedsRate.textContent = `${fluid.pediatricMaintenance.hourlyRateMlHr} mL/hr`;
          } else {
              pedsMaintenanceBanner.style.display = 'none';
          }

          // 4. Urine Output & Titration
          const targetUO = BurnEngine.getTargetUrineOutput(weight, age, isElectrical, hasPigmenturia);
          valTargetUoText.textContent = `${targetUO.targetMlKgHr} mL/kg/hr (${targetUO.targetMlHrMin}${targetUO.targetMlHrMin !== targetUO.targetMlHrMax ? '-' + targetUO.targetMlHrMax : ''} mL/hr)`;

          const hasUO = inputMeasuredUo.value.trim() !== '';
          const measuredUO = Number(inputMeasuredUo.value) || 0;
          const titration = BurnEngine.getUrineOutputTitration(fluid.baselineFirst8hRate, measuredUO, targetUO, isHypo, weight, selectedBolusMlKg);

          if (shockBolusPanel) shockBolusPanel.style.display = isHypo ? 'block' : 'none';
          if (valShockBolusVol && isHypo) valShockBolusVol.textContent = `${titration.bolusTotalMl.toLocaleString()} mL`;

          titrationAdviceBox.className = `titration-box ${titration.status === 'SHOCK_HYPOTENSION' ? 'alert-shock' : (titration.status === 'UNDER_RESUSCITATION' ? 'alert-under' : '')}`;
          if (isHypo) {
              titrationStatusTitle.innerHTML = `<span style="color: var(--color-error);">ภาวะช็อก/ความดันตก: ให้ IV Fluid Bolus ทันที และปรับเพิ่มเรทสูตรหลักด้านบนเป็น ${fluid.first8hHourlyRate} mL/hr (+25%) แล้ว</span>`;
              titrationStatusDesc.innerHTML = `<strong>${titration.bolusAdvice}</strong><br><span style="color:var(--color-error); font-weight:600;">อัตราสารน้ำในการ์ดสูตรหลัก (Modified Brooke & Parkland) ด้านบนถูกปรับเพิ่มขึ้น +25% เรียบร้อยแล้ว (ช่วงปรับที่แนะนำ: ${titration.adjustedRateMin}-${titration.adjustedRateMax} mL/hr)</span>`;
          } else {
              titrationStatusTitle.textContent = titration.message;
              titrationStatusDesc.textContent = `${titration.bolusAdvice} | อัตราสารน้ำที่แนะนำ: ${titration.suggestedRate} mL/hr (ช่วงปรับ ${titration.adjustedRateMin}-${titration.adjustedRateMax} mL/hr)`;
          }

          // Not measured is not zero: give no titration advice (shock advice does not depend on urine)
          if (!hasUO && !isHypo) {
              titrationAdviceBox.className = 'titration-box';
              titrationStatusTitle.textContent = 'ยังไม่ได้กรอกปริมาณปัสสาวะ';
              titrationStatusDesc.textContent = 'กรอกปริมาณปัสสาวะ 1 ชม. ล่าสุดเพื่อรับคำแนะนำปรับอัตราสารน้ำ';
          }

          // No weight: no weight-based number may stand, whatever the branches above wrote
          if (!hasWeight) {
              [valFirst8hRate, valTotal24h, valFirst8hTarget, valNext16hRate, valParklandFirst8hRate, valParklandTotal,
                  valParklandFirst8hTarget, valParklandNext16hRate, valTargetUoText, valShockBolusVol].forEach(el => { if (el) el.textContent = '--'; });
              titrationAdviceBox.className = 'titration-box alert-under';
              titrationStatusTitle.textContent = 'กรุณาใส่น้ำหนักผู้ป่วย';
              titrationStatusDesc.textContent = 'ยังคำนวณอัตราสารน้ำ, bolus และเป้าหมายปัสสาวะไม่ได้';
          }

          // 5. Inhalation Injury Triage
          const isLargeTbsa = resuscitativeTbsa > 40;
          const chkLarge = document.getElementById('chk-largetbsa');
          const badgeLarge = document.getElementById('badge-largetbsa-status');
          const cardLarge = document.getElementById('card-chk-largetbsa');
          if (chkLarge) chkLarge.checked = isLargeTbsa;
          if (badgeLarge) { badgeLarge.textContent = isLargeTbsa ? '(Auto-flagged: Score +2)' : ''; badgeLarge.style.color = isLargeTbsa ? 'var(--color-error)' : ''; }
          if (cardLarge) cardLarge.style.borderLeft = isLargeTbsa ? '3px solid var(--color-error)' : '3px solid var(--color-muted)';

          const inhalChecklist = {
              stridor: document.getElementById('chk-stridor').checked,
              respiratoryDistress: document.getElementById('chk-retraction').checked,
              impairedReflexes: document.getElementById('chk-coma').checked,
              extensiveDeepFacialBurn: document.getElementById('chk-faceburn').checked,
              circumferentialNeckBurn: document.getElementById('chk-neckburn').checked,
              enclosedSpace: document.getElementById('chk-enclosed').checked,
              sootInMouthOrNose: document.getElementById('chk-soot').checked,
              singedNasalHair: document.getElementById('chk-singed').checked,
              hoarseness: document.getElementById('chk-hoarseness').checked,
              carbonaceousSputum: document.getElementById('chk-carbonaceous').checked,
              largeTbsaBurn: isLargeTbsa
          };
          const inhalEval = BurnEngine.evaluateInhalationRisk(inhalChecklist);
          if (inhalEval.recommendation === 'IMMEDIATE_INTUBATION') {
              inhalTriageBox.style.background = 'var(--color-error-soft)'; inhalTriageBox.style.borderColor = 'var(--color-error-line)';
              inhalTriageTitle.innerHTML = '<span style="color:var(--color-error);">ข้อบ่งชี้ใส่ท่อช่วยหายใจทันที (Immediate Intubation Indicated):</span>';
              inhalTriageDesc.innerHTML = `<span style="color:var(--color-error);">พบอาการวิกฤต: ${inhalEval.criticalSigns.join(', ')}<br><strong>คำแนะนำ:</strong> ${inhalEval.ettRecommendation}</span>`;
          } else if (inhalEval.recommendation === 'CLOSE_SERIAL_MONITORING_OR_EARLY_INTUBATION') {
              inhalTriageBox.style.background = 'var(--color-warn-soft)'; inhalTriageBox.style.borderColor = 'var(--color-warn-line)';
              inhalTriageTitle.innerHTML = '<span style="color:var(--color-warn);">มีความเสี่ยงสูดดมควันพิษ (High Suspicion Inhalation Injury):</span>';
              inhalTriageDesc.innerHTML = `<span style="color:var(--color-warn);">พบสัญญาณเตือน: ${inhalEval.warningSigns.join(', ')}<br>ให้ 100% Humidified O2 ทาง NRB และประเมินอาการทางเดินหายใจซ้ำทุก 15-30 นาที</span>`;
          } else {
              inhalTriageBox.style.background = 'var(--color-paper-2)'; inhalTriageBox.style.borderColor = 'var(--color-rule-2)';
              inhalTriageTitle.innerHTML = '<span style="color:var(--color-ink);">ไม่พบสัญญาณวิกฤตของทางเดินหายใจส่วนบน:</span>';
              inhalTriageDesc.innerHTML = '<span style="color:var(--color-ink-2);">เฝ้าระวังอาการตามมาตรฐานและประเมินซ้ำเป็นระยะ</span>';
          }

          // 6. Smoke Toxicology: CO & Cyanide
          const cohb = Number(inputCohb.value) || 0;
          const isPreg = checkPregnant.checked;
          const hboThresholdLabel = document.getElementById('hbo-threshold-label');
          if (hboThresholdLabel) hboThresholdLabel.textContent = isPreg ? 'เกณฑ์ COHb ≥15% (หญิงตั้งครรภ์)' : 'เกณฑ์ COHb ≥25%';

          const chkHboCohb = document.getElementById('chk-hbo-cohb');
          const meetsCohbThresh = cohb >= (isPreg ? 15 : 25);
          if (chkHboCohb) chkHboCohb.checked = meetsCohbThresh;

          const chkHboSyncope = document.getElementById('chk-hbo-syncope');
          const chkHboNeuro = document.getElementById('chk-hbo-neuro');
          const chkHboCardiac = document.getElementById('chk-hbo-cardiac');
          const chkHboAcidosis = document.getElementById('chk-hbo-acidosis');

          const manualHboCriteria = (chkHboSyncope && chkHboSyncope.checked) || (chkHboNeuro && chkHboNeuro.checked) || (chkHboCardiac && chkHboCardiac.checked) || (chkHboAcidosis && chkHboAcidosis.checked);

          const coAssessment = BurnEngine.getCOAssessment(cohb, isPreg, {
              syncopeOrComa: inhalChecklist.impairedReflexes || (chkHboSyncope && chkHboSyncope.checked),
              neurologicDeficit: chkHboNeuro && chkHboNeuro.checked,
              cardiacIschemia: chkHboCardiac && chkHboCardiac.checked,
              severeAcidosis: chkHboAcidosis && chkHboAcidosis.checked
          });

          // Dynamic CO Clearance Time
          if (BurnEngine.estimateCOClearanceTime && valCoClearanceTime) {
              const o2Mode = selectCoO2 ? selectCoO2.value : 'nrb_100';
              const clearance = BurnEngine.estimateCOClearanceTime(cohb, 5, o2Mode);
              valCoClearanceTime.textContent = clearance.timeFormatted;
          }

          const isHboIndicated = coAssessment.meetsHboCriteria || manualHboCriteria;
          const coSeverityBadge = document.getElementById('co-severity-badge');
          if (coSeverityBadge) {
              const tierColors = {
                  'NORMAL_OR_LOW': { bg: 'var(--color-paper-3)', color: 'var(--color-ink-2)', text: 'Normal (<10%)' },
                  'MILD_EXPOSURE': { bg: 'var(--color-warn-soft)', color: 'var(--color-warn)', text: 'Mild (10-20%)' },
                  'MODERATE': { bg: 'var(--color-warn-soft)', color: 'var(--color-warn)', text: 'Moderate (20-30%)' },
                  'MODERATE_TO_SEVERE': { bg: 'var(--color-error-line)', color: 'var(--color-error)', text: 'Mod-Severe (30–40%)' },
                  'SEVERE': { bg: 'var(--color-error-line)', color: 'var(--color-error)', text: 'Severe (40-60%)' },
                  'LETHAL': { bg: 'var(--color-error)', color: 'var(--color-paper-2)', text: 'Lethal (>60%)' }
              };
              const cfg = tierColors[coAssessment.severityTier] || tierColors.NORMAL_OR_LOW;
              coSeverityBadge.style.background = cfg.bg; coSeverityBadge.style.color = cfg.color; coSeverityBadge.textContent = cfg.text;
          }

          if (coAssessmentResult) {
              if (isHboIndicated) {
                  coAssessmentResult.innerHTML = `<div style="background: var(--color-error-soft); border: 1.5px solid var(--color-error-line); border-radius: 6px; padding: 8px 10px; color: var(--color-error);"><strong style="display: block; font-size: var(--text-xs);">เข้าเกณฑ์ส่งพิจารณา Hyperbaric Oxygen (HBO)</strong><div style="margin-top: 2px; font-size: var(--text-xs); color: var(--color-error);">• อาการ: ${coAssessment.symptomsDescription}<br>• แผนรักษา: ให้ 100% High-Flow O2 ทันที และประสานส่งต่อศูนย์ HBO Therapy ที่ใกล้ที่สุด</div></div>`;
              } else {
                  coAssessmentResult.innerHTML = `<div style="background: var(--color-success-soft); border: 1.5px solid var(--color-success-line); border-radius: 6px; padding: 8px 10px; color: var(--color-success);"><strong style="display: block; font-size: var(--text-xs);">ยังไม่เข้าเกณฑ์ข้อบ่งชี้ส่ง HBO Therapy</strong><div style="margin-top: 2px; font-size: var(--text-xs); color: var(--color-success);">• อาการ: ${coAssessment.symptomsDescription}<br>• แผนรักษา: ให้ 100% High-Flow O2 ผ่าน Non-Rebreather Mask ต่อเนื่องจนระดับ COHb < 5-10%</div></div>`;
              }
          }

          // Cyanide Dosing & ATLS 11th Presumptive Criteria
          const cnDosing = BurnEngine.getCyanideAntidoteDosing(weight);
          const valThiosulfateDose = document.getElementById('val-thiosulfate-dose');
          if (cnDosing.isValid) {
              valCyanideDose.textContent = `${cnDosing.hydroxocobalaminG} g IV (${cnDosing.hydroxocobalaminMg.toLocaleString()} mg)`;
              if (valThiosulfateDose) {
                  const thiosulfateG = (cnDosing.sodiumThiosulfateMg / 1000).toFixed(1);
                  valThiosulfateDose.textContent = `${thiosulfateG} g (${cnDosing.sodiumThiosulfateMl} mL 25%)`;
              }
          } else {
              valCyanideDose.textContent = 'กรุณาใส่น้ำหนักผู้ป่วย';
              if (valThiosulfateDose) valThiosulfateDose.textContent = '--';
          }

          if (BurnEngine.evaluatePresumptiveCyanideToxicity && valCnPresumptiveResult) {
              const lactateVal = Number(inputLactate ? inputLactate.value : 0) || 0;
              const cnPresumptive = BurnEngine.evaluatePresumptiveCyanideToxicity({
                  enclosedSpace: inhalChecklist.enclosedSpace,
                  alteredConsciousnessOrCPR: inhalChecklist.impairedReflexes || (chkHboSyncope && chkHboSyncope.checked),
                  persistentHypotension: isHypo,
                  lactateGte10: lactateVal >= 10.0,
                  cohbGt10: cohb > 10
              });

              if (cnPresumptive.isPresumptiveCyanide) {
                  valCnPresumptiveResult.style.background = 'var(--color-error-soft)';
                  valCnPresumptiveResult.style.borderColor = 'var(--color-error-line)';
                  valCnPresumptiveResult.style.color = 'var(--color-error)';
                  valCnPresumptiveResult.innerHTML = `<strong>เข้าเกณฑ์สงสัยพิษไซยาไนด์รุนแรง (ATLS 11th Ch 9):</strong> พบข้อบ่งชี้ ${cnPresumptive.criteriaMetCount} ข้อ (${cnPresumptive.criteriaList.join(', ')}) → แนะนำให้ <strong>Hydroxocobalamin (Cyanokit)</strong> ทันที`;
              } else {
                  valCnPresumptiveResult.style.background = 'var(--color-paper-2)';
                  valCnPresumptiveResult.style.borderColor = 'var(--color-rule-2)';
                  valCnPresumptiveResult.style.color = 'var(--color-ink-2)';
                  valCnPresumptiveResult.innerHTML = `<strong>เกณฑ์สงสัย ATLS 11th:</strong> เข้าเกณฑ์ ${cnPresumptive.criteriaMetCount}/5 ข้อ (ไฟไหม้ในที่ปิด + โคม่า/CPR + ช็อก + Lactate ≥8-10 + COHb >10%)`;
              }
          }

          // 7. ABA Referral Criteria
          if (abaContainer && BurnEngine.ABA_REFERRAL_CRITERIA) {
              const hasSpecialAreas = hasPaintedRegions && Object.keys(paintedRegions).some(k =>
                  ['head_ant', 'head_post', 'hand_r_ant', 'hand_r_post', 'hand_l_ant', 'hand_l_post',
                   'foot_r_ant', 'foot_r_post', 'foot_l_ant', 'foot_l_post', 'genitalia'].includes(k) &&
                  paintedRegions[k] > 0
              );
              const has3rdDeg = hasPaintedRegions && Object.values(paintedRegions).some(deg => deg >= 3);

              const autoCriteria = {
                  'aba_tbsa10': resuscitativeTbsa >= 10,
                  'aba_special_areas': hasSpecialAreas,
                  'aba_full_thickness': has3rdDeg || (tbsaRes && tbsaRes.deg3Pct > 0),
                  'aba_electrical': isElectrical,
                  'aba_chemical': selectMechanism.value === 'chemical',
                  'aba_inhalation': inhalEval.recommendation !== 'OBSERVE',
                  'aba_pediatric': age < 15
              };

              let checkedCount = 0;
              BurnEngine.ABA_REFERRAL_CRITERIA.forEach(item => {
                  const chk = document.getElementById(item.id);
                  if (chk) {
                      if (abaManualStates[item.id] !== undefined) {
                          chk.checked = abaManualStates[item.id];
                      } else if (autoCriteria[item.id] !== undefined) {
                          chk.checked = Boolean(autoCriteria[item.id]);
                      }
                      if (chk.checked) checkedCount++;
                  }
              });

              if (abaReferralBadge) {
                  abaReferralBadge.textContent = `${checkedCount}/10 ข้อ`;
                  abaReferralBadge.style.background = checkedCount > 0 ? 'var(--color-error-soft)' : 'var(--color-success-soft)';
                  abaReferralBadge.style.color = checkedCount > 0 ? 'var(--color-error)' : 'var(--color-success)';
              }
              if (abaReferralBanner) {
                  if (checkedCount > 0) {
                      abaReferralBanner.style.background = 'var(--color-error-soft)'; abaReferralBanner.style.borderColor = 'var(--color-error-line)'; abaReferralBanner.style.color = 'var(--color-error)';
                      abaReferralBanner.innerHTML = `<strong>เข้าเกณฑ์ส่งต่อศูนย์รักษาแผลไหม้ (Burn Center Referral):</strong> พบข้อบ่งชี้ ${checkedCount} ข้อ: แนะนำเตรียมส่งต่อ`;
                  } else {
                      abaReferralBanner.style.background = 'var(--color-success-soft)'; abaReferralBanner.style.borderColor = 'var(--color-success-line)'; abaReferralBanner.style.color = 'var(--color-success)';
                      abaReferralBanner.innerHTML = `<strong>ยังไม่เข้าเกณฑ์ส่งต่อศูนย์เฉพาะทาง:</strong> ดูแลรักษาตามมาตรฐานในโรงพยาบาลทั่วไป`;
                  }
              }
          }
      }

      // ═══════════════════════════════════════════════
      // Copy Clinical EMR Note
      // ═══════════════════════════════════════════════
      document.getElementById('btn-copy-emr').addEventListener('click', function () {
          const age = inputAge.value;
          const weight = inputWeight.value;
          const elapsed = inputElapsed.value;
          const prehospital = inputPrehospital.value;
          const mech = selectMechanism.options[selectMechanism.selectedIndex].text;
          const tbsa = valResuscitativeTbsa.textContent;
          const first8h = valFirst8hRate.textContent;
          const total24h = valTotal24h.textContent;
          const parklandTotal = valParklandTotal.textContent;
          const parklandFirst8h = valParklandFirst8hRate ? valParklandFirst8hRate.textContent : '--';
          const parklandNext16h = valParklandNext16hRate ? valParklandNext16hRate.textContent : '--';
          const prehospitalRate = document.getElementById('val-prehospital-rate') ? document.getElementById('val-prehospital-rate').textContent : '--';
          const targetUo = valTargetUoText.textContent;
          const cyanide = valCyanideDose.textContent;
          const thiosulfate = document.getElementById('val-thiosulfate-dose') ? document.getElementById('val-thiosulfate-dose').textContent : '--';
          const coSeverity = document.getElementById('co-severity-badge') ? document.getElementById('co-severity-badge').textContent : '--';
          const coClearance = valCoClearanceTime ? valCoClearanceTime.textContent : '--';
          const abaBadge = document.getElementById('aba-referral-badge') ? document.getElementById('aba-referral-badge').textContent : '0/10';
          const isHypo = checkHypotensive.checked;
          const shockBolusNote = isHypo ? `\n- Resuscitation Shock Bolus: Warmed LR ${Math.round(weight * selectedBolusMlKg).toLocaleString()} mL (${selectedBolusMlKg} mL/kg) IV in 15-30 min` : '';
          const pedsMaintenanceNote = (Number(weight) > 0 && Number(weight) <= 30)
              ? `\n  * Pediatric Maintenance Fluid: D5LR ${valPedsRate.textContent} (Holliday-Segar for <= 30 kg)`
              : '';

          const note = `[MNRH ED BURN RESUSCITATION NOTE]
  - Patient: Age ${age} yo, Weight ${weight} kg
  - Burn Mechanism: ${mech} | Time post-burn: ${elapsed} hours | Prehospital fluid: ${prehospital} mL
  - Total Resuscitative %TBSA: ${tbsa}% (2nd & 3rd Degree, Lund & Browder age-adjusted)${shockBolusNote}
  - Fluid Resuscitation Plan:
    * EMS Initial Rate: ${prehospitalRate} (ATLS Table 8-3)
    * Modified Brooke / ATLS 11th (${badgeGuidelineCoeff.textContent}):
      - Total 24h: ${total24h}
      - 1st 8h / Catch-up Infusion Rate: ${first8h} (Warmed Lactated Ringer's)
      - Next 16h Infusion Rate: ${valNext16hRate.textContent}
    * Classic Parkland (4 mL/kg/%):
      - Total 24h: ${parklandTotal}
      - 1st 8h / Catch-up Infusion Rate: ${parklandFirst8h}
      - Next 16h Infusion Rate: ${parklandNext16h}${pedsMaintenanceNote}
    * Target Urine Output: ${targetUo}
  - Toxicology & Airway:
    * Inhalation Risk: ${inhalTriageTitle.textContent}
    * Carbon Monoxide: COHb ${inputCohb.value}% (${coSeverity}) | Est. 100% O2 Clearance Time: ${coClearance}
    * Cyanide Antidotes: Cyanokit ${cyanide} | Alt: Na Thiosulfate 25% ${thiosulfate} (Lactate ${inputLactate ? inputLactate.value : '--'} mmol/L)
  - ABA 2023 Referral Criteria: ${abaBadge} met`;

          if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(note).then(() => {
                  alert('คัดลอกบันทึกเวชระเบียน (EMR Note) เรียบร้อยแล้ว!');
              }).catch(() => {
                  prompt('คัดลอกข้อความด้านล่าง:', note);
              });
          } else {
              prompt('คัดลอกข้อความด้านล่าง:', note);
          }
      }, { signal });

      // ═══════════════════════════════════════════════
      // Initialize Navigation & Initial Calculation
      // ═══════════════════════════════════════════════
      if (typeof ED_COMPONENTS !== 'undefined' && ED_COMPONENTS.injectNavBar) {
          ED_COMPONENTS.injectNavBar(undefined, '../docs/logo-top-bar.png',
              'Burn Management & Resuscitation Hub — ATLS 11th edition, ABA 2023, Tintinalli 9th', 'Burn Hub');
      }
      recalculateAll(false);
  })();
  readyQueue.forEach((fn) => fn());

  const handlers = {
    h0(event) { window.print(); }
  };
  return {
    handlers,
    cleanup() {
      ac.abort();
      timers.interval.forEach((id) => window.clearInterval(id));
      timers.timeout.forEach((id) => window.clearTimeout(id));
      timers.frame.forEach((id) => window.cancelAnimationFrame(id));
    },
  };
}
