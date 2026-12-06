import { useCallback, useRef } from 'react';
import { PageShell } from '../../../components/PageShell.jsx';
import { ActionBar } from '../../../components/ActionBar.jsx';
import { StrokeHeader, StickerBox } from '../../../components/PrintParts.jsx';
import { STROKE_ENGINE } from '../../../engines/stroke-engine.js';
import { LOGO_MNRH } from '../../../lib/assets.js';
import { usePrintBlankDirect } from '../../../lib/usePrintBlankDirect.js';
import { BLANK_DATE_TIME } from '../../../lib/useBlankPrint.js';
import { ORDER_SHEETS } from '../sheets.js';
import rtpaOrderCss from '../../../styles/rtpa-order.css?inline';
import pageCss from './rtpa-v2.css?inline';
import { useRtpaOrder, fieldAria } from './useRtpaOrder.js';
import { openBlankNihss } from './openBlankNihss.js';

// rt-PA Stroke FAST TRACK V2: alteplase 0.9 / 0.6 mg/kg or tenecteplase (AHA/ASA 2026
// weight bands), live dose HUD, and a printed order that names the agent actually given.

const compute = (weight, regimen) => (regimen === 'tnk'
  ? STROKE_ENGINE.calcTnkStrokeDose(weight)
  : STROKE_ENGINE.calcRtpaDose(weight, regimen));

export default function RtpaV2() {
  const o = useRtpaOrder({ compute, defaultRegimen: '0.9' });
  const dose = o.dose;
  const isTnk = o.regimen === 'tnk';
  const spec = STROKE_ENGINE.REGIMENS[o.regimen] || STROKE_ENGINE.REGIMENS[0.9];
  const drugName = isTnk ? 'Tenecteplase' : 'Alteplase';
  const setRegimenFrom = () => (e) => o.setRegimen(e.target.value);

  // The HUD values fade in on the first value and on a regimen switch.
  const lastFade = useRef({ regimen: o.regimen, had: false, key: 0 });
  if (dose && (!lastFade.current.had || lastFade.current.regimen !== o.regimen)) lastFade.current.key += 1;
  lastFade.current.had = Boolean(dose);
  lastFade.current.regimen = o.regimen;

  const f = dose ? dose.formatted : null;
  const hud = {
    regimen: isTnk ? 'TNK 0.25 mg/kg' : spec.regimen + ' mg/kg',
    pushTitle: isTnk ? 'Push (Single Bolus)' : `Push (${spec.pushPercent}%)`,
    dripTitle: isTnk ? 'Drip' : `Drip (${spec.dripPercent}%)`,
    fade: Boolean(dose) && lastFade.current.key > 0,
    fadeKey: lastFade.current.key,
  };
  if (!dose) {
    Object.assign(hud, {
      total: '—', push: '—', drip: '—', totalUnit: 'mg', pushUnit: 'mg', dripUnit: isTnk ? '' : 'mg',
      pushLabel: isTnk ? 'Single IV push (5–10s)' : `${spec.pushPercent}% of total dose`,
      dripLabel: isTnk ? 'No drip required' : `${spec.dripPercent}% of total dose`,
    });
  } else if (isTnk) {
    const unit = 'mg (' + f.volumeMl + ' mL)';
    Object.assign(hud, {
      total: f.totalDose, totalUnit: unit, push: f.totalDose, pushUnit: unit, drip: '—', dripUnit: '',
      pushLabel: 'Single IV push (5–10s, 5 mg/mL), ' + dose.bandLabel, dripLabel: 'ไม่ต้อง Drip ต่อ (No Drip)',
    });
  } else {
    Object.assign(hud, {
      total: f.totalDose, totalUnit: 'mg', push: f.pushDose, pushUnit: 'mg', drip: f.dripDose, dripUnit: 'mg',
      pushLabel: dose.pushPercent + '% of total dose', dripLabel: dose.dripPercent + '% of total dose',
    });
  }

  // Page 1 medication block; values come from the engine, never from raw input text.
  const blank = o.blank;
  const hl = (text, id) => <span className="highlight" id={id}>{text}</span>;
  let drugHeader;
  let drugDetails;
  if (isTnk) {
    drugHeader = <strong>Tenecteplase / TNK-tPA (dose {hl('0.25 (TNK)', 'result-regimen')} mg/kg, max 25 mg{dose && !blank ? ', ' + dose.bandLabel : ''})</strong>;
    const total = blank ? '..........' : (f ? f.totalDose : '...');
    const vol = blank ? '..........' : (f ? f.volumeMl : '...');
    drugDetails = (
      <>
        <li>Total dose = {hl(total, 'total-dose')} mg (= {hl(vol, 'tnk-volume')} mL of 5 mg/mL solution)</li>
        <li>ฉีดทาง IV push เร็วในเวลา 5–10 วินาที ครั้งเดียว (Single bolus push)</li>
        <li><u>ไม่ต้องต่อ IV drip</u></li>
      </>
    );
  } else {
    const regimenText = blank ? '0.9 หรือ 0.6' : (f ? f.regimen : o.regimen);
    const val = (key, blankText) => (blank ? blankText : (f ? f[key] : '...'));
    drugHeader = <strong>Alteplase (dose {hl(regimenText, 'result-regimen')} mg/kg)</strong>;
    drugDetails = (
      <>
        <li>Total dose = {hl(val('totalDose', '....................'), 'total-dose')} mg</li>
        <li id="print-row-push">- {hl(val('pushPercent', '..........'), 'push-percent')}% of total dose = {hl(val('pushDose', '....................'), 'push-dose')} mg IV push in 1 min</li>
        <li id="print-row-drip">- {hl(val('dripPercent', '..........'), 'drip-percent')}% of total dose = {hl(val('dripDose', '....................'), 'drip-dose')} mg IV drip in 60 min</li>
      </>
    );
  }

  const printBlankDirect = useCallback(() => o.printBlank(), [o]);
  usePrintBlankDirect(printBlankDirect);

  return (
    <PageShell
      title="rt-PA Stroke FAST TRACK V2 — ED MNRH"
      barTitle={'rt-PA Stroke FAST TRACK V2 — MNRH-ED Guideline: AHA/ASA 2026, Thai Stroke Society  |  Version 2.0'}
      bodyClass="theme-stroke"
      sheets={[...ORDER_SHEETS, rtpaOrderCss, pageCss]}
      versions={{ key: 'rtpa', current: 'v2', v1: '/orders/rtpa', v2: '/orders/rtpa-v2' }}
    >
          <div className="container">
            {/* ══════════════ FORM ══════════════ */}
            <div className="form-container">
              <form id="rtpa-form" autoComplete="off" noValidate onSubmit={(e) => { e.preventDefault(); o.print(); }}>
                {/* Patient Demographics Section */}
                <div className="patient-section">
                  <div className="patient-fields-grid">
                    <div className="input-item inline-input-group">
                      <label htmlFor="hn">HN:</label>
                      <div className="field-control-stack">
                        <input type="text" id="hn" name="hn" required autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="next" data-error="hn-error" placeholder="กรอก HN" ref={o.hnRef} value={o.hn} onChange={(e) => o.setHn(e.target.value)} onBlur={o.onHnBlur} onKeyDown={o.onHnKeyDown} {...fieldAria(o.hnInvalid, 'hn-error')} />
                        {' '}
                        <span id="hn-error" className="error-msg">กรุณากรอก HN ของผู้ป่วย</span>
                      </div>
                    </div>
                    <div className="input-item inline-input-group">
                      <label htmlFor="weight">Weight (kg):</label>
                      <div className="field-control-stack">
                        <input type="number" id="weight" name="weight" step="0.01" min="10" max="250" required inputMode="decimal" enterKeyHint="done" data-error="weight-error" placeholder="10 – 250 kg (เช่น 75.58)" ref={o.weightRef} value={o.weight} onChange={(e) => o.setWeight(e.target.value, Boolean(e.target.validity && e.target.validity.badInput))} onBlur={o.onWeightBlur} onKeyDown={o.onWeightKeyDown} {...fieldAria(o.weightInvalid, 'weight-error')} />
                        {' '}
                        <span id="weight-error" className="error-msg">กรุณากรอกน้ำหนักให้ถูกต้อง (ระหว่าง 10 ถึง 250 kg)</span>
                      </div>
                    </div>
                    <div className="input-item time-check-item">
                      <label className="time-checkbox-label" htmlFor="use-current-time">
                        {' '}
                        <input type="checkbox" id="use-current-time" checked={o.useTime} onChange={(e) => o.setUseTime(e.target.checked)} />
                        {' '}
                        <span>บันทึกเวลาปัจจุบัน</span>
                        {' '}
                      </label>
                      {' '}
                      <span id="hud-max-dose-badge" aria-live="polite" className={'micro-badge' + (dose && dose.isCapped ? ' visible' : '')}>⚠ Max dose capped</span>
                    </div>
                  </div>
                </div>
                {/* Dosage Regimen Selector */}
                <div className="regimen-selector" role="radiogroup" aria-label="Dosage Regimen">
                  <label id="card-regimen-standard" className={'regimen-card' + (o.regimen === '0.9' ? ' active' : '')}>
                    {' '}
                    <input type="radio" name="dose-radio" value="0.9" checked={o.regimen === '0.9'} onChange={setRegimenFrom('regimen')} />
                    {' '}
                    <span className="title">Standard Dose (0.9 mg/kg)</span>
                    {' '}
                    <span className="subtitle">
                      มาตรฐานสากล: Max 90 mg
                      <br />
                      (10% IV push + 90% IV drip 60m)
                    </span>
                    {' '}
                  </label>
                  {' '}
                  <label id="card-regimen-low" className={'regimen-card' + (o.regimen === '0.6' ? ' active' : '')}>
                    {' '}
                    <input type="radio" name="dose-radio" value="0.6" checked={o.regimen === '0.6'} onChange={setRegimenFrom('regimen')} />
                    {' '}
                    <span className="title">Alternative Low Dose (0.6 mg/kg)</span>
                    {' '}
                    <span className="subtitle">
                      Asian Regimen: Max 60 mg
                      <br />
                      (15% IV push + 85% IV drip 60m)
                    </span>
                    {' '}
                  </label>
                  {' '}
                  <label id="card-regimen-tnk" className={'regimen-card' + (o.regimen === 'tnk' ? ' active' : '')}>
                    {' '}
                    <input type="radio" name="dose-radio" value="tnk" checked={o.regimen === 'tnk'} onChange={setRegimenFrom('regimen')} />
                    {' '}
                    <span className="title">Tenecteplase / TNK (0.25 mg/kg)</span>
                    {' '}
                    <span className="subtitle">
                      AHA/ASA 2026 weight bands: Max 25 mg
                      <br />
                      (Single IV Bolus in 5–10s, No Drip)
                    </span>
                    {' '}
                  </label>
                  {' '}
                  <input type="hidden" id="selected-dose-value" name="dose" value={o.regimen} />
                </div>
                {/* Minimal Single-Line Live Dose with Clinical Color & Bold Typography */}
                <div className="live-dose-line dose-hud" id="dose-hud-preview" role="region" aria-label="ขนาดยา rt-PA คำนวณทันที" aria-live="polite" aria-atomic="true">
                  <span className="live-dose-item hud-metric">
                    {' '}
                    <span className="live-dose-total-label">Total</span>
                    {' '}
                    <span className="live-dose-text">
                      {' '}
                      <span className="live-dose-eq">{' '}={' '}</span>
                      {' '}
                      <strong key={hud.fadeKey} id="hud-total-dose" className={'hud-value hud-value-total live-dose-val total' + (hud.fade ? " animate-fade" : "")}>{hud.total}</strong>
                      {' '}
                      <span id="hud-total-unit" className="live-dose-unit">{hud.totalUnit}</span>
                      {' '}
                    </span>
                    {' '}
                    <span id="hud-regimen-badge" className="visually-hidden" aria-hidden="true">{hud.regimen}</span>
                    {' '}
                  </span>
                  {' '}
                  <span className="live-dose-sep">|</span>
                  {' '}
                  <span className="live-dose-item hud-metric">
                    {' '}
                    <span className="live-dose-push-label">
                      {' '}
                      <span id="hud-push-title">{hud.pushTitle}</span>
                      {' '}
                      <span id="hud-push-label" className="visually-hidden">{hud.pushLabel}</span>
                      {' '}
                    </span>
                    {' '}
                    <span className="live-dose-text">
                      {' '}
                      <span className="live-dose-eq">{' '}={' '}</span>
                      {' '}
                      <strong key={hud.fadeKey} id="hud-push-dose" className={'hud-value hud-value-push live-dose-val push' + (hud.fade ? " animate-fade" : "")}>{hud.push}</strong>
                      {' '}
                      <span id="hud-push-unit" className="live-dose-unit">{hud.pushUnit}</span>
                      {' '}
                    </span>
                    {' '}
                  </span>
                  {' '}
                  <span className="live-dose-sep">|</span>
                  {' '}
                  <span id="hud-metric-drip" className={'live-dose-item hud-metric' + (isTnk ? ' disabled' : '')} aria-disabled={isTnk ? 'true' : 'false'}>
                    {' '}
                    <span className="live-dose-drip-label">
                      {' '}
                      <span id="hud-drip-title" className={isTnk ? 'disabled' : undefined}>{hud.dripTitle}</span>
                      {' '}
                      <span id="hud-drip-label" className="visually-hidden">{hud.dripLabel}</span>
                      {' '}
                    </span>
                    {' '}
                    <span className="live-dose-text">
                      {' '}
                      <span className="live-dose-eq">{' '}={' '}</span>
                      {' '}
                      <strong key={hud.fadeKey} id="hud-drip-dose" className={'hud-value hud-value-drip live-dose-val drip' + (hud.fade ? " animate-fade" : "")}>{hud.drip}</strong>
                      {' '}
                      <span id="hud-drip-unit" className="live-dose-unit">{hud.dripUnit}</span>
                      {' '}
                    </span>
                    {' '}
                  </span>
                </div>
                {/* Action Button Cluster */}
                {/* Post-thrombolysis rescue tips (screen only; not part of the printed order) */}
                <div className="rescue-tips no-print">
                  <button type="button" className="btn-rescue-tips" popoverTarget="rescue-tips-pop" aria-haspopup="dialog">Tips: sICH และ angioedema</button>
                  <div id="rescue-tips-pop" popover="" role="dialog" aria-labelledby="rescue-tips-title" className="rescue-tips-pop">
                    <div className="rescue-tips-head">
                      <h2 id="rescue-tips-title">Rescue หลังให้ยาละลายลิ่มเลือด</h2>
                      <button type="button" className="btn-rescue-close" popoverTarget="rescue-tips-pop" popoverTargetAction="hide">ปิด</button>
                    </div>
                    <h3>Symptomatic ICH (ภายใน 24 ชม.)</h3>
                    <ol>
                      <li>หยุดยา alteplase ที่ยังหยดอยู่ทันที</li>
                      <li>STAT: CBC, PT/INR, aPTT, fibrinogen, type and cross-match; CT brain non-contrast ด่วน</li>
                      <li>{"Cryoprecipitate 10 U IV ใน 10-30 นาที; ให้เพิ่มถ้า fibrinogen < 150 mg/dL"}</li>
                      <li>
                        Tranexamic acid 1,000 mg IV ใน 10 นาที (หรือ aminocaproic acid 4-5 g IV ใน 1 ชม. แล้ว 1 g IV จนกว่าเลือดจะหยุด)
                      </li>
                      <li>ปรึกษา hematology และ neurosurgery; คุม BP, ICP, CPP, อุณหภูมิ และน้ำตาล</li>
                    </ol>
                    <h3>Orolingual angioedema</h3>
                    <ol>
                      <li>ประเมินและรักษา airway; หยุด alteplase และงด ACE inhibitor</li>
                      <li>Methylprednisolone 125 mg IV, diphenhydramine 50 mg IV, famotidine 20 mg IV</li>
                      <li>ถ้าบวมมากขึ้น: epinephrine 0.1% 0.3 mL IM หรือ 0.5 mL พ่นจมูก/nebulize</li>
                      <li>ทางเลือก: icatibant 30 mg SC หรือ C1 esterase inhibitor 20 IU/kg</li>
                      <li>ถ้า airway เสี่ยง: เตรียม awake fiberoptic intubation</li>
                    </ol>
                    <p className="rescue-tips-src">
                      อ้างอิง: AHA/ASA AIS guideline (management of sICH and angioedema after IV thrombolysis); ตรวจสอบกับ protocol ของ รพ. ก่อนใช้
                    </p>
                  </div>
                </div>
                {/* Clinical Evidence & Guidelines Drawer */}
                <div className="reference-card" style={{ marginTop: "16px", padding: "12px 16px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "var(--rp-fs-12-5, 12.5px)", color: "var(--color-muted)" }}>
                  <details>
                    <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines & Evidence)</span>
                      {' '}
                      <span style={{ fontSize: "var(--rp-fs-11, 11px)", color: "var(--color-muted)" }}>AHA/ASA 2026 / ESO 2023 / Thai Stroke Society</span>
                    </summary>
                    <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
                      <ul style={{ margin: "0", paddingLeft: "18px" }}>
                        <li>
                          <strong>AHA/ASA AIS 2026:</strong>
                          {' '}2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke (Stroke. 2026; doi:10.1161/STR.0000000000000513) — Class 1 recommendation for Alteplase 0.9 mg/kg (max 90 mg) or Tenecteplase 0.25 mg/kg single bolus (max 25 mg) within 4.5 hours of onset.
                        </li>
                        <li>
                          <strong>BP Safety Thresholds:</strong>
                          {' '}{"Keep SBP < 185 and DBP < 110 mmHg prior to thrombolysis; keep < 180/105 mmHg for ≥24h post-lysis. First-line IV Labetalol 10-20 mg or Nicardipine infusion 5-15 mg/hr."}
                        </li>
                        <li>
                          <strong>Low-Dose Alteplase (ENCHANTED Trial):</strong>
                          {' '}0.6 mg/kg (15% bolus, 85% drip over 1 hr, max 60 mg) did not meet non-inferiority for functional outcome but had less sICH (N Engl J Med. 2016;374:2313-2323). AHA/ASA 2026 recommends 0.9 mg/kg alteplase or tenecteplase, not 0.6 mg/kg; kept here as an institutional option for patients at high bleeding risk.
                        </li>
                        <li>
                          <strong>Thai Stroke Society:</strong>
                          {' '}แนวทางการรักษาโรคหลอดเลือดสมองตีบหรืออุดตันเฉียบพลันด้วยยาละลายลิ่มเลือด (2020).
                        </li>
                      </ul>
                    </div>
                  </details>
                </div>
              </form>
            </div>
            {/* ══════════════ RESULTS / PRINT AREA ══════════════ */}
            <div id="results-container" className={o.resultsClass}>
              <div className="preview-toggle-row">
                <button type="button" id="preview-toggle-btn" className="preview-toggle-btn" aria-controls="print-area" aria-expanded={o.previewOpen ? 'true' : 'false'} onClick={() => o.setPreviewOpen(!o.previewOpen)}>
                  <svg className="preview-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                  {' '}
                  <span className="preview-toggle-label-show">Live Preview</span>
                  {' '}
                  <span className="preview-toggle-label-hide">Hide Preview</span>
                </button>
              </div>
              <div id="print-incomplete-warning">
                <strong>ไม่สามารถพิมพ์ใบสั่งยา rt-PA ได้ (Incomplete Standing Order)</strong>
                <br />
                กรุณากรอก{' '}
                <strong>HN</strong>
                {' '}และ{' '}
                <strong>น้ำหนักผู้ป่วย (10 – 250 kg)</strong>
                {' '}ให้ครบถ้วนบนหน้าจอก่อนสั่งพิมพ์เอกสาร
              </div>
              <div id="print-unconfirmed-warning">
                <strong>
                  ไม่สามารถพิมพ์ใบสั่งยา rt-PA ได้ (
                  <span lang="en">Unconfirmed Unusual Weight</span>
                  )
                </strong>
                <br />
                {"น้ำหนักผู้ป่วยอยู่นอกเกณฑ์ปกติสำหรับผู้ใหญ่ (< 35 kg หรือ > 150 kg) กรุณากดปุ่ม"}{' '}
                <strong>Print Order</strong>
                {' '}และยืนยันน้ำหนักก่อนสั่งพิมพ์เอกสาร
              </div>
              <div id="print-area" tabIndex="0" role="region" aria-label="ตัวอย่างใบสั่งยา rt-PA หน้า 1">
                <div id="print-header-container"><StrokeHeader drugName={drugName} /></div>
                <div className="order-grid-5col">
                  <div className="grid-header">
                    Progress note สหสาขาวิชาชีพ
                    <br />
                    <small>(ต้องบันทึก 3 วันหลัง admit และทุกครั้งที่มีการเปลี่ยนแปลง)</small>
                  </div>
                  <div className="grid-header">Date/Time</div>
                  <div className="grid-header">Orders for one day</div>
                  <div className="grid-header">Date/Time</div>
                  <div className="grid-header">Order for Continuation</div>
                  <div className="grid-cell">
                    <strong>
                      HN:{' '}
                      <span id="result-hn" className="highlight">{o.blank ? '....................' : (o.hn.trim() || '...')}</span>
                    </strong>
                    <br />
                    น้ำหนัก{' '}
                    <strong id="result-weight" className="highlight">{o.blank ? '....................' : dose ? dose.formatted.weight : '...'}</strong>
                    {' '}Kg
                    <br />
                    <br />
                    ลงชื่อเภสัช:{' '}
                    <span className="dotted-line"></span>
                  </div>
                  <div className="grid-cell" id="order-date">{o.blank ? BLANK_DATE_TIME : o.isComplete ? <>{o.dateStr}<br />{o.timeStr}</> : '...'}</div>
                  <div className="grid-cell order-cell-flex">
                    <ul className="order-list">
                      <li>ก่อนให้ยาละลายลิ่มเลือด if SBP ≥ 185 or DBP ≥ 110 mmHg notify แพทย์ทันที</li>
                      <li id="print-med-container">
                        <strong id="print-drug-header">{drugHeader}</strong>
                        <ul style={{ paddingLeft: "15px" }} id="print-drug-details">{drugDetails}</ul>
                      </li>
                      <li>หลังให้ยา if SBP ≥ 180 or DBP ≥ 105 mmHg notify แพทย์ทันที</li>
                      <li>ห้ามใส่ NG ภายใน 24 hr แรก ถ้าไม่มีเหตุจำเป็นฉุกเฉิน</li>
                      <li>ห้ามใส่ Foley’s catheter หรือ central line ภายใน 8 hr ถ้าไม่มีเหตุจำเป็นฉุกเฉิน</li>
                      <li>
                        notify แพทย์ if
                        <ul style={{ paddingLeft: "15px" }}>
                          <li>
                            มีอาการแพ้ยา: มีผื่นขึ้น ปากบวม
                            <span id="p1-allergy-action">{isTnk ? '' : ' เพื่อพิจารณา stop rt-PA'}</span>
                          </li>
                          <li>มีเลือดออก, ปวดศีรษะรุนแรง, GCS drop, อาเจียนรุนแรง</li>
                        </ul>
                      </li>
                      <li>CXR ก่อน admit</li>
                      <li>Admit</li>
                    </ul>
                    <div className="order-row-spacer"></div>
                    <div>
                      ลงชื่อแพทย์(ER/MED){' '}
                      <span className="dotted-line"></span>
                    </div>
                  </div>
                  <div className="grid-cell" id="order-date-cont">{o.blank ? BLANK_DATE_TIME : o.isComplete ? <>{o.dateStr}<br />{o.timeStr}</> : '...'}</div>
                  <div className="grid-cell">
                    <ul className="order-list">
                      <li>NPO</li>
                      <li>Bed rest 24 hr</li>
                      <li>
                        Record BP{' '}
                        <span id="p1-bp-phase">{isTnk ? 'หลังให้' : 'ระหว่างให้'}</span>
                        {' '}
                        <span className="sync-lytic-name">{isTnk ? 'TNK' : 'rt-PA'}</span>
                        <ul style={{ listStyleType: "none", paddingLeft: "10px" }}>
                          <li>q 15 min x 2 hr then</li>
                          <li>q 30 min x 6 hr then</li>
                          <li>q 1 hr จนครบ 24 hr then</li>
                          <li>record as usual</li>
                        </ul>
                      </li>
                      <li>
                        Record NIHSS ก่อน/หลังให้{' '}
                        <span className="sync-lytic-name">{isTnk ? 'TNK' : 'rt-PA'}</span>
                        <br />
                        Then OD หรือ เมื่อมีอาการเปลี่ยนแปลง
                      </li>
                      <li>Record other VS, I/O(ml), GCS, Warning sign as usual</li>
                    </ul>
                  </div>
                  <div className="grid-cell">
                    <div style={{ fontSize: "6.8pt", lineHeight: "1.3" }}>
                      <div style={{ fontWeight: "bold", fontSize: "6.2pt", whiteSpace: "nowrap" }}>
                        - Pharmacist note{' '}
                        <span style={{ fontWeight: "normal", fontSize: "5.8pt" }}>(กรุณาโทรแจ้งเภสัชกรภายใน 24 ชม.)</span>
                      </div>
                      <div style={{ fontWeight: "bold", marginTop: "1px", fontSize: "6.2pt", whiteSpace: "nowrap" }}>
                        Monitoring of Fibrinolytic Agent (
                        <span className="sync-lytic-name">{isTnk ? 'TNK' : 'rt-PA'}</span>
                        )
                      </div>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "6.5pt", marginTop: "2px", whiteSpace: "nowrap" }}>
                        <tbody>
                          <tr>
                            <td style={{ padding: "1px 0" }}>1.Anaphylactoid</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>N/A</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td style={{ padding: "1px 0" }}>2.External bleed</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>N/A</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td style={{ padding: "1px 0" }}>3.Headache</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>N/A</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td style={{ padding: "1px 0" }}>4.Nausea /Vomit</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>N/A</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td style={{ padding: "1px 0" }}>5.Seizure</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>N/A</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td colSpan="4" style={{ padding: "1px 0" }}>6.Blood Pressure............................mmHg</td>
                          </tr>
                          <tr>
                            <td colSpan="2" style={{ padding: "1px 0" }}>History of drug allergy</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td colSpan="2" style={{ padding: "1px 0" }}>Herb & Supplement</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                          <tr>
                            <td colSpan="2" style={{ padding: "1px 0" }}>Med.Reconciliation</td>
                            <td style={{ textAlign: "center", padding: "1px 2px" }}>No</td>
                            <td style={{ padding: "1px 0" }}>Yes...........</td>
                          </tr>
                        </tbody>
                      </table>
                      <div style={{ marginTop: "3px", fontSize: "6.8pt" }}>
                  
                        <br />
                        ลงชื่อเภสัช: .....................
                      </div>
                    </div>
                  </div>
                  <div className="grid-cell"></div>
                  <div className="grid-cell order-cell-flex">
                    <div>
                      <strong>
                        หลังจากได้{' '}
                        <span className="sync-lytic-name">{isTnk ? 'TNK' : 'rt-PA'}</span>
                        {' '}และ admit แล้ว
                      </strong>
                      <br />
                      <ul className="order-list">
                        <li>
                          record V/S และ NS ตาม order continuation
                          <ul style={{ paddingLeft: "15px" }}>
                            <li>
                              {"if SBP ≥ 180 mmHg or DBP ≥ 105 mmHg ให้ Notify แพทย์ให้ Nicardipine 20 mg + 5DW up to 100 ml iv drip 25 ml/hr titrate ทีละ 10 ml/hr ทุก 5-15 min (max 75 ml/hr หรือ 15 mg/hr) keep SBP < 180 mmHg and DBP < 105 mmHg"}
                            </li>
                          </ul>
                        </li>
                        <li>
                          CT Brain NC หลังได้{' '}
                          <span className="sync-lytic-name">{isTnk ? 'TNK' : 'rt-PA'}</span>
                          {' '}24 hr
                        </li>
                        <li>if GCS drop, ปวดศีรษะมาก, อาเจียน, ชัก, เลือดออกตำแหน่งใดๆ ให้ Notify แพทย์ทันที</li>
                        <li>{"Serial DTX q 6 hr keep 140 – 180 mg/dL (treat hypoglycemia < 60 mg/dL promptly)"}</li>
                        <li>Blood for FBS HbA1C Lipid profile พรุ่งนี้</li>
                        <li>Consult PM&R พรุ่งนี้</li>
                      </ul>
                    </div>
                    <div className="order-row-spacer"></div>
                    <div>
                      ลงชื่อแพทย์(MED){' '}
                      <span className="dotted-line"></span>
                    </div>
                  </div>
                  <div className="grid-cell"></div>
                  <div className="grid-cell">
                    <ul className="order-list" style={{ fontSize: "8pt", lineHeight: "1.25" }}>
                      <li>
                        <strong>Medicine</strong>
                        <ul style={{ paddingLeft: "14px", marginTop: "2px", listStyleType: "disc" }}>
                          <li>
                            ห้ามให้ antiplatelet, Anticoagulation หลังให้{' '}
                            <span className="sync-lytic-name">{isTnk ? 'TNK' : 'rt-PA'}</span>
                            {' '}ภายใน 24 hr
                          </li>
                          <li style={{ marginTop: "2px" }}>
                            PPI
                            <ul style={{ paddingLeft: "12px", listStyleType: "disc" }}>
                              <li>Omeprazole 40 mg IV OD</li>
                            </ul>
                          </li>
                          <li style={{ marginTop: "3px" }}>
                            Others
                            <div style={{ paddingLeft: "6px", marginTop: "1px" }}>
                              <span className="chk-sq" aria-hidden="true"></span>
                              {' '}Paracetamol (250)
                              <br />
                              2 tab rectal suppo prn for
                              <br />
                              Fever and headache ทุก 6 hr
                            </div>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </div>
                </div>
                <div className="version-attribution">Version 2.0, AHA/ASA 2026 and Thai Stroke Society guidelines, MNRH ED</div>
                <div id="print-sticker-container"><StickerBox hn={o.stickerHn} /></div>
              </div>
              {/* ==================== STROKE DOCUMENT PAGE 2: Inclusion/Exclusion Criteria ==================== */}
              <div className="stroke-page page-checklist" id="stroke-page-1">
                <div className="stroke-page-header">
                  <div className="stroke-page-logo-slot" aria-hidden="true"><img src={LOGO_MNRH} alt="" className="stroke-print-logo" loading="eager" decoding="sync" /></div>
                  <h2>Maharat Nakhon Ratchasima Hospital</h2>
                </div>
                <div className="checklist-frame">
                  <div className="checklist-frame-top">
                    Resident / Attending staff{' '}
                    <span className="dotted-line" style={{ minWidth: "400px" }}></span>
                  </div>
                  {/* Inclusion Criteria (AHA/ASA 2026 section 4.3, 4.6.1) */}
                  <p style={{ fontSize: "9pt", margin: "2px 0" }}>
                    <strong>Inclusion criteria (all of below)</strong>
                  </p>
                  <ul className="stroke-checklist">
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Clinical diagnosis of ischemic stroke with a disabling deficit, regardless of NIHSS (mild non-disabling deficit: IVT not recommended)
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Onset of symptoms or last known well <4.5 hours before beginning treatment"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Age ≥ 18 years
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Non-contrast CT brain shows no hemorrhage!
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"SBP < 185 and DBP < 110 mmHg before IVT (lower first; IVT only once below target)"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Blood glucose checked; if < 50 or > 400 mg/dl, corrected and disabling deficit persists"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Risks and benefits discussed; informed consent
                    </li>
                  </ul>
                  {/* Absolute (AHA/ASA 2026 Table 8) */}
                  <div className="stroke-section-title">Absolute exclusion criteria (any one of below)</div>
                  <ul className="stroke-checklist">
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      CT: extensive clear hypodensity responsible for the symptoms
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      CT: acute intracranial hemorrhage
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Moderate to severe traumatic brain injury < 14 days (LOC > 30 min and GCS < 13, or hemorrhage, contusion or skull fracture on imaging)"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Intracranial or intraspinal surgery < 14 days"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Acute spinal cord injury within 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Intra-axial intracranial neoplasm
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Symptoms consistent with infective (bacterial) endocarditis
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Platelet < 100,000 /mm3, INR > 1.7, aPTT > 40 s or PT > 15 s"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Known or suspected aortic arch dissection
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Amyloid immunotherapy or amyloid-related imaging abnormalities (ARIA)
                    </li>
                  </ul>
                  {/* Relative (AHA/ASA 2026 Table 8; microbleeds: 4.6.1 rec 13) */}
                  <div className="stroke-section-title">Relative exclusion criteria (individual benefit vs risk)</div>
                  <ul className="stroke-checklist">
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Pre-existing disability or frailty
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      DOAC (direct thrombin or direct factor Xa inhibitor) within 48 hours
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Ischemic stroke within 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      History of previous intracranial hemorrhage (higher risk with amyloid angiopathy)
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Major non-CNS trauma within 14 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Major non-CNS surgery within 10 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      GI/GU tract bleeding within 21 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Intracranial arterial dissection
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Unruptured, untreated intracranial vascular malformation
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      STEMI within 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Acute pericarditis
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Left atrial or ventricular thrombus
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Systemic active malignancy
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Pregnancy or post-partum period
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Lumbar (dural) puncture within 7 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Arterial puncture at a non-compressible site within 7 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Moderate to severe traumatic brain injury, 14 days to 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Intracranial or intraspinal surgery, 14 days to 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Known > 10 cerebral microbleeds on MRI"}
                    </li>
                  </ul>
                  {/* Benefit generally greater than bleeding risk (AHA/ASA 2026 Table 8) */}
                  <div className="stroke-section-title">Not exclusions: benefit generally greater than bleeding risk</div>
                  <p className="stroke-checklist">
                    Extracranial cervical dissection; extra-axial intracranial neoplasm; stroke during or just after angiography; unruptured intracranial aneurysm; remote stable GI/GU bleeding; remote MI; recreational drug use; uncertain diagnosis or stroke mimic; Moya-Moya
                  </p>
                </div>
                <p style={{ fontSize: "9pt", margin: "4px 0 2px 0" }}>
                  สรุปผลการประเมิน{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ให้ยา rt-PA{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ไม่ให้ยา rt-PA เนื่องจาก:{' '}
                  <span className="dotted-line" style={{ minWidth: "250px" }}></span>
                </p>
                <p style={{ fontSize: "9pt", margin: "2px 0" }}>
                  แพทย์ผู้ประเมิน{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                  {' '}Staff NM{' '}
                  <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                  {' '}วันที่{' '}
                  <span className="sync-order-date dotted-line" style={{ minWidth: "80px" }}>{o.syncDate}</span>
                  {' '}เวลา{' '}
                  <span className="sync-order-time dotted-line" style={{ minWidth: "80px" }}>{o.syncTime}</span>
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "3px" }}>
                  <p style={{ fontSize: "7pt", margin: "0" }}>Update วันที่ 30 พ.ย. 69 (AHA/ASA 2026)</p>
                  <div className="stroke-sticker">
                    <strong>ติดสติกเกอร์ ชื่อ-สกุล</strong>
                    <br />
                    อายุ HN:{' '}
                    <span className="sync-patient-hn">{o.syncHn}</span>
                    , AN ผู้ป่วย
                  </div>
                </div>
              </div>
              {/* ==================== STROKE DOCUMENT PAGE 3: Informed Consent ==================== */}
              <div className="stroke-page page-consent" id="stroke-page-2">
                <div className="stroke-page-header">
                  <div className="stroke-page-logo-slot" aria-hidden="true"><img src={LOGO_MNRH} alt="" className="stroke-print-logo" loading="eager" decoding="sync" /></div>
                  <p style={{ fontSize: "11pt" }}>
                    <strong>โรงพยาบาลมหาราชนครราชสีมา</strong>
                  </p>
                  <p style={{ fontSize: "11pt" }}>
                    <strong>หนังสือแสดงความยินยอมฉีดยาละลายลิ่มเลือด ({isTnk ? 'TNK' : 'rt-PA'}) ทางหลอดเลือดดำ</strong>
                  </p>
                  <p style={{ fontSize: "10pt" }}>
                    <strong>ผู้ป่วยโรคหลอดเลือดสมองตีบหรืออุดตันระยะเฉียบพลัน</strong>
                  </p>
                </div>
                <p style={{ fontSize: "9pt", textAlign: "center", margin: "4px 0" }}>
                  ให้ผู้ป่วยหรือผู้มีอำนาจกระทำการแทนผู้ป่วยเป็นผู้กรอกข้อความและกาเครื่องหมายในช่อง{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                </p>
                <p style={{ fontSize: "9pt" }}>
                  โดยหนังสือฉบับนี้ ข้าพเจ้า นาย/นาง/นางสาว{' '}
                  <span className="dotted-line" style={{ minWidth: "350px" }}></span>
                  {' '}อายุ{' '}
                  <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                  {' '}ปี
                </p>
                <p style={{ fontSize: "9pt" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรประชาชน{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรข้าราชการ{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรประกันสังคม{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรทอง เลขที่{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                </p>
                <p style={{ fontSize: "9pt" }}>
                  สังกัด{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                  {' '}ในฐานะเป็น{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ผู้ป่วย{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ผู้มีอำนาจกระทำการแทนในฐานะ{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                  {' '}ของผู้ป่วย
                </p>
                <div className="consent-text">
                  <p>
                    ข้าพเจ้าได้รับทราบ การรักษาโรคหลอดเลือดสมองตีบหรืออุดตันเฉียบพลัน ด้วยการให้ยาละลายลิ่มเลือดทางหลอดเลือดดำ เป็นการรักษามาตรฐานที่ใช้ในการรักษาผู้ป่วย โดยมีโอกาสที่จะใช้ได้ภายใน 4.5 ชั่วโมงนับตั้งแต่เริ่มมีอาการจนถึงเริ่มให้ยา ทางโรงพยาบาลมหาราชนครราชสีมา ขอชี้แจงประโยชน์และภาวะแทรกซ้อนที่อาจเกิดขึ้นจากการฉีดยาละลายลิ่มเลือดทางหลอดเลือดดำ ดังนี้
                  </p>
                </div>
                <p style={{ fontSize: "10pt", fontWeight: "bold", margin: "8px 0 4px 0", textDecoration: "underline" }}>ประโยชน์ที่ได้รับ</p>
                <div className="consent-text">
                  <p>
                    จากการศึกษาพบว่าผู้ป่วยที่ได้รับยาละลายลิ่มเลือดทางหลอดเลือดดำ 31 - 50 % จะมีอาการดีขึ้นภายหลังได้รับยา 24 ชั่วโมง และมีอาการเกือบเป็นปกติที่เวลา 3 เดือน หลังได้รับยาเทียบกับกลุ่มที่ไม่ได้รับยาจะมีอาการดีขึ้นหลัง 24 ชั่วโมง หรือมีอาการเกือบปกติที่ 3 เดือน 20 - 30 %
                  </p>
                </div>
                <p style={{ fontSize: "10pt", fontWeight: "bold", margin: "8px 0 4px 0", textDecoration: "underline" }}>ภาวะแทรกซ้อนที่อาจเกิดขึ้น</p>
                <div className="consent-text">
                  <p>
                    จากการศึกษาพบว่าผู้ป่วยมีโอกาสเกิดภาวะแทรกซ้อนได้แก่ ภาวะเลือดออกในสมองได้ 6.4% รวมถึงภาวะแทรกซ้อนอื่นๆ ได้แก่ ภาวะเลือดออกที่ร่างกายส่วนอื่นๆ การแพ้ยา แต่อย่างไรก็ตามการคัดเลือกสภาวะผู้ป่วยที่เหมาะสมก็จะสามารถช่วยลดโอกาสเกิดภาวะแทรกซ้อนได้
                  </p>
                </div>
                <p style={{ fontSize: "10pt", margin: "10px 0 4px 0" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}
                  <strong>ไม่ยินยอม</strong>
                  {' '}ให้ฉีดยาละลายลิ่มเลือดทางหลอดเลือดดำ
                </p>
                <p style={{ fontSize: "10pt", margin: "4px 0" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}
                  <strong>ยินยอม</strong>
                  {' '}ให้ฉีดยาละลายลิ่มเลือดทางหลอดเลือดดำ
                </p>
                <div className="consent-text" style={{ textIndent: "0", marginTop: "8px" }}>
                  <p style={{ textIndent: "40px" }}>
                    หากมีเหตุสุดวิสัยอันเกิดจากภาวะแทรกซ้อน ข้าพเจ้าจะไม่ถือเป็นความผิดของ โรงพยาบาลมหาราชนครราชสีมา และจะไม่เรียกร้องหรือฟ้องร้องเพื่อดำเนินคดีกับบุคลากรและส่วนราชการต้นสังกัดของโรงพยาบาลมหาราชนครราชสีมา แต่อย่างใด
                  </p>
                  <p style={{ textIndent: "40px" }}>ข้าพเจ้าได้รับทราบข้อมูลที่เกี่ยวข้องทั้งหมดและเข้าใจแล้ว จึงลงลายมือชื่อ/ลายพิมพ์นิ้วมือไว้เป็นหลักฐาน</p>
                </div>
                {/* Signature Section */}
                <table className="sig-grid" style={{ marginTop: "12px" }}>
                  <tbody>
                    <tr>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}ผู้ให้ความยินยอม
                      </td>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}พยาน (ญาติ)
                      </td>
                    </tr>
                    <tr>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                    </tr>
                    <tr>
                      <td>
                        เกี่ยวข้องเป็น{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                        {' '}กับผู้ป่วย
                      </td>
                      <td>
                        เกี่ยวข้องเป็น{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                        {' '}กับผู้ป่วย
                      </td>
                    </tr>
                    <tr>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table className="sig-grid" style={{ marginTop: "10px" }}>
                  <tbody>
                    <tr>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}ผู้ให้ข้อมูลทางการแพทย์
                      </td>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}พยาน(เจ้าหน้าที่)
                      </td>
                    </tr>
                    <tr>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                    </tr>
                    <tr>
                      <td>
                        ตำแหน่ง{' '}
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                      </td>
                      <td>
                        ตำแหน่ง{' '}
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="stroke-footnote">
                  <p>
                    <strong>หมายเหตุ</strong>
                    {' '}1. ให้ชี้แจงกับผู้ป่วย,ญาติทุกครั้งก่อนลงลายมือชื่อในหนังสือฉบับนี้
                  </p>
                  <p style={{ paddingLeft: "28px" }}>
                    2. ผู้ให้คำยินยอมได้แก่ 1) ผู้ป่วย กรณีบรรลุนิติภาวะและมีสติสัมปชัญญะสมบูรณ์ 2) สามี ภรรยา บุพการี ญาติ ผู้สืบสันดานตามกฎหมาย ผู้แทนโดยชอบธรรม 3) ผู้อนุบาลหรือผู้พิทักษ์ตามกฎหมาย กรณี ผู้ป่วยยังไม่บรรลุนิติภาวะหรือมีสติสัมปชัญญะไม่สมบูรณ์ ผู้ป่วยเป็นคนไร้ความสามารถ
                  </p>
                  <p style={{ paddingLeft: "28px" }}>3. กรณีลายพิมพ์นิ้วมือ ต้องระบุว่าเป็นของใครและใช้นิ้วใด</p>
                  <p style={{ paddingLeft: "28px" }}>4. กรณีผู้ป่วยมาคนเดียวให้ระบุ "ผู้ป่วยมาคนเดียว"</p>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "6px" }}>
                  <div>
                    <p style={{ fontSize: "7pt", margin: "0" }}>
                      <strong>หมายเหตุ</strong>
                      {' '}อ้างอิงจากเอกสารสถาบันประสาทวิทยาและ รพ.มหาราชนครราชสีมา
                    </p>
                    <p style={{ fontSize: "7pt", margin: "0" }}>Update วันที่ 7 กุมภาพันธ์ 2563</p>
                  </div>
                  <div className="stroke-sticker">
                    <strong>ติดสติกเกอร์ผู้ป่วย</strong>
                    <br />
                    ชื่อ-สกุล อายุ HN:{' '}
                    <span className="sync-patient-hn">{o.syncHn}</span>
                    {' '}AN
                  </div>
                </div>
              </div>
              {/* ==================== STROKE DOCUMENT PAGE 4: IV rt-PA Timeline Checklist ==================== */}
              <div className="stroke-page page-timeline" id="stroke-page-3">
                <div className="stroke-page-header">
                  <div className="stroke-page-logo-slot" aria-hidden="true"><img src={LOGO_MNRH} alt="" className="stroke-print-logo" loading="eager" decoding="sync" /></div>
                  <h2>Maharat Nakhon Ratchasima Hospital</h2>
                  <p>
                    <strong>Timeline and Pre-evaluation Protocol for IV rt-PA</strong>
                  </p>
                  <p>ตารางเวลาและประเมินก่อนให้ยาละลายลิ่มเลือดทางเส้นเลือดดำ (IV rt-PA)</p>
                </div>
                <p style={{ fontSize: "10pt", textAlign: "center", margin: "4px 0" }}>
                  วันที่{' '}
                  <span className="sync-order-date dotted-line" style={{ minWidth: "200px" }}>{o.syncDate}</span>
                </p>
                <table className="p3-table">
                  <colgroup>
                    <col />
                    <col style={{ width: "58px" }} />
                    <col style={{ width: "68px" }} />
                    <col style={{ width: "86px" }} />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td colSpan="2">
                        Resident MED/ER{' '}
                        <span className="dotted-line" style={{ minWidth: "145px" }}></span>
                        {' '}Staff NM{' '}
                        <span className="dotted-line" style={{ minWidth: "145px" }}></span>
                      </td>
                      <td className="time-col">
                        <strong>Time</strong>
                      </td>
                      <td className="sig-col">
                        <strong>Signature</strong>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        Symptoms at onset อ่อนแรง ชา ปากเบี้ยว พูดไม่ชัด เดินเซ
                        <br />
                        ตามัว อื่นๆ{' '}
                        <span className="dotted-line" style={{ minWidth: "220px" }}></span>
                      </td>
                      <td className="sub-col">Onset</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        แรกรับ NIHSS{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                        {' '}BP{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">Time of arrival (Door)</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลา Primary doctor ประเมินผู้ป่วย</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลาส่งทำ CT Scan Brain</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลาผล Lab ออก</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลาปรึกษา Staff NM / Staff ER (ไม่ต้องรอ Lab)</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        <strong>Inclusion and exclusion criteria checklist</strong>
                        {' '}(ต้องประเมินตามใบ checklist ให้ครบก่อนเสมอ)
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}มี Inclusion criteria ครบทุกข้อ
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}ไม่มี Absolute exclusion criteria
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}อื่นๆ (ระบุ){' '}
                        <span className="dotted-line" style={{ minWidth: "260px" }}></span>
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}Staff NM/ER ให้ rt-PA{' '}
                        <span className="dotted-line" style={{ minWidth: "240px" }}></span>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        CT scan result{' '}
                        <span className="dotted-line" style={{ minWidth: "300px" }}></span>
                        <br />
                  
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}No evidence of ICH{' '}
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}No edema or brain shifting
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        <strong>Blood test results</strong>
                        {' '}( ถ้าผู้ป่วยไม่มีโรคเลือด/โรคตับ/กินยา anticoagulation
                        <br />
                        <strong>
                          <u>ไม่ต้องรอ lab ก่อนให้ rt-PA</u>
                        </strong>
                        {' '}ให้ติดตามผล lab ทุก 5-10 นาที
                        <br />
                        ถ้าพบอาการผิดปกติดังนี้ให้
                        <span id="p4-lab-action">{isTnk ? ' notify แพทย์ทันที' : 'หยุด rt-PA ทันที'}</span>
                        )
                        <div style={{ display: "grid", gridTemplateColumns: "195px auto", paddingLeft: "8px", marginTop: "2px", lineHeight: "1.4" }}>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}{"BS < 50, > 400 mg/dl"}
                          </div>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}{"Plt < 100,000"}
                          </div>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}{"INR > 1.7"}
                          </div>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}PTT prolonged
                          </div>
                        </div>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        <strong>
                          Immediate physical examination before{' '}
                          <span id="p4-exam-drug">{isTnk ? 'TNK bolus' : 'rt-PA infusion'}</span>
                        </strong>
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}No rapid spontaneous improvement{' '}
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}{"SBP <185, DBP < 110 mmHg"}
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}Consent form is signed
                        <br />
                        ก่อนให้ยา NIHSS{' '}
                        <span className="dotted-line" style={{ minWidth: "45px" }}></span>
                        {' '}BP{' '}
                        <span className="dotted-line" style={{ minWidth: "65px" }}></span>
                        {' '}DOOR TO NEEDLE TIME{' '}
                        <span className="dotted-line" style={{ minWidth: "45px" }}></span>
                        {' '}นาที
                      </td>
                      <td className="time-col" style={{ verticalAlign: "middle" }}>DTN time</td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">{isTnk ? 'Tenecteplase (TNK)' : 'Rt-PA'}</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">Departure time from ER</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">Arrival time to stroke unit</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td>Total time</td>
                      <td className="sub-col">Given</td>
                      <td className="time-col">Y &nbsp;&nbsp;&nbsp;&nbsp; N</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
                <p style={{ fontSize: "9.5pt", margin: "6px 0 2px 0" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}Thrombolytic is not given{' '}
                  <strong>ไม่ให้ยาเนื่องจาก</strong>
                </p>
                <p style={{ fontSize: "9pt", paddingLeft: "20px", margin: "2px 0" }}>
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Excluded by clinical{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Minimal neurological deficit{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Excluded by History
                </p>
                <p style={{ fontSize: "9pt", paddingLeft: "20px", margin: "2px 0" }}>
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Abnormal blood test{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Spontaneous improve{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Hemorrhagic stroke
                </p>
                <p style={{ fontSize: "9pt", paddingLeft: "20px", margin: "2px 0" }}>
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Others{' '}
                  <span className="dotted-line" style={{ minWidth: "400px" }}></span>
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "8px" }}>
                  <p style={{ fontSize: "7pt", margin: "0" }}>Update วันที่ 7 กุมภาพันธ์ 2563</p>
                  <div className="stroke-sticker">
                    <strong>ติดสติกเกอร์ ชื่อ-สกุล</strong>
                    <br />
                    อายุ HN:{' '}
                    <span className="sync-patient-hn">{o.syncHn}</span>
                    {' '}AN ผู้ป่วย
                  </div>
                </div>
              </div>
            </div>
          </div>
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
          {' '}
      <div aria-live="polite" className="visually-hidden">{o.announcement}</div>
      <ActionBar
        onClear={() => o.clear()}
        secondary={[
          { id: 'print-blank-btn', label: 'Blank order', onClick: o.printBlank },
          { id: 'print-nihss-blank-btn', label: 'Blank NIHSS', onClick: () => openBlankNihss('/tools/nihss-v2') },
        ]}
        onPrint={o.print}
        printDisabled={!o.isComplete}
        status={o.isComplete ? '' : 'Enter HN and weight to print'}
      />
    </PageShell>
  );
}
