import { useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { GuidelinesPopover, BottomTipBar, InfoPopoverTrigger } from '../../components/GuidelinesPopover.jsx';
import { BASE_SHEETS } from './sheets.js';
import { EMERGENCY_DRUG_DATA } from '../../engines/drug-data.js';
import { calcDripRate, calcDropRate, calcDropIntervalSeconds } from '../../engines/calc-engine.js';
import pageCss from './drip-calculator.css?inline';

// IV infusion drip calculator for 17 high-alert drugs. The number field is the weight that
// doses (the slider clamps to its range); outside 30–250 kg a weight-based drug has no result (ADR-48).

const WEIGHT_MIN = 30;
const WEIGHT_MAX = 250;
const DEFAULT_DRUG = 'norepinephrine';

function concUnit(doseUnit) {
  return `${doseUnit.replace('/kg', '').replace('/min', '').replace('/hr', '')}/mL`;
}

/** Everything the result panel shows, or null when there is no result. */
export function dripResult({ drug, prep, doseRaw, weightRaw, dropFactor }) {
  if (!drug || !prep) return { r: null, weightBlocked: false };
  const weightVal = parseFloat(weightRaw);
  const weightOk = weightVal >= WEIGHT_MIN && weightVal <= WEIGHT_MAX;
  const weightBlocked = drug.isWeightBased && !weightOk;
  if (weightBlocked) return { r: null, weightBlocked };

  // The dose used is clamped to the drug's range; the field is normalised on blur only.
  const range = drug.doseRange;
  let dose = parseFloat(doseRaw);
  if (Number.isNaN(dose)) dose = range.default;
  else dose = Math.min(range.max, Math.max(range.min, dose));

  // Absolute ceiling per hour (e.g. fentanyl 500 mcg/hr), distinct from the per-kg range.
  let ceiling = '';
  if (drug.absoluteMaxPerHour && drug.isWeightBased) {
    const perKg = drug.doseUnit.includes('/kg/');
    const perMin = drug.doseUnit.endsWith('/min');
    const rawPerHour = dose * (perKg ? weightVal : 1) * (perMin ? 60 : 1);
    // At the ceiling exactly the dose stands but is critical; above it, the dose is capped.
    if (rawPerHour >= drug.absoluteMaxPerHour) {
      if (rawPerHour > drug.absoluteMaxPerHour) {
        const capped = Math.floor((drug.absoluteMaxPerHour / (perKg ? weightVal : 1) / (perMin ? 60 : 1)) * 100) / 100;
        if (capped >= range.min) dose = capped;
      }
      ceiling = `ระบบจำกัดขนาดยาไม่เกิน ${drug.absoluteMaxPerHour} ${drug.doseUnit.split('/')[0]}/hr (ปลอดภัยผู้ป่วย)`;
    }
  }

  const rate = calcDripRate({ doseValue: dose, doseUnit: drug.doseUnit, weightKg: weightVal, concentration: prep.concentration });
  const name = drug.displayName || drug.name;
  const weightText = weightOk ? weightVal : '--'; // not needed for a drug dosed per patient
  let target = `${dose} ${drug.doseUnit}`;
  let alt = null;
  if (drug.showDualUnits && drug.altUnit && drug.altUnitFactor) {
    const altDose = dose * drug.altUnitFactor;
    alt = `${altDose % 1 === 0 ? altDose.toFixed(0) : altDose.toFixed(2)} ${drug.altUnit}`;
    target = `${dose} ${drug.doseUnit} (${alt})`;
  }
  const dropRate = calcDropRate({ mlPerHour: rate, dropFactor });
  const dropInterval = calcDropIntervalSeconds({ mlPerHour: rate, dropFactor });
  const ratio = dose / range.max;
  const safety = ceiling !== ''
    ? { cls: 'red', status: 'Critical (At absolute max ceiling)', color: 'var(--clin-danger)' }
    : ratio < 0.6 ? { cls: 'safe', status: 'Safe (Normal range)', color: 'var(--clin-ok)' }
      : ratio <= 0.85 ? { cls: 'amber', status: 'Warning (High dose)', color: 'var(--clin-urgent)' }
        : { cls: 'red', status: 'Critical (Near max dose)', color: 'var(--clin-danger)' };
  const guide = (
    <>
      {Array.isArray(drug.indications) && drug.indications.length
        ? <ul style={{ margin: '0 0 8px 18px', padding: '0' }}>{drug.indications.map((ind) => <li key={ind.name} style={{ marginBottom: '4px' }}><strong>{ind.name}:</strong> {ind.dose}</li>)}</ul>
        : <p style={{ margin: '0 0 8px 0' }}>{drug.titrationGuide}</p>}
      <div style={{ fontSize: '12.5px', color: 'var(--clin-danger)', fontWeight: 'bold' }}>Max dose: {range.max} {drug.doseUnit}</div>
      {ceiling && <div style={{ fontSize: '13px', color: 'var(--clin-danger)', fontWeight: 'bold', marginTop: '4px' }}>{ceiling}</div>}
    </>
  );
  return {
    weightBlocked,
    weightOk,
    r: {
      dose, rate, name, weightText, target, alt, ceiling, safety, guide, dropRate, dropInterval,
      dropRateText: dropRate > 0 ? (dropRate % 1 === 0 ? dropRate.toFixed(0) : dropRate.toFixed(1)) : '--',
    },
  };
}

export default function DripCalculator() {
  const defaultDrug = EMERGENCY_DRUG_DATA.find((d) => d.id === DEFAULT_DRUG);
  const [drugId, setDrugId] = useState(DEFAULT_DRUG);
  const [prepIdx, setPrepIdx] = useState(defaultDrug.defaultPreparationIndex);
  const [dose, setDose] = useState(String(defaultDrug.doseRange.default));
  const [weight, setWeightRaw] = useState('');
  const [weightTouched, setWeightTouched] = useState(false);
  const [dropFactor, setDropFactor] = useState(60);

  const drug = EMERGENCY_DRUG_DATA.find((d) => d.id === drugId) || null;
  const range = drug ? drug.doseRange : null;
  const prep = drug ? drug.preparations[prepIdx] || null : null;
  const concText = drug && prep ? `${prep.concentration} ${concUnit(drug.doseUnit)}` : '--';
  const { r, weightBlocked, weightOk } = dripResult({ drug, prep, doseRaw: dose, weightRaw: weight, dropFactor });
  const wv = parseFloat(weight);
  const sliderWeight = Number.isNaN(wv) ? 50 : Math.max(WEIGHT_MIN, Math.min(WEIGHT_MAX, wv));
  const sliderDose = Number.isNaN(parseFloat(dose)) ? (range ? range.default : 0) : parseFloat(dose);
  const doseVal = parseFloat(dose);
  const isCeilingCapped = Boolean(r && r.ceiling && !Number.isNaN(doseVal) && doseVal > r.dose);

  const chooseDrug = (id) => {
    setDrugId(id);
    const d = EMERGENCY_DRUG_DATA.find((x) => x.id === id);
    if (!d) { setDose(''); return; }
    setPrepIdx(d.preparations.length === 1 ? 0 : d.defaultPreparationIndex);
    setDose(String(d.doseRange.default));
  };
  const setWeight = (v) => {
    setWeightTouched(true);
    setWeightRaw(v);
  };
  const step = (dir) => {
    if (!drug) return;
    let val = parseFloat(dose);
    if (Number.isNaN(val)) val = range.default;
    const next = dir > 0 ? Math.min(range.max, Math.round((val + range.step) * 100) / 100) : Math.max(range.min, Math.round((val - range.step) * 100) / 100);
    setDose(String(next));
  };
  const clampDose = () => {
    if (!drug) return;
    const val = parseFloat(dose);
    if (Number.isNaN(val)) return;
    let clamped = Math.min(range.max, Math.max(range.min, val));
    if (r && r.ceiling && clamped > r.dose) clamped = r.dose;
    setDose(String(clamped));
  };
  // PageUp/PageDown = 10 steps, Home/End = min/max
  const onDoseKey = (e) => {
    if (!drug) return;
    let val = parseFloat(dose);
    if (Number.isNaN(val)) val = range.default;
    let next = null;
    if (e.key === 'PageUp') next = Math.min(range.max, Math.round((val + range.step * 10) * 100) / 100);
    else if (e.key === 'PageDown') next = Math.max(range.min, Math.round((val - range.step * 10) * 100) / 100);
    else if (e.key === 'Home') next = range.min;
    else if (e.key === 'End') next = range.max;
    if (next === null) return;
    e.preventDefault();
    setDose(String(next));
  };

  return (
    <PageShell
      title="IV Infusion Drip Calculator — ED MNRH"
      barTitle="IV Infusion Drip Calculator"
      shortTitle="Drip Calc"
      bodyClass="theme-neutral"
      sheets={[...BASE_SHEETS, pageCss]}
    >
          <div className="container">
            <div className="form-container drip-workspace workbench-split">
              <div className="workbench-inputs">
              <form id="calc-form" onSubmit={(e) => e.preventDefault()}>
                <div className="input-layout">
                  {/* Column 1: Drug & Formula */}
                  <div className="input-column">
                    <div className="inline-input-group">
                      <div className="drip-label-row">
                        <label htmlFor="drug-select">IV drug:</label>
                        <InfoPopoverTrigger
                          targetId="drip-safety-pop"
                          buttonId="drip-safety-btn"
                          ariaLabel="Titration guide & HAD safety warnings"
                          title="Titration guide & HAD safety warnings"
                        />
                      </div>
                      <select id="drug-select" required value={drugId} onChange={(e) => chooseDrug(e.target.value)}><option value="">-- Select High-Alert Drug --</option>{EMERGENCY_DRUG_DATA.map((d) => <option key={d.id} value={d.id}>{d.displayName || d.name}</option>)}</select>
                    </div>
                    <div className="inline-input-group" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "6px" }}>
                      <label style={{ width: "auto", textAlign: "left", paddingRight: "0" }}>Formula:</label>
                      <div id="prep-radio-container" className="drip-formula-well" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {!drug ? (
                          <span style={{ color: 'var(--color-muted)', fontSize: '14px', padding: '4px 0', display: 'inline-block' }}>-- Please select a drug first --</span>
                        ) : drug.preparations.length === 1 ? (
                          <span style={{ color: 'var(--color-ink-2)', fontSize: '14px', padding: '4px 0', display: 'inline-block' }}>{drug.preparations[0].label}</span>
                        ) : (
                          drug.preparations.map((p, idx) => (
                            <label key={p.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'normal', fontSize: '14px', padding: '4px 0', whiteSpace: 'nowrap' }}>
                              <input type="radio" name="prep-choice" value={idx} checked={prepIdx === idx} onChange={() => setPrepIdx(idx)} />
                              {p.label}
                            </label>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Column 2: Dose & Rate */}
                  <div className="input-column">
                    <div className="inline-input-group">
                      <label htmlFor="dose-input">Target Dose:</label>
                      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <button type="button" id="btn-step-down" className="btn-step" aria-label="Decrease dose" disabled={!drug} onClick={() => step(-1)}>–</button>
                          {' '}
                          <input type="number" id="dose-input" required placeholder="Enter dose" style={{ flexGrow: "1" }} disabled={!drug} min={range ? range.min : undefined} max={range ? range.max : undefined} step={drug && drug.absoluteMaxPerHour && drug.isWeightBased ? '0.01' : (range ? range.step : '0.01')} value={dose} onChange={(e) => setDose(e.target.value)} onBlur={clampDose} onKeyDown={onDoseKey} />
                          {' '}
                          <button type="button" id="btn-step-up" className="btn-step" aria-label="Increase dose" disabled={!drug} onClick={() => step(1)}>+</button>
                          {' '}
                          <span id="unit-display" className="unit-label-small">{drug ? drug.doseUnit : ''}</span>
                        </div>
                        {isCeilingCapped && (
                          <div id="dose-ceiling-note" role="status" style={{ color: 'var(--clin-danger)', fontSize: 'var(--dr-fs-13, 13px)', fontWeight: 'bold', marginTop: '4px' }}>
                            {`คำนวณจริงที่ ${r.dose} ${drug.doseUnit} ตามเพดาน ${drug.absoluteMaxPerHour} ${drug.doseUnit.split('/')[0]}/hr`}
                          </div>
                        )}
                        <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "4px" }}>
                          <input type="range" id="dose-slider" style={{ width: "100%", cursor: "pointer" }} aria-label="Dose adjustment slider" disabled={!drug} min={range ? range.min : undefined} max={range ? range.max : undefined} step={range ? range.step : undefined} value={drug ? (r ? r.dose : sliderDose) : '0'} onChange={(e) => setDose(e.target.value)} onKeyDown={onDoseKey} aria-valuenow={r ? r.dose : undefined} aria-valuetext={r ? `${r.dose} ${drug.doseUnit}` : undefined} />
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--dr-fs-11, 11px)", color: "var(--color-muted)", padding: "0 2px" }}>
                            <span id="slider-min">{range ? range.min : 'min'}</span>
                            {' '}
                            <span id="slider-start">{range ? `${range.default} (start)` : 'start'}</span>
                            {' '}
                            <span id="slider-max">{range ? range.max : 'max'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div id="esmolol-dual-display" className="esmolol-dual-display" style={{ display: r && r.alt ? 'block' : 'none' }}>
                      <span id="esmolol-alt-value" style={{ fontWeight: "bold", color: "var(--clin-urgent)", fontSize: "var(--dr-fs-13-5, 13.5px)" }}>{r && r.alt ? `เทียบเท่ากับ: ${r.alt}` : ''}</span>
                    </div>
                    <div className="inline-input-group">
                      <label>Concentration:</label>
                      {' '}
                      <span id="concentration-display" style={{ padding: "9px 0", fontSize: "var(--dr-fs-15, 15px)", fontWeight: "bold", color: "var(--color-ink-2)", display: "inline-block", verticalAlign: "middle" }}>{concText}</span>
                    </div>
                    <div className="inline-input-group">
                      <label htmlFor="weight-input">Patient Weight (BW):</label>
                      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <input type="number" id="weight-input" min="30" max="250" step="0.1" disabled={drug ? !drug.isWeightBased : false} style={{ flexGrow: '1', ...(drug && !drug.isWeightBased ? { backgroundColor: 'var(--color-paper-3)', color: 'var(--color-ink-2)' } : {}) }} value={weight} onChange={(e) => setWeight(e.target.value)} onBlur={() => setWeightTouched(true)} />
                          {' '}
                          <span className="unit-label-small">kg</span>
                        </div>
                        <input type="range" id="weight" min="30" max="250" step="0.1" aria-label="Weight adjustment slider" disabled={drug ? !drug.isWeightBased : false} style={{ width: '100%', cursor: 'pointer', marginTop: '8px', opacity: (drug && !drug.isWeightBased) || weight === '' ? 0.4 : 1 }} value={sliderWeight} onChange={(e) => setWeight(e.target.value)} aria-valuenow={r ? sliderWeight : undefined} aria-valuetext={r ? `${sliderWeight} kg` : undefined} />
                        <div className="weight-preset-row no-print" role="group" aria-label="Quick weight presets">
                          {[50, 60, 70, 80].map((w) => (
                            <button
                              key={w}
                              type="button"
                              id={`weight-preset-${w}`}
                              className={'weight-preset-pill' + (parseFloat(weight) === w ? ' active' : '')}
                              disabled={drug ? !drug.isWeightBased : false}
                              onClick={() => setWeight(String(w))}
                            >
                              {w} kg
                            </button>
                          ))}
                        </div>
                        <div id="weight-error" role="alert" style={{ color: "var(--clin-danger)", fontSize: "var(--dr-fs-13, 13px)", fontWeight: "bold", marginTop: "4px" }} hidden={!(weightBlocked && (weight !== '' || weightTouched))}>น้ำหนักต้องอยู่ระหว่าง 30–250 kg</div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
              </div>
              <div className="workbench-result">
              {/* Calm empty-state prompt when weight-based drug awaits weight */}
              {drug && drug.isWeightBased && weight === '' && !weightTouched && (
                <div id="drip-empty-prompt" className="drip-empty-prompt no-print" role="status">
                  ใส่น้ำหนักผู้ป่วย (30–250 kg) เพื่อแสดงอัตรา mL/hr
                </div>
              )}
              {/* Calculation Result */}
              <div id="result-container" className={r ? undefined : 'hidden'}>
                <div className={'result-box' + (r ? ' ' + r.safety.cls : '')}>
                  <div>
                    <strong style={{ fontSize: "var(--dr-fs-15, 15px)", color: "var(--color-ink-2)" }}>
                      <span id="res-drug-name">{r ? r.name : null}</span>
                    </strong>
                    <div style={{ fontSize: "var(--dr-fs-12, 12px)", color: "var(--color-muted)", marginTop: "4px" }}>
                      <span id="res-weight">{r ? r.weightText : '--'}</span>
                      {' '}kg,{' '}
                      <span id="res-target">{r ? r.target : '--'}</span>
                    </div>
                    <div id="near-max-badge" className="near-max-badge" style={{ display: r && r.safety.cls === 'red' ? 'inline-block' : 'none' }}>
                      {r && r.ceiling ? 'จำกัดที่เพดานขนาดยาสูงสุด (Capped at absolute max)' : 'ใกล้ถึงขนาดสูงสุด (Near max dose)'}
                    </div>
                  </div>
                  <div className="rate-large">
                    <span id="res-rate">{r ? r.rate.toFixed(1) : '--'}</span>
                    {' '}mL/hr
                  </div>
                </div>
                {/* Interactive Dual-Rate Visualizer (gtt/min vs cc/hr) */}
                <div className="dual-rate-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "var(--dr-fs-13, 13px)", color: "var(--color-ink-2)" }}>Drop Rate</strong>
                    <div className="drop-factor-btn-group" role="group" aria-label="IV Set Drop Factor">
                      <button type="button" id="factor-btn-60" data-factor="60" className={'drop-factor-btn' + (dropFactor === 60 ? ' active' : '')} onClick={() => setDropFactor(60)}>60 gtt/mL</button>
                      {' '}
                      <button type="button" id="factor-btn-20" data-factor="20" className={'drop-factor-btn' + (dropFactor === 20 ? ' active' : '')} onClick={() => setDropFactor(20)}>20 gtt/mL</button>
                      {' '}
                      <button type="button" id="factor-btn-15" data-factor="15" className={'drop-factor-btn' + (dropFactor === 15 ? ' active' : '')} onClick={() => setDropFactor(15)}>15 gtt/mL</button>
                    </div>
                  </div>
                  <div className="drop-rate-well">
                    <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                      <span id="res-drop-rate" style={{ fontSize: "1.75em", fontWeight: "800", fontFamily: "var(--font-outlier)", color: "var(--color-accent)" }}>{r ? r.dropRateText : '--'}</span>
                      {' '}
                      <span style={{ fontSize: "var(--dr-fs-13, 13px)", fontWeight: "700", color: "var(--color-accent)" }}>gtt/min</span>
                    </div>
                    <div id="drop-interval-wrap" style={{ fontSize: "var(--dr-fs-13, 13px)", fontWeight: "600", color: "var(--color-muted)", display: "flex", alignItems: "center", gap: "8px" }}>
                      <span className="drip-pulse-dot" id="drip-pulse-indicator" style={r && r.dropInterval > 0 ? { animationDuration: `${Math.min(6, Math.max(0.25, r.dropInterval)).toFixed(2)}s`, display: 'inline-block' } : { display: 'none' }}></span>
                      {' '}
                      <span>
                        <strong id="res-drop-interval" style={{ color: "var(--color-ink)", fontSize: "var(--dr-fs-14, 14px)" }}>{r && r.dropInterval > 0 ? r.dropInterval.toFixed(1) : '--'}</strong>
                        {' '}s / drop
                      </span>
                    </div>
                  </div>
                </div>
                {/* Double-Check Summary Card */}
                <div id="verify-card" className="drip-verify-card no-print">
                  <div className="drip-label-row" style={{ marginBottom: "8px" }}>
                    <h4 style={{ margin: "0", color: "var(--color-accent)", fontSize: "var(--dr-fs-14, 14px)" }}>Double-Check</h4>
                    <InfoPopoverTrigger
                      targetId="drip-safety-pop"
                      ariaLabel="HAD safety warnings & titration guide"
                      title="HAD safety warnings & titration guide"
                    />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 12px", fontSize: "var(--dr-fs-13, 13px)" }}>
                    <div>
                      <strong>Drug:</strong>
                      {' '}
                      <span id="verify-drug">{r ? r.name : null}</span>
                    </div>
                    <div>
                      <strong>Weight:</strong>
                      {' '}
                      <span id="verify-weight">{r ? r.weightText : null}</span>
                      {' '}kg
                    </div>
                    <div>
                      <strong>Target:</strong>
                      {' '}
                      <span id="verify-target">{r ? r.target : null}</span>
                    </div>
                    <div>
                      <strong>Conc:</strong>
                      {' '}
                      <span id="verify-conc">{r ? concText : null}</span>
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <strong>Rate:</strong>
                      {' '}
                      <span id="verify-rate">{r ? `${r.rate.toFixed(1)} mL/hr (${r.dropRate > 0 ? r.dropRate.toFixed(1) : '0.0'} gtt/min @ ${dropFactor} gtt/mL)` : null}</span>
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <strong>Status:</strong>
                      {' '}
                      <span id="verify-status" style={r ? { color: r.safety.color, fontWeight: 'bold' } : undefined}>{r ? r.safety.status : null}</span>
                    </div>
                    <div id="verify-max" style={{ gridColumn: 'span 2', display: r && r.ceiling ? 'block' : 'none', color: 'var(--clin-danger)' }}>
                      <strong>Max Dose:</strong>
                      {' '}
                      <span id="verify-max-text">{r && r.ceiling ? `${drug.absoluteMaxPerHour} ${drug.doseUnit.split('/')[0]}/hr` : null}</span>
                    </div>
                  </div>
                </div>
                {drug && r && (
                  <div className="print-only" style={{ marginTop: 'var(--space-sm)', fontSize: 'var(--dr-fs-13, 13px)', lineHeight: 1.5 }}>
                    <div className="guide-box">
                      <strong>{`แนวทางการบริหารยา (${r.name}):`}</strong>
                      <div style={{ marginTop: '4px' }}>{r.guide}</div>
                    </div>
                    {drug.safetyWarnings && drug.safetyWarnings.length > 0 && (
                      <div className="warning-box" style={{ marginTop: 'var(--space-xs)' }}>
                        <strong>ข้อควรระวังและความปลอดภัย (HAD Safety warnings):</strong>
                        <ul style={{ margin: '6px 0 0 0', paddingLeft: '20px' }}>
                          {drug.safetyWarnings.map((w) => <li key={w}>{w}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
              </div>
            </div>
          </div>
      <GuidelinesPopover
        id="drip-safety-pop"
        title="แนวทางการบริหารยาและข้อควรระวัง (HAD Safety)"
        subtitle={drug ? (drug.displayName || drug.name) : 'Select a drug to view guidance'}
      >
        <div id="guide-container" className="guide-box">
          <strong style={{ fontSize: "var(--dr-fs-14, 14px)", color: "var(--color-ink-2)", display: "block", marginBottom: "6px" }}>
            แนวทางการบริหารยา{' '}
            <span id="guide-drug-name">{r ? '(' + r.name + ')' : null}</span>:
          </strong>
          <div id="guide-text" style={{ margin: "0", fontSize: "var(--dr-fs-14, 14px)", fontWeight: "500", color: "var(--color-ink-2)", lineHeight: "1.5" }}>{r ? r.guide : (drug ? (drug.titrationGuide || '--') : '--')}</div>
        </div>
        <div id="warning-container" className="warning-box">
          <strong>ข้อควรระวังและความปลอดภัย (HAD Safety warnings):</strong>
          <ul id="warning-list" style={{ margin: "6px 0 0 0", paddingLeft: "20px" }}>{drug ? drug.safetyWarnings.map((w) => <li key={w}>{w}</li>) : null}</ul>
        </div>
      </GuidelinesPopover>
      <GuidelinesPopover
        id="drip-guidelines-pop"
        title="แหล่งอ้างอิงและแนวทางเวชปฏิบัติ (Guideline Reference)"
        subtitle={drug ? (drug.displayName || drug.name) : 'High-Alert IV Infusion Reference'}
      >
        <div id="reference-box" className="drip-ref-body">
          <span id="ref-source" className="drip-ref-source">{drug && drug.guidelineSource ? drug.guidelineSource : '--'}</span>
          <br />
          <span className="drip-ref-citation">
            Citation:{' '}
            <span id="ref-citation">{drug && drug.guidelineSource ? (drug.citation || '--') : '--'}</span>
          </span>
        </div>
      </GuidelinesPopover>
      <BottomTipBar targetId="drip-guidelines-pop" buttonId="drip-guidelines-btn" />
    </PageShell>
  );
}
