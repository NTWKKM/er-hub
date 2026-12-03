/* eslint-disable */
// Clinical Score Hub — ED MNRH: the page's original script, run on the React-rendered page.
// Listeners carry the page's AbortSignal and go when the page unmounts.
import { CLINICAL_ENGINE } from '../../../engines/clinical-engine.js';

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

  // Universal choice selection handler
  function selectChoice(inputId, val, event, calcFn) {
      const input = document.getElementById(inputId);
      if (input) input.value = val;
      const btn = event.currentTarget;
      if (btn && btn.parentElement) {
          btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
      }
      if (typeof calcFn === 'function') calcFn();
  }

  // Initialize sticky top navigation bar
  onReady(() => {
      if (window.ED_COMPONENTS && ED_COMPONENTS.injectNavBar) {
          ED_COMPONENTS.injectNavBar(undefined, undefined, 'Clinical Score & Risk Hub');
      }
      // Run initial calculations for default states
      calcAWS();
      calcSepsis();
      calcNEWS2();
      calcMEWS();
      calcABCD2();
      calcHEART();
      calcGRACEPure();
      calcWells();
      calcGeneva();
      calcPERC();
      initScoreSearch();
  });

  // Tab switcher
  function switchTab(tabId) {
      document.querySelectorAll('.tab-btn').forEach(btn => {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));
    
      const targetBtn = document.getElementById('tab-btn-' + tabId);
      const targetPanel = document.getElementById('panel-' + tabId);
      if (targetBtn) {
          targetBtn.classList.add('active');
          targetBtn.setAttribute('aria-selected', 'true');
      }
      if (targetPanel) targetPanel.classList.add('active');
  }

  // Search registry & live instant score finder
  const SCORE_REGISTRY = [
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
      { tabKey: 'pe', subKey: 'perc', title: 'PE: PERC Rule', desc: 'Pulmonary Embolism Rule-out Criteria (8/8 rule out PE)', keywords: ['perc', 'pe', 'rule out', 'pulmonary embolism'] }
  ];

  function selectScoreItem(item) {
      if (!item) return;
      switchTab(item.tabKey);
      if (item.tabKey === 'sepsis' && item.subKey) {
          switchSepsisSub(item.subKey);
      } else if (item.tabKey === 'pe' && item.subKey) {
          switchPESub(item.subKey);
      }
      const dropdown = document.getElementById('search-results-dropdown');
      if (dropdown) dropdown.style.display = 'none';
      const searchInput = document.getElementById('score-search');
      if (searchInput) searchInput.value = item.title;
      const clearBtn = document.getElementById('score-search-clear');
      if (clearBtn) clearBtn.style.display = 'inline-block';
    
      const targetPanel = document.getElementById('panel-' + item.tabKey);
      if (targetPanel && typeof targetPanel.scrollIntoView === 'function') {
          targetPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
  }

  function initScoreSearch() {
      const searchInput = document.getElementById('score-search');
      const clearBtn = document.getElementById('score-search-clear');
      const dropdown = document.getElementById('search-results-dropdown');
      if (!searchInput || !dropdown) return;

      function performSearch() {
          const query = (searchInput.value || '').trim().toLowerCase();
          if (!query) {
              dropdown.style.display = 'none';
              dropdown.innerHTML = '';
              if (clearBtn) clearBtn.style.display = 'none';
              return;
          }
          if (clearBtn) clearBtn.style.display = 'inline-block';

          const matches = SCORE_REGISTRY.filter(item => {
              if (item.title.toLowerCase().includes(query)) return true;
              if (item.desc.toLowerCase().includes(query)) return true;
              return item.keywords.some(k => k.toLowerCase().includes(query));
          });

          if (matches.length === 0) {
              dropdown.innerHTML = '<div style="padding: 12px; color: var(--color-muted); font-size: 13px; text-align: center;">ไม่พบคะแนนที่ตรงกับคำค้นหา</div>';
              dropdown.style.display = 'block';
              return;
          }

          dropdown.innerHTML = '';
          matches.forEach((item, idx) => {
              const row = document.createElement('div');
              row.className = 'search-result-item';
              if (idx === 0) row.classList.add('highlighted');
              row.innerHTML = `
                  <div class="search-result-title">${item.title}</div>
                  <div class="search-result-desc">${item.desc}</div>
              `;
              row.addEventListener('click', () => {
                  selectScoreItem(item);
              }, { signal });
              dropdown.appendChild(row);
          });
          dropdown.style.display = 'block';
      }

      searchInput.addEventListener('input', performSearch, { signal });
      searchInput.addEventListener('focus', () => {
          if (searchInput.value.trim()) performSearch();
      }, { signal });

      searchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
              e.preventDefault();
              const firstItem = dropdown.querySelector('.search-result-item');
              if (firstItem) {
                  firstItem.click();
              }
          } else if (e.key === 'Escape') {
              dropdown.style.display = 'none';
          }
      }, { signal });

      if (clearBtn) {
          clearBtn.addEventListener('click', () => {
              searchInput.value = '';
              dropdown.style.display = 'none';
              clearBtn.style.display = 'none';
              searchInput.focus();
          }, { signal });
      }

      document.addEventListener('click', (e) => {
          if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
              dropdown.style.display = 'none';
          }
      }, { signal });
  }

  // Sepsis Sub-tabs
  function switchSepsisSub(subId) {
      document.querySelectorAll('#panel-sepsis .sub-btn').forEach(btn => btn.classList.remove('active'));
      document.getElementById('sepsis-sub-news2').style.display = 'none';
      document.getElementById('sepsis-sub-mews').style.display = 'none';
      document.getElementById('sepsis-sub-sirs').style.display = 'none';
      document.getElementById('sepsis-sub-abx').style.display = 'none';

      document.getElementById('sub-btn-' + subId).classList.add('active');
      document.getElementById('sepsis-sub-' + subId).style.display = 'block';
  }

  // PE Sub-tabs
  function switchPESub(subId) {
      document.querySelectorAll('#panel-pe .sub-btn').forEach(btn => btn.classList.remove('active'));
      document.getElementById('pe-sub-wells').style.display = 'none';
      document.getElementById('pe-sub-geneva').style.display = 'none';
      document.getElementById('pe-sub-perc').style.display = 'none';

      document.getElementById('sub-btn-' + subId).classList.add('active');
      document.getElementById('pe-sub-' + subId).style.display = 'block';
  }

  /* ===== CALCULATORS ENGINE LOGIC ===== */

  // 1. AWS Score
  function calcAWS() {
      const ids = ['aws-nausea', 'aws-tremor', 'aws-sweats', 'aws-anxiety', 'aws-agitation', 'aws-tactile', 'aws-auditory', 'aws-visual', 'aws-headache', 'aws-orientation'];
      let score = 0;
      ids.forEach(id => {
          const el = document.getElementById(id);
          if (el) score += parseInt(el.value, 10) || 0;
      });

      const scoreEl = document.getElementById('aws-score-display');
      const badgeEl = document.getElementById('aws-risk-badge');
      const textEl = document.getElementById('aws-treatment-text');

      if (scoreEl) scoreEl.textContent = score + ' / 67';

      if (score < 10) {
          badgeEl.className = 'risk-badge risk-low';
          badgeEl.textContent = 'Mild Withdrawal';
          textEl.innerHTML = 'คะแนน < 10: <strong>Mild alcohol withdrawal</strong> — ไม่จำเป็นต้องให้ Benzodiazepines ทันที ติดตามอาการและประเมิน CIWA-Ar ทุก 4-8 ชั่วโมง';
      } else if (score <= 19) {
          badgeEl.className = 'risk-badge risk-mod';
          badgeEl.textContent = 'Moderate Withdrawal';
          textEl.innerHTML = 'คะแนน 10-19: <strong>Moderate withdrawal</strong> — แนะนำเริ่ม <strong>Lorazepam 2-4 mg PO/IV</strong> หรือ <strong>Diazepam 10-20 mg PO/IV</strong> ทุก 1-2 ชั่วโมง จนกว่า CIWA < 10 และประเมินสัญญาณชีพซ้ำทุก 1-2 ชั่วโมง';
      } else {
          badgeEl.className = 'risk-badge risk-vhigh';
          badgeEl.textContent = 'Severe Withdrawal';
          textEl.innerHTML = 'คะแนน ≥ 20: <strong>Severe withdrawal (High Risk of Delirium Tremens & Seizures)</strong> — แนะนำให้ <strong>Lorazepam 4 mg IV</strong> หรือ <strong>Diazepam 20 mg IV</strong> ทุก 1 ชั่วโมง พิจารณา Admit Monitored Bed/ICU และให้ Thiamine 100-500 mg IV ก่อนฉีด Glucose';
      }
  }

  // 2. Sepsis (SIRS Criteria)
  function calcSepsis() {
      const sirsTemp = document.getElementById('sirs-temp').checked ? 1 : 0;
      const sirsHR = document.getElementById('sirs-hr').checked ? 1 : 0;
      const sirsRR = document.getElementById('sirs-rr').checked ? 1 : 0;
      const sirsWBC = document.getElementById('sirs-wbc').checked ? 1 : 0;
      const sirsScore = sirsTemp + sirsHR + sirsRR + sirsWBC;

      document.getElementById('sirs-score').textContent = sirsScore + ' / 4';

      const badgeBox = document.getElementById('sepsis-status-badge');
      if (sirsScore >= 2) {
          badgeBox.innerHTML = '<span class="risk-badge risk-high">SIRS POSITIVE (≥ 2)</span>';
      } else {
          badgeBox.innerHTML = '<span class="risk-badge risk-low">SIRS Negative (< 2)</span>';
      }
  }

  // Sepsis NEWS2
  function calcNEWS2() {
      const ids = ['news-rr', 'news-spo2', 'news-o2', 'news-sbp', 'news-hr', 'news-avpu', 'news-temp'];
      let score = 0;
      let singleThree = false;
      ids.forEach(id => {
          const val = parseInt(document.getElementById(id).value, 10) || 0;
          if (val === 3) singleThree = true;
          score += val;
      });

      document.getElementById('news2-score-val').textContent = score;
      const badge = document.getElementById('news2-risk-badge');
      const guide = document.getElementById('news2-guidance');

      if (score >= 7) {
          badge.className = 'risk-badge risk-vhigh';
          badge.textContent = 'High Clinical Risk (≥ 7)';
          guide.innerHTML = '<strong>NEWS2 ≥ 7: High Risk</strong> — ตามแพทย์ฉุกเฉิน/แพทย์เจ้าของไข้ทันที เฝ้าระวังระบบทางเดินหายใจและสัญญาณชีพแบบต่อเนื่อง พิจารณาเคลื่อนย้ายเข้า ICU/Step-down unit';
      } else if (score >= 5 || singleThree) {
          badge.className = 'risk-badge risk-mod';
          badge.textContent = 'Medium Clinical Risk (5-6)';
          guide.innerHTML = '<strong>NEWS2 5-6 หรือมี 3 คะแนนในข้อใดข้อหนึ่ง: Medium Risk</strong> — รายงานแพทย์ทันที ประเมินสัญญาณชีพซ้ำทุก 1 ชั่วโมง';
      } else {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'Low Clinical Risk (0-4)';
          guide.innerHTML = '<strong>NEWS2 0-4: Low Risk</strong> — ประเมินสัญญาณชีพตามรอบปกติทุก 4-6 ชั่วโมง';
      }
  }

  // Sepsis MEWS (Modified Early Warning Score)
  function calcMEWS() {
      const ids = ['mews-sbp', 'mews-hr', 'mews-rr', 'mews-temp', 'mews-avpu'];
      let score = 0;
      ids.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
              score += parseInt(el.value, 10) || 0;
          }
      });

      const scoreEl = document.getElementById('mews-score-val');
      const badge = document.getElementById('mews-risk-badge');
      const guide = document.getElementById('mews-guidance');

      if (scoreEl) scoreEl.textContent = score;

      if (badge && guide) {
          if (score >= 5) {
              badge.className = 'risk-badge risk-vhigh';
              badge.textContent = 'High Risk (≥ 5)';
              guide.innerHTML = '<strong>MEWS ≥ 5: High Risk</strong> — ตามแพทย์ฉุกเฉิน/แพทย์เจ้าของไข้ทันที เฝ้าระวังสัญญาณชีพอย่างใกล้ชิดและพิจารณาเคลื่อนย้ายเข้า ICU/High Dependency Unit';
          } else if (score >= 2) {
              badge.className = 'risk-badge risk-mod';
              badge.textContent = 'Medium Risk (2-4)';
              guide.innerHTML = '<strong>MEWS 2-4: Medium Risk</strong> — รายงานแพทย์/พยาบาลเจ้าของไข้ ประเมินสัญญาณชีพซ้ำทุก 1-2 ชั่วโมง';
          } else {
              badge.className = 'risk-badge risk-low';
              badge.textContent = 'Low Risk (0-1)';
              guide.innerHTML = '<strong>MEWS 0-1: Low Risk</strong> — ประเมินสัญญาณชีพตามรอบปกติทุก 4-6 ชั่วโมง';
          }
      }
  }

  // Sepsis Empiric Antibiotics Update
  function updateSepsisAbx() {
      const source = document.getElementById('sepsis-source-select').value;
      const titleEl = document.getElementById('abx-title');
      const detailEl = document.getElementById('abx-detail-text');

      if (source === 'unknown') {
          titleEl.textContent = 'Unknown / Undifferentiated Sepsis:';
          detailEl.innerHTML = `
              <strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD<br>
              <em>หากมีภาวะเสี่ยงต่อ Pseudomonas infection:</em> Cefepime 2 g IV q 8h หรือ Piperacillin/Tazobactam 4.5 g IV q 6h<br>
              <em>หากสงสัย MRSA:</em> เพิ่ม Vancomycin 15-20 mg/kg IV q 8-12h
          `;
      } else if (source === 'pulmonary') {
          titleEl.textContent = 'Pulmonary Sepsis (Community-Acquired Pneumonia / Severe CAP):';
          detailEl.innerHTML = `
              <strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD + Azithromycin 500 mg IV OD (หรือ Levofloxacin 750 mg IV OD)<br>
              <em>หากเป็น Hospital-Acquired Pneumonia (HAP/VAP):</em> Cefepime 2 g IV q 8h (หรือ Pip/Tazo 4.5 g IV q 6h) + Levofloxacin 750 mg IV OD
          `;
      } else if (source === 'intraabdominal') {
          titleEl.textContent = 'Intra-abdominal Infection / Peritonitis / Severe Cholangitis:';
          detailEl.innerHTML = `
              <strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD + Metronidazole 500 mg IV q 8h<br>
              <em>หรือ High-risk / Nosocomial:</em> Piperacillin/Tazobactam 4.5 g IV q 6h (หรือ Meropenem 1 g IV q 8h)
          `;
      } else if (source === 'uti') {
          titleEl.textContent = 'Urinary Tract Infection / Acute Pyelonephritis / Urosepsis:';
          detailEl.innerHTML = `
              <strong>Empiric First-line:</strong> Ceftriaxone 2 g IV OD<br>
              <em>หากมีประวัติ ESBL หรือ Septic Shock:</em> Meropenem 1 g IV q 8h (หรือ Ertapenem 1 g IV OD)
          `;
      } else if (source === 'softtissue') {
          titleEl.textContent = 'Skin & Soft Tissue / Cellulitis / Necrotizing Fasciitis:';
          detailEl.innerHTML = `
              <strong>Non-necrotizing Cellulitis:</strong> Cefazolin 2 g IV q 8h<br>
              <strong>Necrotizing Fasciitis / Severe SSTI:</strong> Meropenem 1 g IV q 8h + Vancomycin 15-20 mg/kg IV q 8-12h + Clindamycin 600-900 mg IV q 8h (เพื่อยับยั้ง Toxin) ร่วมกับปรึกษา ศัลยกรรม Debridement ทันที
          `;
      } else if (source === 'cns') {
          titleEl.textContent = 'Central Nervous System (Acute Bacterial Meningitis):';
          detailEl.innerHTML = `
              <strong>Empiric Regimen:</strong> Ceftriaxone 2 g IV q 12h + Vancomycin 15-20 mg/kg IV q 8-12h + Dexamethasone 10 mg IV (ก่อนหรือพร้อมยาปฏิชีวนะ)<br>
              <em>หากอายุ > 50 ปี หรือมีภูมิคุ้มกันบกพร่อง:</em> เพิ่ม Ampicillin 2 g IV q 4h (เพื่อครอบคลุม Listeria monocytogenes)
          `;
      }
  }

  // 3. ABCD2 Score
  function calcABCD2() {
      const age = parseInt(document.getElementById('abcd2-age').value, 10);
      const bp = parseInt(document.getElementById('abcd2-bp').value, 10);
      const clinical = parseInt(document.getElementById('abcd2-clinical').value, 10);
      const duration = parseInt(document.getElementById('abcd2-duration').value, 10);
      const dm = parseInt(document.getElementById('abcd2-dm').value, 10);

      const score = age + bp + clinical + duration + dm;
      document.getElementById('abcd2-score-val').textContent = score + ' / 7';

      const badge = document.getElementById('abcd2-risk-badge');
      const guide = document.getElementById('abcd2-guidance');

      if (score >= 6) {
          badge.className = 'risk-badge risk-vhigh';
          badge.textContent = 'High 2-Day Stroke Risk (8.1%)';
          guide.innerHTML = '<strong>ABCD2 6-7 (High Risk):</strong> แนะนำให้รับผู้ป่วยไว้ในโรงพยาบาล (Admit Stroke Unit/ER observation) ทำ CT/MRI Brain และพิจารณาให้ Dual Antiplatelet (DAPT: ASA + Clopidogrel)';
      } else if (score >= 4) {
          badge.className = 'risk-badge risk-mod';
          badge.textContent = 'Moderate 2-Day Stroke Risk (4.1%)';
          guide.innerHTML = '<strong>ABCD2 4-5 (Moderate Risk):</strong> แนะนำสังเกตอาการในโรงพยาบาล หรือนัดติดตามคลินิกโรคหลอดเลือดสมองด่วนภายใน 24 ชม. และพิจารณาเริ่ม DAPT';
      } else {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'Low 2-Day Stroke Risk (1.0%)';
          guide.innerHTML = '<strong>ABCD2 0-3 (Low Risk):</strong> ความเสี่ยงต่ำ พิจารณาตรวจหาสาเหตุ TIA แบบผู้ป่วยนอก (Carotid Doppler, Echo, Holter) และเริ่ม Single Antiplatelet (Aspirin 81-325 mg/day)';
      }
  }

  // 4. HEART Score
  function calcHEART() {
      const h = parseInt(document.getElementById('heart-history').value, 10);
      const e = parseInt(document.getElementById('heart-ecg').value, 10);
      const a = parseInt(document.getElementById('heart-age').value, 10);
      const r = parseInt(document.getElementById('heart-risk').value, 10);
      const t = parseInt(document.getElementById('heart-trop').value, 10);

      const score = h + e + a + r + t;
      document.getElementById('heart-score-val').textContent = score + ' / 10';

      const badge = document.getElementById('heart-risk-badge');
      const guide = document.getElementById('heart-guidance');

      if (score >= 7) {
          badge.className = 'risk-badge risk-vhigh';
          badge.textContent = 'High Risk (50.1-65.0% MACE)';
          guide.innerHTML = '<strong>HEART Score 7-10 (High Risk):</strong> ความเสี่ยงสูงต่อการเกิด MACE — แนะนำ Admit ให้อยู่ใน Monitored Bed, เริ่มยาตามแนวทาง ACS, ปรึกษาอายุรแพทย์หัวใจเพื่อส่งทำ Coronary Angiogram ด่วน';
      } else if (score >= 4) {
          badge.className = 'risk-badge risk-mod';
          badge.textContent = 'Moderate Risk (12.0-16.6% MACE)';
          guide.innerHTML = '<strong>HEART Score 4-6 (Moderate Risk):</strong> ความเสี่ยงปานกลาง — แนะนำ Admit / Observe ดูอาการ ตรวจติดตาม serial Troponin และทำ Non-invasive stress testing';
      } else {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'Low Risk (0.9-1.7% MACE)';
          guide.innerHTML = '<strong>HEART Score 0-3 (Low Risk):</strong> ความเสี่ยงต่ำ โอกาสเกิด MACE ต่ำ สามารถพิจารณาให้ผู้ป่วยกลับบ้านได้อย่างปลอดภัยพร้อมนัดตรวจติดตาม';
      }
  }

  // 5. GRACE Score (Pure tool calling CLINICAL_ENGINE.calcGRACE)
  function calcGRACEPure() {
      // A top-level const is not a window property, so test the binding itself.
      if (typeof CLINICAL_ENGINE === 'undefined') return;

      const age = parseFloat(document.getElementById('grace-age').value);
      const hr = parseFloat(document.getElementById('grace-hr').value);
      const sbp = parseFloat(document.getElementById('grace-sbp').value);
      const cr = parseFloat(document.getElementById('grace-cr').value);
      const killip = document.getElementById('grace-killip').value;
      const cardArr = document.getElementById('grace-arrest').checked;
      const stDev = document.getElementById('grace-st').checked;
      const elevMk = document.getElementById('grace-enzyme').checked;

      const badge = document.getElementById('grace-risk-badge');
      const guide = document.getElementById('grace-guidance');

      // A blank field must not score as zero (SBP 0 alone would add 58 points).
      if (![age, hr, sbp, cr].every(v => v > 0)) {
          document.getElementById('grace-score-val').textContent = '--';
          badge.className = 'risk-badge';
          badge.textContent = '--';
          guide.textContent = 'กรอก Age, HR, SBP และ Creatinine ให้ครบเพื่อคำนวณ GRACE Score';
          return;
      }

      const score = CLINICAL_ENGINE.calcGRACE({ age, hr, sbp, cr, cardArr, stDev, elevMk, killip }).score;

      document.getElementById('grace-score-val').textContent = score;

      if (score > 140) {
          badge.className = 'risk-badge risk-vhigh';
          badge.textContent = 'High Risk (> 140)';
          guide.innerHTML = '<strong>GRACE Score > 140 (High Risk):</strong> อัตราการเสียชีวิตในโรงพยาบาล > 3% — แนะนำ <strong>Early Invasive Strategy (CAG ภายใน 24 ชั่วโมง)</strong>';
      } else if (score >= 109) {
          badge.className = 'risk-badge risk-mod';
          badge.textContent = 'Intermediate Risk (109-140)';
          guide.innerHTML = '<strong>GRACE Score 109-140 (Intermediate Risk):</strong> อัตราการเสียชีวิตในโรงพยาบาล 1-3% — แนะนำ Invasive Strategy ภายใน 72 ชั่วโมง';
      } else {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'Low Risk (< 109)';
          guide.innerHTML = '<strong>GRACE Score < 109 (Low Risk):</strong> อัตราการเสียชีวิตในโรงพยาบาล < 1% — แนะนำ Selective Invasive Strategy / Ischemia-guided approach';
      }
  }

  // 6. PE Risk (Wells, Geneva, PERC)
  function calcWells() {
      let score = 0;
      if (document.getElementById('wells-dvt').checked) score += 3.0;
      if (document.getElementById('wells-alt').checked) score += 3.0;
      if (document.getElementById('wells-hr').checked) score += 1.5;
      if (document.getElementById('wells-immob').checked) score += 1.5;
      if (document.getElementById('wells-prev').checked) score += 1.5;
      if (document.getElementById('wells-hemo').checked) score += 1.0;
      if (document.getElementById('wells-ca').checked) score += 1.0;

      document.getElementById('wells-score-val').textContent = score.toFixed(1);
      const badge = document.getElementById('wells-risk-badge');
      const guide = document.getElementById('wells-guidance');

      const isLikely = score > 4.0;
      let tier3Label = '';
      if (score > 6.0) {
          tier3Label = '3-Tier: High Risk (> 6.0 — 37.5%)';
      } else if (score >= 2.0) {
          tier3Label = '3-Tier: Moderate Risk (2.0-6.0 — 16.2%)';
      } else {
          tier3Label = '3-Tier: Low Risk (< 2.0 — 1.3%)';
      }

      if (isLikely) {
          badge.className = 'risk-badge risk-high';
          badge.textContent = 'PE Likely (> 4.0)';
          guide.innerHTML = '<strong>Wells Score > 4.0 (PE Likely):</strong> แนะนำส่งตรวจ <strong>CTA Pulmonary Angiogram ด่วน</strong> และพิจารณาเริ่ม Empiric Anticoagulation (เช่น LMWH/Heparin) หากไม่มีข้อห้าม<br><small style="color: var(--graphite); margin-top: 4px; display: inline-block;">' + tier3Label + '</small>';
      } else {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'PE Unlikely (≤ 4.0)';
          guide.innerHTML = '<strong>Wells Score ≤ 4.0 (PE Unlikely):</strong> แนะนำส่งตรวจ <strong>High Sensitivity D-dimer</strong> หากผล D-dimer ปกติ (< 500 ng/mL หรือ age-adjusted) สามารถ Rule out PE ได้โดยไม่ต้องทำ CTA<br><small style="color: var(--graphite); margin-top: 4px; display: inline-block;">' + tier3Label + '</small>';
      }
  }

  function calcGeneva() {
      const age = parseInt(document.getElementById('geneva-age').value, 10) || 0;
      const hr = parseInt(document.getElementById('geneva-hr').value, 10) || 0;
    
      let score = age + hr;
      if (document.getElementById('geneva-prev').checked) score += 3;
      if (document.getElementById('geneva-surg').checked) score += 2;
      if (document.getElementById('geneva-ca').checked) score += 2;
      if (document.getElementById('geneva-leg-pain').checked) score += 3;
      if (document.getElementById('geneva-hemo').checked) score += 2;
      if (document.getElementById('geneva-palp').checked) score += 4;

      document.getElementById('geneva-score-val').textContent = score;
      const badge = document.getElementById('geneva-risk-badge');
      const guide = document.getElementById('geneva-guidance');

      if (score >= 11) {
          badge.className = 'risk-badge risk-vhigh';
          badge.textContent = 'High Risk (74% PE Probability)';
          guide.innerHTML = '<strong>Geneva ≥ 11 (High Risk):</strong> โอกาสเป็น PE สูงถึง 74% — ส่งตรวจ CTA Pulmonary Angiogram ทันที';
      } else if (score >= 4) {
          badge.className = 'risk-badge risk-mod';
          badge.textContent = 'Intermediate Risk (28% PE Probability)';
          guide.innerHTML = '<strong>Geneva 4-10 (Intermediate Risk):</strong> แนะนำส่ง D-dimer หรือ CTA Pulmonary Angiogram ตามความเหมาะสม';
      } else {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'Low Risk (8% PE Probability)';
          guide.innerHTML = '<strong>Geneva 0-3 (Low Risk):</strong> โอกาสเป็น PE ต่ำ (8%) — แนะนำส่ง D-dimer เพื่อ Rule-out';
      }
  }

  function calcPERC() {
      const ids = ['perc-age', 'perc-hr', 'perc-spo2', 'perc-prev', 'perc-surg', 'perc-hemo', 'perc-estrogen', 'perc-leg'];
      let count = 0;
      ids.forEach(id => {
          if (document.getElementById(id).checked) count++;
      });

      document.getElementById('perc-score-val').textContent = count + ' / 8';
      const badge = document.getElementById('perc-risk-badge');
      const guide = document.getElementById('perc-guidance');

      if (count === 8) {
          badge.className = 'risk-badge risk-low';
          badge.textContent = 'PERC Negative (8/8 met — PE Ruled Out)';
          guide.innerHTML = '<strong>PERC 8/8 ครบทุกข้อ: Rule-Out PE สำเร็จ! (PERC Negative)</strong> โอกาสเป็น PE < 1.5% ไม่จำเป็นต้องส่งตรวจ D-dimer หรือ CTA Pulmonary Angiogram เพิ่มเติม';
      } else {
          badge.className = 'risk-badge risk-high';
          badge.textContent = 'PERC Positive (Rule-out failed)';
          guide.innerHTML = 'เข้าเกณฑ์ไม่ครบ 8 ข้อ (' + count + '/8): มีปัจจัยเสี่ยง (PERC Positive) ไม่สามารถ Rule out PE ได้ แนะนำพิจารณาตรวจ D-dimer เพิ่มเติมในผู้ป่วยกลุ่ม Low risk';
      }
  }
  readyQueue.forEach((fn) => fn());

  // Page functions stay reachable as globals, as on the static page (console, tests)
  const exposed = { selectChoice, switchTab, selectScoreItem, initScoreSearch, switchSepsisSub, switchPESub, calcAWS, calcSepsis, calcNEWS2, calcMEWS, updateSepsisAbx, calcABCD2, calcHEART, calcGRACEPure, calcWells, calcGeneva, calcPERC };
  Object.assign(window, exposed);

  const handlers = {
    h0(event) { switchTab('aws'); },
    h1(event) { switchTab('sepsis'); },
    h2(event) { switchTab('abcd2'); },
    h3(event) { switchTab('heart'); },
    h4(event) { switchTab('grace'); },
    h5(event) { switchTab('pe'); },
    h6(event) { selectChoice('aws-nausea', '0', event, calcAWS); },
    h7(event) { selectChoice('aws-nausea', '1', event, calcAWS); },
    h8(event) { selectChoice('aws-nausea', '4', event, calcAWS); },
    h9(event) { selectChoice('aws-nausea', '7', event, calcAWS); },
    h10(event) { selectChoice('aws-tremor', '0', event, calcAWS); },
    h11(event) { selectChoice('aws-tremor', '1', event, calcAWS); },
    h12(event) { selectChoice('aws-tremor', '4', event, calcAWS); },
    h13(event) { selectChoice('aws-tremor', '7', event, calcAWS); },
    h14(event) { selectChoice('aws-sweats', '0', event, calcAWS); },
    h15(event) { selectChoice('aws-sweats', '1', event, calcAWS); },
    h16(event) { selectChoice('aws-sweats', '4', event, calcAWS); },
    h17(event) { selectChoice('aws-sweats', '7', event, calcAWS); },
    h18(event) { selectChoice('aws-anxiety', '0', event, calcAWS); },
    h19(event) { selectChoice('aws-anxiety', '1', event, calcAWS); },
    h20(event) { selectChoice('aws-anxiety', '4', event, calcAWS); },
    h21(event) { selectChoice('aws-anxiety', '7', event, calcAWS); },
    h22(event) { selectChoice('aws-agitation', '0', event, calcAWS); },
    h23(event) { selectChoice('aws-agitation', '1', event, calcAWS); },
    h24(event) { selectChoice('aws-agitation', '4', event, calcAWS); },
    h25(event) { selectChoice('aws-agitation', '7', event, calcAWS); },
    h26(event) { selectChoice('aws-tactile', '0', event, calcAWS); },
    h27(event) { selectChoice('aws-tactile', '1', event, calcAWS); },
    h28(event) { selectChoice('aws-tactile', '4', event, calcAWS); },
    h29(event) { selectChoice('aws-tactile', '7', event, calcAWS); },
    h30(event) { selectChoice('aws-auditory', '0', event, calcAWS); },
    h31(event) { selectChoice('aws-auditory', '1', event, calcAWS); },
    h32(event) { selectChoice('aws-auditory', '4', event, calcAWS); },
    h33(event) { selectChoice('aws-auditory', '7', event, calcAWS); },
    h34(event) { selectChoice('aws-visual', '0', event, calcAWS); },
    h35(event) { selectChoice('aws-visual', '1', event, calcAWS); },
    h36(event) { selectChoice('aws-visual', '4', event, calcAWS); },
    h37(event) { selectChoice('aws-visual', '7', event, calcAWS); },
    h38(event) { selectChoice('aws-headache', '0', event, calcAWS); },
    h39(event) { selectChoice('aws-headache', '1', event, calcAWS); },
    h40(event) { selectChoice('aws-headache', '4', event, calcAWS); },
    h41(event) { selectChoice('aws-headache', '7', event, calcAWS); },
    h42(event) { selectChoice('aws-orientation', '0', event, calcAWS); },
    h43(event) { selectChoice('aws-orientation', '1', event, calcAWS); },
    h44(event) { selectChoice('aws-orientation', '2', event, calcAWS); },
    h45(event) { selectChoice('aws-orientation', '3', event, calcAWS); },
    h46(event) { selectChoice('aws-orientation', '4', event, calcAWS); },
    h47(event) { switchSepsisSub('news2'); },
    h48(event) { switchSepsisSub('mews'); },
    h49(event) { switchSepsisSub('sirs'); },
    h50(event) { switchSepsisSub('abx'); },
    h51(event) { calcSepsis(); },
    h52(event) { selectChoice('mews-sbp', '3', event, calcMEWS); },
    h53(event) { selectChoice('mews-sbp', '2', event, calcMEWS); },
    h54(event) { selectChoice('mews-sbp', '1', event, calcMEWS); },
    h55(event) { selectChoice('mews-sbp', '0', event, calcMEWS); },
    h56(event) { selectChoice('mews-hr', '2', event, calcMEWS); },
    h57(event) { selectChoice('mews-hr', '1', event, calcMEWS); },
    h58(event) { selectChoice('mews-hr', '0', event, calcMEWS); },
    h59(event) { selectChoice('mews-hr', '3', event, calcMEWS); },
    h60(event) { selectChoice('mews-rr', '2', event, calcMEWS); },
    h61(event) { selectChoice('mews-rr', '0', event, calcMEWS); },
    h62(event) { selectChoice('mews-rr', '1', event, calcMEWS); },
    h63(event) { selectChoice('mews-rr', '3', event, calcMEWS); },
    h64(event) { selectChoice('mews-temp', '2', event, calcMEWS); },
    h65(event) { selectChoice('mews-temp', '0', event, calcMEWS); },
    h66(event) { selectChoice('mews-avpu', '0', event, calcMEWS); },
    h67(event) { selectChoice('mews-avpu', '1', event, calcMEWS); },
    h68(event) { selectChoice('mews-avpu', '2', event, calcMEWS); },
    h69(event) { selectChoice('mews-avpu', '3', event, calcMEWS); },
    h70(event) { selectChoice('news-rr', '3', event, calcNEWS2); },
    h71(event) { selectChoice('news-rr', '1', event, calcNEWS2); },
    h72(event) { selectChoice('news-rr', '0', event, calcNEWS2); },
    h73(event) { selectChoice('news-rr', '2', event, calcNEWS2); },
    h74(event) { selectChoice('news-spo2', '3', event, calcNEWS2); },
    h75(event) { selectChoice('news-spo2', '2', event, calcNEWS2); },
    h76(event) { selectChoice('news-spo2', '1', event, calcNEWS2); },
    h77(event) { selectChoice('news-spo2', '0', event, calcNEWS2); },
    h78(event) { selectChoice('news-o2', '0', event, calcNEWS2); },
    h79(event) { selectChoice('news-o2', '2', event, calcNEWS2); },
    h80(event) { selectChoice('news-sbp', '3', event, calcNEWS2); },
    h81(event) { selectChoice('news-sbp', '2', event, calcNEWS2); },
    h82(event) { selectChoice('news-sbp', '1', event, calcNEWS2); },
    h83(event) { selectChoice('news-sbp', '0', event, calcNEWS2); },
    h84(event) { selectChoice('news-hr', '3', event, calcNEWS2); },
    h85(event) { selectChoice('news-hr', '1', event, calcNEWS2); },
    h86(event) { selectChoice('news-hr', '0', event, calcNEWS2); },
    h87(event) { selectChoice('news-hr', '2', event, calcNEWS2); },
    h88(event) { selectChoice('news-avpu', '0', event, calcNEWS2); },
    h89(event) { selectChoice('news-avpu', '3', event, calcNEWS2); },
    h90(event) { selectChoice('news-temp', '3', event, calcNEWS2); },
    h91(event) { selectChoice('news-temp', '1', event, calcNEWS2); },
    h92(event) { selectChoice('news-temp', '0', event, calcNEWS2); },
    h93(event) { selectChoice('news-temp', '2', event, calcNEWS2); },
    h94(event) { selectChoice('sepsis-source-select', 'unknown', event, updateSepsisAbx); },
    h95(event) { selectChoice('sepsis-source-select', 'pulmonary', event, updateSepsisAbx); },
    h96(event) { selectChoice('sepsis-source-select', 'intraabdominal', event, updateSepsisAbx); },
    h97(event) { selectChoice('sepsis-source-select', 'uti', event, updateSepsisAbx); },
    h98(event) { selectChoice('sepsis-source-select', 'softtissue', event, updateSepsisAbx); },
    h99(event) { selectChoice('sepsis-source-select', 'cns', event, updateSepsisAbx); },
    h100(event) { selectChoice('abcd2-age', '0', event, calcABCD2); },
    h101(event) { selectChoice('abcd2-age', '1', event, calcABCD2); },
    h102(event) { selectChoice('abcd2-bp', '0', event, calcABCD2); },
    h103(event) { selectChoice('abcd2-bp', '1', event, calcABCD2); },
    h104(event) { selectChoice('abcd2-clinical', '0', event, calcABCD2); },
    h105(event) { selectChoice('abcd2-clinical', '1', event, calcABCD2); },
    h106(event) { selectChoice('abcd2-clinical', '2', event, calcABCD2); },
    h107(event) { selectChoice('abcd2-duration', '0', event, calcABCD2); },
    h108(event) { selectChoice('abcd2-duration', '1', event, calcABCD2); },
    h109(event) { selectChoice('abcd2-duration', '2', event, calcABCD2); },
    h110(event) { selectChoice('abcd2-dm', '0', event, calcABCD2); },
    h111(event) { selectChoice('abcd2-dm', '1', event, calcABCD2); },
    h112(event) { selectChoice('heart-history', '0', event, calcHEART); },
    h113(event) { selectChoice('heart-history', '1', event, calcHEART); },
    h114(event) { selectChoice('heart-history', '2', event, calcHEART); },
    h115(event) { selectChoice('heart-ecg', '0', event, calcHEART); },
    h116(event) { selectChoice('heart-ecg', '1', event, calcHEART); },
    h117(event) { selectChoice('heart-ecg', '2', event, calcHEART); },
    h118(event) { selectChoice('heart-age', '0', event, calcHEART); },
    h119(event) { selectChoice('heart-age', '1', event, calcHEART); },
    h120(event) { selectChoice('heart-age', '2', event, calcHEART); },
    h121(event) { selectChoice('heart-risk', '0', event, calcHEART); },
    h122(event) { selectChoice('heart-risk', '1', event, calcHEART); },
    h123(event) { selectChoice('heart-risk', '2', event, calcHEART); },
    h124(event) { selectChoice('heart-trop', '0', event, calcHEART); },
    h125(event) { selectChoice('heart-trop', '1', event, calcHEART); },
    h126(event) { selectChoice('heart-trop', '2', event, calcHEART); },
    h127(event) { calcGRACEPure(); },
    h128(event) { selectChoice('grace-killip', '1', event, calcGRACEPure); },
    h129(event) { selectChoice('grace-killip', '2', event, calcGRACEPure); },
    h130(event) { selectChoice('grace-killip', '3', event, calcGRACEPure); },
    h131(event) { selectChoice('grace-killip', '4', event, calcGRACEPure); },
    h132(event) { switchPESub('wells'); },
    h133(event) { switchPESub('geneva'); },
    h134(event) { switchPESub('perc'); },
    h135(event) { calcWells(); },
    h136(event) { selectChoice('geneva-age', '0', event, calcGeneva); },
    h137(event) { selectChoice('geneva-age', '1', event, calcGeneva); },
    h138(event) { selectChoice('geneva-hr', '0', event, calcGeneva); },
    h139(event) { selectChoice('geneva-hr', '3', event, calcGeneva); },
    h140(event) { selectChoice('geneva-hr', '5', event, calcGeneva); },
    h141(event) { calcGeneva(); },
    h142(event) { calcPERC(); }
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
