/* eslint-disable */
// Electrolyte & Acid-Base Hub — ED MNRH: the page's original script, run on the React-rendered page.
// Listeners carry the page's AbortSignal and go when the page unmounts.
import { ELECTROLYTE_ENGINE } from '../../../engines/electrolyte-engine.js';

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

  // Tab switching with View Transitions support
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  function switchTab(targetId) {
      tabBtns.forEach(b => {
          const isMatch = b.dataset.tab === targetId;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });
      tabPanels.forEach(p => {
          p.classList.toggle('active', p.id === targetId);
      });
  }

  tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
          const target = btn.dataset.tab;
          if (document.startViewTransition) {
              document.startViewTransition(() => switchTab(target));
          } else {
              switchTab(target);
          }
      }, { signal });
  });

  // Slider & Input 2-way Binding helper
  function bindSliderInput(sliderId, inputId) {
      const slider = document.getElementById(sliderId);
      const input = document.getElementById(inputId);
      if (!slider || !input) return;
      slider.addEventListener('input', (e) => {
          input.value = e.target.value;
      }, { signal });
      input.addEventListener('input', (e) => {
          slider.value = e.target.value;
      }, { signal });
  }

  bindSliderInput('na-target-slider', 'na-target-delta');
  bindSliderInput('k-iv-rate-slider', 'k-iv-rate-input');

  // 1-Tap Preset Chip Handlers
  document.querySelectorAll('.chip-btn').forEach(chip => {
      chip.addEventListener('click', (e) => {
          const targetInputId = e.target.dataset.set;
          const targetVal = e.target.dataset.val;
          const inputEl = document.getElementById(targetInputId);
          if (inputEl) {
              inputEl.value = targetVal;
              syncInputs(targetInputId, targetVal);
              recalc();
          }
      }, { signal });
  });

  // ═══════════════════════════════════════════
  // CLINICAL LAB REFERENCE RANGES & STYLING
  // ═══════════════════════════════════════════
  const LAB_RANGES = {
      'fs-na': { min: 135, max: 145 },
      'na-measured': { min: 135, max: 145 },
      'gap-na': { min: 135, max: 145 },
      'hyperna-val': { min: 135, max: 145 },

      'fs-k': { min: 3.5, max: 5.0 },
      'hypok-val': { min: 3.5, max: 5.0 },

      'fs-cl': { min: 96, max: 106 },
      'gap-cl': { min: 96, max: 106 },

      'fs-hco3': { min: 22, max: 29 },
      'acid-hco3-curr': { min: 22, max: 29 },
      'gap-hco3': { min: 22, max: 29 },

      'fs-bun': { min: 7, max: 20 },
      'gap-bun': { min: 7, max: 20 },

      'fs-cr': { min: 0.6, max: 1.2 },
      'fe-s-cr': { min: 0.6, max: 1.2 },

      'fs-glu': { min: 70, max: 140 },
      'na-glucose': { min: 70, max: 140 },
      'gap-glu': { min: 70, max: 140 },

      'fs-egfr': { min: 90, max: 999 },

      'fs-ica': { min: 1.15, max: 1.33 },
      'min-ica': { min: 1.15, max: 1.33 },

      'fs-total-ca': { min: 8.5, max: 10.5 },
      'min-total-ca': { min: 8.5, max: 10.5 },
      'fe-s-ca': { min: 8.5, max: 10.5 },

      'fs-alb': { min: 3.5, max: 5.0 },
      'min-ca-alb': { min: 3.5, max: 5.0 },
      'gap-alb': { min: 3.5, max: 5.0 },

      'fs-mg': { min: 1.7, max: 2.4 },
      'min-mg': { min: 1.7, max: 2.4 },

      'fs-po4': { min: 2.5, max: 4.5 },
      'min-po4': { min: 2.5, max: 4.5 },

      'fs-ph': { min: 7.35, max: 7.45 },
      'acid-ph': { min: 7.35, max: 7.45 },

      'fs-pco2': { min: 35, max: 45 },
      'acid-pco2': { min: 35, max: 45 },

      'fs-osm': { min: 275, max: 295 },
      'gap-meas-osm': { min: 275, max: 295 },

      'fs-ethanol': { min: 0, max: 0 },

      'fs-u-na': { min: 20, max: 40 },
      'gap-u-na': { min: 20, max: 40 },

      'fs-u-k': { min: 20, max: 80 },
      'gap-u-k': { min: 20, max: 80 },

      'fs-u-cl': { min: 20, max: 40 },
      'gap-u-cl': { min: 20, max: 40 },

      'fs-u-cr': { min: 20, max: 300 },
      'fe-u-cr': { min: 20, max: 300 },

      'fs-u-urea': { min: 200, max: 1500 },
      'fe-u-urea': { min: 200, max: 1500 },

      'fs-u-urate': { min: 15, max: 60 },
      'fe-u-urate': { min: 15, max: 60 },

      'fe-u-ca': { min: 5, max: 20 },
      'fe-s-urea': { min: 15, max: 45 },
      'fe-s-urate': { min: 3.5, max: 7.2 }
  };

  function updateInputLabColor(el, valStr) {
      if (!el) return;
      el.classList.remove('lab-low', 'lab-normal', 'lab-high');
      if (valStr === '' || valStr === null || valStr === undefined) return;
      const num = parseFloat(valStr);
      if (isNaN(num)) return;
      const range = LAB_RANGES[el.id];
      if (!range) return;

      if (num < range.min) {
          el.classList.add('lab-low');
      } else if (num > range.max) {
          el.classList.add('lab-high');
      } else {
          el.classList.add('lab-normal');
      }
  }

  // Universal 2-Way Reactive Sync Map
  const syncMap = {
      'fs-na': ['na-measured', 'gap-na', 'hyperna-val'],
      'na-measured': ['fs-na', 'gap-na', 'hyperna-val'],
      'gap-na': ['fs-na', 'na-measured', 'hyperna-val'],
      'hyperna-val': ['fs-na', 'na-measured', 'gap-na'],

      'fs-k': ['hypok-val'],
      'hypok-val': ['fs-k'],

      'fs-cl': ['gap-cl'],
      'gap-cl': ['fs-cl'],

      'fs-hco3': ['acid-hco3-curr', 'gap-hco3'],
      'acid-hco3-curr': ['fs-hco3', 'gap-hco3'],
      'gap-hco3': ['fs-hco3', 'acid-hco3-curr'],

      'fs-bun': ['gap-bun'],
      'gap-bun': ['fs-bun'],

      'fs-cr': ['fe-s-cr'],
      'fe-s-cr': ['fs-cr'],

      'fs-glu': ['na-glucose', 'gap-glu'],
      'na-glucose': ['fs-glu', 'gap-glu'],
      'gap-glu': ['fs-glu', 'na-glucose'],

      'fs-ica': ['min-ica'],
      'min-ica': ['fs-ica'],

      'fs-total-ca': ['min-total-ca', 'fe-s-ca'],
      'min-total-ca': ['fs-total-ca', 'fe-s-ca'],
      'fe-s-ca': ['fs-total-ca', 'min-total-ca'],

      'fs-alb': ['min-ca-alb', 'gap-alb'],
      'min-ca-alb': ['fs-alb', 'gap-alb'],
      'gap-alb': ['fs-alb', 'min-ca-alb'],

      'fs-mg': ['min-mg'],
      'min-mg': ['fs-mg'],

      'fs-po4': ['min-po4'],
      'min-po4': ['fs-po4'],

      'fs-ph': ['acid-ph'],
      'acid-ph': ['fs-ph'],

      'fs-pco2': ['acid-pco2'],
      'acid-pco2': ['fs-pco2'],

      'fs-osm': ['gap-meas-osm'],
      'gap-meas-osm': ['fs-osm'],

      'fs-ethanol': ['gap-ethanol'],
      'gap-ethanol': ['fs-ethanol'],

      'fs-u-na': ['gap-u-na'],
      'gap-u-na': ['fs-u-na'],

      'fs-u-k': ['gap-u-k'],
      'gap-u-k': ['fs-u-k'],

      'fs-u-cl': ['gap-u-cl'],
      'gap-u-cl': ['fs-u-cl'],

      'fs-u-cr': ['fe-u-cr'],
      'fe-u-cr': ['fs-u-cr'],

      'fs-u-urea': ['fe-u-urea'],
      'fe-u-urea': ['fs-u-urea'],

      'fs-u-urate': ['fe-u-urate'],
      'fe-u-urate': ['fs-u-urate']
  };

  // Copies a value to the same lab on other tabs. recalc() follows from the general input listener below.
  function syncInputs(sourceId, value) {
      const sourceEl = document.getElementById(sourceId);
      updateInputLabColor(sourceEl, value);

      const targets = syncMap[sourceId];
      if (targets) {
          targets.forEach(tId => {
              const el = document.getElementById(tId);
              if (el && el.value !== value) {
                  el.value = value;
                  updateInputLabColor(el, value);
              }
          });
      }
  }

  // Bind sync & color highlight to all mapped inputs
  Object.keys(syncMap).forEach(id => {
      const el = document.getElementById(id);
      if (el) {
          el.addEventListener('input', (e) => syncInputs(id, e.target.value), { signal });
      }
  });

  // Other inputs with range styling
  ['fs-egfr', 'fe-s-urea', 'fe-s-urate', 'fe-u-ca'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
          el.addEventListener('input', (e) => {
              updateInputLabColor(el, e.target.value);
          }, { signal });
      }
  });

  // Toggle Flowsheet View
  const flowsheetEl = document.getElementById('inline-lab-flowsheet');
  const toggleIcon = document.getElementById('toggle-flowsheet-icon');
  document.getElementById('btn-toggle-flowsheet').addEventListener('click', () => {
      const isHidden = flowsheetEl.style.display === 'none';
      flowsheetEl.style.display = isHidden ? 'block' : 'none';
      toggleIcon.textContent = isHidden ? '▲' : '▼';
  }, { signal });

  // Load Normal Template (Soft Green highlighting)
  document.getElementById('btn-load-normal-labs').addEventListener('click', () => {
      document.getElementById('pt-weight').value = '60';
      document.getElementById('pt-age').value = '60';
      const normalVals = {
          'fs-na': '140', 'fs-k': '4.0', 'fs-cl': '106', 'fs-hco3': '24',
          'fs-bun': '15', 'fs-cr': '1.0', 'fs-glu': '100', 'fs-egfr': '90',
          'fs-ica': '1.22', 'fs-total-ca': '9.5', 'fs-alb': '4.0', 'fs-mg': '2.0',
          'fs-po4': '3.5', 'fs-ph': '7.40', 'fs-pco2': '40', 'fs-osm': '290',
          'fs-ethanol': '0', 'fs-u-na': '30', 'fs-u-k': '40', 'fs-u-cl': '30',
          'fs-u-cr': '100', 'fs-u-urea': '800', 'fs-u-urate': '35',
          'fe-s-urea': '32', 'fe-s-urate': '5.0', 'fe-u-ca': '10'
      };
      Object.entries(normalVals).forEach(([id, val]) => {
          const el = document.getElementById(id);
          if (el) {
              el.value = val;
              syncInputs(id, val);
          }
      });
      recalc();
      showToast('↺ Loaded Normal Laboratory Template');
  }, { signal });

  // Clear All Labs & Demographics (Reset to empty & clean white)
  const PATIENT_FIELD_IDS = [
          'pt-hn', 'pt-weight', 'pt-age',
          'fs-na', 'fs-k', 'fs-cl', 'fs-hco3', 'fs-bun', 'fs-cr', 'fs-glu', 'fs-egfr',
          'fs-ica', 'fs-total-ca', 'fs-alb', 'fs-mg', 'fs-po4', 'fs-ph', 'fs-pco2',
          'fs-osm', 'fs-ethanol', 'fs-u-na', 'fs-u-k', 'fs-u-cl', 'fs-u-cr', 'fs-u-urea', 'fs-u-urate',
          'na-measured', 'na-glucose', 'hyperna-val', 'hypok-val', 'acid-hco3-curr', 'acid-ph', 'acid-pco2', 'acid-aki-stage',
          'min-ica', 'min-total-ca', 'min-ca-alb', 'min-mg', 'min-po4',
          'gap-na', 'gap-cl', 'gap-hco3', 'gap-alb', 'gap-meas-osm', 'gap-bun', 'gap-glu', 'gap-ethanol',
          'gap-u-na', 'gap-u-k', 'gap-u-cl', 'fe-u-cr', 'fe-s-cr', 'fe-u-urea', 'fe-s-urea',
          'fe-u-urate', 'fe-s-urate', 'fe-u-ca', 'fe-s-ca'
  ];
  function clearPatientFields() {
      PATIENT_FIELD_IDS.forEach(id => {
          const el = document.getElementById(id);
          el.value = '';
          el.classList.remove('lab-low', 'lab-normal', 'lab-high');
      });
  }
  document.getElementById('btn-clear-labs').addEventListener('click', () => {
      clearPatientFields();
      recalc();
      showToast('Cleared All Inputs');
  }, { signal });

  function showToast(msg) {
      const toast = document.getElementById('toast-msg');
      toast.textContent = msg;
      toast.style.display = 'block';
      setTimeout(() => { toast.style.display = 'none'; }, 2200);
  }

  // ═══════════════════════════════════════════
  // MAIN RECALCULATION CONTROLLER
  // ═══════════════════════════════════════════
  // Decisions made by recalc(). The print sheet and the HIS note read these instead of deciding again,
  // so an order can never contradict what the screen says.
  let kInfusion = null;       // calcPotassiumInfusion() result, or null when IV KCl is contraindicated
  let bicarbDecision = null;  // evaluateBicarbonateIndication() result
  let bicarbDeficit = null;   // calcBicarbonateDeficit() result
  let isAlkalemic = false;
  const ENTER_WEIGHT = '-- (enter weight)';

  function recalc() {
      const weightStr = document.getElementById('pt-weight').value.trim();
      const ageStr = document.getElementById('pt-age').value.trim();
      const weight = weightStr !== '' ? parseFloat(weightStr) : null;
      const age = ageStr !== '' ? parseInt(ageStr) : null;
      const sex = document.querySelector('input[name="pt-sex"]:checked')?.value || 'male';
      const egfrStr = document.getElementById('fs-egfr').value.trim();
      const albStr = document.getElementById('fs-alb').value.trim();
      const gluStr = document.getElementById('fs-glu').value.trim();

      const egfr = egfrStr !== '' ? parseFloat(egfrStr) : null;
      const alb = albStr !== '' ? parseFloat(albStr) : null;
      const glu = gluStr !== '' ? parseFloat(gluStr) : 100; // default for glucose shift if needed

      // 1. TBW & Patient Context Sub-strip
      let tbw = null; // no weight, no weight-based rate
      if (weight !== null && age !== null) {
          tbw = ELECTROLYTE_ENGINE.calcTBW(weight, sex, age);
          document.getElementById('disp-tbw').textContent = `${tbw} L`;
      } else if (weight !== null) {
          tbw = ELECTROLYTE_ENGINE.calcTBW(weight, sex, 60);
          document.getElementById('disp-tbw').textContent = `${tbw} L`;
      } else {
          document.getElementById('disp-tbw').textContent = '--';
      }

      const renalTierEl = document.getElementById('disp-renal-tier');
      if (egfr !== null) {
          if (egfr < 30) {
              renalTierEl.textContent = `eGFR ${egfr} mL/min (Severe AKI/ESRD - Dose Adjust!)`;
              renalTierEl.style.color = 'var(--signal-red)';
          } else if (egfr < 60) {
              renalTierEl.textContent = `eGFR ${egfr} mL/min (Moderate CKD)`;
              renalTierEl.style.color = 'var(--signal-amber)';
          } else {
              renalTierEl.textContent = `eGFR ${egfr} mL/min (Normal / Mild)`;
              renalTierEl.style.color = 'var(--signal-emerald)';
          }
      } else {
          renalTierEl.textContent = '--';
          renalTierEl.style.color = 'var(--graphite)';
      }

      const albStatusEl = document.getElementById('disp-alb-status');
      if (alb !== null) {
          if (alb < 3.0) {
              albStatusEl.textContent = `${alb} g/dL (Severe Hypoalbuminemia)`;
              albStatusEl.style.color = 'var(--signal-amber)';
          } else {
              albStatusEl.textContent = `${alb} g/dL (Normal)`;
              albStatusEl.style.color = 'var(--signal-emerald)';
          }
      } else {
          albStatusEl.textContent = '--';
          albStatusEl.style.color = 'var(--graphite)';
      }

      // 2. Sodium Calculations
      const measNaStr = document.getElementById('na-measured').value.trim();
      const measNa = measNaStr !== '' ? parseFloat(measNaStr) : null;
      const naGlu = gluStr !== '' ? parseFloat(gluStr) : 100;
      const naContraAlert = document.getElementById('na-hyper-contraindicated-alert');

      if (measNa !== null) {
          const corrHillier = ELECTROLYTE_ENGINE.calcCorrectedSodium(measNa, naGlu, 'hillier');
          const corrKatz = ELECTROLYTE_ENGINE.calcCorrectedSodium(measNa, naGlu, 'katz');
          document.getElementById('disp-corr-na-hillier').textContent = corrHillier;
          document.getElementById('disp-corr-na-katz').textContent = corrKatz;

          if (measNa >= 135) {
              // Patient is Normonatremic or Hypernatremic -> Block Hyponatremia IV Treatment in Part A
              if (naContraAlert) {
                  naContraAlert.style.display = 'flex';
                  document.getElementById('disp-na-contra-val').textContent = measNa;
              }
              document.getElementById('disp-3pct-bolus').textContent = 'CONTRAINDICATED';
              document.getElementById('disp-3pct-bolus').style.color = '#fca5a5';
              document.getElementById('disp-3pct-bolus-subtitle').textContent = `Na⁺ ${measNa} ≥ 135 mEq/L — 3% NaCl is contraindicated`;
              document.getElementById('disp-delta-na-liter').textContent = 'N/A';
              document.getElementById('disp-adrogue-rate').textContent = 'Blocked (Na⁺ ≥ 135)';
              document.getElementById('disp-adrogue-rate').style.color = 'var(--signal-red)';
              document.getElementById('na-fluid-alert').style.display = 'none';
          } else {
              // Hyponatremic (Na < 135) -> Normal Part A calculations
              if (naContraAlert) naContraAlert.style.display = 'none';
              const isPediatric = age !== null && age < 15; // age 0 is an infant, not a missing age
              const bolus = ELECTROLYTE_ENGINE.calcHyponatremiaBolus(isPediatric ? weight : (weight || 60), isPediatric);
              document.getElementById('disp-3pct-bolus').textContent = bolus ? `${bolus.bolusRange || bolus.bolusMl + ' mL'}` : ENTER_WEIGHT;
              document.getElementById('disp-3pct-bolus').style.color = '#fef08a';
              document.getElementById('disp-3pct-bolus-subtitle').textContent = isPediatric ? 'Pediatric 2 mL/kg over 10-20 min' : 'Adult fixed bolus over 10-20 min';

              // Adrogue-Madias
              const fluid = document.getElementById('na-fluid-choice').value;
              const deltaTarget = parseFloat(document.getElementById('na-target-delta').value) || 6;
              const deltaLiter = ELECTROLYTE_ENGINE.calcAdrogueMadias(measNa, fluid, tbw);
              document.getElementById('disp-delta-na-liter').textContent = deltaLiter === null ? '-- mEq/L' : `${deltaLiter > 0 ? '+' : ''}${deltaLiter} mEq/L`;

              const fluidAlert = document.getElementById('na-fluid-alert');
              if (deltaLiter !== null && deltaLiter <= 0) {
                  fluidAlert.style.display = 'flex';
              } else {
                  fluidAlert.style.display = 'none';
              }

              const infusion = ELECTROLYTE_ENGINE.calcHyponatremiaInfusionRate(deltaTarget, deltaLiter);
              if (infusion && infusion.mlPerHour > 0) {
                  document.getElementById('disp-adrogue-rate').textContent = `${infusion.mlPerHour} mL/hr`;
                  document.getElementById('disp-adrogue-rate').style.color = 'var(--signal-orange)';
              } else {
                  document.getElementById('disp-adrogue-rate').textContent = deltaLiter === null ? ENTER_WEIGHT : '-- mL/hr';
                  document.getElementById('disp-adrogue-rate').style.color = 'var(--signal-orange)';
              }
          }
      } else {
          if (naContraAlert) naContraAlert.style.display = 'none';
          document.getElementById('disp-corr-na-hillier').textContent = '--';
          document.getElementById('disp-corr-na-katz').textContent = '--';
          document.getElementById('disp-3pct-bolus').textContent = '100 - 150 mL';
          document.getElementById('disp-3pct-bolus').style.color = '#fef08a';
          document.getElementById('disp-3pct-bolus-subtitle').textContent = 'Infuse over 10-20 minutes';
          document.getElementById('disp-delta-na-liter').textContent = '-- mEq/L';
          document.getElementById('disp-adrogue-rate').textContent = '-- mL/hr';
          document.getElementById('disp-adrogue-rate').style.color = 'var(--signal-orange)';
          document.getElementById('na-fluid-alert').style.display = 'none';
      }

      // Hypernatremia FWD
      const hyperNaStr = document.getElementById('hyperna-val').value.trim();
      const hyperNa = hyperNaStr !== '' ? parseFloat(hyperNaStr) : (measNa !== null && measNa > 140 ? measNa : null);
      if (hyperNa !== null && hyperNa > 140) {
          const fwd = ELECTROLYTE_ENGINE.calcFreeWaterDeficit(hyperNa, tbw, 140);
          document.getElementById('disp-fwd-liters').textContent = fwd ? `${fwd.totalFwdLiters} L` : ENTER_WEIGHT;
          document.getElementById('disp-fwd-d5w-rate').textContent = fwd ? `${fwd.d5wHourlyRateMlHr} mL/hr` : ENTER_WEIGHT;
      } else if (hyperNa !== null) {
          document.getElementById('disp-fwd-liters').textContent = `0.0 L`;
          document.getElementById('disp-fwd-d5w-rate').textContent = `0 mL/hr (Na ≤ 140 mEq/L — No Free Water Deficit)`;
      } else {
          document.getElementById('disp-fwd-liters').textContent = `-- L`;
          document.getElementById('disp-fwd-d5w-rate').textContent = `-- mL/hr`;
      }

      // 3. Potassium Calculations
      const hypokStr = document.getElementById('hypok-val').value.trim();
      const hypok = hypokStr !== '' ? parseFloat(hypokStr) : null;
      const kHypoContraAlert = document.getElementById('k-hypo-contraindicated-alert');

      if (hypok !== null) {
          // Part A Alert: If hypokalemic, warn that insulin/salbutamol are contraindicated
          if (hypok < 3.5) {
              if (kHypoContraAlert) {
                  kHypoContraAlert.style.display = 'flex';
                  document.getElementById('disp-k-contra-val').textContent = hypok;
              }
          } else {
              if (kHypoContraAlert) kHypoContraAlert.style.display = 'none';
          }

          const kDef = ELECTROLYTE_ENGINE.calcPotassiumDeficit(hypok);
          if (hypok >= 5.0) {
              document.getElementById('disp-hypok-severity').innerHTML = '<span style="color:var(--clin-danger); font-weight:700;">Hyperkalemic (≥5.0) — See Part A Protocol</span>';
              document.getElementById('disp-hypok-deficit').textContent = '0 mEq';
          } else {
              document.getElementById('disp-hypok-severity').textContent = kDef.severity;
              document.getElementById('disp-hypok-deficit').textContent = `~${kDef.deficitMeq} mEq`;
          }
      } else {
          if (kHypoContraAlert) kHypoContraAlert.style.display = 'none';
          document.getElementById('disp-hypok-severity').textContent = '--';
          document.getElementById('disp-hypok-deficit').textContent = '-- mEq';
      }

      // IV Drip Auto-Generator with Route Switch
      const kRoute = document.querySelector('input[name="k-iv-route"]:checked')?.value || 'peripheral';
      const isCentralK = kRoute === 'central';
      const kFluidSel = document.getElementById('k-iv-fluid').value;
      const kFluidVol = kFluidSel.startsWith('500') ? 500 : 1000;
      const kclMeqAdded = parseFloat(document.getElementById('k-iv-meq').value) || 40;
      const kPumpRate = parseFloat(document.getElementById('k-iv-rate-input').value) || parseFloat(document.getElementById('k-iv-rate-slider').value) || 100;
      const kAlertEl = document.getElementById('k-safety-alert');

      if (hypok !== null && hypok >= 5.0) {
          // Hyperkalemic -> BLOCK IV KCl
          kInfusion = null;
          document.getElementById('disp-k-delivery-rate').textContent = '0.0 mEq/hr';
          document.getElementById('disp-k-duration').textContent = 'N/A — IV KCl Infusion is Blocked';
          kAlertEl.className = 'alert-box alert-danger';
          kAlertEl.innerHTML = `<span><strong>CONTRAINDICATED:</strong> Serum K⁺ is ${hypok} mEq/L (≥ 5.0 mEq/L). Intravenous Potassium infusion is <strong>STRICTLY CONTRAINDICATED</strong> (risk of fatal hyperkalemic arrest). Follow Emergency Hyperkalemia Protocol in Part A above!</span>`;
      } else {
          const kInfusionResult = kInfusion = ELECTROLYTE_ENGINE.calcPotassiumInfusion({
              fluidVolumeMl: kFluidVol,
              kclMeqAdded: kclMeqAdded,
              pumpRateMlHr: kPumpRate,
              isCentralLine: isCentralK,
              serumK: hypok
          });

          if (kInfusionResult) {
              document.getElementById('disp-k-delivery-rate').textContent = `${kInfusionResult.rateMeqHr} mEq/hr`;
              document.getElementById('disp-k-duration').textContent = `${kInfusionResult.bottleDurationHrs} hrs per ${kFluidVol} mL bottle (${kInfusionResult.concMeqL} mEq/L)`;

              if (kInfusionResult.safety.isBlocked) {
                  kAlertEl.className = 'alert-box alert-danger';
                  kAlertEl.innerHTML = `<span><strong>BLOCKED:</strong> ${kInfusionResult.safety.warnings.join('<br>')}</span>`;
              } else if (!kInfusionResult.safety.isSafe) {
                  kAlertEl.className = 'alert-box alert-warning';
                  kAlertEl.innerHTML = `<span><strong>CAUTION:</strong> ${kInfusionResult.safety.warnings.join('<br>')}</span>`;
              } else {
                  kAlertEl.className = 'alert-box alert-success';
                  kAlertEl.innerHTML = `<span>✓ Safe infusion for ${isCentralK ? 'Central Venous Line' : 'Peripheral line'} (${kInfusionResult.rateMeqHr} mEq/hr, ${kInfusionResult.concMeqL} mEq/L).</span>`;
              }
          }
      }

      // 4. Acidosis & Bicarbonate
      const currHco3Str = document.getElementById('acid-hco3-curr').value.trim();
      const currHco3 = currHco3Str !== '' ? parseFloat(currHco3Str) : null;
      const targetHco3 = parseFloat(document.getElementById('acid-hco3-target').value) || 15;
      const isSevereAcid = document.getElementById('acid-severe-switch').checked;
      const bicarbForm = document.getElementById('acid-formulation').value;
      const phStr = document.getElementById('acid-ph').value.trim();
      const ph = phStr !== '' ? parseFloat(phStr) : null; // never assume a pH
      const acidAlkalemiaAlert = document.getElementById('acid-alkalemia-alert');

      isAlkalemic = ph !== null && (ph >= 7.45 || (currHco3 !== null && currHco3 >= 28 && ph >= 7.40));
      bicarbDeficit = null;

      if (isAlkalemic) {
          if (acidAlkalemiaAlert) {
              acidAlkalemiaAlert.style.display = 'flex';
              document.getElementById('disp-acid-ph-val').textContent = ph;
              document.getElementById('disp-acid-hco3-val').textContent = currHco3 !== null ? currHco3 : '--';
          }
          document.getElementById('disp-bicarb-total').textContent = '0';
          document.getElementById('disp-bicarb-half').textContent = 'Alkalemia present (pH ≥ 7.45) — Sodium Bicarbonate is contraindicated';
      } else {
          if (acidAlkalemiaAlert) acidAlkalemiaAlert.style.display = 'none';

          if (currHco3 !== null && weight === null) {
              document.getElementById('disp-bicarb-total').textContent = `--`;
              document.getElementById('disp-bicarb-half').textContent = `Enter weight`;
          } else if (currHco3 !== null) {
              const bicarbDef = bicarbDeficit = ELECTROLYTE_ENGINE.calcBicarbonateDeficit(weight, currHco3, targetHco3, isSevereAcid);
              if (bicarbDef) {
                  document.getElementById('disp-bicarb-total').textContent = `${bicarbDef.deficitMeq}`;
                  if (bicarbForm === '75') {
                      document.getElementById('disp-bicarb-half').textContent = `50% Target: ~${bicarbDef.halfDeficitMeq} mEq in 4-8h (~${bicarbDef.ampules75HalfExact} amp / ${bicarbDef.volume75MlHalf} mL of 7.5%)`;
                      document.getElementById('disp-bicarb-push-dose').innerHTML = `Give <strong>1 - 2 ampules (50 - 100 mL = 44.6 - 89.2 mEq of 7.5% NaHCO₃)</strong> slow IV push over 2 - 5 min in severe cardiac instability.`;
                      document.getElementById('disp-bicarb-form-badge').textContent = '7.5% GPO (44.6 mEq/amp)';
                      document.getElementById('disp-bicarb-recipe').innerHTML = `Add <strong>3.5 ampules (175 mL = 156 mEq) of 7.5% NaHCO₃</strong> into <strong>825-850 mL D5W</strong> (or <strong>2 ampules in 400-500 mL D5W</strong>) to yield ~150 mEq/L. Infuse at <strong>100 - 250 mL/hr</strong>.`;
                  } else {
                      document.getElementById('disp-bicarb-half').textContent = `50% Target: ~${bicarbDef.halfDeficitMeq} mEq in 4-8h (~${bicarbDef.ampules84HalfExact} amp / ${bicarbDef.volume84MlHalf} mL of 8.4%)`;
                      document.getElementById('disp-bicarb-push-dose').innerHTML = `Give <strong>1 - 2 ampules (50 - 100 mL = 50 - 100 mEq of 8.4% NaHCO₃)</strong> slow IV push over 2 - 5 min in severe cardiac instability.`;
                      document.getElementById('disp-bicarb-form-badge').textContent = '8.4% Int (50 mEq/amp)';
                      document.getElementById('disp-bicarb-recipe').innerHTML = `Add <strong>3 ampules (150 mL = 150 mEq) of 8.4% NaHCO₃</strong> into <strong>850-1000 mL D5W</strong> to yield ~150 mEq/L. Infuse at <strong>100 - 250 mL/hr</strong>.`;
                  }
              } else {
                  document.getElementById('disp-bicarb-total').textContent = `0`;
                  document.getElementById('disp-bicarb-half').textContent = `Target reached (No deficit, Current HCO₃⁻ ≥ Target)`;
              }
          } else {
              document.getElementById('disp-bicarb-total').textContent = `--`;
              document.getElementById('disp-bicarb-half').textContent = `Enter serum HCO₃⁻`;
          }
      }

      const etiology = document.getElementById('acid-etiology').value;
      const pco2 = parseFloat(document.getElementById('acid-pco2').value) || 35;
      const akiStr = document.getElementById('acid-aki-stage').value;
      const akiStage = akiStr === '' ? null : parseInt(akiStr);
      const bicarbInd = bicarbDecision = ELECTROLYTE_ENGINE.evaluateBicarbonateIndication({ etiology, ph, akinStage: akiStage, pco2 });
      const bicarbIndEl = document.getElementById('disp-acid-guidance');
      const salicylateCard = document.getElementById('salicylate-protocol-card');

      if (etiology === 'toxicology_salicylate') {
          salicylateCard.style.display = 'block';
          const salRep = ELECTROLYTE_ENGINE.calcSalicylateAlkalinization({ weightKg: weight, formulation: bicarbForm });
          document.getElementById('disp-salicylate-recipe').textContent = salRep.recipe;
          document.getElementById('disp-salicylate-rate').textContent = salRep.recommendedRateMlHr ?? ENTER_WEIGHT;
      } else {
          salicylateCard.style.display = 'none';
      }

      if (bicarbInd.contraindicated) {
          bicarbIndEl.className = 'alert-box alert-danger';
          bicarbIndEl.innerHTML = `<span><strong>${bicarbInd.summary}</strong></span>`;
      } else if (bicarbInd.recommended) {
          bicarbIndEl.className = 'alert-box alert-success';
          if (etiology === 'lactic_sepsis' && akiStage >= 2) {
              bicarbIndEl.innerHTML = `<span><strong>BICAR-ICU Landmark Evidence (Lancet 2018):</strong> In severe acidemia (pH ≤ 7.20) with AKI Stage 2-3 (n=182), NaHCO₃ infusion significantly <strong>reduced 28-day mortality from 63% to 46%</strong> (p=0.0283, ARR 17%, NNT=6), <strong>reduced RRT requirement from 73% to 51%</strong> (p=0.002, ARR 22%, NNT=5), and increased RRT-free days to 24 vs 20 days (p=0.006).</span>`;
          } else {
              bicarbIndEl.innerHTML = `<span><strong>${bicarbInd.summary}</strong></span>`;
          }
      } else {
          bicarbIndEl.className = 'alert-box alert-warning';
          bicarbIndEl.innerHTML = `<span><strong>${bicarbInd.summary}</strong></span>`;
      }
      if (bicarbInd.recommended && bicarbInd.cautions.length) {
          bicarbIndEl.className = 'alert-box alert-warning';
          bicarbIndEl.insertAdjacentHTML('beforeend', `<div><strong>${bicarbInd.cautions.join('<br>')}</strong></div>`);
      }

      // 5. Calcium, Magnesium & Phosphate (Tab 4)
      const icaVal = document.getElementById('min-ica').value.trim();
      const totCaVal = document.getElementById('min-total-ca').value.trim();
      const mgVal = document.getElementById('min-mg').value.trim();
      const po4Val = document.getElementById('min-po4').value.trim();
      const isArrhythmia = document.getElementById('min-mg-arrhythmia').checked;

      const ica = icaVal !== '' ? parseFloat(icaVal) : null;
      const totCa = totCaVal !== '' ? parseFloat(totCaVal) : null;
      const mg = mgVal !== '' ? parseFloat(mgVal) : null;
      const po4 = po4Val !== '' ? parseFloat(po4Val) : null;

      // Calcium Output
      const caDescEl = document.getElementById('disp-ca-status-desc');
      const caStatEl = document.getElementById('disp-ca-status');
      const caTreatBox = document.getElementById('disp-ca-treatment-box');

      if (ica !== null || totCa !== null) {
          const caEval = ELECTROLYTE_ENGINE.evaluateCalcium(ica || 0, totCa || 0, alb || 4.0);
          if (caEval.status.includes('hypo')) {
              const isSev = caEval.status.includes('severe');
              caStatEl.textContent = isSev ? 'SEVERE HYPO' : 'HYPOCALCEMIA';
              caStatEl.style.color = '#f87171';
              caDescEl.textContent = caEval.primaryType === 'ionized' 
                  ? `iCa ${ica} mmol/L (Normal 1.15 - 1.33)` 
                  : `Total Ca ${totCa} mg/dL (Payne Corrected: ${caEval.payneCorrectedCa || totCa} mg/dL)`;
              caTreatBox.innerHTML = `<strong>Acute Hypocalcemia Protocol:</strong><p style="margin:4px 0 0; color:var(--ink);">• <strong>10% Calcium Gluconate 10-20 mL (1-2g) in 100 mL D5W</strong> IV over 10-20 min.<br>• Follow with infusion: <strong>10-20g in 1,000 mL D5W at 0.5 - 1.5 mg elemental Ca/kg/hr</strong>.</p>`;
          } else if (caEval.status.includes('hyper')) {
              const isCrisis = caEval.status.includes('crisis');
              caStatEl.textContent = isCrisis ? 'HYPER CRISIS' : 'HYPERCALCEMIA';
              caStatEl.style.color = '#fbbf24';
              caDescEl.textContent = caEval.primaryType === 'ionized' 
                  ? `iCa ${ica} mmol/L (High > 1.33)` 
                  : `Total Ca ${totCa} mg/dL (Payne Corrected: ${caEval.payneCorrectedCa || totCa} mg/dL)`;
              caTreatBox.innerHTML = `<strong>Hypercalcemia Protocol (IV Calcium Contraindicated):</strong><p style="margin:4px 0 0; color:var(--ink);">• <strong>0.9% NaCl Normal Saline 200 - 500 mL/hr</strong> (target UO 100-150 mL/hr).<br>• <strong>Calcitonin 4 - 8 IU/kg SC/IM q12h</strong> (rapid onset in 4-6h).<br>• <strong>Zoledronic acid 4 mg IV</strong> over 15 min (or Pamidronate 60-90 mg).</p>`;
          } else {
              caStatEl.textContent = 'NORMAL';
              caStatEl.style.color = '#34d399';
              caDescEl.textContent = caEval.primaryType === 'ionized' 
                  ? `iCa ${ica} mmol/L (Normal)` 
                  : `Total Ca ${totCa} mg/dL (Payne Corrected: ${caEval.payneCorrectedCa || totCa} mg/dL)`;
              caTreatBox.innerHTML = `<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--signal-emerald);">✓ Serum Calcium is within physiological normal range${caEval.isPseudohypocalcemia ? ' (Pseudohypocalcemia normalized by Albumin correction)' : ''}.</p>`;
          }
      } else {
          caStatEl.textContent = '--';
          caStatEl.style.color = 'var(--color-on-dark)';
          caDescEl.textContent = 'Enter lab values';
          caTreatBox.innerHTML = `<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--graphite);">Enter Direct Ionized Calcium or Total Calcium to see real-time protocol.</p>`;
      }

      // Magnesium Output (Linked with eGFR)
      const mgDescEl = document.getElementById('disp-mg-status-desc');
      const mgStatEl = document.getElementById('disp-mg-status');
      const mgTreatBox = document.getElementById('disp-mg-treatment-box');

      if (mg !== null) {
          const mgRep = ELECTROLYTE_ENGINE.calcMgRepletion(mg, isArrhythmia, egfr || 90);
          if (mgRep.contraindicated) {
              mgStatEl.textContent = 'HYPERMAGNESEMIA';
              mgStatEl.style.color = '#f87171';
              mgDescEl.textContent = `Mg²⁺ ${mg} mg/dL (Elevated > 2.4)`;
              mgTreatBox.innerHTML = `<strong>Hypermagnesemia Protocol (IV Mg Contraindicated):</strong><p style="margin:4px 0 0; color:var(--ink);">Discontinue all Magnesium sources. If symptomatic (hypotension/loss of DTR/arrhythmia), give <strong>10% Calcium Gluconate 10-20 mL IV</strong> over 5-10 min to antagonize neuromuscular effects.</p>`;
          } else if (isArrhythmia || mg < 1.0) {
              mgStatEl.textContent = mg < 1.7 ? 'SEVERE HYPO / ARREST' : 'ARRHYTHMIA / ARREST';
              mgStatEl.style.color = '#f87171';
              mgDescEl.textContent = `Mg²⁺ ${mg} mg/dL (eGFR ${egfr === null ? '--' : egfr} mL/min)`;
              mgTreatBox.innerHTML = `<strong>Emergency MgSO₄ Dosing:</strong><p style="margin:4px 0 0; color:var(--ink);">• <strong>${mgRep.emergencyPush}</strong>.<br>• Maintenance: <strong>${mgRep.maintenanceInfusion}</strong>.<br>• ${mgRep.monitoring}</p>`;
          } else if (mg < 1.7) {
              mgStatEl.textContent = 'HYPOMAGNESEMIA';
              mgStatEl.style.color = '#fbbf24';
              mgDescEl.textContent = `Mg²⁺ ${mg} mg/dL (eGFR ${egfr === null ? '--' : egfr} mL/min)`;
              mgTreatBox.innerHTML = `<strong>MgSO₄ Repletion Regimen:</strong><p style="margin:4px 0 0; color:var(--ink);">• IV Option: <strong>${mgRep.ivOption}</strong>.<br>• Oral Option: <strong>${mgRep.oralRegimen}</strong>.</p>`;
          } else {
              mgStatEl.textContent = 'NORMAL';
              mgStatEl.style.color = '#34d399';
              mgDescEl.textContent = `Mg²⁺ ${mg} mg/dL (Normal 1.7 - 2.4)`;
              mgTreatBox.innerHTML = `<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--signal-emerald);">✓ Serum Magnesium is within normal physiological range.</p>`;
          }
      } else {
          mgStatEl.textContent = '--';
          mgStatEl.style.color = 'var(--color-on-dark)';
          mgDescEl.textContent = 'Enter lab values';
          mgTreatBox.innerHTML = `<strong>Clinical Action:</strong><p style="margin:4px 0 0; color:var(--graphite);">Enter Serum Magnesium to calculate infusion rate and dosing.</p>`;
      }

      // Phosphate Output
      const po4DescEl = document.getElementById('disp-po4-status-desc');
      const po4StatEl = document.getElementById('disp-po4-status');
      const po4GuidanceEl = document.getElementById('disp-po4-guidance');
      const caPo4ProdEl = document.getElementById('disp-ca-po4-product');

      if (po4 !== null) {
          const po4Rep = ELECTROLYTE_ENGINE.calcPhosphateRepletion(po4, totCa || 9.0, weight || 60);
          if (po4 < 1.0) {
              po4StatEl.textContent = 'SEVERE HYPO';
              po4StatEl.style.color = '#f87171';
              po4DescEl.textContent = `PO₄³⁻ ${po4} mg/dL (Critical < 1.0)`;
          } else if (po4 < 2.5) {
              po4StatEl.textContent = 'HYPOPHOSPHATEMIA';
              po4StatEl.style.color = '#fbbf24';
              po4DescEl.textContent = `PO₄³⁻ ${po4} mg/dL (Moderate 1.0 - 2.4)`;
          } else if (po4 > 4.5) {
              po4StatEl.textContent = 'HYPERPHOSPHATEMIA';
              po4StatEl.style.color = '#f87171';
              po4DescEl.textContent = `PO₄³⁻ ${po4} mg/dL (Elevated > 4.5)`;
          } else {
              po4StatEl.textContent = 'NORMAL';
              po4StatEl.style.color = '#34d399';
              po4DescEl.textContent = `PO₄³⁻ ${po4} mg/dL (Normal 2.5 - 4.5)`;
          }

          if (po4Rep && po4Rep.caPo4Product !== null) {
              caPo4ProdEl.textContent = `Ca × PO₄ = ${po4Rep.caPo4Product} mg²/dL²`;
              caPo4ProdEl.style.color = po4Rep.isPrecipitationRisk ? 'var(--signal-red)' : 'var(--signal-emerald)';
              if (po4 < 2.5 && weight === null) {
                  po4GuidanceEl.innerHTML = `<strong>Dose:</strong> ${ENTER_WEIGHT}`;
              } else if (po4 < 2.5) {
                  po4GuidanceEl.innerHTML = `<strong>Dose:</strong> ${po4Rep.recommendedDoseMmol} mmol IV (${po4Rep.infusionDuration}).<br><strong>Safety:</strong> ${po4Rep.safetyGate}`;
              } else if (po4 > 4.5) {
                  po4GuidanceEl.innerHTML = `<strong>Hyperphosphatemia Alert (IV Phosphate Contraindicated):</strong><br><strong>Management:</strong> ${po4Rep.management}<br><strong>Safety:</strong> ${po4Rep.safetyGate}`;
              } else {
                  po4GuidanceEl.innerHTML = `✓ Serum Phosphate is within normal range (2.5 - 4.5 mg/dL).`;
              }
          }
      } else {
          po4StatEl.textContent = '--';
          po4StatEl.style.color = 'var(--color-on-dark)';
          po4DescEl.textContent = 'Enter lab values';
          caPo4ProdEl.textContent = 'Ca × PO₄ = --';
          caPo4ProdEl.style.color = 'var(--signal-emerald)';
          po4GuidanceEl.innerHTML = 'Enter PO₄ to evaluate precipitation gate and weight-adjusted dose.';
      }

      // 6. Acid-Base, Gaps & Fractional Excretions (Tab 5)
      const naGapStr = document.getElementById('gap-na').value.trim();
      const clGapStr = document.getElementById('gap-cl').value.trim();
      const hco3GapStr = document.getElementById('gap-hco3').value.trim();

      if (naGapStr !== '' && clGapStr !== '' && hco3GapStr !== '') {
          const naGap = parseFloat(naGapStr);
          const clGap = parseFloat(clGapStr);
          const hco3Gap = parseFloat(hco3GapStr);
          const agResult = ELECTROLYTE_ENGINE.calcAnionGap(naGap, clGap, hco3Gap, alb || 4.0);
          if (agResult) {
              document.getElementById('disp-gap-corr').textContent = agResult.correctedAg;
              document.getElementById('disp-gap-interp').textContent = agResult.interpretation;
              const dd = ELECTROLYTE_ENGINE.calcDeltaDelta(agResult.correctedAg, hco3Gap);
              if (dd && dd.deltaRatio !== null) {
                  document.getElementById('disp-delta-ratio').textContent = dd.deltaRatio;
                  document.getElementById('disp-delta-interp').textContent = dd.interpretation;
              } else {
                  document.getElementById('disp-delta-ratio').textContent = '--';
                  document.getElementById('disp-delta-interp').textContent = dd ? dd.interpretation : '--';
              }
          }
      } else {
          document.getElementById('disp-gap-corr').textContent = '--';
          document.getElementById('disp-gap-interp').textContent = '--';
          document.getElementById('disp-delta-ratio').textContent = '--';
          document.getElementById('disp-delta-interp').textContent = 'Enter Na⁺, Cl⁻, and HCO₃⁻ to calculate Delta-Delta ratio.';
      }

      const measOsmStr = document.getElementById('gap-meas-osm').value.trim();
      const bunStr = document.getElementById('gap-bun').value.trim();
      const ethanolStr = document.getElementById('gap-ethanol').value.trim();
      if (measOsmStr !== '' && naGapStr !== '') {
          const measOsm = parseFloat(measOsmStr);
          const naGap = parseFloat(naGapStr);
          const bun = bunStr !== '' ? parseFloat(bunStr) : 15;
          const ethanol = ethanolStr !== '' ? parseFloat(ethanolStr) : 0;
          const osmGap = ELECTROLYTE_ENGINE.calcOsmolarGap(measOsm, naGap, glu, bun, ethanol);
          if (osmGap) {
              document.getElementById('disp-osm-gap').textContent = `${osmGap.osmolarGap > 0 ? '+' : ''}${osmGap.osmolarGap}`;
          }
      } else {
          document.getElementById('disp-osm-gap').textContent = '--';
      }

      const uNaStr = document.getElementById('gap-u-na').value.trim();
      const uKStr = document.getElementById('gap-u-k').value.trim();
      const uClStr = document.getElementById('gap-u-cl').value.trim();
      if (uNaStr !== '' && uKStr !== '' && uClStr !== '') {
          const uGaps = ELECTROLYTE_ENGINE.calcUrineGaps(parseFloat(uNaStr), parseFloat(uKStr), parseFloat(uClStr));
          if (uGaps) {
              document.getElementById('disp-uag-interp').textContent = `${uGaps.uagInterpretation} (UAG = ${uGaps.urineAnionGap} mEq/L)`;
          }
      } else {
          document.getElementById('disp-uag-interp').textContent = 'Enter Urine Na⁺, K⁺, and Cl⁻ to calculate Urine Anion Gap';
      }

      // Fractional Excretions Suite
      const uCrStr = document.getElementById('fe-u-cr').value.trim();
      const sCrStr = document.getElementById('fe-s-cr').value.trim();
      const uUreaStr = document.getElementById('fe-u-urea').value.trim();
      const sUreaStr = document.getElementById('fe-s-urea').value.trim();
      const uUrateStr = document.getElementById('fe-u-urate').value.trim();
      const sUrateStr = document.getElementById('fe-s-urate').value.trim();
      const uCaStr = document.getElementById('fe-u-ca').value.trim();
      const sCaStr = document.getElementById('fe-s-ca').value.trim();

      if (uCrStr !== '' && sCrStr !== '') {
          const uCr = parseFloat(uCrStr);
          const sCr = parseFloat(sCrStr);
          const uNa = uNaStr !== '' ? parseFloat(uNaStr) : 0;
          const sNa = naGapStr !== '' ? parseFloat(naGapStr) : 0;
          const uUrea = uUreaStr !== '' ? parseFloat(uUreaStr) : 0;
          const bunVal = document.getElementById('fs-bun').value.trim();
          const sUrea = sUreaStr !== '' ? parseFloat(sUreaStr) : (bunVal !== '' ? Math.round(parseFloat(bunVal) * 2.14 * 10) / 10 : 0);
          const uUrate = uUrateStr !== '' ? parseFloat(uUrateStr) : 0;
          const sUrate = sUrateStr !== '' ? parseFloat(sUrateStr) : 0;
          const uCa = uCaStr !== '' ? parseFloat(uCaStr) : 0;
          const totCaInput = document.getElementById('fs-total-ca').value.trim();
          const sCa = sCaStr !== '' ? parseFloat(sCaStr) : (totCaInput !== '' ? parseFloat(totCaInput) : 0);

          const fe = ELECTROLYTE_ENGINE.calcFractionalExcretions({
              uNa, sNa, uUrea, sUrea, uUrate, sUrate, uCr, sCr, uCa, sCa
          });

          document.getElementById('disp-fe-na-val').textContent = fe.feNa !== undefined ? `${fe.feNa} %` : '-- %';
          document.getElementById('disp-fe-na-interp').textContent = fe.feNaInterp || 'Requires U_Na, S_Na, U_Cr, S_Cr';

          document.getElementById('disp-fe-urea-val').textContent = fe.feUrea !== undefined ? `${fe.feUrea} %` : '-- %';
          document.getElementById('disp-fe-urea-interp').textContent = fe.feUreaInterp || 'Requires U_Urea, S_Urea, U_Cr, S_Cr';

          document.getElementById('disp-fe-urate-val').textContent = fe.feUrate !== undefined ? `${fe.feUrate} %` : '-- %';
          document.getElementById('disp-fe-urate-interp').textContent = fe.feUrateInterp || 'Requires U_Urate, S_Urate, U_Cr, S_Cr';

          document.getElementById('disp-fe-cccr-val').textContent = fe.cccr !== undefined ? `${fe.cccr}` : '--';
          document.getElementById('disp-fe-cccr-interp').textContent = fe.cccrInterp || 'Requires U_Ca, S_Ca, U_Cr, S_Cr';
      } else {
          document.getElementById('disp-fe-na-val').textContent = '-- %';
          document.getElementById('disp-fe-na-interp').textContent = 'Requires U_Na, S_Na, U_Cr, S_Cr';
          document.getElementById('disp-fe-urea-val').textContent = '-- %';
          document.getElementById('disp-fe-urea-interp').textContent = 'Requires U_Urea, S_Urea, U_Cr, S_Cr';
          document.getElementById('disp-fe-urate-val').textContent = '-- %';
          document.getElementById('disp-fe-urate-interp').textContent = 'Requires U_Urate, S_Urate, U_Cr, S_Cr';
          document.getElementById('disp-fe-cccr-val').textContent = '--';
          document.getElementById('disp-fe-cccr-interp').textContent = 'Requires U_Ca, S_Ca, U_Cr, S_Cr';
      }

      // 7. Diagnostic Workup Wizards (Tab 6)
      // Hyponatremia
      const wNaTon = document.getElementById('w-na-tonicity').value;
      const wNaUOsm = document.getElementById('w-na-uosm').value;
      const wNaVol = document.getElementById('w-na-vol').value;
      const wNaUNa = document.getElementById('w-na-una').value;
      const naWorkup = ELECTROLYTE_ENGINE.evaluateHyponatremiaWorkup({
          serumOsm: wNaTon === 'hyper' ? 305 : (wNaTon === 'iso' ? 285 : 260),
          uOsm: wNaUOsm === 'dilute' ? 80 : 350,
          volumeStatus: wNaVol,
          uNa: wNaUNa === 'high' ? 45 : 15
      });
      document.getElementById('disp-w-na-result').innerHTML = `<div><strong>${naWorkup.category}</strong><br>${naWorkup.primaryCauses ? naWorkup.primaryCauses.join(', ') : ''}<br><em>${naWorkup.treatment || naWorkup.nextAction || ''}</em></div>`;

      // Hypernatremia
      const wHyperNaUOsm = document.getElementById('w-hyperna-uosm').value;
      const wHyperNaDdavp = document.getElementById('w-hyperna-ddavp').value;
      const hyperNaWorkup = ELECTROLYTE_ENGINE.evaluateHypernatremiaWorkup({
          uOsm: wHyperNaUOsm === 'dilute' ? 150 : (wHyperNaUOsm === 'intermediate' ? 500 : 900),
          responseToDdavp: wHyperNaDdavp
      });
      document.getElementById('disp-w-hyperna-result').innerHTML = `<div><strong>${hyperNaWorkup.category}</strong><br>${hyperNaWorkup.primaryCauses ? hyperNaWorkup.primaryCauses.join(', ') : ''}<br><em>${hyperNaWorkup.nextAction || ''}</em></div>`;

      // Hypokalemia
      const wKSpot = document.getElementById('w-k-spot').value;
      const wKBp = document.getElementById('w-k-bp').value;
      const wKAb = document.getElementById('w-k-ab').value;
      const wKUCl = document.getElementById('w-k-ucl').value;
      const kWorkup = ELECTROLYTE_ENGINE.evaluateHypokalemiaWorkup({
          spotUKCrRatio: wKSpot === 'low' ? 1.0 : 2.5,
          bpStatus: wKBp,
          acidBaseStatus: wKAb,
          uCl: wKUCl === 'low' ? 10 : 30
      });
      document.getElementById('disp-w-k-result').innerHTML = `<div><strong>${kWorkup.category}</strong><br>${kWorkup.primaryCauses ? kWorkup.primaryCauses.join(', ') : ''}<br><em>${kWorkup.treatment || kWorkup.nextAction || ''}</em></div>`;

      // Hyperkalemia
      const wHyperKShift = document.getElementById('w-hyperk-shift').value;
      const wHyperKGfr = document.getElementById('w-hyperk-gfr').value;
      const wHyperKSpot = document.getElementById('w-hyperk-spot').value;
      const hyperKWorkup = ELECTROLYTE_ENGINE.evaluateHyperkalemiaWorkup({
          isHemolyzed: wHyperKShift === 'hemolysis',
          transcellularTrigger: wHyperKShift === 'shift',
          gfr: wHyperKGfr === 'low' ? 20 : 70,
          spotUKCrRatio: wHyperKSpot === 'low' ? 1.2 : 3.0
      });
      document.getElementById('disp-w-hyperk-result').innerHTML = `<div><strong>${hyperKWorkup.category}</strong><br>${hyperKWorkup.primaryCauses ? hyperKWorkup.primaryCauses.join(', ') : ''}<br><em>${hyperKWorkup.nextAction || ''}</em></div>`;

      // Metabolic Acidosis
      const wAcidoAg = document.getElementById('w-acido-ag').value;
      const wAcidoUag = document.getElementById('w-acido-uag').value;
      const wAcidoUph = document.getElementById('w-acido-uph').value;
      const acidoWorkup = ELECTROLYTE_ENGINE.evaluateMetabolicAcidosisWorkup({
          anionGap: wAcidoAg === 'high' ? 18 : 8,
          uag: wAcidoUag === 'neg' ? -15 : 15,
          urinePh: wAcidoUph === 'alk' ? 6.2 : 5.0,
          serumK: hypok || 4.0
      });
      document.getElementById('disp-w-acido-result').innerHTML = `<div><strong>${acidoWorkup.category}</strong><br>${acidoWorkup.primaryCauses ? acidoWorkup.primaryCauses.join(', ') : ''}<br><em>${acidoWorkup.nextAction || acidoWorkup.treatment || ''}</em></div>`;

      // Metabolic Alkalosis
      const wAlkaloUcl = document.getElementById('w-alkalo-ucl').value;
      const wAlkaloBp = document.getElementById('w-alkalo-bp').value;
      const alkaloWorkup = ELECTROLYTE_ENGINE.evaluateMetabolicAlkalosisWorkup({
          uCl: wAlkaloUcl === 'low' ? 10 : 35,
          bpStatus: wAlkaloBp
      });
      document.getElementById('disp-w-alkalo-result').innerHTML = `<div><strong>${alkaloWorkup.category}</strong><br>${alkaloWorkup.primaryCauses ? alkaloWorkup.primaryCauses.join(', ') : ''}<br><em>${alkaloWorkup.nextAction || alkaloWorkup.treatment || ''}</em></div>`;

      // Calcium Diagnostic Wizard
      const wCaType = document.getElementById('w-ca-type').value;
      const wCaPth = document.getElementById('w-ca-pth').value;
      const wCaCccr = document.getElementById('w-ca-cccr').value;
      const caWorkup = ELECTROLYTE_ENGINE.evaluateCalciumWorkup({
          isHypercalcemia: wCaType === 'hyper',
          pthStatus: wCaPth === 'high' ? 'elevated' : 'suppressed',
          cccr: wCaCccr === 'low' ? 0.005 : 0.03
      });
      document.getElementById('disp-w-ca-result').innerHTML = `<div><strong>${caWorkup.category}</strong><br>${caWorkup.primaryCauses ? caWorkup.primaryCauses.join(', ') : ''}<br><em>${caWorkup.nextAction || caWorkup.treatment || ''}</em></div>`;
  }

  // General listener: one recalc per edit, after the sync listeners above
  document.querySelectorAll('input, select').forEach(el => {
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', recalc, { signal });
  });

  // ═══════════════════════════════════════
  // SMART SPARSE HIS NOTE GENERATOR (Option A)
  // ═══════════════════════════════════════
  document.getElementById('btn-gen-note').addEventListener('click', () => {
      const hn = document.getElementById('pt-hn').value.trim() || '--';
      const weight = document.getElementById('pt-weight').value;
      const age = document.getElementById('pt-age').value;
      const sex = document.querySelector('input[name="pt-sex"]:checked')?.value || 'male';
      const egfr = document.getElementById('fs-egfr').value || '--';
      const alb = document.getElementById('fs-alb').value || '--';
      const glu = document.getElementById('fs-glu').value || '--';
      const tbw = document.getElementById('disp-tbw').textContent;

      const sections = [];
      sections.push(`[ER CLINICAL ELECTROLYTE & ACID-BASE ASSESSMENT]\nPatient HN: ${hn} | Age: ${age}y | Sex: ${sex} | Weight: ${weight} kg | TBW: ${tbw} | eGFR: ${egfr} mL/min\n--------------------------------------------------------`);

      // 1. Sodium
      const measNa = document.getElementById('na-measured').value.trim();
      const corrNa = document.getElementById('disp-corr-na-hillier').textContent;
      const hyperNa = document.getElementById('hyperna-val').value.trim();
      if (measNa !== '' && parseFloat(measNa) < 135) {
          sections.push(`1. SODIUM (Hyponatremia):
     - Measured Na⁺: ${measNa} mEq/L (Glucose: ${glu} mg/dL)
     - Corrected Na⁺ (Hillier): ${corrNa} mEq/L
     - Emergency 3% NaCl Bolus: ${document.getElementById('disp-3pct-bolus').textContent} over 10-20 min if herniation/seizures
     - Slow Infusion Plan: ${document.getElementById('na-fluid-choice').selectedOptions[0].text} at ${document.getElementById('disp-adrogue-rate').textContent} (Max 8 mEq/L/24h)`);
      } else if ((measNa !== '' && parseFloat(measNa) > 145) || (hyperNa !== '' && parseFloat(hyperNa) > 145)) {
          sections.push(`1. SODIUM (Hypernatremia):
     - Serum Na⁺: ${hyperNa || measNa} mEq/L
     - Free Water Deficit (FWD): ${document.getElementById('disp-fwd-liters').textContent}
     - Infusion Order: D5W at ${document.getElementById('disp-fwd-d5w-rate').textContent} (Max drop ≤ 10 mEq/L/24h)`);
      }

      // 2. Potassium
      const kVal = document.getElementById('hypok-val').value.trim();
      const kDef = document.getElementById('disp-hypok-deficit').textContent;
      const kRate = document.getElementById('disp-k-delivery-rate').textContent;
      const kRoute = document.querySelector('input[name="k-iv-route"]:checked')?.value || 'peripheral';
      if (kVal !== '') {
          // KCl is written only for hypokalemia, and never at a rate the safety check blocks.
          const kPlan = !(parseFloat(kVal) < 3.5) ? 'None (no hypokalemia)'
              : !kInfusion ? 'NOT ORDERED. Invalid infusion settings'
              : kInfusion.safety.isBlocked ? `NOT ORDERED. ${kInfusion.safety.warnings.join(' ')}`
              : `KCl delivered at ${kRate} via ${kRoute.toUpperCase()} line. Check Mg²⁺.`;
          sections.push(`2. POTASSIUM:
     - Serum K⁺: ${kVal} mEq/L | Deficit: ${kDef}
     - Infusion: ${kPlan}`);
      }

      // 3. Acid-Base & Bicarbonate
      const hco3Val = document.getElementById('acid-hco3-curr').value.trim();
      const bDef = document.getElementById('disp-bicarb-total').textContent;
      const corrAg = document.getElementById('disp-gap-corr').textContent;
      const bForm = document.getElementById('acid-formulation').value;
      if (hco3Val !== '' || corrAg !== '--') {
          sections.push(`3. ACID-BASE & BICARBONATE:
     - Serum HCO₃⁻: ${hco3Val || '--'} mEq/L | Blood pH: ${document.getElementById('acid-ph').value || '--'}
     - Bicarbonate Deficit: ${bDef} mEq (${bForm === '75' ? '7.5% Thailand / GPO' : '8.4% Int'})
     - Albumin-Corrected Anion Gap: ${corrAg} mEq/L (Modern ISE baseline 4-10)
     - Delta-Delta Ratio: ${document.getElementById('disp-delta-ratio').textContent} (${document.getElementById('disp-delta-interp').textContent})`);
      }

      // 4. Minerals (Calcium, Magnesium, Phosphate)
      const icaVal = document.getElementById('min-ica').value.trim();
      const totCaVal = document.getElementById('min-total-ca').value.trim();
      const mgVal = document.getElementById('min-mg').value.trim();
      const po4Val = document.getElementById('min-po4').value.trim();
      if (icaVal !== '' || totCaVal !== '' || mgVal !== '' || po4Val !== '') {
          let minText = '4. MINERALS (Ca / Mg / PO₄):';
          if (icaVal !== '' || totCaVal !== '') minText += `\n   - Calcium: ${icaVal !== '' ? 'iCa ' + icaVal + ' mmol/L' : 'Total Ca ' + totCaVal + ' mg/dL (Albumin ' + alb + ' g/dL)'} [${document.getElementById('disp-ca-status').textContent}]`;
          if (mgVal !== '') minText += `\n   - Magnesium: ${mgVal} mg/dL [${document.getElementById('disp-mg-status').textContent}, eGFR ${egfr} mL/min]`;
          if (po4Val !== '') minText += `\n   - Phosphate: ${po4Val} mg/dL [${document.getElementById('disp-po4-status').textContent}, ${document.getElementById('disp-ca-po4-product').textContent}]`;
          sections.push(minText);
      }

      // 5. Gaps & Clearance
      const osmGapVal = document.getElementById('disp-osm-gap').textContent;
      const feNaVal = document.getElementById('disp-fe-na-val').textContent;
      if (feNaVal !== '-- %' || osmGapVal !== '--') {
          sections.push(`5. GAPS & RENAL EXCRETION:
     - Serum Osmolar Gap: ${osmGapVal} mOsm/kg
     - FE_Na: ${feNaVal} | FE_Urea: ${document.getElementById('disp-fe-urea-val').textContent} | CCCR: ${document.getElementById('disp-fe-cccr-val').textContent}`);
      }

      sections.push(`--------------------------------------------------------\nGrounded in 2026 Evidence-Based Critical Care Consensus (KDIGO/IFCC/BICAR-ICU).`);

      const note = sections.join('\n\n');
      document.getElementById('his-note-text').value = note;
      document.getElementById('his-note-card').style.display = 'block';
      document.getElementById('his-note-card').scrollIntoView({ behavior: 'smooth' });
  }, { signal });

  document.getElementById('btn-copy-note').addEventListener('click', () => {
      const text = document.getElementById('his-note-text').value;
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(text).then(() => {
          showToast('✓ HIS Note Copied to Clipboard!');
      }).catch(() => {});
  }, { signal });

  // ═══════════════════════════════════════
  // A4 PRINT WORKSHEET GENERATOR (Option B)
  // ═══════════════════════════════════════
  document.getElementById('btn-print').addEventListener('click', () => {
      // Populate Print Area with Live Values
      const hn = document.getElementById('pt-hn').value.trim() || '....................';
      const weight = document.getElementById('pt-weight').value;
      const age = document.getElementById('pt-age').value;
      const sex = document.querySelector('input[name="pt-sex"]:checked')?.value || 'male';
      const egfr = document.getElementById('fs-egfr').value || '--';
      const alb = document.getElementById('fs-alb').value || '--';
      const tbw = document.getElementById('disp-tbw').textContent;

      document.getElementById('p-hn-disp').textContent = hn;
      document.getElementById('p-age-disp').textContent = age;
      document.getElementById('p-sex-disp').textContent = sex.toUpperCase();
      document.getElementById('p-wt-disp').textContent = weight;
      document.getElementById('p-tbw-disp').textContent = tbw;
      document.getElementById('p-egfr-disp').textContent = egfr;
      document.getElementById('p-alb-disp').textContent = alb;
      document.getElementById('p-time-disp').textContent = new Date().toLocaleString('th-TH');

      // Populate Orders Table (Smart Indication-Based Clinical Generation)
      const ordersBody = document.getElementById('print-orders-body');
      const ordersList = [];

      // 1. Sodium Order
      const measNa = parseFloat(document.getElementById('na-measured').value.trim() || document.getElementById('fs-na').value.trim());
      if (!isNaN(measNa)) {
          if (measNa < 135) {
              const bolusVal = document.getElementById('disp-3pct-bolus').textContent;
              const adrogueRate = document.getElementById('disp-adrogue-rate').textContent;
              const fluidText = document.getElementById('na-fluid-choice').selectedOptions[0].text;
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-danger);">Hyponatremia</strong> (Na⁺ ${measNa} mEq/L)</td>
                      <td>• <strong>Acute Emergency:</strong> 3% NaCl ${bolusVal} IV over 10-20 min (for seizures/herniation)<br>• <strong>Maintenance:</strong> ${fluidText} at ${adrogueRate}</td>
                      <td>Bolus ${bolusVal} / Drip ${adrogueRate}</td>
                      <td>Recheck Na⁺ in 20m post-bolus, then q4h (Max +8 mEq/L/24h)</td>
                  </tr>
              `);
          } else if (measNa > 145) {
              const fwdLiters = document.getElementById('disp-fwd-liters').textContent;
              const d5wRate = document.getElementById('disp-fwd-d5w-rate').textContent;
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-danger);">Hypernatremia</strong> (Na⁺ ${measNa} mEq/L)</td>
                      <td>5% Dextrose in Water (D5W) IV infusion + Enteral free water via NG tube (FWD: ${fwdLiters})</td>
                      <td><strong>${d5wRate}</strong></td>
                      <td>Serum Na⁺ q4h (Max drop ≤ 10 mEq/L in 24h)</td>
                  </tr>
              `);
          } else {
              ordersList.push(`
                  <tr>
                      <td><strong>Serum Sodium</strong></td>
                      <td>Normal range (135 - 145 mEq/L) — No hypertonic / hypotonic sodium correction indicated</td>
                      <td>--</td>
                      <td>Routine daily labs</td>
                  </tr>
              `);
          }
      }

      // 2. Potassium Order
      const kVal = parseFloat(document.getElementById('hypok-val').value.trim() || document.getElementById('fs-k').value.trim());
      if (!isNaN(kVal)) {
          if (kVal < 3.5 && (!kInfusion || kInfusion.safety.isBlocked)) {
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-urgent);">Hypokalemia</strong> (K⁺ ${kVal} mEq/L)</td>
                      <td><strong style="color:var(--clin-danger);">KCl NOT ORDERED (infusion settings blocked)</strong><br>${kInfusion ? kInfusion.safety.warnings.join('<br>') : 'Invalid infusion settings'}</td>
                      <td>--</td>
                      <td>Continuous ECG / Telemetry; K⁺ &amp; Mg²⁺ q4h</td>
                  </tr>
              `);
          } else if (kVal < 3.5) {
              const kFluidName = document.getElementById('k-iv-fluid').selectedOptions[0].text;
              const kMeq = kInfusion.kclMeqAdded;
              const kRate = kInfusion.pumpRateMlHr;
              const kRoute = document.querySelector('input[name="k-iv-route"]:checked')?.value.toUpperCase() || 'PERIPHERAL';
              const kDelivery = document.getElementById('disp-k-delivery-rate').textContent;
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-urgent);">Hypokalemia</strong> (K⁺ ${kVal} mEq/L)</td>
                      <td>${kFluidName} + KCl ${kMeq} mEq via <strong>${kRoute}</strong> line (Deficit: ${document.getElementById('disp-hypok-deficit').textContent})</td>
                      <td><strong>${kRate} mL/hr</strong> (${kDelivery})</td>
                      <td>Continuous ECG / Telemetry; K⁺ &amp; Mg²⁺ q4h</td>
                  </tr>
              `);
          } else if (kVal >= 5.5) {
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-danger);">Hyperkalemia</strong> (K⁺ ${kVal} mEq/L)</td>
                      <td>• <strong>10% Calcium Gluconate 10-20 mL IV</strong> over 2-5 min<br>• <strong>Regular Insulin 10 units IV + D50W 50 mL</strong> over 5 min<br>• <strong>Lokelma 10g PO TID</strong></td>
                      <td>Emergency STAT Protocol</td>
                      <td>Continuous ECG monitor; Repeat K⁺ in 1-2h</td>
                  </tr>
              `);
          } else if (kVal > 5.0) {
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-urgent);">Mild hyperkalemia</strong> (K⁺ ${kVal} mEq/L, > 5.0)</td>
                      <td>IV potassium contraindicated</td>
                      <td>--</td>
                      <td>Repeat K⁺; review ECG, medications and renal function</td>
                  </tr>
              `);
          } else {
              ordersList.push(`
                  <tr>
                      <td><strong>Serum Potassium</strong></td>
                      <td>Target range (3.5 - 5.0 mEq/L) — No acute potassium intervention required</td>
                      <td>--</td>
                      <td>Routine monitoring</td>
                  </tr>
              `);
          }
      }

      // 3. Metabolic Acidosis Order
      const hco3Val = parseFloat(document.getElementById('acid-hco3-curr').value.trim() || document.getElementById('fs-hco3').value.trim());
      const phVal = parseFloat(document.getElementById('acid-ph').value.trim() || document.getElementById('fs-ph').value.trim());
      const bFormBadge = document.getElementById('disp-bicarb-form-badge').textContent;
      const bHalfDesc = document.getElementById('disp-bicarb-half').textContent;
      const etiology = document.getElementById('acid-etiology').value;

      if (!isNaN(hco3Val) || !isNaN(phVal)) {
          const acidLabs = `pH ${isNaN(phVal) ? '--' : phVal}, HCO₃⁻ ${isNaN(hco3Val) ? '--' : hco3Val} mEq/L`;
          // Loss and toxic-alcohol indications need a measured deficit; the pH- and toxin-driven ones do not.
          const needsDeficit = ['nagma_diarrhea_rta', 'toxicology_toxic_alcohol'].includes(etiology);
          const indicated = bicarbDecision.recommended && !isAlkalemic && (!needsDeficit || bicarbDeficit !== null);
          const isSalicylate = etiology === 'toxicology_salicylate';
          // A positive deficit can still show as ~0 mEq on screen; no infusion rate may print beside a zero dose
          const zeroReplacement = !isSalicylate && etiology !== 'dka' && bicarbDeficit !== null && bicarbDeficit.halfDeficitMeq === 0;
          if (indicated && isSalicylate) {
              // Same weight check and rate as the on-screen salicylate card
              const salRep = ELECTROLYTE_ENGINE.calcSalicylateAlkalinization({ weightKg: parseFloat(weight), formulation: document.getElementById('acid-formulation').value });
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-neuro);">Metabolic Acidosis</strong> (${acidLabs})</td>
                      <td>${[bicarbDecision.summary, ...bicarbDecision.cautions].join('<br>')}<br>${salRep.recipe}</td>
                      <td>${salRep.recommendedRateMlHr === null ? ENTER_WEIGHT : `<strong>${salRep.recommendedRateMlHr}</strong>`}</td>
                      <td>Urine pH q1-2h, ABG / VBG q2h, Serum K⁺ q2-4h</td>
                  </tr>
              `);
          } else if (indicated && zeroReplacement) {
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-urgent);">Metabolic Acidosis — REVIEW</strong> (${acidLabs})</td>
                      <td>${bicarbDecision.summary}<br><em>Calculated replacement rounds to 0 mEq: no infusion ordered. Review HCO₃⁻ target and weight.</em></td>
                      <td>--</td>
                      <td>ABG / VBG and Serum HCO₃⁻ recheck</td>
                  </tr>
              `);
          } else if (indicated) {
              const isDka = etiology === 'dka'; // its regimen (dose, diluent, duration) is in the summary
              ordersList.push(`
                  <tr>
                      <td><strong style="color:var(--clin-neuro);">Metabolic Acidosis</strong> (${acidLabs})</td>
                      <td>${[bicarbDecision.summary, ...bicarbDecision.cautions].join('<br>')}${isDka ? '' : `<br>${bFormBadge}: Isotonic NaHCO₃ in D5W (~150 mEq/L)<br><em>${bHalfDesc}</em>`}</td>
                      <td>${isDka ? 'Over 2 hours' : '<strong>100 - 250 mL/hr</strong> (titrated)'}</td>
                      <td>ABG / VBG, Serum K⁺, and Ionized Ca²⁺ q2-4h</td>
                  </tr>
              `);
          } else {
              const reason = isAlkalemic ? `Alkalemia: IV bicarbonate not ordered. ${bicarbDecision.contraindicated ? '' : bicarbDecision.summary}`
                  : bicarbDecision.recommended ? `IV bicarbonate not ordered: ${bHalfDesc}`
                  : bicarbDecision.summary;
              ordersList.push(`
                  <tr>
                      <td><strong>Acid-Base Status</strong></td>
                      <td>${acidLabs}<br>${reason}</td>
                      <td>--</td>
                      <td>Monitor underlying condition</td>
                  </tr>
              `);
          }
      }

      // 4. Minerals: one row per abnormal mineral, worded by the on-screen protocol; normal ones share a row.
      // A mineral with no value gets no row, so nothing unmeasured is reported as normal.
      const normalMinerals = [];
      [
          { name: 'Calcium', key: 'ca', box: 'disp-ca-treatment-box', monitor: 'Continuous ECG; Ionized Ca²⁺ q4h' },
          { name: 'Magnesium', key: 'mg', box: 'disp-mg-treatment-box', rate: 'Infusion ≤ 1.0 g/hr (0.5 g/hr if eGFR &lt; 30)', monitor: 'Deep tendon reflexes, RR, and Mg²⁺ q4h' },
          { name: 'Phosphate', key: 'po4', box: 'disp-po4-guidance', monitor: 'Monitor K⁺ and Ca²⁺' }
      ].forEach(m => {
          const status = document.getElementById(`disp-${m.key}-status`).textContent;
          const desc = document.getElementById(`disp-${m.key}-status-desc`).textContent;
          if (status === '--') return;
          if (status === 'NORMAL') { normalMinerals.push(`${m.name}: ${desc}`); return; }
          ordersList.push(`
              <tr>
                  <td><strong style="color:var(--color-accent-mid);">${m.name}: ${status}</strong> (${desc})</td>
                  <td>${document.getElementById(m.box).innerHTML}</td>
                  <td>${(!status.startsWith('HYPER') && m.rate) || 'See order'}</td>
                  <td>${m.monitor}</td>
              </tr>
          `);
      });
      if (normalMinerals.length > 0) {
          ordersList.push(`
              <tr>
                  <td><strong>Minerals (Ca / Mg / PO₄)</strong></td>
                  <td>${normalMinerals.join('<br>')}</td>
                  <td>--</td>
                  <td>Routine monitoring</td>
              </tr>
          `);
      }

      ordersBody.innerHTML = ordersList.length > 0 ? ordersList.join('') : `
          <tr>
              <td colspan="4" style="text-align:center; color:var(--color-muted); padding:12px;">
                  No laboratory values entered.
              </td>
          </tr>
      `;

      // Populate Assessment Summary
      const assessBody = document.getElementById('print-assess-body');
      assessBody.innerHTML = `
          <tr>
              <td><strong>Serum Sodium</strong></td>
              <td>${document.getElementById('na-measured').value || '--'} mEq/L</td>
              <td>Corrected: ${document.getElementById('disp-corr-na-hillier').textContent} mEq/L</td>
              <td>${document.getElementById('na-measured').value !== '' && parseFloat(document.getElementById('na-measured').value) < 135 ? 'Hyponatremia' : (document.getElementById('na-measured').value !== '' ? 'Normo/Hypernatremia' : '--')}</td>
          </tr>
          <tr>
              <td><strong>Serum Potassium</strong></td>
              <td>${document.getElementById('hypok-val').value || '--'} mEq/L</td>
              <td>Deficit: ${document.getElementById('disp-hypok-deficit').textContent}</td>
              <td>${document.getElementById('disp-hypok-severity').textContent}</td>
          </tr>
          <tr>
              <td><strong>Anion Gap</strong></td>
              <td>Na ${document.getElementById('gap-na').value || '--'} | Cl ${document.getElementById('gap-cl').value || '--'} | HCO₃ ${document.getElementById('gap-hco3').value || '--'}</td>
              <td>Corrected AG: ${document.getElementById('disp-gap-corr').textContent} mEq/L</td>
              <td>${document.getElementById('disp-gap-interp').textContent} (ΔΔ = ${document.getElementById('disp-delta-ratio').textContent})</td>
          </tr>
          <tr>
              <td><strong>Osmolar Gap</strong></td>
              <td>Meas: ${document.getElementById('gap-meas-osm').value || '--'} mOsm/kg</td>
              <td>Gap: ${document.getElementById('disp-osm-gap').textContent} mOsm/kg</td>
              <td>${document.getElementById('disp-osm-gap').textContent !== '--' && parseFloat(document.getElementById('disp-osm-gap').textContent) > 10 ? 'High Osmolar Gap (>10)' : (document.getElementById('disp-osm-gap').textContent !== '--' ? 'Normal' : '--')}</td>
          </tr>
          <tr>
              <td><strong>Fractional Excretions</strong></td>
              <td>U_Cr ${document.getElementById('fe-u-cr').value || '--'} | S_Cr ${document.getElementById('fe-s-cr').value || '--'}</td>
              <td>FE_Na: ${document.getElementById('disp-fe-na-val').textContent} | FE_Urea: ${document.getElementById('disp-fe-urea-val').textContent}</td>
              <td>${document.getElementById('disp-fe-na-interp').textContent}</td>
          </tr>
      `;

      // Populate Workup Summary
      document.getElementById('print-workup-summary').innerHTML = `
          <p><strong>• Hyponatremia:</strong> ${document.getElementById('disp-w-na-result').textContent}</p>
          <p><strong>• Hypokalemia:</strong> ${document.getElementById('disp-w-k-result').textContent}</p>
          <p><strong>• Acid-Base Disorder:</strong> ${document.getElementById('disp-w-acido-result').textContent}</p>
          <p><strong>• Calcium Disorder:</strong> ${document.getElementById('disp-w-ca-result').textContent}</p>
      `;

      window.print();
  }, { signal });

  document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('Reset all values to defaults?')) {
          // Back to the page as opened: routes, formulations and the arrhythmia box are the last patient's too
          document.querySelectorAll('input, select').forEach(el => {
              if (el.type === 'checkbox' || el.type === 'radio') el.checked = el.defaultChecked;
              else if (el.tagName === 'SELECT') el.selectedIndex = Math.max(0, [...el.options].findIndex(o => o.defaultSelected));
              else el.value = el.defaultValue;
          });
          clearPatientFields();
          document.getElementById('his-note-card').style.display = 'none';
          document.getElementById('his-note-text').value = '';
          recalc();
          showToast('↺ Form reset to default empty state');
      }
  }, { signal });

  if (typeof ED_COMPONENTS !== 'undefined' && typeof ED_COMPONENTS.injectNavBar === 'function') {
      ED_COMPONENTS.injectNavBar(undefined, undefined, 'Electrolyte & Acid-Base Hub');
  }

  // Initial calculation
  recalc();
  readyQueue.forEach((fn) => fn());

  // Page functions stay reachable as globals, as on the static page (console, tests)
  const exposed = { switchTab, bindSliderInput, updateInputLabColor, syncInputs, clearPatientFields, showToast, recalc };
  Object.assign(window, exposed);

  const handlers = {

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
