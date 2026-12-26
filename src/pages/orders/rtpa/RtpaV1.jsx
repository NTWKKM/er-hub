import { useCallback, useRef } from 'react';
import { PageShell } from '../../../components/PageShell.jsx';
import { ActionBar } from '../../../components/ActionBar.jsx';
import { StrokeHeader, StickerBox } from '../../../components/PrintParts.jsx';
import { STROKE_ENGINE } from '../../../engines/stroke-engine.js';
import { RtpaPages2to4 } from './RtpaPages2to4.jsx';
import { usePrintBlankDirect } from '../../../lib/usePrintBlankDirect.js';
import { BLANK_DATE_TIME } from '../../../lib/useBlankPrint.js';
import { ORDER_SHEETS } from '../sheets.js';
import rtpaOrderCss from '../../../styles/rtpa-order.css?inline';
import pageCss from './rtpa-v1.css?inline';
import { useRtpaOrder, fieldAria } from './useRtpaOrder.js';
import { openBlankNihss } from './openBlankNihss.js';

// rt-PA Stroke FAST TRACK V1: alteplase 0.9 or 0.6 mg/kg, live 4-page A4 order (ADR-41).

const DOSES = [
  { value: '0.9', name: 'Standard Dose: 0.9 mg/kg', max: '(Max 90 mg)' },
  { value: '0.6', name: 'Alternative Dose: 0.6 mg/kg', max: '(Max 60 mg)' },
];
const compute = (weight, regimen) => STROKE_ENGINE.calcRtpaDose(weight, regimen);
const drugName = 'Alteplase';

export default function RtpaV1() {
  const o = useRtpaOrder({ compute, defaultRegimen: '0.9' });
  const doseRefs = useRef([]);
  const dose = o.dose;
  const spec = STROKE_ENGINE.REGIMENS[o.regimen] || STROKE_ENGINE.REGIMENS[0.9];

  // WAI-ARIA radiogroup: arrow keys move and select, focus follows.
  const onDoseKeyDown = (e) => {
    const index = DOSES.findIndex((d) => d.value === o.regimen);
    let target = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = (index + 1) % DOSES.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = (index - 1 + DOSES.length) % DOSES.length;
    if (target === -1) return;
    e.preventDefault();
    o.setRegimen(DOSES[target].value);
    doseRefs.current[target]?.focus();
  };

  const printBlankDirect = useCallback(() => o.printBlank(), [o]);
  usePrintBlankDirect(printBlankDirect);

  return (
    <PageShell
      title="rt-PA Dose Calculator — ED MNRH"
      barTitle={'rt-PA Stroke FAST TRACK — MNRH-ED Guideline: AHA/ASA 2026, Thai Stroke Society  |  Version 2.0'}
      bodyClass="theme-stroke"
      sheets={[...ORDER_SHEETS, rtpaOrderCss, pageCss]}
      versions={{ key: 'rtpa', current: 'v1', v1: '/orders/rtpa', v2: '/orders/rtpa-v2' }}
    >
          <div className="container">
            {/* ══════════════ FORM ══════════════ */}
            <div className="form-container">
              <form id="rtpa-form" autoComplete="off" noValidate onSubmit={(e) => { e.preventDefault(); o.print(); }}>
                <div className="input-layout">
                  {/* form-section-inputs: HN and Weight inputs */}
                  <div className="input-column form-section-inputs">
                    <div className="inline-input-group">
                      <label htmlFor="hn">HN:</label>
                      <div className="field-control-stack">
                        <input type="text" id="hn" name="hn" required autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="next" data-error="hn-error" placeholder="กรอก HN" ref={o.hnRef} value={o.hn} onChange={(e) => o.setHn(e.target.value)} onBlur={o.onHnBlur} onKeyDown={o.onHnKeyDown} {...fieldAria(o.hnInvalid, 'hn-error')} />
                        {' '}
                        <span id="hn-error" className="error-msg">กรุณากรอก HN ของผู้ป่วย</span>
                      </div>
                    </div>
                    <div className="inline-input-group">
                      <label htmlFor="weight">Weight (kg):</label>
                      <div className="field-control-stack">
                        <input type="number" id="weight" name="weight" step="0.01" min="10" max="250" required inputMode="decimal" enterKeyHint="done" data-error="weight-error" placeholder="10 – 250 kg (เช่น 75.58)" ref={o.weightRef} value={o.weight} onChange={(e) => o.setWeight(e.target.value, Boolean(e.target.validity && e.target.validity.badInput))} onBlur={o.onWeightBlur} onKeyDown={o.onWeightKeyDown} {...fieldAria(o.weightInvalid, 'weight-error')} />
                        {' '}
                        <span id="weight-error" className="error-msg">กรุณากรอกน้ำหนักให้ถูกต้อง (ระหว่าง 10 ถึง 250 kg)</span>
                      </div>
                    </div>
                  </div>
                  {/* form-section-dose: Dosage regimen selection buttons */}
                  <div className="input-column form-section-dose">
                    <div className="button-dose-group" role="radiogroup" aria-label="ขนาดยา rt-PA (Dosage Regimen)" onKeyDown={onDoseKeyDown}>
      {DOSES.map((d, i) => (
        <span key={d.value}>
          {i > 0 && ' '}
          <button type="button" ref={(el) => { doseRefs.current[i] = el; }} className={'dose-button' + (o.regimen === d.value ? ' active' : '')} data-dose={d.value} role="radio" aria-checked={o.regimen === d.value ? 'true' : 'false'} tabIndex={o.regimen === d.value ? 0 : -1} onClick={() => o.setRegimen(d.value)}>
            <span className="dose-name">{d.name}</span>{' '}<span className="dose-max">{d.max}</span>
          </button>
        </span>
      ))}
      <input type="hidden" id="selected-dose-value" name="dose" value={o.regimen} />
      </div>
                  </div>
                  {/* form-section-time: Dedicated full-width row for time checkbox and max dose badge */}
                  <div className="form-section-time">
                    <label className="flag-label" style={{ fontWeight: "normal", marginBottom: "0" }}>
                      {' '}
                      <input type="checkbox" id="use-current-time" checked={o.useTime} onChange={(e) => o.setUseTime(e.target.checked)} />
                      {' '}บันทึกเวลาปัจจุบัน (Use Current Time){' '}
                    </label>
                    {' '}
                    <span id="max-dose-badge" aria-live="polite" className={'micro-badge' + (dose && dose.isCapped ? ' visible' : '')}>⚠ Max dose capped</span>
                  </div>
                </div>
                {/* Minimal Single-Line Live Dose with Clinical Color & Bold Typography */}
                <div className="live-dose-line" role="region" aria-label="ขนาดยา rt-PA คำนวณทันที" aria-live="polite" aria-atomic="true">
                  <span className="live-dose-item">
                    {' '}
                    <span className="live-dose-total-label">Total</span>
                    {' '}
                    <span className="live-dose-text">
                      {' '}
                      <span className="live-dose-eq">{' '}={' '}</span>
                      {' '}
                      <strong key={dose ? dose.formatted.totalDose : "none"} id="live-total" className={"live-dose-val total" + (dose ? " fade-in" : "")}>{dose ? dose.formatted.totalDose : "—"}</strong>
                      {' '}
                      <span className="live-dose-unit">mg</span>
                      {' '}
                    </span>
                    {' '}
                  </span>
                  {' '}
                  <span className="live-dose-sep">|</span>
                  {' '}
                  <span className="live-dose-item">
                    {' '}
                    <span className="live-dose-push-label">
                      Push (
                      <span id="live-push-pct">{String(spec.pushPercent)}</span>
                      %)
                    </span>
                    {' '}
                    <span className="live-dose-text">
                      {' '}
                      <span className="live-dose-eq">{' '}={' '}</span>
                      {' '}
                      <strong key={dose ? dose.formatted.pushDose : "none"} id="live-push" className={"live-dose-val push" + (dose ? " fade-in" : "")}>{dose ? dose.formatted.pushDose : "—"}</strong>
                      {' '}
                      <span className="live-dose-unit">mg</span>
                      {' '}
                    </span>
                    {' '}
                  </span>
                  {' '}
                  <span className="live-dose-sep">|</span>
                  {' '}
                  <span className="live-dose-item">
                    {' '}
                    <span className="live-dose-drip-label">
                      Drip (
                      <span id="live-drip-pct">{String(spec.dripPercent)}</span>
                      %)
                    </span>
                    {' '}
                    <span className="live-dose-text">
                      {' '}
                      <span className="live-dose-eq">{' '}={' '}</span>
                      {' '}
                      <strong key={dose ? dose.formatted.dripDose : "none"} id="live-drip" className={"live-dose-val drip" + (dose ? " fade-in" : "")}>{dose ? dose.formatted.dripDose : "—"}</strong>
                      {' '}
                      <span className="live-dose-unit">mg</span>
                      {' '}
                    </span>
                    {' '}
                  </span>
                </div>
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
                          {' '}2026 Guideline for the Early Management of Patients With Acute Ischemic Stroke (Stroke. 2026; doi:10.1161/STR.0000000000000513): Class 1 recommendation for alteplase 0.9 mg/kg (max 90 mg) within 4.5 hours of onset.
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
            {/* ══════════════ RESULTS ══════════════ */}
            <div className={'preview-readiness-bar no-print' + (o.isComplete ? ' is-ready' : '')} aria-live="polite">
              <span className="preview-readiness-pill">
                <span className="preview-readiness-dot" aria-hidden="true" />
                {o.isComplete
                  ? `พร้อมพิมพ์ 4 หน้า · HN ${o.hnTrim} · ${o.dose.formatted.weight} kg · Total ${o.dose.formatted.totalDose} mg`
                  : 'กรอก HN และน้ำหนัก (10–250 kg) เพื่อดูใบสั่งยา'}
              </span>
            </div>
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
                      <li>ก่อนให้ rt-PA if SBP ≥ 185 or DBP ≥ 110 mmHg notify แพทย์ทันที</li>
                      <li>
                        <strong>
                          Alteplase (dose{' '}
                          <span id="result-regimen" className="highlight">{o.blank ? '0.9 หรือ 0.6' : dose ? dose.formatted.regimen : '...'}</span>
                          {' '}mg/kg)
                        </strong>
                        <ul style={{ paddingLeft: "15px" }}>
                          <li>
                            Total dose ={' '}
                            <span id="total-dose" className="highlight">{o.blank ? '....................' : dose ? dose.formatted.totalDose : '...'}</span>
                            {' '}mg
                          </li>
                          <li>
                            -{' '}
                            <span id="push-percent" className="highlight">{o.blank ? '..........' : dose ? dose.formatted.pushPercent : '...'}</span>
                            % of total dose ={' '}
                            <span id="push-dose" className="highlight">{o.blank ? '....................' : dose ? dose.formatted.pushDose : '...'}</span>
                            {' '}mg IV push in 1 min
                          </li>
                          <li>
                            -{' '}
                            <span id="drip-percent" className="highlight">{o.blank ? '..........' : dose ? dose.formatted.dripPercent : '...'}</span>
                            % of total dose ={' '}
                            <span id="drip-dose" className="highlight">{o.blank ? '....................' : dose ? dose.formatted.dripDose : '...'}</span>
                            {' '}mg IV drip in 60 min
                          </li>
                        </ul>
                      </li>
                      <li>หลังให้ rt-PA if SBP ≥ 180 or DBP ≥ 105 mmHg notify แพทย์ทันที</li>
                      <li>ห้ามใส่ NG ภายใน 24 hr แรก ถ้าไม่มีเหตุจำเป็นฉุกเฉิน</li>
                      <li>ห้ามใส่ Foley’s catheter หรือ central line ภายใน 8 hr ถ้าไม่มีเหตุจำเป็นฉุกเฉิน</li>
                      <li>
                        notify แพทย์ if
                        <ul style={{ paddingLeft: "15px" }}>
                          <li>มีอาการแพ้ยา: มีผื่นขึ้น ปากบวม เพื่อพิจารณา stop rt-PA</li>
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
                        Record BP ระหว่างให้ rt-PA
                        <ul style={{ listStyleType: "none", paddingLeft: "10px" }}>
                          <li>q 15 min x 2 hr then</li>
                          <li>q 30 min x 6 hr then</li>
                          <li>q 1 hr จนครบ 24 hr then</li>
                          <li>record as usual</li>
                        </ul>
                      </li>
                      <li>
                        Record NIHSS ก่อน/หลังให้ rt-PA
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
                      <div style={{ fontWeight: "bold", marginTop: "1px", fontSize: "6.2pt", whiteSpace: "nowrap" }}>Monitoring of Fibrinolytic Agent (rt-PA)</div>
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
                      <strong>หลังจากได้ rt-PA และ admit แล้ว</strong>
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
                        <li>CT Brain NC หลังได้ rt-PA 24 hr</li>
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
                          <li>ห้ามให้ antiplatelet, Anticoagulation หลังให้ rt-PA ภายใน 24 hr</li>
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
                <div className="version-attribution">Version 2.0, AHA/ASA 2026 Stroke Guideline, MNRH ED</div>
                <div id="print-sticker-container"><StickerBox hn={o.stickerHn} /></div>
              </div>
              <RtpaPages2to4 o={o} />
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
          { id: 'print-nihss-blank-btn', label: 'Blank NIHSS', onClick: () => { if (openBlankNihss('/tools/nihss', () => { const msg = 'เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป — กรุณาอนุญาตป๊อปอัปหรือเปิด NIHSS Score Sheet จากหน้าหลัก'; o.setNotice(msg); o.announce(msg, 0, 'notice'); })) o.setNotice(''); } },
        ]}
        onPrint={o.print}
        printDisabled={!o.isComplete}
        status={o.notice || (o.isComplete ? '' : 'Enter HN and weight to print')}
      />
    </PageShell>
  );
}
