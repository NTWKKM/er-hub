import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { useBlankPrint, BLANK_DATE_TIME } from '../../lib/useBlankPrint.js';
import { orderDateTime, generatedStamp } from '../../lib/format.js';
import { fieldSetter, radioProps } from '../../lib/form.js';
import { calcUrineOutputThreshold, MNRH_SEVERE_PE_SO } from '../../engines/ob-engine.js';
import { ORDER_SHEETS } from './sheets.js';

const PAGE_CSS = `
.ob-alert { padding: 10px 12px; border-radius: 6px; margin-bottom: 12px; font-size: 13.5px; line-height: 1.45; }
.ob-alert--danger { background: var(--clin-danger-bg); border: 1px solid var(--clin-danger-edge); color: var(--clin-danger); }
.ob-alert--warn { background: var(--clin-warn-tint); border: 1px solid var(--clin-warn-edge); color: var(--clin-warn-dark); }
.ob-alert a { color: inherit; font-weight: 700; text-decoration: underline; }
.ob-hint { font-size: 12.5px; color: var(--color-muted); margin: 4px 0 8px; line-height: 1.4; }
.ob-chk-line { display: flex; align-items: flex-start; gap: 6px; margin: 5px 0; font-size: 13.5px; cursor: pointer; padding: 2px 6px; border: 1px solid transparent; border-radius: 4px; transition: background-color 120ms ease, border-color 120ms ease; }
.ob-chk-line input { margin-top: 3px; flex-shrink: 0; accent-color: var(--dom-ob-fg); }
.ob-badge-rate { display: inline-block; padding: 4px 10px; border-radius: 4px; font-weight: 700; font-size: 13px; background: var(--dom-ob-bg); color: var(--dom-ob-fg); border: 1px solid var(--dom-ob-edge); margin-top: 4px; }
.ob-badge-rate--reduced { background: var(--clin-warn-bg); color: var(--clin-warn-dark); border-color: var(--clin-warn-edge); }
.ob-badge-uo { display: inline-block; padding: 2px 8px; border-radius: 4px; font-weight: 700; font-size: 12.5px; background: var(--clin-ok-bg); color: var(--clin-ok-dark); border: 1px solid var(--clin-ok-edge); font-variant-numeric: tabular-nums; }
@media screen {
  .form-container {
    background: var(--color-surface);
    border: var(--rule-hair) solid var(--color-rule-soft);
    border-top: 3px solid var(--dom-ob-fg);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
    margin-bottom: var(--space-lg);
  }
  .form-container .input-layout { margin-bottom: 0; }
  #print-area {
    background: var(--color-surface);
    border: var(--rule-hair) solid var(--color-rule-soft);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow-card);
    padding: var(--space-lg);
    margin-bottom: var(--space-lg);
    box-sizing: border-box;
  }
  .input-column { min-width: 0; }
  .input-column h3 { color: var(--dom-ob-fg); background: var(--dom-ob-bg); border-left: 3px solid var(--dom-ob-fg); padding: 4px 8px; border-radius: 4px; }
  .inline-input-group { gap: 8px; min-width: 0; }
  .inline-input-group label { width: auto; min-width: 0; max-width: 116px; flex: 0 0 auto; padding-right: 0; text-align: left; }
  .inline-input-group input[type="text"],
  .inline-input-group input[type="number"],
  .inline-input-group select { flex: 1 1 0%; min-width: 0; max-width: 100%; width: 0; box-sizing: border-box; }
  .ob-chk-line:has(input:checked) { background: var(--dom-ob-bg); border-color: var(--dom-ob-edge); box-shadow: inset 3px 0 0 var(--dom-ob-fg); }
}
.ob-so-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 11px; line-height: 1.38; margin-top: 6px; }
.ob-so-table th, .ob-so-table td { border: 1px solid #000; padding: 5px 7px; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere; }
.ob-so-table th { background: #f1f5f9; font-size: 11px; text-align: center; font-weight: 700; }
.ob-so-col-prog { width: 16%; }
.ob-so-col-date { width: 12%; }
.ob-so-col-one { width: 48%; }
.ob-so-col-cont { width: 24%; }
.ob-so-sec-title { font-weight: 700; text-decoration: underline; margin: 6px 0 2px; font-size: 11px; }
.ob-so-sec-title:first-child { margin-top: 0; }
.ob-so-item { margin: 2px 0; }
.ob-so-sub { padding-left: 14px; margin: 1px 0; }
.ob-so-ci { margin-top: 4px; padding: 4px 6px; border: 1px solid #000; font-size: 10px; line-height: 1.3; background: #fff; }
.ob-so-ci-flagged { font-weight: 700; }
.ob-so-foot { margin-top: 6px; font-size: 9.5px; color: #334155; display: flex; justify-content: space-between; gap: 12px; }
.ob-so-sig { margin-top: 10px; text-align: right; font-size: 10.5px; }
.ob-print-invalid-notice { display: none; }
@media print {
  .ob-alert, .ob-screen-only { display: none !important; }
  .print-area { display: block !important; }
  .print-area.ob-print-blocked { display: none !important; }
  .ob-print-invalid-notice { display: block !important; padding: 12mm; font-size: 13px; border: 1px solid #000; }
  .ob-so-table { font-size: 10.5px; line-height: 1.32; }
  .ob-so-table th, .ob-so-table td { padding: 4px 6px; }
}
`;

const URINE_PROTEIN_OPTIONS = [
  ['UA', 'UA'],
  ['UPCR', 'UPCR'],
  ['24h', '24 h urine protein'],
];

const INITIAL = {
  hn: '',
  weight: '',
  useTime: true,
  urineProtein: 'UPCR',
  bmiLt25: false,
  crGt11: false,
  uoLt05: false,
  rlsRate: '',
  severeHtn: false,
  labetalolCi: false,
};

function fmtNum(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '______';
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}

export default function SeverePreeclampsia() {
  const [f, setF] = useState(INITIAL);
  const v = useFieldErrors();
  const bp = useBlankPrint(false);

  const uo = calcUrineOutputThreshold(f.weight);
  const reduceTo1g = f.bmiLt25 || f.crGt11 || f.uoLt05;
  const maintRate = reduceTo1g ? MNRH_SEVERE_PE_SO.maintenance.rate1g_mL_hr : MNRH_SEVERE_PE_SO.maintenance.rate2g_mL_hr;
  const maintActual = reduceTo1g ? MNRH_SEVERE_PE_SO.maintenance.actual1g_g_hr : MNRH_SEVERE_PE_SO.maintenance.actual2g_g_hr;
  const rlsNum = f.rlsRate === '' ? null : Number(f.rlsRate);
  const totalFluidRate = rlsNum != null && Number.isFinite(rlsNum) && rlsNum >= 0 ? rlsNum + maintRate : null;
  const fluidExceeds80 = totalFluidRate != null && totalFluidRate > 80;

  const generate = useCallback(() => {
    v.clearWarn();
    if (!v.range('weight', f.weight, 30, 200, 'น้ำหนักต้องอยู่ระหว่าง 30–200 kg')) return false;
    if (f.rlsRate.trim() === '') {
      v.clear('rls-rate');
    } else if (!v.range('rls-rate', f.rlsRate, 0, 200, 'RLS rate ต้องอยู่ระหว่าง 0–200 mL/h')) {
      return false;
    }
    bp.setBlank(false);
    const labCiHold = Boolean(f.severeHtn && f.labetalolCi);
    const warnings = [];
    if (labCiHold) {
      warnings.push('ผู้ป่วยมีข้อห้ามใช้ Labetalol (Labetalol CI) — พิจารณาใช้ Hydralazine 10 mg IV slow push 2 min หรือ consult Med');
    }
    if (fluidExceeds80) {
      warnings.push(`สารน้ำรวม = ${fmtNum(totalFluidRate)} mL/h (เกิน 80 mL/h) — พิจารณาปรับลด rate ของ RLS`);
    }
    const hold = warnings.length > 0;
    if (hold) {
      v.warn(`${warnings.join(' · ')} — กด Print order อีกครั้งเพื่อยืนยันการพิมพ์`);
    }
    return { ok: true, hold };
  }, [f.weight, f.rlsRate, f.severeHtn, f.labetalolCi, fluidExceeds80, totalFluidRate, v, bp]);

  const flow = useOrderPrint(generate);
  const edit = fieldSetter(setF, () => {
    v.clearWarn();
    bp.setBlank(false);
    flow.invalidate();
  });

  const clear = () => {
    v.clearAll();
    setF(INITIAL);
    bp.setBlank(false);
    flow.invalidate();
    document.getElementById('hn')?.focus();
  };

  const isBlank = bp.blank;
  const isPrintValid = f.hn.trim() !== ''
    && uo !== null
    && (f.rlsRate.trim() === '' || (rlsNum !== null && Number.isFinite(rlsNum) && rlsNum >= 0 && rlsNum <= 200));
  const printBlocked = !isBlank && !isPrintValid;
  const now = new Date();
  const dt = isBlank ? null : orderDateTime(f.useTime, now);
  const generated = isBlank ? '' : generatedStamp(now);
  const hnDisplay = isBlank ? '____________________' : (f.hn.trim() || '....................');
  const wtDisplay = isBlank ? '______' : (uo ? fmtNum(Number(f.weight)) : '______');
  const uo4hDisplay = isBlank ? '______' : (uo ? fmtNum(uo.per4h) : '______');
  const rlsDisplay = isBlank ? '______' : (rlsNum != null && Number.isFinite(rlsNum) && rlsNum > 0 ? fmtNum(rlsNum) : '______');

  const chk = (on) => (isBlank ? '☐' : (on ? '☑' : '☐'));
  const showHtn = isBlank ? false : f.severeHtn;
  const showLabCi = isBlank ? false : (f.severeHtn && f.labetalolCi);

  return (
    <PageShell
      title="Severe Preeclampsia Standing Order — ED MNRH"
      barTitle="Severe Preeclampsia Standing Order"
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, PAGE_CSS]}
    >
      <div className="container" id="main-content">
        <div className="form-container no-print">
          <div className="ob-alert ob-alert--danger clinical-warning" role="alert">
            <strong>ข้อห้ามใช้ MgSO<sub>4</sub> (Contraindication):</strong> ห้ามให้ Magnesium sulfate ในผู้ป่วย <strong>Myasthenia gravis</strong>{' '}
            — ดูทางเลือกยากันชักและรายละเอียดเพิ่มเติมที่{' '}
            <a href="#/tools/mgso4-calculator">MgSO4 Calculator</a>
          </div>

          {v.warning && <div className="clinical-warning" role="alert">{v.warning}</div>}

          <form
            id="severe-pe-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (flow.submit().ok) scrollToResults();
            }}
          >
            <div className="input-layout">
              {/* Column 1: Patient & Urine Protein */}
              <div className="input-column">
                <h3>1. ข้อมูลผู้ป่วย (Patient Data)</h3>
                <div className="inline-input-group">
                  <label htmlFor="hn">HN:</label>{' '}
                  <input type="text" id="hn" required placeholder="กรอก HN" value={f.hn} onChange={edit('hn')} />
                </div>
                <div className="inline-input-group">
                  <label htmlFor="weight">น้ำหนัก (BW kg):</label>{' '}
                  <input
                    type="number"
                    id="weight"
                    className={fieldClass(v.errors, 'weight')}
                    step="0.1"
                    min="30"
                    max="200"
                    required
                    placeholder="30–200"
                    value={f.weight}
                    onChange={edit('weight')}
                  />
                </div>
                <FieldError message={v.errors.weight} />
                <div className="ob-hint">
                  {uo
                    ? <span className="ob-badge-uo">เกณฑ์ Urine output q 4 h: <strong>&lt; {fmtNum(uo.per4h)} mL</strong> ({fmtNum(uo.perHour)} mL/h = 0.5 mL/kg/h)</span>
                    : 'กรอกน้ำหนัก 30–200 kg เพื่อคำนวณเกณฑ์ Urine output q 4 h (0.5 mL/kg/h)'}
                </div>
                <label className="ob-chk-line">
                  <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={edit('useTime')} />
                  <span>บันทึกเวลาปัจจุบัน (Use Current Time)</span>
                </label>

                <h3 style={{ marginTop: '14px' }}>2. Urine Protein Lab</h3>
                {URINE_PROTEIN_OPTIONS.map(([val, label]) => (
                  <label key={val} className="ob-chk-line">
                    <input id={`up-${val}`} {...radioProps(f, edit, 'urineProtein', val)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              {/* Column 2: MgSO4 Maintenance & IV Fluid */}
              <div className="input-column">
                <h3>3. MgSO<sub>4</sub> Maintenance Rate</h3>
                <div className="ob-hint">เลือกหากเข้าเกณฑ์ลดขนาดเป็น <strong>25 mL/h</strong> (~1 g/h):</div>
                <label className="ob-chk-line">
                  <input type="checkbox" id="crit-bmi" checked={f.bmiLt25} onChange={edit('bmiLt25')} />
                  <span>BMI &lt; 25 kg/m²</span>
                </label>
                <label className="ob-chk-line">
                  <input type="checkbox" id="crit-cr" checked={f.crGt11} onChange={edit('crGt11')} />
                  <span>Cr &gt; 1.1 mg/dL</span>
                </label>
                <label className="ob-chk-line">
                  <input type="checkbox" id="crit-uo" checked={f.uoLt05} onChange={edit('uoLt05')} />
                  <span>Urine output &lt; 0.5 mL/kg/h</span>
                </label>
                <div className={'ob-badge-rate' + (reduceTo1g ? ' ob-badge-rate--reduced' : '')}>
                  Maintenance rate: {maintRate} mL/h ({reduceTo1g ? 'ลดขนาด ~1 g/h' : 'มาตรฐาน ~2 g/h'}, actual {maintActual} g/h)
                </div>

                <h3 style={{ marginTop: '14px' }}>4. IV Fluid (RLS 1000 mL)</h3>
                <div className="inline-input-group">
                  <label htmlFor="rls-rate">RLS rate (mL/h):</label>{' '}
                  <input
                    type="number"
                    id="rls-rate"
                    className={fieldClass(v.errors, 'rls-rate')}
                    step="1"
                    min="0"
                    max="200"
                    placeholder="ไม่บังคับ"
                    value={f.rlsRate}
                    onChange={edit('rlsRate')}
                  />
                </div>
                <FieldError message={v.errors['rls-rate']} />
                <div className="ob-hint">
                  คำแนะนำ: ปริมาณสารน้ำรวม (รวม MgSO<sub>4</sub> maintenance {maintRate} mL/h) <strong>≤ 80 mL/h</strong> เพื่อลดความเสี่ยง pulmonary edema
                </div>
                {fluidExceeds80 && (
                  <div className="ob-alert ob-alert--warn" role="status">
                    สารน้ำรวม = <strong>{fmtNum(totalFluidRate)} mL/h</strong> (เกิน 80 mL/h) — พิจารณาปรับลด rate ของ RLS
                  </div>
                )}
              </div>

              {/* Column 3: Severe HTN & Labetalol CI */}
              <div className="input-column">
                <h3>5. Severe Hypertension (BP ≥ 160/110)</h3>
                <label className="ob-chk-line">
                  <input type="checkbox" id="severe-htn" checked={f.severeHtn} onChange={edit('severeHtn')} />
                  <span><strong>BP ≥ 160/110 mmHg</strong> (เลือกเพื่อสั่งยาลดความดันฉุกเฉิน)</span>
                </label>

                <label className="ob-chk-line" style={{ marginTop: '8px' }}>
                  <input type="checkbox" id="labetalol-ci" checked={f.labetalolCi} onChange={edit('labetalolCi')} />
                  <span>มีข้อห้ามใช้ <strong>Labetalol</strong> (Asthma, HF, bradycardia, AV block &gt; 1°, SSS, Prinzmetal’s angina, severe PAD, cardiogenic shock)</span>
                </label>

                {f.labetalolCi && (
                  <div className="ob-alert ob-alert--danger clinical-warning" role="alert" style={{ marginTop: '8px' }}>
                    <strong>ห้ามใช้ Labetalol!</strong>{' '}
                    {f.severeHtn
                      ? <>เมื่อกด Print order ระบบจะหยุดเตือนก่อนพิมพ์ — แนะนำพิจารณา{' '}</>
                      : <>หากเลือก BP ≥ 160/110 mmHg ด้วย ระบบจะหยุดเตือนก่อนพิมพ์ — แนะนำพิจารณา{' '}</>}
                    <strong>Hydralazine 10 mg IV slow push 2 min</strong> (วัด BP ซ้ำใน 20 min) หรือ <strong>consult Med</strong>
                  </div>
                )}
                <div className="ob-hint" style={{ marginTop: '10px' }}>
                  <strong>Audited fixes:</strong> <code>Cr &gt; 1.1 mg/dL</code> (เดิม g/dL), <code>RR &lt; 14 /min</code> (เดิม tpm), และคำนวณ UO q 4 h อัตโนมัติจากน้ำหนัก
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Live A4 Printable Standing Order */}
        {printBlocked && (
          <div className="ob-print-invalid-notice" role="status" aria-hidden="true">
            <strong>ยังไม่สามารถพิมพ์ใบสั่งยาได้ (Incomplete / Invalid Order)</strong>
            <p>กรุณากรอก HN, น้ำหนัก (30–200 kg) และอัตรา RLS (0–200 mL/h หากระบุ) ให้ครบถ้วนก่อนพิมพ์ หรือกด Blank order เพื่อพิมพ์แบบฟอร์มเปล่า</p>
          </div>
        )}
        <section className={'print-area' + (printBlocked ? ' ob-print-blocked' : '')} id="print-area" aria-label="Printable Severe Preeclampsia Standing Order">
          <PrintHeader dept="Emergency / Labor Room" ward="LR" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginTop: '4px' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '13px' }}>Standing Order: Severe Preeclampsia</div>
              <div style={{ fontSize: '10.5px' }}>BW: <strong>{wtDisplay}</strong> kg | {isBlank ? BLANK_DATE_TIME : <>Order Date: {dt?.date} {dt?.time}</>}</div>
            </div>
            <StickerBox hn={hnDisplay} />
          </div>

          <table className="ob-so-table">
            <thead>
              <tr>
                <th className="ob-so-col-prog">Progress note</th>
                <th className="ob-so-col-date">Date / Time</th>
                <th className="ob-so-col-one">One day order</th>
                <th className="ob-so-col-cont">Continuous order</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="ob-so-col-prog">
                  <strong>Severe Preeclampsia</strong>
                  <div style={{ marginTop: '6px', fontSize: '10px' }}>
                    {isBlank ? (
                      <>
                        <div>BW: ______ kg</div>
                        <div>BP: ______/______ mmHg</div>
                      </>
                    ) : (
                      <>
                        <div>BW: {wtDisplay} kg</div>
                        <div>Maint: {maintRate} mL/h</div>
                      </>
                    )}
                  </div>
                </td>
                <td className="ob-so-col-date" style={{ textAlign: 'center' }}>
                  {isBlank ? (
                    <>
                      <div>____/____/____</div>
                      <div style={{ marginTop: '4px' }}>____:____ น.</div>
                    </>
                  ) : (
                    <DateTimeCell dt={dt} />
                  )}
                </td>
                <td className="ob-so-col-one">
                  <div className="ob-so-item">{isBlank ? '☐' : '☑'} Admit LR</div>
                  <div className="ob-so-item">{isBlank ? '☐' : '☑'} NPO</div>

                  <div className="ob-so-sec-title">Lab</div>
                  <div className="ob-so-item">{isBlank ? '☐' : '☑'} CBC, BUN, Cr, AST, ALT, LDH</div>
                  <div className="ob-so-item">
                    {chk(f.urineProtein === 'UA')} UA &nbsp;
                    {chk(f.urineProtein === 'UPCR')} UPCR &nbsp;
                    {chk(f.urineProtein === '24h')} 24 h urine protein
                  </div>

                  <div className="ob-so-sec-title">Magnesium Sulfate (Seizure Prophylaxis)</div>
                  <div className="ob-so-item">
                    {isBlank ? '☐' : '☑'} <strong>Loading:</strong> 10% MgSO<sub>4</sub> 4 g + 5% D/W 100 mL IV drip in 20 min (total 140 mL, pump 420 mL/h)
                  </div>
                  <div className="ob-so-item">
                    {isBlank ? '☐' : '☑'} <strong>Maintenance:</strong> 50% MgSO<sub>4</sub> 40 g + 5% D/N/2 1000 mL IV drip rate:
                  </div>
                  <div className="ob-so-sub">
                    {chk(!reduceTo1g)} <strong>50 mL/h</strong> (~2 g/h, actual 1.85 g/h)
                  </div>
                  <div className="ob-so-sub">
                    {chk(reduceTo1g)} <strong>25 mL/h</strong> (~1 g/h, actual 0.93 g/h) หากมีเกณฑ์ข้อใดข้อหนึ่ง:
                  </div>
                  <div className="ob-so-sub" style={{ paddingLeft: '28px', fontSize: '10px' }}>
                    {chk(f.bmiLt25)} BMI &lt; 25 kg/m² &nbsp;
                    {chk(f.crGt11)} Cr &gt; 1.1 mg/dL &nbsp;
                    {chk(f.uoLt05)} UO &lt; 0.5 mL/kg/h
                  </div>
                  <div className="ob-so-item">
                    {isBlank ? '☐' : (rlsNum != null && rlsNum > 0 ? '☑' : '☐')} RLS 1000 mL IV rate <strong>{rlsDisplay}</strong> mL/h
                    <span style={{ fontSize: '9.5px' }}> (สารน้ำรวมรวม MgSO<sub>4</sub> ≤ 80 mL/h)</span>
                  </div>
                  <div className="ob-so-item">{isBlank ? '☐' : '☑'} เตรียม 10% Calcium gluconate 1 g และ MgSO<sub>4</sub> 2 g bedside</div>

                  <div className="ob-so-sec-title">Severe HTN (BP ≥ 160/110 mmHg)</div>
                  <div className="ob-so-item">
                    {chk(showHtn && !showLabCi)} <strong>Labetalol IV escalation</strong> (หยุดให้และเปลี่ยนเป็นเฝ้าระวัง BP หาก BP &lt; 160/110 mmHg):
                  </div>
                  <div className="ob-so-sub">1. Labetalol 20 mg IV slow push 2 min → วัด BP ซ้ำใน 10 min</div>
                  <div className="ob-so-sub">2. หากยัง ≥ 160/110 mmHg → Labetalol 40 mg IV slow push 2 min → วัด BP ซ้ำใน 10 min</div>
                  <div className="ob-so-sub">3. หากยัง ≥ 160/110 mmHg → Labetalol 80 mg IV slow push 2 min → วัด BP ซ้ำใน 10 min</div>
                  <div className="ob-so-item">
                    {chk(showHtn)} 4. หากยัง ≥ 160/110 mmHg (หรือมีข้อห้าม Labetalol) → <strong>Hydralazine 10 mg IV</strong> slow push 2 min (วัด BP ซ้ำใน 20 min, ถ้ายังสูง consult Med)
                  </div>
                  <div className={'ob-so-ci' + (showLabCi ? ' ob-so-ci-flagged' : '')}>
                    <strong>{showLabCi ? '☑ พบข้อห้ามใช้ Labetalol — หลีกเลี่ยง Labetalol: ' : 'ข้อห้ามใช้ Labetalol: '}</strong>
                    {MNRH_SEVERE_PE_SO.labetalolContraindications}
                  </div>
                  <div className="ob-so-sub" style={{ marginTop: '3px', fontSize: '10px' }}>
                    <strong>If BP &lt; 160/110 mmHg:</strong> Repeat BP q 10 min × 6 → q 15 min × 4 → q 30 min × 2 → q 1 h × 4
                  </div>
                </td>
                <td className="ob-so-col-cont">
                  <div className="ob-so-sec-title">Monitoring</div>
                  <div className="ob-so-item">{isBlank ? '☐' : '☑'} Retain Foley catheter</div>
                  <div className="ob-so-item">
                    - Urine output q 4 h<br />
                    &nbsp;&nbsp;notify if <strong>&lt; {uo4hDisplay} mL</strong> (0.5 mL/kg/h)
                  </div>
                  <div className="ob-so-item">
                    - Serum Mg level q 4 h<br />
                    &nbsp;&nbsp;notify if &lt; 4.8 or &gt; 8.4 mg/dL
                  </div>
                  <div className="ob-so-item">- DTR: notify if &lt; 2+</div>
                  <div className="ob-so-item">
                    - อาการ: notify if severe headache, epigastric pain, blurred vision
                  </div>
                  <div className="ob-so-item">
                    - V/S q 4 h: notify if<br />
                    &nbsp;&nbsp;BP ≥ 160/110 mmHg<br />
                    &nbsp;&nbsp;PR &lt; 60 /min<br />
                    &nbsp;&nbsp;RR &lt; 14 /min
                  </div>
                  <div className="ob-so-item" style={{ marginTop: '6px' }}>
                    ☐ Record I/O
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="ob-so-sig">
            ลงชื่อแพทย์ .................................................. ( ว. ...................... )
          </div>
          <div className="ob-so-foot">
            <span>{MNRH_SEVERE_PE_SO.source}</span>
            <span>{isBlank ? 'Blank template — verify values before use' : `Generated: ${generated}`}</span>
          </div>
        </section>
      </div>

      <ActionBar
        onClear={clear}
        secondary={[{ id: 'oab-blank', label: 'Blank order', onClick: bp.printBlank }]}
        onPrint={flow.onPrint}
        ready={flow.ready}
        status={flow.status}
      />
    </PageShell>
  );
}
