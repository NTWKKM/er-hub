import { useCallback, useEffect, useState } from 'react';
import { PageShell } from '../../../components/PageShell.jsx';
import { ActionBar } from '../../../components/ActionBar.jsx';
import { PrintHeader, StickerBox } from '../../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../../lib/useFieldErrors.jsx';
import { CLINICAL_ENGINE } from '../../../engines/clinical-engine.js';
import { NSTEMI_ANTICOAG } from '../../../engines/nstemi-anticoag.js';
import { orderDateTime } from '../../../lib/format.js';
import { usePrintBlankDirect } from '../../../lib/usePrintBlankDirect.js';
import { useBlankPrint, BLANK_DATE_TIME } from '../../../lib/useBlankPrint.js';
import { ORDER_SHEETS } from '../sheets.js';
import pageCss from './nstemi-v1.css?inline';
import {
  INITIAL, MIN_AGE, FONDA_MIN_EGFR, ENOX_MIN_EGFR, ENOX_OD_EGFR, egfrOf, ciOf, normalize,
  anticoagOrder, KILLIP_ROMAN, troponinLines, BLANK, prasugrelCont,
} from './nstemiModel.js';

// NSTEMI standing order V1: a live sheet (every edit redraws it), GRACE, DAPT and the
// eGFR-guarded anticoagulant choice (a contraindicated drug needs a second, confirming click).

const HINT_STYLE = { marginTop: '6px', padding: '8px', background: 'var(--clin-warn-bg)', border: '1px solid var(--clin-warn-edge)', borderRadius: '4px', fontSize: 'var(--ns-fs-11, 11px)' };
const CI_STYLE = { fontSize: 'var(--ns-fs-10, 10px)', color: 'var(--clin-danger)', marginTop: '2px', fontWeight: 'bold' };
const OVR_STYLE = { fontSize: 'var(--ns-fs-10, 10px)', color: 'var(--clin-urgent)', marginTop: '2px' };
const tick = (on) => (on ? '☑' : '☐');
const OVERRIDE_TEXT = { fonda: `ใช้นอกGuideline ไม่ควรให้เมื่อ eGFR < ${FONDA_MIN_EGFR}`, enox: 'ใช้นอกGuideline ไม่ควรให้เมื่อ eGFR < 15' };

export default function NstemiV1() {
  const [f, setF] = useState(INITIAL);
  const v = useFieldErrors();
  const bp = useBlankPrint(false);
  const { range } = v;

  const edit = (patch, opts) => {
    setF((p) => normalize({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }, opts));
    bp.setBlank(false);
  };
  const set = (k) => (e) => edit({ [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setIdx = (k, i) => (e) => { const on = e.target.checked; edit((p) => ({ [k]: p[k].map((x, j) => (j === i ? on : x)) })); };

  const weight = parseFloat(f.weight);
  const age = parseFloat(f.age);
  const cr = parseFloat(f.creatinine);
  const hr = parseFloat(f.hr);
  const sbp = parseFloat(f.sbp);
  const ageOK = !Number.isNaN(age) && age >= MIN_AGE;
  const asaAlrg = f.asaAllergy === 'yes';
  const egfr = egfrOf(f);
  const ci = ciOf(egfr);
  const blank = bp.blank;
  const hnText = f.hn.trim() || '...';
  const dt = orderDateTime(f.useTime);

  // Real-time visual validation (non-blocking, never steals focus while typing)
  const { clear: clearField } = v;
  useEffect(() => {
    if (f.weight === '' || Number.isNaN(parseFloat(f.weight))) clearField('weight');
    else range('weight', f.weight, 30, 200, 'Weight ต้องอยู่ในช่วง 30–200 kg', { focus: false });
    if (f.age === '' || Number.isNaN(parseFloat(f.age))) clearField('age');
    else range('age', f.age, MIN_AGE, 120, 'Age ต้องอยู่ในช่วง 18–120 ปี', { focus: false });
    if (f.creatinine === '' || Number.isNaN(parseFloat(f.creatinine))) clearField('creatinine');
    else range('creatinine', f.creatinine, 0.1, 20, 'Creatinine ต้องอยู่ในช่วง 0.1–20 mg/dL', { focus: false });
  }, [f.weight, f.age, f.creatinine, range, clearField]);

  // ── GRACE ──
  const grace = ageOK && !Number.isNaN(hr) && !Number.isNaN(sbp) && !Number.isNaN(cr)
    ? CLINICAL_ENGINE.calcGRACE({ age, hr, sbp, cr, cardArr: f.cardiacArrest, stDev: f.stDeviation, elevMk: f.elevatedMarkers, killip: f.killip })
    : null;
  const graceScore = grace ? grace.score : null;
  const bd = grace ? grace.bd : null;
  const anyVH = f.vh.some(Boolean);
  const anyH1 = f.h1.some(Boolean);
  const risk = graceScore !== null ? CLINICAL_ENGINE.riskLevel(graceScore, anyVH, anyH1) : (anyVH ? 'very-high' : anyH1 ? 'high' : null);
  let mortality = '';
  if (graceScore !== null) mortality = graceScore <= 108 ? ' · Mortality < 1%' : graceScore <= 140 ? ' · Mortality 1-3%' : ' · Mortality > 3%';
  const riskClass = 'risk-badge' + ({ 'very-high': ' risk-very-high', high: ' risk-high', 'non-high': ' risk-non-high' }[risk] || '');
  const riskLabel = risk === 'very-high' ? `VERY HIGH RISK — coro < 2h${mortality}`
    : risk === 'high' ? `HIGH RISK — coro < 24h${mortality}`
      : risk === 'non-high' ? `NON-HIGH RISK — selective coro${mortality}` : '--';
  const killipClass = { 1: 'Class I', 2: 'Class II', 3: 'Class III', 4: 'Class IV' }[f.killip] || ('Class ' + f.killip);
  const graceRows = bd ? {
    age: { val: age + ' ปี', pts: bd.ageP }, hr: { val: hr + ' bpm', pts: bd.hrP }, sbp: { val: sbp + ' mmHg', pts: bd.sbpP },
    cr: { val: cr + ' mg/dL', pts: bd.crP }, killip: { val: killipClass, pts: bd.kilP },
    arrest: { val: f.cardiacArrest ? 'Yes' : 'No', pts: bd.arrP }, st: { val: f.stDeviation ? 'Yes' : 'No', pts: bd.stP },
    markers: { val: f.elevatedMarkers ? 'Yes' : 'No', pts: bd.mkP },
  } : {};

  // ── DAPT ──
  const p2y12 = f.p2y12 || 'hold';
  const on = (val) => !blank && p2y12 === val;
  let daptHint = null;
  if (risk === 'very-high' || risk === 'high' || risk === 'non-high' || p2y12 === 'prasa60') {
    daptHint = (
      <>
        {(risk === 'very-high' || risk === 'high') && <div style={{ color: 'var(--clin-danger)', fontWeight: 'bold', marginBottom: '4px' }}>ผู้ป่วยมีความเสี่ยงสูง (Early Invasive &lt; 24 ชม.) แนะนำ Hold P2Y12 ไปโหลดในห้องสวนหัวใจ (Cath Lab)</div>}
        {risk === 'non-high' && <div style={{ color: 'var(--clin-ok)', fontWeight: 'bold', marginBottom: '4px' }}>Upstream Treatment (คิว Cath &gt; 24 ชม. หรือรักษาทางยา) แนะนำโหลด Ticagrelor 180 mg หรือ Clopidogrel 300-600 mg</div>}
        {p2y12 === 'prasa60' && <div style={{ color: 'var(--clin-danger)', fontWeight: 'bold', marginTop: '4px', paddingTop: '4px', borderTop: '1px solid var(--clin-warn-edge)' }}>Prasugrel: ห้ามใช้เป็น Pre-treatment ใน ER และห้ามให้ในผู้ป่วยที่มีประวัติ Stroke/TIA (ให้เฉพาะใน Cath lab เท่านั้น)</div>}
      </>
    );
  }
  const prasa = prasugrelCont(weight, age);

  // ── anticoagulant ──
  const acOrder = anticoagOrder(f, egfr);
  const weight0 = parseFloat(f.weight) || 0;
  const enox = CLINICAL_ENGINE.calcEnoxaparinACS({ weight: weight0, freq: f.enoxFreq || 'q12h' });
  const hintsKnown = ci.known && weight0 > 0;
  const fondaHint = <>(Preferred — eGFR {hintsKnown ? egfr.toFixed(0) : '--'})<br /><span style={{ color: 'var(--clin-danger)' }}>(CI: eGFR &lt;{FONDA_MIN_EGFR} mL/min)<br />(— ถ้าทำ PCI ต้องเพิ่ม UFH bolus)</span></>;
  const enoxText = hintsKnown ? `Enoxaparin ${enox.dose} mg SC` : 'Enoxaparin -- mg SC';
  const enoxHint = hintsKnown
    ? <>({enox.mgPerKg} mg/kg = {enox.dose} mg — GFR &lt; {ENOX_OD_EGFR} → 1 mg/kg once daily)<br /><span style={{ color: 'var(--clin-danger)' }}>(CI: eGFR &lt;{ENOX_MIN_EGFR} mL/min)</span><br />(0.4 ml = 40 mg, 0.6 ml = 60 mg)</>
    : <>(1 mg/kg q12h ทุกอายุ = -- mg — GFR &lt; {ENOX_OD_EGFR} → 1 mg/kg once daily)<br /><span style={{ color: 'var(--clin-danger)' }}>(CI: eGFR &lt;{ENOX_MIN_EGFR} mL/min)</span><br />(0.4 ml = 40 mg, 0.6 ml = 60 mg)</>;
  const acState = (drug, isCI, isRec, ciMsg) => {
    const checked = f.anticoag === drug;
    const pending = !!(f.pending && f.pending[drug]);
    if (isCI) {
      if (checked) return { labelClass: 'ac-radio-label', badge: '', badgeClass: 'ac-badge', ciMsg: '', ovrMsg: OVERRIDE_TEXT[drug] || 'Override — ใช้นอก guideline' };
      return {
        labelClass: 'ac-radio-label ac-disabled' + (pending ? ' ac-override-pending' : ''),
        badge: 'CI', badgeClass: 'ac-badge ac-badge-ci', ciMsg: ciMsg || '',
        ovrMsg: pending ? 'กดอีกครั้งเพื่อยืนยัน override (ข้าม CI)' : '',
      };
    }
    return { labelClass: 'ac-radio-label', badge: isRec ? 'แนะนำ' : '', badgeClass: isRec ? 'ac-badge ac-badge-rec' : 'ac-badge', ciMsg: '', ovrMsg: '' };
  };
  const ac = {
    fonda: acState('fonda', ci.fonda, ci.recFonda, ci.known ? `CI: eGFR ${egfr.toFixed(0)} < ${FONDA_MIN_EGFR} — กดอีกครั้งเพื่อ override` : null),
    enox: acState('enox', ci.enox, ci.recEnox, ci.known ? `CI: eGFR ${egfr.toFixed(0)} < ${ENOX_MIN_EGFR} — กดอีกครั้งเพื่อ override` : null),
    hep: acState('hep', false, ci.recHep, null),
  };
  const chooseAc = (drug) => () => { if (!ci[drug] || f.override[drug]) edit({ anticoag: drug }); };
  // A contraindicated option takes two clicks: the first warns, the second confirms.
  const acClick = (drug) => (e) => {
    if (!ci[drug] || f.override[drug] || f.anticoag === drug) return;
    if (!f.pending[drug]) {
      // Only the warning click is cancelled: cancelling the confirming click would make the
      // browser untick the radio after React has ticked it.
      e.preventDefault();
      setF((p) => ({ ...p, pending: { ...p.pending, [drug]: true } }));
    } else {
      edit((p) => ({ anticoag: drug, override: { ...p.override, [drug]: true } }));
    }
  };
  const resetAnticoag = () => edit({ anticoag: null });
  const resetDapt = () => edit({ p2y12: null, daptAsa: false });

  // ── printed sheet ──
  const binFlags = [f.cardiacArrest && '☑ Cardiac arrest', f.stDeviation && '☑ ST deviation', f.elevatedMarkers && '☑ Elevated markers'].filter(Boolean);
  const bul = (r) => (risk === r ? '●' : '○');
  const tropLines = troponinLines(f);

  const createOrder = () => {
    if (!f.hn.trim()) { v.fail('hn', 'กรุณากรอก HN'); return; }
    v.clear('hn');
    if (!range('weight', f.weight, 30, 200, 'Weight ต้องอยู่ในช่วง 30–200 kg')) return;
    if (!range('age', f.age, MIN_AGE, 120, 'Age ต้องอยู่ในช่วง 18–120 ปี')) return;
    if (!range('creatinine', f.creatinine, 0.1, 20, 'Creatinine ต้องอยู่ในช่วง 0.1–20 mg/dL')) return;
    if (!f.sex) { v.warn('กรุณาเลือกเพศ (Sex) เพื่อคำนวณ eGFR และตรวจสอบข้อห้ามใช้ยา'); return; }
    v.clearWarn();
    bp.printFilled(); // a blank print may have left the sheet empty
  };
  const clear = () => {
    v.clearAll();
    setF(INITIAL);
    bp.setBlank(true); // the print area resets to a clean blank order
    document.getElementById('hn')?.focus();
  };
  const printBlankDirect = useCallback(() => bp.printBlank(), [bp]);
  usePrintBlankDirect(printBlankDirect);

  return (
    <PageShell
      title="NSTEMI Standing Order — ED MNRH"
      barTitle={'NSTEMI Standing Order — MNRH-ED Guideline: ESC 2023 NSTEMI Guidelines  |  Anticoag: 2025 ACC/AHA ACS  |  eGFR: CKD-EPI 2021  |  Version 2.1.2'}
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, pageCss]}
      versions={{ key: 'nstemi', current: 'v1', v1: '/orders/nstemi', v2: '/orders/nstemi-v2' }}
    >
          <div className="container">
            {/* ══════════════ FORM ══════════════ */}
            <div className="form-container">
              {v.warning && <div className="clinical-warning">{v.warning}</div>}
              <form id="nstemi-form" onSubmit={(e) => e.preventDefault()}>
                {/* ROW 1 : Patient Info (single-line) */}
                <div className="patient-section">
                  <h3>
                    1. ข้อมูลผู้ป่วย{' '}
                    <label style={{ float: "right", fontSize: "var(--ns-fs-12, 12px)", fontWeight: "normal", color: "var(--color-muted)", cursor: "pointer", verticalAlign: "middle" }}>
                      {' '}
                      <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={set('useTime')} />
                      {' '}บันทึกเวลาปัจจุบัน (Use Current Time){' '}
                    </label>
                  </h3>
                  <div className="patient-fields">
                    <div className="patient-field">
                      <label htmlFor="hn">HN:</label>
                      {' '}
                      <input type="text" id="hn" placeholder="HN" aria-required="true" value={f.hn} onChange={set('hn')} className={fieldClass(v.errors, 'hn')} />
      <FieldError message={v.errors['hn']} />
                    </div>
                    <div className="patient-field">
                      <label htmlFor="weight">น้ำหนัก (kg):</label>
                      {' '}
                      <input type="number" id="weight" step="0.1" min="30" max="200" required placeholder="65.0" value={f.weight} onChange={set('weight')} className={fieldClass(v.errors, 'weight')} />
      <FieldError message={v.errors['weight']} />
                    </div>
                    <div className="patient-field">
                      <label htmlFor="age">อายุ (ปี):</label>
                      {' '}
                      <input type="number" id="age" min="18" max="120" required placeholder="58" value={f.age} onChange={set('age')} className={fieldClass(v.errors, 'age')} />
      <FieldError message={v.errors['age']} />
                    </div>
                    <div className="patient-field">
                      <label>Sex:</label>
                      {' '}
                      <label className="gender-radio">
                        <input type="radio" name="sex" value="male" checked={f.sex === 'male'} onChange={set('sex')} />
                        {' '}ชาย
                      </label>
                      {' '}
                      <label className="gender-radio">
                        <input type="radio" name="sex" value="female" checked={f.sex === 'female'} onChange={set('sex')} />
                        {' '}หญิง
                      </label>
                    </div>
                    <div className="patient-field">
                      <label htmlFor="creatinine">Cr (mg/dL):</label>
                      {' '}
                      <input type="number" id="creatinine" step="0.01" min="0.1" max="20" required placeholder="0.95" value={f.creatinine} onChange={set('creatinine')} className={fieldClass(v.errors, 'creatinine')} />
      <FieldError message={v.errors['creatinine']} />
                    </div>
                    <div className="patient-field egfr-field" style={{ maxWidth: "140px", marginLeft: "10px" }}>
                      <label style={{ fontWeight: "bold", color: "var(--clin-danger)" }}>eGFR:</label>
                      <div style={{ padding: "6px 8px", fontWeight: "bold", color: "var(--clin-danger)", fontSize: "var(--ns-fs-14, 14px)", background: "var(--clin-danger-bg)", border: "1px solid var(--clin-danger-edge)", borderRadius: "4px", textAlign: "center" }}>
                        <span id="screen-egfr">{egfr !== null ? egfr.toFixed(0) : '--'}</span>
                        {' '}
                        <small style={{ fontSize: "var(--ns-fs-10, 10px)", fontWeight: "normal", color: "var(--color-muted)" }}>mL/min</small>
                      </div>
                    </div>
                    <div className="patient-field asa-field">
                      <label>ASA Allergy:</label>
                      {' '}
                      <label className="gender-radio">
                        <input type="radio" name="asa-allergy" value="no" checked={f.asaAllergy === 'no'} onChange={set('asaAllergy')} />
                        {' '}ไม่มี
                      </label>
                      {' '}
                      <label className="gender-radio">
                        <input type="radio" name="asa-allergy" value="yes" checked={f.asaAllergy === 'yes'} onChange={set('asaAllergy')} />
                        {' '}มี{' '}
                      </label>
                    </div>
                  </div>
                  <div className="troponin-box" style={{ marginTop: "10px", padding: "10px", background: "var(--color-paper)", borderRadius: "6px" }}>
                    <div className="troponin-header" style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" }}>
                      <strong style={{ fontSize: "var(--ns-fs-13, 13px)", whiteSpace: "nowrap" }}>hs-Troponin I (ng/L)</strong>
                      {' '}
                      <label className="flag-label" style={{ fontWeight: "normal", display: "flex", alignItems: "center", gap: "4px", fontSize: "var(--ns-fs-12, 12px)", cursor: "pointer", whiteSpace: "nowrap" }}>
                        {' '}
                        <input type="checkbox" id="troponin-from-rphch" checked={f.fromRpc} onChange={set('fromRpc')} />
                        {' '}เจาะ Troponin จาก รพช. แล้ว{' '}
                        <small style={{ color: "var(--color-muted)" }}>(ไม่ต้องเจาะซ้ำ)</small>
                        {' '}
                      </label>
                    </div>
                    <div className="troponin-inputs" style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "nowrap" }}>
                      <div className="inline-input-group" style={{ display: "flex", alignItems: "center", gap: "4px", flex: "1", minWidth: "0" }}>
                        <label htmlFor="troponin-h0" style={{ whiteSpace: "nowrap" }}>H0 (แรกรับ):</label>
                        {' '}
                        <input type="number" id="troponin-h0" step="0.1" placeholder="ค่าที่เจาะ 0 hr" style={{ flex: "1", minWidth: "0" }} value={f.tropH0} onChange={set('tropH0')} />
                      </div>
                      <div className="inline-input-group" style={{ display: "flex", alignItems: "center", gap: "4px", flex: "1", minWidth: "0" }}>
                        <label htmlFor="troponin-h1" style={{ whiteSpace: "nowrap" }}>H1 (+1h):</label>
                        {' '}
                        <input type="number" id="troponin-h1" step="0.1" placeholder="ค่าที่เจาะ 1 hr" style={{ flex: "1", minWidth: "0" }} value={f.tropH1} onChange={set('tropH1')} />
                      </div>
                      <div className="inline-input-group" style={{ display: "flex", alignItems: "center", gap: "4px", flex: "1", minWidth: "0" }}>
                        <label htmlFor="troponin-h3" style={{ whiteSpace: "nowrap" }}>H3 (+3h):</label>
                        {' '}
                        <input type="number" id="troponin-h3" step="0.1" placeholder="ค่าที่เจาะ 3 hr" style={{ flex: "1", minWidth: "0" }} value={f.tropH3} onChange={set('tropH3')} />
                      </div>
                    </div>
                  </div>
                </div>
                {/* end .patient-section */}
                {/* ROW 2 : 3 columns */}
                <div className="input-layout">
                  {/* COLUMN 1 : GRACE Variables */}
                  <div className="input-column">
                    <h3>2. GRACE Score Variables</h3>
                    <div className="inline-input-group grace-inline-row">
                      <label htmlFor="hr">
                        <span className="grace-label-full">Heart Rate (bpm):</span>
                        <span className="grace-label-short">HR:</span>
                      </label>
                      {' '}
                      <input type="number" id="hr" min="20" max="300" placeholder="เช่น 88" value={f.hr} onChange={set('hr')} />
                    </div>
                    <div className="inline-input-group grace-inline-row">
                      <label htmlFor="sbp">
                        <span className="grace-label-full">SBP (mmHg):</span>
                        <span className="grace-label-short">SBP:</span>
                      </label>
                      {' '}
                      <input type="number" id="sbp" min="40" max="300" placeholder="เช่น 130" value={f.sbp} onChange={set('sbp')} />
                    </div>
                    <div className="inline-input-group grace-inline-row">
                      <label htmlFor="grace-creatinine">
                        <span className="grace-label-full">Creatinine (mg/dL):</span>
                        <span className="grace-label-short">Cr:</span>
                      </label>
                      {' '}
                      <input type="number" id="grace-creatinine" step="0.01" min="0.1" max="15" placeholder="Cr" style={{ width: "70px" }} value={f.creatinine} onChange={set('creatinine')} />
                    </div>
                    <div style={{ margin: "12px 0 10px" }}>
                      <label className="flag-label">
                        {' '}
                        <input type="checkbox" id="cardiac-arrest" checked={f.cardiacArrest} onChange={set('cardiacArrest')} />
                        {' '}
                        <span>
                          Cardiac arrest at admission{' '}
                          <strong>(+39)</strong>
                        </span>
                        {' '}
                      </label>
                      {' '}
                      <label className="flag-label">
                        {' '}
                        <input type="checkbox" id="st-deviation" checked={f.stDeviation} onChange={set('stDeviation')} />
                        {' '}
                        <span>
                          ST segment deviation{' '}
                          <strong>(+28)</strong>
                        </span>
                        {' '}
                      </label>
                      {' '}
                      <label className="flag-label">
                        {' '}
                        <input type="checkbox" id="elevated-markers" checked={f.elevatedMarkers} onChange={set('elevatedMarkers')} />
                        {' '}
                        <span>
                          Elevated cardiac markers{' '}
                          <strong>(+14)</strong>
                        </span>
                        {' '}
                      </label>
                    </div>
                  </div>
                  {/* COLUMN 2 : Killip Class */}
                  <div className="input-column">
                    <h3>Killip Class:</h3>
                    <div>
                      <div className="killip-group-vertical">
                        <label title="ไม่มีภาวะหัวใจล้มเหลว (No HF)">
                          {' '}
                          <input type="radio" name="killip" value="1" checked={f.killip === '1'} onChange={set('killip')} />
                          {' '}
                          <span>
                            <strong>Class I</strong>
                            {' '}
                            <small style={{ color: "var(--color-muted)" }}>(+0)</small>
                            {' '}— No HF
                          </span>
                          {' '}
                        </label>
                        {' '}
                        <label title="ฟังปอดมี crepitation < 1/2 ปอด หรือมีเสียง S3 gallop">
                          {' '}
                          <input type="radio" name="killip" value="2" checked={f.killip === '2'} onChange={set('killip')} />
                          {' '}
                          <span>
                            <strong>Class II</strong>
                            {' '}
                            <small style={{ color: "var(--color-muted)" }}>(+20)</small>
                            {' '}— Mild HF
                          </span>
                          {' '}
                        </label>
                        {' '}
                        <label title="ภาวะน้ำท่วมปอดเฉียบพลัน (Frank pulmonary edema, crepitation > 1/2 ปอด)">
                          {' '}
                          <input type="radio" name="killip" value="3" checked={f.killip === '3'} onChange={set('killip')} />
                          {' '}
                          <span>
                            <strong>Class III</strong>
                            {' '}
                            <small style={{ color: "var(--color-muted)" }}>(+39)</small>
                            {' '}— Pulm Edema
                          </span>
                          {' '}
                        </label>
                        {' '}
                        <label title="ช็อกจากการทำงานของหัวใจล้มเหลว (Cardiogenic shock, SBP < 90 mmHg)">
                          {' '}
                          <input type="radio" name="killip" value="4" checked={f.killip === '4'} onChange={set('killip')} />
                          {' '}
                          <span>
                            <strong>Class IV</strong>
                            {' '}
                            <small style={{ color: "var(--color-muted)" }}>(+59)</small>
                            {' '}— Cardiogenic Shock
                          </span>
                          {' '}
                        </label>
                      </div>
                    </div>
                  </div>
                  {/* COLUMN 3 : Risk Stratification */}
                  <div className="input-column">
                    <h3>3. Risk Stratification</h3>
                    <div className="sub-section sub-vh">{"Very High Risk (H0) → coro < 2h"}</div>
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="vh-flag" checked={f.vh[0]} onChange={setIdx('vh', 0)} />
                      {' '}Hemodynamic instability / shock{' '}
                    </label>
                    {' '}
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="vh-flag" checked={f.vh[1]} onChange={setIdx('vh', 1)} />
                      {' '}Recurrent / refractory chest pain{' '}
                    </label>
                    {' '}
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="vh-flag" checked={f.vh[2]} onChange={setIdx('vh', 2)} />
                      {' '}Life-threatening arrhythmias{' '}
                    </label>
                    {' '}
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="vh-flag" checked={f.vh[3]} onChange={setIdx('vh', 3)} />
                      {' '}Mechanical complications of MI{' '}
                    </label>
                    {' '}
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="vh-flag" checked={f.vh[4]} onChange={setIdx('vh', 4)} />
                      {' '}Acute HF related to ACS{' '}
                    </label>
                    {' '}
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="vh-flag" checked={f.vh[5]} onChange={setIdx('vh', 5)} />
                      {' '}Recurrent dynamic ST-T changes{' '}
                    </label>
                    <div className="sub-section sub-h1" style={{ marginTop: "14px" }}>{"High Risk (H1) → coro < 24h"}</div>
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="h1-flag" checked={f.h1[0]} onChange={setIdx('h1', 0)} />
                      {' '}{"Troponin > 99th percentile URL"}{' '}
                    </label>
                    {' '}
                    <label className="flag-label">
                      {' '}
                      <input type="checkbox" className="h1-flag" checked={f.h1[1]} onChange={setIdx('h1', 1)} />
                      {' '}Dynamic ST-T changes{' '}
                    </label>
                  </div>
                </div>
                {/* end .input-layout */}
          
                {' '}
          
                {' '}
          
                {' '}
                {/* Clinical Evidence & Guidelines Drawer */}
                <div className="reference-card" style={{ marginTop: "16px", padding: "12px 16px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "var(--ns-fs-12-5, 12.5px)", color: "var(--color-muted)" }}>
                  <details>
                    <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines & Evidence)</span>
                      {' '}
                      <span style={{ fontSize: "var(--ns-fs-11, 11px)", color: "var(--color-muted)" }}>2025 ACC/AHA / 2023 ESC ACS / Thai ACS CPG</span>
                    </summary>
                    <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
                      <ul style={{ margin: "0", paddingLeft: "18px" }}>
                        <li>
                          <strong>2023 ESC / 2025 ACC/AHA ACS Guidelines:</strong>
                          {' '}{"Fondaparinux 2.5 mg SC OD is the preferred anticoagulant in non-immediate invasive strategy (Class I, Level A; OASIS-5 Trial) with lowest bleeding risk. Avoid if eGFR < 30 mL/min/1.73m² (ESC 2023)."}
                        </li>
                        <li>
                          <strong>Enoxaparin (LMWH):</strong>
                          {' '}{"1 mg/kg SC q12h. In eGFR < 30 mL/min: adjust to 1 mg/kg SC OD. No age adjustment in NSTE-ACS (the 0.75 mg/kg regimen at age ≥75y applies to STEMI only)."}
                        </li>
                        <li>
                          <strong>GRACE Risk Model 2.0:</strong>
                          {' '}{"Validated in-hospital mortality score predicting ischemia and urgency of coronary angiography (Low ≤108, Intermediate 109-140, High >140)."}
                        </li>
                        <li>
                          <strong>CKD-EPI 2021:</strong>
                          {' '}Race-free serum creatinine formula (Inker LA et al. N Engl J Med. 2021;385:1737-1749).
                        </li>
                      </ul>
                    </div>
                  </details>
                </div>
              </form>
            </div>
            {/* end .form-container */}
            {/* ══════════════ RESULTS ══════════════ */}
            <div id="results-container" className="results-container">
              <div className="grace-summary" aria-live="polite">
                {/* Col 1: GRACE Score */}
                <div className="grace-badge">
                  <div>
                    <div className="grace-label">GRACE Score</div>
                    <div className="grace-num" id="screen-grace">{graceScore !== null ? graceScore : '--'}</div>
                  </div>
                </div>
                {/* Col 2: Risk Badge */}
                <div>
                  <div id="screen-risk-badge" className={riskClass}>
                    <span id="screen-risk-label">{riskLabel}</span>
                  </div>
                </div>
                {/* Col 3: Breakdown */}
                <div className="grace-breakdown">
                  <strong style={{ fontSize: "var(--ns-fs-11, 11px)", color: "var(--color-muted)" }}>Score Breakdown</strong>
                  <table style={{ marginTop: "4px" }}>
                    <tbody id="grace-breakdown-body">
                      <tr id="grace-row-age" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>Age</td>
                        <td id="grace-val-age" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.age.val : '--'}</td>
                        <td id="grace-pts-age" className={bd && graceRows.age.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.age.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-hr" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>Heart Rate</td>
                        <td id="grace-val-hr" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.hr.val : '--'}</td>
                        <td id="grace-pts-hr" className={bd && graceRows.hr.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.hr.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-sbp" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>SBP</td>
                        <td id="grace-val-sbp" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.sbp.val : '--'}</td>
                        <td id="grace-pts-sbp" className={bd && graceRows.sbp.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.sbp.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-cr" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>Creatinine</td>
                        <td id="grace-val-cr" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.cr.val : '--'}</td>
                        <td id="grace-pts-cr" className={bd && graceRows.cr.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.cr.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-killip" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>Killip</td>
                        <td id="grace-val-killip" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.killip.val : '--'}</td>
                        <td id="grace-pts-killip" className={bd && graceRows.killip.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.killip.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-arrest" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>Cardiac arrest</td>
                        <td id="grace-val-arrest" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.arrest.val : '--'}</td>
                        <td id="grace-pts-arrest" className={bd && graceRows.arrest.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.arrest.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-st" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>ST deviation</td>
                        <td id="grace-val-st" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.st.val : '--'}</td>
                        <td id="grace-pts-st" className={bd && graceRows.st.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.st.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-markers" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td>Elevated markers</td>
                        <td id="grace-val-markers" style={{ color: "var(--color-muted)" }}>{bd ? graceRows.markers.val : '--'}</td>
                        <td id="grace-pts-markers" className={bd && graceRows.markers.pts > 0 ? 'pts-pos' : 'pts-zero'}>{bd ? '+' + graceRows.markers.pts : '+0'}</td>
                      </tr>
                      <tr id="grace-row-total" className="total-row" style={{ display: bd ? 'table-row' : 'none' }}>
                        <td colSpan="2">
                          <strong>Total</strong>
                        </td>
                        <td id="grace-pts-total" className="pts-pos"><strong>{bd ? graceScore : '--'}</strong></td>
                      </tr>
                      <tr id="grace-row-placeholder" style={{ display: bd ? 'none' : 'table-row' }}>
                        <td colSpan="3" style={{ color: "var(--color-muted)", textAlign: "center" }}>กรอก HR, SBP, Cr เพื่อดู breakdown</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              {/* end .grace-summary */}
              {/* Row 2: DAPT (left) + Anticoagulant (right) */}
              <div className="dapt-anticoag-row">
                {/* Left: DAPT Panel */}
                <div id="dapt-panel" style={{ background: "var(--color-surface)", border: "1px solid var(--color-rule-soft)", borderRadius: "6px", padding: "12px", position: "relative" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <strong style={{ fontSize: "var(--ns-fs-11, 11px)", color: "var(--color-muted)", margin: "0" }}>Antiplatelet Loading (DAPT)</strong>
                    {' '}
                    <button type="button" id="reset-dapt-btn" style={{ fontSize: "var(--ns-fs-10, 10px)", padding: "2px 6px", cursor: "pointer", background: "var(--clin-danger-tint)", border: "1px solid var(--clin-danger-edge)", borderRadius: "4px", color: "var(--clin-danger-deep)", borderStyle: "solid", fontWeight: "bold" }} onClick={resetDapt}>ล้างตัวเลือก</button>
                  </div>
                  <div style={{ fontSize: "var(--ns-fs-12, 12px)", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {/* ASA Selection */}
                    <div style={{ paddingBottom: "6px", borderBottom: "1px solid var(--color-rule-soft)" }}>
                      <label className="ac-radio-label" style={{ margin: "0", display: "flex", alignItems: "center", gap: "6px" }}>
                        {' '}
                        <input type="checkbox" id="dapt-asa" style={{ margin: "0" }} checked={f.daptAsa} disabled={asaAlrg} onChange={set('daptAsa')} />
                        <div>
                          <strong style={{ color: "var(--clin-danger)" }}>ASA 300 mg chew stat</strong>
                          {' '}
                          <span id="dapt-badge-asa" className="ac-badge ac-badge-rec" style={{ display: asaAlrg ? 'none' : 'inline-block' }}>แนะนำ</span>
                        </div>
                      </label>
                    </div>
                    {/* P2Y12 Selection */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div>
                        <label className="ac-radio-label" style={{ margin: "0" }}>
                          {' '}
                          <input type="radio" name="dapt-p2y12" style={{ marginTop: "2px" }} value="hold" checked={f.p2y12 === 'hold'} onChange={set('p2y12')} />
                          <div>
                            <strong>ไม่โหลด P2Y12 / Hold to Cath Lab</strong>
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }}>{"(แนะนำหาก Early Invasive < 24h)"}</div>
                          </div>
                        </label>
                      </div>
                      <div style={{ borderTop: "1px solid var(--color-rule-soft)", paddingTop: "6px" }}>
                        <label className="ac-radio-label" style={{ margin: "0" }}>
                          {' '}
                          <input type="radio" name="dapt-p2y12" style={{ marginTop: "2px" }} value="clopi300" checked={f.p2y12 === 'clopi300'} onChange={set('p2y12')} />
                          <div>
                            <strong>Clopidogrel 300 mg</strong>
                            {' '}(75 mg x 4 tabs) stat
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }}>(Conservative หรือ High bleeding risk)</div>
                          </div>
                        </label>
                      </div>
                      <div style={{ borderTop: "1px solid var(--color-rule-soft)", paddingTop: "6px" }}>
                        <label className="ac-radio-label" style={{ margin: "0" }}>
                          {' '}
                          <input type="radio" name="dapt-p2y12" style={{ marginTop: "2px" }} value="clopi600" checked={f.p2y12 === 'clopi600'} onChange={set('p2y12')} />
                          <div>
                            <strong>Clopidogrel 600 mg</strong>
                            {' '}(75 mg x 8 tabs) stat
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }}>(Standard PCI strategy)</div>
                          </div>
                        </label>
                      </div>
                      <div style={{ borderTop: "1px solid var(--color-rule-soft)", paddingTop: "6px" }}>
                        <label className="ac-radio-label" style={{ margin: "0" }}>
                          {' '}
                          <input type="radio" name="dapt-p2y12" style={{ marginTop: "2px" }} value="tiga180" checked={f.p2y12 === 'tiga180'} onChange={set('p2y12')} />
                          <div>
                            <strong>Ticagrelor 180 mg</strong>
                            {' '}(90 mg x 2 tabs) stat
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }}>(Preferred Upstream/Loading)</div>
                          </div>
                        </label>
                      </div>
                      <div style={{ borderTop: "1px solid var(--color-rule-soft)", paddingTop: "6px" }}>
                        <label className="ac-radio-label" style={{ margin: "0" }}>
                          {' '}
                          <input type="radio" name="dapt-p2y12" style={{ marginTop: "2px" }} value="prasa60" checked={f.p2y12 === 'prasa60'} onChange={set('p2y12')} />
                          <div>
                            <strong style={{ color: "var(--clin-danger)" }}>Prasugrel 60 mg</strong>
                            {' '}(10 mg x 6 tabs) stat
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }}>— ให้ใน Cath Lab เท่านั้น</div>
                          </div>
                        </label>
                      </div>
                    </div>
                    {/* Recommendation Hint Box */}
                    <div id="dapt-hint-box" style={{ ...HINT_STYLE, display: daptHint ? 'block' : 'none' }}>{daptHint}</div>
                  </div>
                </div>
                {/* Right: Anticoagulant Selection + Recommendation */}
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div id="anticoag-panel" style={{ background: "var(--color-surface)", border: "1px solid var(--color-rule-soft)", borderRadius: "6px", padding: "12px", position: "relative" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <strong style={{ fontSize: "var(--ns-fs-11, 11px)", color: "var(--color-muted)", margin: "0" }}>Anticoagulant Selection</strong>
                      {' '}
                      <button type="button" id="reset-anticoag-btn" style={{ fontSize: "var(--ns-fs-10, 10px)", padding: "2px 6px", cursor: "pointer", background: "var(--clin-danger-tint)", border: "1px solid var(--clin-danger-edge)", borderRadius: "4px", color: "var(--clin-danger-deep)", borderStyle: "solid", fontWeight: "bold" }} onClick={resetAnticoag}>ล้างตัวเลือก</button>
                    </div>
                    <div style={{ fontSize: "var(--ns-fs-12, 12px)", display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div>
                        <label id="ac-label-fonda" style={{ margin: "0" }} className={ac.fonda.labelClass}>
                          {' '}
                          <input type="radio" id="ac-radio-fonda" name="anticoag-choice" style={{ marginTop: "2px" }} value='fonda' checked={f.anticoag === 'fonda'} onChange={chooseAc('fonda')} onClick={acClick('fonda')} />
                          <div>
                            <strong style={{ color: "var(--clin-danger)" }}>Fondaparinux 2.5 mg SC OD</strong>
                            {' '}
                            <span id="ac-badge-fonda" className={ac.fonda.badgeClass} style={{ display: ac.fonda.badge ? 'inline-block' : 'none' }}>{ac.fonda.badge}</span>
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }} id="ac-fonda-hint">{fondaHint}</div>
                            <div id="ac-fonda-ci-msg" style={{ ...CI_STYLE, display: ac.fonda.ciMsg ? 'block' : 'none' }}>{ac.fonda.ciMsg}</div>
                            <div id="ac-fonda-override-msg" style={{ ...OVR_STYLE, display: ac.fonda.ovrMsg ? 'block' : 'none' }}>{ac.fonda.ovrMsg}</div>
                          </div>
                        </label>
                      </div>
                      <div style={{ borderTop: "1px solid var(--color-rule-soft)", paddingTop: "6px" }}>
                        <label id="ac-label-enox" style={{ margin: "0" }} className={ac.enox.labelClass}>
                          {' '}
                          <input type="radio" id="ac-radio-enox" name="anticoag-choice" style={{ marginTop: "2px" }} value='enox' checked={f.anticoag === 'enox'} onChange={chooseAc('enox')} onClick={acClick('enox')} />
                          <div>
                            <strong id="ac-enox-text" style={{ color: "var(--clin-danger)" }}>{enoxText}</strong>
                            {' '}
                            <span id="ac-badge-enox" className={ac.enox.badgeClass} style={{ display: ac.enox.badge ? 'inline-block' : 'none' }}>{ac.enox.badge}</span>
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }} id="ac-enox-hint">{enoxHint}</div>
                            <div id="enox-frequency-container" style={{ display: f.anticoag === 'enox' ? 'flex' : 'none', marginTop: '6px', paddingLeft: '4px', gap: '12px' }}>
                              <label style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px", margin: "0", fontWeight: "normal" }}>
                                {' '}
                                <input type="radio" name="enox-freq" value="q12h" checked={f.enoxFreq === 'q12h'} onChange={set('enoxFreq')} />
                                {' '}q 12 hr{' '}
                              </label>
                              {' '}
                              <label style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px", margin: "0", fontWeight: "normal" }}>
                                {' '}
                                <input type="radio" name="enox-freq" value="q24h" checked={f.enoxFreq === 'q24h'} onChange={set('enoxFreq')} />
                                {' '}OD (once daily){' '}
                              </label>
                            </div>
                            <div id="ac-enox-ci-msg" style={{ ...CI_STYLE, display: ac.enox.ciMsg ? 'block' : 'none' }}>{ac.enox.ciMsg}</div>
                            <div id="ac-enox-override-msg" style={{ ...OVR_STYLE, display: ac.enox.ovrMsg ? 'block' : 'none' }}>{ac.enox.ovrMsg}</div>
                          </div>
                        </label>
                      </div>
                      <div style={{ borderTop: "1px solid var(--color-rule-soft)", paddingTop: "6px" }}>
                        <label id="ac-label-hep" style={{ margin: "0" }} className={ac.hep.labelClass}>
                          {' '}
                          <input type="radio" id="ac-radio-hep" name="anticoag-choice" style={{ marginTop: "2px" }} value='hep' checked={f.anticoag === 'hep'} onChange={chooseAc('hep')} onClick={acClick('hep')} />
                          <div>
                            <strong style={{ color: "var(--clin-danger)" }}>Heparin IV drip</strong>
                            {' '}
                            <span id="ac-badge-hep" className={ac.hep.badgeClass} style={{ display: ac.hep.badge ? 'inline-block' : 'none' }}>{ac.hep.badge}</span>
                            <div style={{ fontSize: "var(--ns-fs-10, 10px)", color: "var(--color-muted)", marginTop: "2px" }} id="ac-hep-hint">{`(eGFR <${ENOX_MIN_EGFR} mL/min)`}</div>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: "var(--ns-fs-11, 11px)", fontWeight: "bold", color: "var(--color-muted)", marginBottom: "6px" }}>
                      Calculated Recommendation:{' '}
                      <span id="screen-anticoag" style={{ color: "var(--color-ink-2)" }}>{NSTEMI_ANTICOAG.screenLabel(acOrder)}</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* end .dapt-anticoag-row */}
              <h3>3. ตรวจสอบและพิมพ์ใบสั่งยา</h3>
              {/* ════════════ PRINT AREA ════════════ */}
              <div id="print-area">
                <div id="print-header-container"><PrintHeader /></div>
                <div className="order-grid-5col">
                  <div className="grid-header">Progress note</div>
                  <div className="grid-header">
                    Date/
                    <br />
                    Time
                  </div>
                  <div className="grid-header">Orders for one day</div>
                  <div className="grid-header">
                    Date/
                    <br />
                    Time
                  </div>
                  <div className="grid-header">Order for Continuation</div>
                  {/* Col 1: Progress Note */}
                  <div className="grid-cell">
                    <strong>NSTEMI</strong>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      HN:{' '}
                      <span className="highlight" id="p-hn">{blank ? BLANK.hn : hnText}</span>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      น้ำหนัก (kg):{' '}
                      <strong className="highlight" id="p-weight">{blank ? BLANK.weight : Number.isFinite(weight) ? weight.toFixed(1) : '--'}</strong>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      eGFR (ml/min):{' '}
                      <strong className="highlight" id="p-egfr">{blank ? BLANK.egfr : egfr !== null ? egfr.toFixed(0) : '--'}</strong>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      ASA Allergy:{' '}
                      <span id="p-asa">{blank ? BLANK.asa : asaAlrg ? <strong style={{ color: 'var(--clin-danger)' }}>YES </strong> : 'No'}</span>
                    </span>
                    <div className="divider"></div>
                    <strong>GRACE Variables</strong>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      Age:{' '}
                      <span id="p-age">{blank ? BLANK.age : ageOK ? age : '--'}</span>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      HR (bpm):{' '}
                      <span id="p-hr">{blank ? BLANK.hr : Number.isNaN(hr) ? '--' : hr}</span>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      SBP (mmHg):{' '}
                      <span id="p-sbp">{blank ? BLANK.sbp : Number.isNaN(sbp) ? '--' : sbp}</span>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      Cr (mg/dL):{' '}
                      <span id="p-cr">{blank ? BLANK.cr : Number.isNaN(cr) ? '--' : cr}</span>
                    </span>
                    <br />
                    <span id="p-bin-flags" style={{ fontSize: "10px", lineHeight: "1.7" }}>{blank ? null : binFlags.map((t) => <span key={t}>{t}<br /></span>)}</span>
                    {' '}
                    <span style={{ whiteSpace: "nowrap" }}>
                      Killip: Class{' '}
                      <span id="p-killip">{blank ? BLANK.killip : KILLIP_ROMAN[f.killip] || f.killip}</span>
                    </span>
                    <br />
                    <span style={{ whiteSpace: "nowrap" }}>
                      <strong>
                        GRACE Score:{' '}
                        <span className="highlight" id="p-grace">{blank ? BLANK.grace : graceScore !== null ? graceScore : '--'}</span>
                      </strong>
                    </span>
                    <div className="divider"></div>
                    <strong>Clinical Stratification:</strong>
                    <br />
                    <span id="p-strat" style={{ lineHeight: "1.9", fontSize: "10px" }}>{blank ? <>○ Very high risk (coro &lt; 2h)<br />○ High risk (coro &lt; 24h)<br />○ Non-high risk (selective coro)</> : <>{bul('very-high')} Very high risk (coro &lt; 2h)<br />{bul('high')} High risk (coro &lt; 24h)<br />{bul('non-high')} Non-high risk (selective coro)</>}</span>
                    <div className="divider"></div>
                    <strong>hs-Troponin I:</strong>
                    <br />
                    <span id="p-troponin-values">{blank || !tropLines.length ? '(ไม่ได้กรอก)' : tropLines.map((t, i) => <span key={t}>{i > 0 && <br />}{t}</span>)}</span>
                    <br />
                    <span id="p-rphch-note" style={{ fontSize: "9.5px", color: "var(--color-muted)" }}>{!blank && f.fromRpc ? '(เจาะจาก รพช. แล้ว — ไม่ต้องเจาะซ้ำ)' : ''}</span>
                    <div className="order-blank-space"></div>
                    <div className="print-signature-block">
                      <small style={{ color: "var(--color-muted)", fontSize: "9px" }}>
                        {' '}Version: 2.1.2
                        <br />
                        2025 ACC/AHA ACS
                        <br />
                        2023 ESC NSTEMI Guideline{' '}
                      </small>
                    </div>
                  </div>
                  {/* Col 2: Date/Time */}
                  <div className="grid-cell" id="p-dt-1">{blank ? BLANK_DATE_TIME : <>{dt.date}<br />{dt.time}</>}</div>
                  {/* Col 3: One Day Orders */}
                  <div className="grid-cell">
                    <strong>Labs & Investigations:</strong>
                    <ul className="order-list">
                      <li>☐ CBC, PT, PTT, INR</li>
                      <li>☐ BUN, Cr, E’lyte, Ca, Mg, P</li>
                      <li>☐ Anti-HIV</li>
                      <li id="p-troponin-lab">{!blank && f.fromRpc ? <>☐ hs-troponin I Hr.0 and 3<br /><small style={{ color: 'var(--color-muted)' }}>(เจาะจาก รพช. แล้ว — ไม่ต้องซ้ำ)</small></> : '☐ hs-troponin I Hr.0 and 3'}</li>
                      <li>☐ CXR</li>
                      <li>☐ EKG 12 leads</li>
                    </ul>
                    <div className="divider"></div>
                    <strong>IV / O2:</strong>
                    <ul className="order-list">
                      <li>
                        ☐ NSS 500 ml IV 40 ml/hr
                        <br />
                        <span style={{ paddingLeft: "20px" }}>(Lt. arm (non-AVF))</span>
                      </li>
                      <li>{"☐ O2 cannula 3 L if O2sat < 90%"}</li>
                    </ul>
                    <div className="divider"></div>
                    <strong>Stat Medications:</strong>
                    <ul className="order-list order-list-plain">
                      <li id="p-asa-stat">{!blank && asaAlrg ? <strong style={{ color: 'var(--clin-danger)' }}>ห้ามให้ ASA (Allergy )</strong> : `${tick(!blank && f.daptAsa)} ASA (300) 1 tab chew stat`}</li>
                      <li id="p-clopi300-stat"><>{tick(on('clopi300'))} Clopidogrel (75)<br /><span style={{ paddingLeft: '2em' }}>4 tabs PO stat (300 mg)</span></></li>
                      <li id="p-clopi600-stat"><>{tick(on('clopi600'))} Clopidogrel (75)<br /><span style={{ paddingLeft: '2em' }}>8 tabs PO stat (600 mg)</span></></li>
                      <li id="p-tiga-stat"><>{tick(on('tiga180'))} Ticagrelor (90)<br /><span style={{ paddingLeft: '2em' }}>2 tabs PO stat (180 mg)</span></></li>
                      <li id="p-prasa-stat"><>{tick(on('prasa60'))} Prasugrel (10) 6 tabs PO stat (60 mg)<br /><span style={{ paddingLeft: '2em' }}>— ให้ใน Cath lab เท่านั้น</span></></li>
                      <li id="p-isdn-stat">☐ ISDN (5) 1 tab SL prn chest pain</li>
                    </ul>
                    <div className="divider"></div>
                    <strong>Others:</strong>
                    <ul className="order-list">
                      <li>☐ Standby Echo (IPD case)</li>
                      <li>☐ Standby CAG</li>
                      <li>☐ พรุ่งนี้ FBS, lipid profile</li>
                      <li>☐ Consult cardiac rehab</li>
                      <li>☐ Consult เลิกบุหรี่ (ถ้ายังสูบ)</li>
                      <li style={{ fontSize: "11pt", fontWeight: "bold", marginTop: "6px" }}>☐ Admit</li>
                    </ul>
                    <div className="order-blank-space"></div>
                    <div className="print-signature-block">
                      ลงชื่อแพทย์ (ER/ward){' '}
                      <span className="dotted-line"></span>
                    </div>
                  </div>
                  {/* Col 4: Date/Time */}
                  <div className="grid-cell" id="p-dt-2">{blank ? BLANK_DATE_TIME : <>{dt.date}<br />{dt.time}</>}</div>
                  {/* Col 5: Continuation */}
                  <div className="grid-cell">
                    <strong>General:</strong>
                    <ul className="order-list">
                      <li id="p-regular-diet">☐ Regular diet</li>
                      <li id="p-record-vs">☐ Record V/S, I/O</li>
                    </ul>
                    <div className="divider"></div>
                    <strong>Anticoagulation:</strong>
                    <div id="p-anticoag" style={{ marginTop: "4px" }} dangerouslySetInnerHTML={{ __html: blank ? NSTEMI_ANTICOAG.blankHTML() : NSTEMI_ANTICOAG.printHTML(acOrder) }}></div>
                    <div className="divider"></div>
                    <strong>Medications:</strong>
                    <ul className="order-list">
                      <li id="p-asa-cont">{!blank && asaAlrg ? <strong style={{ color: 'var(--clin-danger)' }}>ห้ามให้ ASA (Allergy )</strong> : `${tick(!blank && f.daptAsa)} ASA (81) 1×1 pc`}</li>
                      <li id="p-clopi-cont">{`${tick(on('clopi300') || on('clopi600'))} Clopidogrel GPO (75) 1×1 pc`}</li>
                      <li id="p-tiga-cont">{`${tick(on('tiga180'))} Ticagrelor (90) 1 x 2 pc`}</li>
                      <li id="p-prasa-cont">{blank ? '☐ Prasugrel (10) 1×1 pc' : <>{tick(on('prasa60'))} Prasugrel ({prasa.dose}) 1×1 pc{prasa.reduced && <> <small style={{ color: 'var(--clin-danger)' }}>(ลด dose: น้ำหนัก &lt; 60kg หรือ อายุ &ge; 75)</small></>}</>}</li>
                      <li id="p-omeprazole">☐ Omeprazole (20) 1×1 ac</li>
                      <li id="p-atorva">☐ Atorvastatin (40) 1×1 hs</li>
                      <li id="p-senokot">☐ Senokot 2×1 hs</li>
                      <li id="p-ativan">☐ Ativan (0.5) 1×1 hs</li>
                      <li id="p-isdn-cont">☐ ISDN (5) 1 tab SL prn chest pain</li>
                    </ul>
                    <div className="order-blank-space"></div>
                    <div className="print-signature-block">
                      ลงชื่อแพทย์ (ER/ward){' '}
                      <span className="dotted-line"></span>
                    </div>
                  </div>
                </div>
                {/* end .order-grid-5col */}
                <div id="print-sticker-container"><StickerBox hn={blank ? '....................' : hnText} /></div>
              </div>
              {/* end #print-area */}
            </div>
            {/* end #results-container */}
          </div>
          {/* end .container */}
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
      <ActionBar
        onClear={clear}
        secondary={[{ id: 'print-blank-btn', label: 'Blank order', onClick: bp.printBlank }]}
        onPrint={createOrder}
      />
    </PageShell>
  );
}
