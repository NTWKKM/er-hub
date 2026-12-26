import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PageShell } from '../../components/PageShell.jsx';
import { BurnEngine } from '../../engines/burn-engine.js';
import { TOOL_SCREEN_SHEETS } from './sheets.js';
import pageCss from './burn-manager.css?inline';
import {
  INITIAL_INHAL, INITIAL_HBO, INITIAL_ACCORDIONS, computeBurnView, buildBurnEmrNote,
} from './burnManagerModel.js';

const html = (s) => ({ __html: s });

// Burn resuscitation and management hub (ATLS 11th, ABA 2023, Tintinalli 9th) in React state.
export default function BurnManager() {
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [elapsed, setElapsed] = useState('');
  const [prehospital, setPrehospital] = useState('');
  const [mechanism, setMechanism] = useState('thermal');
  const [pigmenturia, setPigmenturia] = useState(false);
  const [directTbsa, setDirectTbsa] = useState('0');
  const [isDirectMode, setIsDirectMode] = useState(false);
  const [isDirectFocused, setIsDirectFocused] = useState(false);
  const [measuredUo, setMeasuredUo] = useState('');
  const [currentRate, setCurrentRate] = useState('');
  // A number input reports '' for both a cleared field and unparseable text ("1e", "-"): keep them apart.
  // badInput is read in onInput, which fires on every keystroke: React skips onChange while value stays ''.
  const [currentRateBadInput, setCurrentRateBadInput] = useState(false);
  const [hypotensive, setHypotensive] = useState(false);
  const [bolusMlKg, setBolusMlKg] = useState(20);
  const [cohb, setCohb] = useState('');
  const [pregnant, setPregnant] = useState(false);
  const [coO2, setCoO2] = useState('nrb_100');
  const [lactate, setLactate] = useState('');
  const [activeDegree, setActiveDegree] = useState(2);
  const [paintedRegions, setPaintedRegions] = useState({});
  const [inhal, setInhal] = useState(INITIAL_INHAL);
  const [hboManual, setHboManual] = useState(INITIAL_HBO);
  const [abaManual, setAbaManual] = useState({});
  const [openAcc, setOpenAcc] = useState(INITIAL_ACCORDIONS);
  const [copyStatus, setCopyStatus] = useState('idle');

  const isDraggingRef = useRef(false);
  const pointerHandledRef = useRef(null);
  const pointerTimerRef = useRef(null);
  const copyTimerRef = useRef(null);
  const mechRef = useRef(null);

  useEffect(() => {
    const onPointerUp = () => {
      isDraggingRef.current = false;
      if (pointerTimerRef.current) clearTimeout(pointerTimerRef.current);
      pointerTimerRef.current = setTimeout(() => { pointerHandledRef.current = null; }, 50);
    };
    document.addEventListener('pointerup', onPointerUp);
    return () => {
      document.removeEventListener('pointerup', onPointerUp);
      if (pointerTimerRef.current) clearTimeout(pointerTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const stateObj = {
    age, weight, elapsed, prehospital, mechanism, pigmenturia, directTbsa, isDirectMode,
    measuredUo, currentRate, currentRateBadInput, hypotensive, bolusMlKg, cohb, pregnant, coO2, lactate, paintedRegions,
    inhal, hboManual, abaManual,
  };
  const v = computeBurnView(stateObj);
  const displayedDirectTbsa = v.useDirectEntry || isDirectFocused
    ? directTbsa
    : (v.resuscitativeTbsa > 0 ? v.resuscitativeTbsa.toFixed(1) : '0');

  const paintRegion = (regionId, deg) => {
    setIsDirectMode(false);
    setPaintedRegions((prev) => {
      const next = { ...prev };
      if (deg === 0) delete next[regionId];
      else next[regionId] = deg;
      return next;
    });
  };

  const toggleRegion = (regionId) => {
    setIsDirectMode(false);
    setPaintedRegions((prev) => {
      const next = { ...prev };
      if (next[regionId] === activeDegree) delete next[regionId];
      else if (activeDegree === 0) delete next[regionId];
      else next[regionId] = activeDegree;
      return next;
    });
  };

  const onPartPointerEnter = (regionId) => {
    if (isDraggingRef.current) paintRegion(regionId, activeDegree);
  };

  const onPartClick = (regionId) => {
    if (pointerHandledRef.current === regionId) {
      pointerHandledRef.current = null;
      return;
    }
    toggleRegion(regionId);
  };

  const onSvgPointerDown = (e) => {
    isDraggingRef.current = true;
    pointerHandledRef.current = null;
    const target = (e.target && e.target.classList && e.target.classList.contains('body-part'))
      ? e.target
      : (document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null);
    if (target && target.id && target.id.startsWith('part-')) {
      const regionId = target.id.replace('part-', '');
      pointerHandledRef.current = regionId;
      toggleRegion(regionId);
    }
  };

  const onSvgPointerMove = (e) => {
    if (!isDraggingRef.current || !document.elementFromPoint) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target && target.id && target.id.startsWith('part-') && target.classList.contains('body-part')) {
      const regionId = target.id.replace('part-', '');
      if (regionId !== pointerHandledRef.current) paintRegion(regionId, activeDegree);
    }
  };

  const applyPreset = (presetId) => {
    const preset = BurnEngine.ANATOMICAL_PRESETS && BurnEngine.ANATOMICAL_PRESETS[presetId];
    if (!preset || !Array.isArray(preset.regions)) return;
    setIsDirectMode(false);
    setPaintedRegions((prev) => {
      const next = { ...prev };
      preset.regions.forEach((regKey) => {
        if (activeDegree === 0) delete next[regKey];
        else next[regKey] = activeDegree;
      });
      return next;
    });
  };

  const quickReset = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setIsDirectMode(false);
    setPaintedRegions({});
    setDirectTbsa('0');
    setAbaManual({});
  };

  const resetAll = () => {
    setAge('');
    setWeight('');
    setElapsed('');
    setPrehospital('');
    setMechanism('thermal');
    setPigmenturia(false);
    setDirectTbsa('0');
    setIsDirectMode(false);
    setMeasuredUo('');
    setCurrentRate('');
    setCurrentRateBadInput(false);
    setHypotensive(false);
    setBolusMlKg(20);
    setCohb('');
    setPregnant(false);
    setCoO2('nrb_100');
    setLactate('');
    setPaintedRegions({});
    setInhal(INITIAL_INHAL);
    setHboManual(INITIAL_HBO);
    setAbaManual({});
  };

  const palmPlus = () => {
    const cur = parseFloat(displayedDirectTbsa) || 0;
    setIsDirectMode(true);
    setDirectTbsa(Math.min(100, cur + 1.0).toFixed(1));
  };

  const toggleAcc = (id) => (e) => {
    if (e && e.target && e.target.id === 'quick-reset-btn') return;
    setOpenAcc((p) => ({ ...p, [id]: !p[id] }));
  };
  const onAccKey = (id) => (e) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpenAcc((p) => ({ ...p, [id]: !p[id] })); }
  };

  const expandAll = () => setOpenAcc({ 'sec-fluid': true, 'sec-airway': true, 'sec-toxico': true, 'sec-escharotomy': true, 'body-painter-section': true });
  const collapseAll = () => setOpenAcc({ 'sec-fluid': false, 'sec-airway': false, 'sec-toxico': false, 'sec-escharotomy': false, 'body-painter-section': false });

  const jumpToPainter = (e) => {
    e.preventDefault();
    // Open the painter before scrolling, so the scroll lands on its expanded height.
    flushSync(() => setOpenAcc((p) => ({ ...p, 'body-painter-section': true })));
    const el = document.getElementById('body-painter-section');
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyEmr = () => {
    const sel = mechRef.current;
    const mechLabel = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : mechanism;
    const note = buildBurnEmrNote(stateObj, v, mechLabel);
    const markCopied = () => {
      setCopyStatus('ok');
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopyStatus('idle'), 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(note)
        .then(markCopied)
        .catch(() => window.prompt('คัดลอกข้อความด้านล่าง:', note));
    } else {
      window.prompt('คัดลอกข้อความด้านล่าง:', note);
    }
  };

  return (
    <PageShell
      title="Burn Management & Resuscitation Hub | ATLS 11th Ed, ABA 2023"
      barTitle={"Burn Management & Resuscitation Hub — ATLS 11th edition, ABA 2023, Tintinalli 9th"}
      shortTitle="Burn Hub"
      bodyClass="tool-screen"
      sheets={[...TOOL_SCREEN_SHEETS, pageCss]}
    >
      <main className="screen burn-container">
        {/* Print only: on screen the top bar carries the name and source */}
        <div className="screen-head">
          <h2>Burn resuscitation</h2>
          <p className="source">ATLS 11th edition, ABA 2023, Tintinalli 9th</p>
        </div>
        <div className="burn-layout">
          <aside className="burn-summary" aria-label="Patient and TBSA summary">
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 1. Patient Parameter Input Strip */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className="patient-strip">
              <p className="burn-workflow-cue">1) กรอกอายุ/น้ำหนัก/เวลาหลังไหม้ → 2) กรอกหรือวาด %TBSA → 3) ตรวจอัตราสารน้ำและ UO</p>
              <div className="input-group">
                <label htmlFor="input-age">Age (Years)</label>
                {' '}
                <input type="number" id="input-age" className="input-control" value={age} placeholder="เช่น 35" onChange={(e) => setAge(e.target.value)} min="0" max="120" step="0.5" />
                {' '}
                <span id="lund-column-badge" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--burn-primary-dark)", marginTop: "2px" }}>{v.lundBadge}</span>
              </div>
              <div className="input-group">
                <label htmlFor="input-weight">Weight (kg)</label>
                {' '}
                <input type="number" id="input-weight" className="input-control" value={weight} placeholder="เช่น 65" onChange={(e) => setWeight(e.target.value)} min="1" max="250" step="0.5" />
                <div className="slider-row" style={{ marginTop: "4px" }}>
                  <input aria-label="Body weight (kg) slider" type="range" id="slider-weight" className={'slider-control' + (weight === '' ? ' is-unset' : '')} min="2" max="150" value={weight === '' ? '2' : weight} onChange={(e) => setWeight(e.target.value)} step="1" />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="input-elapsed">Time Post-Burn (Hours)</label>
                {' '}
                <input type="number" id="input-elapsed" className="input-control" value={elapsed} placeholder="เช่น 1" onChange={(e) => setElapsed(e.target.value)} min="0" max="24" step="0.5" />
                <div className="slider-row" style={{ marginTop: "4px" }}>
                  <input aria-label="Hours elapsed since burn slider" type="range" id="slider-elapsed" className={'slider-control' + (elapsed === '' ? ' is-unset' : '')} min="0" max="16" value={elapsed === '' ? '0' : elapsed} onChange={(e) => setElapsed(e.target.value)} step="0.5" />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="input-prehospital">Prehospital Fluids (mL)</label>
                {' '}
                <input type="number" id="input-prehospital" className="input-control" value={prehospital} placeholder="0" onChange={(e) => setPrehospital(e.target.value)} min="0" max="10000" step="50" />
              </div>
              <div className="input-group">
                <label htmlFor="select-mechanism">Burn Mechanism</label>
                <select ref={mechRef} id="select-mechanism" className="input-control" value={mechanism} onChange={(e) => setMechanism(e.target.value)}>
                  <option value="thermal">Thermal / Flame / Scald</option>
                  <option value="electrical">High-Voltage Electrical Burn</option>
                  <option value="chemical">Chemical Burn</option>
                </select>
                <label style={{ marginTop: "6px", fontSize: "var(--bm-xs, var(--text-xs))", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer" }}>
                  {' '}
                  <input type="checkbox" id="check-pigmenturia" checked={pigmenturia} onChange={(e) => setPigmenturia(e.target.checked)} style={{ accentColor: "var(--burn-primary)" }} />
                  {' '}Dark / Pigmented Urine (Pigmenturia / Myoglobin){' '}
                </label>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 2. TBSA Summary Banner (Full-Width, Severity) */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className={`tbsa-banner ${v.severityClass}`} id="tbsa-banner">
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div className="tbsa-score-group">
                  <span className="tbsa-big-num" id="val-resuscitative-tbsa">{v.resuscitativeTbsa.toFixed(1)}</span>
                  {' '}
                  <span className="tbsa-unit">% TBSA</span>
                </div>
                <div className="tbsa-subtext">Resuscitative TBSA (2nd & 3rd Degree Only)</div>
              </div>
              {/* Direct % TBSA Input Box */}
              <div style={{ background: "var(--color-paper-2)", padding: "6px 12px", borderRadius: "8px", border: "1.5px solid var(--burn-border)", display: "flex", alignItems: "center", gap: "10px" }}>
                <div>
                  <label htmlFor="input-direct-tbsa" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-warn)", display: "block" }}>Direct % TBSA Entry:</label>
                  {' '}
                  <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-warn)" }}>(ป้อน % แผลไหม้โดยตรง)</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  <input type="number" id="input-direct-tbsa" className="input-control" value={displayedDirectTbsa} onFocus={() => setIsDirectFocused(true)} onBlur={() => setIsDirectFocused(false)} onChange={(e) => { setIsDirectMode(true); setDirectTbsa(e.target.value); }} min="0" max="100" step="0.5" style={{ width: "75px", textAlign: "center", fontSize: "1.15rem", fontWeight: "700", color: "var(--burn-primary-dark)", padding: "4px 6px" }} />
                  {' '}
                  <span style={{ fontWeight: "700", fontSize: "var(--text-sm)", color: "var(--color-warn)" }}>%</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
                <div className="tbsa-breakdown-tags">
                  <span className="tbsa-tag tag-deg2" id="val-deg2-badge">{v.deg2Badge}</span>
                  {' '}
                  <span className="tbsa-tag tag-deg3" id="val-deg3-badge" style={{ display: v.showDeg31 ? undefined : 'none' }}>{v.deg3Badge}</span>
                  {' '}
                  <span className="tbsa-tag tag-deg1" id="val-deg1-badge" style={{ display: v.showDeg31 ? undefined : 'none' }}>{v.deg1Badge}</span>
                </div>
                <a className="tbsa-quick-link" id="link-to-painter" href="#body-painter-section" onClick={jumpToPainter}>{' '}ไปยัง Body Painter{' '}</a>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
          </aside>
          <div className="burn-modules">
            {/* Global Section Expand / Collapse Control Toolbar */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className="module-toolbar">
              <span className="module-toolbar-label">หัวข้อการดูแลผู้ป่วยแผลไหม้ (Clinical modules)</span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button type="button" id="btn-reset-all" className="tbtn is-quiet" onClick={resetAll}>ล้างข้อมูลทั้งหมด (ผู้ป่วยใหม่)</button>
                {' '}
                <button type="button" id="btn-expand-all" className="tbtn is-quiet" onClick={expandAll}>ขยายทั้งหมด</button>
                {' '}
                <button type="button" id="btn-collapse-all" className="tbtn is-quiet" onClick={collapseAll}>ยุบทั้งหมด</button>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 1. IV FLUID RESUSCITATION (HERO SECTION) */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className={'accordion-item sec-fluid' + (openAcc['sec-fluid'] ? ' open' : '')} id="sec-fluid">
          <div className="accordion-header" role="button" tabIndex="0" aria-expanded={openAcc['sec-fluid'] ? 'true' : 'false'} onClick={toggleAcc('sec-fluid')} onKeyDown={onAccKey('sec-fluid')}>
                <div className="header-left-title">
                  <span>1. สารน้ำกู้ชีพ 24 ชั่วโมง (Fluid Resuscitation Schedule)</span>
                </div>
                <div className="header-right-meta">
                  <span className="badge-atls" id="badge-guideline-coeff">{v.guidelineCoeff}</span>
                  {' '}
                  <span className="chevron-icon" aria-hidden="true"></span>
                </div>
              </div>
              <div className="accordion-content">
                {/* Prehospital Initial Rate Banner (ATLS 11th Table 8-3) */}
                <div style={{ background: "var(--color-paper-3)", border: "1.5px solid var(--color-rule-2)", borderRadius: "8px", padding: "8px 12px", marginBottom: "12px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "var(--bm-xs, var(--text-xs))" }}>
                  <div>
                    <strong style={{ color: "var(--color-ink)" }}>EMS Prehospital Initial IV Rate (ATLS 11th Table 8-3):</strong>
                    <div style={{ color: "var(--color-ink)", fontSize: "var(--bm-xs, var(--text-xs))" }}>อัตราเริ่มให้สารน้ำเบื้องต้นทาง EMS/ER ก่อนคำนวณ % TBSA ละเอียด</div>
                  </div>
                  <div style={{ fontVariantNumeric: "tabular-nums", fontSize: "1.15rem", fontWeight: "700", color: "var(--color-ink)" }} id="val-prehospital-rate">{v.prehospitalRate}</div>
                </div>
                {/* Dual Formula Comparison Grid */}
                <div className="fluid-comparison-grid">
                  {/* 1. Modified Brooke / ATLS 11th (Recommended) */}
                  <div className="fluid-formula-card card-modified">
                    <div className="fluid-card-top">
                      <div>
                        <strong style={{ color: "var(--color-warn)", fontSize: "var(--text-sm)", display: "block" }}>Modified Brooke (ATLS 11th)</strong>
                        {' '}
                        <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-warn)", fontWeight: "600" }}>Consensus Standard (Recommended)</span>
                      </div>
                      <span className="badge-atls" id="badge-modified-brooke-coeff" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700" }}>{v.guidelineCoeff}</span>
                    </div>
                    <div className="fluid-hero-rate-box" id="box-modified-rate" style={{ borderColor: "var(--color-warn-line)", transition: "color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease, opacity 0.2s ease" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-warn)" }} id="lbl-first8h-rate">{v.lblFirst8hRate}</div>
                        <span id="badge-modified-shock" style={{ display: v.isHypo ? 'inline-block' : 'none', background: "var(--color-error)", color: "var(--color-paper-2)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", padding: "1px 6px", borderRadius: "4px" }}>{v.modifiedShockBadge}</span>
                      </div>
                      <div className="fluid-rate-big" id="val-first8h-rate" style={{ fontSize: "2.2rem", color: "var(--color-warn)", margin: "4px 0" }}>{v.first8hRate}</div>
                      <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-warn)" }} id="val-time-remaining-desc" dangerouslySetInnerHTML={html(v.timeRemainingHtml)} />
                    </div>
                    <div className="fluid-formula-grid">
                      <div className="fluid-mini-stat" style={{ borderColor: "var(--color-warn-line)" }}>
                        <div style={{ color: "var(--color-warn)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600" }} id="lbl-total-24h">{v.lblTotal24h}</div>
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }} id="val-total-24h">{v.total24h}</strong>
                      </div>
                      <div className="fluid-mini-stat" style={{ borderColor: "var(--color-warn-line)" }}>
                        <div style={{ color: "var(--color-warn)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600" }} id="lbl-first8h-target">{v.lblFirst8hTarget}</div>
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }} id="val-first8h-target">{v.first8hTarget}</strong>
                      </div>
                      <div className="fluid-mini-stat" style={{ gridColumn: "span 2", borderColor: "var(--color-warn-line)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ color: "var(--color-warn)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600" }} id="lbl-next16h-rate">อัตราช่วง 16 ชม. ถัดไป (Next 16h):</span>
                        {' '}
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }} id="val-next16h-rate">{v.next16hRate}</strong>
                      </div>
                    </div>
                  </div>
                  {/* 2. Classic Parkland (4 mL/kg/%) */}
                  <div className="fluid-formula-card card-parkland">
                    <div className="fluid-card-top">
                      <div>
                        <strong style={{ color: "var(--color-ink-2)", fontSize: "var(--text-sm)", display: "block" }}>Classic Parkland (Baxter)</strong>
                        {' '}
                        <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)", fontWeight: "600" }}>Traditional Formula</span>
                      </div>
                      <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", padding: "2px 6px", borderRadius: "4px", background: "var(--color-accent-ob-soft)", color: "var(--color-ink-2)" }}>4 mL/kg/%</span>
                    </div>
                    <div className="fluid-hero-rate-box" id="box-parkland-rate" style={{ borderColor: "var(--color-rule)", transition: "color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease, opacity 0.2s ease" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-ink-2)" }} id="lbl-parkland-first8h-rate">{v.lblFirst8hRate}</div>
                        <span id="badge-parkland-shock" style={{ display: v.isHypo ? 'inline-block' : 'none', background: "var(--color-error)", color: "var(--color-paper-2)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", padding: "1px 6px", borderRadius: "4px" }}>{v.parklandShockBadge}</span>
                      </div>
                      <div className="fluid-rate-big" id="val-parkland-first8h-rate" style={{ fontSize: "2.2rem", color: "var(--color-ink-2)", margin: "4px 0" }}>{v.parklandFirst8hRate}</div>
                      <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }} id="val-parkland-time-desc" dangerouslySetInnerHTML={html(v.parklandTimeHtml)} />
                    </div>
                    <div className="fluid-formula-grid">
                      <div className="fluid-mini-stat" style={{ borderColor: "var(--color-rule)" }}>
                        <div style={{ color: "var(--color-muted)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600" }} id="lbl-parkland-total">{v.lblTotal24h}</div>
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }} id="val-parkland-total">{v.parklandTotal}</strong>
                      </div>
                      <div className="fluid-mini-stat" style={{ borderColor: "var(--color-rule)" }}>
                        <div style={{ color: "var(--color-muted)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600" }} id="lbl-parkland-first8h-target">{v.lblFirst8hTarget}</div>
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }} id="val-parkland-first8h-target">{v.parklandFirst8hTarget}</strong>
                      </div>
                      <div className="fluid-mini-stat" style={{ gridColumn: "span 2", borderColor: "var(--color-rule)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ color: "var(--color-muted)", fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600" }} id="lbl-parkland-next16h-rate">อัตราช่วง 16 ชม. ถัดไป (Next 16h):</span>
                        {' '}
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }} id="val-parkland-next16h-rate">{v.parklandNext16hRate}</strong>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Pediatric Maintenance Banner (if <= 30kg) */}
                <div id="peds-maintenance-banner" style={{ background: "var(--color-paper-3)", border: "1.5px solid var(--color-rule-2)", borderRadius: "8px", padding: "10px 12px", marginBottom: "12px", fontSize: "var(--bm-xs, var(--text-xs))", display: v.fluid.requiresMaintenanceDextrose ? 'block' : 'none' }}>
                  <strong style={{ color: "var(--color-ink-2)" }}>Pediatric Maintenance Fluid (Holliday-Segar 4-2-1):</strong>
                  <div style={{ color: "var(--color-ink-2)", marginTop: "2px" }}>
                    ให้{' '}
                    <strong>D5LR หรือ D5 0.45% NaCl</strong>
                    {' '}อัตรา{' '}
                    <span id="val-peds-rate" style={{ fontVariantNumeric: "tabular-nums", fontWeight: "700", fontSize: "var(--text-sm)" }}>{v.pedsRate}</span>
                    {' '}ควบคู่ไปกับสารน้ำกู้ชีพทาง IV อีกเส้น เพื่อป้องกันภาวะน้ำตาลในเลือดต่ำ (Hypoglycemia) ในเด็ก ≤ 30 kg
                  </div>
                </div>
                {/* Urine Output Monitoring & Dynamic Titration */}
                <div style={{ borderTop: "1px solid var(--color-paper-3)", paddingTop: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "var(--text-sm)", fontWeight: "700" }}>
                    <span>เป้าหมาย Urine Output (Target UO):</span>
                    {' '}
                    <span id="val-target-uo-text" style={{ color: "var(--burn-primary-dark)", fontVariantNumeric: "tabular-nums" }}>{v.targetUoText}</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginTop: "8px" }}>
                    <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)", fontWeight: "600" }}>ปริมาณปัสสาวะ 1 ชม. ล่าสุด:</span>
                    {' '}
                    <input aria-label="ปริมาณปัสสาวะ 1 ชม. ล่าสุด (mL/hr)" type="number" id="input-measured-uo" className="input-control" value={measuredUo} onChange={(e) => setMeasuredUo(e.target.value)} min="0" max="500" step="5" style={{ width: "80px", padding: "4px 8px" }} />
                    {' '}
                    <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }}>mL/hr</span>
                    {' '}
                    <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)", fontWeight: "600" }}>อัตราที่ให้อยู่:</span>
                    {' '}
                    <input aria-label="อัตราสารน้ำที่ให้อยู่ปัจจุบัน (mL/hr)" type="number" id="input-current-rate" className="input-control" value={currentRate} onChange={(e) => setCurrentRate(e.target.value)} onInput={(e) => setCurrentRateBadInput(Boolean(e.currentTarget.validity && e.currentTarget.validity.badInput))} min="0" max="5000" step="10" placeholder="ตามสูตร" title="เว้นว่าง = ใช้อัตราตามสูตร" style={{ width: "90px", padding: "4px 8px" }} />
                    {' '}
                    <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }}>mL/hr</span>
                    {' '}
                    <label style={{ fontSize: "var(--bm-xs, var(--text-xs))", marginLeft: "auto", color: "var(--color-error)", display: "flex", alignItems: "center", gap: "4px", fontWeight: "700", cursor: "pointer" }}>
                      {' '}
                      <input type="checkbox" id="check-hypotensive" checked={hypotensive} onChange={(e) => setHypotensive(e.target.checked)} style={{ accentColor: "var(--color-error)" }} />
                      {' '}ภาวะช็อก/ความดันตก (Shock){' '}
                    </label>
                  </div>
                  {/* Shock Bolus Interactive Subpanel */}
                  <div id="shock-bolus-panel" style={{ display: v.isHypo ? 'block' : 'none', background: "var(--color-error-soft)", border: "1.5px solid var(--color-error-line)", borderRadius: "8px", padding: "10px 12px", marginTop: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
                      <div>
                        <strong style={{ color: "var(--color-error)", fontSize: "var(--bm-xs, var(--text-xs))" }}>Shock / Hypotension Fluid Bolus (ATLS 11th & Tintinalli):</strong>
                        <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-error)" }}>เลือกขนาดสารน้ำอุ่น (Warmed Balanced LR) ที่ต้องการให้ IV Bolus ทันที:</div>
                      </div>
                      <div className="shock-bolus-selector" style={{ display: "flex", gap: "6px" }}>
                        <button type="button" className={'bolus-btn' + (bolusMlKg === 10 ? ' active' : '')} data-bolus="10" onClick={() => setBolusMlKg(10)} style={{ padding: '4px 10px', fontSize: 'var(--text-xs)', fontWeight: '700', borderRadius: '4px', cursor: 'pointer', border: '1.5px solid var(--color-error)', background: bolusMlKg === 10 ? 'var(--color-error)' : 'var(--color-paper-2)', color: bolusMlKg === 10 ? 'var(--color-paper-2)' : 'var(--color-error)' }}>10 mL/kg</button>
                        {' '}
                        <button type="button" className={'bolus-btn' + (bolusMlKg === 15 ? ' active' : '')} data-bolus="15" onClick={() => setBolusMlKg(15)} style={{ padding: '4px 10px', fontSize: 'var(--text-xs)', fontWeight: '700', borderRadius: '4px', cursor: 'pointer', border: '1.5px solid var(--color-error)', background: bolusMlKg === 15 ? 'var(--color-error)' : 'var(--color-paper-2)', color: bolusMlKg === 15 ? 'var(--color-paper-2)' : 'var(--color-error)' }}>15 mL/kg</button>
                        {' '}
                        <button type="button" className={'bolus-btn' + (bolusMlKg === 20 ? ' active' : '')} data-bolus="20" onClick={() => setBolusMlKg(20)} style={{ padding: '4px 10px', fontSize: 'var(--text-xs)', fontWeight: '700', borderRadius: '4px', cursor: 'pointer', border: '1.5px solid var(--color-error)', background: bolusMlKg === 20 ? 'var(--color-error)' : 'var(--color-paper-2)', color: bolusMlKg === 20 ? 'var(--color-paper-2)' : 'var(--color-error)' }}>20 mL/kg</button>
                      </div>
                    </div>
                    <div style={{ marginTop: "8px", display: "flex", alignItems: "baseline", gap: "8px", background: "var(--color-paper-2)", padding: "6px 10px", borderRadius: "5px", border: "1px solid var(--color-error-line)" }}>
                      <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600", color: "var(--color-error)" }}>ปริมาณ Bolus ที่คำนวณได้:</span>
                      {' '}
                      <span id="val-shock-bolus-vol" style={{ fontVariantNumeric: "tabular-nums", fontSize: "1.25rem", fontWeight: "700", color: "var(--color-error)" }}>{v.shockBolusVol}</span>
                      {' '}
                      <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-error)" }}>IV over 15-30 min (Warmed LR / Hartmann’s)</span>
                    </div>
                  </div>
                  {/* Dynamic Titration Advice Box */}
                  <div className={v.titrationClass} id="titration-advice-box">
                    <strong id="titration-status-title" dangerouslySetInnerHTML={html(v.titrationTitleHtml)} />
                    <div id="titration-status-desc" style={{ marginTop: "2px" }} dangerouslySetInnerHTML={html(v.titrationDescHtml)} />
                  </div>
                </div>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 2. INHALATION INJURY & AIRWAY MATRIX */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className={'accordion-item sec-airway' + (openAcc['sec-airway'] ? ' open' : '')} id="sec-airway">
          <div className="accordion-header" role="button" tabIndex="0" aria-expanded={openAcc['sec-airway'] ? 'true' : 'false'} onClick={toggleAcc('sec-airway')} onKeyDown={onAccKey('sec-airway')}>
                <div className="header-left-title">
                  <span>2. ประเมินทางเดินหายใจและการสูดดมควัน (Inhalation Injury & Airway Matrix)</span>
                </div>
                <div className="header-right-meta">
                  <span className="chevron-icon" aria-hidden="true"></span>
                </div>
              </div>
              <div className="accordion-content">
                <div style={{ background: "var(--color-paper-3)", border: "1.5px solid var(--color-rule-2)", borderRadius: "6px", padding: "8px 12px", marginBottom: "10px", fontSize: "var(--bm-xs, var(--text-xs))", lineHeight: "1.45" }}>
                  <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                    <span style={{ fontSize: "var(--text-sm)" }}></span>
                    <div>
                      <strong style={{ color: "var(--color-ink)" }}>Airway & Drug Safety Pearls (ATLS 11th & Tintinalli):</strong>
                      <ul style={{ margin: "3px 0 0 0", paddingLeft: "16px", color: "var(--color-ink)" }}>
                        <li>
                          <strong>ขนาด ETT ผู้ใหญ่:</strong>
                          {' '}ควรใช้ ETT ขนาดใหญ่ (เบอร์ ≥{' '}
                          <strong>7.5-8.0 mm</strong>
                          ) เพื่อให้สามารถส่องกล้อง Fiberoptic Bronchoscopy และดูดเสมหะเขม่าเหนียวได้
                        </li>
                        <li>
                          <strong>ข้อห้ามใช้ Succinylcholine:</strong>
                          {' '}
                          <strong>ห้ามใช้ Succinylcholine หลังเกิดเหตุเกิน 24 ชั่วโมง</strong>
                          {' '}เนื่องจากเสี่ยงต่อภาวะ Lethal Hyperkalemia รุนแรงถึงแก่ชีวิตจาก Upregulation ของ Acetylcholine Receptors
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)", marginBottom: "8px" }}>
                  ประเมินสัญญาณเตือนทางเดินหายใจอุดกั้นและพิษจากควันไฟตามแนวทาง{' '}
                  <strong>ATLS 11th Edition</strong>
                  :
                </div>
                <div className="check-grid">
                  <label className="check-card critical">
                    {' '}
                    <input type="checkbox" id="chk-stridor" className="inhal-chk" checked={inhal.stridor} onChange={(e) => setInhal((p) => ({ ...p, stridor: e.target.checked }))} />
                    <div>
                      <strong>Stridor / Hoarseness:</strong>
                      {' '}เสียงหายใจฮืด หรือเสียงแหบลงเรื่อยๆ
                    </div>
                  </label>
                  {' '}
                  <label className="check-card critical">
                    {' '}
                    <input type="checkbox" id="chk-retraction" className="inhal-chk" checked={inhal.retraction} onChange={(e) => setInhal((p) => ({ ...p, retraction: e.target.checked }))} />
                    <div>
                      <strong>Respiratory Distress:</strong>
                      {' '}หายใจหอบเหนื่อย / อกบุ๋ม (Sternal retraction)
                    </div>
                  </label>
                  {' '}
                  <label className="check-card critical">
                    {' '}
                    <input type="checkbox" id="chk-coma" className="inhal-chk" checked={inhal.coma} onChange={(e) => setInhal((p) => ({ ...p, coma: e.target.checked }))} />
                    <div>
                      <strong>Impaired Consciousness:</strong>
                      {' '}ซึม หมดสติ ไม่สามารถปกป้องทางเดินหายใจได้
                    </div>
                  </label>
                  {' '}
                  <label className="check-card critical">
                    {' '}
                    <input type="checkbox" id="chk-faceburn" className="inhal-chk" checked={inhal.faceburn} onChange={(e) => setInhal((p) => ({ ...p, faceburn: e.target.checked }))} />
                    <div>
                      <strong>Deep Facial/Perioral Burn:</strong>
                      {' '}แผลไหม้ระดับลึกบริเวณใบหน้าหรือรอบปาก
                    </div>
                  </label>
                  {' '}
                  <label className="check-card critical">
                    {' '}
                    <input type="checkbox" id="chk-neckburn" className="inhal-chk" checked={inhal.neckburn} onChange={(e) => setInhal((p) => ({ ...p, neckburn: e.target.checked }))} />
                    <div>
                      <strong>Circumferential Neck Burn:</strong>
                      {' '}แผลไหม้รอบคอ (เสี่ยงกดเบียดหลอดลม)
                    </div>
                  </label>
                  {' '}
                  <label className="check-card">
                    {' '}
                    <input type="checkbox" id="chk-enclosed" className="inhal-chk" checked={inhal.enclosed} onChange={(e) => setInhal((p) => ({ ...p, enclosed: e.target.checked }))} />
                    <div>
                      <strong>Closed-Space Fire:</strong>
                      {' '}ประวัติติดอยู่ในพื้นที่ปิด / อาคารไฟไหม้
                    </div>
                  </label>
                  {' '}
                  <label className="check-card">
                    {' '}
                    <input type="checkbox" id="chk-soot" className="inhal-chk" checked={inhal.soot} onChange={(e) => setInhal((p) => ({ ...p, soot: e.target.checked }))} />
                    <div>
                      <strong>Soot in Mouth/Nose:</strong>
                      {' '}มีเขม่าดำในช่องปาก จมูก หรือเสมหะ (Carbonaceous sputum)
                    </div>
                  </label>
                  {' '}
                  <label className="check-card">
                    {' '}
                    <input type="checkbox" id="chk-singed" className="inhal-chk" checked={inhal.singed} onChange={(e) => setInhal((p) => ({ ...p, singed: e.target.checked }))} />
                    <div>
                      <strong>Singed Nasal Hairs:</strong>
                      {' '}ขนจมูกหรือคิ้วไหม้เกรียม
                    </div>
                  </label>
                  {' '}
                  <label className="check-card">
                    {' '}
                    <input type="checkbox" id="chk-hoarseness" className="inhal-chk" checked={inhal.hoarseness} onChange={(e) => setInhal((p) => ({ ...p, hoarseness: e.target.checked }))} />
                    <div>
                      <strong>Hoarseness / Voice Change:</strong>
                      {' '}เสียงแหบลงเรื่อยๆ หรือเสียงเปลี่ยนอย่างต่อเนื่อง (Progressive voice change)
                    </div>
                  </label>
                  {' '}
                  <label className="check-card">
                    {' '}
                    <input type="checkbox" id="chk-carbonaceous" className="inhal-chk" checked={inhal.carbonaceous} onChange={(e) => setInhal((p) => ({ ...p, carbonaceous: e.target.checked }))} />
                    <div>
                      <strong>Carbonaceous Sputum:</strong>
                      {' '}เสมหะปนเขม่าดำ (ไอมีเขม่าสีดำปน)
                    </div>
                  </label>
                  {' '}
                  <label className="check-card" id="card-chk-largetbsa" style={{ borderLeft: v.isLargeTbsa ? '3px solid var(--color-error)' : '3px solid var(--color-muted)' }}>
                    {' '}
                    <input type="checkbox" id="chk-largetbsa" className="inhal-chk" checked={v.isLargeTbsa} readOnly disabled />
                    <div>
                      <strong>{"Large TBSA Burn (>40%):"}</strong>
                      {' '}แผลไหม้กว้างเกิน 40% TBSA (เสี่ยงทางเดินหายใจบวมรุนแรง){' '}
                      <span id="badge-largetbsa-status" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: v.isLargeTbsa ? 'var(--color-error)' : undefined }}>{v.isLargeTbsa ? '(Auto-flagged: Score +2)' : ''}</span>
                    </div>
                  </label>
                </div>
                {/* Triage Recommendation Box */}
                <div id="inhal-triage-box" style={{ marginTop: "12px", padding: "12px 14px", borderRadius: "6px", background: "var(--color-paper-2)", border: "1.5px solid var(--color-rule-2)" }}>
                  <strong id="inhal-triage-title" style={{ color: "var(--color-ink)" }} dangerouslySetInnerHTML={html(v.inhalTitleHtml)} />
                  <div id="inhal-triage-desc" style={{ marginTop: "3px", color: "var(--color-ink-2)" }} dangerouslySetInnerHTML={html(v.inhalDescHtml)} />
                </div>
                {/* Focused Airway Visual Reference */}
                <div style={{ marginTop: "12px", maxWidth: "380px" }}>
                  <div className="clinical-img-card">
                    <img src="docs/burn-assets/airway-burn-atls.png" alt="ATLS Airway Compromise" />
                    <div className="clinical-img-caption">
                      <strong>ATLS 11th Fig 9-1:</strong>
                      {' '}ภาวะบวมและอุดกั้นของทางเดินหายใจจากแผลไหม้บริเวณใบหน้าและรอบปาก
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 3. SMOKE INHALATION TOXICOLOGY (CO & CYANIDE) */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className={'accordion-item sec-toxico' + (openAcc['sec-toxico'] ? ' open' : '')} id="sec-toxico">
          <div className="accordion-header" role="button" tabIndex="0" aria-expanded={openAcc['sec-toxico'] ? 'true' : 'false'} onClick={toggleAcc('sec-toxico')} onKeyDown={onAccKey('sec-toxico')}>
                <div className="header-left-title">
                  <span>3. พิษจากควันไฟ: Carbon Monoxide (CO) & Cyanide (CN)</span>
                </div>
                <div className="header-right-meta">
                  <span className="chevron-icon" aria-hidden="true"></span>
                </div>
              </div>
              <div className="accordion-content">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  {/* Carbon Monoxide */}
                  <div style={{ background: "var(--color-paper-2)", border: "1px solid var(--color-rule)", borderRadius: "8px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }}>1. Carbon Monoxide (CO) Poisoning</strong>
                      {' '}
                      <span id="co-severity-badge" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", padding: "2px 8px", borderRadius: "4px", background: v.coBadge.bg, color: v.coBadge.color }}>{v.coBadge.text}</span>
                    </div>
                    <div style={{ background: "var(--color-error-soft)", border: "1px solid var(--color-error-line)", color: "var(--color-error)", padding: "8px 10px", borderRadius: "6px", fontSize: "var(--bm-xs, var(--text-xs))", lineHeight: "1.4" }}>
                      <strong>Pulse Oximeter ลวง:</strong>
                      {' '}SpO2 ทั่วไปจะอ่านได้ 98-100% เสมอเพราะแยก Carboxyhemoglobin ไม่ออก: ต้องตรวจ{' '}
                      <strong>COHb จาก Co-oximetry (ABG/VBG)</strong>
                    </div>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", background: "var(--color-paper-2)", padding: "8px 10px", borderRadius: "6px", border: "1px solid var(--color-rule)", flexWrap: "wrap" }}>
                      <label style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600", color: "var(--color-ink-2)" }}>Carboxyhemoglobin (% COHb):</label>
                      {' '}
                      <input aria-label="Carboxyhemoglobin (% COHb):" type="number" id="input-cohb" className="input-control" value={cohb} onChange={(e) => setCohb(e.target.value)} min="0" max="100" style={{ width: "70px", padding: "4px 8px", textAlign: "center", fontWeight: "700" }} />
                      {' '}
                      <label style={{ fontSize: "var(--bm-xs, var(--text-xs))", display: "flex", alignItems: "center", gap: "4px", cursor: "pointer", color: "var(--color-ink-2)", fontWeight: "600", marginLeft: "auto" }}>
                        {' '}
                        <input type="checkbox" id="check-pregnant" checked={pregnant} onChange={(e) => setPregnant(e.target.checked)} style={{ accentColor: "var(--color-accent)" }} />
                        {' '}หญิงตั้งครรภ์{' '}
                      </label>
                    </div>
                    {/* Half-life Comparison & Dynamic Estimator */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", fontSize: "var(--bm-xs, var(--text-xs))", textAlign: "center" }}>
                      <div style={{ background: "var(--color-paper-2)", border: "1px solid var(--color-rule)", borderRadius: "5px", padding: "6px 4px" }}>
                        <div style={{ color: "var(--color-muted)", fontSize: "var(--bm-xs, var(--text-xs))" }}>Room Air T½</div>
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--bm-xs, var(--text-xs))" }}>~4-5 ชม.</strong>
                      </div>
                      <div style={{ background: "var(--color-paper-3)", border: "1px solid var(--color-rule-2)", borderRadius: "5px", padding: "6px 4px" }}>
                        <div style={{ color: "var(--color-ink)", fontSize: "var(--bm-xs, var(--text-xs))" }}>100% O2 T½</div>
                        <strong style={{ color: "var(--color-ink)", fontSize: "var(--bm-xs, var(--text-xs))" }}>40-80 นาที</strong>
                      </div>
                      <div style={{ background: "var(--color-paper-3)", border: "1px solid var(--color-rule-2)", borderRadius: "5px", padding: "6px 4px" }}>
                        <div style={{ color: "var(--color-ink-2)", fontSize: "var(--bm-xs, var(--text-xs))" }}>HBO T½</div>
                        <strong style={{ color: "var(--color-ink-2)", fontSize: "var(--bm-xs, var(--text-xs))" }}>20-30 นาที</strong>
                      </div>
                    </div>
                    {/* Dynamic Clearance Estimator */}
                    <div style={{ background: "var(--color-success-soft)", border: "1px solid var(--color-success-line)", borderRadius: "6px", padding: "8px 10px", fontSize: "var(--bm-xs, var(--text-xs))" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                        <label htmlFor="select-co-o2" style={{ fontWeight: "700", color: "var(--color-success)" }}>อุปกรณ์ให้ออกซิเจน:</label>
                        <select id="select-co-o2" className="input-control" value={coO2} onChange={(e) => setCoO2(e.target.value)} style={{ padding: "2px 6px", fontSize: "var(--bm-xs, var(--text-xs))", width: "auto" }}>
                          <option value="nrb_100">100% High-Flow O2 (NRB Mask) [T½ ~60m]</option>
                          <option value="ett_100">100% O2 via ETT (Ventilator) [T½ ~45m]</option>
                          <option value="hbo_3ata">Hyperbaric O2 (HBO 3.0 ATA) [T½ ~23m]</option>
                          <option value="room_air">Room Air (21% O2) [T½ ~300m]</option>
                        </select>
                      </div>
                      <div style={{ marginTop: "6px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <span style={{ color: "var(--color-success)", fontSize: "var(--bm-xs, var(--text-xs))" }}>{"เวลาโดยประมาณสู่ระดับปลอดภัย (COHb <5%):"}</span>
                        {' '}
                        <strong id="val-co-clearance-time" style={{ fontVariantNumeric: "tabular-nums", fontSize: "var(--text-sm)", color: "var(--color-success)" }}>{v.coClearance}</strong>
                      </div>
                    </div>
                    {/* HBO Indications Checklist */}
                    <div style={{ background: "var(--color-paper-2)", border: "1px solid var(--color-rule)", borderRadius: "6px", padding: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                        <strong style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink)" }}>เกณฑ์ส่งพิจารณา Hyperbaric O2 (HBO):</strong>
                        {' '}
                        <span id="hbo-threshold-label" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-warn)" }}>{v.hboThresholdLabel}</span>
                      </div>
                      <div className="check-grid" style={{ gridTemplateColumns: "1fr", gap: "4px", fontSize: "var(--bm-xs, var(--text-xs))" }}>
                        <label className="check-card" id="card-hbo-cohb" style={{ padding: "4px 8px" }}>
                          {' '}
                          <input type="checkbox" id="chk-hbo-cohb" checked={v.meetsCohbThresh} readOnly disabled />
                          <div>
                            <strong>COHb สูงเกินเกณฑ์:</strong>
                            {' '}≥25% (หรือ ≥15% ในหญิงตั้งครรภ์)
                          </div>
                        </label>
                        {' '}
                        <label className="check-card" style={{ padding: "4px 8px" }}>
                          {' '}
                          <input type="checkbox" id="chk-hbo-syncope" className="hbo-manual-chk" checked={hboManual.syncope} onChange={(e) => setHboManual((p) => ({ ...p, syncope: e.target.checked }))} />
                          <div>
                            <strong>ประวัติหมดสติ / โคม่า:</strong>
                            {' '}Syncope, Transient LOC or Coma
                          </div>
                        </label>
                        {' '}
                        <label className="check-card" style={{ padding: "4px 8px" }}>
                          {' '}
                          <input type="checkbox" id="chk-hbo-neuro" className="hbo-manual-chk" checked={hboManual.neuro} onChange={(e) => setHboManual((p) => ({ ...p, neuro: e.target.checked }))} />
                          <div>
                            <strong>อาการทางระบบประสาท:</strong>
                            {' '}Focal deficit, ชัก, Ataxia, Confusion
                          </div>
                        </label>
                        {' '}
                        <label className="check-card" style={{ padding: "4px 8px" }}>
                          {' '}
                          <input type="checkbox" id="chk-hbo-cardiac" className="hbo-manual-chk" checked={hboManual.cardiac} onChange={(e) => setHboManual((p) => ({ ...p, cardiac: e.target.checked }))} />
                          <div>
                            <strong>กล้ามเนื้อหัวใจขาดเลือด:</strong>
                            {' '}Ischemic ECG changes or raised troponin
                          </div>
                        </label>
                        {' '}
                        <label className="check-card" style={{ padding: "4px 8px" }}>
                          {' '}
                          <input type="checkbox" id="chk-hbo-acidosis" className="hbo-manual-chk" checked={hboManual.acidosis} onChange={(e) => setHboManual((p) => ({ ...p, acidosis: e.target.checked }))} />
                          <div>
                            <strong>เลือดเป็นกรดรุนแรง:</strong>
                            {' '}Severe refractory metabolic acidosis
                          </div>
                        </label>
                      </div>
                    </div>
                    {/* HBO Dynamic Status Banner */}
                    <div id="co-assessment-result" style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)" }} dangerouslySetInnerHTML={html(v.coResultHtml)} />
                  </div>
                  {/* Cyanide Poisoning & Hydroxocobalamin */}
                  <div style={{ background: "var(--color-paper-2)", border: "1px solid var(--color-rule)", borderRadius: "8px", padding: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }}>2. Cyanide (CN) Poisoning & Antidotes</strong>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", background: "var(--color-paper-2)", padding: "8px 10px", borderRadius: "6px", border: "1px solid var(--color-rule)" }}>
                      <label htmlFor="input-lactate" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "600", color: "var(--color-ink-2)" }}>Serum Lactate (mmol/L):</label>
                      {' '}
                      <input type="number" id="input-lactate" className="input-control" value={lactate} onChange={(e) => setLactate(e.target.value)} min="0" max="30" step="0.5" style={{ width: "65px", padding: "3px 6px", textAlign: "center", fontWeight: "700" }} />
                      {' '}
                      <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }}>(เกณฑ์สงสัย ≥ 8-10)</span>
                    </div>
                    {/* ATLS 11th Presumptive Cyanide Triad Alert */}
                    <div id="val-cn-presumptive-result" style={{ fontSize: "var(--bm-xs, var(--text-xs))", padding: "8px 10px", borderRadius: "6px", background: v.cnPresumptiveStyle.background, border: `1.5px solid ${v.cnPresumptiveStyle.borderColor}`, borderColor: v.cnPresumptiveStyle.borderColor, color: v.cnPresumptiveStyle.color, marginBottom: "8px" }} dangerouslySetInnerHTML={html(v.cnPresumptiveHtml)} />
                    {/* 1st Line Antidote: Hydroxocobalamin */}
                    <div style={{ background: "var(--color-success-soft)", border: "1.5px solid var(--color-success-line)", borderRadius: "6px", padding: "10px 12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-success)" }}>1st-Line Antidote: Hydroxocobalamin (Cyanokit)</div>
                        <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-success)", background: "var(--color-success-soft)", padding: "1px 6px", borderRadius: "4px" }}>70 mg/kg (Max 5g)</span>
                      </div>
                      <div style={{ fontVariantNumeric: "tabular-nums", fontSize: "1.35rem", fontWeight: "700", color: "var(--color-success)", margin: "4px 0" }} id="val-cyanide-dose">{v.cyanideDoseText}</div>
                      <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-success)", lineHeight: "1.4" }}>
                        ผสมใน{' '}
                        <strong>0.9% NaCl 200 mL</strong>
                        {' '}(หรือ LR / D5W) หยดทาง IV ใน{' '}
                        <strong>15 นาที</strong>
                        {' '}(สามารถให้ซ้ำได้อีก 1 Dose หากอาการรุนแรงหรือ Cardiac Arrest)
                      </div>
                    </div>
                    {/* 2nd Line / Alternative Antidote: Sodium Thiosulfate 25% */}
                    <div style={{ background: "var(--color-paper-2)", border: "1.5px solid var(--color-rule-2)", borderRadius: "6px", padding: "10px 12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)" }}>Alternative Antidote: Sodium Thiosulfate 25%</strong>
                        {' '}
                        <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }}>(หากไม่มี Cyanokit)</span>
                      </div>
                      <div style={{ marginTop: "4px", display: "flex", alignItems: "baseline", gap: "8px" }}>
                        <div style={{ fontVariantNumeric: "tabular-nums", fontSize: "1.15rem", fontWeight: "700", color: "var(--color-ink-2)" }} id="val-thiosulfate-dose">{v.thiosulfateText}</div>
                        <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }}>IV over 10-20 min</span>
                      </div>
                      <div style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)", marginTop: "2px" }}>ขนาดเด็ก: 412.5 mg/kg (1.65 mL/kg ของสารละลาย 25%) สูงสุด 12.5 g (50 mL)</div>
                    </div>
                    {/* Clinical Warnings Box */}
                    <div style={{ background: "var(--color-warn-soft)", border: "1px solid var(--color-warn-line)", borderRadius: "6px", padding: "8px 10px", fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-warn)", lineHeight: "1.45" }}>
                      <strong>ข้อควรระวังสำคัญ (Toxicology Pearls):</strong>
                      <ul style={{ margin: "4px 0 0 0", paddingLeft: "16px" }}>
                        <li>ผิวหนัง เยื่อบุ และปัสสาวะจะเปลี่ยนเป็นสีแดงเข้ม (Dark Red/Purple) ชั่วคราว 24-72 ชม.</li>
                        <li>อาจรบกวนผลแล็บ Co-oximetry (COHb), Total Bilirubin, Creatinine ชั่วคราว</li>
                        <li>
                          <strong>ห้ามให้ Sodium Nitrite</strong>
                          {' '}ในผู้ป่วยไฟไหม้ควัน เพราะก่อ Methemoglobinemia ซ้ำเติมกับ CO
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 4. ESCHAROTOMY & ABA REFERRAL CRITERIA */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className={'accordion-item sec-escharotomy' + (openAcc['sec-escharotomy'] ? ' open' : '')} id="sec-escharotomy">
          <div className="accordion-header" role="button" tabIndex="0" aria-expanded={openAcc['sec-escharotomy'] ? 'true' : 'false'} onClick={toggleAcc('sec-escharotomy')} onKeyDown={onAccKey('sec-escharotomy')}>
                <div className="header-left-title">
                  <span>4. แผลไหม้รอบส่วน, การผ่าตัด Escharotomy & เกณฑ์ส่งต่อ ABA (Referral Criteria)</span>
                </div>
                <div className="header-right-meta">
                  <span className="chevron-icon" aria-hidden="true"></span>
                </div>
              </div>
              <div className="accordion-content">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }}>สัญญาณเตือน Compartment Syndrome & ข้อบ่งชี้ Escharotomy:</strong>
                    <ul style={{ margin: "6px 0", paddingLeft: "18px", fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)" }}>
                      <li>แผลไหม้ระดับลึกรอบแขนขา (Circumferential full-thickness extremity burn)</li>
                      <li>ปวดรุนแรงผิดปกติเมื่อขยับกล้ามเนื้อตามแนวยาว (Pain on passive stretch)</li>
                      <li>ช่องกล้ามเนื้อบวมตึงมาก (Tense swollen compartment), ชาปลายมือปลายเท้า (Paresthesia)</li>
                      <li>แผลไหม้รอบทรวงอก (Circumferential chest burn) ทำให้ขยายปอดไม่ได้ เกิด Peak inspiratory pressure สูง</li>
                    </ul>
                    <div className="clinical-img-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                      <div className="clinical-img-card">
                        <img src="docs/burn-assets/escharotomy-atls.png" alt="ATLS Escharotomy" />
                        <div className="clinical-img-caption">
                          <strong>ATLS Fig 9-4:</strong>
                          {' '}Extremity Escharotomy (แนวกรีดข้างแขนขา Medial/Lateral)
                        </div>
                      </div>
                      <div className="clinical-img-card">
                        <img src="docs/burn-assets/escharotomy-chest-tintinalli.png" alt="Chest Escharotomy" />
                        <div className="clinical-img-caption">
                          <strong>Tintinalli Fig 217-9:</strong>
                          {' '}Chest & Neck Escharotomy (แนวกรีดทรวงอกและลำคอ joined transversely)
                        </div>
                      </div>
                      <div className="clinical-img-card">
                        <img src="docs/burn-assets/escharotomy-hand-tintinalli.png" alt="Hand Escharotomy" />
                        <div className="clinical-img-caption">
                          <strong>Tintinalli Fig 217-8:</strong>
                          {' '}Hand & Digits Escharotomy (แนวกรีดหลังมือและนิ้วมือ)
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <strong style={{ color: "var(--color-ink)", fontSize: "var(--text-sm)" }}>เกณฑ์ส่งต่อศูนย์รักษาแผลไหม้ (ABA 2023 Referral Criteria):</strong>
                      {' '}
                      <span id="aba-referral-badge" style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", padding: "2px 8px", borderRadius: "4px", background: v.abaCount > 0 ? 'var(--color-error-soft)' : 'var(--color-success-soft)', color: v.abaCount > 0 ? 'var(--color-error)' : 'var(--color-success)' }}>{`${v.abaCount}/10 ข้อ`}</span>
                    </div>
                    <div id="aba-referral-banner" style={{ padding: "6px 10px", borderRadius: "6px", fontSize: "var(--bm-xs, var(--text-xs))", marginBottom: "8px", background: v.abaCount > 0 ? 'var(--color-error-soft)' : 'var(--color-success-soft)', border: `1.5px solid ${v.abaCount > 0 ? 'var(--color-error-line)' : 'var(--color-success-line)'}`, borderColor: v.abaCount > 0 ? 'var(--color-error-line)' : 'var(--color-success-line)', color: v.abaCount > 0 ? 'var(--color-error)' : 'var(--color-success)' }} dangerouslySetInnerHTML={html(v.abaCount > 0 ? `<strong>เข้าเกณฑ์ส่งต่อศูนย์รักษาแผลไหม้ (Burn Center Referral):</strong> พบข้อบ่งชี้ ${v.abaCount} ข้อ: แนะนำเตรียมส่งต่อ` : '<strong>ยังไม่เข้าเกณฑ์ส่งต่อศูนย์เฉพาะทาง:</strong> ดูแลรักษาตามมาตรฐานในโรงพยาบาลทั่วไป')} />
                    <div className="check-grid" style={{ gridTemplateColumns: "1fr", gap: "4px" }} id="aba-criteria-container">
                {v.abaItems.map((item) => (
                  <label key={item.id} className="check-card" id={`card-${item.id}`} style={{ padding: '4px 8px', fontSize: 'var(--text-xs)' }}>
                    <input
                      type="checkbox"
                      id={item.id}
                      className="aba-chk"
                      checked={item.checked}
                      onChange={(e) => setAbaManual((p) => ({ ...p, [item.id]: e.target.checked }))}
                    />
                    <div><strong>{item.idx + 1}.</strong> {item.text}</div>
                  </label>
                ))}
              </div>
                  </div>
                </div>
              </div>
            </div>
            {/* ═══════════════════════════════════════════════ */}
            {' '}
            {/* 5. BODY SURFACE AREA PAINTER (Lund & Browder) */}
            {' '}
            {/* Interactive SVG with drag-to-paint & peds model */}
            {' '}
            {/* ═══════════════════════════════════════════════ */}
            <div className={'accordion-item sec-painter body-painter-section' + (openAcc['body-painter-section'] ? ' open' : '')} id="body-painter-section">
          <div className="accordion-header" role="button" tabIndex="0" aria-expanded={openAcc['body-painter-section'] ? 'true' : 'false'} onClick={toggleAcc('body-painter-section')} onKeyDown={onAccKey('body-painter-section')}>
                <div className="header-left-title">
                  <span>5. แผนผังระบายแผลคำนวณ % TBSA (Interactive Lund & Browder Painter)</span>
                </div>
                <div className="header-right-meta">
                  <button type="button" id="quick-reset-btn" className="tbtn is-quiet" onClick={quickReset}>ล้างแผนผังแผล (Reset Map)</button>
                  {' '}
                  <span className="chevron-icon" aria-hidden="true"></span>
                </div>
              </div>
              <div className="accordion-content">
                {/* Degree Paint Selector */}
                <div className="paint-toolbar">
                  <button type="button" className={'degree-btn ' + (activeDegree === 0 ? ' active' : '')} data-degree="0" onClick={() => setActiveDegree(0)}>
                    <span aria-hidden="true" className="deg-swatch swatch-0"></span>
                    {' '}ลบ (Eraser / 0%)
                  </button>
                  {' '}
                  <button type="button" className={'degree-btn ' + (activeDegree === 1 ? ' active' : '')} data-degree="1" onClick={() => setActiveDegree(1)}>
                    <span aria-hidden="true" className="deg-swatch swatch-1"></span>
                    {' '}1st Degree (Superficial - ตัดออกจากสูตรน้ำ)
                  </button>
                  {' '}
                  <button type="button" className={'degree-btn ' + (activeDegree === 2 ? ' active' : '')} data-degree="2" onClick={() => setActiveDegree(2)}>
                    <span aria-hidden="true" className="deg-swatch swatch-2"></span>
                    {' '}2nd Degree (Partial Thickness)
                  </button>
                  {' '}
                  <button type="button" className={'degree-btn ' + (activeDegree === 3 ? ' active' : '')} data-degree="3" onClick={() => setActiveDegree(3)}>
                    <span aria-hidden="true" className="deg-swatch swatch-3"></span>
                    {' '}3rd/4th Degree (Full Thickness)
                  </button>
                  {' '}
                  <button type="button" id="btn-palm-plus" className="btn-action btn-outline" onClick={palmPlus} style={{ padding: "4px 10px", fontSize: "var(--bm-xs, var(--text-xs))", marginLeft: "auto" }}>+1% Palm</button>
                </div>
                {/* Quick Anatomical Presets */}
                <div style={{ display: "flex", gap: "6px", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", background: "var(--color-paper-2)", padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--color-rule)" }}>
                  <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", fontWeight: "700", color: "var(--color-ink-2)" }}>ลัดระบายทั้งส่วน (Quick Presets):</span>
                  {' '}
                  <button type="button" className="preset-btn btn-action btn-outline" data-preset="head_all" onClick={() => applyPreset('head_all')} style={{ padding: "2px 8px", fontSize: "var(--bm-xs, var(--text-xs))" }}>ทั้งศีรษะ (Head)</button>
                  {' '}
                  <button type="button" className="preset-btn btn-action btn-outline" data-preset="trunk_ant_all" onClick={() => applyPreset('trunk_ant_all')} style={{ padding: "2px 8px", fontSize: "var(--bm-xs, var(--text-xs))" }}>ลำตัวหน้า (Ant Trunk)</button>
                  {' '}
                  <button type="button" className="preset-btn btn-action btn-outline" data-preset="trunk_post_all" onClick={() => applyPreset('trunk_post_all')} style={{ padding: "2px 8px", fontSize: "var(--bm-xs, var(--text-xs))" }}>หลัง/ก้น (Post Trunk)</button>
                  {' '}
                  <button type="button" className="preset-btn btn-action btn-outline" data-preset="arm_r_all" onClick={() => applyPreset('arm_r_all')} style={{ padding: "2px 8px", fontSize: "var(--bm-xs, var(--text-xs))" }}>แขนขวา (R Arm)</button>
                  {' '}
                  <button type="button" className="preset-btn btn-action btn-outline" data-preset="arm_l_all" onClick={() => applyPreset('arm_l_all')} style={{ padding: "2px 8px", fontSize: "var(--bm-xs, var(--text-xs))" }}>แขนซ้าย (L Arm)</button>
                  {' '}
                  <button type="button" className="preset-btn btn-action btn-outline" data-preset="legs_both_all" onClick={() => applyPreset('legs_both_all')} style={{ padding: "2px 8px", fontSize: "var(--bm-xs, var(--text-xs))" }}>ขาทั้งสองข้าง (Both Legs)</button>
                </div>
                {/* Dual SVG Body Diagrams (Anterior & Posterior) */}
                <div className={`body-mapper-wrapper ${v.modelColClass}`} id="body-mapper-wrapper">
                  {/* Anterior View */}
                  <div className="body-view-container">
                    <div className="view-label">Anterior (ด้านหน้า)</div>
                    <svg viewBox="0 0 200 400" className="body-svg" id="svg-anterior" onPointerDown={onSvgPointerDown} onPointerMove={onSvgPointerMove}>
                      {/* Head & Neck Group */}
                      <g id="group-head-ant" className="body-group group-head">
                        <path id="part-head_ant" className={`body-part deg-${paintedRegions['head_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('head_ant')} onClick={() => onPartClick('head_ant')} d="M 85 20 C 85 5, 115 5, 115 20 C 115 45, 85 45, 85 20 Z">
                          <title>Face / Anterior Head</title>
                        </path>
                        <text id="lbl-head_ant" className="region-pct-label" x="100" y="24">{v.regionPcts['head_ant'] !== undefined ? `${v.regionPcts['head_ant']}%` : ''}</text>
                        <polygon id="part-neck_ant" className={`body-part deg-${paintedRegions['neck_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('neck_ant')} onClick={() => onPartClick('neck_ant')} points="93,42 107,42 110,52 90,52">
                          <title>Anterior Neck (1.0%)</title>
                        </polygon>
                        <text id="lbl-neck_ant" className="region-pct-label" x="100" y="48">{v.regionPcts['neck_ant'] !== undefined ? `${v.regionPcts['neck_ant']}%` : ''}</text>
                      </g>
                      {/* Torso Group */}
                      <g id="group-torso-ant" className="body-group group-torso">
                        <path id="part-chest_ant" className={`body-part deg-${paintedRegions['chest_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('chest_ant')} onClick={() => onPartClick('chest_ant')} d="M 68 55 L 132 55 L 129 114 L 71 114 Z">
                          <title>Chest / Upper Anterior Trunk (6.5%)</title>
                        </path>
                        <text id="lbl-chest_ant" className="region-pct-label" x="100" y="85">{v.regionPcts['chest_ant'] !== undefined ? `${v.regionPcts['chest_ant']}%` : ''}</text>
                        <path id="part-abdomen_ant" className={`body-part deg-${paintedRegions['abdomen_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('abdomen_ant')} onClick={() => onPartClick('abdomen_ant')} d="M 71 116 L 129 116 L 126 175 L 74 175 Z">
                          <title>Abdomen / Lower Anterior Trunk (6.5%)</title>
                        </path>
                        <text id="lbl-abdomen_ant" className="region-pct-label" x="100" y="145">{v.regionPcts['abdomen_ant'] !== undefined ? `${v.regionPcts['abdomen_ant']}%` : ''}</text>
                        <polygon id="part-genitalia" className={`body-part deg-${paintedRegions['genitalia'] || 0}`} onPointerEnter={() => onPartPointerEnter('genitalia')} onClick={() => onPartClick('genitalia')} points="92,176 108,176 100,190">
                          <title>Genitalia / Perineum (1.0%)</title>
                        </polygon>
                        <text id="lbl-genitalia" className="region-pct-label" x="100" y="183">{v.regionPcts['genitalia'] !== undefined ? `${v.regionPcts['genitalia']}%` : ''}</text>
                      </g>
                      {/* Arms Group */}
                      <g id="group-arms-ant" className="body-group group-arms">
                        <path id="part-arm_upper_r_ant" className={`body-part deg-${paintedRegions['arm_upper_r_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_upper_r_ant')} onClick={() => onPartClick('arm_upper_r_ant')} d="M 66 58 L 50 65 L 42 120 L 60 115 Z">
                          <title>Right Shoulder / Upper Arm (2.0%)</title>
                        </path>
                        <text id="lbl-arm_upper_r_ant" className="region-pct-label" x="54" y="90">{v.regionPcts['arm_upper_r_ant'] !== undefined ? `${v.regionPcts['arm_upper_r_ant']}%` : ''}</text>
                        <path id="part-arm_upper_l_ant" className={`body-part deg-${paintedRegions['arm_upper_l_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_upper_l_ant')} onClick={() => onPartClick('arm_upper_l_ant')} d="M 134 58 L 150 65 L 158 120 L 140 115 Z">
                          <title>Left Shoulder / Upper Arm (2.0%)</title>
                        </path>
                        <text id="lbl-arm_upper_l_ant" className="region-pct-label" x="146" y="90">{v.regionPcts['arm_upper_l_ant'] !== undefined ? `${v.regionPcts['arm_upper_l_ant']}%` : ''}</text>
                        <path id="part-arm_lower_r_ant" className={`body-part deg-${paintedRegions['arm_lower_r_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_lower_r_ant')} onClick={() => onPartClick('arm_lower_r_ant')} d="M 41 122 L 32 175 L 48 175 L 59 117 Z">
                          <title>Right Forearm (1.5%)</title>
                        </path>
                        <text id="lbl-arm_lower_r_ant" className="region-pct-label" x="45" y="148">{v.regionPcts['arm_lower_r_ant'] !== undefined ? `${v.regionPcts['arm_lower_r_ant']}%` : ''}</text>
                        <path id="part-arm_lower_l_ant" className={`body-part deg-${paintedRegions['arm_lower_l_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_lower_l_ant')} onClick={() => onPartClick('arm_lower_l_ant')} d="M 159 122 L 168 175 L 152 175 L 141 117 Z">
                          <title>Left Forearm (1.5%)</title>
                        </path>
                        <text id="lbl-arm_lower_l_ant" className="region-pct-label" x="155" y="148">{v.regionPcts['arm_lower_l_ant'] !== undefined ? `${v.regionPcts['arm_lower_l_ant']}%` : ''}</text>
                        <path id="part-hand_r_ant" className={`body-part deg-${paintedRegions['hand_r_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('hand_r_ant')} onClick={() => onPartClick('hand_r_ant')} d="M 31 177 L 24 210 L 44 210 L 47 177 Z">
                          <title>Right Hand (1.25%)</title>
                        </path>
                        <text id="lbl-hand_r_ant" className="region-pct-label" x="36" y="195">{v.regionPcts['hand_r_ant'] !== undefined ? `${v.regionPcts['hand_r_ant']}%` : ''}</text>
                        <path id="part-hand_l_ant" className={`body-part deg-${paintedRegions['hand_l_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('hand_l_ant')} onClick={() => onPartClick('hand_l_ant')} d="M 169 177 L 176 210 L 156 210 L 153 177 Z">
                          <title>Left Hand (1.25%)</title>
                        </path>
                        <text id="lbl-hand_l_ant" className="region-pct-label" x="164" y="195">{v.regionPcts['hand_l_ant'] !== undefined ? `${v.regionPcts['hand_l_ant']}%` : ''}</text>
                      </g>
                      {/* Legs Group */}
                      <g id="group-legs-ant" className="body-group group-legs">
                        <path id="part-thigh_r_ant" className={`body-part deg-${paintedRegions['thigh_r_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('thigh_r_ant')} onClick={() => onPartClick('thigh_r_ant')} d="M 73 177 L 97 177 L 93 275 L 67 275 Z">
                          <title>Right Thigh Anterior</title>
                        </path>
                        <text id="lbl-thigh_r_ant" className="region-pct-label" x="82" y="226">{v.regionPcts['thigh_r_ant'] !== undefined ? `${v.regionPcts['thigh_r_ant']}%` : ''}</text>
                        <path id="part-thigh_l_ant" className={`body-part deg-${paintedRegions['thigh_l_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('thigh_l_ant')} onClick={() => onPartClick('thigh_l_ant')} d="M 103 177 L 127 177 L 133 275 L 107 275 Z">
                          <title>Left Thigh Anterior</title>
                        </path>
                        <text id="lbl-thigh_l_ant" className="region-pct-label" x="118" y="226">{v.regionPcts['thigh_l_ant'] !== undefined ? `${v.regionPcts['thigh_l_ant']}%` : ''}</text>
                        <path id="part-leg_lower_r_ant" className={`body-part deg-${paintedRegions['leg_lower_r_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('leg_lower_r_ant')} onClick={() => onPartClick('leg_lower_r_ant')} d="M 67 278 L 92 278 L 88 360 L 68 360 Z">
                          <title>Right Lower Leg / Shin</title>
                        </path>
                        <text id="lbl-leg_lower_r_ant" className="region-pct-label" x="79" y="320">{v.regionPcts['leg_lower_r_ant'] !== undefined ? `${v.regionPcts['leg_lower_r_ant']}%` : ''}</text>
                        <path id="part-leg_lower_l_ant" className={`body-part deg-${paintedRegions['leg_lower_l_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('leg_lower_l_ant')} onClick={() => onPartClick('leg_lower_l_ant')} d="M 108 278 L 133 278 L 132 360 L 112 360 Z">
                          <title>Left Lower Leg / Shin</title>
                        </path>
                        <text id="lbl-leg_lower_l_ant" className="region-pct-label" x="121" y="320">{v.regionPcts['leg_lower_l_ant'] !== undefined ? `${v.regionPcts['leg_lower_l_ant']}%` : ''}</text>
                        <path id="part-foot_r_ant" className={`body-part deg-${paintedRegions['foot_r_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('foot_r_ant')} onClick={() => onPartClick('foot_r_ant')} d="M 67 362 L 87 362 L 85 390 L 63 390 Z">
                          <title>Right Foot (1.75%)</title>
                        </path>
                        <text id="lbl-foot_r_ant" className="region-pct-label" x="76" y="377">{v.regionPcts['foot_r_ant'] !== undefined ? `${v.regionPcts['foot_r_ant']}%` : ''}</text>
                        <path id="part-foot_l_ant" className={`body-part deg-${paintedRegions['foot_l_ant'] || 0}`} onPointerEnter={() => onPartPointerEnter('foot_l_ant')} onClick={() => onPartClick('foot_l_ant')} d="M 113 362 L 133 362 L 137 390 L 115 390 Z">
                          <title>Left Foot (1.75%)</title>
                        </path>
                        <text id="lbl-foot_l_ant" className="region-pct-label" x="124" y="377">{v.regionPcts['foot_l_ant'] !== undefined ? `${v.regionPcts['foot_l_ant']}%` : ''}</text>
                      </g>
                    </svg>
                  </div>
                  {/* Posterior View */}
                  <div className="body-view-container">
                    <div className="view-label">Posterior (ด้านหลัง)</div>
                    <svg viewBox="0 0 200 400" className="body-svg" id="svg-posterior" onPointerDown={onSvgPointerDown} onPointerMove={onSvgPointerMove}>
                      {/* Head & Neck Group */}
                      <g id="group-head-post" className="body-group group-head">
                        <path id="part-head_post" className={`body-part deg-${paintedRegions['head_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('head_post')} onClick={() => onPartClick('head_post')} d="M 85 20 C 85 5, 115 5, 115 20 C 115 45, 85 45, 85 20 Z">
                          <title>Scalp / Posterior Head</title>
                        </path>
                        <text id="lbl-head_post" className="region-pct-label" x="100" y="24">{v.regionPcts['head_post'] !== undefined ? `${v.regionPcts['head_post']}%` : ''}</text>
                        <polygon id="part-neck_post" className={`body-part deg-${paintedRegions['neck_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('neck_post')} onClick={() => onPartClick('neck_post')} points="93,42 107,42 110,52 90,52">
                          <title>Posterior Neck (1.0%)</title>
                        </polygon>
                        <text id="lbl-neck_post" className="region-pct-label" x="100" y="48">{v.regionPcts['neck_post'] !== undefined ? `${v.regionPcts['neck_post']}%` : ''}</text>
                      </g>
                      {/* Torso Group */}
                      <g id="group-torso-post" className="body-group group-torso">
                        <path id="part-back_upper_post" className={`body-part deg-${paintedRegions['back_upper_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('back_upper_post')} onClick={() => onPartClick('back_upper_post')} d="M 68 55 L 132 55 L 129 114 L 71 114 Z">
                          <title>Upper Back / Thoracic Region (6.5%)</title>
                        </path>
                        <text id="lbl-back_upper_post" className="region-pct-label" x="100" y="85">{v.regionPcts['back_upper_post'] !== undefined ? `${v.regionPcts['back_upper_post']}%` : ''}</text>
                        <path id="part-back_lower_post" className={`body-part deg-${paintedRegions['back_lower_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('back_lower_post')} onClick={() => onPartClick('back_lower_post')} d="M 71 116 L 129 116 L 126 175 L 74 175 Z">
                          <title>Lower Back / Lumbar Region (6.5%)</title>
                        </path>
                        <text id="lbl-back_lower_post" className="region-pct-label" x="100" y="145">{v.regionPcts['back_lower_post'] !== undefined ? `${v.regionPcts['back_lower_post']}%` : ''}</text>
                        <path id="part-buttock_r" className={`body-part deg-${paintedRegions['buttock_r'] || 0}`} onPointerEnter={() => onPartPointerEnter('buttock_r')} onClick={() => onPartClick('buttock_r')} d="M 74 176 L 99 176 L 97 210 L 71 210 Z">
                          <title>Right Buttock (2.5%)</title>
                        </path>
                        <text id="lbl-buttock_r" className="region-pct-label" x="86" y="193">{v.regionPcts['buttock_r'] !== undefined ? `${v.regionPcts['buttock_r']}%` : ''}</text>
                        <path id="part-buttock_l" className={`body-part deg-${paintedRegions['buttock_l'] || 0}`} onPointerEnter={() => onPartPointerEnter('buttock_l')} onClick={() => onPartClick('buttock_l')} d="M 101 176 L 126 176 L 129 210 L 103 210 Z">
                          <title>Left Buttock (2.5%)</title>
                        </path>
                        <text id="lbl-buttock_l" className="region-pct-label" x="114" y="193">{v.regionPcts['buttock_l'] !== undefined ? `${v.regionPcts['buttock_l']}%` : ''}</text>
                      </g>
                      {/* Arms Group */}
                      <g id="group-arms-post" className="body-group group-arms">
                        <path id="part-arm_upper_r_post" className={`body-part deg-${paintedRegions['arm_upper_r_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_upper_r_post')} onClick={() => onPartClick('arm_upper_r_post')} d="M 66 58 L 50 65 L 42 120 L 60 115 Z">
                          <title>Right Shoulder / Upper Arm Posterior (2.0%)</title>
                        </path>
                        <text id="lbl-arm_upper_r_post" className="region-pct-label" x="54" y="90">{v.regionPcts['arm_upper_r_post'] !== undefined ? `${v.regionPcts['arm_upper_r_post']}%` : ''}</text>
                        <path id="part-arm_upper_l_post" className={`body-part deg-${paintedRegions['arm_upper_l_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_upper_l_post')} onClick={() => onPartClick('arm_upper_l_post')} d="M 134 58 L 150 65 L 158 120 L 140 115 Z">
                          <title>Left Shoulder / Upper Arm Posterior (2.0%)</title>
                        </path>
                        <text id="lbl-arm_upper_l_post" className="region-pct-label" x="146" y="90">{v.regionPcts['arm_upper_l_post'] !== undefined ? `${v.regionPcts['arm_upper_l_post']}%` : ''}</text>
                        <path id="part-arm_lower_r_post" className={`body-part deg-${paintedRegions['arm_lower_r_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_lower_r_post')} onClick={() => onPartClick('arm_lower_r_post')} d="M 41 122 L 32 175 L 48 175 L 59 117 Z">
                          <title>Right Forearm Posterior (1.5%)</title>
                        </path>
                        <text id="lbl-arm_lower_r_post" className="region-pct-label" x="45" y="148">{v.regionPcts['arm_lower_r_post'] !== undefined ? `${v.regionPcts['arm_lower_r_post']}%` : ''}</text>
                        <path id="part-arm_lower_l_post" className={`body-part deg-${paintedRegions['arm_lower_l_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('arm_lower_l_post')} onClick={() => onPartClick('arm_lower_l_post')} d="M 159 122 L 168 175 L 152 175 L 141 117 Z">
                          <title>Left Forearm Posterior (1.5%)</title>
                        </path>
                        <text id="lbl-arm_lower_l_post" className="region-pct-label" x="155" y="148">{v.regionPcts['arm_lower_l_post'] !== undefined ? `${v.regionPcts['arm_lower_l_post']}%` : ''}</text>
                        <path id="part-hand_r_post" className={`body-part deg-${paintedRegions['hand_r_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('hand_r_post')} onClick={() => onPartClick('hand_r_post')} d="M 31 177 L 24 210 L 44 210 L 47 177 Z">
                          <title>Right Hand Posterior (1.25%)</title>
                        </path>
                        <text id="lbl-hand_r_post" className="region-pct-label" x="36" y="195">{v.regionPcts['hand_r_post'] !== undefined ? `${v.regionPcts['hand_r_post']}%` : ''}</text>
                        <path id="part-hand_l_post" className={`body-part deg-${paintedRegions['hand_l_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('hand_l_post')} onClick={() => onPartClick('hand_l_post')} d="M 169 177 L 176 210 L 156 210 L 153 177 Z">
                          <title>Left Hand Posterior (1.25%)</title>
                        </path>
                        <text id="lbl-hand_l_post" className="region-pct-label" x="164" y="195">{v.regionPcts['hand_l_post'] !== undefined ? `${v.regionPcts['hand_l_post']}%` : ''}</text>
                      </g>
                      {/* Legs Group */}
                      <g id="group-legs-post" className="body-group group-legs">
                        <path id="part-thigh_r_post" className={`body-part deg-${paintedRegions['thigh_r_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('thigh_r_post')} onClick={() => onPartClick('thigh_r_post')} d="M 71 212 L 97 212 L 93 275 L 67 275 Z">
                          <title>Right Thigh Posterior</title>
                        </path>
                        <text id="lbl-thigh_r_post" className="region-pct-label" x="82" y="243">{v.regionPcts['thigh_r_post'] !== undefined ? `${v.regionPcts['thigh_r_post']}%` : ''}</text>
                        <path id="part-thigh_l_post" className={`body-part deg-${paintedRegions['thigh_l_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('thigh_l_post')} onClick={() => onPartClick('thigh_l_post')} d="M 103 212 L 129 212 L 133 275 L 107 275 Z">
                          <title>Left Thigh Posterior</title>
                        </path>
                        <text id="lbl-thigh_l_post" className="region-pct-label" x="118" y="243">{v.regionPcts['thigh_l_post'] !== undefined ? `${v.regionPcts['thigh_l_post']}%` : ''}</text>
                        <path id="part-leg_lower_r_post" className={`body-part deg-${paintedRegions['leg_lower_r_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('leg_lower_r_post')} onClick={() => onPartClick('leg_lower_r_post')} d="M 67 278 L 92 278 L 88 360 L 68 360 Z">
                          <title>Right Lower Leg / Calf Posterior</title>
                        </path>
                        <text id="lbl-leg_lower_r_post" className="region-pct-label" x="79" y="320">{v.regionPcts['leg_lower_r_post'] !== undefined ? `${v.regionPcts['leg_lower_r_post']}%` : ''}</text>
                        <path id="part-leg_lower_l_post" className={`body-part deg-${paintedRegions['leg_lower_l_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('leg_lower_l_post')} onClick={() => onPartClick('leg_lower_l_post')} d="M 108 278 L 133 278 L 132 360 L 112 360 Z">
                          <title>Left Lower Leg / Calf Posterior</title>
                        </path>
                        <text id="lbl-leg_lower_l_post" className="region-pct-label" x="121" y="320">{v.regionPcts['leg_lower_l_post'] !== undefined ? `${v.regionPcts['leg_lower_l_post']}%` : ''}</text>
                        <path id="part-foot_r_post" className={`body-part deg-${paintedRegions['foot_r_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('foot_r_post')} onClick={() => onPartClick('foot_r_post')} d="M 67 362 L 87 362 L 85 390 L 63 390 Z">
                          <title>Right Foot (1.75%)</title>
                        </path>
                        <text id="lbl-foot_r_post" className="region-pct-label" x="76" y="377">{v.regionPcts['foot_r_post'] !== undefined ? `${v.regionPcts['foot_r_post']}%` : ''}</text>
                        <path id="part-foot_l_post" className={`body-part deg-${paintedRegions['foot_l_post'] || 0}`} onPointerEnter={() => onPartPointerEnter('foot_l_post')} onClick={() => onPartClick('foot_l_post')} d="M 113 362 L 133 362 L 137 390 L 115 390 Z">
                          <title>Left Foot (1.75%)</title>
                        </path>
                        <text id="lbl-foot_l_post" className="region-pct-label" x="124" y="377">{v.regionPcts['foot_l_post'] !== undefined ? `${v.regionPcts['foot_l_post']}%` : ''}</text>
                      </g>
                    </svg>
                  </div>
                </div>
                {/* Instructions & Lund-Browder Quick Reference */}
                <div style={{ display: "flex", gap: "8px", alignItems: "center", justifyContent: "space-between", fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)", marginBottom: "8px" }}>
                  <span>คลิกหรือลากระบายสีบนร่างกายเพื่อกำหนดระดับความลึกของแผล: คำนวณ % ตามสัดส่วน Lund & Browder อัตโนมัติ</span>
                </div>
                <div style={{ background: "var(--color-paper-2)", border: "1px solid var(--color-rule)", borderRadius: "6px", padding: "8px 10px", fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-ink-2)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ color: "var(--color-ink)" }}>Lund & Browder Age Proportions Reference:</strong>
                    {' '}
                    <span id="lund-ref-active-tag" style={{ fontWeight: "700", color: "var(--burn-primary-dark)" }}>{`${v.colName} Bracket`}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "4px", marginTop: "6px", fontSize: "var(--bm-xs, var(--text-xs))" }}>
                    <div>
                      •{' '}
                      <strong>ศีรษะ (Head):</strong>
                      {' '}
                      <span id="ref-val-head">{v.refHead}</span>
                    </div>
                    <div>
                      •{' '}
                      <strong>ต้นขา (Thighs):</strong>
                      {' '}
                      <span id="ref-val-thigh">{v.refThigh}</span>
                    </div>
                    <div>
                      •{' '}
                      <strong>หน้าแข้ง (Legs):</strong>
                      {' '}
                      <span id="ref-val-leg">{v.refLeg}</span>
                    </div>
                    <div>
                      •{' '}
                      <strong>ลำตัว (Trunk):</strong>
                      {' '}26% (หน้า 13%, หลัง 13%)
                    </div>
                    <div>
                      •{' '}
                      <strong>แขน (Upper Limbs):</strong>
                      {' '}19% (Lund & Browder: ข้างละ 9.5%; Rule of Nines: 18%)
                    </div>
                    <div>
                      •{' '}
                      <strong>อวัยวะเพศ (Genitalia):</strong>
                      {' '}1%
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Action Bar */}
            <div className="action-bar">
              <button type="button" className="btn-action btn-outline" id="btn-copy-emr" onClick={copyEmr}>
                {copyStatus === 'ok' ? 'คัดลอก EMR Note แล้ว ✓' : 'คัดลอก EMR note'}
              </button>
              {' '}
              <button type="button" className="btn-action btn-primary" onClick={() => window.print()}>พิมพ์แผนกู้ชีพ</button>
            </div>
            <div className="burn-copy-toast no-print" role="status" aria-live="polite">
              {copyStatus === 'ok' ? 'คัดลอกบันทึกเวชระเบียน (EMR Note) เรียบร้อยแล้ว' : ''}
            </div>
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="burn-reference no-print">
              <details>
                <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Burn Resuscitation Guidelines & Evidence)</span>
                  {' '}
                  <span style={{ fontSize: "var(--bm-xs, var(--text-xs))", color: "var(--color-muted)" }}>ATLS 11th Edition (2025/2026) / ABA 2023 / ISBI</span>
                </summary>
                <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
                  <ul style={{ margin: "0", paddingLeft: "18px" }}>
                    <li>
                      <strong>ATLS 11th Edition (2025/2026) / ABA Consensus Formula:</strong>
                      {' '}{"Modified Brooke formula is first-line (2 mL × kg × %TBSA for adults ≥13 years, 3 mL × kg × %TBSA for pediatrics <13 years, 4 mL × kg × %TBSA for electrical burns). 1st-degree erythema is"}{' '}
                      <em>strictly excluded</em>
                      {' '}from %TBSA calculation.
                    </li>
                    <li>
                      <strong>Timing & Maintenance:</strong>
                      {' '}Half of 24-hour resuscitation volume is infused over the first 8 hours calculated{' '}
                      <em>from time of injury</em>
                      {' '}{"(not ED arrival). For children ≤30 kg, add maintenance fluid (D5LR via 4-2-1 rule) to prevent hypoglycemia."}
                    </li>
                    <li>
                      <strong>Urine Output Targets:</strong>
                      {' '}{"Adults: 0.5 mL/kg/hr (30-50 mL/hr); Children < 14 yr: 1.0 mL/kg/hr; Electrical / Pigmenturia: Adult 100 mL/hr, Children (< 14 yr) 1.0–2.0 mL/kg/hr until pigment clears."}
                    </li>
                    <li>
                      <strong>Cyanide Toxicity Antidote:</strong>
                      {' '}Hydroxocobalamin (Cyanokit) 5 g IV over 15 min for adults (70 mg/kg up to 5 g for pediatrics) indicated in closed-space smoke inhalation with coma, cardiac arrest, hypotension, or lactate ≥ 8-10 mmol/L.
                    </li>
                  </ul>
                </div>
              </details>
            </div>
          </div>
        </div>
      </main>
      {' '}
      {' '}
      {' '}
    </PageShell>
  );
}
