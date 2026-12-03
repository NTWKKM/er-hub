import { useEffect, useMemo, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './abx-renal-dosing.css?inline';
import { ABX_ENGINE } from '../../engines/abx-engine.js';
import {
  INDICATION_CHIPS,
  INITIAL_ABX_STATE,
  TIER_KEYS,
  computeAbxView,
  getDrugFeatureTags,
  stepNumericValue,
} from './abxRenalDosingModel.js';

// Antimicrobial renal dosing by CrCl and eGFR (prototype).
export default function AbxRenalDosing() {
  const [state, setState] = useState(INITIAL_ABX_STATE);
  const [renalOpen, setRenalOpen] = useState(false);
  const [expandedCards, setExpandedCards] = useState({});
  const [modalDrugId, setModalDrugId] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);

  const patch = (next) => setState((prev) => ({ ...prev, ...next }));

  const v = useMemo(() => computeAbxView(state), [state]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalDrugId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2500);
  };

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('✓ Prescription note copied (Zero-PHI compliant)');
    } catch {
      showToast('Could not copy note');
    }
    document.body.removeChild(ta);
  };

  const copyText = (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast('✓ Prescription note copied (Zero-PHI compliant)'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  };

  const selectIndication = (indKey) => {
    setState((prev) => {
      let nextRxId = prev.activeRxDrugId;
      if (indKey === 'all') {
        nextRxId = null;
      } else {
        const indObj = ABX_ENGINE.DISEASE_PROTOCOLS[indKey];
        if (indObj) {
          const allowed = (indObj.primaryDrugs || []).concat(indObj.altDrugs || []);
          if (!allowed.includes(nextRxId)) nextRxId = null;
        }
      }
      return { ...prev, activeIndication: indKey, activeRxDrugId: nextRxId };
    });
  };

  const selectAndCopyDrug = (drugId) => {
    const nextState = { ...state, activeRxDrugId: drugId };
    setState(nextState);
    const nextView = computeAbxView(nextState);
    copyText(nextView.rxNoteText);
  };

  const toggleExpand = (drugId) => {
    setExpandedCards((prev) => ({ ...prev, [drugId]: !prev[drugId] }));
  };

  const modalDrug = modalDrugId ? ABX_ENGINE.STANFORD_ABX_DB[modalDrugId] : null;

  return (
    <PageShell
      title="Antimicrobial Renal Dosing (Stanford) — ED MNRH"
      barTitle={"Antimicrobial Renal Dosing Guide (CrCl & eGFR) — Prototype, Stanford Antimicrobial Safety Protocol (2026)"}
      shortTitle="Abx Renal Dosing"
      bodyClass="theme-neutral"
      sheets={[...BASE_SHEETS, pageCss]}
    >
      <div className="portal-wrapper" id="main-content">
        <div className="layout-horizontal">
          {/* MODULE 1: Patient Parameters & Renal Clearance (Collapsible) */}
          <section className="panel panel-renal-module" id="module-renal" aria-label="Patient Parameters & Renal Function">
            <div
              className="renal-summary-bar"
              onClick={() => setRenalOpen((o) => !o)}
              role="button"
              tabIndex={0}
              aria-expanded={renalOpen ? 'true' : 'false'}
              aria-controls="renal-module-body"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setRenalOpen((o) => !o);
                }
              }}
            >
              <div className="renal-summary-left">
                <span className="renal-summary-title">รายละเอียดค่าไต & ข้อมูลผู้ป่วย</span>{' '}
                <span id="summary-pt-info" className="summary-meta-pill">
                  {v.summaryPtInfo || 'ชาย 65 ปี, 70.0 kg, 170 cm, SCr 1.2 mg/dL'}
                </span>{' '}
                <span className="summary-badge-crcl">
                  CrCl: <strong id="summary-crcl-val">{v.summaryCrcl}</strong> mL/min
                </span>{' '}
                <span className="summary-badge-egfr">
                  eGFR: <strong id="summary-egfr-val">{v.summaryEgfr}</strong> mL/min/1.73m²
                </span>{' '}
                <span
                  id="summary-disc-badge"
                  className="summary-badge-disc"
                  style={{ display: v.summaryDiscVisible ? 'inline-flex' : 'none' }}
                >
                  ค่าไตต่างระดับ
                </span>
              </div>
              <div className="renal-summary-right">
                <button
                  type="button"
                  className="btn-toggle-module"
                  id="btn-toggle-renal"
                  onClick={(e) => {
                    e.stopPropagation();
                    setRenalOpen((o) => !o);
                  }}
                  aria-expanded={renalOpen ? 'true' : 'false'}
                  aria-controls="renal-module-body"
                >
                  <span id="renal-toggle-text">{renalOpen ? '▲ ย่อข้อมูลผู้ป่วย' : 'ปรับข้อมูลผู้ป่วย'}</span>{' '}
                  <span id="renal-toggle-icon" className="toggle-arrow">{renalOpen ? '▲' : '▼'}</span>
                </button>
              </div>
            </div>

            <div id="renal-module-body" className={`collapsible-content${renalOpen ? '' : ' collapsed'}`}>
              <div
                id="patient-validation-msg"
                className="validation-msg"
                role="alert"
                style={{
                  display: v.validationMsg ? 'block' : 'none',
                  background: 'var(--clin-danger-tint)',
                  color: 'var(--clin-danger-deep)',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  fontSize: '0.82rem',
                  marginBottom: '10px',
                  border: '1px solid var(--clin-danger-fill)',
                  fontWeight: '600',
                }}
              >
                {v.validationMsg}
              </div>

              <form id="patient-form" onSubmit={(e) => e.preventDefault()}>
                <div className="renal-form-grid">
                  <div className="form-group">
                    <label htmlFor="in-age">Age (อายุ)</label>
                    <div className="input-stepper-wrap">
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ age: stepNumericValue(state.age, -1, 1, 120) })}
                        aria-label="Decrease age"
                      >
                        –
                      </button>{' '}
                      <input
                        type="number"
                        id="in-age"
                        className="form-control"
                        value={state.age}
                        onChange={(e) => patch({ age: e.target.value })}
                        min="1"
                        max="120"
                        step="1"
                        required
                      />{' '}
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ age: stepNumericValue(state.age, 1, 1, 120) })}
                        aria-label="Increase age"
                      >
                        +
                      </button>{' '}
                      <span className="unit-label">ปี</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Biological Sex (เพศ)</label>
                    <div className="btn-toggle-group" role="group" aria-label="Biological Sex">
                      <button
                        type="button"
                        id="btn-sex-m"
                        className={`btn-toggle${state.sex === 'M' ? ' active' : ''}`}
                        onClick={() => patch({ sex: 'M' })}
                      >
                        ชาย (Male)
                      </button>{' '}
                      <button
                        type="button"
                        id="btn-sex-f"
                        className={`btn-toggle${state.sex === 'F' ? ' active' : ''}`}
                        onClick={() => patch({ sex: 'F' })}
                      >
                        หญิง (Female)
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="in-weight">Weight (น้ำหนัก TBW)</label>
                    <div className="input-stepper-wrap">
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ weight: stepNumericValue(state.weight, -1, 20, 300) })}
                        aria-label="Decrease weight"
                      >
                        –
                      </button>{' '}
                      <input
                        type="number"
                        id="in-weight"
                        className="form-control"
                        value={state.weight}
                        onChange={(e) => patch({ weight: e.target.value })}
                        min="20"
                        max="300"
                        step="0.5"
                        required
                      />{' '}
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ weight: stepNumericValue(state.weight, 1, 20, 300) })}
                        aria-label="Increase weight"
                      >
                        +
                      </button>{' '}
                      <span className="unit-label">kg</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="in-height">Height (ส่วนสูง)</label>
                    <div className="input-stepper-wrap">
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ height: stepNumericValue(state.height, -1, 80, 250) })}
                        aria-label="Decrease height"
                      >
                        –
                      </button>{' '}
                      <input
                        type="number"
                        id="in-height"
                        className="form-control"
                        value={state.height}
                        onChange={(e) => patch({ height: e.target.value })}
                        min="80"
                        max="250"
                        step="1"
                        required
                      />{' '}
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ height: stepNumericValue(state.height, 1, 80, 250) })}
                        aria-label="Increase height"
                      >
                        +
                      </button>{' '}
                      <span className="unit-label">cm</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="in-scr">Serum Creatinine (SCr)</label>
                    <div className="input-stepper-wrap">
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ scr: stepNumericValue(state.scr, -0.1, 0.1, 30.0, 1) })}
                        aria-label="Decrease creatinine"
                      >
                        –
                      </button>{' '}
                      <input
                        type="number"
                        id="in-scr"
                        className="form-control"
                        value={state.scr}
                        onChange={(e) => patch({ scr: e.target.value })}
                        min="0.1"
                        max="30.0"
                        step="0.1"
                        required
                      />{' '}
                      <button
                        type="button"
                        className="btn-step"
                        onClick={() => patch({ scr: stepNumericValue(state.scr, 0.1, 0.1, 30.0, 1) })}
                        aria-label="Increase creatinine"
                      >
                        +
                      </button>{' '}
                      <span className="unit-label">mg/dL</span>
                    </div>
                  </div>
                </div>

                <div className="renal-form-grid-options">
                  <div className="form-group">
                    <label>Renal Replacement Status (RRT การฟอกไต)</label>
                    <div className="btn-toggle-group" role="group" aria-label="Renal Replacement Status">
                      <button
                        type="button"
                        id="btn-rrt-none"
                        className={`btn-toggle${state.rrt === 'none' ? ' active' : ''}`}
                        onClick={() => patch({ rrt: 'none' })}
                      >
                        None (ไม่ฟอกไต)
                      </button>{' '}
                      <button
                        type="button"
                        id="btn-rrt-hd"
                        className={`btn-toggle${state.rrt === 'hd' ? ' active' : ''}`}
                        onClick={() => patch({ rrt: 'hd' })}
                      >
                        IHD / HD
                      </button>{' '}
                      <button
                        type="button"
                        id="btn-rrt-crrt"
                        className={`btn-toggle${state.rrt === 'crrt' ? ' active' : ''}`}
                        onClick={() => patch({ rrt: 'crrt' })}
                      >
                        CRRT
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Weight Calculation Basis (ฐานคิดน้ำหนัก)</label>
                    <div className="btn-toggle-group" role="group" aria-label="Weight Basis">
                      <button
                        type="button"
                        id="btn-wt-auto"
                        className={`btn-toggle${state.weightBasis === 'auto' ? ' active' : ''}`}
                        onClick={() => patch({ weightBasis: 'auto' })}
                      >
                        Auto Tiering
                      </button>{' '}
                      <button
                        type="button"
                        id="btn-wt-tbw"
                        className={`btn-toggle${state.weightBasis === 'TBW' ? ' active' : ''}`}
                        onClick={() => patch({ weightBasis: 'TBW' })}
                      >
                        TBW
                      </button>{' '}
                      <button
                        type="button"
                        id="btn-wt-ibw"
                        className={`btn-toggle${state.weightBasis === 'IBW' ? ' active' : ''}`}
                        onClick={() => patch({ weightBasis: 'IBW' })}
                      >
                        IBW
                      </button>{' '}
                      <button
                        type="button"
                        id="btn-wt-abw"
                        className={`btn-toggle${state.weightBasis === 'ABW' ? ' active' : ''}`}
                        onClick={() => patch({ weightBasis: 'ABW' })}
                      >
                        ABW (40%)
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              <div className="clearance-row-wrapper">
                <div className="clearance-grid">
                  <div className="clearance-card" id="card-crcl">
                    <div>
                      <div className="clearance-header">
                        <span className="clearance-title" style={{ color: 'var(--brand-green-dark)' }}>Cockcroft-Gault CrCl</span>{' '}
                        <span className="clearance-units">mL/min</span>
                      </div>
                      <div className="rate-large" id="out-crcl">{v.outCrcl}</div>
                    </div>
                    <div>
                      <span className={v.badgeCrclClass} id="badge-crcl-tier">{v.badgeCrclText}</span>
                    </div>
                  </div>

                  <div className="clearance-card card-egfr" id="card-egfr">
                    <div>
                      <div className="clearance-header">
                        <span className="clearance-title" style={{ color: 'var(--brand-blue)' }}>CKD-EPI 2021 eGFR</span>{' '}
                        <span className="clearance-units">mL/min/1.73m²</span>
                      </div>
                      <div className="rate-large" id="out-egfr" style={{ color: 'var(--brand-blue)' }}>{v.outEgfr}</div>
                    </div>
                    <div>
                      <span className={v.badgeEgfrClass} id="badge-egfr-tier">{v.badgeEgfrText}</span>
                    </div>
                  </div>
                </div>

                <div className="weight-rational-card">
                  <div className="weight-rational-title">
                    <span>Weight Strategy:</span>{' '}
                    <span id="out-weight-type" style={{ color: 'var(--brand-green)', fontWeight: '800' }}>{v.weightType}</span>{' '}
                    <span>
                      (<span id="out-weight-used">{v.outWeightUsed}</span> kg used)
                    </span>
                  </div>
                  <div className="weight-rational-desc" id="out-weight-rationale">{v.weightRationale}</div>
                  <div className="metric-pill-row">
                    <span className="metric-pill">BMI: <strong id="out-bmi">{v.outBmi}</strong> kg/m²</span>{' '}
                    <span className="metric-pill">IBW: <strong id="out-ibw">{v.outIbw}</strong> kg</span>{' '}
                    <span className="metric-pill">AdjBW: <strong id="out-abw">{v.outAbw}</strong> kg</span>{' '}
                    <span className="metric-pill">BSA: <strong id="out-bsa">{v.outBsa}</strong></span>{' '}
                    <span className="metric-pill">Abs GFR: <strong id="out-absgfr">{v.outAbsGfr}</strong> mL/min</span>
                  </div>
                </div>
              </div>

              <div
                id="discordance-banner"
                className={v.discordanceBanner.className}
                role="alert"
                style={{ display: v.discordanceBanner.visible ? 'block' : 'none' }}
              >
                <div className="discordance-title">
                  <span id="discordance-icon"></span>{' '}
                  <span id="discordance-heading">{v.discordanceBanner.heading}</span>
                </div>
                <div className="discordance-body" id="discordance-text">
                  {v.discordanceBanner.mode === 'discordant' ? (
                    <>
                      Cockcroft-Gault CrCl (<strong>{v.discordanceBanner.crclStr} mL/min</strong> [{v.discordanceBanner.disc.tierCrCl}]) and eGFR (<strong>{v.discordanceBanner.egfrStr} mL/min/1.73m²</strong> [{v.discordanceBanner.disc.tierEGFR}]) place this patient into <strong>DIFFERENT dosage adjustment tiers</strong>.<br />
                      <strong>Clinical Action:</strong> For narrow therapeutic index antibiotics (e.g. <em>Vancomycin, Aminoglycosides</em>), use the more conservative (lower clearance) tier to prevent accumulation/toxicity. For beta-lactams in septic shock, administer full loading dose to avoid underdosing.
                    </>
                  ) : v.discordanceBanner.mode === 'concordant' ? (
                    'Cockcroft-Gault CrCl and CKD-EPI 2021 eGFR align in the same dosage tier. Renal dosing adjustments are consistent.'
                  ) : (
                    'Cockcroft-Gault CrCl and CKD-EPI eGFR classify the patient into different renal dosing tiers.'
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn-toggle-module" onClick={() => setRenalOpen(false)} style={{ fontSize: '0.78rem' }}>
                  ▲ ย่อเก็บรายละเอียด (Collapse)
                </button>
              </div>
            </div>
          </section>

          {/* MODULE 2: Full-Width Antimicrobial Table */}
          <main className="panel panel-drug-module" id="module-drugs" aria-label="Antimicrobial Dosing Protocols">
            <div className="toolbar-container">
              <h2 style={{ margin: '0', fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>ตารางแนวทางการปรับขนาดยาต้านจุลชีพตามการทำงานของไต</span>{' '}
                <span id="active-indication-badge" className="badge-class" style={{ fontSize: '0.76rem' }}>{v.activeIndicationName}</span>
              </h2>
              <div className="drop-factor-btn-group" role="group" aria-label="View Mode">
                <button
                  type="button"
                  className={`drop-factor-btn${state.viewMode === 'table' ? ' active' : ''}`}
                  id="btn-view-table"
                  onClick={() => patch({ viewMode: 'table' })}
                >
                  ตารางยาเทียบ CrCl & eGFR
                </button>{' '}
                <button
                  type="button"
                  className={`drop-factor-btn${state.viewMode === 'cards' ? ' active' : ''}`}
                  id="btn-view-cards"
                  onClick={() => patch({ viewMode: 'cards' })}
                >
                  การ์ดยาละเอียด
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
              <div className="search-box-wrap">
                <span className="search-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
                    <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2"></circle>
                    <path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"></path>
                  </svg>
                </span>{' '}
                <input
                  aria-label="Search drug name"
                  type="text"
                  id="drug-search-input"
                  className="search-input"
                  value={state.searchQuery}
                  onChange={(e) => patch({ searchQuery: e.target.value })}
                  placeholder="ค้นหาชื่อยา (เช่น Meropenem, Cefepime, Colistin, Pip/Tazo)..."
                />
              </div>
              <button
                type="button"
                id="btn-filter-discordant"
                className={`drop-factor-btn${state.filterDiscordantOnly ? ' active' : ''}`}
                onClick={() => patch({ filterDiscordantOnly: !state.filterDiscordantOnly })}
                style={{ border: '1px solid var(--card-border)', background: 'var(--surface-hover)', minHeight: '38px', padding: '0 12px', fontSize: '0.78rem' }}
              >
                เฉพาะยาที่ขนาดยาต่างกัน (<span id="discordant-count">{v.discordantCount}</span>)
              </button>{' '}
              <span id="table-count-badge" className="badge-class" style={{ minHeight: '38px', display: 'inline-flex', alignItems: 'center', fontWeight: '700', fontSize: '0.78rem' }}>
                {v.totalCount} รายการ
              </span>
            </div>

            <div>
              <div className="filter-chip-container" role="toolbar" aria-label="Disease Protocol Filter Chips">
                {INDICATION_CHIPS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`filter-chip${state.activeIndication === c.key ? ' active' : ''}`}
                    id={c.id}
                    onClick={() => selectIndication(c.key)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              id="indication-guidance-box"
              className="warning-box"
              style={{
                display: v.guidanceVisible ? 'block' : 'none',
                marginBottom: '12px',
                background: 'var(--brand-blue-light)',
                borderLeftColor: 'var(--brand-blue)',
              }}
            >
              <strong id="guidance-title" style={{ color: 'var(--brand-blue)' }}>Clinical Guidance:</strong>
              <div id="guidance-body" style={{ marginTop: '4px', color: 'var(--text-main)' }}>{v.guidanceText}</div>
            </div>

            <div id="abx-table-container" className="table-responsive-wrap" style={{ display: state.viewMode === 'table' ? 'block' : 'none' }}>
              <table className="dual-abx-table" aria-label="Antimicrobial Dosing Comparison Table by CrCl and eGFR">
                <thead>
                  <tr>
                    <th>ชื่อยา (Drug & Route / Class)</th>
                    <th>ขนาดปกติ (Normal)</th>
                    <th style={{ color: 'var(--brand-green-dark)' }}>ขนาดยาตาม CrCl</th>
                    <th style={{ color: 'var(--brand-blue)' }}>ขนาดยาตาม eGFR</th>
                    <th>ความสอดคล้อง</th>
                    <th>จุดเน้นทางคลินิก (Pearls)</th>
                    <th style={{ textAlign: 'right' }}>จัดการ</th>
                  </tr>
                </thead>
                <tbody id="abx-table-body">
                  {v.tableRows.map(({ drug, role, dual, isDisc, crclDoseStr, egfrDoseStr, pearls }) => (
                    <tr
                      key={drug.id}
                      data-drug={drug.id}
                      className={[isDisc ? 'row-discordant' : '', state.activeRxDrugId === drug.id ? 'row-selected' : ''].filter(Boolean).join(' ')}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
                          <strong style={{ color: 'var(--text-main)', fontSize: '0.92rem' }}>{drug.name}</strong>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700' }}>{drug.route || 'IV'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                          <span className="badge-class" style={{ fontSize: '0.7rem', padding: '1px 6px' }}>{drug.class}</span>
                          {role && <span style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--brand-green-dark)' }}>{role}</span>}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{drug.stdDose}</td>
                      <td>
                        <span className={`dose-pill-crcl${isDisc ? ' dose-pill-discordant' : ''}`}>{crclDoseStr}</span>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>Tier: {dual?.tierCrCl || '--'}</div>
                      </td>
                      <td>
                        <span className={`dose-pill-egfr${isDisc ? ' dose-pill-discordant' : ''}`}>{egfrDoseStr}</span>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '2px' }}>Tier: {dual?.tierEGFR || '--'}</div>
                      </td>
                      <td>
                        {isDisc ? (
                          <span className="status-badge-discordant" title={dual.discordanceAdvice}>ต่างกัน (Discordant)</span>
                        ) : dual?.doseCrCl ? (
                          <span className="status-badge-concordant">✓ สอดคล้อง</span>
                        ) : (
                          'ต้องมีค่าไต'
                        )}
                      </td>
                      <td style={{ lineHeight: '1.35', maxWidth: '280px' }}>
                        {pearls.length > 0 ? (
                          pearls.map((p, idx) => (
                            <span key={idx} style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2px' }}>
                              {p}
                            </span>
                          ))
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Standard administration</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn-table-action primary"
                          onClick={() => selectAndCopyDrug(drug.id)}
                          title="Select for Prescription Note"
                        >
                          สั่งยานี้
                        </button>{' '}
                        <button
                          type="button"
                          className="btn-table-action"
                          onClick={() => setModalDrugId(drug.id)}
                          title="View Stanford 6-Tier Adjustment Table"
                        >
                          ตาราง 6 ระดับ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="abx-cards-grid" id="abx-cards-container" style={{ display: state.viewMode === 'cards' ? 'flex' : 'none' }}>
              {v.drugList.map((item) => {
                const { drug, role, calculated: dCalc } = item;
                const tags = getDrugFeatureTags(drug);
                const recDose = dCalc ? dCalc.recommendedDose : 'Renal data required';
                const recInterval = dCalc ? dCalc.interval : '';
                const recInfusion = dCalc ? dCalc.infusion : '--';
                const tiers = drug.renalTiers || {};
                const isOpen = Boolean(expandedCards[drug.id]);

                return (
                  <article key={drug.id} className="abx-card" id={`abx-card-${drug.id}`}>
                    <div className="abx-card-header">
                      <div>
                        <h3 className="abx-card-title">{drug.name}</h3>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Standard: <strong>{drug.stdDose}</strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span className="badge-class">{drug.class}</span>
                        {role && (
                          <span className="badge-class" style={{ background: 'var(--brand-green-light)', color: 'var(--brand-green-dark)', fontWeight: '800' }}>
                            {role}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="dose-hud-box">
                      <div className="dose-hud-left">
                        <span className="dose-hud-label">Recommended Dose for Current Renal Tier</span>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                          <span className="dose-hud-value">{recDose}</span>
                          <span className="dose-hud-freq">{recInterval}</span>
                        </div>
                        <span className="dose-hud-infusion">{recInfusion}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <button type="button" className="btn-action-copy" onClick={() => selectAndCopyDrug(drug.id)}>
                          Select & Copy Rx
                        </button>
                      </div>
                    </div>

                    <div className="feature-tags-row">
                      {tags.map((t, idx) => (
                        <span key={idx} className={t.cls}>{t.text}</span>
                      ))}
                    </div>

                    <div>
                      <button
                        type="button"
                        className="abx-expand-trigger"
                        id={`btn-exp-${drug.id}`}
                        onClick={() => toggleExpand(drug.id)}
                        aria-expanded={isOpen ? 'true' : 'false'}
                        aria-controls={`exp-${drug.id}`}
                      >
                        <span>{isOpen ? '▲ Hide Stanford 6-Tier Table' : '▼ View Complete Stanford 6-Tier Dosing Table'}</span>
                      </button>
                      <div className={`abx-expand-content${isOpen ? ' open' : ''}`} id={`exp-${drug.id}`}>
                        <table className="renal-table">
                          <thead>
                            <tr>
                              <th>Renal Function Tier</th>
                              <th>Dose</th>
                              <th>Interval</th>
                              <th>Infusion</th>
                              <th>Dialysis & Notes</th>
                            </tr>
                          </thead>
                          <tbody>
                            {TIER_KEYS.map((tk) => {
                              const td = tiers[tk.k] || { dose: '--', freq: '--', infusion: '--' };
                              return (
                                <tr key={tk.k} className={v.currentTier === tk.k ? 'active-tier' : ''}>
                                  <td>{tk.label}</td>
                                  <td><strong>{td.dose}</strong></td>
                                  <td>{td.freq}</td>
                                  <td>{td.infusion || 'IV'}</td>
                                  <td>{td.postHD ? <em>Post-HD: {td.postHD}</em> : (td.notes || '-')}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="safety-box">
                      <strong>Safety & Administration:</strong> {drug.safetyNotes || drug.clinicalNotes || 'Monitor clinical response and renal function.'}
                    </div>
                  </article>
                );
              })}
            </div>

            <section className="rx-preview-card" aria-label="Prescription Note Generator">
              <div className="rx-preview-header">
                <div className="rx-preview-title">
                  <span>Clinical Prescription Note</span>{' '}
                  <span style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--clin-ok)', background: 'var(--clin-ok-bg)', padding: '2px 8px', borderRadius: '10px' }}>
                    {' '}ZERO-PHI COMPLIANT{' '}
                  </span>
                </div>
                <button
                  type="button"
                  id="btn-copy-rx-note"
                  className="btn-action-copy"
                  onClick={() => copyText(v.rxNoteText)}
                  aria-label="Copy Rx Note to Clipboard"
                >
                  Copy Clinical Note
                </button>
              </div>
              <div id="rx-note-text" className="rx-text-area" role="textbox" aria-readonly="true">{v.rxNoteText}</div>
            </section>
          </main>
        </div>
      </div>

      {/* 6-Tier Stanford Reference Modal */}
      <div
        id="tier-modal"
        className={`modal-backdrop${modalDrug ? ' open' : ''}`}
        onClick={() => setModalDrugId(null)}
      >
        <div className="modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3 className="modal-title" id="modal-drug-title">
              {modalDrug ? `${modalDrug.name} — Stanford 6-Tier Renal Dosing Matrix` : 'Antimicrobial Renal Dosing Table'}
            </h3>
            <button type="button" className="btn-modal-close" onClick={() => setModalDrugId(null)} aria-label="Close modal">×</button>
          </div>
          <div id="modal-content-body">
            {modalDrug && (
              <>
                <div style={{ marginBottom: '12px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Standard Normal Dose: <strong>{modalDrug.stdDose}</strong> | Class: <strong>{modalDrug.class}</strong>
                </div>
                <table className="renal-table">
                  <thead>
                    <tr>
                      <th>Renal Function Tier</th>
                      <th>Dose</th>
                      <th>Interval</th>
                      <th>Infusion Duration</th>
                      <th>Dialysis & Specific Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TIER_KEYS.map((tk) => {
                      const td = (modalDrug.renalTiers || {})[tk.k] || { dose: '--', freq: '--', infusion: '--' };
                      const isCrClActive = v.currentTier === tk.k;
                      const isEGFRActive = v.egfrTier === tk.k;
                      return (
                        <tr key={tk.k} className={isCrClActive ? 'active-tier' : ''}>
                          <td>
                            <strong>{tk.label}</strong>
                            <div style={{ marginTop: '4px' }}>
                              {isCrClActive && <span className="tier-badge tier-green">CrCl Active</span>}{' '}
                              {isEGFRActive && <span className="tier-badge tier-teal">eGFR Active</span>}
                            </div>
                          </td>
                          <td><strong style={{ color: 'var(--brand-green-dark)' }}>{td.dose}</strong></td>
                          <td><strong>{td.freq}</strong></td>
                          <td>{td.infusion || 'IV'}</td>
                          <td>{td.postHD ? <em>Post-HD: {td.postHD}</em> : (td.notes || '-')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="safety-box" style={{ marginTop: '14px' }}>
                  <strong>Safety Notes & Pearls:</strong> {modalDrug.safetyNotes || modalDrug.clinicalNotes || 'Monitor clinical response.'}
                </div>
                <div style={{ marginTop: '16px', textAlign: 'right' }}>
                  <button
                    type="button"
                    className="btn-action-copy"
                    onClick={() => {
                      selectAndCopyDrug(modalDrug.id);
                      setModalDrugId(null);
                    }}
                  >
                    สั่งยานี้ (Generate Rx Note)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Toast Notification Element */}
      <div id="toast-msg" role="status" aria-live="polite" style={{ display: toastMsg ? 'block' : 'none' }}>
        {toastMsg || '✓ Copied to Clipboard!'}
      </div>
    </PageShell>
  );
}
