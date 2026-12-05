import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { calcDripRate } from '../../engines/calc-engine.js';
import { orderDateTime, generatedStamp } from '../../lib/format.js';
import { openBlankPdf } from '../../lib/assets.js';
import { usePrintBlankDirectPdf } from '../../lib/usePrintBlankDirect.js';
import { ORDER_SHEETS } from './sheets.js';

const PAGE_CSS = `
.sedation-card { flex: 1; border: 1px solid var(--color-rule-soft); border-radius: var(--radius-input); padding: 15px; background: var(--color-surface); }
.sedation-card h4 { margin-top: 0; margin-bottom: 10px; color: var(--cardiac-primary); border-bottom: 1px solid var(--color-rule-soft); padding-bottom: 5px; }
`;
const BLANK_PDF = 'order Sedation-Fen-dormicum/fen.pdf';
const INITIAL = { hn: '', weight: '', fenDose: '0.5', midDose: '0.02', useTime: true };

export default function Sedation() {
  const [f, setF] = useState(INITIAL);
  const [order, setOrder] = useState(null);
  const v = useFieldErrors();
  usePrintBlankDirectPdf(BLANK_PDF);

  const generate = useCallback(() => {
    const hn = f.hn.trim();
    if (!hn) return v.fail('hn', 'กรุณากรอก HN');
    v.clear('hn');
    if (!v.range('weight', f.weight, 30, 200, 'กรุณากรอกน้ำหนักให้ถูกต้อง (30-200 kg)')) return false;
    if (!v.range('fen-dose', f.fenDose, 0.5, 3.0, 'Fentanyl dose ต้องอยู่ระหว่าง 0.5 - 3.0 mcg/kg/h')) return false;
    if (!v.range('mid-dose', f.midDose, 0.02, 0.2, 'Midazolam dose ต้องอยู่ระหว่าง 0.02 - 0.2 mg/kg/h')) return false;
    const weight = parseFloat(f.weight);
    const fenDose = parseFloat(f.fenDose);
    const midDose = parseFloat(f.midDose);
    const rawFenMcgHr = fenDose * weight;
    const fenCapped = rawFenMcgHr > 500;
    const fenRate = fenCapped ? 100 : calcDripRate({ doseValue: fenDose, doseUnit: 'mcg/kg/hr', weightKg: weight, concentration: 5.0 });
    // The dose actually given: the 500 mcg/hr ceiling expressed per kg (the requested dose is kept apart).
    const fenEffective = fenCapped ? 500 / weight : fenDose;
    const now = new Date();
    setOrder({
      hn,
      weight,
      fenDose,
      fenEffective,
      fenCapped,
      midDose,
      fenRate,
      midRate: calcDripRate({ doseValue: midDose, doseUnit: 'mg/kg/hr', weightKg: weight, concentration: 1.0 }),
      dt: orderDateTime(f.useTime, now),
      generated: generatedStamp(now),
    });
    return true;
  }, [f, v]);

  const flow = useOrderPrint(generate);
  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((p) => ({ ...p, [k]: val }));
    flow.invalidate();
  };
  const clear = () => {
    v.clearAll();
    setF(INITIAL);
    setOrder(null);
    flow.invalidate();
    document.getElementById('hn')?.focus();
  };

  const o = order;
  return (
    <PageShell
      title="Post-Intubation Sedation Order — ED MNRH"
      barTitle={'Post-Intubation Sedation — MNRH-ED Guideline: ER Standing Order for Sedation  |  Version 1.0'}
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, PAGE_CSS]}
    >
      <div className="container" id="main-content">
        {/* ══════════════ FORM ══════════════ */}
        <div className="form-container">
          {v.warning && <div className="clinical-warning">{v.warning}</div>}
          <form id="sedation-form" onSubmit={(e) => { e.preventDefault(); if (flow.submit().ok) scrollToResults(); }}>
            <div className="input-layout">
              {/* Column 1: Patient Details */}
              <div className="input-column">
                <h3>1. ข้อมูลผู้ป่วย</h3>
                <div className="inline-input-group">
                  <label htmlFor="hn">HN:</label>
                  {' '}
                  <input type="text" id="hn" className={fieldClass(v.errors, 'hn')} required placeholder="กรอก HN" value={f.hn} onChange={set('hn')} />
                </div>
                <FieldError message={v.errors.hn} />
                <div className="inline-input-group">
                  <label htmlFor="weight">น้ำหนัก (BW kg):</label>
                  {' '}
                  <input type="number" id="weight" className={fieldClass(v.errors, 'weight')} step="0.1" min="30" max="200" required placeholder="เช่น 60.0" value={f.weight} onChange={set('weight')} />
                </div>
                <FieldError message={v.errors.weight} />
              </div>
              {/* Column 2: Initial Targets */}
              <div className="input-column">
                <h3>2. ตั้งขนาดยาบำรุงรักษา (Maintenance)</h3>
                <div className="sedation-card">
                  <h4>Fentanyl Drip</h4>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginBottom: '8px' }}>สูตรเจือจาง: Fentanyl 500 mcg + NSS 100 mL (5 mcg/mL)</div>
                  <div className="inline-input-group" style={{ marginBottom: '0' }}>
                    <label htmlFor="fen-dose" style={{ width: '120px' }}>Dose (mcg/kg/h):</label>
                    {' '}
                    <input type="number" id="fen-dose" className={fieldClass(v.errors, 'fen-dose')} step="0.1" min="0.5" max="3.0" required style={{ width: '70px' }} value={f.fenDose} onChange={set('fenDose')} />
                    {' '}
                    <span className="unit-label-small">(0.5–1.0)</span>
                  </div>
                  <FieldError message={v.errors['fen-dose']} />
                </div>
                <div className="sedation-card" style={{ marginTop: '10px' }}>
                  <h4>Midazolam Drip</h4>
                  <div style={{ fontSize: '12px', color: 'var(--color-muted)', marginBottom: '8px' }}>สูตรเจือจาง: Midazolam 100 mg + NSS 100 mL (1 mg/mL)</div>
                  <div className="inline-input-group" style={{ marginBottom: '0' }}>
                    <label htmlFor="mid-dose" style={{ width: '120px' }}>Dose (mg/kg/h):</label>
                    {' '}
                    <input type="number" id="mid-dose" className={fieldClass(v.errors, 'mid-dose')} step="0.01" min="0.02" max="0.2" required style={{ width: '70px' }} value={f.midDose} onChange={set('midDose')} />
                    {' '}
                    <span className="unit-label-small">(0.02–0.2)</span>
                  </div>
                  <FieldError message={v.errors['mid-dose']} />
                </div>
              </div>
            </div>
            <div className="form-group checkbox-group" style={{ marginTop: '15px', marginBottom: '15px' }}>
              <label>
                <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={set('useTime')} />
                {' '}ใช้เวลาปัจจุบันลงในใบสั่งยา (หากไม่เลือกจะเป็นช่องว่าง)
              </label>
            </div>
            <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="reference-card" style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: '8px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
              <details>
                <summary style={{ fontWeight: '700', cursor: 'pointer', color: 'var(--color-ink)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines &amp; Evidence)</span>
                  {' '}
                  <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>SCCM PADIS Guidelines / Analgosedation First</span>
                </summary>
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', lineHeight: '1.6' }}>
                  <ul style={{ margin: '0', paddingLeft: '18px' }}>
                    <li><strong>SCCM PADIS Guidelines (2018):</strong>{' '}Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption in Adult ICU Patients (Crit Care Med. 2018;46(9):e825-e873).</li>
                    <li><strong>Analgosedation First Principle:</strong>{' '}Prioritize opioid analgesia (Fentanyl 0.5-1 mcg/kg/hr, max 500 mcg/hr ceiling) before hypnotic sedatives to reduce mechanical ventilation duration and delirium.</li>
                    <li><strong>Sedation Depth:</strong>{' '}Target light sedation (Richmond Agitation-Sedation Scale [RASS] -2 to 0) rather than deep sedation unless specifically indicated (e.g. severe ARDS, open abdomen, status epilepticus).</li>
                  </ul>
                </div>
              </details>
            </div>
          </form>
        </div>

        {/* ══════════════ RESULTS ══════════════ */}
        <div id="results-container" className={'results-container' + (flow.shown && o ? '' : ' hidden')}>
          <div className="summary-banner" aria-live="polite">
            <div className="dose-badge" style={{ background: 'var(--clin-ok-bg)', border: '1px solid var(--clin-ok-fill)' }}>
              <div>
                <div className="dose-label" style={{ color: 'var(--clin-ok)' }}>Fentanyl Infusion Rate</div>
                <div className="dose-num" id="screen-fen-rate" style={{ color: 'var(--clin-ok)' }}>{o ? `${o.fenRate.toFixed(1)} mL/hr${o.fenCapped ? ' (Capped 500 mcg/hr)' : ''}` : '--'}</div>
              </div>
            </div>
            <div className="dose-badge" style={{ background: 'var(--clin-ok-bg)', border: '1px solid var(--clin-ok-fill)' }}>
              <div>
                <div className="dose-label" style={{ color: 'var(--clin-ok)' }}>Midazolam Infusion Rate</div>
                <div className="dose-num" id="screen-mid-rate" style={{ color: 'var(--clin-ok)' }}>{o ? `${o.midRate.toFixed(1)} mL/hr` : '--'}</div>
              </div>
            </div>
          </div>
          <h3>3. ตรวจสอบและพิมพ์ใบสั่งยา</h3>
          <div id="print-area">
            <div id="print-header-container">{o && <PrintHeader />}</div>
            <div className="order-grid-5col">
              <div className="grid-header">Progress note สหสาขาวิชาชีพ</div>
              <div className="grid-header">Date/<br />Time</div>
              <div className="grid-header">Orders for one day</div>
              <div className="grid-header">Date/<br />Time</div>
              <div className="grid-header">Order for Continuation</div>
              {/* Col 1: Progress Note */}
              <div className="grid-cell">
                <strong>Post Intubation Sedation (ER)</strong><br />
                HN:{' '}<span id="p-hn" className="highlight">{o ? o.hn : '--'}</span><br />
                BW:{' '}<strong id="p-weight" className="highlight">{o ? o.weight.toFixed(1) : '--'}</strong>{' '}kg
                <br /><br />
                <strong>Sedation Plan:</strong><br />
                - Fentanyl maintenance:{' '}<span id="p-fen-dose">{o ? (o.fenCapped ? o.fenEffective.toFixed(2) : o.fenDose.toFixed(1)) : '--'}</span>{' '}mcg/kg/hr{o && o.fenCapped ? ` (capped at 500 mcg/hr; requested ${o.fenDose.toFixed(1)} mcg/kg/hr)` : ''}<br />
                - Midazolam maintenance:{' '}<span id="p-mid-dose">{o ? o.midDose.toFixed(2) : '--'}</span>{' '}mg/kg/hr
                <br /><br />
                ลงชื่อแพทย์ผู้สั่งใช้:{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
              </div>
              {/* Col 2: Date/Time */}
              <div className="grid-cell" id="p-dt-1"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 3: One day orders */}
              <div className="grid-cell">
                <strong>Analgesic drug:</strong>
                <ul className="order-list">
                  <li id="p-fen-bolus">☑ Fentanyl{' '}<strong>25 - 50 mcg</strong>{' '}IV bolus stat prn pain</li>
                </ul>
                <div className="divider"></div>
                <strong>Continuous Drip:</strong>
                <div className="fib-order-box chosen" id="p-fen-drip-box" style={{ borderColor: 'var(--clin-ok-fill)', background: 'var(--color-surface)' }}>
                  ☑{' '}<strong>Fentanyl 500 mcg + NSS/5%DW 100 mL</strong>{' '}(5 mcg/mL)<br />
                  IV drip{' '}<strong><span id="p-fen-rate" className="highlight">{o ? o.fenRate.toFixed(1) : '--'}</span>{' '}mL/hr</strong>
                  {' '}(<span id="p-fen-target">{o ? (o.fenCapped ? o.fenEffective.toFixed(2) : o.fenDose.toFixed(1)) : '--'}</span>{' '}mcg/kg/hr)
                  {o && o.fenCapped && <strong id="p-fen-cap" style={{ color: 'var(--clin-danger)' }}>{' '}— capped at 500 mcg/hr</strong>}
                </div>
                <div className="fib-order-box chosen" id="p-mid-drip-box" style={{ borderColor: 'var(--clin-ok-fill)', background: 'var(--color-surface)', marginTop: '8px' }}>
                  ☑{' '}<strong>Midazolam 100 mg + NSS/5%DW 100 mL</strong>{' '}(1 mg/mL)<br />
                  IV drip{' '}<strong><span id="p-mid-rate" className="highlight">{o ? o.midRate.toFixed(1) : '--'}</span>{' '}mL/hr</strong>
                  {' '}(<span id="p-mid-target">{o ? o.midDose.toFixed(2) : '--'}</span>{' '}mg/kg/hr)
                </div>
              </div>
              {/* Col 4: Date/Time */}
              <div className="grid-cell" id="p-dt-2"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 5: Continuation */}
              <div className="grid-cell">
                <strong>Sedation Target:</strong>
                <ul className="order-list">
                  <li>☐ Keep sedation level (RASS score -2 to 0)</li>
                  <li>☐ Monitor respiratory and BP signs q 1 hr</li>
                </ul>
                <div style={{ height: '120px' }}></div>
                ลงชื่อแพทย์ (ward):{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                <br /><br />
                <small style={{ color: 'var(--color-muted)', fontSize: '9px' }}>
                  Update: 22/04/2026 | ED MNRH<br />
                  Generated:{' '}<span id="p-generated">{o ? o.generated : '--'}</span>
                </small>
              </div>
            </div>
            <div className="version-attribution">Version 1.0 &middot; PADIS 2018 Sedation Guideline &middot; MNRH ED</div>
            <div id="print-sticker-container">{o && <StickerBox hn={o.hn} />}</div>
          </div>
        </div>
      </div>
      <ActionBar
        onClear={clear}
        secondary={[{ id: 'print-blank-btn', label: 'Blank PDF', onClick: () => openBlankPdf(BLANK_PDF) }]}
        onPrint={flow.onPrint}
        status={flow.status}
        ready={flow.ready}
      />
    </PageShell>
  );
}
