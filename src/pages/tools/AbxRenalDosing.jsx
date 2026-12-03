import { useEffect, useRef } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './abx-renal-dosing.css?inline';
import { mount } from './scripts/abx-renal-dosing.js';

// Antimicrobial renal dosing by CrCl and eGFR (prototype).
export default function AbxRenalDosing() {
  const h = useRef(null);
  useEffect(() => {
    const m = mount();
    h.current = m.handlers;
    return () => { h.current = null; m.cleanup(); };
  }, []);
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
          {/* ==============================================================
                   MODULE 1: Patient Parameters & Renal Clearance (Collapsible)
                   ============================================================== */}
          <section className="panel panel-renal-module" id="module-renal" aria-label="Patient Parameters & Renal Function">
            {/* Live Summary Bar (Always Visible, Click to Toggle) */}
            <div className="renal-summary-bar" onClick={(event) => h.current && h.current.h0(event)} role="button" tabIndex="0" aria-expanded="false" aria-controls="renal-module-body" onKeyDown={(event) => h.current && h.current.h1(event)}>
              <div className="renal-summary-left">
                <span className="renal-summary-title">รายละเอียดค่าไต & ข้อมูลผู้ป่วย</span>
                {' '}
                <span id="summary-pt-info" className="summary-meta-pill">ชาย 65 ปี, 70.0 kg, 170 cm, SCr 1.2 mg/dL</span>
                {' '}
                <span className="summary-badge-crcl">
                  CrCl:{' '}
                  <strong id="summary-crcl-val">--</strong>
                  {' '}mL/min
                </span>
                {' '}
                <span className="summary-badge-egfr">
                  eGFR:{' '}
                  <strong id="summary-egfr-val">--</strong>
                  {' '}mL/min/1.73m²
                </span>
                {' '}
                <span id="summary-disc-badge" className="summary-badge-disc" style={{ display: "none" }}>ค่าไตต่างระดับ</span>
              </div>
              <div className="renal-summary-right">
                <button type="button" className="btn-toggle-module" id="btn-toggle-renal" onClick={(event) => h.current && h.current.h2(event)} aria-expanded="false" aria-controls="renal-module-body">
                  <span id="renal-toggle-text">ปรับข้อมูลผู้ป่วย</span>
                  {' '}
                  <span id="renal-toggle-icon" className="toggle-arrow">▼</span>
                </button>
              </div>
            </div>
            {/* Collapsible Parameter Form & Clearance Cards (Default Collapsed) */}
            <div id="renal-module-body" className="collapsible-content collapsed">
              <div id="patient-validation-msg" className="validation-msg" role="alert" style={{ display: "none", background: "var(--clin-danger-tint)", color: "var(--clin-danger-deep)", padding: "8px 12px", borderRadius: "6px", fontSize: "0.82rem", marginBottom: "10px", border: "1px solid var(--clin-danger-fill)", fontWeight: "600" }}></div>
              <form id="patient-form" onSubmit={(event) => h.current && h.current.h3(event)}>
                {/* Demographics & Labs Horizontal Row */}
                <div className="renal-form-grid">
                  {/* Age Input */}
                  <div className="form-group">
                    <label htmlFor="in-age">Age (อายุ)</label>
                    <div className="input-stepper-wrap">
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h4(event)} aria-label="Decrease age">–</button>
                      {' '}
                      <input type="number" id="in-age" className="form-control" defaultValue="65" min="1" max="120" step="1" required />
                      {' '}
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h5(event)} aria-label="Increase age">+</button>
                      {' '}
                      <span className="unit-label">ปี</span>
                    </div>
                  </div>
                  {/* Biological Sex Input */}
                  <div className="form-group">
                    <label>Biological Sex (เพศ)</label>
                    <div className="btn-toggle-group" role="group" aria-label="Biological Sex">
                      <button type="button" id="btn-sex-m" className="btn-toggle active" onClick={(event) => h.current && h.current.h6(event)}>ชาย (Male)</button>
                      {' '}
                      <button type="button" id="btn-sex-f" className="btn-toggle" onClick={(event) => h.current && h.current.h7(event)}>หญิง (Female)</button>
                    </div>
                  </div>
                  {/* Weight Input */}
                  <div className="form-group">
                    <label htmlFor="in-weight">Weight (น้ำหนัก TBW)</label>
                    <div className="input-stepper-wrap">
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h8(event)} aria-label="Decrease weight">–</button>
                      {' '}
                      <input type="number" id="in-weight" className="form-control" defaultValue="70.0" min="20" max="300" step="0.5" required />
                      {' '}
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h9(event)} aria-label="Increase weight">+</button>
                      {' '}
                      <span className="unit-label">kg</span>
                    </div>
                  </div>
                  {/* Height Input */}
                  <div className="form-group">
                    <label htmlFor="in-height">Height (ส่วนสูง)</label>
                    <div className="input-stepper-wrap">
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h10(event)} aria-label="Decrease height">–</button>
                      {' '}
                      <input type="number" id="in-height" className="form-control" defaultValue="170" min="80" max="250" step="1" required />
                      {' '}
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h11(event)} aria-label="Increase height">+</button>
                      {' '}
                      <span className="unit-label">cm</span>
                    </div>
                  </div>
                  {/* Serum Creatinine Input */}
                  <div className="form-group">
                    <label htmlFor="in-scr">Serum Creatinine (SCr)</label>
                    <div className="input-stepper-wrap">
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h12(event)} aria-label="Decrease creatinine">–</button>
                      {' '}
                      <input type="number" id="in-scr" className="form-control" defaultValue="1.2" min="0.1" max="30.0" step="0.1" required />
                      {' '}
                      <button type="button" className="btn-step" onClick={(event) => h.current && h.current.h13(event)} aria-label="Increase creatinine">+</button>
                      {' '}
                      <span className="unit-label">mg/dL</span>
                    </div>
                  </div>
                </div>
                {/* Clinical Options (RRT & Weight Basis) */}
                <div className="renal-form-grid-options">
                  <div className="form-group">
                    <label>Renal Replacement Status (RRT การฟอกไต)</label>
                    <div className="btn-toggle-group" role="group" aria-label="Renal Replacement Status">
                      <button type="button" id="btn-rrt-none" className="btn-toggle active" onClick={(event) => h.current && h.current.h14(event)}>None (ไม่ฟอกไต)</button>
                      {' '}
                      <button type="button" id="btn-rrt-hd" className="btn-toggle" onClick={(event) => h.current && h.current.h15(event)}>IHD / HD</button>
                      {' '}
                      <button type="button" id="btn-rrt-crrt" className="btn-toggle" onClick={(event) => h.current && h.current.h16(event)}>CRRT</button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Weight Calculation Basis (ฐานคิดน้ำหนัก)</label>
                    <div className="btn-toggle-group" role="group" aria-label="Weight Basis">
                      <button type="button" id="btn-wt-auto" className="btn-toggle active" onClick={(event) => h.current && h.current.h17(event)}>Auto Tiering</button>
                      {' '}
                      <button type="button" id="btn-wt-tbw" className="btn-toggle" onClick={(event) => h.current && h.current.h18(event)}>TBW</button>
                      {' '}
                      <button type="button" id="btn-wt-ibw" className="btn-toggle" onClick={(event) => h.current && h.current.h19(event)}>IBW</button>
                      {' '}
                      <button type="button" id="btn-wt-abw" className="btn-toggle" onClick={(event) => h.current && h.current.h20(event)}>ABW (40%)</button>
                    </div>
                  </div>
                </div>
              </form>
              {/* Clearance Outputs & Weight Strategy */}
              <div className="clearance-row-wrapper">
                <div className="clearance-grid">
                  {/* Cockcroft-Gault Card */}
                  <div className="clearance-card" id="card-crcl">
                    <div>
                      <div className="clearance-header">
                        <span className="clearance-title" style={{ color: "var(--brand-green-dark)" }}>Cockcroft-Gault CrCl</span>
                        {' '}
                        <span className="clearance-units">mL/min</span>
                      </div>
                      <div className="rate-large" id="out-crcl">--</div>
                    </div>
                    <div>
                      <span className="tier-badge tier-green" id="badge-crcl-tier">Tier ≥ 50</span>
                    </div>
                  </div>
                  {/* CKD-EPI 2021 Card */}
                  <div className="clearance-card card-egfr" id="card-egfr">
                    <div>
                      <div className="clearance-header">
                        <span className="clearance-title" style={{ color: "var(--brand-blue)" }}>CKD-EPI 2021 eGFR</span>
                        {' '}
                        <span className="clearance-units">mL/min/1.73m²</span>
                      </div>
                      <div className="rate-large" id="out-egfr" style={{ color: "var(--brand-blue)" }}>--</div>
                    </div>
                    <div>
                      <span className="tier-badge tier-teal" id="badge-egfr-tier">G1 Normal</span>
                    </div>
                  </div>
                </div>
                {/* Weight Strategy & Anthropometrics */}
                <div className="weight-rational-card">
                  <div className="weight-rational-title">
                    <span>Weight Strategy:</span>
                    {' '}
                    <span id="out-weight-type" style={{ color: "var(--brand-green)", fontWeight: "800" }}>TBW</span>
                    {' '}
                    <span>
                      (
                      <span id="out-weight-used">--</span>
                      {' '}kg used)
                    </span>
                  </div>
                  <div className="weight-rational-desc" id="out-weight-rationale">Evaluating weight tiering based on BMI and Devine formula...</div>
                  <div className="metric-pill-row">
                    <span className="metric-pill">
                      BMI:{' '}
                      <strong id="out-bmi">--</strong>
                      {' '}kg/m²
                    </span>
                    {' '}
                    <span className="metric-pill">
                      IBW:{' '}
                      <strong id="out-ibw">--</strong>
                      {' '}kg
                    </span>
                    {' '}
                    <span className="metric-pill">
                      AdjBW:{' '}
                      <strong id="out-abw">--</strong>
                      {' '}kg
                    </span>
                    {' '}
                    <span className="metric-pill">
                      BSA:{' '}
                      <strong id="out-bsa">--</strong>
                    </span>
                    {' '}
                    <span className="metric-pill">
                      Abs GFR:{' '}
                      <strong id="out-absgfr">--</strong>
                      {' '}mL/min
                    </span>
                  </div>
                </div>
              </div>
              {/* Discordance Alert Banner */}
              <div id="discordance-banner" className="discordance-banner" role="alert">
                <div className="discordance-title">
                  <span id="discordance-icon"></span>
                  {' '}
                  <span id="discordance-heading">Clearance Tier Discordance Detected</span>
                </div>
                <div className="discordance-body" id="discordance-text">Cockcroft-Gault CrCl and CKD-EPI eGFR classify the patient into different renal dosing tiers.</div>
              </div>
              {/* Close/Collapse Button */}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
                <button type="button" className="btn-toggle-module" onClick={(event) => h.current && h.current.h0(event)} style={{ fontSize: "0.78rem" }}>▲ ย่อเก็บรายละเอียด (Collapse)</button>
              </div>
            </div>
          </section>
          {/* ==============================================================
                   MODULE 2: Full-Width Antimicrobial Table (Zero Horizontal Scroll)
                   ============================================================== */}
          <main className="panel panel-drug-module" id="module-drugs" aria-label="Antimicrobial Dosing Protocols">
            <div className="toolbar-container">
              <h2 style={{ margin: "0", fontSize: "1.15rem", fontWeight: "800", color: "var(--text-main)", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>ตารางแนวทางการปรับขนาดยาต้านจุลชีพตามการทำงานของไต</span>
                {' '}
                <span id="active-indication-badge" className="badge-class" style={{ fontSize: "0.76rem" }}>All Antimicrobials</span>
              </h2>
              {/* View Mode Switcher */}
              <div className="drop-factor-btn-group" role="group" aria-label="View Mode">
                <button type="button" className="drop-factor-btn active" id="btn-view-table" onClick={(event) => h.current && h.current.h21(event)}>ตารางยาเทียบ CrCl & eGFR</button>
                {' '}
                <button type="button" className="drop-factor-btn" id="btn-view-cards" onClick={(event) => h.current && h.current.h22(event)}>การ์ดยาละเอียด</button>
              </div>
            </div>
            {/* Search and Discordant Filter Row */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "10px" }}>
              <div className="search-box-wrap">
                <span className="search-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
                    <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2"></circle>
                    <path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"></path>
                  </svg>
                </span>
                {' '}
                <input aria-label="Search drug name" type="text" id="drug-search-input" className="search-input" placeholder="ค้นหาชื่อยา (เช่น Meropenem, Cefepime, Colistin, Pip/Tazo)..." onInput={(event) => h.current && h.current.h23(event)} />
              </div>
              <button type="button" id="btn-filter-discordant" className="drop-factor-btn" onClick={(event) => h.current && h.current.h24(event)} style={{ border: "1px solid var(--card-border)", background: "var(--surface-hover)", minHeight: "38px", padding: "0 12px", fontSize: "0.78rem" }}>
                เฉพาะยาที่ขนาดยาต่างกัน (
                <span id="discordant-count">0</span>
                )
              </button>
              {' '}
              <span id="table-count-badge" className="badge-class" style={{ minHeight: "38px", display: "inline-flex", alignItems: "center", fontWeight: "700", fontSize: "0.78rem" }}>29 รายการ</span>
            </div>
            {/* Compact Disease Protocol Filter Chips */}
            <div>
              <div className="filter-chip-container" role="toolbar" aria-label="Disease Protocol Filter Chips">
                <button type="button" className="filter-chip active" id="chip-all" onClick={(event) => h.current && h.current.h25(event)}>All Antimicrobials</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-meningitis" onClick={(event) => h.current && h.current.h26(event)}>Meningitis</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-cap" onClick={(event) => h.current && h.current.h27(event)}>CAP</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-hap_vap" onClick={(event) => h.current && h.current.h28(event)}>HAP / VAP</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-uti_pyelo" onClick={(event) => h.current && h.current.h29(event)}>Complicated UTI / Pyelo</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-intra_abdominal" onClick={(event) => h.current && h.current.h30(event)}>Intra-abdominal</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-skin_soft_tissue" onClick={(event) => h.current && h.current.h31(event)}>Skin & Soft Tissue</button>
                {' '}
                <button type="button" className="filter-chip" id="chip-sepsis_unknown" onClick={(event) => h.current && h.current.h32(event)}>Sepsis / Septic Shock</button>
              </div>
            </div>
            {/* Indication Clinical Guidance Banner */}
            <div id="indication-guidance-box" className="warning-box" style={{ display: "none", marginBottom: "12px", background: "var(--brand-blue-light)", borderLeftColor: "var(--brand-blue)" }}>
              <strong id="guidance-title" style={{ color: "var(--brand-blue)" }}>Clinical Guidance:</strong>
              <div id="guidance-body" style={{ marginTop: "4px", color: "var(--text-main)" }}>--</div>
            </div>
            {/* Full Width Comparison Table (Zero Horizontal Scroll) */}
            <div id="abx-table-container" className="table-responsive-wrap">
              <table className="dual-abx-table" aria-label="Antimicrobial Dosing Comparison Table by CrCl and eGFR">
                <thead>
                  <tr>
                    <th>ชื่อยา (Drug & Route / Class)</th>
                    <th>ขนาดปกติ (Normal)</th>
                    <th style={{ color: "var(--brand-green-dark)" }}>ขนาดยาตาม CrCl</th>
                    <th style={{ color: "var(--brand-blue)" }}>ขนาดยาตาม eGFR</th>
                    <th>ความสอดคล้อง</th>
                    <th>จุดเน้นทางคลินิก (Pearls)</th>
                    <th style={{ textAlign: "right" }}>จัดการ</th>
                  </tr>
                </thead>
                <tbody id="abx-table-body">
                  {/* Populated dynamically by renderDualAbxTable() */}
                </tbody>
              </table>
            </div>
            {/* Detailed Card View (Preserved for mode switch) */}
            <div className="abx-cards-grid" id="abx-cards-container" style={{ display: "none" }}>
              {/* Populated dynamically by renderAntibioticCards() */}
            </div>
            {/* One-Click Prescription Note Generator (Zero-PHI Compliant) */}
            <section className="rx-preview-card" aria-label="Prescription Note Generator">
              <div className="rx-preview-header">
                <div className="rx-preview-title">
                  <span>Clinical Prescription Note</span>
                  {' '}
                  <span style={{ fontSize: "0.72rem", fontWeight: "700", color: "var(--clin-ok)", background: "var(--clin-ok-bg)", padding: "2px 8px", borderRadius: "10px" }}>{' '}ZERO-PHI COMPLIANT{' '}</span>
                </div>
                <button type="button" className="btn-action-copy" onClick={(event) => h.current && h.current.h33(event)} aria-label="Copy Rx Note to Clipboard">Copy Clinical Note</button>
              </div>
              <div id="rx-note-text" className="rx-text-area" role="textbox" aria-readonly="true">Please calculate parameters and select an antimicrobial to view clinical prescription note.</div>
            </section>
          </main>
        </div>
      </div>
      {/* 6-Tier Stanford Reference Modal */}
      <div id="tier-modal" className="modal-backdrop" onClick={(event) => h.current && h.current.h34(event)}>
        <div className="modal-card" onClick={(event) => h.current && h.current.h35(event)}>
          <div className="modal-header">
            <h3 className="modal-title" id="modal-drug-title">Antimicrobial Renal Dosing Table</h3>
            <button type="button" className="btn-modal-close" onClick={(event) => h.current && h.current.h36(event)} aria-label="Close modal">×</button>
          </div>
          <div id="modal-content-body">
            {/* Injected dynamically */}
          </div>
        </div>
      </div>
      {/* Toast Notification Element */}
      <div id="toast-msg" role="status" aria-live="polite">✓ Copied to Clipboard!</div>
      {/* ======================================================================
           SCRIPT: Logic, Reactivity & Event Wiring
           ====================================================================== */}
      {' '}
      {' '}
    </PageShell>
  );
}
