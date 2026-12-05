import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './resus-timer.css?inline';
import {
  CYCLE_DURATION_MS, modeDosesOf, modeGuidanceHtml, newStats,
  formatClock, getRealTimeStr, formatEMRSummary, createResusAudio,
} from './resusTimerModel.js';

const html = (s) => ({ __html: s });

const HT_ITEMS = [
  'Hypovolemia', 'Hypoxia', 'Hydrogen Ion (Acidosis)', 'Hypo / Hyperkalemia', 'Hypothermia',
  'Tension Pneumothorax', 'Cardiac Tamponade', 'Toxins', 'Thrombosis (Pulmonary / PE)', 'Thrombosis (Coronary / STEMI)',
];

// Cardiac arrest timer, metronome and event log (ACLS / PALS 2025-2026) in React state.
export default function ResusTimer() {
  const [mode, setMode] = useState('adult');
  const [shockEnergy, setShockEnergy] = useState(() => modeDosesOf('adult').energies[0][0]);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [stats, setStats] = useState(newStats);
  const [statusView, setStatusView] = useState({ text: 'Ready', color: 'var(--accent-amber)' });
  const [events, setEvents] = useState([]);
  const [cycleAlert, setCycleAlert] = useState(false);
  const [guidanceHtml, setGuidanceHtml] = useState(() => modeGuidanceHtml('adult'));
  const [isMuted, setIsMuted] = useState(() => {
    try { return localStorage.getItem('resusMute') === 'true'; } catch { return false; }
  });
  const [isMetronomeOn, setIsMetronomeOn] = useState(false);
  const [metroBeat, setMetroBeat] = useState(false);
  const [drawers, setDrawers] = useState({ 'drug-guide-drawer': false, 'ht-drawer': false, 'rosc-drawer': false, 'evidence-drawer': false });
  const [htChecks, setHtChecks] = useState(() => Array(HT_ITEMS.length).fill(false));
  const [customNote, setCustomNote] = useState('');
  const [printDate] = useState(() => new Date().toLocaleDateString('th-TH'));

  const startTimeRef = useRef(0);
  const elapsedRef = useRef(0);
  const lastCycleAlertRef = useRef(0);
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;
  const audioRef = useRef(null);
  if (!audioRef.current) audioRef.current = createResusAudio();

  useEffect(() => () => {
    audioRef.current?.close();
    if (typeof navigator !== 'undefined' && typeof navigator.clearAppBadge === 'function') {
      try { navigator.clearAppBadge(); } catch { /* ignore */ }
    }
  }, []);

  // Warn before closing or refreshing during an active resuscitation.
  useEffect(() => {
    if (!isRunning && elapsedMs === 0) return undefined;
    const onBeforeUnload = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isRunning, elapsedMs]);

  const logEvent = (text, cssClass = '', before = null, atMs = elapsedRef.current) => {
    const entry = {
      id: Date.now() + Math.random(),
      codeTimeStr: formatClock(atMs),
      realTimeStr: getRealTimeStr(),
      text,
      cssClass,
      before,
    };
    setEvents((prev) => [entry, ...prev]);
  };

  // Main 100 ms resuscitation clock & 2-minute cycle alert
  useEffect(() => {
    if (!isRunning) return undefined;
    const id = setInterval(() => {
      const next = performance.now() - startTimeRef.current;
      elapsedRef.current = next;
      setElapsedMs(next);
      const currentCycleIndex = Math.floor(next / CYCLE_DURATION_MS);
      if (currentCycleIndex > lastCycleAlertRef.current && currentCycleIndex > 0) {
        lastCycleAlertRef.current = currentCycleIndex;
        setCycleAlert(true);
        if (!isMutedRef.current) audioRef.current.playChime();
        logEvent(`2-Minute CPR Mark Reached (Cycle ${currentCycleIndex + 1}) — Rhythm Check & Switch Compressor`, 'ev-rhythm', null, next);
        if (navigator.setAppBadge) navigator.setAppBadge(currentCycleIndex + 1).catch(() => {});
      }
    }, 100);
    return () => clearInterval(id);
  }, [isRunning]);

  // 110 bpm CPR metronome
  useEffect(() => {
    if (!isMetronomeOn) { setMetroBeat(false); return undefined; }
    audioRef.current.prime();
    let beatTimeout = null;
    const intervalMs = (60 / 110) * 1000;
    const id = setInterval(() => {
      setMetroBeat(true);
      beatTimeout = setTimeout(() => setMetroBeat(false), 100);
      if (!isMutedRef.current) audioRef.current.playMetroTick();
    }, intervalMs);
    return () => {
      clearInterval(id);
      if (beatTimeout) clearTimeout(beatTimeout);
      setMetroBeat(false);
    };
  }, [isMetronomeOn]);

  const doses = modeDosesOf(mode);

  const onModeChange = (nextMode) => {
    setMode(nextMode);
    setGuidanceHtml(modeGuidanceHtml(nextMode));
    setShockEnergy(modeDosesOf(nextMode).energies[0][0]);
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      try { localStorage.setItem('resusMute', String(next)); } catch { /* ignore */ }
      if (!next) audioRef.current.playChime();
      return next;
    });
  };

  const dismissCycleAlert = () => {
    setCycleAlert(false);
    if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
  };

  const startCode = () => {
    if (isRunning) return;
    if (elapsedRef.current === 0) {
      startTimeRef.current = performance.now();
      setStats((s) => ({ ...s, outcome: 'In Progress' }));
      logEvent('Code Started / Resuscitation Initiated', 'ev-start');
    } else {
      startTimeRef.current = performance.now() - elapsedRef.current;
      setStats((s) => ({ ...s, outcome: 'In Progress' }));
      logEvent('Code Resumed', 'ev-start');
    }
    setIsRunning(true);
    setStatusView({ text: 'In Progress', color: 'var(--accent-green)' });
  };

  const pauseCode = () => {
    if (!isRunning) return;
    setIsRunning(false);
    logEvent('Code Paused', 'ev-rhythm');
    setStatusView({ text: 'Paused', color: 'var(--accent-amber)' });
  };

  const openDrawer = (id) => {
    setDrawers((d) => ({ ...d, [id]: true }));
    const body = document.getElementById(id)?.querySelector('.drawer-body');
    if (body && typeof body.scrollIntoView === 'function') body.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const toggleDrawer = (id) => setDrawers((d) => ({ ...d, [id]: !d[id] }));
  const onDrawerKey = (id) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleDrawer(id); } };

  const achieveROSC = () => {
    if (isRunning) {
      setIsRunning(false);
      logEvent('Code Paused', 'ev-rhythm');
    }
    const before = { ...stats };
    const clock = formatClock(elapsedRef.current);
    setStats((s) => ({ ...s, outcome: `ROSC Achieved at ${clock}` }));
    logEvent(`ROSC Achieved! (${clock})`, 'ev-rosc', before);
    setStatusView({ text: 'ROSC Achieved', color: 'var(--accent-green)' });
    openDrawer('rosc-drawer');
    setGuidanceHtml(`<strong>ROSC Achieved:</strong> เข้าสู่ Post-Cardiac Arrest Care Protocol: คุม SpO2 90–98%, ${mode === 'adult' ? 'MAP ≥ 65 mmHg' : 'SBP และ MAP > 10th percentile for age'}, 12-lead ECG, TTM 32–37.5°C ≥36h.`);
  };

  const confirmReset = () => {
    if (elapsedRef.current > 0 && !window.confirm('ยืนยันการ Reset เวลาและล้างข้อมูลบันทึกทั้งหมด?')) return;
    setIsRunning(false);
    elapsedRef.current = 0;
    startTimeRef.current = 0;
    lastCycleAlertRef.current = 0;
    setElapsedMs(0);
    setIsMetronomeOn(false);
    setStats(newStats());
    setHtChecks(Array(HT_ITEMS.length).fill(false));
    setEvents([]);
    setStatusView({ text: 'Ready', color: 'var(--accent-amber)' });
    dismissCycleAlert();
    setGuidanceHtml(modeGuidanceHtml(mode));
    setShockEnergy(modeDosesOf(mode).energies[0][0]);
  };

  const recordRhythm = (rhythmName, isShockable) => {
    const before = { ...stats };
    setStats((s) => ({ ...s, isShockable }));
    dismissCycleAlert();
    logEvent(`Rhythm Check: ${rhythmName}`, 'ev-rhythm', before);
    if (isShockable) {
      setGuidanceHtml(`<strong>Shockable Rhythm:</strong> ช็อกไฟฟ้าทันที (${doses.shockText}) &rarr; ทำ CPR ต่อทันที 2 นาที. ให้ Epi หลัง Shock #2, ให้ Amiodarone ${doses.amio[0]} หากดื้อต่อการช็อก.`);
    } else {
      setGuidanceHtml(`<strong>Non-Shockable Rhythm:</strong> ห้ามช็อกไฟฟ้า! รีบให้ <strong>Epinephrine ${doses.epi} ทันที</strong>, ทำ CPR คุณภาพสูง 2 นาที และค้นหา 5 H's & 5 T's.`);
    }
  };

  const deliverShock = () => {
    const before = { ...stats };
    const nextShocks = stats.shocks + 1;
    setStats((s) => ({ ...s, shocks: nextShocks }));
    logEvent(`Shock #${nextShocks} Delivered (${shockEnergy}) — Resume CPR Immediately!`, 'ev-shock', before);
    if (!isMutedRef.current) audioRef.current.playShockBeep();
    if (nextShocks >= 3) {
      setGuidanceHtml(`<strong>Persisting VF (≥3 shocks):</strong> พิจารณา <strong>Vector Change (AP Pads)</strong> หรือ <strong>DSED</strong> และให้ Amiodarone ${doses.amio[0]} / Lidocaine ${doses.lido[0]}.`);
    } else {
      setGuidanceHtml(`Shock #${nextShocks} Delivered (${shockEnergy}). ทำ CPR ต่อเนื่อง 2 นาทีทันทีโดยไม่ต้องคลำชีพจร.`);
    }
  };

  const giveEpi = () => {
    const before = { ...stats };
    const nextDoses = stats.epiDoses + 1;
    setStats((s) => ({
      ...s,
      epiDoses: nextDoses,
      epiMg: s.epiMg + (doses.epiMg || 0),
      lastEpiMs: elapsedRef.current,
    }));
    logEvent(`Epinephrine #${nextDoses} (${doses.epi}) Given`, 'ev-epi', before);
  };

  const giveAmio = () => {
    if (stats.amioDoses >= doses.amio.length) return;
    const before = { ...stats };
    const dose = doses.amio[stats.amioDoses];
    const nextDoses = stats.amioDoses + 1;
    setStats((s) => ({ ...s, amioDoses: nextDoses }));
    logEvent(`Amiodarone #${nextDoses} (${dose} IV/IO) Given`, 'ev-amio', before);
  };

  const giveLidocaine = () => {
    if (stats.lidoDoses >= doses.lido.length) return;
    const before = { ...stats };
    const dose = doses.lido[stats.lidoDoses];
    const nextDoses = stats.lidoDoses + 1;
    setStats((s) => ({ ...s, lidoDoses: nextDoses }));
    logEvent(`Lidocaine #${nextDoses} (${dose} IV/IO) Given`, 'ev-amio', before);
  };

  const giveQuickMed = (drugName, indication) => {
    logEvent(`${drugName} Given (Indication: ${indication})`, 'ev-med');
  };

  const toggleHT = (idx) => (e) => {
    const checked = e.target.checked;
    setHtChecks((prev) => prev.map((v, i) => (i === idx ? checked : v)));
    if (checked) logEvent(`5H5T Checked: ${HT_ITEMS[idx]} considered & addressed`, 'ev-med');
  };

  const addCustomNote = () => {
    const val = customNote.trim();
    if (!val) return;
    logEvent(`Note: ${val}`, 'ev-med');
    setCustomNote('');
  };

  const undoLastEvent = () => {
    if (events.length === 0) return;
    const [last, ...rest] = events;
    setEvents(rest);
    if (last.before) {
      if (last.cssClass === 'ev-rosc') {
        const live = last.before.outcome === 'In Progress';
        setStatusView({
          text: live && !isRunning ? 'Paused' : last.before.outcome,
          color: live && isRunning ? 'var(--accent-green)' : 'var(--accent-amber)',
        });
      }
      setStats(last.before);
    }
  };

  const copyEMRSummary = () => {
    const out = formatEMRSummary({ elapsedMs: elapsedRef.current, stats, events });
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      window.alert('ไม่สามารถคัดลอกได้อัตโนมัติ กรุณาเลือกข้อความจาก Timeline โดยตรง');
      return;
    }
    navigator.clipboard.writeText(out).then(() => {
      window.alert('คัดลอกบันทึก Resuscitation สรุปสำหรับ EMR เรียบร้อยแล้ว!');
    }).catch(() => {
      window.alert('ไม่สามารถคัดลอกได้อัตโนมัติ กรุณาเลือกข้อความจาก Timeline โดยตรง');
    });
  };

  // Derived display values
  const totalClockStr = formatClock(elapsedMs);
  const cycleIndex = Math.floor(elapsedMs / CYCLE_DURATION_MS) + 1;
  const cycleElapsedMs = elapsedMs % CYCLE_DURATION_MS;
  const cycleClockStr = formatClock(Math.max(0, CYCLE_DURATION_MS - cycleElapsedMs));
  const cycleScale = elapsedMs === 0 ? 0 : cycleElapsedMs / CYCLE_DURATION_MS;

  const showEpiPill = stats.lastEpiMs !== null;
  const msSinceEpi = showEpiPill ? Math.max(0, elapsedMs - stats.lastEpiMs) : 0;
  const secSinceEpi = Math.floor(msSinceEpi / 1000);
  const epiPillClass = 'epi-timer-pill' + (showEpiPill ? (secSinceEpi < 180 ? ' green' : secSinceEpi < 300 ? ' amber' : ' red') : '');
  const actionsEnabled = isRunning;
  const shockEnabled = isRunning && stats.isShockable;
  return (
    <PageShell
      title="Resuscitation Timer & ACLS 2026 Guide — ED MNRH"
      barTitle={"Resuscitation Timer — ACLS 2026"}
      bodyClass=""
      sheets={[...BASE_SHEETS, pageCss]}
    >
      <div id="nav-container" className="no-print"></div>
      <div className="container">
        {/* Patient mode, metronome and sound */}
        <header className="resus-header no-print">
          <div className="header-tools">
            <select aria-label="Patient mode (adult or pediatric)" id="patient-mode" className="tool-btn" value={mode} onChange={(e) => onModeChange(e.target.value)} title="Patient Mode">
              <option value="adult">Adult (≥ Puberty)</option>
              <option value="pediatric">Child (1 yr - Puberty)</option>
              <option value="infant">{"Infant (< 1 yr)"}</option>
            </select>
            <button className={'tool-btn' + (isMetronomeOn ? ' active' : '')} id="btn-metronome" onClick={() => setIsMetronomeOn((o) => !o)} title="CPR Metronome: 110 bpm (100-120 bpm guideline range)">
              <span className={'metro-pulse' + (metroBeat ? ' beat' : '')} id="metro-dot"></span>
              {' '}
              <span>Metronome 110 bpm</span>
            </button>
            {' '}
            <button className="tool-btn" id="btn-mute" onClick={toggleMute} title="Audio Alerts">
              <span id="mute-icon">{isMuted ? 'Muted' : 'Sound on'}</span>
            </button>
          </div>
        </header>
        {/* Main Timer Dashboard Deck */}
        <div className={'resus-dashboard no-print' + (cycleAlert ? ' cycle-alert-flash' : '')} id="resus-dashboard">
          <div className="timer-hero-grid">
            <div className="total-time-box">
              <span className="timer-label">Total Code Time</span>
              <div className="digital-clock" id="total-clock">{totalClockStr}</div>
            </div>
            <div className="cycle-time-box">
              <div className="cycle-header">
                <span className="cycle-title" id="cycle-label">{`Cycle ${cycleIndex} (2:00 CPR)`}</span>
                {' '}
                <span className="cycle-clock" id="cycle-clock">{cycleClockStr}</span>
              </div>
              <div className="cycle-progress-bar-wrap">
                <div className="cycle-progress-bar" id="cycle-bar" style={{ transform: `scaleX(${cycleScale})` }}></div>
              </div>
            </div>
          </div>
          {/* 2-Minute Alert Strobe Banner */}
          <div className="cycle-alert-banner" id="cycle-alert-banner" style={{ display: cycleAlert ? 'flex' : 'none' }}>
            <span>{"2-MINUTE CYCLE COMPLETE: 1) Pause CPR <10s 2) Check Rhythm/Pulse 3) Switch Compressor 4) Check ETCO2"}</span>
            {' '}
            <button className="tool-btn" style={{ background: "var(--color-surface)", color: "var(--color-print-ink)" }} onClick={dismissCycleAlert}>Acknowledge</button>
          </div>
          {/* Main Control Buttons */}
          <div className="main-controls">
            <button className="btn-ctrl btn-start-code" id="btn-start" onClick={startCode} disabled={isRunning}>{!isRunning && elapsedMs > 0 ? 'Resume Code' : 'Start Resuscitation'}</button>
            {' '}
            <button className="btn-ctrl btn-pause-code" id="btn-pause" onClick={pauseCode} disabled={!isRunning}>Pause</button>
            {' '}
            <button className="btn-ctrl btn-rosc-code" id="btn-rosc" onClick={achieveROSC} disabled={!isRunning && elapsedMs === 0}>ROSC Achieved</button>
            {' '}
            <button className="btn-ctrl btn-reset-code" id="btn-reset" onClick={confirmReset}>↺ Reset</button>
          </div>
          {/* Adaptive Clinical Guidance */}
          <div className="guidance-bar" id="guidance-bar">
            <div id="guidance-text" dangerouslySetInnerHTML={html(guidanceHtml)} />
            <div className={epiPillClass} id="epi-pill" style={{ display: showEpiPill ? 'inline-flex' : 'none' }}>
              <span>Epi Interval:</span>
              {' '}
              <span id="epi-pill-time">{showEpiPill ? formatClock(msSinceEpi) : '--:--'}</span>
            </div>
          </div>
        </div>
        {/* Action Columns Grid (Rhythms, Defibrillation, Medications) */}
        <div className="action-columns no-print">
          {/* Rhythm & Defibrillation Panel */}
          <div className="card-panel">
            <div className="card-panel-title">
              <span>1. Rhythm Check & Defibrillation</span>
              {' '}
              <small style={{ color: "var(--graphite)" }}>{"Every 2 min (<10s pause)"}</small>
            </div>
            <div className="rhythm-toggle-group">
              <button className="btn-rhythm btn-rhythm-shockable" id="btn-rhythm-shockable" onClick={() => recordRhythm('Shockable (VF / Pulseless VT)', true)} disabled={!actionsEnabled}>
                Shockable
                <br />
                <small style={{ fontWeight: "normal" }}>VF / Pulseless VT</small>
              </button>
              {' '}
              <button className="btn-rhythm btn-rhythm-nonshockable" id="btn-rhythm-nonshockable" onClick={() => recordRhythm('Non-Shockable (PEA / Asystole)', false)} disabled={!actionsEnabled}>
                Non-Shockable
                <br />
                <small style={{ fontWeight: "normal" }}>PEA / Asystole</small>
              </button>
            </div>
            <div className="shock-dock">
              <select aria-label="Defibrillation shock energy (J)" className="shock-energy-select" id="shock-energy-select" value={shockEnergy} onChange={(e) => setShockEnergy(e.target.value)} disabled={!shockEnabled}>{doses.energies.map(([v, label]) => <option key={v} value={v}>{label}</option>)}</select>
              <button className="btn-shock-fire" id="btn-shock" onClick={deliverShock} disabled={!shockEnabled}>Deliver Shock</button>
            </div>
            <div className="persisting-vf-alert" id="persisting-vf-alert" style={{ display: stats.shocks >= 3 ? 'block' : 'none' }}>
              <strong>Persisting/Refractory VF (≥3 shocks):</strong>
              {' '}ตรวจสอบตำแหน่ง Pad และพิจารณา{' '}
              <strong>Vector Change (AP Placement)</strong>
              {' '}หรือ{' '}
              <strong>DSED</strong>
              {' '}พร้อมให้ Antiarrhythmic.
            </div>
          </div>
          {/* Core Medications Panel */}
          <div className="card-panel">
            <div className="card-panel-title">
              <span>2. Core Medications</span>
              {' '}
              <small style={{ color: "var(--graphite)" }}>IV / IO Access</small>
            </div>
            {/* Epinephrine */}
            <div className="med-action-block">
              <button className="btn-med btn-med-epi" id="btn-med-epi" onClick={giveEpi} disabled={!actionsEnabled}>
                <span>
                  Epinephrine{' '}
                  <span id="epi-dose-label">{doses.epi}</span>
                </span>
                {' '}
                <span id="badge-epi-count">{`Dose #${stats.epiDoses + 1}`}</span>
              </button>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" }}>
                <small style={{ color: "var(--graphite)", fontSize: "11.5px" }}>Non-shockable: ให้ทันที | Shockable: ให้หลัง Shock #2</small>
                {' '}
                <span id="epi-last-given" style={{ fontSize: "11.5px", color: "var(--graphite)" }}>{stats.lastEpiMs === null ? 'ยังไม่ได้ให้' : `ให้เมื่อ ${formatClock(stats.lastEpiMs)}`}</span>
              </div>
            </div>
            {/* Antiarrhythmics */}
            <div className="med-action-block">
              <div className="med-row">
                <button className="btn-med btn-med-amio" id="btn-med-amio" onClick={giveAmio} disabled={!actionsEnabled || stats.amioDoses >= doses.amio.length}>
                  <span>
                    Amiodarone{' '}
                    <span id="amio-dose-label">{doses.amio[Math.min(stats.amioDoses, doses.amio.length - 1)]}</span>
                  </span>
                  {' '}
                  <span id="badge-amio-count">{stats.amioDoses < doses.amio.length ? `Dose #${stats.amioDoses + 1}` : 'Max Doses'}</span>
                </button>
                {' '}
                <button className="btn-med btn-med-lido" id="btn-med-lido" onClick={giveLidocaine} disabled={!actionsEnabled || stats.lidoDoses >= doses.lido.length} title="Lidocaine 1-1.5 mg/kg (Dose 1) or 0.5-0.75 mg/kg (Dose 2)">
                  <span>
                    Lidocaine{' '}
                    <span id="lido-dose-label">{stats.lidoDoses < doses.lido.length ? doses.lido[stats.lidoDoses] : 'Max Doses'}</span>
                  </span>
                </button>
              </div>
              <small style={{ color: "var(--graphite)", fontSize: "11.5px", marginTop: "4px", display: "block" }}>ข้อบ่งชี้: Refractory VF/pVT หลัง Shock ครั้งที่ 2–3</small>
            </div>
            {/* Special Resuscitation Meds Quick Bar */}
            <div style={{ marginTop: "10px", borderTop: "1px solid var(--rule)", paddingTop: "8px" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", color: "var(--graphite)", marginBottom: "6px", display: "flex", justifyContent: "space-between", fontFamily: "var(--font-ui)" }}>
                <span>Special Resuscitation Drugs</span>
                {' '}
                <a href="#drug-guide-drawer" onClick={(e) => { e.preventDefault(); openDrawer('drug-guide-drawer'); }} style={{ color: "var(--accent-cyan)", fontWeight: "600", textDecoration: "none" }}>ดูข้อบ่งชี้</a>
              </div>
              <div className="special-meds-grid">
                <button className="btn-quick-med" onClick={() => giveQuickMed(mode === 'adult' ? 'Calcium Gluconate 10% 10-20 mL' : 'Calcium Gluconate 10% 0.6 mL/kg (60 mg/kg, max 20 mL)', 'Hyperkalemia / CCB toxicity')} disabled={!actionsEnabled}>
                  <span>Calcium Gluconate</span>
                  {' '}
                  <span className="dose-sub">{mode === 'adult' ? '10% 10-20 mL (1-2g)' : '0.6 mL/kg (max 20 mL)'}</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={() => giveQuickMed(mode === 'adult' ? 'Sodium Bicarbonate 7.5% 44.6 mEq (50 mL)' : 'Sodium Bicarbonate 1 mEq/kg IV', 'Acidosis / Hyperkalemia / TCA')} disabled={!actionsEnabled}>
                  <span>Sodium Bicarb</span>
                  {' '}
                  <span className="dose-sub">{mode === 'adult' ? '7.5% 44.6 mEq / 50 mL' : '1 mEq/kg (dilute 1:1 infant)'}</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={() => giveQuickMed(mode === 'adult' ? 'Magnesium Sulfate 2g IV' : 'Magnesium Sulfate 25-50 mg/kg IV (max 2g)', 'Torsades de Pointes / HypoMg')} disabled={!actionsEnabled}>
                  <span>Magnesium SO4</span>
                  {' '}
                  <span className="dose-sub">{mode === 'adult' ? '2g IV in D5W 10mL' : '25-50 mg/kg (max 2g)'}</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={() => giveQuickMed(mode === 'adult' ? 'Push-Dose Epinephrine 10-20 mcg' : 'Push-Dose Epinephrine 1 mcg/kg (max 10-20 mcg)', 'Peri-arrest Hypotension')} disabled={!actionsEnabled}>
                  <span>Push-Dose Epi</span>
                  {' '}
                  <span className="dose-sub">{mode === 'adult' ? '10-20 mcg (10mcg/mL)' : '1 mcg/kg (max 10-20 mcg)'}</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={() => giveQuickMed('20% Lipid Emulsion 1.5 mL/kg', 'LAST / Lipophilic toxicity')} disabled={!actionsEnabled}>
                  <span>Intralipid 20%</span>
                  {' '}
                  <span className="dose-sub">1.5 mL/kg Bolus</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={() => giveQuickMed(mode === 'adult' ? 'Naloxone 0.4-2 mg IV/IM' : 'Naloxone 0.1 mg/kg IV/IM (max 2 mg)', 'Opioid Overdose')} disabled={!actionsEnabled}>
                  <span>Naloxone</span>
                  {' '}
                  <span className="dose-sub">{mode === 'adult' ? '0.4 - 2 mg IV/IO/IM' : '0.1 mg/kg (max 2 mg)'}</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={() => giveQuickMed(mode === 'adult' ? 'D50W 25-50 mL IV' : 'D10W 2-5 mL/kg IV', 'Hypoglycemia')} disabled={!actionsEnabled}>
                  <span>Rescue Dextrose</span>
                  {' '}
                  <span className="dose-sub">{mode === 'adult' ? 'D50W 25-50 mL IV' : 'D10W 2-5 mL/kg IV'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 1: Clinical Indications Guide for Resus Meds */}
        <div className="collapsible-drawer no-print" id="drug-guide-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded={drawers['drug-guide-drawer'] ? 'true' : 'false'} onClick={() => toggleDrawer('drug-guide-drawer')} onKeyDown={onDrawerKey('drug-guide-drawer')}>
            <span>คำแนะนำการใช้ยาในภาวะฉุกเฉิน (Resuscitation Drug Indications Guide)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-drug-guide">{drawers['drug-guide-drawer'] ? '▲' : '▼'}</span>
          </div>
          <div className={'drawer-body' + (drawers['drug-guide-drawer'] ? ' open' : '')} id="body-drug-guide">
            <div className="drug-guide-grid">
              <div className="drug-guide-card">
                <h4>Epinephrine (1:10,000 IV/IO)</h4>
                <span className="indication-tag">Cardiac Arrest ทุก Rhythm</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}1 mg IV/IO ทุก 3–5 นาที ตามด้วย NSS flush 20 mL.
                </p>
                <p>
                  <strong>ข้อบ่งชี้ & จังหวะการให้:</strong>
                </p>
                <p>
                  •{' '}
                  <em>Non-shockable (Asystole/PEA):</em>
                  {' '}ให้ทันทีที่เปิดเส้นได้ (As soon as feasible) เพื่อเพิ่ม Coronary Perfusion Pressure.
                </p>
                <p>
                  •{' '}
                  <em>Shockable (VF/pVT):</em>
                  {' '}ให้หลังจากการ Defibrillate ครั้งที่ 2 ล้มเหลว (Cycle 2–3).
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Amiodarone / Lidocaine</h4>
                <span className="indication-tag">Refractory VF / Pulseless VT</span>
                <p>
                  <strong>ขนาด Amiodarone:</strong>
                  {' '}Dose 1: 300 mg bolus, Dose 2: 150 mg bolus.
                </p>
                <p>
                  <strong>ขนาด Lidocaine:</strong>
                  {' '}Dose 1: 1–1.5 mg/kg, Dose 2: 0.5–0.75 mg/kg (Max รวม 3 mg/kg).
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}ให้เมื่อ Shockable Rhythm ดื้อต่อการช็อกไฟฟ้าตั้งแต่ 2–3 ครั้งขึ้นไป เพื่อเพิ่มโอกาสเกิด ROSC.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Calcium Gluconate / Chloride 10%</h4>
                <span className="indication-tag">Hyperkalemia / CCB Overdose / Hypocalcemia</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}Calcium Gluconate 10% 10–30 mL (1–3 g) หรือ Calcium Chloride 10% 5–10 mL (500–1000 mg) IV/IO.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}1) ผู้ป่วยฟอกไต/ESRD ที่สงสัย Hyperkalemia 2) สงสัยพิษ Calcium Channel Blocker 3) Severe Hypocalcemia หรือ Hypermagnesemia.
                </p>
                <p>
                  <em>*ข้อควรระวัง:</em>
                  {' '}ห้ามให้แบบ Routine หากไม่มีข้อบ่งชี้ และห้ามฉีดพร้อม Bicarb ในสายเดียวกัน.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Sodium Bicarbonate (7.5% / 8.4%)</h4>
                <span className="indication-tag">Acidosis / Hyperkalemia / TCA Overdose</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}1 mEq/kg (Thai 7.5% = 44.6 mEq/50 mL; 8.4% = 50 mEq/50 mL; ทารกเจือจาง 1:1) IV/IO push ช้าๆ.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}1) Known Pre-existing Severe Metabolic Acidosis (เช่น DKA, Sepsis) 2) Severe Hyperkalemia 3) พิษจากยา TCA / Sodium channel blocker (QRS กว้าง).
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Magnesium Sulfate</h4>
                <span className="indication-tag">Torsades de Pointes / Eclampsia</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}1–2 g IV/IO เจือจางใน D5W/NSS 10 mL push ใน 1–2 นาที.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}Polymorphic VT ร่วมกับ Prolonged QT interval (Torsades de Pointes) หรือภาวะชักจาก Eclampsia.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Push-Dose Epinephrine (10 mcg/mL)</h4>
                <span className="indication-tag">Peri-arrest Severe Hypotension</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}0.5–2 mL (5–20 mcg) IV push ทุก 2–5 นาที.
                </p>
                <p>
                  <strong>วิธีผสม:</strong>
                  {' '}Epi 1:1,000 (1 mg/mL) 1 mL + NSS 99 mL = 10 mcg/mL.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}ช่วยประคองความดันขณะรอตั้งสาย Norepinephrine / Epinephrine Drip หลัง ROSC หรือช่วง Periarrest.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>20% Lipid Emulsion (Intralipid)</h4>
                <span className="indication-tag">LAST (Local Anesthetic Toxicity)</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}Bolus 1.5 mL/kg ใน 2–3 นาที ตามด้วย Infusion 0.25 mL/kg/min.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}พิษจากยาชาเฉพาะที่ (Lidocaine, Bupivacaine) หรือยา Lipophilic รุนแรงที่ไม่ตอบสนองต่อการรักษามาตรฐาน.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Naloxone</h4>
                <span className="indication-tag">Opioid Overdose / Respiratory Arrest</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}0.4–2 mg IV/IO/IM/IN ซ้ำได้ทุก 2–3 นาที.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}สงสัยภาวะหยุดหายใจจากพิษกลุ่ม Opioid (รูม่านตาหดเล็ก Pinpoint pupils, ประวัติใช้ยาแก้ปวด/สารเสพติด).
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 2: 5 H's & 5 T's Diagnostic Checklist */}
        <div className="collapsible-drawer no-print" id="ht-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded={drawers['ht-drawer'] ? 'true' : 'false'} onClick={() => toggleDrawer('ht-drawer')} onKeyDown={onDrawerKey('ht-drawer')}>
            <span>Reversible Causes: 5 H's & 5 T's Checklist (ACLS 2026)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-ht">{drawers['ht-drawer'] ? '▲' : '▼'}</span>
          </div>
          <div className={'drawer-body' + (drawers['ht-drawer'] ? ' open' : '')} id="body-ht">
            <div className="ht-checklist-grid">
              <div className="ht-column">
                <h4>5 H's</h4>
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[0]} onChange={toggleHT(0)} />
                  <div>
                    <strong>Hypovolemia:</strong>
                    {' '}ให้ IV Fluid Bolus, เตรียมเลือดหากมีภาวะตกเลือด (Hemorrhagic Shock)
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[1]} onChange={toggleHT(1)} />
                  <div>
                    <strong>Hypoxia:</strong>
                    {' '}100% O2, ตรวจสอบท่อช่วยหายใจ (ETT / SGA) และทรวงอกทั้ง 2 ข้าง
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[2]} onChange={toggleHT(2)} />
                  <div>
                    <strong>Hydrogen ion (Acidosis):</strong>
                    {' '}เพิ่มการช่วยหายใจอย่างเหมาะสม, พิจารณา NaHCO3 หากเป็น Metabolic
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[3]} onChange={toggleHT(3)} />
                  <div>
                    <strong>Hypo / Hyperkalemia:</strong>
                    {' '}เจาะ Stat Lytes/ABG, ให้ Calcium Gluconate + NaHCO3 + RI/Glucose
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[4]} onChange={toggleHT(4)} />
                  <div>
                    <strong>Hypothermia:</strong>
                    {' '}ห่มผ้าอุ่น, ให้อุ่นสารน้ำ (Warmed IV fluids), Active rewarming
                  </div>
                </label>
              </div>
              <div className="ht-column">
                <h4>5 T's</h4>
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[5]} onChange={toggleHT(5)} />
                  <div>
                    <strong>Tension Pneumothorax:</strong>
                    {' '}Needle Decompression (2nd ICS MCL / 5th ICS AAL) → ICD
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[6]} onChange={toggleHT(6)} />
                  <div>
                    <strong>Tamponade (Cardiac):</strong>
                    {' '}{"Bedside POCUS (<10s) → ทำ Pericardiocentesis ทันที"}
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[7]} onChange={toggleHT(7)} />
                  <div>
                    <strong>Toxins:</strong>
                    {' '}ประเมิน Antidote (Naloxone, Intralipid, Bicarb, Calcium, Glucagon)
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[8]} onChange={toggleHT(8)} />
                  <div>
                    <strong>Thrombosis (Pulmonary - Massive PE):</strong>
                    {' '}POCUS RV strain, พิจารณา Thrombolysis / ECPR
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" checked={htChecks[9]} onChange={toggleHT(9)} />
                  <div>
                    <strong>Thrombosis (Coronary - STEMI/ACS):</strong>
                    {' '}เตรียมนำส่ง Cath Lab / ทำ Primary PCI หลัง ROSC
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 3: Post-ROSC Care Protocol (Part 11) */}
        <div className="collapsible-drawer no-print" id="rosc-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded={drawers['rosc-drawer'] ? 'true' : 'false'} onClick={() => toggleDrawer('rosc-drawer')} onKeyDown={onDrawerKey('rosc-drawer')}>
            <span>Post-Cardiac Arrest Care Protocol (ACLS Part 11 Guidelines)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-rosc">{drawers['rosc-drawer'] ? '▲' : '▼'}</span>
          </div>
          <div className={'drawer-body' + (drawers['rosc-drawer'] ? ' open' : '')} id="body-rosc">
            <div className="rosc-bundle-grid">
              <div className="rosc-item">
                <strong>1. Airway & Oxygenation</strong>
                {' '}เริ่มต้นด้วย 100% O2 จนกระทั่งวัดค่าได้แน่นอน → ปรับ FiO2 เพื่อคุม{' '}
                <strong>SpO2 90–98%</strong>
                {' '}{"(PaO2 60–105 mmHg). หลีกเลี่ยงทั้ง Hypoxemia และ Severe Hyperoxia (PaO2 > 250)."}
              </div>
              <div className="rosc-item">
                <strong>2. Ventilation (PaCO2)</strong>
                {' '}ตั้งเป้า{' '}
                <strong>PaCO2 35–45 mmHg (Normocapnia)</strong>
                . เริ่มต้นหายใจ 10–12 ครั้ง/นาที. หลีกเลี่ยงการ Hyperventilate ที่ทำให้หลอดเลือดสมองหดตัว.
              </div>
              <div className="rosc-item">
                <strong>3. Hemodynamics & MAP</strong>
                {' '}ป้องกันความดันตกอย่างเด็ดขาด! ตั้งเป้า{' '}
                <strong>{mode === 'adult' ? 'MAP ≥ 65 mmHg' : 'SBP และ MAP > 10th percentile for age'}</strong>
                {mode === 'adult' ? ' (หรือ SBP ≥ 90)' : ''}. ให้ IV Fluid bolus และเริ่ม Norepinephrine / Epinephrine Drip ทันทีหากความดันต่ำ.
              </div>
              <div className="rosc-item">
                <strong>4. 12-Lead ECG</strong>
                {' '}ทำ 12-lead ECG โดยเร็วที่สุดเพื่อตรวจหา{' '}
                <strong>STEMI / Acute Coronary Occlusion</strong>
                {' '}→ Activate Cath Lab ทำ Emergent Coronary Angiography.
              </div>
              <div className="rosc-item">
                <strong>5. Targeted Temperature Management</strong>
                {' '}คุมอุณหภูมิ{' '}
                <strong>32°C – 37.5°C อย่างน้อย 36 ชั่วโมง</strong>
                {' '}ในผู้ป่วยที่ไม่รู้สึกตัว. ป้องกันไข้ (≥38°C) อย่างเคร่งครัด. Rewarm ช้าๆ ไม่เกิน 0.5°C/ชม. (ไม่แนะนำให้โหลดน้ำเกลือเย็นจัดก่อนถึง รพ.).
              </div>
              <div className="rosc-item">
                <strong>6. Neuro & Seizure Management</strong>
                {' '}ทำ EEG ตรวจหา Seizure / Non-convulsive status ในผู้ป่วย Coma. ให้ยากันชักเมื่อมี Seizure เท่านั้น (ไม่แนะนำให้ยากันชักแบบ Prophylaxis).
              </div>
              <div className="rosc-item">
                <strong>7. Metabolic & Diagnostics</strong>
                {' '}คุม Blood Glucose{' '}
                <strong>140–180 mg/dL</strong>
                {' '}{"(ระวัง Hypoglycemia <70). พิจารณา CT Brain หรือ Head-to-Pelvis CT และ Bedside Echo/POCUS เพื่อหาสาเหตุ."}
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 4: Clinical Guidelines & Evidence */}
        <div className="collapsible-drawer no-print" id="evidence-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded={drawers['evidence-drawer'] ? 'true' : 'false'} onClick={() => toggleDrawer('evidence-drawer')} onKeyDown={onDrawerKey('evidence-drawer')}>
            <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (AHA ACLS 2025/2026 Guidelines & Evidence)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-evidence">{drawers['evidence-drawer'] ? '▲' : '▼'}</span>
          </div>
          <div className={'drawer-body' + (drawers['evidence-drawer'] ? ' open' : '')} id="body-evidence" style={{ lineHeight: "1.6", fontSize: "13px", color: "var(--color-muted)" }}>
            <ul style={{ margin: "0", paddingLeft: "18px" }}>
              <li>
                <strong>2025 AHA Guidelines for CPR and ECC:</strong>
                {' '}Part 9: Adult Advanced Cardiovascular Life Support (Circulation. 2025;152:e1-e120) — High quality CPR (100-120 bpm, 5-6 cm depth, full recoil), Epinephrine 1 mg q3-5m (ASAP in non-shockable; after 2nd shock in VF/pVT). Amiodarone 300 mg / 150 mg or Lidocaine 1-1.5 mg/kg for refractory VF/pVT.
              </li>
              <li>
                <strong>Refractory VF & DOSE-VF Trial:</strong>
                {' '}In refractory VF after 3 standard shocks, consider Vector Change (VC) or Double Sequential External Defibrillation (DSED) (N Engl J Med. 2022;387:1947-1956).
              </li>
              <li>
                <strong>Targeted Temperature Management (TTM):</strong>
                {' '}{"Part 11: Post-Cardiac Arrest Care — Maintain constant core temperature 32–37.5°C for ≥36 hours for comatose ROSC patients. Actively prevent fever (>37.7°C) for ≥72 hours."}
              </li>
            </ul>
          </div>
        </div>
        {/* Timeline Log Section */}
        <div className="timeline-dock">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div style={{ fontWeight: "700", fontSize: "15px", textTransform: "uppercase", color: "var(--ink)", fontFamily: "var(--font-ui)" }}>Resuscitation Event Timeline</div>
            <div className="export-actions no-print">
              <button className="btn-export" onClick={undoLastEvent} title="Undo last action">↩ Undo</button>
              {' '}
              <button className="btn-export" onClick={copyEMRSummary}>Copy EMR Note</button>
              {' '}
              <button className="btn-export" onClick={() => window.print()}>Print Sheet</button>
            </div>
          </div>
          {/* Custom Quick-Event Input */}
          <div className="custom-note-bar no-print">
            <input aria-label="Custom event note" type="text" className="custom-note-input" id="custom-note-input" placeholder="พิมพ์บันทึกเหตุการณ์ฉุกเฉิน (เช่น ใส่ ETT เบอร์ 7.5 ลึก 21cm, เปิด IO ขาขวา, ส่ง ABG)..." value={customNote} onChange={(e) => setCustomNote(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addCustomNote(); }} />
            {' '}
            <button className="btn-note-add" onClick={addCustomNote}>+ Add Log</button>
          </div>
          <div className="print-only-header">
            <h2>MAHARAT NAKHON RATCHASIMA HOSPITAL</h2>
            <h3>Emergency Department — Official Resuscitation Record</h3>
            <p id="print-header-meta">{`Date: ${printDate} | Resuscitation Record`}</p>
          </div>
          {/* Scrollable Timeline */}
          <div className="timeline-scroll" id="timeline-container">
            {events.map((ev) => (
              <div key={ev.id} className="timeline-row">
                <span className="time-badge">+{ev.codeTimeStr}</span>
                <span className="time-real">{ev.realTimeStr}</span>
                <span className={`event-text ${ev.cssClass}`}>{ev.text}</span>
              </div>
            ))}
          </div>
          {/* Summary Ribbon */}
          <div className="summary-ribbon">
            <div className="stat-item">
              Duration:{' '}
              <strong id="stat-duration">{totalClockStr}</strong>
            </div>
            <div className="stat-item">
              Shocks:{' '}
              <strong id="stat-shocks">{stats.shocks}</strong>
            </div>
            <div className="stat-item">
              Epi Doses:{' '}
              <strong id="stat-epi">{stats.epiDoses}</strong>
            </div>
            <div className="stat-item">
              Antiarrhythmic:{' '}
              <strong id="stat-amio">{stats.amioDoses + stats.lidoDoses}</strong>
            </div>
            <div className="stat-item">
              Status:{' '}
              <strong id="stat-outcome" style={{ color: statusView.color }}>{statusView.text}</strong>
            </div>
          </div>
        </div>
      </div>
      {/* Components Script */}
      {' '}
      {' '}
      {' '}
    </PageShell>
  );
}
