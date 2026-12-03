/* eslint-disable */
// Resuscitation Timer & ACLS 2026 Guide — ED MNRH: the page's original script, run on the React-rendered page.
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

  onReady(() => {
      if (window.ED_COMPONENTS) {
          ED_COMPONENTS.injectNavBar('../index.html', undefined, 'Resuscitation Timer — ACLS 2026');
      }
      initAudioSettings();
      initPrintHeaderMeta();
      updatePatientModeGuidance();
  });

  function updatePatientModeGuidance() {
      const mode = document.getElementById('patient-mode').value;
      let note = '';
      if (mode === 'infant') {
          note = '<strong>Infant CPR Mode:</strong> Use 2-thumb-encircling hands technique for compressions. Depth: 1.5 inches (4 cm). Rate: 100-120/min. Ratio: 15:2 (2 rescuers). Provide 1 breath every 2-3 secs for respiratory arrest.';
      } else if (mode === 'pediatric') {
          note = '<strong>Pediatric CPR Mode:</strong> Use 1 or 2 hands. Depth: 2 inches (5 cm). Rate: 100-120/min. Ratio: 15:2 (2 rescuers). Provide 1 breath every 2-3 secs for respiratory arrest.';
      } else {
          note = '<strong>Adult CPR Mode:</strong> Depth: at least 2 inches (5 cm). Rate: 100-120/min. Ratio: 30:2. Provide 1 breath every 6 secs for respiratory arrest. (2025/2026: Suspect Opioid OD? Give Naloxone early).';
      }
      setGuidance(note);
      applyModeDoses();
  }

  // Drug and shock wording by patient mode. A child is never logged with adult milligrams.
  const MODE_DOSES = {
      adult: {
          epi: '1 mg IV/IO', epiMg: 1,
          amio: ['300 mg', '150 mg'],
          lido: ['1-1.5 mg/kg', '0.5-0.75 mg/kg'],
          shockText: '200J Biphasic',
          energies: [['200J Biphasic', '200J (Biphasic Default)'], ['120J Biphasic', '120J Biphasic'], ['150J Biphasic', '150J Biphasic'],
              ['300J Biphasic', '300J Biphasic'], ['360J Monophasic', '360J Monophasic'], ['Vector Change AP', 'Vector Change (AP Pads)'], ['DSED 200J+200J', 'DSED (Double Sequential)']]
      },
      child: {
          epi: '0.01 mg/kg IV/IO, max 1 mg', epiMg: null,
          amio: ['5 mg/kg (max 300 mg)', '5 mg/kg (max 300 mg)', '5 mg/kg (max 300 mg)'],
          lido: ['1 mg/kg', '1 mg/kg'],
          shockText: '2 J/kg, ครั้งถัดไป 4 J/kg',
          energies: [['2 J/kg', '2 J/kg (Shock #1)'], ['4 J/kg', '4 J/kg (Shock #2)'], ['6 J/kg', '6 J/kg'], ['8 J/kg', '8 J/kg'], ['10 J/kg', '10 J/kg (max)']]
      }
  };
  const modeDoses = () => MODE_DOSES[document.getElementById('patient-mode').value === 'adult' ? 'adult' : 'child'];

  function applyModeDoses() {
      document.getElementById('epi-dose-label').textContent = modeDoses().epi;
      const select = document.getElementById('shock-energy-select');
      select.replaceChildren(...modeDoses().energies.map(([value, label]) => new Option(label, value)));
      refreshMeds();
  }

  // ══════════════════════════════════════════════════════════════
  // APPLICATION STATE
  // ══════════════════════════════════════════════════════════════
  let isRunning = false;
  let startTime = 0;
  let elapsedTime = 0; // ms
  let timerInterval = null;

  const CYCLE_DURATION_MS = 120000; // 2 minutes (120 sec)
  let lastCycleAlertIndex = 0;

  let isMuted = false;
  let isMetronomeOn = false;
  let metronomeInterval = null;

  let eventsLog = []; // { id, codeMs, realTime, text, type }

  const newStats = () => ({
      shocks: 0,
      epiDoses: 0,
      epiMg: 0,            // adult doses only; a weight-based dose has no fixed mg
      lastEpiMs: null,
      amioDoses: 0,
      lidoDoses: 0,
      isShockable: false,
      outcome: 'Ready'
  });
  let stats = newStats();

  // ══════════════════════════════════════════════════════════════
  // TIMER LOGIC & CLOCKS
  // ══════════════════════════════════════════════════════════════
  function formatClock(ms) {
      const totalSec = Math.floor(ms / 1000);
      const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const s = String(totalSec % 60).padStart(2, '0');
      return `${m}:${s}`;
  }

  function getRealTimeStr() {
      const d = new Date();
      return d.toTimeString().split(' ')[0];
  }

  function tick() {
      const now = performance.now();
      elapsedTime = now - startTime;
      updateClocks();
      checkCycleAlert();
      updateEpiIndicator();
  }

  function updateClocks() {
      const totalStr = formatClock(elapsedTime);
      document.getElementById('total-clock').textContent = totalStr;
      document.getElementById('stat-duration').textContent = totalStr;

      // Cycle Calculations
      const cycleIndex = Math.floor(elapsedTime / CYCLE_DURATION_MS) + 1;
      const cycleElapsedMs = elapsedTime % CYCLE_DURATION_MS;
      const cycleRemainingMs = Math.max(0, CYCLE_DURATION_MS - cycleElapsedMs);
      const cycleClockStr = formatClock(cycleRemainingMs);

      document.getElementById('cycle-label').textContent = `Cycle ${cycleIndex} (2:00 CPR)`;
      document.getElementById('cycle-clock').textContent = cycleClockStr;

      const cyclePct = (cycleElapsedMs / CYCLE_DURATION_MS) * 100;
      document.getElementById('cycle-bar').style.transform = `scaleX(${cyclePct / 100})`;
  }

  function startCode() {
      if (isRunning) return;
      if (elapsedTime === 0) {
          startTime = performance.now();
          stats.outcome = 'In Progress';
          logEvent('Code Started / Resuscitation Initiated', 'ev-start');
      } else {
          startTime = performance.now() - elapsedTime;
          stats.outcome = 'In Progress'; // re-arrest after ROSC
          logEvent('Code Resumed', 'ev-start');
      }
      isRunning = true;
      timerInterval = setInterval(tick, 100);

      document.getElementById('btn-start').disabled = true;
      document.getElementById('btn-pause').disabled = false;
      document.getElementById('btn-rosc').disabled = false;
      document.getElementById('stat-outcome').textContent = 'In Progress';
      document.getElementById('stat-outcome').style.color = 'var(--accent-green)';

      enableActionButtons(true);
  }

  function pauseCode() {
      if (!isRunning) return;
      isRunning = false;
      clearInterval(timerInterval);

      logEvent('Code Paused', 'ev-rhythm');
      document.getElementById('btn-start').disabled = false;
      document.getElementById('btn-start').textContent = 'Resume Code';
      document.getElementById('btn-pause').disabled = true;
      document.getElementById('stat-outcome').textContent = 'Paused';
      document.getElementById('stat-outcome').style.color = 'var(--accent-amber)';
  }

  function achieveROSC() {
      pauseCode();
      const before = { ...stats };
      stats.outcome = `ROSC Achieved at ${formatClock(elapsedTime)}`;
      logEvent(`ROSC Achieved! (${formatClock(elapsedTime)})`, 'ev-rosc', before);
      document.getElementById('stat-outcome').textContent = 'ROSC Achieved';
      document.getElementById('stat-outcome').style.color = 'var(--accent-green)';

      // Open Post-ROSC care bundle drawer automatically
      openDrawer('rosc-drawer');
      setGuidance('<strong>ROSC Achieved:</strong> เข้าสู่ Post-Cardiac Arrest Care Protocol: คุม SpO2 90–98%, MAP ≥ 65, 12-lead ECG, TTM 32–37.5°C ≥36h.');
  }

  function confirmReset() {
      if (elapsedTime > 0 && !confirm('ยืนยันการ Reset เวลาและล้างข้อมูลบันทึกทั้งหมด?')) {
          return;
      }
      clearInterval(timerInterval);
      isRunning = false;
      elapsedTime = 0;
      startTime = 0;
      lastCycleAlertIndex = 0;

      if (isMetronomeOn) toggleMetronome();

      stats = newStats();
      // 5H5T and post-ROSC checklists belong to the last patient
      document.querySelectorAll('input[type="checkbox"]').forEach(cb => { cb.checked = cb.defaultChecked; });

      eventsLog = [];
      document.getElementById('timeline-container').innerHTML = '';
      document.getElementById('total-clock').textContent = '00:00';
      document.getElementById('cycle-label').textContent = 'Cycle 1 (2:00 CPR)';
      document.getElementById('cycle-clock').textContent = '02:00';
      document.getElementById('cycle-bar').style.transform = 'scaleX(0)';
      document.getElementById('btn-start').disabled = false;
      document.getElementById('btn-start').textContent = 'Start Resuscitation';
      document.getElementById('btn-pause').disabled = true;
      document.getElementById('btn-rosc').disabled = true;
      document.getElementById('stat-duration').textContent = '00:00';
      document.getElementById('stat-outcome').textContent = 'Ready';
      document.getElementById('stat-outcome').style.color = 'var(--accent-amber)';
      document.getElementById('epi-pill').style.display = 'none';
      document.getElementById('cycle-alert-banner').style.display = 'none';
      document.getElementById('resus-dashboard').classList.remove('cycle-alert-flash');

      updatePatientModeGuidance();
      enableActionButtons(false);
  }

  // ══════════════════════════════════════════════════════════════
  // CYCLE 2-MIN ALERT SYSTEM
  // ══════════════════════════════════════════════════════════════
  function checkCycleAlert() {
      const currentCycleIndex = Math.floor(elapsedTime / CYCLE_DURATION_MS);
      if (currentCycleIndex > lastCycleAlertIndex && currentCycleIndex > 0) {
          lastCycleAlertIndex = currentCycleIndex;
          triggerCycleAlert();
      }
  }

  function triggerCycleAlert() {
      const banner = document.getElementById('cycle-alert-banner');
      banner.style.display = 'flex';
      document.getElementById('resus-dashboard').classList.add('cycle-alert-flash');
      playChime();
      logEvent(`2-Minute CPR Mark Reached (Cycle ${lastCycleAlertIndex + 1}) — Rhythm Check & Switch Compressor`, 'ev-rhythm');
      if (navigator.setAppBadge) {
          navigator.setAppBadge(lastCycleAlertIndex + 1).catch(() => {});
      }
  }

  function dismissCycleAlert() {
      document.getElementById('cycle-alert-banner').style.display = 'none';
      document.getElementById('resus-dashboard').classList.remove('cycle-alert-flash');
      if (navigator.clearAppBadge) {
          navigator.clearAppBadge().catch(() => {});
      }
  }

  // ══════════════════════════════════════════════════════════════
  // RHYTHM & DEFIBRILLATION
  // ══════════════════════════════════════════════════════════════
  function recordRhythm(rhythmName, isShockable) {
      const before = { ...stats };
      stats.isShockable = isShockable;
      dismissCycleAlert();

      logEvent(`Rhythm Check: ${rhythmName}`, 'ev-rhythm', before);

      if (isShockable) {
          setGuidance(`<strong>Shockable Rhythm:</strong> ช็อกไฟฟ้าทันที (${modeDoses().shockText}) &rarr; ทำ CPR ต่อทันที 2 นาที. ให้ Epi หลัง Shock #2, ให้ Amiodarone ${modeDoses().amio[0]} หากดื้อต่อการช็อก.`);
      } else {
          setGuidance(`<strong>Non-Shockable Rhythm:</strong> ห้ามช็อกไฟฟ้า! รีบให้ <strong>Epinephrine ${modeDoses().epi} ทันที</strong>, ทำ CPR คุณภาพสูง 2 นาที และค้นหา 5 H's & 5 T's.`);
      }
      syncShockControls();
  }

  function deliverShock() {
      const before = { ...stats };
      stats.shocks++;
      const energy = document.getElementById('shock-energy-select').value;
      logEvent(`Shock #${stats.shocks} Delivered (${energy}) — Resume CPR Immediately!`, 'ev-shock', before);
      refreshMeds();
      playShockBeep();

      if (stats.shocks >= 3) {
          setGuidance(`<strong>Persisting VF (≥3 shocks):</strong> พิจารณา <strong>Vector Change (AP Pads)</strong> หรือ <strong>DSED</strong> และให้ Amiodarone ${modeDoses().amio[0]} / Lidocaine ${modeDoses().lido[0]}.`);
      } else {
          setGuidance(`Shock #${stats.shocks} Delivered (${energy}). ทำ CPR ต่อเนื่อง 2 นาทีทันทีโดยไม่ต้องคลำชีพจร.`);
      }
  }

  // ══════════════════════════════════════════════════════════════
  // MEDICATION MANAGEMENT
  // ══════════════════════════════════════════════════════════════
  function giveEpi() {
      const before = { ...stats };
      stats.epiDoses++;
      stats.epiMg += modeDoses().epiMg || 0;
      stats.lastEpiMs = elapsedTime;
      logEvent(`Epinephrine #${stats.epiDoses} (${modeDoses().epi}) Given`, 'ev-epi', before);
      refreshMeds();
  }

  // Every medication label comes from stats, so giving, undoing and resetting cannot disagree.
  function refreshMeds() {
      const { amio, lido } = modeDoses();
      const set = (id, text) => { document.getElementById(id).textContent = text; };
      set('badge-epi-count', `Dose #${stats.epiDoses + 1}`);
      set('epi-last-given', stats.lastEpiMs === null ? 'ยังไม่ได้ให้' : `ให้เมื่อ ${formatClock(stats.lastEpiMs)}`);
      set('badge-amio-count', stats.amioDoses < amio.length ? `Dose #${stats.amioDoses + 1}` : 'Max Doses');
      set('amio-dose-label', amio[Math.min(stats.amioDoses, amio.length - 1)]);
      set('lido-dose-label', stats.lidoDoses < lido.length ? lido[stats.lidoDoses] : 'Max Doses');
      document.getElementById('persisting-vf-alert').style.display = stats.shocks >= 3 ? 'block' : 'none';
      document.getElementById('btn-med-amio').disabled = !isRunning || stats.amioDoses >= amio.length;
      document.getElementById('btn-med-lido').disabled = !isRunning || stats.lidoDoses >= lido.length;
      updateStatsRibbon();
      updateEpiIndicator();
  }

  function updateEpiIndicator() {
      const pill = document.getElementById('epi-pill');
      const pillTime = document.getElementById('epi-pill-time');

      if (stats.lastEpiMs === null || !isRunning) {
          if (stats.lastEpiMs === null) pill.style.display = 'none';
          return;
      }

      pill.style.display = 'inline-flex';
      const msSinceEpi = elapsedTime - stats.lastEpiMs;
      const secSinceEpi = Math.floor(msSinceEpi / 1000);
      pillTime.textContent = formatClock(msSinceEpi);

      pill.className = 'epi-timer-pill';
      if (secSinceEpi < 180) { // 0 - 3 min
          pill.classList.add('green');
      } else if (secSinceEpi < 300) { // 3 - 5 min
          pill.classList.add('amber');
      } else { // > 5 min
          pill.classList.add('red');
      }
  }

  function giveAmio() {
      const before = { ...stats };
      const dose = modeDoses().amio[stats.amioDoses];
      stats.amioDoses++;
      logEvent(`Amiodarone #${stats.amioDoses} (${dose} IV/IO) Given`, 'ev-amio', before);
      refreshMeds();
  }

  function giveLidocaine() {
      const before = { ...stats };
      const dose = modeDoses().lido[stats.lidoDoses];
      stats.lidoDoses++;
      logEvent(`Lidocaine #${stats.lidoDoses} (${dose} IV/IO) Given`, 'ev-amio', before);
      refreshMeds();
  }

  function giveQuickMed(drugName, indication) {
      logEvent(`${drugName} Given (Indication: ${indication})`, 'ev-med');
  }

  function logChecklist(causeName, isChecked) {
      if (isChecked) {
          logEvent(`5H5T Checked: ${causeName} considered & addressed`, 'ev-med');
      }
  }

  function setGuidance(htmlText) {
      document.getElementById('guidance-text').innerHTML = htmlText;
  }

  function updateStatsRibbon() {
      document.getElementById('stat-shocks').textContent = stats.shocks;
      document.getElementById('stat-epi').textContent = stats.epiDoses;
      document.getElementById('stat-amio').textContent = stats.amioDoses + stats.lidoDoses;
  }

  function enableActionButtons(enable) {
      const buttons = [
          'btn-rhythm-shockable', 'btn-rhythm-nonshockable',
          'btn-med-epi', 'btn-med-amio', 'btn-med-lido'
      ];
      buttons.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
              el.disabled = !enable;
          }
      });
      refreshMeds(); // amiodarone and lidocaine stay off at their maximum

      // Special quick meds
      const quickMeds = document.querySelectorAll('.btn-quick-med');
      quickMeds.forEach(btn => { btn.disabled = !enable; });

      if (!enable) {
          document.getElementById('btn-shock').disabled = true;
          document.getElementById('shock-energy-select').disabled = true;
      } else {
          syncShockControls();
      }
  }

  // ══════════════════════════════════════════════════════════════
  // TIMELINE & LOGGING
  // ══════════════════════════════════════════════════════════════
  function syncShockControls() {
      document.getElementById('btn-shock').disabled = !stats.isShockable;
      document.getElementById('shock-energy-select').disabled = !stats.isShockable;
  }

  // before: the stats this event changed, restored if it is undone
  function logEvent(text, cssClass = '', before = null) {
      const codeTimeStr = formatClock(elapsedTime);
      const realTimeStr = getRealTimeStr();
      const eventObj = {
          id: Date.now() + Math.random(),
          codeTimeStr,
          realTimeStr,
          text,
          cssClass,
          before
      };
      eventsLog.unshift(eventObj);

      renderTimeline();
  }

  function renderTimeline() {
      const container = document.getElementById('timeline-container');
      container.innerHTML = '';

      eventsLog.forEach(ev => {
          const row = document.createElement('div');
          row.className = 'timeline-row';
          row.innerHTML = `
              <span class="time-badge">+${ev.codeTimeStr}</span>
              <span class="time-real">${ev.realTimeStr}</span>
              <span class="event-text ${ev.cssClass}"></span>
          `;
          row.querySelector('.event-text').textContent = ev.text; // notes are typed text, not HTML
          container.appendChild(row);
      });
  }

  function addCustomNote() {
      const input = document.getElementById('custom-note-input');
      const val = input.value.trim();
      if (!val) return;
      logEvent(`Note: ${val}`, 'ev-med');
      input.value = '';
  }

  function undoLastEvent() {
      if (eventsLog.length === 0) return;
      const { before, cssClass } = eventsLog.shift();
      if (before) {
          // Undoing ROSC shows the outcome it restores; a medication undo leaves the shown status alone
          if (cssClass === 'ev-rosc') {
              const el = document.getElementById('stat-outcome');
              const live = before.outcome === 'In Progress';
              el.textContent = live && !isRunning ? 'Paused' : before.outcome; // ROSC paused the clock
              el.style.color = live && isRunning ? 'var(--accent-green)' : 'var(--accent-amber)';
          }
          stats = before;
          refreshMeds();
          if (isRunning) syncShockControls();
      }
      renderTimeline();
  }

  function copyEMRSummary() {
      let out = `=== RESUSCITATION RECORD (ED MNRH - ACLS 2026) ===\n`;
      out += `Date: ${new Date().toLocaleDateString('th-TH')}\n`;
      out += `Total Duration: ${formatClock(elapsedTime)}\n`;
      out += `Outcome: ${stats.outcome}\n`;
      out += `Total Shocks: ${stats.shocks}\n`;
      out += `Total Epinephrine: ${stats.epiDoses} dose(s)${stats.epiMg === stats.epiDoses ? ` (${stats.epiMg} mg)` : ''}\n`;
      out += `Amiodarone Doses: ${stats.amioDoses} | Lidocaine Doses: ${stats.lidoDoses}\n`;
      out += `----------------------------------------\n`;
      out += `TIMELINE:\n`;

      // In chronological order for EMR
      [...eventsLog].reverse().forEach(ev => {
          out += `[${ev.realTimeStr} | +${ev.codeTimeStr}] ${ev.text}\n`;
      });
      out += `========================================`;

      navigator.clipboard.writeText(out).then(() => {
          alert('คัดลอกบันทึก Resuscitation สรุปสำหรับ EMR เรียบร้อยแล้ว!');
      }).catch(e => {
          console.error(e);
          alert('ไม่สามารถคัดลอกได้อัตโนมัติ กรุณาเลือกข้อความจาก Timeline โดยตรง');
      });
  }

  function initPrintHeaderMeta() {
      const d = new Date().toLocaleDateString('th-TH');
      document.getElementById('print-header-meta').textContent = `Date: ${d} | Resuscitation Record`;
  }

  // ══════════════════════════════════════════════════════════════
  // METRONOME & AUDIO ENGINE (WEB AUDIO API)
  // ══════════════════════════════════════════════════════════════
  let audioCtx = null;

  function getAudioContext() {
      if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
          audioCtx.resume();
      }
      return audioCtx;
  }

  function initAudioSettings() {
      const saved = localStorage.getItem('resusMute');
      if (saved === 'true') {
          isMuted = true;
          document.getElementById('mute-icon').textContent = 'Muted';
      }
  }

  function toggleMute() {
      isMuted = !isMuted;
      localStorage.setItem('resusMute', isMuted);
      document.getElementById('mute-icon').textContent = isMuted ? 'Muted' : 'Sound on';
      if (!isMuted) playChime();
  }

  function toggleMetronome() {
      isMetronomeOn = !isMetronomeOn;
      const btn = document.getElementById('btn-metronome');
      const dot = document.getElementById('metro-dot');

      if (isMetronomeOn) {
          btn.classList.add('active');
          getAudioContext();
          // 110 bpm = ~545.45 ms per beat
          const intervalMs = (60 / 110) * 1000;
          metronomeInterval = setInterval(() => {
              dot.classList.add('beat');
              setTimeout(() => dot.classList.remove('beat'), 100);
              if (!isMuted) playMetroTick();
          }, intervalMs);
      } else {
          btn.classList.remove('active');
          clearInterval(metronomeInterval);
          dot.classList.remove('beat');
      }
  }

  function playMetroTick() {
      try {
          const ctx = getAudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, ctx.currentTime);
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.04);
      } catch (e) {
          console.error("Audio error", e);
      }
  }

  function playChime() {
      if (isMuted) return;
      try {
          const ctx = getAudioContext();
          const now = ctx.currentTime;
          // High double beep
          [880, 1174].forEach((freq, i) => {
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(freq, now + i * 0.15);
              gain.gain.setValueAtTime(0.25, now + i * 0.15);
              gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.2);
              osc.connect(gain);
              gain.connect(ctx.destination);
              osc.start(now + i * 0.15);
              osc.stop(now + i * 0.15 + 0.2);
          });
      } catch (e) {
          console.error(e);
      }
  }

  function playShockBeep() {
      if (isMuted) return;
      try {
          const ctx = getAudioContext();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(440, ctx.currentTime);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.25);
      } catch (e) {
          console.error(e);
      }
  }

  // ══════════════════════════════════════════════════════════════
  // UI DRAWER COLLAPSIBLE CONTROLS
  // ══════════════════════════════════════════════════════════════
  function toggleDrawer(drawerId) {
      const drawer = document.getElementById(drawerId);
      if (!drawer) return;
      const body = drawer.querySelector('.drawer-body');
      const header = drawer.querySelector('.drawer-header');
      const icon = drawer.querySelector('.drawer-toggle-icon') || drawer.querySelector('[id^="icon-"]');
      if (!body) return;

      const isOpen = body.classList.contains('open');
      if (isOpen) {
          body.classList.remove('open');
          if (header) header.setAttribute('aria-expanded', 'false');
          if (icon) icon.textContent = '▼';
      } else {
          body.classList.add('open');
          if (header) header.setAttribute('aria-expanded', 'true');
          if (icon) icon.textContent = '▲';
      }
  }

  function openDrawer(drawerId) {
      const drawer = document.getElementById(drawerId);
      if (!drawer) return;
      const body = drawer.querySelector('.drawer-body');
      const header = drawer.querySelector('.drawer-header');
      const icon = drawer.querySelector('.drawer-toggle-icon') || drawer.querySelector('[id^="icon-"]');
      if (body) {
          body.classList.add('open');
          if (header) header.setAttribute('aria-expanded', 'true');
          if (icon) icon.textContent = '▲';
          body.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
  }
  readyQueue.forEach((fn) => fn());

  // Page functions stay reachable as globals, as on the static page (console, tests)
  const exposed = { updatePatientModeGuidance, applyModeDoses, formatClock, getRealTimeStr, tick, updateClocks, startCode, pauseCode, achieveROSC, confirmReset, checkCycleAlert, triggerCycleAlert, dismissCycleAlert, recordRhythm, deliverShock, giveEpi, refreshMeds, updateEpiIndicator, giveAmio, giveLidocaine, giveQuickMed, logChecklist, setGuidance, updateStatsRibbon, enableActionButtons, syncShockControls, logEvent, renderTimeline, addCustomNote, undoLastEvent, copyEMRSummary, initPrintHeaderMeta, getAudioContext, initAudioSettings, toggleMute, toggleMetronome, playMetroTick, playChime, playShockBeep, toggleDrawer, openDrawer };
  Object.assign(window, exposed);

  const handlers = {
    h0(event) { updatePatientModeGuidance(); },
    h1(event) { toggleMetronome(); },
    h2(event) { toggleMute(); },
    h3(event) { dismissCycleAlert(); },
    h4(event) { startCode(); },
    h5(event) { pauseCode(); },
    h6(event) { achieveROSC(); },
    h7(event) { confirmReset(); },
    h8(event) { recordRhythm('Shockable (VF / Pulseless VT)', true); },
    h9(event) { recordRhythm('Non-Shockable (PEA / Asystole)', false); },
    h10(event) { deliverShock(); },
    h11(event) { giveEpi(); },
    h12(event) { giveAmio(); },
    h13(event) { giveLidocaine(); },
    h14(event) { event.preventDefault(); openDrawer('drug-guide-drawer'); },
    h15(event) { giveQuickMed('Calcium Gluconate 10% 10-20 mL', 'Hyperkalemia / CCB toxicity'); },
    h16(event) { giveQuickMed('Sodium Bicarbonate 50 mEq', 'Acidosis / Hyperkalemia / TCA'); },
    h17(event) { giveQuickMed('Magnesium Sulfate 2g IV', 'Torsades de Pointes / HypoMg'); },
    h18(event) { giveQuickMed('Push-Dose Epinephrine 10-20 mcg', 'Peri-arrest Hypotension'); },
    h19(event) { giveQuickMed('20% Lipid Emulsion 1.5 mL/kg', 'LAST / Lipophilic toxicity'); },
    h20(event) { giveQuickMed('Naloxone 0.4-2 mg IV/IM', 'Opioid Overdose'); },
    h21(event) { toggleDrawer('drug-guide-drawer'); },
    h22(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleDrawer('drug-guide-drawer');}; },
    h23(event) { toggleDrawer('ht-drawer'); },
    h24(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleDrawer('ht-drawer');}; },
    h25(event) { logChecklist('Hypovolemia', event.currentTarget.checked); },
    h26(event) { logChecklist('Hypoxia', event.currentTarget.checked); },
    h27(event) { logChecklist('Hydrogen Ion (Acidosis)', event.currentTarget.checked); },
    h28(event) { logChecklist('Hypo / Hyperkalemia', event.currentTarget.checked); },
    h29(event) { logChecklist('Hypothermia', event.currentTarget.checked); },
    h30(event) { logChecklist('Tension Pneumothorax', event.currentTarget.checked); },
    h31(event) { logChecklist('Tamponade (Cardiac)', event.currentTarget.checked); },
    h32(event) { logChecklist('Toxins / Overdose', event.currentTarget.checked); },
    h33(event) { logChecklist('Thrombosis (Pulmonary PE)', event.currentTarget.checked); },
    h34(event) { logChecklist('Thrombosis (Coronary ACS)', event.currentTarget.checked); },
    h35(event) { toggleDrawer('rosc-drawer'); },
    h36(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleDrawer('rosc-drawer');}; },
    h37(event) { toggleDrawer('evidence-drawer'); },
    h38(event) { if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleDrawer('evidence-drawer');}; },
    h39(event) { undoLastEvent(); },
    h40(event) { copyEMRSummary(); },
    h41(event) { window.print(); },
    h42(event) { if(event.key==='Enter') addCustomNote(); },
    h43(event) { addCustomNote(); }
  };
  return {
    handlers,
    cleanup() {
      ac.abort();
      timers.interval.forEach((id) => window.clearInterval(id));
      timers.timeout.forEach((id) => window.clearTimeout(id));
      timers.frame.forEach((id) => window.cancelAnimationFrame(id));
      if (audioCtx && typeof audioCtx.close === 'function') {
        try { audioCtx.close().catch(() => {}); } catch (_) {}
        audioCtx = null;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.clearAppBadge === 'function') {
        try { navigator.clearAppBadge(); } catch (_) {}
      }
      Object.keys(exposed).forEach((k) => { if (window[k] === exposed[k]) delete window[k]; });
    },
  };
}
