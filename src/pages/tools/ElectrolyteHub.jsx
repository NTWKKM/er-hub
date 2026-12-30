import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PageShell } from '../../components/PageShell.jsx';
import { GuidelinesPopover, InfoPopoverTrigger } from '../../components/GuidelinesPopover.jsx';
import { BASE_PRINT_SHEETS } from './sheets.js';
import pageCss from './electrolyte-hub.css?inline';
import {
  INITIAL_ELECTROLYTE_FIELDS,
  NORMAL_LAB_TEMPLATE,
  PATIENT_LAB_CLEAR_PATCH,
  buildElectrolyteHisNote,
  computeElectrolyteView,
  fieldKey,
  labColorClass,
} from './electrolyteHubModel.js';

// Electrolyte and acid-base diagnosis and replacement orders.
export default function ElectrolyteHub() {
  const [fields, setFields] = useState(INITIAL_ELECTROLYTE_FIELDS);
  const [activeTab, setActiveTab] = useState('tab-sodium');
  const [flowsheetOpen, setFlowsheetOpen] = useState(true);
  const [hisNote, setHisNote] = useState('');
  const [hisNoteOpen, setHisNoteOpen] = useState(false);
  const [printTime, setPrintTime] = useState('--');
  const [toastMsg, setToastMsg] = useState('');
  const hisCardRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  const v = useMemo(() => computeElectrolyteView(fields), [fields]);

  const tabAbnormal = useMemo(() => {
    const n = (k) => {
      const s = String(fields[k] ?? '').trim();
      if (s === '') return null;
      const x = Number(s);
      return Number.isFinite(x) ? x : null;
    };
    const na = n('na');
    const k = n('k');
    const ph = n('ph');
    const hco3 = n('hco3');
    const ica = n('ica');
    const totalCa = n('totalCa');
    const mg = n('mg');
    const po4 = n('po4');
    const corrAg = v.gapCorrText !== '--' ? parseFloat(v.gapCorrText) : null;
    const osmGap = v.osmGapText !== '--' ? parseFloat(v.osmGapText) : null;
    return {
      na: na !== null && (na < 135 || na > 145),
      k: k !== null && (k < 3.5 || k >= 5.0),
      acid: (ph !== null && (ph < 7.35 || ph > 7.45)) || (hco3 !== null && (hco3 < 22 || hco3 > 28)),
      minerals:
        (ica !== null && (ica < 1.15 || ica > 1.33)) ||
        (totalCa !== null && (totalCa < 8.5 || totalCa > 10.5)) ||
        (mg !== null && (mg < 1.7 || mg > 2.4)) ||
        (po4 !== null && (po4 < 2.5 || po4 > 4.5)),
      gap: (corrAg !== null && corrAg > 10) || (osmGap !== null && osmGap > 10),
    };
  }, [fields, v.gapCorrText, v.osmGapText]);

  const enteredLabChips = useMemo(() => {
    const items = [
      ['na', 'Na⁺'], ['k', 'K⁺'], ['cl', 'Cl⁻'], ['hco3', 'HCO₃⁻'],
      ['bun', 'BUN'], ['cr', 'Cr'], ['glu', 'Glu'], ['fs-egfr', 'eGFR'],
      ['ica', 'iCa²⁺'], ['totalCa', 'Ca'], ['alb', 'Alb'], ['mg', 'Mg²⁺'],
      ['po4', 'PO₄³⁻'], ['ph', 'pH'], ['pco2', 'pCO₂'],
      ['osm', 'Osm'], ['ethanol', 'Ethanol'],
      ['uNa', 'U_Na'], ['uK', 'U_K'], ['uCl', 'U_Cl'],
      ['uPh', 'U_pH'], ['uCr', 'U_Cr'], ['uUrea', 'U_Urea'], ['uUrate', 'U_Urate'],
    ];
    return items
      .filter(([key]) => String(fields[key] ?? '').trim() !== '')
      .map(([key, label]) => ({ key, label, val: fields[key] }));
  }, [fields]);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2200);
  };

  const setField = (id, val) => {
    const key = fieldKey(id);
    const wizardMatch = key.match(/^w-(na|hyperna|k|hyperk|acido|alkalo|ca)-/);
    setFields((prev) => ({
      ...prev,
      [key]: val,
      ...(wizardMatch ? { wizardTouched: { ...(prev.wizardTouched || {}), [wizardMatch[1]]: true } } : {}),
    }));
  };

  const confirmWizard = (wizardId) => {
    setFields((prev) => ({
      ...prev,
      wizardTouched: { ...(prev.wizardTouched || {}), [wizardId]: true },
    }));
  };

  const renderWizardConfirm = (wizardId, label) => {
    const confirmed = Boolean(fields.wizardTouched?.[wizardId]);
    return (
      <button
        type="button"
        id={`btn-confirm-w-${wizardId}`}
        className="btn-xs no-print"
        aria-pressed={confirmed ? 'true' : 'false'}
        aria-label={`Confirm ${label} assessment`}
        onClick={() => confirmWizard(wizardId)}
        style={{ marginLeft: 'auto', fontSize: 'var(--el-fs-11, 11px)', whiteSpace: 'nowrap' }}
      >
        {confirmed ? 'Confirmed ✓' : 'Confirm'}
      </button>
    );
  };

  const switchTab = (target) => {
    if (document.startViewTransition) {
      document.startViewTransition(() => flushSync(() => setActiveTab(target)));
    } else {
      setActiveTab(target);
    }
  };

  const clsWithLab = (baseCls, id) => {
    const c = labColorClass(id, fields[fieldKey(id)]);
    return c ? `${baseCls} ${c}` : baseCls;
  };

  const loadNormalLabs = () => {
    setFields((prev) => ({ ...prev, ...NORMAL_LAB_TEMPLATE }));
    showToast('↺ Loaded Normal Laboratory Template');
  };

  const clearLabs = () => {
    setFields((prev) => ({ ...prev, ...PATIENT_LAB_CLEAR_PATCH }));
    showToast('Cleared All Inputs');
  };

  const generateHisNote = () => {
    const note = buildElectrolyteHisNote(fields, v);
    // Commit first: the card is display:none until open, and a hidden card cannot be scrolled to.
    flushSync(() => {
      setHisNote(note);
      setHisNoteOpen(true);
    });
    if (hisCardRef.current && hisCardRef.current.scrollIntoView) {
      hisCardRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const copyHisNote = () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    navigator.clipboard.writeText(hisNote).then(() => {
      showToast('✓ HIS Note Copied to Clipboard!');
    }).catch(() => {});
  };

  const printWorksheet = () => {
    // The time must be in the DOM before the print dialog snapshots the page.
    flushSync(() => setPrintTime(new Date().toLocaleString('th-TH')));
    window.print();
  };

  const resetAll = () => {
    if (window.confirm('Reset all values to defaults?')) {
      setFields(INITIAL_ELECTROLYTE_FIELDS);
      setHisNoteOpen(false);
      setHisNote('');
      showToast('↺ Form reset to default empty state');
    }
  };

  return (
    <PageShell
      title="Electrolyte & Acid-Base Hub — ED MNRH"
      barTitle={"Electrolyte & Acid-Base Hub"}
      bodyClass="theme-neutral"
      sheets={[...BASE_PRINT_SHEETS, pageCss]}
    >
      <div className="container">
        <div className="el-workbench">
        {/* ══ Unified Patient & Quick Lab Command Board ══ */}
        <div className="patient-card">
          {/* Top Patient Demographics Row */}
          <div className="patient-card-header">
            <div className="patient-demographics-row">
              <div className="pt-field">
                <label htmlFor="pt-hn">HN:</label>
                {' '}
                <input type="text" id="pt-hn" className={clsWithLab("input-control-sm", "pt-hn")} style={{ width: "130px" }} value={fields[fieldKey("pt-hn")] ?? ""} placeholder="" onChange={(e) => setField("pt-hn", e.target.value)} />
              </div>
              <div className="pt-field">
                <label htmlFor="pt-weight">Wt:</label>
                {' '}
                <input type="number" id="pt-weight" className={clsWithLab("input-control-sm", "pt-weight")} style={{ width: "65px" }} value={fields[fieldKey("pt-weight")] ?? ""} min="5" max="250" step="0.5" onChange={(e) => setField("pt-weight", e.target.value)} />
                {' '}
                <span style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--graphite)", fontWeight: "600" }}>kg</span>
              </div>
              <div className="pt-field">
                <label htmlFor="pt-age">Age:</label>
                {' '}
                <input type="number" id="pt-age" className={clsWithLab("input-control-sm", "pt-age")} style={{ width: "55px" }} value={fields[fieldKey("pt-age")] ?? ""} min="0" max="120" onChange={(e) => setField("pt-age", e.target.value)} />
                {' '}
                <span style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--graphite)", fontWeight: "600" }}>yr</span>
              </div>
              <div className="pt-field">
                <label>Sex:</label>
                <div className="segmented-control" role="radiogroup" aria-label="Biological Sex">
                  <label className="segmented-option">
                    {' '}
                    <input type="radio" name="pt-sex" value="male" checked={fields['pt-sex'] === 'male'} onChange={() => setField('pt-sex', 'male')} />
                    {' '}
                    <span>Male</span>
                    {' '}
                  </label>
                  {' '}
                  <label className="segmented-option">
                    {' '}
                    <input type="radio" name="pt-sex" value="female" checked={fields['pt-sex'] === 'female'} onChange={() => setField('pt-sex', 'female')} />
                    {' '}
                    <span>Female</span>
                    {' '}
                  </label>
                </div>
              </div>
              <div className="pt-telemetry-badge">
                <div className="telemetry-item">
                  <span className="telemetry-label">TBW:</span>
                  {' '}
                  <strong id="disp-tbw" className="telemetry-val" style={{ color: "var(--signal-blue)" }}>{v.tbwText}</strong>
                </div>
                <div className="telemetry-item" style={{ borderLeft: "1px solid var(--rule-dark)", paddingLeft: "8px" }}>
                  <span className="telemetry-label">Renal:</span>
                  {' '}
                  <strong id="disp-renal-tier" className="telemetry-val" style={{ color: v.renalTierColor }}>{v.renalTierText}</strong>
                </div>
                <div className="telemetry-item" style={{ borderLeft: "1px solid var(--rule-dark)", paddingLeft: "8px" }}>
                  <span className="telemetry-label">Albumin:</span>
                  {' '}
                  <strong id="disp-alb-status" className="telemetry-val" style={{ color: v.albStatusColor }}>{v.albStatusText}</strong>
                </div>
              </div>
            </div>
            <div className="pt-header-actions">
              <button type="button" id="btn-load-normal-labs" className="btn-xs" title="Load Standard Normal Values" onClick={loadNormalLabs}>Normal Labs</button>
              {' '}
              <button type="button" id="btn-clear-labs" className="btn-xs" title="Clear all lab inputs" onClick={clearLabs}>Clear</button>
              {' '}
              <button type="button" id="btn-toggle-flowsheet" className="btn-xs" aria-expanded={flowsheetOpen} title="Expand or Collapse Lab Flowsheet" onClick={() => setFlowsheetOpen((o) => !o)}>
                <svg id="toggle-flowsheet-icon" className={'el-chevron' + (flowsheetOpen ? ' is-open' : '')} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {' '}Flowsheet
              </button>
            </div>
          </div>
          {!flowsheetOpen && (
            <div className="flowsheet-collapsed-strip no-print" aria-label="Entered labs summary">
              {enteredLabChips.length > 0 ? (
                enteredLabChips.map((chip) => (
                  <span key={chip.key} className="flowsheet-chip">
                    <span className="flowsheet-chip-label">{chip.label}</span>
                    <strong>{chip.val}</strong>
                  </span>
                ))
              ) : (
                <span className="flowsheet-collapsed-empty">ยังไม่ได้กรอกผล Lab — กดเปิด Flowsheet เพื่อกรอกค่า</span>
              )}
            </div>
          )}
          {/* Integrated Inline Lab Flowsheet Panel (Live Two-Way Reactive & Range Color Highlighted) */}
          <div id="inline-lab-flowsheet" className="patient-flowsheet-body" style={{ display: flowsheetOpen ? 'block' : 'none' }}>
            <div className="flowsheet-grid-3">
              {/* 1. Electrolytes & Renal (Chem-8) */}
              <div className="flowsheet-panel flowsheet-panel-blue">
                <div className="flowsheet-panel-title">
                  <span className="u-blue">1. Electrolytes & Renal</span>
                  {' '}
                  <span className="panel-tag">Chem-8</span>
                </div>
                <div className="flowsheet-fields-grid">
                  <div className="fs-field">
                    <label htmlFor="fs-na">Na⁺ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-na" className={clsWithLab("fs-input", "fs-na")} value={fields[fieldKey("fs-na")] ?? ""} step="0.5" onChange={(e) => setField("fs-na", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-k">K⁺ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-k" className={clsWithLab("fs-input", "fs-k")} value={fields[fieldKey("fs-k")] ?? ""} step="0.1" onChange={(e) => setField("fs-k", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-cl">Cl⁻ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-cl" className={clsWithLab("fs-input", "fs-cl")} value={fields[fieldKey("fs-cl")] ?? ""} step="0.5" onChange={(e) => setField("fs-cl", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-hco3">HCO₃⁻ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-hco3" className={clsWithLab("fs-input", "fs-hco3")} value={fields[fieldKey("fs-hco3")] ?? ""} step="0.5" onChange={(e) => setField("fs-hco3", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-bun">BUN (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-bun" className={clsWithLab("fs-input", "fs-bun")} value={fields[fieldKey("fs-bun")] ?? ""} step="1" onChange={(e) => setField("fs-bun", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-cr">Cr (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-cr" className={clsWithLab("fs-input", "fs-cr")} value={fields[fieldKey("fs-cr")] ?? ""} step="0.1" onChange={(e) => setField("fs-cr", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-glu">Glucose (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-glu" className={clsWithLab("fs-input", "fs-glu")} value={fields[fieldKey("fs-glu")] ?? ""} step="1" onChange={(e) => setField("fs-glu", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-egfr">eGFR (mL/min)</label>
                    {' '}
                    <input type="number" id="fs-egfr" className={clsWithLab("fs-input", "fs-egfr")} value={fields[fieldKey("fs-egfr")] ?? ""} step="1" onChange={(e) => setField("fs-egfr", e.target.value)} />
                  </div>
                </div>
              </div>
              {/* 2. Minerals & Blood Gas (ABG/VBG) */}
              <div className="flowsheet-panel flowsheet-panel-purple">
                <div className="flowsheet-panel-title">
                  <span className="u-purple">2. Minerals & Blood Gas</span>
                  {' '}
                  <span className="panel-tag">ABG / VBG</span>
                </div>
                <div className="flowsheet-fields-grid">
                  <div className="fs-field">
                    <label htmlFor="fs-ica" title="Direct Ionized Calcium">iCa²⁺ (mmol/L)</label>
                    {' '}
                    <input type="number" id="fs-ica" className={clsWithLab("fs-input", "fs-ica")} value={fields[fieldKey("fs-ica")] ?? ""} step="0.01" onChange={(e) => setField("fs-ica", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-total-ca">Total Ca (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-total-ca" className={clsWithLab("fs-input", "fs-total-ca")} value={fields[fieldKey("fs-total-ca")] ?? ""} step="0.1" onChange={(e) => setField("fs-total-ca", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-alb">Albumin (g/dL)</label>
                    {' '}
                    <input type="number" id="fs-alb" className={clsWithLab("fs-input", "fs-alb")} value={fields[fieldKey("fs-alb")] ?? ""} step="0.1" onChange={(e) => setField("fs-alb", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-mg">Mg²⁺ (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-mg" className={clsWithLab("fs-input", "fs-mg")} value={fields[fieldKey("fs-mg")] ?? ""} step="0.1" onChange={(e) => setField("fs-mg", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-po4">PO₄³⁻ (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-po4" className={clsWithLab("fs-input", "fs-po4")} value={fields[fieldKey("fs-po4")] ?? ""} step="0.1" onChange={(e) => setField("fs-po4", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-ph">Blood pH</label>
                    {' '}
                    <input type="number" id="fs-ph" className={clsWithLab("fs-input", "fs-ph")} value={fields[fieldKey("fs-ph")] ?? ""} step="0.01" onChange={(e) => setField("fs-ph", e.target.value)} />
                  </div>
                  <div className="fs-field" style={{ gridColumn: "span 2" }}>
                    <label htmlFor="fs-pco2">Blood pCO₂ (mmHg)</label>
                    {' '}
                    <input type="number" id="fs-pco2" className={clsWithLab("fs-input", "fs-pco2")} value={fields[fieldKey("fs-pco2")] ?? ""} step="1" onChange={(e) => setField("fs-pco2", e.target.value)} />
                  </div>
                </div>
              </div>
              {/* 3. Osmolality & Urinalysis Profile */}
              <details className="flowsheet-panel flowsheet-panel-emerald">
                <summary className="flowsheet-panel-title" style={{ cursor: "pointer", listStyle: "none" }}>
                  <span style={{ color: "var(--signal-emerald)" }}>3. Osmolality & Urine</span>
                  {' '}
                  <span className="panel-tag">Excretion ▾</span>
                </summary>
                <div className="flowsheet-fields-grid">
                  <div className="fs-field">
                    <label htmlFor="fs-osm">Serum Osm</label>
                    {' '}
                    <input type="number" id="fs-osm" className={clsWithLab("fs-input", "fs-osm")} value={fields[fieldKey("fs-osm")] ?? ""} onChange={(e) => setField("fs-osm", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-ethanol">Ethanol</label>
                    {' '}
                    <input type="number" id="fs-ethanol" className={clsWithLab("fs-input", "fs-ethanol")} value={fields[fieldKey("fs-ethanol")] ?? ""} onChange={(e) => setField("fs-ethanol", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-na">Urine Na⁺</label>
                    {' '}
                    <input type="number" id="fs-u-na" className={clsWithLab("fs-input", "fs-u-na")} value={fields[fieldKey("fs-u-na")] ?? ""} onChange={(e) => setField("fs-u-na", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-k">Urine K⁺</label>
                    {' '}
                    <input type="number" id="fs-u-k" className={clsWithLab("fs-input", "fs-u-k")} value={fields[fieldKey("fs-u-k")] ?? ""} onChange={(e) => setField("fs-u-k", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-cl">Urine Cl⁻</label>
                    {' '}
                    <input type="number" id="fs-u-cl" className={clsWithLab("fs-input", "fs-u-cl")} value={fields[fieldKey("fs-u-cl")] ?? ""} onChange={(e) => setField("fs-u-cl", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-ph">Urine pH</label>
                    {' '}
                    <input type="number" step="0.1" id="fs-u-ph" className={clsWithLab("fs-input", "fs-u-ph")} value={fields[fieldKey("fs-u-ph")] ?? ""} onChange={(e) => setField("fs-u-ph", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-cr">Urine Cr</label>
                    {' '}
                    <input type="number" id="fs-u-cr" className={clsWithLab("fs-input", "fs-u-cr")} value={fields[fieldKey("fs-u-cr")] ?? ""} onChange={(e) => setField("fs-u-cr", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-urea">Urine Urea</label>
                    {' '}
                    <input type="number" id="fs-u-urea" className={clsWithLab("fs-input", "fs-u-urea")} value={fields[fieldKey("fs-u-urea")] ?? ""} onChange={(e) => setField("fs-u-urea", e.target.value)} />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-urate">Urine Urate</label>
                    {' '}
                    <input type="number" id="fs-u-urate" className={clsWithLab("fs-input", "fs-u-urate")} value={fields[fieldKey("fs-u-urate")] ?? ""} onChange={(e) => setField("fs-u-urate", e.target.value)} />
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
        {/* ══ Compact Live KPI & Quick Copy Strip ══ */}
        <aside className="el-wb-aside no-print" aria-label="Live telemetry and active alerts">
          <div className="el-live-card">
            <div className="el-live-head">
              <span className="el-live-title">Live Summary</span>
              <InfoPopoverTrigger
                targetId="el-guidelines-pop"
                ariaLabel="Electrolyte & Acid-Base Evidence & Guidelines"
                title="Clinical Evidence & KDIGO/IFCC 2026"
              />
            </div>
            <div className="el-live-kpis">
              {(() => {
                const corrNaVal = v.corrNaHillier !== '--' ? parseFloat(v.corrNaHillier) : null;
                const fwdVal = v.fwdLitersText !== '--' ? parseFloat(v.fwdLitersText) : null;
                const agVal = v.gapCorrText !== '--' ? parseFloat(v.gapCorrText) : null;
                const ogVal = v.osmGapText !== '--' ? parseFloat(v.osmGapText) : null;
                const naTier = v.naContraShow || (corrNaVal !== null && (corrNaVal < 125 || corrNaVal >= 155))
                  ? ' is-danger'
                  : (corrNaVal !== null && (corrNaVal < 135 || corrNaVal > 145) ? ' is-warn' : '');
                const fwdTier = fwdVal !== null && fwdVal >= 4
                  ? ' is-danger'
                  : (fwdVal !== null && fwdVal > 0 ? ' is-warn' : '');
                const agTier = agVal !== null && agVal >= 20
                  ? ' is-danger'
                  : (agVal !== null && agVal > 10 ? ' is-warn' : '');
                const ogTier = ogVal !== null && ogVal >= 20
                  ? ' is-danger'
                  : (ogVal !== null && ogVal > 10 ? ' is-warn' : '');
                return (
                  <>
                    <div className={`el-live-kpi is-accent${naTier}`}>
                      <span className="el-live-kpi-label">Corrected Na⁺</span>
                      <strong className="el-live-kpi-val">{v.corrNaHillier}</strong>
                    </div>
                    <div className={`el-live-kpi${fwdTier}`}>
                      <span className="el-live-kpi-label">Free Water Def.</span>
                      <strong className="el-live-kpi-val">{v.fwdLitersText}</strong>
                    </div>
                    <div className={`el-live-kpi${agTier}`}>
                      <span className="el-live-kpi-label">Anion Gap (Corr)</span>
                      <strong className="el-live-kpi-val">{v.gapCorrText}</strong>
                    </div>
                    <div className={`el-live-kpi${ogTier}`}>
                      <span className="el-live-kpi-label">Osmolar Gap</span>
                      <strong className="el-live-kpi-val">{v.osmGapText}</strong>
                    </div>
                  </>
                );
              })()}
            </div>
            <div className="el-live-rows">
              <div className="el-live-row">
                <span>TBW</span>
                <strong>{v.tbwText}</strong>
              </div>
              <div className="el-live-row">
                <span>Renal Tier</span>
                <strong style={{ color: v.renalTierColor }}>{v.renalTierText}</strong>
              </div>
              <div className="el-live-row">
                <span>Albumin</span>
                <strong style={{ color: v.albStatusColor }}>{v.albStatusText}</strong>
              </div>
              <div className="el-live-row">
                <span>HCO₃⁻ Deficit</span>
                <strong>{v.bicarbTotalText}</strong>
              </div>
            </div>
            {v.naContraShow && (
              <div className="el-live-alert" role="alert">
                <strong>Sodium Alert:</strong> {v.isPseudoHyponatremia ? 'Pseudohyponatremia / hyperglycemia shift' : 'Sodium correction / 3% saline for hyponatremia contraindicated'}
              </div>
            )}
            {v.kHypoContraShow && (
              <div className="el-live-alert" role="alert">
                <strong>Potassium Alert:</strong> K⁺ {'<'} 3.5 mEq/L — insulin/salbutamol contraindicated
              </div>
            )}
            <div className="el-live-actions">
              <button type="button" id="btn-gen-note" className="btn btn-primary" onClick={generateHisNote}>Generate HIS Note</button>
              <button type="button" id="btn-print" className="btn btn-secondary" onClick={printWorksheet}>Print</button>
              <button type="button" id="btn-reset" className="btn btn-secondary" onClick={resetAll}>↺ Reset</button>
              <button type="button" id="el-guidelines-btn" className="btn btn-secondary no-print" popoverTarget="el-guidelines-pop" aria-haspopup="dialog">Guidelines</button>
            </div>
          </div>
        </aside>
        {/* ══ Accessible Navigation Tabs (Segmented Control) ══ */}
        <div className="tab-bar-container">
          <div className="tab-bar" role="tablist" aria-label="Electrolyte and Acid-Base Disorder Modules">
            <button type="button" role="tab" aria-selected={activeTab === 'tab-sodium' ? 'true' : 'false'} aria-controls="tab-sodium" id="tab-btn-sodium" className={'tab-btn' + (activeTab === 'tab-sodium' ? ' active' : '') + (tabAbnormal.na ? ' is-abnormal' : '')} data-tab="tab-sodium" onClick={() => switchTab('tab-sodium')}>
              Sodium (Na⁺){tabAbnormal.na && <span className="tab-abn-dot" aria-label="abnormal" />}
            </button>
            {' '}
            <button type="button" role="tab" aria-selected={activeTab === 'tab-potassium' ? 'true' : 'false'} aria-controls="tab-potassium" id="tab-btn-potassium" className={'tab-btn' + (activeTab === 'tab-potassium' ? ' active' : '') + (tabAbnormal.k ? ' is-abnormal' : '')} data-tab="tab-potassium" onClick={() => switchTab('tab-potassium')}>
              Potassium (K⁺){tabAbnormal.k && <span className="tab-abn-dot" aria-label="abnormal" />}
            </button>
            {' '}
            <button type="button" role="tab" aria-selected={activeTab === 'tab-acidosis' ? 'true' : 'false'} aria-controls="tab-acidosis" id="tab-btn-acidosis" className={'tab-btn' + (activeTab === 'tab-acidosis' ? ' active' : '') + (tabAbnormal.acid ? ' is-abnormal' : '')} data-tab="tab-acidosis" onClick={() => switchTab('tab-acidosis')}>
              Metabolic Acidosis{tabAbnormal.acid && <span className="tab-abn-dot" aria-label="abnormal" />}
            </button>
            {' '}
            <button type="button" role="tab" aria-selected={activeTab === 'tab-minerals' ? 'true' : 'false'} aria-controls="tab-minerals" id="tab-btn-minerals" className={'tab-btn' + (activeTab === 'tab-minerals' ? ' active' : '') + (tabAbnormal.minerals ? ' is-abnormal' : '')} data-tab="tab-minerals" onClick={() => switchTab('tab-minerals')}>
              Calcium, Mg & PO₄{tabAbnormal.minerals && <span className="tab-abn-dot" aria-label="abnormal" />}
            </button>
            {' '}
            <button type="button" role="tab" aria-selected={activeTab === 'tab-gaps' ? 'true' : 'false'} aria-controls="tab-gaps" id="tab-btn-gaps" className={'tab-btn' + (activeTab === 'tab-gaps' ? ' active' : '') + (tabAbnormal.gap ? ' is-abnormal' : '')} data-tab="tab-gaps" onClick={() => switchTab('tab-gaps')}>
              Gaps & Excretions{tabAbnormal.gap && <span className="tab-abn-dot" aria-label="abnormal" />}
            </button>
            {' '}
            <button type="button" role="tab" aria-selected={activeTab === 'tab-workup' ? 'true' : 'false'} aria-controls="tab-workup" id="tab-btn-workup" className={'tab-btn' + (activeTab === 'tab-workup' ? ' active' : '')} data-tab="tab-workup" onClick={() => switchTab('tab-workup')}>Diagnostic Work-up</button>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 1: SODIUM (Na+)
      ════════════════════════════════════════ */}
        <div id="tab-sodium" role="tabpanel" aria-labelledby="tab-btn-sodium" className={'tab-panel' + (activeTab === 'tab-sodium' ? ' active' : '')}>
          {/* 🔵 PART A: HYPONATREMIA MANAGEMENT */}
          <h2 className="partition-header partition-hypo">
            <span>{"Part A: Hyponatremia management (Na⁺ < 135 mEq/L)"}</span>
            {' '}
            <span style={{ fontSize: "var(--el-fs-11, 11px)", fontWeight: "600" }}>2026 ESE / ERBP Guidelines</span>
          </h2>
          {/* Hyperglycemia Sodium Correction */}
          <div className="card" style={{ marginBottom: "16px" }}>
            <h3 className="card-header">
              <span>1. Hyperglycemia-Corrected Sodium (Pseudohyponatremia from Glucose Shift)</span>
              {' '}
              <span className="u-small">Hillier & Katz Models</span>
            </h3>
            <div className="grid-2">
              <div className="input-group">
                <label htmlFor="na-measured">Measured Serum Na⁺ (mEq/L)</label>
                {' '}
                <input type="number" id="na-measured" className={clsWithLab("input-control-sm", "na-measured")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("na-measured")] ?? ""} step="0.5" onChange={(e) => setField("na-measured", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="110" onClick={() => setField("na-measured", "110")}>110</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="115" onClick={() => setField("na-measured", "115")}>115</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="120" onClick={() => setField("na-measured", "120")}>120</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="125" onClick={() => setField("na-measured", "125")}>125</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="130" onClick={() => setField("na-measured", "130")}>130</button>
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="na-glucose">Serum Glucose (mg/dL)</label>
                {' '}
                <input type="number" id="na-glucose" className={clsWithLab("input-control-sm", "na-glucose")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("na-glucose")] ?? ""} step="1" onChange={(e) => setField("na-glucose", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="100" onClick={() => setField("na-glucose", "100")}>100</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="250" onClick={() => setField("na-glucose", "250")}>250</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="450" onClick={() => setField("na-glucose", "450")}>450</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="650" onClick={() => setField("na-glucose", "650")}>650</button>
                </div>
              </div>
            </div>
            <div className="card-sub" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <span style={{ fontSize: "var(--el-fs-12, 12px)", fontWeight: "700", color: "var(--graphite)" }}>Corrected Na⁺ (Hillier 2.4/2.0 factor):</span>
                {' '}
                <span id="disp-corr-na-hillier" style={{ fontFamily: "var(--font-mono)", fontSize: "1.3rem", fontWeight: "700", color: "var(--signal-orange)", marginLeft: "8px" }}>{v.corrNaHillier}</span>
                {' '}
                <span style={{ fontSize: "var(--el-fs-12, 12px)", color: "var(--graphite)" }}>mEq/L</span>
              </div>
              <div style={{ fontSize: "var(--el-fs-12, 12px)", color: "var(--graphite)" }}>
                Katz (1.6 factor):{' '}
                <strong id="disp-corr-na-katz">{v.corrNaKatz}</strong>
                {' '}mEq/L
              </div>
            </div>
          </div>
          <div id="na-hyper-contraindicated-alert" className="alert-box alert-danger" style={{ display: v.naContraShow ? "flex" : "none", marginBottom: "14px" }}>
            {v.isPseudoHyponatremia ? (
              <span>
                <strong>CONTRAINDICATION ALERT (Hyperglycemia-corrected Sodium):</strong>
                {' '}Patient’s measured Na⁺ is{' '}
                <strong id="disp-na-contra-val">{v.measNa ?? '--'}</strong>
                {' '}mEq/L, but glucose-corrected Na⁺ (Hillier) is{' '}
                <strong>{v.corrNaHillier}</strong>
                {' '}mEq/L (≥ 135 mEq/L): the low measured Na⁺ is a hyperglycemic osmotic shift.{' '}
                <strong>Hypertonic Saline (3% NaCl) bolus and sodium-raising infusions are STRICTLY CONTRAINDICATED</strong>
                {' '}— treat the hyperglycemia (insulin + isotonic saline per DKA/HHS protocol).
              </span>
            ) : (
              <span>
                <strong>CONTRAINDICATION ALERT (Hypernatremia / Normonatremia):</strong>
                {' '}Patient’s measured Na⁺ is{' '}
                <strong id="disp-na-contra-val">{v.measNa ?? '--'}</strong>
                {' '}mEq/L (≥ 135 mEq/L).{' '}
                <strong>Hypertonic Saline (3% NaCl) bolus and sodium-raising infusions are STRICTLY CONTRAINDICATED</strong>
                {' '}(will worsen hyperosmolality and risk cerebral demyelination/hemorrhage). Please use{' '}
                <strong>PART B below</strong>
                {' '}for Hypernatremia Free Water Deficit (FWD) management.
              </span>
            )}
          </div>
          <div className="grid-2">
            {/* Acute Severe Hyponatremia Bolus */}
            <div className="card">
              <h3 className="card-header u-red">
                <span>Severe Symptomatic Hyponatremia (Herniation / Seizures / Coma)</span>
              </h3>
              <div className="alert-box alert-danger">
                <span>
                  <strong>2026 Consensus Protocol:</strong>
                  {' '}{"For active seizures, coma, GCS < 8, or signs of herniation:"}{' '}
                  <strong>DO NOT use slow infusion formulas</strong>
                  . Give fixed 3% NaCl bolus to raise Na⁺ acutely by +4 to +6 mEq/L, then stop immediately.
                </span>
              </div>
              <div className="stat-banner" style={{ background: "var(--clin-danger-deep)" }}>
                <div>
                  <div className="stat-label">Initial 3% NaCl Bolus</div>
                  <div id="disp-3pct-bolus-subtitle" style={{ fontSize: "var(--el-fs-12, 12px)", color: "var(--clin-danger-tint)" }}>{v.bolusSubtitle}</div>
                </div>
                <div id="disp-3pct-bolus" className="stat-value" style={{ color: v.bolusColor }}>{v.bolusText}</div>
              </div>
              <ul style={{ fontSize: "var(--el-fs-12, 12px)", color: "var(--ink)", paddingLeft: "18px", margin: "8px 0", lineHeight: "1.45" }}>
                <li>Recheck serum Na⁺ 20 minutes post-infusion.</li>
                <li>Repeat up to 2 times (total 3 boluses) if severe neurological symptoms persist.</li>
                <li>
                  Target acute increase:{' '}
                  <strong>+4 to +6 mEq/L</strong>
                  .
                </li>
                <li>
                  <strong>24-Hour Safety Ceiling:</strong>
                  {' '}Maximum{' '}
                  <strong>8 mEq/L in 24 hours</strong>
                  {' '}{"(4-6 mEq/L if high ODS risk: cirrhosis, malnutrition, alcoholism, Na < 105)."}
                </li>
              </ul>
            </div>
            {/* Adrogue-Madias Calculator for Chronic/Non-Severe */}
            <div className="card">
              <h3 className="card-header">
                <span>Adrogué-Madias Formula (Slow Infusion Planning)</span>
              </h3>
              <div className="input-group u-mb10">
                <label htmlFor="na-fluid-choice">Select IV Solution</label>
                <select id="na-fluid-choice" className="input-control-sm" style={{ height: "38px", width: "100%" }} value={fields["na-fluid-choice"]} onChange={(e) => setField("na-fluid-choice", e.target.value)}>
                  <option value="nacl_3">3% NaCl (Hypertonic) — 513 mEq/L</option>
                  <option value="nacl_09">0.9% NaCl (Normal Saline) — 154 mEq/L</option>
                  <option value="lr">Lactated Ringer’s — 130 mEq/L</option>
                  <option value="nacl_045">0.45% NaCl — 77 mEq/L (Caution: Hypotonic)</option>
                  <option value="d5w">5% Dextrose in Water (D5W) — 0 mEq/L (Contraindicated in Hyponatremia)</option>
                </select>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="na-target-delta">Target Na⁺ Rise in 24h (mEq/L)</label>
                <div className="slider-row">
                  <input aria-label="Target sodium correction slider" type="range" id="na-target-slider" className={clsWithLab("slider-control", "na-target-slider")} min="2" max="10" value={fields[fieldKey("na-target-slider")] ?? ""} step="1" onChange={(e) => setField("na-target-slider", e.target.value)} />
                  {' '}
                  <input type="number" id="na-target-delta" className={clsWithLab("input-control-sm", "na-target-delta")} value={fields[fieldKey("na-target-delta")] ?? ""} min="2" max="10" style={{ width: "70px", height: "36px" }} onChange={(e) => setField("na-target-delta", e.target.value)} />
                </div>
                {v.naOdsWarning && (
                  <div id="na-ods-warning" className="alert-box alert-danger" style={{ marginTop: "6px" }}>
                    <span><strong>{v.naOdsWarning}</strong></span>
                  </div>
                )}
              </div>
              <div id="na-fluid-alert" className="alert-box alert-warning" style={{ display: v.naFluidAlertShow ? "flex" : "none", marginBottom: "8px" }}>
                <span>
                  Selected fluid is hypotonic relative to serum sodium and will lower Na⁺ further. Use hypertonic 3% NaCl or 0.9% NaCl for hyponatremia.
                </span>
              </div>
              <div className="stat-banner">
                <div>
                  <div className="stat-label">Expected ΔNa⁺ per 1L Fluid</div>
                  <div className="stat-label" style={{ fontSize: "var(--el-fs-10, 10px)", color: "var(--color-on-dark)" }}>(Infusate Na - Serum Na) / (TBW + 1)</div>
                </div>
                <div id="disp-delta-na-liter" className="stat-value">{v.deltaNaLiterText}</div>
              </div>
              <div className="card-sub u-row">
                <span style={{ fontSize: "var(--el-fs-12, 12px)", fontWeight: "700" }}>Calculated Infusion Rate:</span>
                {' '}
                <span id="disp-adrogue-rate" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", fontSize: "1.15rem", color: v.adrogueRateColor }}>{v.adrogueRateText}</span>
              </div>
            </div>
          </div>
          {/* 🔴 PART B: HYPERNATREMIA MANAGEMENT */}
          <h2 className="partition-header partition-hyper" style={{ marginTop: "24px" }}>
            <span>{"Part B: Hypernatremia management (Na⁺ > 145 mEq/L)"}</span>
          </h2>
          <div className="card">
            <h3 className="card-header">
              <span>Hypernatremia & Free Water Deficit (FWD)</span>
              {' '}
              <span className="u-small">Target Na⁺: 140 mEq/L</span>
            </h3>
            <div className="grid-2">
              <div className="input-group">
                <label htmlFor="hyperna-val">Current Serum Na⁺ (mEq/L)</label>
                {' '}
                <input type="number" id="hyperna-val" className={clsWithLab("input-control-sm", "hyperna-val")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("hyperna-val")] ?? ""} min="141" max="190" onChange={(e) => setField("hyperna-val", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="150" onClick={() => setField("hyperna-val", "150")}>150</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="155" onClick={() => setField("hyperna-val", "155")}>155</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="160" onClick={() => setField("hyperna-val", "160")}>160</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="170" onClick={() => setField("hyperna-val", "170")}>170</button>
                </div>
              </div>
              <div>
                <div className="stat-banner" style={{ background: "var(--color-accent)" }}>
                  <div>
                    <div className="stat-label">Total Free Water Deficit</div>
                    <div style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-on-dark)" }}>TBW × [(Na / 140) - 1]</div>
                  </div>
                  <div id="disp-fwd-liters" className="stat-value" style={{ color: "var(--color-on-dark)" }}>{v.fwdLitersText}</div>
                </div>
              </div>
            </div>
            <div className="el-inline-ceiling">
              <span>
                <strong>Safe Ceiling:</strong> ≤ 10 mEq/L/24h, Initial D5W:{' '}
                <strong id="disp-fwd-d5w-rate">{v.fwdD5wRateText}</strong>
              </span>
              <InfoPopoverTrigger
                targetId="el-hyperna-pop"
                ariaLabel="Hypernatremia correction ceiling details"
                title="Safe Correction Ceiling & Enteral Water"
              />
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 2: POTASSIUM (K+)
      ════════════════════════════════════════ */}
        <div id="tab-potassium" role="tabpanel" aria-labelledby="tab-btn-potassium" className={'tab-panel' + (activeTab === 'tab-potassium' ? ' active' : '')}>
          {/* 🔴 PART A: HYPERKALEMIA PROTOCOL */}
          <h2 className="partition-header partition-hyper">
            <span>{"Part A: Hyperkalemia management (K⁺ > 5.0 mEq/L)"}</span>
          </h2>
          <div id="k-hypo-contraindicated-alert" className="alert-box alert-danger" style={{ display: v.kHypoContraShow ? "flex" : "none", marginBottom: "14px" }}>
            <span>
              <strong>CONTRAINDICATION ALERT (Hypokalemia):</strong>
              {' '}Patient’s serum K⁺ is{' '}
              <strong id="disp-k-contra-val">{v.hypok ?? '--'}</strong>
              {' '}{"mEq/L (< 3.5 mEq/L)."}{' '}
              <strong>Insulin, Salbutamol, and Potassium-lowering agents are STRICTLY CONTRAINDICATED</strong>
              {' '}(will drive potassium lower and precipitate fatal arrhythmias or cardiac arrest). Please follow{' '}
              <strong>PART B below</strong>
              {' '}for Potassium repletion.
            </span>
          </div>
          {/* Emergency Protocol */}
          <div className="card" style={{ borderLeft: "4px solid var(--signal-red)", marginBottom: "16px" }}>
            <h3 className="card-header u-red">
              <span>1. Emergency Hyperkalemia Protocol ("C-BIG-K-Drop") — K⁺ ≥ 6.5 or ECG Changes</span>
              <InfoPopoverTrigger
                targetId="el-k-stoneheart-pop"
                ariaLabel="IV Calcium safety note (Digoxin)"
                title="2026 Toxicology Recheck: Stone Heart Debunked"
              />
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: "12px", marginTop: "10px" }}>
              {/* Step 1 */}
              <div className="card-sub u-edge-danger">
                <strong style={{ color: "var(--clin-danger)", fontSize: "var(--el-fs-12, 12px)" }}>1. Membrane Stabilization (Immediate)</strong>
                <ul className="u-line u-list">
                  <li>
                    <strong>10% Calcium Gluconate 10-20 mL IV</strong>
                    {' '}over 2-5 min (or 10% Calcium Chloride 5-10 mL central/arrest). Onset: 1-3 min, duration: 30-60 min.
                  </li>
                </ul>
              </div>
              {/* Step 2 */}
              <div className="card-sub" style={{ borderLeft: "3px solid var(--color-accent-mid)" }}>
                <strong style={{ color: "var(--color-accent-mid)", fontSize: "var(--el-fs-12, 12px)" }}>2. Intracellular Shifting (Rapid)</strong>
                <ul className="u-line u-list">
                  <li>
                    <strong>Regular Insulin 10 units IV + D50W 50 mL (25g)</strong>
                    {' '}over 5 min. If pre-treatment glucose &lt; 126 mg/dL (7 mmol/L): follow with{' '}
                    <strong>10% glucose 50 mL/hr for 5 hr</strong>; capillary glucose at 15, 30, 60, 90, 120 min, then hourly for 6 hr (RCUK 2025).
                  </li>
                  <li>
                    <strong>Salbutamol 10-20 mg</strong>
                    {' '}nebulized.
                  </li>
                  <li>
                    <strong>7.5% NaHCO₃ 50-100 mL (44.6-89.2 mEq)</strong>
                    {' '}[TH] or{' '}
                    <strong>8.4% NaHCO₃ 50-100 mEq</strong>
                    {' '}{"(if pH < 7.20)."}
                  </li>
                </ul>
              </div>
              {/* Step 3 */}
              <div className="card-sub" style={{ borderLeft: "3px solid var(--clin-ok-fill)" }}>
                <strong style={{ color: "var(--clin-ok)", fontSize: "var(--el-fs-12, 12px)" }}>3. Elimination (Definitive)</strong>
                <ul className="u-line u-list">
                  <li>
                    <strong>Furosemide 40-80 mg IV</strong>
                    .
                  </li>
                  <li>
                    <strong>Lokelma (SZC) 10g PO</strong>
                    {' '}TID (Avoid Kayexalate/SPS due to colonic necrosis).
                  </li>
                  <li>
                    <strong>Emergent Hemodialysis</strong>
                    {' '}if refractory.
                  </li>
                </ul>
              </div>
            </div>
          </div>
          {/* General / Non-Emergent Hyperkalemia Card */}
          <div className="card" style={{ marginBottom: "20px" }}>
            <h3 className="card-header">
              <span>2. General / Non-Emergent Hyperkalemia Management (K⁺ 5.5 - 6.4 mEq/L without ECG changes — from K⁺ 6.0 also give Regular Insulin 10 U IV + D50W 50 mL, RCUK 2025)</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "10px", fontSize: "var(--el-fs-12, 12px)" }}>
              <div className="card-sub">
                <strong>1. Stop Offending Agents:</strong>
                <br />
                Discontinue ACEi, ARB, MRA (Spironolactone), NSAIDs, Trimethoprim, Calcineurin inhibitors, and K⁺ supplements.
              </div>
              <div className="card-sub">
                <strong>2. Dietary & Glycemic Control:</strong>
                <br />
                {"Strict low-K⁺ diet (< 2-3 g/day). Administer subcutaneous insulin if patient is hyperglycemic."}
              </div>
              <div className="card-sub">
                <strong>3. Kaliuretic Diuretics:</strong>
                <br />
                <strong>Furosemide 40 - 80 mg PO/IV</strong>
                {' '}to enhance renal potassium excretion (ensure adequate volume status).
              </div>
              <div className="card-sub">
                <strong>4. Novel K⁺ Binders:</strong>
                <br />
                <strong>Sodium Zirconium Cyclosilicate (Lokelma / SZC) 10g PO TID</strong>
                {' '}for 24-48h, then 5-10g daily.{' '}
                <em>Avoid SPS.</em>
              </div>
            </div>
          </div>
          {/* 🔵 PART B: HYPOKALEMIA MANAGEMENT */}
          <h2 className="partition-header partition-hypo">
            <span>{"Part B: Hypokalemia management & IV drip calculator (K⁺ < 3.5 mEq/L)"}</span>
          </h2>
          <div className="grid-2">
            {/* Hypokalemia Deficit & ROMK Lock */}
            <div className="card">
              <h3 className="card-header">
                <span>Hypokalemia Deficit & The ROMK Magnesium Gate</span>
              </h3>
              <div className="input-group u-mb10">
                <label htmlFor="hypok-val">Serum K⁺ (mEq/L)</label>
                {' '}
                <input type="number" id="hypok-val" className={clsWithLab("input-control-sm", "hypok-val")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("hypok-val")] ?? ""} step="0.1" min="1.0" max="10.0" onChange={(e) => setField("hypok-val", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="2.0" onClick={() => setField("hypok-val", "2.0")}>2.0</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="2.5" onClick={() => setField("hypok-val", "2.5")}>2.5</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="2.8" onClick={() => setField("hypok-val", "2.8")}>2.8</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="3.2" onClick={() => setField("hypok-val", "3.2")}>3.2</button>
                </div>
              </div>
              <div className="stat-banner">
                <div>
                  <div className="stat-label">Estimated Total Body Deficit</div>
                  <div id="disp-hypok-severity" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-on-dark)" }} dangerouslySetInnerHTML={{ __html: v.hypokSeverityHtml }} />
                </div>
                <div id="disp-hypok-deficit" className="stat-value">{v.hypokDeficitText}</div>
              </div>
              <div className="alert-box alert-warning">
                <span>
                  <strong>The ROMK Lock:</strong>
                  {' '}Hypomagnesemia disables the ATP-dependent block on ROMK channels, causing uncontrolled renal K⁺ wasting.{' '}
                  <strong>Always check and correct Mg²⁺ concurrently!</strong>
                </span>
              </div>
            </div>
            {/* IV Drip Auto-Generator with Route Switch */}
            <div className="card">
              <h3 className="card-header">
                <span>IV Potassium Drip Auto-Generator</span>
              </h3>
              {/* Explicit Route Switch */}
              <div className="input-group u-mb10">
                <label>Administration Route</label>
                <div className="radio-group">
                  <label className="radio-label">
                    {' '}
                    <input type="radio" name="k-iv-route" value="peripheral" checked={fields['k-iv-route'] === 'peripheral'} onChange={() => setField('k-iv-route', 'peripheral')} />
                    {' '}
                    <span>Peripheral IV (Max 40 mEq/L, 10-20 mEq/hr)</span>
                    {' '}
                  </label>
                  {' '}
                  <label className="radio-label">
                    {' '}
                    <input type="radio" name="k-iv-route" value="central" checked={fields['k-iv-route'] === 'central'} onChange={() => setField('k-iv-route', 'central')} />
                    {' '}
                    <span>Central Line / CVC (Max 100 mEq/L, 20-40 mEq/hr)</span>
                    {' '}
                  </label>
                </div>
              </div>
              <div className="grid-2 u-mb8">
                <div className="input-group">
                  <label htmlFor="k-iv-fluid">Carrier Fluid Bottle</label>
                  <select id="k-iv-fluid" className="input-control-sm" style={{ height: "38px", width: "100%" }} value={fields["k-iv-fluid"]} onChange={(e) => setField("k-iv-fluid", e.target.value)}>
                    <option value="1000_nss">0.9% NaCl (NSS) 1,000 mL</option>
                    <option value="1000_half_nss">0.45% NaCl 1,000 mL</option>
                    <option value="1000_d5w">D5W 1,000 mL</option>
                    <option value="500_nss">0.9% NaCl 500 mL</option>
                  </select>
                </div>
                <div className="input-group">
                  <label htmlFor="k-iv-meq">KCl Added to Bottle (mEq)</label>
                  <select id="k-iv-meq" className="input-control-sm" style={{ height: "38px", width: "100%" }} value={fields["k-iv-meq"]} onChange={(e) => setField("k-iv-meq", e.target.value)}>
                    <option value="20">20 mEq</option>
                    <option value="30">30 mEq</option>
                    <option value="40">40 mEq (Peripheral ceiling in 1,000 mL)</option>
                    <option value="60">60 mEq (Central line recommended)</option>
                    <option value="80">80 mEq (Central line only)</option>
                  </select>
                </div>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="k-iv-rate-input">IV Pump Infusion Rate (mL/hr)</label>
                <div className="slider-row">
                  <input aria-label="IV potassium infusion rate slider" type="range" id="k-iv-rate-slider" className={clsWithLab("slider-control", "k-iv-rate-slider")} min="20" max="250" value={fields[fieldKey("k-iv-rate-slider")] ?? ""} step="10" onChange={(e) => setField("k-iv-rate-slider", e.target.value)} />
                  {' '}
                  <input type="number" id="k-iv-rate-input" className={clsWithLab("input-control-sm", "k-iv-rate-input")} value={fields[fieldKey("k-iv-rate-input")] ?? ""} min="10" max="300" style={{ width: "80px", height: "36px" }} onChange={(e) => setField("k-iv-rate-input", e.target.value)} />
                </div>
              </div>
              <div className="stat-banner" style={{ background: "var(--color-accent)" }}>
                <div>
                  <div className="stat-label">Delivered K⁺ Rate & Duration</div>
                  <div id="disp-k-duration" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-paper-2)" }}>{v.kDurationText}</div>
                </div>
                <div id="disp-k-delivery-rate" className="stat-value" style={{ color: "var(--color-on-dark)" }}>{v.kDeliveryRateText}</div>
              </div>
              <div id="k-safety-alert" className={v.kAlertClass} style={{ marginTop: "6px" }} dangerouslySetInnerHTML={{ __html: v.kAlertHtml }} />
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 3: METABOLIC ACIDOSIS
      ════════════════════════════════════════ */}
        <div id="tab-acidosis" role="tabpanel" aria-labelledby="tab-btn-acidosis" className={'tab-panel' + (activeTab === 'tab-acidosis' ? ' active' : '')}>
          <h2 className="tab-panel-title">Metabolic Acidosis</h2>
          <div id="acid-alkalemia-alert" className="alert-box alert-danger" style={{ display: v.isAlkalemic ? "flex" : "none", marginBottom: "14px" }}>
            <span>
              <strong>CONTRAINDICATION ALERT (Alkalemia):</strong>
              {' '}Blood pH is{' '}
              <strong id="disp-acid-ph-val">{v.ph ?? '--'}</strong>
              {' '}{v.isToxAlkalinization ? '(> 7.55)' : '(≥ 7.45) or Serum HCO₃⁻ is '}
              {!v.isToxAlkalinization && <><strong id="disp-acid-hco3-val">{v.currHco3 !== null ? v.currHco3 : '--'}</strong>{' '}mEq/L.</>}{' '}
              <strong>Intravenous Sodium Bicarbonate is STRICTLY CONTRAINDICATED</strong>
              {' '}(will worsen metabolic alkalosis, drop ionized calcium causing tetany, trigger hypokalemia, and impair tissue oxygen delivery).
            </span>
          </div>
          <div className="grid-2">
            {/* Bicarbonate Deficit Calculator */}
            <div className="card">
              <h3 className="card-header">
                <span>Bicarbonate Deficit & Dosing Planner</span>
                {' '}
                <span className="u-small">f_VD: 0.5 (Std) / 0.8 (Severe)</span>
              </h3>
              <div className="input-group" style={{ marginBottom: "12px" }}>
                <label htmlFor="acid-formulation">Select NaHCO₃ Formulation</label>
                <select id="acid-formulation" className="input-control-sm" style={{ height: "38px", width: "100%" }} value={fields["acid-formulation"]} onChange={(e) => setField("acid-formulation", e.target.value)}>
                  <option value="75">7.5% NaHCO₃ (Thailand / GPO) — 44.6 mEq / 50 mL amp (~1,785 mOsm/L)</option>
                  <option value="84">8.4% NaHCO₃ (International Standard) — 50.0 mEq / 50 mL amp (~2,000 mOsm/L)</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="acid-hco3-curr">Current Serum HCO₃⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="acid-hco3-curr" className={clsWithLab("input-control-sm", "acid-hco3-curr")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("acid-hco3-curr")] ?? ""} step="0.5" onChange={(e) => setField("acid-hco3-curr", e.target.value)} />
                  <div className="chip-group">
                    <span className="u-hint">Presets:</span>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="6" onClick={() => setField("acid-hco3-curr", "6")}>6</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="8" onClick={() => setField("acid-hco3-curr", "8")}>8</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="12" onClick={() => setField("acid-hco3-curr", "12")}>12</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="15" onClick={() => setField("acid-hco3-curr", "15")}>15</button>
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="acid-hco3-target">Target HCO₃⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="acid-hco3-target" className={clsWithLab("input-control-sm", "acid-hco3-target")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("acid-hco3-target")] ?? ""} step="0.5" onChange={(e) => setField("acid-hco3-target", e.target.value)} />
                </div>
              </div>
              <div className="input-group u-mt10">
                <label className="radio-label" style={{ display: "inline-flex" }}>
                  {' '}
                  <input type="checkbox" id="acid-severe-switch" checked={Boolean(fields['acid-severe-switch'])} onChange={(e) => setField('acid-severe-switch', e.target.checked)} />
                  {' '}
                  <span>{"Severe Acidemia (pH < 7.10 / Intracellular buffer saturated, f_VD = 0.8)"}</span>
                  {' '}
                </label>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px" }}>
                <div>
                  <div className="stat-label">Calculated Total Body Deficit</div>
                  <div id="disp-bicarb-half" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-on-dark)" }}>{v.bicarbHalfText}</div>
                </div>
                <div id="disp-bicarb-total" className="stat-value">{v.bicarbTotalText}</div>
              </div>
              {/* Slow IV Push & Continuous Infusion Cards */}
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-amber)" }}>
                <strong style={{ fontSize: "var(--el-fs-12, 12px)", color: "var(--ink)" }}>Acute / Slow IV Push (Undiluted in Emergencies):</strong>
                <p id="disp-bicarb-push-dose" style={{ fontSize: "var(--el-fs-12, 12px)", margin: "4px 0 0", color: "var(--graphite)" }} dangerouslySetInnerHTML={{ __html: v.bicarbPushHtml }} />
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-blue)", marginTop: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
                  <strong style={{ fontSize: "var(--el-fs-12, 12px)", color: "var(--ink)" }}>Isotonic Continuous Infusion Recipe (~150 mEq/L):</strong>
                  {' '}
                  <span id="disp-bicarb-form-badge" style={{ fontSize: "var(--el-fs-11, 11px)", fontWeight: "700", color: "var(--signal-orange)" }}>{v.bicarbFormBadge}</span>
                </div>
                <p id="disp-bicarb-recipe" style={{ fontSize: "var(--el-fs-12, 12px)", margin: "4px 0 0", color: "var(--graphite)", lineHeight: "1.45" }} dangerouslySetInnerHTML={{ __html: v.bicarbRecipeHtml }} />
              </div>
            </div>
            {/* Evidence-Based Indications & BICAR-ICU Statistics */}
            <div className="card">
              <h3 className="card-header">
                <span>Evidence-Based Indication Filter & BICAR-ICU</span>
              </h3>
              <div className="input-group u-mb10">
                <label htmlFor="acid-etiology">Clinical Syndrome</label>
                <select id="acid-etiology" className="input-control-sm" style={{ height: "38px", width: "100%" }} value={fields["acid-etiology"]} onChange={(e) => setField("acid-etiology", e.target.value)}>
                  <option value="lactic_sepsis">Sepsis / Lactic Acidosis</option>
                  <option value="dka">Diabetic Ketoacidosis (DKA)</option>
                  <option value="nagma_diarrhea_rta">NAGMA (Severe Diarrhea / RTA)</option>
                  <option value="toxicology_tca">Sodium Channel Blocker / TCA Toxicity</option>
                  <option value="toxicology_salicylate">Salicylate Toxicity (Urinary Alkalinization)</option>
                  <option value="toxicology_toxic_alcohol">Toxic Alcohol (Methanol / Ethylene Glycol)</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="acid-ph">Blood pH</label>
                  {' '}
                  <input type="number" id="acid-ph" className={clsWithLab("input-control-sm", "acid-ph")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("acid-ph")] ?? ""} step="0.01" min="6.5" max="7.8" onChange={(e) => setField("acid-ph", e.target.value)} />
                  <div className="chip-group">
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="6.85" onClick={() => setField("acid-ph", "6.85")}>6.85</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="7.05" onClick={() => setField("acid-ph", "7.05")}>7.05</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="7.12" onClick={() => setField("acid-ph", "7.12")}>7.12</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="7.25" onClick={() => setField("acid-ph", "7.25")}>7.25</button>
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="acid-aki-stage">AKI Stage (KDIGO/AKIN)</label>
                  <select id="acid-aki-stage" className="input-control-sm" style={{ height: "38px", width: "100%" }} value={fields["acid-aki-stage"]} onChange={(e) => setField("acid-aki-stage", e.target.value)}>
                    <option value="">Not stated</option>
                    <option value="0">No AKI</option>
                    <option value="1">Stage 1</option>
                    <option value="2">Stage 2-3 (BICAR-ICU Stratum)</option>
                  </select>
                </div>
              </div>
              <div className="input-group" style={{ marginTop: "8px" }}>
                <label htmlFor="acid-pco2">Blood pCO₂ (mmHg, optional)</label>
                {' '}
                <input type="number" id="acid-pco2" className={clsWithLab("input-control-sm", "acid-pco2")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("acid-pco2")] ?? ""} min="10" max="120" onChange={(e) => setField("acid-pco2", e.target.value)} />
              </div>
              <div id="disp-acid-guidance" className={v.acidGuidanceClass} style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.acidGuidanceHtml }} />
              {/* Salicylate Urinary Alkalinization Dynamic Card */}
              <div id="salicylate-protocol-card" className="card-sub" style={{ display: v.salicylateShow ? "block" : "none", borderLeft: "3px solid var(--clin-neuro)", background: "var(--clin-neuro-bg)" }}>
                <strong style={{ color: "var(--clin-neuro-deep)", fontSize: "var(--el-fs-12, 12px)" }}>Salicylate Urinary Alkalinization Protocol (Aspirin Toxicity):</strong>
                <ul style={{ fontSize: "var(--el-fs-12, 12px)", margin: "4px 0 0", paddingLeft: "18px", color: "var(--clin-neuro-deep)", lineHeight: "1.45" }}>
                  <li>
                    <strong>Target:</strong>
                    {' '}Urine pH{' '}
                    <strong>7.5 - 8.0</strong>
                    {' '}(Blood pH ≤ 7.55).
                  </li>
                  <li>
                    <strong>Recipe:</strong>
                    {' '}
                    <span id="disp-salicylate-recipe">{v.salicylateRecipe}</span>
                    .
                  </li>
                  <li>
                    <strong>Calculated Infusion Rate:</strong>
                    {' '}
                    <strong id="disp-salicylate-rate">{v.salicylateRate}</strong>
                    {' '}(1.5 - 2.0 mL/kg/hr).
                  </li>
                  <li>
                    <strong>Mandatory Potassium:</strong>
                    {' '}Maintain serum K⁺ ≥ 4.0 - 4.5 mEq/L. Hypokalemia triggers renal H⁺ excretion via H⁺/K⁺ ATPase, causing paradoxical aciduria and treatment failure.
                  </li>
                  <li>
                    <strong>Hemodialysis Triggers:</strong>
                    {' '}{"Salicylate > 100 mg/dL (acute), > 60 mg/dL (chronic with AKI), altered mental status, pulmonary edema, or severe refractory acidosis."}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          {/* Emergent Dialysis Indications (AEIOU) */}
          <div className="card u-mt16">
            <h3 className="card-header u-red">
              <span>Emergent Indications for Renal Replacement Therapy (RRT / Dialysis) — "AEIOU" Criteria</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "10px", fontSize: "var(--el-fs-12, 12px)" }}>
              <div className="card-sub u-edge-danger">
                <strong>A - Acidemia:</strong>
                {' '}{"Severe metabolic acidosis (pH < 7.15 - 7.20) refractory to medical treatment."}
              </div>
              <div className="card-sub u-edge-danger">
                <strong>E - Electrolytes:</strong>
                {' '}{"Severe hyperkalemia (K⁺ > 6.5 mEq/L or ECG changes) unresponsive to shifting/binders."}
              </div>
              <div className="card-sub u-edge-danger">
                <strong>I - Ingestions:</strong>
                {' '}{"Toxic alcohols (Methanol, Ethylene glycol), Salicylate (> 100 mg/dL), Lithium, Theophylline."}
              </div>
              <div className="card-sub u-edge-danger">
                <strong>O - Overload:</strong>
                {' '}Acute pulmonary edema / severe volume overload refractory to diuretics.
              </div>
              <div className="card-sub u-edge-danger">
                <strong>U - Uremia:</strong>
                {' '}{"Uremic encephalopathy, pericarditis, pleuritis, or uremic bleeding (BUN > 100 mg/dL)."}
              </div>
            </div>
          </div>
          {/* ⚠️ 5 Critical Hazards of Bicarbonate */}
          <div className="card u-mt16">
            <h3 className="card-header" style={{ color: "var(--signal-amber)" }}>
              <span>5 Critical Hazards of IV Sodium Bicarbonate</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "10px", fontSize: "var(--el-fs-12, 12px)" }}>
              <div className="card-sub u-edge-urgent">
                <strong>1. Paradoxical CNS Acidosis</strong>
                <p className="u-note">CO₂ crosses BBB rapidly while HCO₃⁻ crosses slowly, worsening intracellular acidosis if hypoventilating.</p>
              </div>
              <div className="card-sub u-edge-urgent">
                <strong>2. Acute Severe Hypokalemia</strong>
                <p className="u-note">{"Alkalinization drives K⁺ rapidly into cells, precipitating fatal cardiac arrhythmias. Keep K⁺ > 4.0."}</p>
              </div>
              <div className="card-sub u-edge-urgent">
                <strong>3. Ionized Hypocalcemia</strong>
                <p className="u-note">
                  Higher pH increases calcium binding to albumin, sharply dropping ionized Ca²⁺ and depressing cardiac inotropy.
                </p>
              </div>
              <div className="card-sub u-edge-urgent">
                <strong>4. Hyperosmolar Overload</strong>
                <p className="u-note">7.5% (1,785 mOsm/L) and 8.4% (2,000 mOsm/L) carry heavy sodium loads; can cause pulmonary edema.</p>
              </div>
              <div className="card-sub u-edge-urgent">
                <strong>5. Impaired O₂ Delivery</strong>
                <p className="u-note">
                  Alkalemia shifts the oxyhemoglobin curve to the left (decreases P50), impairing oxygen unloading to ischemic tissues.
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 4: CALCIUM, MAGNESIUM & PHOSPHATE
      ════════════════════════════════════════ */}
        <div id="tab-minerals" role="tabpanel" aria-labelledby="tab-btn-minerals" className={'tab-panel' + (activeTab === 'tab-minerals' ? ' active' : '')}>
          <h2 className="tab-panel-title">Calcium, Mg & PO₄</h2>
          <div className="alert-box alert-danger" style={{ marginBottom: "16px" }}>
            <span>
              <strong>IFCC/IOF/EFLM 2026 & KDIGO Consensus:</strong>
              {' '}Albumin-corrected calcium (Payne formula) has a 20-40% error rate.{' '}
              <strong>Direct Ionized Calcium (iCa²⁺ via blood gas)</strong>
              {' '}is the sole reliable critical care standard.
            </span>
          </div>
          <div className="grid-3">
            {/* 1. Calcium Module Card */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-blue)" }}>
              <h3 className="card-header u-blue">
                <span>1. Calcium (Ca²⁺) Assessment</span>
              </h3>
              <div className="input-group u-mb8">
                <label htmlFor="min-ica">Direct Ionized Ca²⁺ (mmol/L) [Priority]</label>
                {' '}
                <input type="number" id="min-ica" className={clsWithLab("input-control-sm", "min-ica")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px", width: "100%" }} value={fields[fieldKey("min-ica")] ?? ""} step="0.01" onChange={(e) => setField("min-ica", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="0.80" onClick={() => setField("min-ica", "0.80")}>0.80</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="1.00" onClick={() => setField("min-ica", "1.00")}>1.00</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="1.22" onClick={() => setField("min-ica", "1.22")}>1.22</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="1.50" onClick={() => setField("min-ica", "1.50")}>1.50</button>
                </div>
              </div>
              <div className="grid-2 u-mb8">
                <div className="input-group">
                  <label htmlFor="min-total-ca">Total Calcium (mg/dL)</label>
                  {' '}
                  <input type="number" id="min-total-ca" className={clsWithLab("input-control-sm", "min-total-ca")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px", width: "100%" }} value={fields[fieldKey("min-total-ca")] ?? ""} step="0.1" onChange={(e) => setField("min-total-ca", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="min-ca-alb">Serum Albumin (g/dL)</label>
                  {' '}
                  <input type="number" id="min-ca-alb" className={clsWithLab("input-control-sm", "min-ca-alb")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px", width: "100%" }} value={fields[fieldKey("min-ca-alb")] ?? ""} step="0.1" onChange={(e) => setField("min-ca-alb", e.target.value)} />
                </div>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px", minHeight: "48px" }}>
                <div>
                  <div className="stat-label">Calcium Status</div>
                  <div id="disp-ca-status-desc" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-on-dark)" }}>{v.caDesc}</div>
                </div>
                <div id="disp-ca-status" className="stat-value" style={{ color: v.caStatusColor, fontSize: "1.15rem" }}>{v.caStatus}</div>
              </div>
              <div id="disp-ca-treatment-box" className="card-sub" style={{ fontSize: "var(--el-fs-12, 12px)" }} dangerouslySetInnerHTML={{ __html: v.caTreatHtml }} />
            </div>
            {/* 2. Magnesium Module Card */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-cyan)" }}>
              <h3 className="card-header" style={{ color: "var(--signal-cyan)" }}>
                <span>2. Magnesium (Mg²⁺) Assessment</span>
              </h3>
              <div className="input-group u-mb8">
                <label htmlFor="min-mg">Serum Mg²⁺ (mg/dL)</label>
                {' '}
                <input type="number" id="min-mg" className={clsWithLab("input-control-sm", "min-mg")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px", width: "100%" }} value={fields[fieldKey("min-mg")] ?? ""} step="0.1" onChange={(e) => setField("min-mg", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="0.8" onClick={() => setField("min-mg", "0.8")}>0.8</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="1.2" onClick={() => setField("min-mg", "1.2")}>1.2</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="1.9" onClick={() => setField("min-mg", "1.9")}>1.9</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="2.8" onClick={() => setField("min-mg", "2.8")}>2.8</button>
                </div>
              </div>
              <div className="input-group u-mb8">
                <label className="radio-label" style={{ display: "inline-flex" }}>
                  {' '}
                  <input type="checkbox" id="min-mg-arrhythmia" checked={Boolean(fields['min-mg-arrhythmia'])} onChange={(e) => setField('min-mg-arrhythmia', e.target.checked)} />
                  {' '}
                  <span>Torsades / Malignant Arrhythmia present</span>
                  {' '}
                </label>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px", background: "var(--color-accent-deep)", minHeight: "48px" }}>
                <div>
                  <div className="stat-label">Magnesium Status</div>
                  <div id="disp-mg-status-desc" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-paper-2)" }}>{v.mgDesc}</div>
                </div>
                <div id="disp-mg-status" className="stat-value" style={{ color: v.mgStatusColor, fontSize: "1.15rem" }}>{v.mgStatus}</div>
              </div>
              <div id="disp-mg-treatment-box" className="card-sub" style={{ fontSize: "var(--el-fs-12, 12px)" }} dangerouslySetInnerHTML={{ __html: v.mgTreatHtml }} />
            </div>
            {/* 3. Phosphate Module Card */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-purple)" }}>
              <h3 className="card-header u-purple">
                <span>3. Phosphate (PO₄³⁻) Assessment</span>
              </h3>
              <div className="input-group u-mb8">
                <label htmlFor="min-po4">Serum PO₄³⁻ (mg/dL)</label>
                {' '}
                <input type="number" id="min-po4" className={clsWithLab("input-control-sm", "min-po4")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px", width: "100%" }} value={fields[fieldKey("min-po4")] ?? ""} step="0.1" onChange={(e) => setField("min-po4", e.target.value)} />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="0.8" onClick={() => setField("min-po4", "0.8")}>0.8</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="1.5" onClick={() => setField("min-po4", "1.5")}>1.5</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="3.2" onClick={() => setField("min-po4", "3.2")}>3.2</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="5.8" onClick={() => setField("min-po4", "5.8")}>5.8</button>
                </div>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px", background: "var(--clin-neuro-dark)", minHeight: "48px" }}>
                <div>
                  <div className="stat-label">Phosphate Status</div>
                  <div id="disp-po4-status-desc" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--clin-neuro-tint)" }}>{v.po4Desc}</div>
                </div>
                <div id="disp-po4-status" className="stat-value" style={{ color: v.po4StatusColor, fontSize: "1.15rem" }}>{v.po4Status}</div>
              </div>
              <div id="disp-po4-treatment-box" className="card-sub" style={{ fontSize: "var(--el-fs-12, 12px)" }}>
                <div className="u-row">
                  <strong>Precipitation Gate:</strong>
                  {' '}
                  <span id="disp-ca-po4-product" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: v.caPo4ProductColor }}>{v.caPo4ProductText}</span>
                </div>
                <p id="disp-po4-guidance" style={{ margin: "4px 0 0", color: "var(--graphite)" }} dangerouslySetInnerHTML={{ __html: v.po4GuidanceHtml }} />
              </div>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 5: ACID-BASE, GAPS & EXCRETIONS
      ════════════════════════════════════════ */}
        <div id="tab-gaps" role="tabpanel" aria-labelledby="tab-btn-gaps" className={'tab-panel' + (activeTab === 'tab-gaps' ? ' active' : '')}>
          <h2 className="tab-panel-title">Gaps & Excretions</h2>
          <div className="grid-2">
            {/* Serum Anion Gap & Delta-Delta */}
            <div className="card">
              <h3 className="card-header">
                <span>Modern ISE Anion Gap & Delta-Delta Ratio</span>
              </h3>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="gap-na">Serum Na⁺ (mEq/L)</label>
                  {' '}
                  <input type="number" id="gap-na" className={clsWithLab("input-control-sm", "gap-na")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-na")] ?? ""} onChange={(e) => setField("gap-na", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-cl">Serum Cl⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="gap-cl" className={clsWithLab("input-control-sm", "gap-cl")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-cl")] ?? ""} onChange={(e) => setField("gap-cl", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-hco3">Serum HCO₃⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="gap-hco3" className={clsWithLab("input-control-sm", "gap-hco3")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-hco3")] ?? ""} onChange={(e) => setField("gap-hco3", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-alb">Serum Albumin (g/dL)</label>
                  {' '}
                  <input type="number" id="gap-alb" className={clsWithLab("input-control-sm", "gap-alb")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-alb")] ?? ""} step="0.1" onChange={(e) => setField("gap-alb", e.target.value)} />
                </div>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px" }}>
                <div>
                  <div className="stat-label">Albumin-Corrected Anion Gap</div>
                  <div id="disp-gap-interp" style={{ fontSize: "var(--el-fs-11, 11px)", color: "var(--color-on-dark)" }}>{v.gapInterpText}</div>
                </div>
                <div id="disp-gap-corr" className="stat-value">{v.gapCorrText}</div>
              </div>
              <div className="card-sub">
                <div className="u-row">
                  <strong style={{ fontSize: "var(--el-fs-12, 12px)" }}>Delta-Delta Ratio (ΔAG / ΔHCO₃):</strong>
                  {' '}
                  <span id="disp-delta-ratio" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-orange)" }}>{v.deltaRatioText}</span>
                </div>
                <p id="disp-delta-interp" style={{ fontSize: "var(--el-fs-12, 12px)", margin: "4px 0 0", color: "var(--graphite)" }}>{v.deltaInterpText}</p>
              </div>
            </div>
            {/* Osmolar Gap & Urine Gaps */}
            <div className="card">
              <h3 className="card-header">
                <span>Osmolar Gap & Urine Gaps</span>
              </h3>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="gap-meas-osm">Measured Serum Osmolality</label>
                  {' '}
                  <input type="number" id="gap-meas-osm" className={clsWithLab("input-control-sm", "gap-meas-osm")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-meas-osm")] ?? ""} onChange={(e) => setField("gap-meas-osm", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-bun">BUN (mg/dL)</label>
                  {' '}
                  <input type="number" id="gap-bun" className={clsWithLab("input-control-sm", "gap-bun")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-bun")] ?? ""} onChange={(e) => setField("gap-bun", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-glu">Glucose (mg/dL)</label>
                  {' '}
                  <input type="number" id="gap-glu" className={clsWithLab("input-control-sm", "gap-glu")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-glu")] ?? ""} onChange={(e) => setField("gap-glu", e.target.value)} />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-ethanol">Serum Ethanol (mg/dL, optional)</label>
                  {' '}
                  <input type="number" id="gap-ethanol" className={clsWithLab("input-control-sm", "gap-ethanol")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13-5, 13.5px)", height: "38px" }} value={fields[fieldKey("gap-ethanol")] ?? ""} onChange={(e) => setField("gap-ethanol", e.target.value)} />
                </div>
              </div>
              <div className="stat-banner" style={{ background: "var(--color-accent)", marginTop: "10px" }}>
                <div>
                  <div className="stat-label">Serum Osmolar Gap</div>
                  <div style={{ fontSize: "var(--el-fs-10, 10px)", color: "var(--color-on-dark)" }}>Normal ≤ 10 mOsm/kg</div>
                </div>
                <div id="disp-osm-gap" className="stat-value" style={{ color: "var(--color-on-dark)" }}>{v.osmGapText}</div>
              </div>
              <div className="card-sub">
                <strong style={{ fontSize: "var(--el-fs-12, 12px)" }}>Urine Anion Gap (UAG = U_Na + U_K - U_Cl):</strong>
                <div className="grid-3" style={{ marginTop: "6px" }}>
                  <input aria-label="Urine sodium (mEq/L)" type="number" id="gap-u-na" className={clsWithLab("input-control-sm", "gap-u-na")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("gap-u-na")] ?? ""} onChange={(e) => setField("gap-u-na", e.target.value)} />
                  {' '}
                  <input aria-label="Urine potassium (mEq/L)" type="number" id="gap-u-k" className={clsWithLab("input-control-sm", "gap-u-k")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("gap-u-k")] ?? ""} onChange={(e) => setField("gap-u-k", e.target.value)} />
                  {' '}
                  <input aria-label="Urine chloride (mEq/L)" type="number" id="gap-u-cl" className={clsWithLab("input-control-sm", "gap-u-cl")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("gap-u-cl")] ?? ""} onChange={(e) => setField("gap-u-cl", e.target.value)} />
                </div>
                <p id="disp-uag-interp" style={{ fontSize: "var(--el-fs-12, 12px)", margin: "6px 0 0", color: "var(--graphite)" }}>{v.uagInterpText}</p>
                <label htmlFor="gap-u-ph" style={{ display: "block", fontSize: "var(--el-fs-12, 12px)", marginTop: "8px" }}>Urine pH (measured)</label>
                <input type="number" step="0.1" id="gap-u-ph" className={clsWithLab("input-control-sm", "gap-u-ph")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px", width: "100%" }} value={fields[fieldKey("gap-u-ph")] ?? ""} onChange={(e) => setField("gap-u-ph", e.target.value)} />
              </div>
            </div>
          </div>
          {/* ══ Fractional Excretions & Renal Clearance Suite ══ */}
          <div className="card" style={{ marginTop: "16px", borderTop: "4px solid var(--signal-orange)" }}>
            <h3 className="card-header" style={{ color: "var(--signal-orange)" }}>
              <span>Fractional Excretions Suite (FE_Na, FE_Urea, FE_Urate, CCCR)</span>
              {' '}
              <span className="u-small">KDIGO & Endocrine Society Reference</span>
            </h3>
            <div className="grid-4" style={{ marginTop: "8px" }}>
              <div className="input-group">
                <label htmlFor="fe-u-cr">Urine Cr (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-cr" className={clsWithLab("input-control-sm", "fe-u-cr")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-u-cr")] ?? ""} onChange={(e) => setField("fe-u-cr", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-cr">Serum Cr (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-cr" className={clsWithLab("input-control-sm", "fe-s-cr")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-s-cr")] ?? ""} step="0.1" onChange={(e) => setField("fe-s-cr", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-u-urea">Urine Urea (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-urea" className={clsWithLab("input-control-sm", "fe-u-urea")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-u-urea")] ?? ""} onChange={(e) => setField("fe-u-urea", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-urea">Serum Urea (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-urea" className={clsWithLab("input-control-sm", "fe-s-urea")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-s-urea")] ?? ""} onChange={(e) => setField("fe-s-urea", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-u-urate">Urine Urate (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-urate" className={clsWithLab("input-control-sm", "fe-u-urate")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-u-urate")] ?? ""} onChange={(e) => setField("fe-u-urate", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-urate">Serum Urate (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-urate" className={clsWithLab("input-control-sm", "fe-s-urate")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-s-urate")] ?? ""} step="0.1" onChange={(e) => setField("fe-s-urate", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-u-ca">Urine Ca (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-ca" className={clsWithLab("input-control-sm", "fe-u-ca")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-u-ca")] ?? ""} step="0.1" onChange={(e) => setField("fe-u-ca", e.target.value)} />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-ca">Serum Ca (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-ca" className={clsWithLab("input-control-sm", "fe-s-ca")} style={{ fontFamily: "var(--font-mono)", fontSize: "var(--el-fs-13, 13px)", height: "36px" }} value={fields[fieldKey("fe-s-ca")] ?? ""} step="0.1" onChange={(e) => setField("fe-s-ca", e.target.value)} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: "12px", marginTop: "12px" }}>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-blue)" }}>
                <div className="u-row">
                  <strong>FE_Na (Sodium):</strong>
                  {' '}
                  <span id="disp-fe-na-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-blue)", fontSize: "var(--el-fs-14, 14px)" }}>{v.feNaVal}</span>
                </div>
                <p id="disp-fe-na-interp" style={{ fontSize: "var(--el-fs-11-5, 11.5px)", margin: "4px 0 0", color: "var(--graphite)" }}>{v.feNaInterp}</p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-emerald)" }}>
                <div className="u-row">
                  <strong>FE_Urea (Urea):</strong>
                  {' '}
                  <span id="disp-fe-urea-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-emerald)", fontSize: "var(--el-fs-14, 14px)" }}>{v.feUreaVal}</span>
                </div>
                <p id="disp-fe-urea-interp" style={{ fontSize: "var(--el-fs-11-5, 11.5px)", margin: "4px 0 0", color: "var(--graphite)" }}>{v.feUreaInterp}</p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-purple)" }}>
                <div className="u-row">
                  <strong>FE_Urate (SIADH vs CSW):</strong>
                  {' '}
                  <span id="disp-fe-urate-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-purple)", fontSize: "var(--el-fs-14, 14px)" }}>{v.feUrateVal}</span>
                </div>
                <p id="disp-fe-urate-interp" style={{ fontSize: "var(--el-fs-11-5, 11.5px)", margin: "4px 0 0", color: "var(--graphite)" }}>{v.feUrateInterp}</p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-amber)" }}>
                <div className="u-row">
                  <strong>CCCR (Calcium Clearance):</strong>
                  {' '}
                  <span id="disp-fe-cccr-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-amber)", fontSize: "var(--el-fs-14, 14px)" }}>{v.feCccrVal}</span>
                </div>
                <p id="disp-fe-cccr-interp" style={{ fontSize: "var(--el-fs-11-5, 11.5px)", margin: "4px 0 0", color: "var(--graphite)" }}>{v.feCccrInterp}</p>
              </div>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 6: DIAGNOSTIC WORK-UP ENGINE
      ════════════════════════════════════════ */}
        <div id="tab-workup" role="tabpanel" aria-labelledby="tab-btn-workup" className={'tab-panel' + (activeTab === 'tab-workup' ? ' active' : '')}>
          <h2 className="tab-panel-title">Diagnostic Work-up</h2>
          <div className="grid-2">
            {/* 1. Hyponatremia Wizard (Blue Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-blue)" }}>
              <h3 className="card-header u-blue" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span>1. Hyponatremia Diagnostic Wizard</span>
                {renderWizardConfirm('na', 'Hyponatremia')}
              </h3>
              <div className="decision-step u-edge-blue">
                <h4>Step 1: Serum Tonicity</h4>
                <select aria-label="Step 1: Serum Tonicity" id="w-na-tonicity" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-na-tonicity"]} onChange={(e) => setField("w-na-tonicity", e.target.value)}>
                  <option value="hypo">{"Hypotonic (Serum Osm < 275 mOsm/kg)"}</option>
                  <option value="hyper">{"Hypertonic (Serum Osm > 295 mOsm/kg — Hyperglycemia, Mannitol)"}</option>
                  <option value="iso">Isotonic / Pseudohyponatremia (Osm 275-295 — Lipids, Proteins)</option>
                </select>
              </div>
              <div className="decision-step u-edge-blue">
                <h4>Step 2: Urine Osmolality</h4>
                <select aria-label="Step 2: Urine Osmolality" id="w-na-uosm" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-na-uosm"]} onChange={(e) => setField("w-na-uosm", e.target.value)}>
                  <option value="concentrated">U_Osm ≥ 100 mOsm/kg (Impaired water excretion)</option>
                  <option value="dilute">{"U_Osm < 100 mOsm/kg (Polydipsia, Beer Potomania, Tea & Toast)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-blue">
                <h4>Step 3: Volume Status & Urine Na⁺</h4>
                <div className="grid-2">
                  <select aria-label="Step 3: Volume status" id="w-na-vol" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-na-vol"]} onChange={(e) => setField("w-na-vol", e.target.value)}>
                    <option value="euvolemic">Euvolemic (Normal)</option>
                    <option value="hypovolemic">Hypovolemic (Dry)</option>
                    <option value="hypervolemic">Hypervolemic (Edematous)</option>
                  </select>
                  <select aria-label="Step 3: Urine sodium" id="w-na-una" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-na-una"]} onChange={(e) => setField("w-na-una", e.target.value)}>
                    <option value="high">{"U_Na > 30 mEq/L"}</option>
                    <option value="low">{"U_Na < 20-30 mEq/L"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-na-result" className="alert-box alert-info" style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.wNaHtml }} />
            </div>
            {/* 2. Hypernatremia Wizard (Red Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-red)" }}>
              <h3 className="card-header u-red" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span>2. Hypernatremia Diagnostic Wizard</span>
                {renderWizardConfirm('hyperna', 'Hypernatremia')}
              </h3>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-red)" }}>
                <h4>Step 1: Urine Osmolality</h4>
                <select aria-label="Step 1: Urine Osmolality" id="w-hyperna-uosm" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-hyperna-uosm"]} onChange={(e) => setField("w-hyperna-uosm", e.target.value)}>
                  <option value="dilute">{"U_Osm < 300 mOsm/kg (Diabetes Insipidus)"}</option>
                  <option value="intermediate">U_Osm 300 - 800 mOsm/kg (Partial DI / Osmotic Diuresis)</option>
                  <option value="concentrated">{"U_Osm > 800 mOsm/kg (Extrarenal Loss / Sodium Overload)"}</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-red)" }}>
                <h4>Step 2: Desmopressin (DDAVP) Challenge Response</h4>
                <select aria-label="Desmopressin (DDAVP) challenge response" id="w-hyperna-ddavp" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-hyperna-ddavp"]} onChange={(e) => setField("w-hyperna-ddavp", e.target.value)}>
                  <option value="good">{"> 50% Increase in U_Osm (Central DI)"}</option>
                  <option value="poor">{"< 50% Increase in U_Osm (Nephrogenic DI - Lithium/HyperCa)"}</option>
                </select>
              </div>
              <div id="disp-w-hyperna-result" className="alert-box alert-danger" style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.wHyperNaHtml }} />
            </div>
          </div>
          <div className="grid-2 u-mt16">
            {/* 3. Hypokalemia Wizard (Teal Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-cyan)" }}>
              <h3 className="card-header" style={{ color: "var(--signal-cyan)", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span>3. Hypokalemia Diagnostic Wizard (Spot U_K/U_Cr)</span>
                {renderWizardConfirm('k', 'Hypokalemia')}
              </h3>
              <div className="decision-step u-edge-cyan">
                <h4>Step 1: Spot Urine K⁺/Cr Ratio (Replaces TTKG)</h4>
                <select aria-label="Spot urine K⁺/Cr ratio" id="w-k-spot" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-k-spot"]} onChange={(e) => setField("w-k-spot", e.target.value)}>
                  <option value="high">Spot U_K/U_Cr ≥ 1.5 mmol/mmol (Renal K⁺ Wasting)</option>
                  <option value="low">{"Spot U_K/U_Cr < 1.5 mmol/mmol (Extrarenal loss / GI / Shift)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-cyan">
                <h4>Step 2: Blood Pressure Status</h4>
                <select aria-label="Step 2: Blood Pressure Status" id="w-k-bp" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-k-bp"]} onChange={(e) => setField("w-k-bp", e.target.value)}>
                  <option value="normal">Normal or Low BP</option>
                  <option value="hypertensive">Hypertension (Renin/Aldosterone pathway)</option>
                </select>
              </div>
              <div className="decision-step u-edge-cyan">
                <h4>Step 3: Acid-Base & Urine Chloride</h4>
                <div className="grid-2">
                  <select aria-label="Step 3: Acid-base status" id="w-k-ab" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-k-ab"]} onChange={(e) => setField("w-k-ab", e.target.value)}>
                    <option value="alkalosis">Metabolic Alkalosis</option>
                    <option value="acidosis">Metabolic Acidosis (RTA)</option>
                  </select>
                  <select aria-label="Step 3: Urine chloride" id="w-k-ucl" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-k-ucl"]} onChange={(e) => setField("w-k-ucl", e.target.value)}>
                    <option value="high">{"U_Cl > 20 mEq/L (Chloride-Resistant)"}</option>
                    <option value="low">{"U_Cl < 15 mEq/L (Chloride-Responsive / Vomiting)"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-k-result" className="alert-box alert-warning" style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.wKHtml }} />
            </div>
            {/* 4. Hyperkalemia Wizard (Amber Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-amber)" }}>
              <h3 className="card-header" style={{ color: "var(--signal-amber)", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span>4. Hyperkalemia Diagnostic Wizard</span>
                {renderWizardConfirm('hyperk', 'Hyperkalemia')}
              </h3>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-amber)" }}>
                <h4>Step 1: Artifact & Shift Screen</h4>
                <select aria-label="Step 1: Artifact & Shift Screen" id="w-hyperk-shift" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-hyperk-shift"]} onChange={(e) => setField("w-hyperk-shift", e.target.value)}>
                  <option value="none">No Hemolysis / True Sample</option>
                  <option value="hemolysis">Hemolyzed sample / Fist clenching (Pseudohyperkalemia)</option>
                  <option value="shift">Acidosis / Hyperglycemia / Rhabdomyolysis (Transcellular Shift)</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-amber)" }}>
                <h4>Step 2: Renal Function & Spot U_K/U_Cr</h4>
                <div className="grid-2">
                  <select aria-label="Step 2: Renal function (GFR)" id="w-hyperk-gfr" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-hyperk-gfr"]} onChange={(e) => setField("w-hyperk-gfr", e.target.value)}>
                    <option value="normal">{"Normal / Mild GFR (> 30 mL/min)"}</option>
                    <option value="low">{"Severe AKI / ESRD (eGFR < 30 mL/min)"}</option>
                  </select>
                  <select aria-label="Step 2: Spot urine K⁺/Cr ratio" id="w-hyperk-spot" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-hyperk-spot"]} onChange={(e) => setField("w-hyperk-spot", e.target.value)}>
                    <option value="low">{"Spot U_K/U_Cr < 2.0 (Impaired secretion)"}</option>
                    <option value="high">{"Spot U_K/U_Cr > 2.0 (Intact secretion)"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-hyperk-result" className="alert-box alert-warning" style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.wHyperKHtml }} />
            </div>
          </div>
          <div className="grid-2 u-mt16">
            {/* 5. Metabolic Acidosis Wizard (Purple Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-purple)" }}>
              <h3 className="card-header u-purple">
                <span>5. Metabolic Acidosis Diagnostic Wizard</span>
              </h3>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-purple)" }}>
                <h4>Step 1: Modern ISE Anion Gap</h4>
                <select aria-label="Step 1: Modern ISE Anion Gap" id="w-acido-ag" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-acido-ag"]} onChange={(e) => setField("w-acido-ag", e.target.value)}>
                  <option value="high">{"High AG (> 10 mEq/L) — GOLD MARK / MUDPILES"}</option>
                  <option value="normal">Normal AG (≤ 10 mEq/L) — NAGMA / Hyperchloremic</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-purple)" }}>
                <h4>Step 2: Urine Anion Gap (UAG) & Urine pH</h4>
                <div className="grid-2">
                  <select aria-label="Step 2: Urine anion gap" id="w-acido-uag" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-acido-uag"]} onChange={(e) => setField("w-acido-uag", e.target.value)}>
                    <option value="neg">{"Negative UAG (< 0) — Intact NH₄⁺ excretion"}</option>
                    <option value="pos">{"Positive UAG (> 0) — Impaired NH₄⁺ excretion"}</option>
                  </select>
                  <select aria-label="Step 2: Urine pH" id="w-acido-uph" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-acido-uph"]} onChange={(e) => setField("w-acido-uph", e.target.value)}>
                    <option value="alk">{"Urine pH > 5.5 (Distal RTA Type 1)"}</option>
                    <option value="acid">{"Urine pH < 5.5 (Proximal / Type 4 RTA)"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-acido-result" className="alert-box alert-info" style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.wAcidoHtml }} />
            </div>
            {/* 6. Metabolic Alkalosis Wizard (Emerald Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-emerald)" }}>
              <h3 className="card-header" style={{ color: "var(--signal-emerald)", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <span>6. Metabolic Alkalosis Diagnostic Wizard</span>
                {renderWizardConfirm('alkalo', 'Metabolic Alkalosis')}
              </h3>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-emerald)" }}>
                <h4>Step 1: Urine Chloride (U_Cl)</h4>
                <select aria-label="Step 1: Urine Chloride (U_Cl)" id="w-alkalo-ucl" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-alkalo-ucl"]} onChange={(e) => setField("w-alkalo-ucl", e.target.value)}>
                  <option value="low">{"U_Cl < 15-20 mEq/L (Chloride-Responsive)"}</option>
                  <option value="high">{"U_Cl > 20-25 mEq/L (Chloride-Resistant)"}</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-emerald)" }}>
                <h4>Step 2: Blood Pressure & Volume</h4>
                <select aria-label="Step 2: Blood Pressure & Volume" id="w-alkalo-bp" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-alkalo-bp"]} onChange={(e) => setField("w-alkalo-bp", e.target.value)}>
                  <option value="normal">Normal / Low BP (Vomiting, Diuretics, Gitelman/Bartter)</option>
                  <option value="hypertensive">Hypertensive (Mineralocorticoid excess, Conn’s, Cushing)</option>
                </select>
              </div>
              <div id="disp-w-alkalo-result" className="alert-box alert-success" style={{ marginTop: "12px" }} dangerouslySetInnerHTML={{ __html: v.wAlkaloHtml }} />
            </div>
          </div>
          {/* 7. Interactive Calcium & Mineral Diagnostic Wizard */}
          <div className="card" style={{ marginTop: "20px", borderTop: "4px solid var(--color-muted)" }}>
            <h3 className="card-header" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <span>7. Calcium, Magnesium & Phosphate Diagnostic Wizard</span>
              {' '}
              <span className="u-small">Interactive Decision Engine</span>
              {renderWizardConfirm('ca', 'Calcium')}
            </h3>
            <div className="grid-3 u-mt10">
              <div className="decision-step u-edge-muted">
                <h4>Step 1: Primary Calcium Disorder</h4>
                <select aria-label="Step 1: Primary Calcium Disorder" id="w-ca-type" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-ca-type"]} onChange={(e) => setField("w-ca-type", e.target.value)}>
                  <option value="hyper">{"Hypercalcemia (iCa > 1.33 or Ca > 10.5)"}</option>
                  <option value="hypo">{"Hypocalcemia (iCa < 1.15 or Ca < 8.5)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-muted">
                <h4>Step 2: Intact PTH (pg/mL)</h4>
                <select aria-label="Step 2: Intact PTH (pg/mL)" id="w-ca-pth" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-ca-pth"]} onChange={(e) => setField("w-ca-pth", e.target.value)}>
                  <option value="high">{"Elevated / Inappropriately Normal PTH (> 20 pg/mL)"}</option>
                  <option value="suppressed">{"Suppressed PTH (< 15-20 pg/mL)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-muted">
                <h4>Step 3: CCCR / Vitamin D</h4>
                <select aria-label="Step 3: CCCR / Vitamin D" id="w-ca-cccr" className="input-control-sm" style={{ height: "36px", width: "100%" }} value={fields["w-ca-cccr"]} onChange={(e) => setField("w-ca-cccr", e.target.value)}>
                  <option value="high">{"CCCR > 0.02 (Renal Ca Excretion High)"}</option>
                  <option value="low">{"CCCR < 0.01 (Hypocalciuric / FHH pattern)"}</option>
                </select>
              </div>
            </div>
            <div id="disp-w-ca-result" className="alert-box alert-warning" style={{ marginTop: "10px" }} dangerouslySetInnerHTML={{ __html: v.wCaHtml }} />
          </div>
        </div>
        {/* ══ HIS Clinical Note Generator & Action Bar ══ */}
        <div id="his-note-card" ref={hisCardRef} style={{ display: hisNoteOpen ? 'block' : 'none' }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
            <strong style={{ fontSize: "var(--el-fs-12-5, 12.5px)", color: "var(--ink)" }}>Generated HIS Clinical Documentation (Smart Sparse Output)</strong>
            <div style={{ display: "flex", gap: "6px" }}>
              <button type="button" id="btn-copy-note" className="btn btn-primary" style={{ padding: "5px 14px", fontSize: "var(--el-fs-11-5, 11.5px)" }} onClick={copyHisNote}>Copy to Clipboard</button>
            </div>
          </div>
          <textarea aria-label="Generated HIS note text" id="his-note-text" value={hisNote} readOnly></textarea>
        </div>
        </div>
      </div>
      <GuidelinesPopover
        id="el-hyperna-pop"
        title="Hypernatremia Safe Correction Ceiling"
        subtitle="Free Water Deficit & Enteral Water"
        className="info-popover-panel no-print"
      >
        <p style={{ margin: 0 }}>
          Decrease serum Na⁺ by <strong>≤ 10 mEq/L in 24 hours</strong> (approx. 0.5 mEq/L/hr) to prevent cerebral edema.
          The calculated D5W infusion rate covers Free Water Deficit replacement only; ongoing free water losses require additional replacement. Enteral water via NG tube is preferred if the gut is functional.
        </p>
      </GuidelinesPopover>
      <GuidelinesPopover
        id="el-k-stoneheart-pop"
        title="IV Calcium in Hyperkalemia (Digoxin Safety)"
        subtitle="2026 Toxicology Recheck"
        className="info-popover-panel no-print"
      >
        <p style={{ margin: 0 }}>
          <strong>“Stone Heart” Debunked:</strong> IV Calcium Gluconate is <strong>SAFE</strong> and must NOT be withheld in hyperkalemic cardiac instability even if the patient is on Digoxin.
        </p>
      </GuidelinesPopover>
      <GuidelinesPopover
        id="el-guidelines-pop"
        title="ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Electrolyte & Acid-Base Evidence & KDIGO/IFCC 2026)"
        subtitle="KDIGO 2024 / IFCC 2026 / BICAR-ICU / ADA 2024-2026"
      >
        <ul>
          <li>
            <strong>Direct Ionized Calcium Gold Standard (IFCC/KDIGO 2026):</strong>
            {' '}Payne total calcium correction formula carries a 20-40% error rate in hypoalbuminemia and critical illness. Direct Ionized Calcium (iCa²⁺ via point-of-care blood gas) is the only reliable clinical standard.
          </li>
          <li>
            <strong>BICAR-ICU Trial Evidence:</strong>
            {' '}In severe metabolic acidemia (pH ≤ 7.20, HCO3- ≤ 20, PaCO2 ≤ 45) with AKI (AKIN 2-3), 4.2% Sodium Bicarbonate infusion reduces 28-day mortality and requirement for renal replacement therapy (Lancet. 2018;392:31-40).
          </li>
          <li>
            <strong>Sodium Bicarbonate Formulations:</strong>
            {' '}Thailand GPO 7.5% NaHCO3 (44.6 mEq / 50 mL ampule = 0.892 mEq/mL) vs International 8.4% (50 mEq / 50 mL = 1.0 mEq/mL).
          </li>
          <li>
            <strong>Hyponatremia Correction Limits:</strong>
            {' '}Maximum 6-8 mEq/L / 24 hours in chronic hyponatremia to prevent Osmotic Demyelination Syndrome (ODS). In acute symptomatic hyponatremia, give 3% NaCl 100-150 mL bolus over 10-20 min (repeat up to 3 times to raise Na by 4-6 mEq/L and abort herniation/seizure).
          </li>
        </ul>
      </GuidelinesPopover>
      {/* Toast Notification Element */}
      <div id="toast-msg" style={{ display: toastMsg ? 'block' : 'none' }}>{toastMsg || '✓ Copied to Clipboard!'}</div>
      {/* ════════════════════════════════════════════════════════════
       DEDICATED A4 PRINT WORKSHEET (ACTIVATED VIA @media print)
    ═════════════════════════════════════════════════════════════ */}
      <div id="print-worksheet-area">
        <div className="print-header-mnrh">
          <h2>MAHARAT NAKHON RATCHASIMA HOSPITAL</h2>
          <p>EMERGENCY DEPARTMENT & CRITICAL CARE CLINICAL PROTOCOL</p>
          <p style={{ fontWeight: "700", marginTop: "4px" }}>Electrolyte & Acid-Base Clinical Management Worksheet</p>
        </div>
        <div className="print-patient-box">
          <div>
            <strong>Patient HN:</strong>
            {' '}
            <span id="p-hn-disp">{String(fields['pt-hn'] ?? '').trim() || '....................'}</span>
            {' '}|{' '}
            <strong>Age:</strong>
            {' '}
            <span id="p-age-disp">{fields['pt-age']}</span>
            {' '}yr &nbsp;|{' '}
            <strong>Sex:</strong>
            {' '}
            <span id="p-sex-disp">{(fields['pt-sex'] || 'male').toUpperCase()}</span>
            {' '}|{' '}
            <strong>Weight:</strong>
            {' '}
            <span id="p-wt-disp">{fields['pt-weight']}</span>
            {' '}kg
            <br />
            <strong>Estimated TBW:</strong>
            {' '}
            <span id="p-tbw-disp">{v.tbwText}</span>
            {' '}&nbsp;|{' '}
            <strong>eGFR:</strong>
            {' '}
            <span id="p-egfr-disp">{fields['fs-egfr'] || '--'}</span>
            {' '}mL/min &nbsp;|{' '}
            <strong>Albumin:</strong>
            {' '}
            <span id="p-alb-disp">{fields.alb || '--'}</span>
            {' '}g/dL
          </div>
          <div style={{ textAlign: "right", borderLeft: "1px dashed var(--color-muted)", paddingLeft: "10px" }}>
            <div style={{ border: "1px dashed var(--color-print-ink)", padding: "6px", fontSize: "8pt", textAlign: "center" }}>
              [ ติดสติกเกอร์ผู้ป่วย ]
              <br />
              Patient Sticker
            </div>
          </div>
        </div>
        {/* Active Doctor’s Orders Table */}
        <div className="print-section">
          <div className="print-section-title">1. Active Doctor’s Orders & Infusion Prescription</div>
          <table className="print-table">
            <thead>
              <tr>
                <th style={{ width: "20%" }}>Target Condition</th>
                <th style={{ width: "45%" }}>Doctor’s Order / Solution Recipe</th>
                <th style={{ width: "20%" }}>Infusion Rate / Dosing</th>
                <th style={{ width: "15%" }}>Monitoring</th>
              </tr>
            </thead>
            <tbody id="print-orders-body" dangerouslySetInnerHTML={{ __html: v.printOrdersHtml }} />
          </table>
        </div>
        {/* Comprehensive Calculated Assessment Summary */}
        <div className="print-section">
          <div className="print-section-title">2. Clinical Assessment & Gap Profile</div>
          <table className="print-table">
            <thead>
              <tr>
                <th>Electrolyte / Gas</th>
                <th>Measured Lab</th>
                <th>Calculated Metric / Deficit</th>
                <th>Clinical Interpretation</th>
              </tr>
            </thead>
            <tbody id="print-assess-body" dangerouslySetInnerHTML={{ __html: v.printAssessHtml }} />
          </table>
        </div>
        {/* Diagnostic Decision Summary */}
        <div className="print-section">
          <div className="print-section-title">3. Diagnostic Work-up Conclusions</div>
          <div id="print-workup-summary" style={{ fontSize: "9.5pt", lineHeight: "1.45" }} dangerouslySetInnerHTML={{ __html: v.printWorkupHtml }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "24px", fontSize: "10pt" }}>
          <div>
            <strong>Worksheet Generated:</strong>
            {' '}
            <span id="p-time-disp">{printTime}</span>
            <br />
            <span style={{ fontSize: "8pt", color: "var(--color-muted)" }}>2026 Evidence-Based Critical Care Architecture</span>
          </div>
          <div style={{ textAlign: "center", width: "220px", borderTop: "1px solid var(--color-print-ink)", paddingTop: "4px" }}>Attending Physician Signature & License No.</div>
        </div>
      </div>
      {' '}
      {' '}
      {' '}
    </PageShell>
  );
}
