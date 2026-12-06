import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { STEMI_ENGINE } from '../../engines/stemi-engine.js';
import { orderDateTime, generatedStamp } from '../../lib/format.js';
import { openBlankPdf } from '../../lib/assets.js';
import { usePrintBlankDirectPdf } from '../../lib/usePrintBlankDirect.js';
import { fieldSetter, radioProps } from '../../lib/form.js';
import { ORDER_SHEETS } from './sheets.js';

const BLANK_PDF = 'STEMI-PE/STEMI new 26-4doc.pdf';
const INITIAL = { hn: '', weight: '', age: '', asa: 'no', fib: 'tnk', priorSk: false, useTime: true };
const SK_HARD_STOP = 'ห้ามให้ Streptokinase ซ้ำภายในเวลา 6 เดือน — ผู้ป่วยรายนี้เคยได้รับ SK มาก่อน กรุณาเปลี่ยนไปเลือก Tenecteplase (TNK) แทน';

function TnkTable({ activeIdx }) {
  return (
    <tbody>
      <tr><th>น้ำหนัก (kg)</th><th>TNK (mg)</th><th>TNK (ml)</th></tr>
      {STEMI_ENGINE.TNK_TABLE.map((b, i) => (
        <tr key={b.label} className={i === activeIdx ? 'active-row' : ''}>
          <td>{b.label}</td><td>{b.mg}</td><td>{b.mg / 5}</td>
        </tr>
      ))}
    </tbody>
  );
}

export default function Stemi() {
  const [f, setF] = useState(INITIAL);
  const [order, setOrder] = useState(null);
  const v = useFieldErrors();
  usePrintBlankDirectPdf(BLANK_PDF);

  const generate = useCallback(() => {
    const hn = f.hn.trim();
    if (!hn) return v.fail('hn', 'กรุณากรอก HN');
    v.clear('hn');
    if (!v.range('weight', f.weight, 30, 200, 'กรุณากรอกน้ำหนัก (30–200 kg)')) return false;
    if (!v.range('age', f.age, 18, 100, 'กรุณากรอกอายุ (18–100 ปี)')) return false;
    v.clearWarn(); // a corrected order must not keep an earlier hard-stop banner
    // HARD STOP: SK repeat within 6 months (absolute contraindication)
    if (f.fib === 'sk' && f.priorSk) {
      v.warn(SK_HARD_STOP);
      setOrder(null); // retract any earlier SK order, as on the PE page
      return false;
    }
    const weight = parseFloat(f.weight);
    const age = parseFloat(f.age);
    const tnk = STEMI_ENGINE.calcTNK(weight, age);
    // Clopidogrel loading: full 300 mg (4 tabs) for age <= 75, no load (1 tab) for age > 75.
    // TNK halving uses age >= 75 (ASSENT-2 / ESC); clopidogrel uses age > 75 (PLATO-derived).
    // At exactly 75, TNK is halved and the full clopidogrel load is given, as the sources say.
    const clopiTabs = age <= 75 ? 4 : 1;
    const now = new Date();
    setOrder({
      hn: f.hn.trim() || '...', weight, age, asaAllergy: f.asa === 'yes', fib: f.fib, tnk, clopiTabs,
      dt: orderDateTime(f.useTime, now), generated: generatedStamp(now),
    });
    return true;
  }, [f, v]);

  const flow = useOrderPrint(generate);
  const set = fieldSetter(setF, flow.invalidate);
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
      title="STEMI Standing Order — ED MNRH"
      barTitle={'STEMI Standing Order — MNRH-ED Guideline: Thai ACS 2020 (rev. Dec 2022)  |  Version 1.0'}
      bodyClass="theme-cardiac"
      sheets={ORDER_SHEETS}
    >
      <div className="container" id="main-content">
        {/* ══════════════ FORM ══════════════ */}
        <div className="form-container">
          {v.warning && <div className="clinical-warning">{v.warning}</div>}
          <form id="stemi-form" onSubmit={(e) => { e.preventDefault(); if (flow.submit().ok) scrollToResults(); }}>
            <div className="input-layout">
              {/* COLUMN 1: Patient & Order Info */}
              <div className="input-column">
                <h3>1. ข้อมูลผู้ป่วย</h3>
                <div className="inline-input-group">
                  <label htmlFor="hn">HN:</label>{' '}
                  <input type="text" id="hn" className={fieldClass(v.errors, 'hn')} required placeholder="กรอก HN" value={f.hn} onChange={set('hn')} />
                </div>
                <FieldError message={v.errors.hn} />
                <div className="inline-input-group">
                  <label htmlFor="weight">น้ำหนัก (BW kg):</label>{' '}
                  <input type="number" id="weight" className={fieldClass(v.errors, 'weight')} step="0.1" min="30" max="200" required placeholder="เช่น 72.0" value={f.weight} onChange={set('weight')} />
                </div>
                <FieldError message={v.errors.weight} />
                <div className="inline-input-group">
                  <label htmlFor="age">อายุ (ปี):</label>{' '}
                  <input type="number" id="age" className={fieldClass(v.errors, 'age')} min="18" max="100" required placeholder="เช่น 68" value={f.age} onChange={set('age')} />
                </div>
                <FieldError message={v.errors.age} />
                <div style={{ marginTop: '14px' }}>
                  <strong style={{ fontSize: '14px' }}>ASA Allergy:</strong>{' '}
                  <label style={{ marginLeft: '10px', cursor: 'pointer', fontSize: '14px' }}>
                    <input {...radioProps(f, set, 'asa', 'no', 'asa-allergy')} />{' '}ไม่มี
                  </label>{' '}
                  <label style={{ marginLeft: '10px', cursor: 'pointer', fontSize: '14px' }}>
                    <input {...radioProps(f, set, 'asa', 'yes', 'asa-allergy')} />{' '}มี
                  </label>
                </div>
              </div>
              {/* COLUMN 2: Fibrinolytic Choice */}
              <div className="input-column">
                <h3>2. เลือกยาละลายลิ่มเลือด</h3>
                <div className="fib-choice-group">
                  <label className={'fib-card' + (f.fib === 'tnk' ? ' selected' : '')} id="card-tnk">
                    <input {...radioProps(f, set, 'fib', 'tnk', 'fibrinolytic')} />{' '}
                    <strong>Tenecteplase (TNK)</strong>{' '}
                    <small>IV bolus 10 วินาที — คำนวณตามน้ำหนัก+อายุ</small>
                  </label>{' '}
                  <label className={'fib-card' + (f.fib === 'sk' ? ' selected' : '')} id="card-sk">
                    <input {...radioProps(f, set, 'fib', 'sk', 'fibrinolytic')} />{' '}
                    <strong>Streptokinase (SK)</strong>{' '}
                    <small>1.5 MU IV drip 60 นาที — ห้ามให้ซ้ำใน 6 เดือน</small>
                  </label>
                </div>
                <div id="sk-warning-wrap" className={'sk-warning-wrap' + (f.fib === 'sk' ? '' : ' hidden')}>
                  <label className="flag-label" style={{ fontWeight: 'bold' }}>
                    <input type="checkbox" id="prior-sk" checked={f.priorSk} onChange={set('priorSk')} />{' '}ผู้ป่วยเคยได้รับ Streptokinase มาก่อน ภายใน 6 เดือนที่ผ่านมา?
                  </label>{' '}
                  <small style={{ color: 'var(--clin-warn)' }}>ถ้าใช่ → ห้ามให้ SK ซ้ำ ระบบจะบล็อกการสร้างคำสั่ง กรุณาเลือก TNK แทน</small>
                </div>
                <div style={{ marginTop: '16px', padding: '10px', background: 'var(--color-paper)', borderRadius: '6px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
                  <strong>ตาราง TNK (อ้างอิง):</strong>
                  <table className="tnk-table" id="form-tnk-preview">
                    <tbody>
                      <tr><th>น้ำหนัก (kg)</th><th>TNK (mg)</th><th>TNK (ml)</th></tr>
                      <tr><td>{'<60'}</td><td>30</td><td>6</td></tr>
                      <tr><td>60–69</td><td>35</td><td>7</td></tr>
                      <tr><td>70–79</td><td>40</td><td>8</td></tr>
                      <tr><td>80–89</td><td>45</td><td>9</td></tr>
                      <tr><td>≥90</td><td>50</td><td>10</td></tr>
                    </tbody>
                  </table>
                  <small style={{ color: 'var(--color-muted)' }}>* อายุ ≥75 ปี ลดขนาดยา 50% จากตารางนี้</small>
                </div>
              </div>
            </div>
            <div className="form-group checkbox-group" style={{ marginTop: '15px', marginBottom: '15px' }}>
              <label>
                <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={set('useTime')} />{' '}ใช้เวลาปัจจุบันลงในใบสั่งยา (หากไม่เลือกจะเป็นช่องว่าง)
              </label>
            </div>
            <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="reference-card" style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: '8px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
              <details>
                <summary style={{ fontWeight: '700', cursor: 'pointer', color: 'var(--color-ink)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines &amp; Evidence)</span>{' '}
                  <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>2023 ESC STEMI / STREAM &amp; STREAM-2 / Thai ACS CPG</span>
                </summary>
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', lineHeight: '1.6' }}>
                  <ul style={{ margin: '0', paddingLeft: '18px' }}>
                    <li><strong>STREAM &amp; STREAM-2 Trials:</strong>{' '}In STEMI patients age ≥75 years, a mandatory 50% dose reduction of Tenecteplase prevents intracranial hemorrhage while preserving reperfusion efficacy (N Engl J Med. 2013;368:1379-1387; Circulation. 2023;147:564-573).</li>
                    <li><strong>2023 ESC STEMI Guidelines:</strong>{' '}Tenecteplase is weight-adjusted IV single bolus over 5-10 seconds. Streptokinase 1.5 million units in NSS/D5W 100 mL IV drip in 60 min. Do NOT repeat SK if given within past 6 months due to neutralizing antibodies.</li>
                    <li><strong>Adjunctive Antithrombotic:</strong>{' '}{'Aspirin 300 mg loading + Clopidogrel 300 mg loading (≤75y) or 75 mg (>75y). Enoxaparin IV bolus 30 mg then 1 mg/kg SC q12h (if ≥75y: no IV bolus, 0.75 mg/kg SC q12h).'}</li>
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
                <div className="dose-label">ยาที่เลือก / ขนาดยา</div>
                <div className="dose-num" id="screen-dose">{o ? (o.fib === 'tnk' ? `TNK ${o.tnk.mg} mg (${o.tnk.ml} ml)` : 'SK 1.5 MU (60 min drip)') : '--'}</div>
              </div>
            </div>
            <div className="note-pill" id="screen-clopi">{o ? `Clopidogrel: ${o.clopiTabs} เม็ด stat` : 'Clopidogrel: --'}</div>
            <div className="note-pill" id="screen-elderly-note" style={{ display: o && o.tnk.elderly ? 'inline-block' : 'none' }}>อายุ ≥75 ปี — ลดขนาด TNK 50%</div>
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
                <strong>Acute STEMI</strong><br />
                HN:{' '}<span className="highlight" id="p-hn">{o ? o.hn : '--'}</span><br />
                BW:{' '}<strong className="highlight" id="p-weight">{o ? o.weight.toFixed(1) : '--'}</strong>{' '}kg &nbsp;|&nbsp; Age:{' '}<strong id="p-age">{o ? o.age : '--'}</strong>{' '}ปี<br />
                ASA Allergy:{' '}<span id="p-asa">{o && o.asaAllergy ? <strong style={{ color: 'var(--clin-danger)' }}>YES ⚠️</strong> : 'No'}</span>
                <div className="divider"></div>
                <strong>ขนาดยา Tenecteplase (อ้างอิง):</strong>
                <table className="tnk-table" id="p-tnk-table">{o && <TnkTable activeIdx={o.tnk.bracketIdx} />}</table>
                <small style={{ color: 'var(--color-muted)' }}>{'* ปรับช่วงน้ำหนักจาก <60/61-69 (เอกสารต้นฉบับ) เป็น <60/60-69 ตาม TNK nomogram มาตรฐาน เพื่อปิดช่องว่างที่ 60kg'}</small>
                <div className="divider"></div>
                ลงชื่อแพทย์ผู้สั่งใช้ยา:{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
              </div>
              {/* Col 2: Date/Time */}
              <div className="grid-cell" id="p-dt-1"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 3: Orders for one day */}
              <div className="grid-cell">
                <strong>Antiplatelet:</strong>
                <ul className="order-list">
                  <li id="p-asa-stat">{o && o.asaAllergy ? <strong style={{ color: 'var(--clin-danger)' }}>⚠️ ASA ALLERGY — ห้ามให้ ASA</strong> : '☑ ASA 300 mg 1 เม็ด เคี้ยวและกลืน stat'}</li>
                  <li id="p-clopi-stat">
                    {o ? (
                      <>☑ Clopidogrel (75mg) <strong>{o.clopiTabs} เม็ด</strong> stat{' '}
                        <small style={{ color: 'var(--color-muted)' }}>({o.age <= 75 ? 'อายุ ≤75 ปี' : 'อายุ >75 ปี — ลด loading dose'})</small></>
                    ) : '☑ Clopidogrel (75mg) 4 เม็ด stat'}
                  </li>
                </ul>
                <div className="divider"></div>
                <strong>Fibrinolytic:</strong>
                <div id="p-fib-tnk-box" className={'fib-order-box' + (o && o.fib === 'tnk' ? ' chosen' : '')}>
                  {o && (o.fib === 'tnk' ? (
                    <>☑ <strong>Tenecteplase (TNK) {o.tnk.mg} mg ({o.tnk.ml} ml)</strong> IV bolus in 10 second
                      {o.tnk.elderly && <><br /><small style={{ color: 'var(--clin-danger)' }}>⚠️ อายุ ≥75 ปี — ลดขนาดยา 50% แล้ว</small></>}</>
                  ) : <>☐ Tenecteplase (TNK) — <small style={{ color: 'var(--color-muted)' }}>ไม่ได้เลือก</small></>)}
                </div>
                <div id="p-fib-sk-box" className={'fib-order-box' + (o && o.fib === 'sk' ? ' chosen' : '')}>
                  {o && (o.fib === 'sk' ? (
                    <>☑ <strong>Streptokinase 1.5 MU (1 ขวด) dilute in NSS 100 ml IV drip in 60 min</strong><br />
                      ☑ 0.9% NSS 20 cc IV flush หลัง Streptokinase หมด<br />
                      <small style={{ color: 'var(--clin-danger)' }}>⚠️ ห้ามบริหารยาซ้ำภายในเวลา 6 เดือน</small></>
                  ) : <>☐ Streptokinase (SK) — <small style={{ color: 'var(--color-muted)' }}>ไม่ได้เลือก</small></>)}
                </div>
                <div className="divider"></div>
                <strong>Monitoring:</strong>
                <ul className="order-list">
                  <li id="p-ecg-note">☑ Repeat ECG หลังได้ยา 60 นาที</li>
                  <li id="p-vs-note">☑ Record vital sign q 15 min</li>
                  <li id="p-bleed-note">☑ Observe ภาวะเลือดออกผิดปกติ, อาการซึม, หายใจลำบาก, ผื่น, คัน</li>
                </ul>
                <div className="monitor-alert">
                  {'⚠️ If SBP > 180 mmHg, DBP > 105 mmHg, SBP < 90 mmHg, or HR < 50 →'}{' '}<strong>please notify แพทย์ทันที</strong>
                </div>
              </div>
              {/* Col 4: Date/Time */}
              <div className="grid-cell" id="p-dt-2"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 5: Continuation */}
              <div className="grid-cell">
                <small style={{ color: 'var(--color-muted)' }}>แบบฟอร์มต้นฉบับไม่ได้ระบุ continuation order สำหรับ STEMI โดยตรง (ผู้ป่วยมักย้ายไปดูแลต่อที่ CCU/cath lab) — เว้นไว้ให้แพทย์เจ้าของไข้สั่งเพิ่มเติม</small>
                <div className="divider"></div>
                <div style={{ height: '90px' }}></div>
                ลงชื่อแพทย์ (ward):{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                <br /><br />
                <small style={{ color: 'var(--color-muted)', fontSize: '9px' }}>
                  Guideline: Thai ACS 2020 (rev. ธ.ค. 2565) | บัญชียาหลักแห่งชาติ 2565<br />
                  Generated:{' '}<span id="p-generated">{o ? o.generated : '--'}</span>
                </small>
              </div>
            </div>
            <div className="version-attribution">Version 1.0 · ESC 2023 STEMI · ASSENT-2 · MNRH ED</div>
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
