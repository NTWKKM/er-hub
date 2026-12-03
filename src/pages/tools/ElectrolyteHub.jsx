import { useEffect, useRef } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_PRINT_SHEETS } from './sheets.js';
import pageCss from './electrolyte-hub.css?inline';
import { mount } from './scripts/electrolyte-hub.js';

// Electrolyte and acid-base diagnosis and replacement orders.
export default function ElectrolyteHub() {
  const h = useRef(null);
  useEffect(() => {
    const m = mount();
    h.current = m.handlers;
    return () => { h.current = null; m.cleanup(); };
  }, []);
  return (
    <PageShell
      title="Electrolyte & Acid-Base Hub — ED MNRH"
      barTitle={"Electrolyte & Acid-Base Hub"}
      bodyClass="theme-neutral"
      sheets={[...BASE_PRINT_SHEETS, pageCss]}
    >
      <div className="container">
        {/* ══ Unified Patient & Quick Lab Command Board ══ */}
        <div className="patient-card">
          {/* Top Patient Demographics Row */}
          <div className="patient-card-header">
            <div className="patient-demographics-row">
              <div className="pt-field">
                <label htmlFor="pt-hn">HN:</label>
                {' '}
                <input type="text" id="pt-hn" className="input-control-sm" style={{ width: "130px" }} defaultValue="" placeholder="" />
              </div>
              <div className="pt-field">
                <label htmlFor="pt-weight">Wt:</label>
                {' '}
                <input type="number" id="pt-weight" className="input-control-sm" style={{ width: "65px" }} defaultValue="" min="5" max="250" step="0.5" />
                {' '}
                <span style={{ fontSize: "11px", color: "var(--graphite)", fontWeight: "600" }}>kg</span>
              </div>
              <div className="pt-field">
                <label htmlFor="pt-age">Age:</label>
                {' '}
                <input type="number" id="pt-age" className="input-control-sm" style={{ width: "55px" }} defaultValue="" min="0" max="120" />
                {' '}
                <span style={{ fontSize: "11px", color: "var(--graphite)", fontWeight: "600" }}>yr</span>
              </div>
              <div className="pt-field">
                <label>Sex:</label>
                <div className="segmented-control" role="radiogroup" aria-label="Biological Sex">
                  <label className="segmented-option">
                    {' '}
                    <input type="radio" name="pt-sex" value="male" defaultChecked />
                    {' '}
                    <span>♂ Male</span>
                    {' '}
                  </label>
                  {' '}
                  <label className="segmented-option">
                    {' '}
                    <input type="radio" name="pt-sex" value="female" />
                    {' '}
                    <span>♀ Female</span>
                    {' '}
                  </label>
                </div>
              </div>
              <div className="pt-telemetry-badge">
                <div className="telemetry-item">
                  <span className="telemetry-label">TBW:</span>
                  {' '}
                  <strong id="disp-tbw" className="telemetry-val" style={{ color: "var(--signal-blue)" }}>--</strong>
                </div>
                <div className="telemetry-item" style={{ borderLeft: "1px solid var(--rule-dark)", paddingLeft: "8px" }}>
                  <span className="telemetry-label">Renal:</span>
                  {' '}
                  <strong id="disp-renal-tier" className="telemetry-val" style={{ color: "var(--signal-emerald)" }}>--</strong>
                </div>
                <div className="telemetry-item" style={{ borderLeft: "1px solid var(--rule-dark)", paddingLeft: "8px" }}>
                  <span className="telemetry-label">Albumin:</span>
                  {' '}
                  <strong id="disp-alb-status" className="telemetry-val" style={{ color: "var(--signal-emerald)" }}>--</strong>
                </div>
              </div>
            </div>
            <div className="pt-header-actions">
              <button type="button" id="btn-load-normal-labs" className="btn-xs" title="Load Standard Normal Values">↺ Normal Labs</button>
              {' '}
              <button type="button" id="btn-clear-labs" className="btn-xs" title="Clear all lab inputs">Clear</button>
              {' '}
              <button type="button" id="btn-toggle-flowsheet" className="btn-xs" title="Expand or Collapse Lab Flowsheet">
                <span id="toggle-flowsheet-icon">▲</span>
                {' '}Flowsheet
              </button>
            </div>
          </div>
          {/* Integrated Inline Lab Flowsheet Panel (Live Two-Way Reactive & Range Color Highlighted) */}
          <div id="inline-lab-flowsheet" className="patient-flowsheet-body">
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
                    <input type="number" id="fs-na" className="fs-input" defaultValue="" step="0.5" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-k">K⁺ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-k" className="fs-input" defaultValue="" step="0.1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-cl">Cl⁻ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-cl" className="fs-input" defaultValue="" step="0.5" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-hco3">HCO₃⁻ (mEq/L)</label>
                    {' '}
                    <input type="number" id="fs-hco3" className="fs-input" defaultValue="" step="0.5" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-bun">BUN (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-bun" className="fs-input" defaultValue="" step="1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-cr">Cr (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-cr" className="fs-input" defaultValue="" step="0.1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-glu">Glucose (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-glu" className="fs-input" defaultValue="" step="1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-egfr">eGFR (mL/min)</label>
                    {' '}
                    <input type="number" id="fs-egfr" className="fs-input" defaultValue="" step="1" />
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
                    <input type="number" id="fs-ica" className="fs-input" defaultValue="" step="0.01" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-total-ca">Total Ca (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-total-ca" className="fs-input" defaultValue="" step="0.1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-alb">Albumin (g/dL)</label>
                    {' '}
                    <input type="number" id="fs-alb" className="fs-input" defaultValue="" step="0.1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-mg">Mg²⁺ (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-mg" className="fs-input" defaultValue="" step="0.1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-po4">PO₄³⁻ (mg/dL)</label>
                    {' '}
                    <input type="number" id="fs-po4" className="fs-input" defaultValue="" step="0.1" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-ph">Blood pH</label>
                    {' '}
                    <input type="number" id="fs-ph" className="fs-input" defaultValue="" step="0.01" />
                  </div>
                  <div className="fs-field" style={{ gridColumn: "span 2" }}>
                    <label htmlFor="fs-pco2">Blood pCO₂ (mmHg)</label>
                    {' '}
                    <input type="number" id="fs-pco2" className="fs-input" defaultValue="" step="1" />
                  </div>
                </div>
              </div>
              {/* 3. Osmolality & Urinalysis Profile */}
              <div className="flowsheet-panel flowsheet-panel-emerald">
                <div className="flowsheet-panel-title">
                  <span style={{ color: "var(--signal-emerald)" }}>3. Osmolality & Urine</span>
                  {' '}
                  <span className="panel-tag">Excretion</span>
                </div>
                <div className="flowsheet-fields-grid">
                  <div className="fs-field">
                    <label htmlFor="fs-osm">Serum Osm</label>
                    {' '}
                    <input type="number" id="fs-osm" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-ethanol">Ethanol</label>
                    {' '}
                    <input type="number" id="fs-ethanol" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-na">Urine Na⁺</label>
                    {' '}
                    <input type="number" id="fs-u-na" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-k">Urine K⁺</label>
                    {' '}
                    <input type="number" id="fs-u-k" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-cl">Urine Cl⁻</label>
                    {' '}
                    <input type="number" id="fs-u-cl" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-cr">Urine Cr</label>
                    {' '}
                    <input type="number" id="fs-u-cr" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-urea">Urine Urea</label>
                    {' '}
                    <input type="number" id="fs-u-urea" className="fs-input" defaultValue="" />
                  </div>
                  <div className="fs-field">
                    <label htmlFor="fs-u-urate">Urine Urate</label>
                    {' '}
                    <input type="number" id="fs-u-urate" className="fs-input" defaultValue="" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* ══ Accessible Navigation Tabs (Segmented Control) ══ */}
        <div className="tab-bar-container">
          <div className="tab-bar" role="tablist" aria-label="Electrolyte and Acid-Base Disorder Modules">
            <button type="button" role="tab" aria-selected="true" aria-controls="tab-sodium" id="tab-btn-sodium" className="tab-btn active" data-tab="tab-sodium">Sodium (Na⁺)</button>
            {' '}
            <button type="button" role="tab" aria-selected="false" aria-controls="tab-potassium" id="tab-btn-potassium" className="tab-btn" data-tab="tab-potassium">Potassium (K⁺)</button>
            {' '}
            <button type="button" role="tab" aria-selected="false" aria-controls="tab-acidosis" id="tab-btn-acidosis" className="tab-btn" data-tab="tab-acidosis">Metabolic Acidosis</button>
            {' '}
            <button type="button" role="tab" aria-selected="false" aria-controls="tab-minerals" id="tab-btn-minerals" className="tab-btn" data-tab="tab-minerals">Calcium, Mg & PO₄</button>
            {' '}
            <button type="button" role="tab" aria-selected="false" aria-controls="tab-gaps" id="tab-btn-gaps" className="tab-btn" data-tab="tab-gaps">Gaps & Excretions</button>
            {' '}
            <button type="button" role="tab" aria-selected="false" aria-controls="tab-workup" id="tab-btn-workup" className="tab-btn" data-tab="tab-workup">Diagnostic Work-up</button>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 1: SODIUM (Na+)
      ════════════════════════════════════════ */}
        <div id="tab-sodium" role="tabpanel" aria-labelledby="tab-btn-sodium" className="tab-panel active">
          {/* 🔵 PART A: HYPONATREMIA MANAGEMENT */}
          <div className="partition-header partition-hypo">
            <span>{"Part A: Hyponatremia management (Na⁺ < 135 mEq/L)"}</span>
            {' '}
            <span style={{ fontSize: "11px", fontWeight: "600" }}>2026 ESE / ERBP Guidelines</span>
          </div>
          {/* Hyperglycemia Sodium Correction */}
          <div className="card" style={{ marginBottom: "16px" }}>
            <div className="card-header">
              <span>1. Hyperglycemia-Corrected Sodium (Pseudohyponatremia from Glucose Shift)</span>
              {' '}
              <span className="u-small">Hillier & Katz Models</span>
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label htmlFor="na-measured">Measured Serum Na⁺ (mEq/L)</label>
                {' '}
                <input type="number" id="na-measured" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" step="0.5" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="110">110</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="115">115</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="120">120</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="125">125</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-measured" data-val="130">130</button>
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="na-glucose">Serum Glucose (mg/dL)</label>
                {' '}
                <input type="number" id="na-glucose" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" step="1" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="100">100</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="250">250</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="450">450</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="na-glucose" data-val="650">650</button>
                </div>
              </div>
            </div>
            <div className="card-sub" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--graphite)" }}>Corrected Na⁺ (Hillier 2.4/2.0 factor):</span>
                {' '}
                <span id="disp-corr-na-hillier" style={{ fontFamily: "var(--font-mono)", fontSize: "1.3rem", fontWeight: "700", color: "var(--signal-orange)", marginLeft: "8px" }}>--</span>
                {' '}
                <span style={{ fontSize: "12px", color: "var(--graphite)" }}>mEq/L</span>
              </div>
              <div style={{ fontSize: "12px", color: "var(--graphite)" }}>
                Katz (1.6 factor):{' '}
                <strong id="disp-corr-na-katz">--</strong>
                {' '}mEq/L
              </div>
            </div>
          </div>
          <div id="na-hyper-contraindicated-alert" className="alert-box alert-danger" style={{ display: "none", marginBottom: "14px" }}>
            <span>
              <strong>CONTRAINDICATION ALERT (Hypernatremia / Normonatremia):</strong>
              {' '}Patient's measured Na⁺ is{' '}
              <strong id="disp-na-contra-val">--</strong>
              {' '}mEq/L (≥ 135 mEq/L).{' '}
              <strong>Hypertonic Saline (3% NaCl) bolus and sodium-raising infusions are STRICTLY CONTRAINDICATED</strong>
              {' '}(will worsen hyperosmolality and risk cerebral demyelination/hemorrhage). Please use{' '}
              <strong>PART B below</strong>
              {' '}for Hypernatremia Free Water Deficit (FWD) management.
            </span>
          </div>
          <div className="grid-2">
            {/* Acute Severe Hyponatremia Bolus */}
            <div className="card">
              <div className="card-header u-red">
                <span>Severe Symptomatic Hyponatremia (Herniation / Seizures / Coma)</span>
              </div>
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
                  <div id="disp-3pct-bolus-subtitle" style={{ fontSize: "12px", color: "var(--clin-danger-tint)" }}>Infuse over 10-20 minutes</div>
                </div>
                <div id="disp-3pct-bolus" className="stat-value" style={{ color: "var(--clin-warn-tint)" }}>
                  100 - 150{' '}
                  <span className="stat-unit" style={{ color: "var(--clin-warn-tint)" }}>mL</span>
                </div>
              </div>
              <ul style={{ fontSize: "12px", color: "var(--ink)", paddingLeft: "18px", margin: "8px 0", lineHeight: "1.45" }}>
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
              <div className="card-header">
                <span>Adrogué-Madias Formula (Slow Infusion Planning)</span>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="na-fluid-choice">Select IV Solution</label>
                <select id="na-fluid-choice" className="input-control-sm" style={{ height: "38px", width: "100%" }} defaultValue="nacl_3">
                  <option value="nacl_3" data-legacy-selected>3% NaCl (Hypertonic) — 513 mEq/L</option>
                  <option value="nacl_09">0.9% NaCl (Normal Saline) — 154 mEq/L</option>
                  <option value="lr">Lactated Ringer's — 130 mEq/L</option>
                  <option value="nacl_045">0.45% NaCl — 77 mEq/L (Caution: Hypotonic)</option>
                  <option value="d5w">5% Dextrose in Water (D5W) — 0 mEq/L (Contraindicated in Hyponatremia)</option>
                </select>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="na-target-delta">Target Na⁺ Rise in 24h (mEq/L)</label>
                <div className="slider-row">
                  <input aria-label="Target sodium correction slider" type="range" id="na-target-slider" className="slider-control" min="2" max="10" defaultValue="6" step="1" />
                  {' '}
                  <input type="number" id="na-target-delta" className="input-control-sm" defaultValue="6" min="2" max="10" style={{ width: "70px", height: "36px" }} />
                </div>
              </div>
              <div id="na-fluid-alert" className="alert-box alert-warning" style={{ display: "none", marginBottom: "8px" }}>
                <span>
                  Selected fluid is hypotonic relative to serum sodium and will lower Na⁺ further. Use hypertonic 3% NaCl or 0.9% NaCl for hyponatremia.
                </span>
              </div>
              <div className="stat-banner">
                <div>
                  <div className="stat-label">Expected ΔNa⁺ per 1L Fluid</div>
                  <div className="stat-label" style={{ fontSize: "10px", color: "var(--color-on-dark)" }}>(Infusate Na - Serum Na) / (TBW + 1)</div>
                </div>
                <div id="disp-delta-na-liter" className="stat-value">
                  --{' '}
                  <span className="stat-unit">mEq/L</span>
                </div>
              </div>
              <div className="card-sub u-row">
                <span style={{ fontSize: "12px", fontWeight: "700" }}>Calculated Infusion Rate:</span>
                {' '}
                <span id="disp-adrogue-rate" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", fontSize: "1.15rem", color: "var(--signal-orange)" }}>-- mL/hr</span>
              </div>
            </div>
          </div>
          {/* 🔴 PART B: HYPERNATREMIA MANAGEMENT */}
          <div className="partition-header partition-hyper" style={{ marginTop: "24px" }}>
            <span>{"Part B: Hypernatremia management (Na⁺ > 145 mEq/L)"}</span>
          </div>
          <div className="card">
            <div className="card-header">
              <span>Hypernatremia & Free Water Deficit (FWD)</span>
              {' '}
              <span className="u-small">Target Na⁺: 140 mEq/L</span>
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label htmlFor="hyperna-val">Current Serum Na⁺ (mEq/L)</label>
                {' '}
                <input type="number" id="hyperna-val" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" min="141" max="190" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="150">150</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="155">155</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="160">160</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hyperna-val" data-val="170">170</button>
                </div>
              </div>
              <div>
                <div className="stat-banner" style={{ background: "var(--color-accent)" }}>
                  <div>
                    <div className="stat-label">Total Free Water Deficit</div>
                    <div style={{ fontSize: "11px", color: "var(--color-on-dark)" }}>TBW × [(Na / 140) - 1]</div>
                  </div>
                  <div id="disp-fwd-liters" className="stat-value" style={{ color: "var(--color-on-dark)" }}>
                    --{' '}
                    <span className="stat-unit u-on-dark">L</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="alert-box alert-info u-mt10">
              <span>
                <strong>Safe Correction Ceiling:</strong>
                {' '}Decrease serum Na⁺ by{' '}
                <strong>≤ 10 mEq/L in 24 hours</strong>
                {' '}(approx. 0.5 mEq/L/hr) to prevent cerebral edema. Initial D5W infusion:{' '}
                <strong id="disp-fwd-d5w-rate">-- mL/hr</strong>
                {' '}(+ replace ongoing water losses). Enteral water via NG tube is preferred if gut is functional.
              </span>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 2: POTASSIUM (K+)
      ════════════════════════════════════════ */}
        <div id="tab-potassium" role="tabpanel" aria-labelledby="tab-btn-potassium" className="tab-panel">
          {/* 🔴 PART A: HYPERKALEMIA PROTOCOL */}
          <div className="partition-header partition-hyper">
            <span>{"Part A: Hyperkalemia management (K⁺ > 5.0 mEq/L)"}</span>
          </div>
          <div id="k-hypo-contraindicated-alert" className="alert-box alert-danger" style={{ display: "none", marginBottom: "14px" }}>
            <span>
              <strong>CONTRAINDICATION ALERT (Hypokalemia):</strong>
              {' '}Patient's serum K⁺ is{' '}
              <strong id="disp-k-contra-val">--</strong>
              {' '}{"mEq/L (< 3.5 mEq/L)."}{' '}
              <strong>Insulin, Salbutamol, and Potassium-lowering agents are STRICTLY CONTRAINDICATED</strong>
              {' '}(will drive potassium lower and precipitate fatal arrhythmias or cardiac arrest). Please follow{' '}
              <strong>PART B below</strong>
              {' '}for Potassium repletion.
            </span>
          </div>
          {/* Emergency Protocol */}
          <div className="card" style={{ borderLeft: "4px solid var(--signal-red)", marginBottom: "16px" }}>
            <div className="card-header u-red">
              <span>1. Emergency Hyperkalemia Protocol ("C-BIG-K-Drop") — K⁺ ≥ 6.5 or ECG Changes</span>
            </div>
            <div className="alert-box alert-info">
              <span>
                <strong>2026 Toxicology Recheck ("Stone Heart" Debunked):</strong>
                {' '}IV Calcium Gluconate is{' '}
                <strong>SAFE</strong>
                {' '}and must NOT be withheld in hyperkalemic cardiac instability even if the patient is on Digoxin.
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "12px", marginTop: "10px" }}>
              {/* Step 1 */}
              <div className="card-sub u-edge-danger">
                <strong style={{ color: "var(--clin-danger)", fontSize: "12px" }}>1. Membrane Stabilization (Immediate)</strong>
                <p className="u-line">
                  •{' '}
                  <strong>10% Calcium Gluconate 10-20 mL IV</strong>
                  {' '}over 2-5 min (or 10% Calcium Chloride 5-10 mL central/arrest). Onset: 1-3 min, duration: 30-60 min.
                </p>
              </div>
              {/* Step 2 */}
              <div className="card-sub" style={{ borderLeft: "3px solid var(--color-accent-mid)" }}>
                <strong style={{ color: "var(--color-accent-mid)", fontSize: "12px" }}>2. Intracellular Shifting (Rapid)</strong>
                <p className="u-line">
                  •{' '}
                  <strong>Regular Insulin 10 units IV + D50W 50 mL (25g)</strong>
                  {' '}over 5 min.
                  <br />
                  •{' '}
                  <strong>Salbutamol 10-20 mg</strong>
                  {' '}nebulized.
                  <br />
                  •{' '}
                  <strong>7.5% NaHCO₃ 50-100 mL (44.6-89.2 mEq)</strong>
                  {' '}[TH] or{' '}
                  <strong>8.4% NaHCO₃ 50-100 mEq</strong>
                  {' '}{"(if pH < 7.20)."}
                </p>
              </div>
              {/* Step 3 */}
              <div className="card-sub" style={{ borderLeft: "3px solid var(--clin-ok-fill)" }}>
                <strong style={{ color: "var(--clin-ok)", fontSize: "12px" }}>3. Elimination (Definitive)</strong>
                <p className="u-line">
                  •{' '}
                  <strong>Furosemide 40-80 mg IV</strong>
                  .
                  <br />
                  •{' '}
                  <strong>Lokelma (SZC) 10g PO</strong>
                  {' '}TID (Avoid Kayexalate/SPS due to colonic necrosis).
                  <br />
                  •{' '}
                  <strong>Emergent Hemodialysis</strong>
                  {' '}if refractory.
                </p>
              </div>
            </div>
          </div>
          {/* General / Non-Emergent Hyperkalemia Card */}
          <div className="card" style={{ marginBottom: "20px" }}>
            <div className="card-header">
              <span>2. General / Non-Emergent Hyperkalemia Management (K⁺ 5.5 - 6.4 mEq/L without ECG changes)</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "10px", fontSize: "12px" }}>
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
          <div className="partition-header partition-hypo">
            <span>{"Part B: Hypokalemia management & IV drip calculator (K⁺ < 3.5 mEq/L)"}</span>
          </div>
          <div className="grid-2">
            {/* Hypokalemia Deficit & ROMK Lock */}
            <div className="card">
              <div className="card-header">
                <span>Hypokalemia Deficit & The ROMK Magnesium Gate</span>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="hypok-val">Serum K⁺ (mEq/L)</label>
                {' '}
                <input type="number" id="hypok-val" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" step="0.1" min="1.0" max="10.0" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="2.0">2.0</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="2.5">2.5</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="2.8">2.8</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="hypok-val" data-val="3.2">3.2</button>
                </div>
              </div>
              <div className="stat-banner">
                <div>
                  <div className="stat-label">Estimated Total Body Deficit</div>
                  <div id="disp-hypok-severity" style={{ fontSize: "11px", color: "var(--color-on-dark)" }}>--</div>
                </div>
                <div id="disp-hypok-deficit" className="stat-value">
                  --{' '}
                  <span className="stat-unit">mEq</span>
                </div>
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
              <div className="card-header">
                <span>IV Potassium Drip Auto-Generator</span>
              </div>
              {/* Explicit Route Switch */}
              <div className="input-group u-mb10">
                <label>Administration Route</label>
                <div className="radio-group">
                  <label className="radio-label">
                    {' '}
                    <input type="radio" name="k-iv-route" value="peripheral" defaultChecked />
                    {' '}
                    <span>Peripheral IV (Max 40 mEq/L, 10-20 mEq/hr)</span>
                    {' '}
                  </label>
                  {' '}
                  <label className="radio-label">
                    {' '}
                    <input type="radio" name="k-iv-route" value="central" />
                    {' '}
                    <span>Central Line / CVC (Max 100 mEq/L, 20-40 mEq/hr)</span>
                    {' '}
                  </label>
                </div>
              </div>
              <div className="grid-2 u-mb8">
                <div className="input-group">
                  <label htmlFor="k-iv-fluid">Carrier Fluid Bottle</label>
                  <select id="k-iv-fluid" className="input-control-sm" style={{ height: "38px", width: "100%" }} defaultValue="1000_nss">
                    <option value="1000_nss" data-legacy-selected>0.9% NaCl (NSS) 1,000 mL</option>
                    <option value="1000_half_nss">0.45% NaCl 1,000 mL</option>
                    <option value="1000_d5w">D5W 1,000 mL</option>
                    <option value="500_nss">0.9% NaCl 500 mL</option>
                  </select>
                </div>
                <div className="input-group">
                  <label htmlFor="k-iv-meq">KCl Added to Bottle (mEq)</label>
                  <select id="k-iv-meq" className="input-control-sm" style={{ height: "38px", width: "100%" }} defaultValue="40">
                    <option value="20">20 mEq</option>
                    <option value="30">30 mEq</option>
                    <option value="40" data-legacy-selected>40 mEq (Peripheral ceiling in 1,000 mL)</option>
                    <option value="60">60 mEq (Central line recommended)</option>
                    <option value="80">80 mEq (Central line only)</option>
                  </select>
                </div>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="k-iv-rate-input">IV Pump Infusion Rate (mL/hr)</label>
                <div className="slider-row">
                  <input aria-label="IV potassium infusion rate slider" type="range" id="k-iv-rate-slider" className="slider-control" min="20" max="250" defaultValue="100" step="10" />
                  {' '}
                  <input type="number" id="k-iv-rate-input" className="input-control-sm" defaultValue="100" min="10" max="300" style={{ width: "80px", height: "36px" }} />
                </div>
              </div>
              <div className="stat-banner" style={{ background: "var(--color-accent)" }}>
                <div>
                  <div className="stat-label">Delivered K⁺ Rate & Duration</div>
                  <div id="disp-k-duration" style={{ fontSize: "11px", color: "var(--color-paper-2)" }}>10.0 hours per 1,000 mL bottle</div>
                </div>
                <div id="disp-k-delivery-rate" className="stat-value" style={{ color: "var(--color-on-dark)" }}>
                  4.0{' '}
                  <span className="stat-unit u-on-dark">mEq/hr</span>
                </div>
              </div>
              <div id="k-safety-alert" className="alert-box alert-success" style={{ marginTop: "6px" }}>
                <span>✓ Parameters within safe clinical limits for Peripheral line.</span>
              </div>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 3: METABOLIC ACIDOSIS
      ════════════════════════════════════════ */}
        <div id="tab-acidosis" role="tabpanel" aria-labelledby="tab-btn-acidosis" className="tab-panel">
          <div id="acid-alkalemia-alert" className="alert-box alert-danger" style={{ display: "none", marginBottom: "14px" }}>
            <span>
              <strong>CONTRAINDICATION ALERT (Alkalemia):</strong>
              {' '}Blood pH is{' '}
              <strong id="disp-acid-ph-val">--</strong>
              {' '}(≥ 7.45) or Serum HCO₃⁻ is{' '}
              <strong id="disp-acid-hco3-val">--</strong>
              {' '}mEq/L.{' '}
              <strong>Intravenous Sodium Bicarbonate is STRICTLY CONTRAINDICATED</strong>
              {' '}(will worsen metabolic alkalosis, drop ionized calcium causing tetany, trigger hypokalemia, and impair tissue oxygen delivery).
            </span>
          </div>
          <div className="grid-2">
            {/* Bicarbonate Deficit Calculator */}
            <div className="card">
              <div className="card-header">
                <span>Bicarbonate Deficit & Dosing Planner</span>
                {' '}
                <span className="u-small">f_VD: 0.5 (Std) / 0.8 (Severe)</span>
              </div>
              <div className="input-group" style={{ marginBottom: "12px" }}>
                <label htmlFor="acid-formulation">Select NaHCO₃ Formulation</label>
                <select id="acid-formulation" className="input-control-sm" style={{ height: "38px", width: "100%" }} defaultValue="75">
                  <option value="75" data-legacy-selected>7.5% NaHCO₃ (Thailand / GPO) — 44.6 mEq / 50 mL amp (~1,785 mOsm/L)</option>
                  <option value="84">8.4% NaHCO₃ (International Standard) — 50.0 mEq / 50 mL amp (~2,000 mOsm/L)</option>
                </select>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="acid-hco3-curr">Current Serum HCO₃⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="acid-hco3-curr" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" step="0.5" />
                  <div className="chip-group">
                    <span className="u-hint">Presets:</span>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="6">6</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="8">8</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="12">12</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-hco3-curr" data-val="15">15</button>
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="acid-hco3-target">Target HCO₃⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="acid-hco3-target" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="15" step="0.5" />
                </div>
              </div>
              <div className="input-group u-mt10">
                <label className="radio-label" style={{ display: "inline-flex" }}>
                  {' '}
                  <input type="checkbox" id="acid-severe-switch" />
                  {' '}
                  <span>{"Severe Acidemia (pH < 7.10 / Intracellular buffer saturated, f_VD = 0.8)"}</span>
                  {' '}
                </label>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px" }}>
                <div>
                  <div className="stat-label">Calculated Total Body Deficit</div>
                  <div id="disp-bicarb-half" style={{ fontSize: "11px", color: "var(--color-on-dark)" }}>--</div>
                </div>
                <div id="disp-bicarb-total" className="stat-value">
                  --{' '}
                  <span className="stat-unit">mEq</span>
                </div>
              </div>
              {/* Slow IV Push & Continuous Infusion Cards */}
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-amber)" }}>
                <strong style={{ fontSize: "12px", color: "var(--ink)" }}>Acute / Slow IV Push (Undiluted in Emergencies):</strong>
                <p id="disp-bicarb-push-dose" style={{ fontSize: "12px", margin: "4px 0 0", color: "var(--graphite)" }}>
                  Give{' '}
                  <strong>1 - 2 ampules (50 - 100 mL = 44.6 - 89.2 mEq of 7.5% NaHCO₃)</strong>
                  {' '}slow IV push over 2 - 5 min for acute severe instability.
                </p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-blue)", marginTop: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
                  <strong style={{ fontSize: "12px", color: "var(--ink)" }}>Isotonic Continuous Infusion Recipe (~150 mEq/L):</strong>
                  {' '}
                  <span id="disp-bicarb-form-badge" style={{ fontSize: "11px", fontWeight: "700", color: "var(--signal-orange)" }}>7.5% GPO</span>
                </div>
                <p id="disp-bicarb-recipe" style={{ fontSize: "12px", margin: "4px 0 0", color: "var(--graphite)", lineHeight: "1.45" }}>
                  Add{' '}
                  <strong>3.5 ampules (175 mL = 156 mEq) of 7.5% NaHCO₃</strong>
                  {' '}into{' '}
                  <strong>825-850 mL D5W</strong>
                  {' '}(or{' '}
                  <strong>2 ampules in 400-500 mL D5W</strong>
                  ) to yield ~150 mEq/L. Infuse at{' '}
                  <strong>100 - 250 mL/hr</strong>
                  .
                </p>
              </div>
            </div>
            {/* Evidence-Based Indications & BICAR-ICU Statistics */}
            <div className="card">
              <div className="card-header">
                <span>Evidence-Based Indication Filter & BICAR-ICU</span>
              </div>
              <div className="input-group u-mb10">
                <label htmlFor="acid-etiology">Clinical Syndrome</label>
                <select id="acid-etiology" className="input-control-sm" style={{ height: "38px", width: "100%" }} defaultValue="lactic_sepsis">
                  <option value="lactic_sepsis" data-legacy-selected>Sepsis / Lactic Acidosis</option>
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
                  <input type="number" id="acid-ph" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" step="0.01" min="6.5" max="7.8" />
                  <div className="chip-group">
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="6.85">6.85</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="7.05">7.05</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="7.12">7.12</button>
                    {' '}
                    <button type="button" className="chip-btn" data-set="acid-ph" data-val="7.25">7.25</button>
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="acid-aki-stage">AKI Stage (KDIGO/AKIN)</label>
                  <select id="acid-aki-stage" className="input-control-sm" style={{ height: "38px", width: "100%" }} defaultValue="">
                    <option value="" data-legacy-selected>Not stated</option>
                    <option value="0">No AKI</option>
                    <option value="1">Stage 1</option>
                    <option value="2">Stage 2-3 (BICAR-ICU Stratum)</option>
                  </select>
                </div>
              </div>
              <div className="input-group" style={{ marginTop: "8px" }}>
                <label htmlFor="acid-pco2">Blood pCO₂ (mmHg, optional)</label>
                {' '}
                <input type="number" id="acid-pco2" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" min="10" max="120" />
              </div>
              <div id="disp-acid-guidance" className="alert-box alert-warning" style={{ marginTop: "12px" }}></div>
              {/* Salicylate Urinary Alkalinization Dynamic Card */}
              <div id="salicylate-protocol-card" className="card-sub" style={{ display: "none", borderLeft: "3px solid var(--clin-neuro)", background: "var(--clin-neuro-bg)" }}>
                <strong style={{ color: "var(--clin-neuro-deep)", fontSize: "12px" }}>Salicylate Urinary Alkalinization Protocol (Aspirin Toxicity):</strong>
                <ul style={{ fontSize: "12px", margin: "4px 0 0", paddingLeft: "18px", color: "var(--clin-neuro-deep)", lineHeight: "1.45" }}>
                  <li>
                    <strong>Target:</strong>
                    {' '}Urine pH{' '}
                    <strong>7.5 - 8.0</strong>
                    {' '}(Blood pH ≤ 7.55).
                  </li>
                  <li>
                    <strong>Recipe:</strong>
                    {' '}
                    <span id="disp-salicylate-recipe">3.5 amp (156 mEq) 7.5% NaHCO₃ + 20 - 40 mEq KCl in 850 mL D5W</span>
                    .
                  </li>
                  <li>
                    <strong>Calculated Infusion Rate:</strong>
                    {' '}
                    <strong id="disp-salicylate-rate">120 mL/hr</strong>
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
            <div className="card-header u-red">
              <span>Emergent Indications for Renal Replacement Therapy (RRT / Dialysis) — "AEIOU" Criteria</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", fontSize: "12px" }}>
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
            <div className="card-header" style={{ color: "var(--signal-amber)" }}>
              <span>5 Critical Hazards of IV Sodium Bicarbonate</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", fontSize: "12px" }}>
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
        <div id="tab-minerals" role="tabpanel" aria-labelledby="tab-btn-minerals" className="tab-panel">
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
              <div className="card-header u-blue">
                <span>1. Calcium (Ca²⁺) Assessment</span>
              </div>
              <div className="input-group u-mb8">
                <label htmlFor="min-ica">Direct Ionized Ca²⁺ (mmol/L) [Priority]</label>
                {' '}
                <input type="number" id="min-ica" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px", width: "100%" }} defaultValue="" step="0.01" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="0.80">0.80</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="1.00">1.00</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="1.22">1.22</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-ica" data-val="1.50">1.50</button>
                </div>
              </div>
              <div className="grid-2 u-mb8">
                <div className="input-group">
                  <label htmlFor="min-total-ca">Total Calcium (mg/dL)</label>
                  {' '}
                  <input type="number" id="min-total-ca" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px", width: "100%" }} defaultValue="" step="0.1" />
                </div>
                <div className="input-group">
                  <label htmlFor="min-ca-alb">Serum Albumin (g/dL)</label>
                  {' '}
                  <input type="number" id="min-ca-alb" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px", width: "100%" }} defaultValue="" step="0.1" />
                </div>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px", minHeight: "48px" }}>
                <div>
                  <div className="stat-label">Calcium Status</div>
                  <div id="disp-ca-status-desc" style={{ fontSize: "11px", color: "var(--color-on-dark)" }}>Enter lab values</div>
                </div>
                <div id="disp-ca-status" className="stat-value" style={{ color: "var(--color-on-dark)", fontSize: "1.15rem" }}>--</div>
              </div>
              <div id="disp-ca-treatment-box" className="card-sub" style={{ fontSize: "12px" }}>
                <strong>Clinical Action:</strong>
                <p className="u-note">Enter Direct Ionized Calcium or Total Calcium to see real-time clinical protocol.</p>
              </div>
            </div>
            {/* 2. Magnesium Module Card */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-cyan)" }}>
              <div className="card-header" style={{ color: "var(--signal-cyan)" }}>
                <span>2. Magnesium (Mg²⁺) Assessment</span>
              </div>
              <div className="input-group u-mb8">
                <label htmlFor="min-mg">Serum Mg²⁺ (mg/dL)</label>
                {' '}
                <input type="number" id="min-mg" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px", width: "100%" }} defaultValue="" step="0.1" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="0.8">0.8</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="1.2">1.2</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="1.9">1.9</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-mg" data-val="2.8">2.8</button>
                </div>
              </div>
              <div className="input-group u-mb8">
                <label className="radio-label" style={{ display: "inline-flex" }}>
                  {' '}
                  <input type="checkbox" id="min-mg-arrhythmia" />
                  {' '}
                  <span>Torsades / Malignant Arrhythmia present</span>
                  {' '}
                </label>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px", background: "var(--color-accent-deep)", minHeight: "48px" }}>
                <div>
                  <div className="stat-label">Magnesium Status</div>
                  <div id="disp-mg-status-desc" style={{ fontSize: "11px", color: "var(--color-paper-2)" }}>Enter lab values</div>
                </div>
                <div id="disp-mg-status" className="stat-value" style={{ color: "var(--color-on-dark)", fontSize: "1.15rem" }}>--</div>
              </div>
              <div id="disp-mg-treatment-box" className="card-sub" style={{ fontSize: "12px" }}>
                <strong>Clinical Action:</strong>
                <p className="u-note">Enter Serum Magnesium to calculate infusion rate and dosing.</p>
              </div>
            </div>
            {/* 3. Phosphate Module Card */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-purple)" }}>
              <div className="card-header u-purple">
                <span>3. Phosphate (PO₄³⁻) Assessment</span>
              </div>
              <div className="input-group u-mb8">
                <label htmlFor="min-po4">Serum PO₄³⁻ (mg/dL)</label>
                {' '}
                <input type="number" id="min-po4" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px", width: "100%" }} defaultValue="" step="0.1" />
                <div className="chip-group">
                  <span className="u-hint">Presets:</span>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="0.8">0.8</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="1.5">1.5</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="3.2">3.2</button>
                  {' '}
                  <button type="button" className="chip-btn" data-set="min-po4" data-val="5.8">5.8</button>
                </div>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px", background: "var(--clin-neuro-dark)", minHeight: "48px" }}>
                <div>
                  <div className="stat-label">Phosphate Status</div>
                  <div id="disp-po4-status-desc" style={{ fontSize: "11px", color: "var(--clin-neuro-tint)" }}>Enter lab values</div>
                </div>
                <div id="disp-po4-status" className="stat-value" style={{ color: "var(--color-on-dark)", fontSize: "1.15rem" }}>--</div>
              </div>
              <div id="disp-po4-treatment-box" className="card-sub" style={{ fontSize: "12px" }}>
                <div className="u-row">
                  <strong>Precipitation Gate:</strong>
                  {' '}
                  <span id="disp-ca-po4-product" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-emerald)" }}>Ca × PO₄ = --</span>
                </div>
                <p id="disp-po4-guidance" style={{ margin: "4px 0 0", color: "var(--graphite)" }}>Enter PO₄ to evaluate precipitation gate and weight-adjusted dose.</p>
              </div>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 5: ACID-BASE, GAPS & EXCRETIONS
      ════════════════════════════════════════ */}
        <div id="tab-gaps" role="tabpanel" aria-labelledby="tab-btn-gaps" className="tab-panel">
          <div className="grid-2">
            {/* Serum Anion Gap & Delta-Delta */}
            <div className="card">
              <div className="card-header">
                <span>Modern ISE Anion Gap & Delta-Delta Ratio</span>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="gap-na">Serum Na⁺ (mEq/L)</label>
                  {' '}
                  <input type="number" id="gap-na" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-cl">Serum Cl⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="gap-cl" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-hco3">Serum HCO₃⁻ (mEq/L)</label>
                  {' '}
                  <input type="number" id="gap-hco3" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-alb">Serum Albumin (g/dL)</label>
                  {' '}
                  <input type="number" id="gap-alb" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" step="0.1" />
                </div>
              </div>
              <div className="stat-banner" style={{ marginTop: "12px" }}>
                <div>
                  <div className="stat-label">Albumin-Corrected Anion Gap</div>
                  <div id="disp-gap-interp" style={{ fontSize: "11px", color: "var(--color-on-dark)" }}>--</div>
                </div>
                <div id="disp-gap-corr" className="stat-value">
                  --{' '}
                  <span className="stat-unit">mEq/L</span>
                </div>
              </div>
              <div className="card-sub">
                <div className="u-row">
                  <strong style={{ fontSize: "12px" }}>Delta-Delta Ratio (ΔAG / ΔHCO₃):</strong>
                  {' '}
                  <span id="disp-delta-ratio" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-orange)" }}>--</span>
                </div>
                <p id="disp-delta-interp" style={{ fontSize: "12px", margin: "4px 0 0", color: "var(--graphite)" }}>Enter Na⁺, Cl⁻, and HCO₃⁻ to calculate Delta-Delta ratio.</p>
              </div>
            </div>
            {/* Osmolar Gap & Urine Gaps */}
            <div className="card">
              <div className="card-header">
                <span>Osmolar Gap & Urine Gaps</span>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label htmlFor="gap-meas-osm">Measured Serum Osmolality</label>
                  {' '}
                  <input type="number" id="gap-meas-osm" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-bun">BUN (mg/dL)</label>
                  {' '}
                  <input type="number" id="gap-bun" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-glu">Glucose (mg/dL)</label>
                  {' '}
                  <input type="number" id="gap-glu" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
                <div className="input-group">
                  <label htmlFor="gap-ethanol">Serum Ethanol (mg/dL, optional)</label>
                  {' '}
                  <input type="number" id="gap-ethanol" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13.5px", height: "38px" }} defaultValue="" />
                </div>
              </div>
              <div className="stat-banner" style={{ background: "var(--color-accent)", marginTop: "10px" }}>
                <div>
                  <div className="stat-label">Serum Osmolar Gap</div>
                  <div style={{ fontSize: "10px", color: "var(--color-on-dark)" }}>Normal ≤ 10 mOsm/kg</div>
                </div>
                <div id="disp-osm-gap" className="stat-value" style={{ color: "var(--color-on-dark)" }}>
                  --{' '}
                  <span className="stat-unit u-on-dark">mOsm</span>
                </div>
              </div>
              <div className="card-sub">
                <strong style={{ fontSize: "12px" }}>Urine Anion Gap (UAG = U_Na + U_K - U_Cl):</strong>
                <div className="grid-3" style={{ marginTop: "6px" }}>
                  <input aria-label="Urine sodium (mEq/L)" type="number" id="gap-u-na" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
                  {' '}
                  <input aria-label="Urine potassium (mEq/L)" type="number" id="gap-u-k" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
                  {' '}
                  <input aria-label="Urine chloride (mEq/L)" type="number" id="gap-u-cl" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
                </div>
                <p id="disp-uag-interp" style={{ fontSize: "12px", margin: "6px 0 0", color: "var(--graphite)" }}>Enter Urine Na⁺, K⁺, and Cl⁻ to calculate Urine Anion Gap.</p>
              </div>
            </div>
          </div>
          {/* ══ Fractional Excretions & Renal Clearance Suite ══ */}
          <div className="card" style={{ marginTop: "16px", borderTop: "4px solid var(--signal-orange)" }}>
            <div className="card-header" style={{ color: "var(--signal-orange)" }}>
              <span>Fractional Excretions Suite (FE_Na, FE_Urea, FE_Urate, CCCR)</span>
              {' '}
              <span className="u-small">KDIGO & Endocrine Society Reference</span>
            </div>
            <div className="grid-4" style={{ marginTop: "8px" }}>
              <div className="input-group">
                <label htmlFor="fe-u-cr">Urine Cr (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-cr" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-cr">Serum Cr (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-cr" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" step="0.1" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-u-urea">Urine Urea (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-urea" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-urea">Serum Urea (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-urea" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-u-urate">Urine Urate (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-urate" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-urate">Serum Urate (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-urate" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" step="0.1" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-u-ca">Urine Ca (mg/dL)</label>
                {' '}
                <input type="number" id="fe-u-ca" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" step="0.1" />
              </div>
              <div className="input-group">
                <label htmlFor="fe-s-ca">Serum Ca (mg/dL)</label>
                {' '}
                <input type="number" id="fe-s-ca" className="input-control-sm" style={{ fontFamily: "var(--font-mono)", fontSize: "13px", height: "36px" }} defaultValue="" step="0.1" />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px", marginTop: "12px" }}>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-blue)" }}>
                <div className="u-row">
                  <strong>FE_Na (Sodium):</strong>
                  {' '}
                  <span id="disp-fe-na-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-blue)", fontSize: "14px" }}>-- %</span>
                </div>
                <p id="disp-fe-na-interp" style={{ fontSize: "11.5px", margin: "4px 0 0", color: "var(--graphite)" }}>Requires U_Na, S_Na, U_Cr, S_Cr</p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-emerald)" }}>
                <div className="u-row">
                  <strong>FE_Urea (Urea):</strong>
                  {' '}
                  <span id="disp-fe-urea-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-emerald)", fontSize: "14px" }}>-- %</span>
                </div>
                <p id="disp-fe-urea-interp" style={{ fontSize: "11.5px", margin: "4px 0 0", color: "var(--graphite)" }}>Requires U_Urea, S_Urea, U_Cr, S_Cr</p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-purple)" }}>
                <div className="u-row">
                  <strong>FE_Urate (SIADH vs CSW):</strong>
                  {' '}
                  <span id="disp-fe-urate-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-purple)", fontSize: "14px" }}>-- %</span>
                </div>
                <p id="disp-fe-urate-interp" style={{ fontSize: "11.5px", margin: "4px 0 0", color: "var(--graphite)" }}>Requires U_Urate, S_Urate, U_Cr, S_Cr</p>
              </div>
              <div className="card-sub" style={{ borderLeft: "3px solid var(--signal-amber)" }}>
                <div className="u-row">
                  <strong>CCCR (Calcium Clearance):</strong>
                  {' '}
                  <span id="disp-fe-cccr-val" style={{ fontFamily: "var(--font-mono)", fontWeight: "700", color: "var(--signal-amber)", fontSize: "14px" }}>--</span>
                </div>
                <p id="disp-fe-cccr-interp" style={{ fontSize: "11.5px", margin: "4px 0 0", color: "var(--graphite)" }}>Requires U_Ca, S_Ca, U_Cr, S_Cr</p>
              </div>
            </div>
          </div>
        </div>
        {/* ═══════════════════════════════════════
           TAB 6: DIAGNOSTIC WORK-UP ENGINE
      ════════════════════════════════════════ */}
        <div id="tab-workup" role="tabpanel" aria-labelledby="tab-btn-workup" className="tab-panel">
          <div className="grid-2">
            {/* 1. Hyponatremia Wizard (Blue Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-blue)" }}>
              <div className="card-header u-blue">
                <span>1. Hyponatremia Diagnostic Wizard</span>
              </div>
              <div className="decision-step u-edge-blue">
                <h4>Step 1: Serum Tonicity</h4>
                <select aria-label="Step 1: Serum Tonicity" id="w-na-tonicity" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="hypo">
                  <option value="hypo" data-legacy-selected>{"Hypotonic (Serum Osm < 275 mOsm/kg)"}</option>
                  <option value="hyper">{"Hypertonic (Serum Osm > 295 mOsm/kg — Hyperglycemia, Mannitol)"}</option>
                  <option value="iso">Isotonic / Pseudohyponatremia (Osm 275-295 — Lipids, Proteins)</option>
                </select>
              </div>
              <div className="decision-step u-edge-blue">
                <h4>Step 2: Urine Osmolality</h4>
                <select aria-label="Step 2: Urine Osmolality" id="w-na-uosm" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="concentrated">
                  <option value="concentrated" data-legacy-selected>U_Osm ≥ 100 mOsm/kg (Impaired water excretion)</option>
                  <option value="dilute">{"U_Osm < 100 mOsm/kg (Polydipsia, Beer Potomania, Tea & Toast)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-blue">
                <h4>Step 3: Volume Status & Urine Na⁺</h4>
                <div className="grid-2">
                  <select aria-label="Step 3: Volume status" id="w-na-vol" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="euvolemic">
                    <option value="euvolemic" data-legacy-selected>Euvolemic (Normal)</option>
                    <option value="hypovolemic">Hypovolemic (Dry)</option>
                    <option value="hypervolemic">Hypervolemic (Edematous)</option>
                  </select>
                  <select aria-label="Step 3: Urine sodium" id="w-na-una" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="high">
                    <option value="high" data-legacy-selected>{"U_Na > 30 mEq/L"}</option>
                    <option value="low">{"U_Na < 20-30 mEq/L"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-na-result" className="alert-box alert-info" style={{ marginTop: "12px" }}>
                <div>
                  <strong>Etiology: Euvolemic Hyponatremia</strong>
                  <br />
                  SIADH (Malignancy, CNS, Pulmonary, SSRIs), Hypothyroidism, Secondary Adrenal Insufficiency.
                </div>
              </div>
            </div>
            {/* 2. Hypernatremia Wizard (Red Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-red)" }}>
              <div className="card-header u-red">
                <span>2. Hypernatremia Diagnostic Wizard</span>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-red)" }}>
                <h4>Step 1: Urine Osmolality</h4>
                <select aria-label="Step 1: Urine Osmolality" id="w-hyperna-uosm" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="dilute">
                  <option value="dilute" data-legacy-selected>{"U_Osm < 300 mOsm/kg (Diabetes Insipidus)"}</option>
                  <option value="intermediate">U_Osm 300 - 800 mOsm/kg (Partial DI / Osmotic Diuresis)</option>
                  <option value="concentrated">{"U_Osm > 800 mOsm/kg (Extrarenal Loss / Sodium Overload)"}</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-red)" }}>
                <h4>Step 2: Desmopressin (DDAVP) Challenge Response</h4>
                <select aria-label="Desmopressin (DDAVP) challenge response" id="w-hyperna-ddavp" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="good">
                  <option value="good" data-legacy-selected>{"> 50% Increase in U_Osm (Central DI)"}</option>
                  <option value="poor">{"< 50% Increase in U_Osm (Nephrogenic DI - Lithium/HyperCa)"}</option>
                </select>
              </div>
              <div id="disp-w-hyperna-result" className="alert-box alert-danger" style={{ marginTop: "12px" }}>
                <div>
                  <strong>Etiology: Complete Central Diabetes Insipidus (CDI)</strong>
                  <br />
                  Neurosurgery, Pituitary lesion, Head trauma, Hypoxic injury. Treat with DDAVP + free water replacement.
                </div>
              </div>
            </div>
          </div>
          <div className="grid-2 u-mt16">
            {/* 3. Hypokalemia Wizard (Teal Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-cyan)" }}>
              <div className="card-header" style={{ color: "var(--signal-cyan)" }}>
                <span>3. Hypokalemia Diagnostic Wizard (Spot U_K/U_Cr)</span>
              </div>
              <div className="decision-step u-edge-cyan">
                <h4>Step 1: Spot Urine K⁺/Cr Ratio (Replaces TTKG)</h4>
                <select aria-label="Spot urine K⁺/Cr ratio" id="w-k-spot" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="high">
                  <option value="high" data-legacy-selected>Spot U_K/U_Cr ≥ 1.5 mmol/mmol (Renal K⁺ Wasting)</option>
                  <option value="low">{"Spot U_K/U_Cr < 1.5 mmol/mmol (Extrarenal loss / GI / Shift)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-cyan">
                <h4>Step 2: Blood Pressure Status</h4>
                <select aria-label="Step 2: Blood Pressure Status" id="w-k-bp" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="normal">
                  <option value="normal" data-legacy-selected>Normal or Low BP</option>
                  <option value="hypertensive">Hypertension (Renin/Aldosterone pathway)</option>
                </select>
              </div>
              <div className="decision-step u-edge-cyan">
                <h4>Step 3: Acid-Base & Urine Chloride</h4>
                <div className="grid-2">
                  <select aria-label="Step 3: Acid-base status" id="w-k-ab" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="alkalosis">
                    <option value="alkalosis" data-legacy-selected>Metabolic Alkalosis</option>
                    <option value="acidosis">Metabolic Acidosis (RTA)</option>
                  </select>
                  <select aria-label="Step 3: Urine chloride" id="w-k-ucl" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="high">
                    <option value="high" data-legacy-selected>{"U_Cl > 20 mEq/L (Chloride-Resistant)"}</option>
                    <option value="low">{"U_Cl < 15 mEq/L (Chloride-Responsive / Vomiting)"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-k-result" className="alert-box alert-warning" style={{ marginTop: "12px" }}>
                <div>
                  <strong>Etiology: Chloride-Resistant Metabolic Alkalosis</strong>
                  <br />
                  Ongoing Diuretics, Gitelman Syndrome (Hypocalciuria), Bartter Syndrome (Hypercalciuria), Severe Hypomagnesemia.
                </div>
              </div>
            </div>
            {/* 4. Hyperkalemia Wizard (Amber Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-amber)" }}>
              <div className="card-header" style={{ color: "var(--signal-amber)" }}>
                <span>4. Hyperkalemia Diagnostic Wizard</span>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-amber)" }}>
                <h4>Step 1: Artifact & Shift Screen</h4>
                <select aria-label="Step 1: Artifact & Shift Screen" id="w-hyperk-shift" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="none">
                  <option value="none" data-legacy-selected>No Hemolysis / True Sample</option>
                  <option value="hemolysis">Hemolyzed sample / Fist clenching (Pseudohyperkalemia)</option>
                  <option value="shift">Acidosis / Hyperglycemia / Rhabdomyolysis (Transcellular Shift)</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-amber)" }}>
                <h4>Step 2: Renal Function & Spot U_K/U_Cr</h4>
                <div className="grid-2">
                  <select aria-label="Step 2: Renal function (GFR)" id="w-hyperk-gfr" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="normal">
                    <option value="normal" data-legacy-selected>{"Normal / Mild GFR (> 30 mL/min)"}</option>
                    <option value="low">{"Severe AKI / ESRD (eGFR < 30 mL/min)"}</option>
                  </select>
                  <select aria-label="Step 2: Spot urine K⁺/Cr ratio" id="w-hyperk-spot" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="low">
                    <option value="low" data-legacy-selected>{"Spot U_K/U_Cr < 2.0 (Impaired secretion)"}</option>
                    <option value="high">{"Spot U_K/U_Cr > 2.0 (Intact secretion)"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-hyperk-result" className="alert-box alert-warning" style={{ marginTop: "12px" }}>
                <div>
                  <strong>Etiology: Impaired Tubular K⁺ Secretion</strong>
                  <br />
                  Hypoaldosteronism (Type 4 RTA), RAAS inhibitors (ACEi, ARB, MRA), ENaC blockers (Trimethoprim), Calcineurin inhibitors.
                </div>
              </div>
            </div>
          </div>
          <div className="grid-2 u-mt16">
            {/* 5. Metabolic Acidosis Wizard (Purple Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-purple)" }}>
              <div className="card-header u-purple">
                <span>5. Metabolic Acidosis Diagnostic Wizard</span>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-purple)" }}>
                <h4>Step 1: Modern ISE Anion Gap</h4>
                <select aria-label="Step 1: Modern ISE Anion Gap" id="w-acido-ag" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="high">
                  <option value="high" data-legacy-selected>{"High AG (> 10 mEq/L) — GOLD MARK / MUDPILES"}</option>
                  <option value="normal">Normal AG (≤ 10 mEq/L) — NAGMA / Hyperchloremic</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-purple)" }}>
                <h4>Step 2: Urine Anion Gap (UAG) & Urine pH</h4>
                <div className="grid-2">
                  <select aria-label="Step 2: Urine anion gap" id="w-acido-uag" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="neg">
                    <option value="neg" data-legacy-selected>{"Negative UAG (< 0) — Intact NH₄⁺ excretion"}</option>
                    <option value="pos">{"Positive UAG (> 0) — Impaired NH₄⁺ excretion"}</option>
                  </select>
                  <select aria-label="Step 2: Urine pH" id="w-acido-uph" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="alk">
                    <option value="alk" data-legacy-selected>{"Urine pH > 5.5 (Distal RTA Type 1)"}</option>
                    <option value="acid">{"Urine pH < 5.5 (Proximal / Type 4 RTA)"}</option>
                  </select>
                </div>
              </div>
              <div id="disp-w-acido-result" className="alert-box alert-info" style={{ marginTop: "12px" }}>
                <div>
                  <strong>Etiology: High Anion Gap Metabolic Acidosis (HAGMA)</strong>
                  <br />
                  Lactic acidosis, Ketoacidosis (DKA/AKA), Uremia, Toxic alcohols (Methanol/Ethylene glycol), Salicylates.
                </div>
              </div>
            </div>
            {/* 6. Metabolic Alkalosis Wizard (Emerald Theme) */}
            <div className="card" style={{ borderTop: "4px solid var(--signal-emerald)" }}>
              <div className="card-header" style={{ color: "var(--signal-emerald)" }}>
                <span>6. Metabolic Alkalosis Diagnostic Wizard</span>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-emerald)" }}>
                <h4>Step 1: Urine Chloride (U_Cl)</h4>
                <select aria-label="Step 1: Urine Chloride (U_Cl)" id="w-alkalo-ucl" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="low">
                  <option value="low" data-legacy-selected>{"U_Cl < 15-20 mEq/L (Chloride-Responsive)"}</option>
                  <option value="high">{"U_Cl > 20-25 mEq/L (Chloride-Resistant)"}</option>
                </select>
              </div>
              <div className="decision-step" style={{ borderLeftColor: "var(--signal-emerald)" }}>
                <h4>Step 2: Blood Pressure & Volume</h4>
                <select aria-label="Step 2: Blood Pressure & Volume" id="w-alkalo-bp" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="normal">
                  <option value="normal" data-legacy-selected>Normal / Low BP (Vomiting, Diuretics, Gitelman/Bartter)</option>
                  <option value="hypertensive">Hypertensive (Mineralocorticoid excess, Conn's, Cushing)</option>
                </select>
              </div>
              <div id="disp-w-alkalo-result" className="alert-box alert-success" style={{ marginTop: "12px" }}>
                <div>
                  <strong>Etiology: Chloride-Responsive Metabolic Alkalosis</strong>
                  <br />
                  Vomiting, Nasogastric suction, Remote diuretics, Dehydration. Expand volume with 0.9% NaCl Normal Saline.
                </div>
              </div>
            </div>
          </div>
          {/* 7. Interactive Calcium & Mineral Diagnostic Wizard */}
          <div className="card" style={{ marginTop: "20px", borderTop: "4px solid var(--color-muted)" }}>
            <div className="card-header">
              <span>7. Calcium, Magnesium & Phosphate Diagnostic Wizard</span>
              {' '}
              <span className="u-small">Interactive Decision Engine</span>
            </div>
            <div className="grid-3 u-mt10">
              <div className="decision-step u-edge-muted">
                <h4>Step 1: Primary Calcium Disorder</h4>
                <select aria-label="Step 1: Primary Calcium Disorder" id="w-ca-type" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="hyper">
                  <option value="hyper" data-legacy-selected>{"Hypercalcemia (iCa > 1.33 or Ca > 10.5)"}</option>
                  <option value="hypo">{"Hypocalcemia (iCa < 1.15 or Ca < 8.5)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-muted">
                <h4>Step 2: Intact PTH (pg/mL)</h4>
                <select aria-label="Step 2: Intact PTH (pg/mL)" id="w-ca-pth" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="high">
                  <option value="high" data-legacy-selected>{"Elevated / Inappropriately Normal PTH (> 20 pg/mL)"}</option>
                  <option value="suppressed">{"Suppressed PTH (< 15-20 pg/mL)"}</option>
                </select>
              </div>
              <div className="decision-step u-edge-muted">
                <h4>Step 3: CCCR / Vitamin D</h4>
                <select aria-label="Step 3: CCCR / Vitamin D" id="w-ca-cccr" className="input-control-sm" style={{ height: "36px", width: "100%" }} defaultValue="high">
                  <option value="high" data-legacy-selected>{"CCCR > 0.02 (Renal Ca Excretion High)"}</option>
                  <option value="low">{"CCCR < 0.01 (Hypocalciuric / FHH pattern)"}</option>
                </select>
              </div>
            </div>
            <div id="disp-w-ca-result" className="alert-box alert-warning" style={{ marginTop: "10px" }}>
              <div>
                <strong>Etiology: Primary Hyperparathyroidism (PHPT)</strong>
                <br />
                Parathyroid Adenoma (85%), Hyperplasia (15%). Order Neck US / Sestamibi SPECT and refer for surgery.
              </div>
            </div>
          </div>
        </div>
        {/* ══ HIS Clinical Note Generator & Action Bar ══ */}
        <div id="his-note-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", flexWrap: "wrap", gap: "8px" }}>
            <strong style={{ fontSize: "12.5px", color: "var(--ink)" }}>Generated HIS Clinical Documentation (Smart Sparse Output)</strong>
            <div style={{ display: "flex", gap: "6px" }}>
              <button type="button" id="btn-copy-note" className="btn btn-primary" style={{ padding: "5px 14px", fontSize: "11.5px" }}>Copy to Clipboard</button>
            </div>
          </div>
          <textarea aria-label="Generated HIS note text" id="his-note-text" readOnly></textarea>
        </div>
        <div className="action-bar">
          <button type="button" id="btn-gen-note" className="btn btn-primary">Generate HIS Note</button>
          {' '}
          <button type="button" id="btn-print" className="btn btn-secondary">Print Worksheet</button>
          {' '}
          <button type="button" id="btn-reset" className="btn btn-secondary">↺ Reset</button>
        </div>
        {/* Clinical Evidence & Guidelines Drawer */}
        <div className="reference-card no-print" style={{ marginTop: "16px", padding: "14px 18px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "12.5px", color: "var(--color-muted)" }}>
          <details>
            <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Electrolyte & Acid-Base Evidence & KDIGO/IFCC 2026)</span>
              {' '}
              <span style={{ fontSize: "11px", color: "var(--color-muted)" }}>KDIGO 2024 / IFCC 2026 / BICAR-ICU / ADA 2024-2026</span>
            </summary>
            <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
              <ul style={{ margin: "0", paddingLeft: "18px" }}>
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
            </div>
          </details>
        </div>
      </div>
      {/* Toast Notification Element */}
      <div id="toast-msg">✓ Copied to Clipboard!</div>
      {/* ════════════════════════════════════════════════════════════
       DEDICATED A4 PRINT WORKSHEET (ACTIVATED VIA @media print)
    ═════════════════════════════════════════════════════════════ */}
      <div id="print-worksheet-area">
        <div className="print-header-mnrh">
          <h2>MAHARAT NAKHON RATCHASIMA HOSPITAL</h2>
          <p>EMERGENCY DEPARTMENT & CRITICAL CARE CLINICAL PROTOCOL</p>
          <p style={{ fontWeight: "700", marginTop: "4px" }}>⚡ Electrolyte & Acid-Base Clinical Management Worksheet</p>
        </div>
        <div className="print-patient-box">
          <div>
            <strong>Patient HN:</strong>
            {' '}
            <span id="p-hn-disp">--</span>
            {' '}|{' '}
            <strong>Age:</strong>
            {' '}
            <span id="p-age-disp">--</span>
            {' '}yr &nbsp;|{' '}
            <strong>Sex:</strong>
            {' '}
            <span id="p-sex-disp">--</span>
            {' '}|{' '}
            <strong>Weight:</strong>
            {' '}
            <span id="p-wt-disp">--</span>
            {' '}kg
            <br />
            <strong>Estimated TBW:</strong>
            {' '}
            <span id="p-tbw-disp">--</span>
            {' '}L &nbsp;|{' '}
            <strong>eGFR:</strong>
            {' '}
            <span id="p-egfr-disp">--</span>
            {' '}mL/min &nbsp;|{' '}
            <strong>Albumin:</strong>
            {' '}
            <span id="p-alb-disp">--</span>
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
        {/* Active Doctor's Orders Table */}
        <div className="print-section">
          <div className="print-section-title">📋 1. ACTIVE DOCTOR'S ORDERS & INFUSION PRESCRIPTION</div>
          <table className="print-table">
            <thead>
              <tr>
                <th style={{ width: "20%" }}>Target Condition</th>
                <th style={{ width: "45%" }}>Doctor's Order / Solution Recipe</th>
                <th style={{ width: "20%" }}>Infusion Rate / Dosing</th>
                <th style={{ width: "15%" }}>Monitoring</th>
              </tr>
            </thead>
            <tbody id="print-orders-body">
              {/* Dynamically populated */}
            </tbody>
          </table>
        </div>
        {/* Comprehensive Calculated Assessment Summary */}
        <div className="print-section">
          <div className="print-section-title">📊 2. CLINICAL ASSESSMENT & GAP PROFILE</div>
          <table className="print-table">
            <thead>
              <tr>
                <th>Electrolyte / Gas</th>
                <th>Measured Lab</th>
                <th>Calculated Metric / Deficit</th>
                <th>Clinical Interpretation</th>
              </tr>
            </thead>
            <tbody id="print-assess-body">
              {/* Dynamically populated */}
            </tbody>
          </table>
        </div>
        {/* Diagnostic Decision Summary */}
        <div className="print-section">
          <div className="print-section-title">🧭 3. DIAGNOSTIC WORK-UP CONCLUSIONS</div>
          <div id="print-workup-summary" style={{ fontSize: "9.5pt", lineHeight: "1.45" }}>
            {/* Dynamically populated */}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "24px", fontSize: "10pt" }}>
          <div>
            <strong>Worksheet Generated:</strong>
            {' '}
            <span id="p-time-disp">--</span>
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
