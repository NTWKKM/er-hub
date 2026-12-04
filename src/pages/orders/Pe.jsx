import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { orderDateTime, generatedStamp, fmtTime } from '../../lib/format.js';
import { openBlankPdf } from '../../lib/assets.js';
import { usePrintBlankDirectPdf } from '../../lib/usePrintBlankDirect.js';
import { fieldSetter, radioProps } from '../../lib/form.js';
import { ORDER_SHEETS } from './sheets.js';

const PAGE_CSS = `
.checklist-title { font-weight: bold; background: var(--clin-warn-tint); padding: var(--space-2xs) var(--space-xs); margin-top: 10px; border-radius: var(--radius-xs); font-size: 13.5px; }
.checklist-group { margin-bottom: var(--space-sm); }
.pe-regimen-card { border: 1px solid var(--color-rule-soft); border-radius: var(--radius-sm); padding: 10px; margin-bottom: var(--space-xs); cursor: pointer; transition: color 0.2s, background-color 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s, opacity 0.2s; }
.pe-regimen-card:hover { background: var(--color-paper); border-color: var(--clin-danger-edge); }
.pe-regimen-card.selected { background: var(--clin-danger-bg); border-color: var(--cardiac-primary); border-width: 2px; }
`;
const BLANK_PDF = 'STEMI-PE/PE-Massive-merged.pdf';

const ABS_CI = [
  'ประวัติเลือดออกในสมอง (Hemorrhagic stroke/Stroke of unknown origin)',
  'ประวัติสมองขาดเลือด (Ischemic stroke) ภายใน 6 เดือน',
  'ได้รับการบาดเจ็บรุนแรงหรือผ่าตัดใหญ่ภายใน 3 สัปดาห์',
  'Active bleeding',
  'Central nervous system neoplasm',
];
const REL_CI = [
  'มีประวัติเป็น TIA ภายใน 6 เดือน',
  'ได้รับยาป้องกันการแข็งตัวของเลือด (Anticoagulant therapy)',
  'ได้รับการเจาะในตำแหน่งที่หยุดเลือดไม่ได้ภายใน 24 ชม. (เช่น เจาะเนื้อตับ/เจาะน้ำไขสันหลัง)',
  'Traumatic resuscitation',
  'มีความดันโลหิตสูงรุนแรง > 180 mmHg',
  'มีการติดเชื้อที่ลิ้นหัวใจ (Infective endocarditis)',
  'ผู้ป่วยตั้งครรภ์ หรือ First post-partum week',
  'Advanced liver disease',
  'Active peptic ulcer',
];
const REGIMENS = [
  { value: 'sk_a', id: 'card-sk-a', title: 'Streptokinase (SK) Regimen A: 1.5 MU IV drip in 120 min', note: '1.5 MU dilute in NSS 100 mL IV drip ใน 120 นาที' },
  { value: 'sk_b', id: 'card-sk-b', title: 'Streptokinase (SK) Regimen B: Syringe Pump (Loading + Infusion)', note: 'Load 250,000 U in NSS 100 mL IV drip in 30 min → then maintenance 100,000 U/hr (4 mL/hr of 25,000 U/mL conc) via syringe pump (หมดอายุ 8 ชม. หลังผสม)' },
  { value: 'rtpa_a', id: 'card-rtpa-a', title: 'rt-PA Regimen A: 100 mg IV drip in 120 min', note: 'rt-PA 100 mg IV drip ใน 120 นาที' },
  { value: 'rtpa_b', id: 'card-rtpa-b', title: 'rt-PA Regimen B: Fast Drip 0.6 mg/kg (Max 50 mg) in 15 min', note: 'คำนวณตามน้ำหนักจริงของคนไข้ x 0.6 mg/kg (ห้ามเกิน 50 mg) drip ใน 15 นาที' },
];
const INITIAL = {
  hn: '', weight: '', risk: 'high', useTime: true, priorSk: false, regimen: 'sk_a',
  abs: ABS_CI.map(() => false), rel: REL_CI.map(() => false),
};
const ABS_STOP = 'ผู้ป่วยมีข้อห้ามเด็ดขาด (Absolute Exclusion Criteria) ในการให้ยาละลายลิ่มเลือด ห้ามทำรายการต่อ!';
const SK_STOP = 'ผู้ป่วยเคยได้รับ Streptokinase มาก่อนภายใน 6 เดือน ห้ามใช้ยา SK ซ้ำเด็ดขาด! กรุณาเลือก rt-PA แทน';

const tick = (on) => (on ? '☑ ' : '☐ ');

export default function Pe() {
  const [f, setF] = useState(INITIAL);
  const [order, setOrder] = useState(null);
  const [stopped, setStopped] = useState(false);
  const v = useFieldErrors();
  usePrintBlankDirectPdf(BLANK_PDF);

  const generate = useCallback(() => {
    if (!v.range('weight', f.weight, 30, 200, 'กรุณากรอกน้ำหนักให้ถูกต้อง (30-200 kg)')) return false;
    // HARD STOP: an absolute contraindication, or SK after SK. The order is never calculated
    // for these: a banner and a hidden button do not stop native printing (Ctrl+P).
    v.clearWarn();
    const absChecked = f.abs.some(Boolean);
    const relChecked = f.rel.some(Boolean);
    const sk = f.regimen === 'sk_a' || f.regimen === 'sk_b';
    if (absChecked || (sk && f.priorSk)) {
      v.warn(absChecked ? ABS_STOP : SK_STOP);
      setStopped(true);
      setOrder(null);
      return false;
    }
    setStopped(false);
    const weight = parseFloat(f.weight);
    const rtpaDose = Math.min(weight * 0.6, 50); // 0.6 mg/kg, max 50 mg
    const now = new Date();
    const expiry = new Date(now.getTime() + 8 * 3600 * 1000); // SK regimen B: 8 h after mixing
    setOrder({
      hn: f.hn.trim() || '...', weight, risk: f.risk, regimen: f.regimen, absChecked, relChecked, priorSk: f.priorSk,
      rtpaDose, now, expiry, dt: orderDateTime(f.useTime, now), generated: generatedStamp(now),
    });
    return true;
  }, [f, v]);

  const flow = useOrderPrint(generate);
  const set = fieldSetter(setF, flow.invalidate);
  const setList = (k, i) => (e) => {
    const on = e.target.checked;
    setF((p) => ({ ...p, [k]: p[k].map((x, j) => (j === i ? on : x)) }));
    flow.invalidate();
  };
  const chooseRegimen = (val) => { setF((p) => ({ ...p, regimen: val })); flow.invalidate(); };
  const clear = () => {
    v.clearAll();
    setF(INITIAL);
    setOrder(null);
    setStopped(false);
    flow.invalidate();
    document.getElementById('hn')?.focus();
  };

  const o = order;
  const regimenLabel = o && ({
    sk_a: 'SK 1.5 MU (120 min)',
    sk_b: 'SK Loading + Syringe Pump',
    rtpa_a: 'rt-PA 100 mg (120 min)',
    rtpa_b: `rt-PA 0.6 mg/kg (${o.rtpaDose.toFixed(1)} mg)`,
  })[o.regimen];
  const box = (val) => 'fib-order-box' + (o && o.regimen === val ? ' chosen' : '');
  const on = (val) => !!(o && o.regimen === val);

  return (
    <PageShell
      title="Massive PE Standing Order — ED MNRH"
      barTitle={'Massive PE Fibrinolysis — MNRH-ED Guideline: ESC 2019 PE Guidelines (rev. Dec 2022)  |  Version 1.0'}
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, PAGE_CSS]}
    >
      <div className="container" id="main-content">
        <div className="form-container">
          {v.warning && <div className="clinical-warning">{v.warning}</div>}
          <form id="pe-form" onSubmit={(e) => { e.preventDefault(); if (flow.submit().ok) scrollToResults(); }}>
            <div className="input-layout">
              {/* Column 1: Patient and Clinical Screening */}
              <div className="input-column">
                <h3>1. ข้อมูลผู้ป่วยและข้อบ่งใช้</h3>
                <div className="inline-input-group">
                  <label htmlFor="hn">HN:</label>{' '}
                  <input type="text" id="hn" required placeholder="กรอก HN" value={f.hn} onChange={set('hn')} />
                </div>
                <div className="inline-input-group">
                  <label htmlFor="weight">น้ำหนัก (BW kg):</label>{' '}
                  <input type="number" id="weight" className={fieldClass(v.errors, 'weight')} step="0.1" min="30" max="200" required placeholder="เช่น 60.0" value={f.weight} onChange={set('weight')} />
                </div>
                <FieldError message={v.errors.weight} />
                <div style={{ marginTop: '14px', padding: '10px', background: 'var(--color-paper)', borderRadius: '6px' }}>
                  <strong style={{ fontSize: '14.5px' }}>ข้อบ่งใช้ทางคลินิก (Indication):</strong>{' '}
                  <label className="flag-label" style={{ marginTop: '6px' }}>
                    <input {...radioProps(f, set, 'risk', 'high', 'pe-risk')} />{' '}High-risk PE (Hemodynamic instability)
                  </label>{' '}
                  <label className="flag-label">
                    <input {...radioProps(f, set, 'risk', 'intermediate-high', 'pe-risk')} />{' '}Intermediate-to-high risk PE (RV dysfunction + Troponin positive)
                  </label>
                </div>
                <div style={{ marginTop: '12px' }}>
                  <label className="flag-label" style={{ fontWeight: 'normal' }}>
                    <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={set('useTime')} />{' '}บันทึกเวลาปัจจุบัน (Use Current Time)
                  </label>
                </div>
              </div>
              {/* Column 2: Contraindications Check */}
              <div className="input-column">
                <h3>2. ประเมินข้อห้ามใช้ยาละลายลิ่มเลือด</h3>
                <div className="checklist-group">
                  <div className="checklist-title" style={{ background: 'var(--clin-danger-tint)', color: 'var(--clin-danger)' }}>Absolute Exclusion Criteria (ข้อห้ามเด็ดขาด)</div>
                  {ABS_CI.map((label, i) => (
                    <label key={label} className="flag-label">
                      <input type="checkbox" className="abs-ci" checked={f.abs[i]} onChange={setList('abs', i)} />{' '}{label}
                    </label>
                  ))}
                  <label className="flag-label">
                    <input type="checkbox" id="prior-sk" checked={f.priorSk} onChange={set('priorSk')} />{' '}เคยได้รับ Streptokinase มาก่อน ภายใน 6 เดือนที่ผ่านมา?{' '}
                    <small style={{ color: 'var(--clin-urgent)' }}>(ห้ามใช้ SK)</small>
                  </label>
                </div>
                <div className="checklist-group">
                  <div className="checklist-title">Relative Contraindications (ข้อควรระวัง)</div>
                  {REL_CI.map((label, i) => (
                    <label key={label} className="flag-label">
                      <input type="checkbox" className="rel-ci" checked={f.rel[i]} onChange={setList('rel', i)} />{' '}{label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {/* Column 3: Regimen Selection */}
            <h3>3. เลือกสูตรการบริหารยาละลายลิ่มเลือด (Fibrinolytic Regimen)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {REGIMENS.map((r) => (
                <div key={r.value} className={'pe-regimen-card' + (f.regimen === r.value ? ' selected' : '')} id={r.id} onClick={() => chooseRegimen(r.value)}>
                  <input type="radio" name="pe-regimen" value={r.value} checked={f.regimen === r.value} onChange={() => chooseRegimen(r.value)} />{' '}
                  <strong>{r.title}</strong>{' '}
                  <small style={{ display: 'block', color: 'var(--color-muted)', marginTop: '4px' }}>{r.note}</small>
                </div>
              ))}
            </div>
            <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="reference-card" style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: '8px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
              <details>
                <summary style={{ fontWeight: '700', cursor: 'pointer', color: 'var(--color-ink)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines &amp; Evidence)</span>{' '}
                  <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>2019 ESC PE / 2024 PERT / PEITHO Trial</span>
                </summary>
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', lineHeight: '1.6' }}>
                  <ul style={{ margin: '0', paddingLeft: '18px' }}>
                    <li><strong>2019 ESC Guidelines on Pulmonary Embolism:</strong>{' '}Systemic thrombolysis is recommended for High-Risk PE presenting with hemodynamic collapse/shock (Class I, Level B). In intermediate-high risk, rescue thrombolysis is indicated if hemodynamic deterioration occurs (PEITHO Trial: N Engl J Med. 2014;370:1402-1411).</li>
                    <li><strong>Alteplase (rt-PA) Regimens:</strong>{' '}Standard: 100 mg IV infusion over 2 hours; Accelerated: 0.6 mg/kg (max 50 mg) over 15 minutes in cardiac arrest or peri-arrest.</li>
                    <li><strong>Streptokinase (SK):</strong>{' '}1.5 million units IV over 2 hours OR 250,000 units loading over 30 min + 100,000 units/hr infusion for 12-24h. Contraindicated if SK received in past 6 months.</li>
                    <li><strong>Unfractionated Heparin (UFH):</strong>{' '}Bolus 80 units/kg (max 5,000-10,000 U) followed by 18 units/kg/hr infusion, titrated to maintain target aPTT ratio 1.5-2.5.</li>
                  </ul>
                </div>
              </details>
            </div>
          </form>
        </div>

        {/* ══════════════ RESULTS ══════════════ */}
        <div id="results-container" className={'results-container' + (flow.shown && o ? '' : ' hidden')}>
          <div className="summary-banner" aria-live="polite">
            <div className="dose-badge">
              <div>
                <div className="dose-label">ยาและสูตรการละลายลิ่มเลือดที่เลือก</div>
                <div className="dose-num" id="screen-regimen">{regimenLabel || '--'}</div>
              </div>
            </div>
            <div className="note-pill warn" id="screen-warning-note" style={{ display: stopped ? 'inline-block' : 'none' }}>มีข้อห้ามใช้เด็ดขาด! ห้ามพิมพ์ใบสั่งยานี้</div>
            <div className="note-pill" id="screen-expiry-note" style={{ display: o && o.regimen === 'sk_b' ? 'inline-block' : 'none' }}>
              {o && o.regimen === 'sk_b' ? `ยาผสมเวลา ${fmtTime(o.now)} หมดอายุ ${fmtTime(o.expiry)}` : ''}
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
                <strong>Massive Pulmonary Embolism (PE)</strong><br />
                HN:{' '}<span id="p-hn" className="highlight">{o ? o.hn : '--'}</span><br />
                BW:{' '}<strong id="p-weight" className="highlight">{o ? o.weight.toFixed(1) : '--'}</strong>{' '}kg<br />
                Indication:{' '}<strong id="p-indication">{o ? (o.risk === 'high' ? 'High-risk PE' : 'Intermediate-to-high risk PE') : '--'}</strong>
                <div className="divider"></div>
                <strong>เกณฑ์ข้อห้ามใช้ยา (Contraindications):</strong><br />
                - Absolute Exclusion:{' '}<span id="p-abs-status">{o && o.absChecked ? <strong style={{ color: 'var(--clin-danger)' }}>YES ⚠️ (ห้ามใช้)</strong> : 'No'}</span><br />
                - Relative Exclusion:{' '}<span id="p-rel-status">{o && o.relChecked ? <strong style={{ color: 'var(--clin-warn)' }}>Yes ⚠️</strong> : 'No'}</span><br />
                - Prior SK history:{' '}<span id="p-prior-sk-status">{o && o.priorSk ? <strong style={{ color: 'var(--clin-danger)' }}>Yes ⚠️ (ห้ามใช้ SK)</strong> : 'No'}</span>
                <div className="divider"></div>
                ลงชื่อแพทย์ประเมิน:{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
              </div>
              {/* Col 2: Date/Time */}
              <div className="grid-cell" id="p-dt-1"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 3: One day orders */}
              <div className="grid-cell">
                <strong>Fibrinolysis Orders:</strong>{' '}
                {/* Regimen A (SK 120 min) */}
                <div id="p-box-sk-a" className={box('sk_a')}>
                  {tick(on('sk_a'))}<strong>Streptokinase (SK) 1.5 MU</strong>{' '}dilute in NSS 100 mL IV drip in 120 min<br />
                  - 0.9% NSS 20 cc IV flush หลังยาหมด
                </div>
                {/* Regimen B (SK Syringe Pump) */}
                <div id="p-box-sk-b" className={box('sk_b')}>
                  {tick(on('sk_b'))}<strong>Streptokinase (SK) Loading &amp; Infusion:</strong><br />
                  -{' '}<strong>Load:</strong>{' '}SK 250,000 U in NSS 100 mL IV drip in 30 min<br />
                  -{' '}<strong>Infusion:</strong>{' '}SK (25,000 U/mL) IV drip 4 mL/hr (100,000 U/hr) via syringe pump<br />
                  <span style={{ color: 'var(--clin-danger)', fontWeight: 'bold' }}>
                    {'* ยาหมดอายุ 8 ชม. หลังผสม -> Expired เวลา:'}{' '}<span id="p-sk-expiry">{o ? fmtTime(o.expiry).replace(' น.', '') : '--:--'}</span>{' '}น.
                  </span>
                </div>
                {/* Regimen C (rt-PA 120 min) */}
                <div id="p-box-rtpa-a" className={box('rtpa_a')}>
                  {tick(on('rtpa_a'))}<strong>rt-PA (Alteplase) 100 mg</strong>{' '}IV drip in 120 min
                </div>
                {/* Regimen D (rt-PA 15 min weight-based) */}
                <div id="p-box-rtpa-b" className={box('rtpa_b')}>
                  {tick(on('rtpa_b'))}<strong>rt-PA (Alteplase) weight-based:</strong><br />
                  - dose 0.6 mg/kg ={' '}<strong id="p-rtpa-b-dose" className="highlight">{o ? o.rtpaDose.toFixed(1) : '--'}</strong>{' '}mg IV drip in 15 min (Max 50 mg)
                </div>
                <div className="divider"></div>
                <strong>Monitoring:</strong>
                <ul className="order-list">
                  <li>☐ Record vital signs q 15 min</li>
                  <li>☐ Observe for systemic bleeding, GCS drop, allergic reaction</li>
                </ul>
                <div className="monitor-alert">
                  ⚠️ Notify doctor immediately if:<br />
                  {'- SBP > 180 mmHg or DBP > 105 mmHg'}<br />
                  {'- SBP < 90 mmHg or HR < 50 bpm'}
                </div>
              </div>
              {/* Col 4: Date/Time */}
              <div className="grid-cell" id="p-dt-2"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 5: Continuation */}
              <div className="grid-cell">
                <strong>Continuation Plan:</strong>
                <ul className="order-list">
                  <li>☐ Bed rest 24 hr</li>
                  <li>☐ Consult hematologist/cardiology</li>
                </ul>
                <div style={{ height: '120px' }}></div>
                ลงชื่อแพทย์ (ward):{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                <br /><br />
                <small style={{ color: 'var(--color-muted)', fontSize: '9px' }}>
                  Update: April 2023 | ED MNRH<br />
                  Generated:{' '}<span id="p-generated">{o ? o.generated : '--'}</span>
                </small>
              </div>
            </div>
            <div className="version-attribution">Version 1.0 · ESC 2019 PE Guideline · MNRH ED</div>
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
