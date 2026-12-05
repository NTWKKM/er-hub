import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { calcHeparinInitialDose, getHeparinTitration, HEPARIN_STANDALONE_PROTOCOLS } from '../../engines/anticoag-engine.js';
import { orderDateTime, generatedStamp } from '../../lib/format.js';
import { openBlankPdf } from '../../lib/assets.js';
import { usePrintBlankDirectPdf } from '../../lib/usePrintBlankDirect.js';
import { fieldSetter } from '../../lib/form.js';
import { ORDER_SHEETS } from './sheets.js';

const PAGE_CSS = `
.assistant-section { background: var(--clin-warn-bg); border: 2px dashed var(--clin-urgent-fill); border-radius: var(--radius-input); padding: 20px; margin-top: 15px; }
.titration-badge { background: var(--clin-warn-tint); border-left: 5px solid var(--clin-urgent-fill); padding: 10px 15px; border-radius: var(--radius-xs); margin-top: var(--space-sm); font-size: 14px; }
.danger-ci-box { background: var(--clin-danger-tint); color: var(--clin-danger-deep); border: 1px solid var(--clin-danger-edge); padding: 15px; border-radius: var(--radius-sm); margin-top: 15px; }
`;
const BLANK_PDF = 'High alert drug ER/Heparin.pdf';
const RISKS = [
  'Active bleeding / potential bleeding site',
  'Peptic ulcer disease / Hx GI bleeding',
  'มีประวัติเลือดออกในสมอง (ICH) หรือ Large cerebral infarct',
  'ได้รับยา NSAIDs, antiplatelets หรือ fibrinolytic',
  'Severe hypertension (SBP > 180 / DBP > 110)',
  'โรคการแข็งตัวของเลือดบกพร่อง (Hemostatic defect)',
  'ไตวายรุนแรง (Severe renal failure)',
  'ตับวายรุนแรง (Severe hepatic failure)',
  'มีภาวะโลหิตจางรุนแรง (Severe anemia)',
  'เพิ่งได้รับการผ่าตัดใหญ่หรือประสบอุบัติเหตุรุนแรง',
  'อายุมากกว่า 60 ปี (Age > 60 years)',
  'Platelet < 100,000/mm³',
];
const TITRATION_TABLE = [
  ['>7.0', 'Stop 180m', '-500 u/h', '3h'],
  ['5.1-7.0', 'Stop 60m', '-500 u/h', '6h'],
  ['4.1-5.0', 'Stop 60m', '-300 u/h', '6h'],
  ['3.1-4.0', 'Stop 60m', '-200 u/h', '6h'],
  ['2.6-3.0', 'Stop 60m', '-100 u/h', '6h'],
  ['1.5-2.5', 'เดิม', '0', 'เช้า'],
  ['1.2-1.4', 'Bolus 2.5k', '+150 u/h', '6h'],
  ['<1.2', 'Bolus 5k', '+400 u/h', '6h'],
];
const INITIAL = { hn: '', weight: '', protocol: 'acs_valve', conc: '100', risks: RISKS.map(() => false), useTime: true };
const signed = (n) => (n > 0 ? '+' : '') + n;

export default function Heparin() {
  const [f, setF] = useState(INITIAL);
  const [order, setOrder] = useState(null);
  const [tit, setTit] = useState({ ratio: '', rate: '' });
  const [titration, setTitration] = useState(null);
  const v = useFieldErrors();
  usePrintBlankDirectPdf(BLANK_PDF);
  const hasRisk = f.risks.some(Boolean);

  const generate = useCallback(() => {
    if (!v.range('weight', f.weight, 30, 200, 'กรุณากรอกน้ำหนักให้ถูกต้อง (30-200 kg)')) return false;
    const weight = parseFloat(f.weight);
    const conc = parseInt(f.conc, 10);
    const proto = HEPARIN_STANDALONE_PROTOCOLS[f.protocol];
    const risk = f.risks.some(Boolean);
    const now = new Date();
    setOrder({
      hn: f.hn.trim() || '...', weight, conc, proto, risk,
      res: risk ? null : calcHeparinInitialDose(f.protocol, weight, conc),
      dt: orderDateTime(f.useTime, now), generated: generatedStamp(now),
    });
    return true;
  }, [f, v]);

  const flow = useOrderPrint(generate);
  const set = (k) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF((p) => ({ ...p, [k]: val }));
    if (k === 'conc') setTitration(null);
    flow.invalidate();
  };
  const setRisk = (i) => (e) => {
    const on = e.target.checked;
    setF((p) => ({ ...p, risks: p.risks.map((x, j) => (j === i ? on : x)) }));
    flow.invalidate();
  };

  const titrate = () => {
    if (!v.range('aptt-ratio', tit.ratio, 0.1, 15.0, 'กรุณากรอก aPTT Ratio ให้ถูกต้อง')) { setTitration(null); return; }
    if (!v.range('current-rate-ml', tit.rate, 0.0, 100.0, 'กรุณากรอกอัตราการหยดเดิมให้ถูกต้อง')) { setTitration(null); return; }
    v.clearWarn();
    const conc = parseInt(f.conc, 10);
    // The current mL/hr back to units/hr for the nomogram
    setTitration(getHeparinTitration(parseFloat(tit.ratio), parseFloat(tit.rate) * conc, conc));
  };

  const clear = () => {
    v.clearAll();
    setF(INITIAL);
    setTit({ ratio: '', rate: '' });
    setOrder(null);
    setTitration(null);
    flow.invalidate();
    document.getElementById('hn')?.focus();
  };

  const o = order;
  const r = o && o.res;
  return (
    <PageShell
      title="Heparin Standalone Protocol — ED MNRH"
      barTitle={'Heparin Protocol — MNRH-ED Guideline: Siriraj Heparin Guideline (Modified)  |  Version 1.0'}
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, PAGE_CSS]}
    >
      <div className="container" id="main-content">
        <div className="form-container">
          {v.warning && <div className="clinical-warning">{v.warning}</div>}
          <form id="heparin-form" onSubmit={(e) => { e.preventDefault(); if (flow.submit().ok) scrollToResults(); }}>
            <div className="input-layout">
              {/* Column 1: Patient Details & Indication */}
              <div className="input-column">
                <h3>1. ข้อมูลผู้ป่วย</h3>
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
                  <strong style={{ fontSize: '13.5px', display: 'block', marginBottom: '6px' }}>เลือกข้อบ่งใช้ (Indication):</strong>
                  <select aria-label="เลือกข้อบ่งใช้ (Indication)" id="indication-select" required style={{ width: '100%' }} value={f.protocol} onChange={set('protocol')}>
                    <option value="acs_valve">ACS / Unstable Angina / Mechanical Valve</option>
                    <option value="ami_fibrinolytic">Acute MI treated with Fibrinolytic</option>
                    <option value="pe_thrombus">PE / Intracardiac Thrombus / AF / Bridging</option>
                    <option value="dvt_arterial">DVT / Peripheral Arterial Occlusion</option>
                  </select>
                </div>
                <div style={{ marginTop: '10px', padding: '10px', background: 'var(--color-paper)', borderRadius: '6px' }}>
                  <strong style={{ fontSize: '13.5px', display: 'block', marginBottom: '6px' }}>ความเข้มข้นของการเจือจาง:</strong>
                  <select aria-label="ความเข้มข้นของการเจือจาง" id="concentration-select" required style={{ width: '100%' }} value={f.conc} onChange={set('conc')}>
                    <option value="100">10,000 units in NSS 100 mL (100 units/mL) [แนะนำ]</option>
                    <option value="50">5,000 units in NSS 100 mL (50 units/mL)</option>
                  </select>
                </div>
              </div>
              {/* Column 2: Bleeding Risk Factors Check */}
              <div className="input-column">
                <h3>2. คัดกรองปัจจัยเสี่ยงภาวะเลือดออก (Bleeding Risk Factors)</h3>
                <div style={{ fontSize: '12px', color: 'var(--clin-danger)', marginBottom: '8px', fontWeight: 'bold' }}>* หากมีข้อบ่งชี้หรือความเสี่ยงแม้แต่ข้อเดียว ระบบจะจำกัดการคำนวณอัตโนมัติ (บังคับสั่งปรับยาเฉพาะราย)</div>
                <div style={{ border: '1px solid var(--color-rule)', padding: '10px', borderRadius: '4px', background: 'var(--color-surface)' }}>
                  {RISKS.map((label, i) => (
                    <label key={label} className="flag-label">
                      <input type="checkbox" className="risk-ci" checked={f.risks[i]} onChange={setRisk(i)} />{' '}{label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {/* Danger Alert Box for blocked calculations */}
            <div id="danger-ci-box" className={'danger-ci-box' + (hasRisk ? '' : ' hidden')}>
              <strong>Individualized Dosing Required:</strong>
              <p style={{ margin: '4px 0 0 0', fontSize: '13.5px' }}>ผู้ป่วยรายนี้มีปัจจัยเสี่ยงทางคลินิก ไม่สามารถคำนวณขนาดเริ่มต้นแบบมาตรฐานได้ กรุณาปรึกษาแพทย์เฉพาะทาง หรือ Staff เพื่อสั่งใช้ยารายบุคคล</p>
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
                  <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Chest Antithrombotic 10th Ed / Raschke Weight-Based Protocol</span>
                </summary>
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', lineHeight: '1.6' }}>
                  <ul style={{ margin: '0', paddingLeft: '18px' }}>
                    <li><strong>Weight-Based Nomogram (Raschke Protocol):</strong>{' '}Weight-adjusted dosing achieves therapeutic anticoagulation (aPTT ratio 1.5-2.5) faster with lower recurrence compared to empiric dosing (Ann Intern Med. 1993;119(9):874-881).</li>
                    <li><strong>Dosing Regimens:</strong>{' '}ACS/NSTEMI: Bolus 60 U/kg (max 4,000 U) + Infusion 12 U/kg/hr (max 1,000 U/hr); VTE/PE: Bolus 80 U/kg (max 5,000-10,000 U) + Infusion 18 U/kg/hr.</li>
                    <li><strong>Monitoring &amp; Safety:</strong>{' '}Check aPTT q6h after rate changes until 2 consecutive therapeutic results. Monitor Platelets q2-3 days for HIT surveillance (4Ts Score). Antidote: Protamine sulfate 1 mg per 100 U heparin given in past 2 hours (max 50 mg).</li>
                  </ul>
                </div>
              </details>
            </div>
          </form>
          {/* aPTT Interactive Titration Assistant */}
          <div className="assistant-section">
            <h3>เครื่องมือช่วย titration ด้วยค่า aPTT (Titration Assistant)</h3>
            <p style={{ margin: '2px 0 10px 0', color: 'var(--color-muted)', fontSize: '12.5px' }}>สำหรับคนไข้ที่นอนรักษาอยู่ (IPD) เพื่อสั่งปรับระดับอัตราหยดยา Heparin</p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <div className="inline-input-group" style={{ marginBottom: '0', flex: '1', minWidth: '180px' }}>
                <label htmlFor="aptt-ratio" style={{ width: '120px' }}>aPTT Ratio ปัจจุบัน:</label>{' '}
                <input type="number" id="aptt-ratio" className={fieldClass(v.errors, 'aptt-ratio')} step="0.1" min="0.1" max="15.0" placeholder="เช่น 2.0" value={tit.ratio} onChange={(e) => { setTit((t) => ({ ...t, ratio: e.target.value })); setTitration(null); }} />
              </div>
              <FieldError message={v.errors['aptt-ratio']} />
              <div className="inline-input-group" style={{ marginBottom: '0', flex: '1', minWidth: '180px' }}>
                <label htmlFor="current-rate-ml" style={{ width: '120px' }}>อัตราหยดเดิม (mL/hr):</label>{' '}
                <input type="number" id="current-rate-ml" className={fieldClass(v.errors, 'current-rate-ml')} step="0.1" min="0" placeholder="เช่น 10.0" value={tit.rate} onChange={(e) => { setTit((t) => ({ ...t, rate: e.target.value })); setTitration(null); }} />
              </div>
              <FieldError message={v.errors['current-rate-ml']} />
              <button type="button" id="titrate-btn" className="btn" style={{ background: 'var(--clin-urgent-deep)', width: 'auto', marginTop: '0', padding: '9px 18px' }} onClick={titrate}>คำนวณการปรับยา</button>
            </div>
            <div id="titration-result" className={'titration-badge' + (titration ? '' : ' hidden')}>
              <strong>ผลคำนวณการปรับขนาดยา:</strong>
              <div id="titrate-text" style={{ marginTop: '6px', lineHeight: '1.5' }}>
                {titration && (
                  <>
                    <strong>การจัดการ (Action):</strong> <span style={{ color: 'var(--clin-danger)', fontWeight: 'bold' }}>{titration.action}</span><br />
                    <strong>การปรับขนาด (Dose Change):</strong> {signed(titration.rateChangeUnits)} units/hr ({signed(titration.rateChangeMlHr)} mL/hr)<br />
                    <strong>อัตราการจ่ายยาใหม่ (New Rate):</strong> <span style={{ fontSize: '1.1em', color: 'var(--clin-ok)', fontWeight: 'bold' }}>{titration.nextRateMlHr} mL/hr</span> ({titration.nextRateUnitsHr} units/hr){titration.cappedText}<br />
                    <strong>การติดตามผล (Recheck):</strong> <span style={{ fontWeight: 'bold' }}>{titration.recheckText}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════ RESULTS ══════════════ */}
        <div id="results-container" className={'results-container' + (flow.shown && o ? '' : ' hidden')}>
          <div className="summary-banner" aria-live="polite">
            <div className="dose-badge">
              <div>
                <div className="dose-label">Dosing / Infusion rate เริ่มต้น</div>
                <div className="dose-num" id="screen-dose">
                  {!o ? '--' : o.risk ? 'Individualized dosing required (สั่งแพทย์เฉพาะราย)' : `Bolus: ${r.bolus} units | Infusion: ${r.infusion} units/hr (${r.dripRate} mL/hr)`}
                </div>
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
                <strong>Heparin Protocol (Standalone)</strong><br />
                HN:{' '}<span id="p-hn" className="highlight">{o ? o.hn : '--'}</span><br />
                BW:{' '}<strong id="p-weight" className="highlight">{o ? o.weight.toFixed(1) : '--'}</strong>{' '}kg<br />
                Indication:{' '}<span id="p-indication">{o ? o.proto.name : '--'}</span>
                <div className="divider"></div>
                <strong>ผลการประเมินความเสี่ยงตกเลือด:</strong><br />
                - Bleeding Risk Factor:{' '}<span id="p-risk-status">{o && o.risk ? <strong style={{ color: 'var(--clin-danger)' }}>YES ⚠️ (ความเสี่ยงสูง)</strong> : 'No'}</span><br />
                <span id="p-risk-blocked-note" style={{ color: 'var(--clin-danger)', fontWeight: 'bold', fontSize: '10px' }}>{o && o.risk ? '⚠️ พิมพ์ใบสั่งยาสำหรับการปรับรายบุคคล (ห้ามใช้ standard initial dose)' : ''}</span>
                <div className="divider"></div>
                ลงชื่อแพทย์ผู้ประเมิน:{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
              </div>
              {/* Col 2: Date/Time */}
              <div className="grid-cell" id="p-dt-1"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 3: One day orders */}
              <div className="grid-cell">
                <strong>Initial Heparin Administration:</strong>
                <div id="p-hep-calculation-box" className={'fib-order-box chosen' + (o && o.risk ? ' hidden' : '')}>
                  {r ? (
                    <>
                      ☑ <strong>Heparin {(o.conc * 100).toLocaleString('en-US')} units + NSS 100 mL</strong> ({o.conc} units/mL)<br />{' '}
                      - IV bolus <strong>{r.bolus} units</strong> ({o.proto.bolusPerKg} units/kg{r.bolusCapped ? `, max ${o.proto.maxBolus} units` : ''})<br />{' '}
                      - IV drip <strong>{r.infusion} units/hr</strong> = <strong>{r.dripRate} mL/hr</strong> ({o.proto.infPerKg} units/kg/hr{r.infusionCapped ? `, max ${o.proto.maxInf} units/hr` : ''})<br />{' '}
                      - flushing with 0.9% NSS 20 cc after infusion stopped
                    </>
                  ) : (
                    <>
                      ☑{' '}<strong>Heparin 10,000 units + NSS 100 mL</strong>{' '}(100 units/mL)<br />
                      - IV bolus{' '}<strong><span id="p-bolus-dose">--</span>{' '}units</strong>{' '}(<span id="p-bolus-per-kg">--</span>{' '}units/kg)<br />
                      - IV drip{' '}<strong><span id="p-inf-dose">--</span>{' '}units/hr</strong>{' '}={' '}<strong><span id="p-inf-rate">--</span>{' '}mL/hr</strong>{' '}(<span id="p-inf-per-kg">--</span>{' '}units/kg/hr)<br />
                      - flushing with 0.9% NSS 20 cc after infusion stopped
                    </>
                  )}
                </div>
                <div id="p-individualized-box" className={'fib-order-box' + (o && o.risk ? '' : ' hidden')} style={{ borderColor: 'var(--clin-danger-fill)', background: 'var(--color-paper)' }}>
                  ⚠️{' '}<strong>Individualized Drip (แพทย์สั่งใช้ยาเป็นรายบุคคล):</strong><br />
                  - IV bolus:{' '}<span className="dotted-line" style={{ minWidth: '50px' }}></span>{' '}units<br />
                  - IV drip: Heparin{' '}<span className="dotted-line" style={{ minWidth: '50px' }}></span>{' '}units + NSS{' '}<span className="dotted-line" style={{ minWidth: '40px' }}></span>{' '}mL<br />
                  IV drip rate:{' '}<span className="dotted-line" style={{ minWidth: '50px' }}></span>{' '}mL/hr
                </div>
                <div className="divider"></div>
                <strong>Labs:</strong>
                <ul className="order-list">
                  <li>☐ Check baseline CBC, PT, PTT, INR before Heparin</li>
                  <li>☐ Repeat aPTT ratio{' '}<strong>every 6 hours</strong>{' '}after starting or altering drip rate</li>
                  <li>☐ Check CBC/Platelet{' '}<strong>every 2 days</strong>{' '}{'(watch for HIT if given > 3 days)'}</li>
                </ul>
              </div>
              {/* Col 4: Date/Time */}
              <div className="grid-cell" id="p-dt-2"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 5: Continuation */}
              <div className="grid-cell">
                <strong>Titration Reference (aPTT):</strong>
                <table style={{ width: '100%', fontSize: '8px', borderCollapse: 'collapse', marginTop: '4px' }} border="1">
                  <thead>
                    <tr style={{ background: 'var(--color-paper-2)' }}><th>aPTT</th><th>Action</th><th>Rate</th><th>Check</th></tr>
                  </thead>
                  <tbody>
                    {TITRATION_TABLE.map((row) => (
                      <tr key={row[0]} style={row[0] === '1.5-2.5' ? { background: 'var(--clin-ok-bg)', fontWeight: 'bold' } : undefined}>
                        {row.map((c, i) => <td key={i}>{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="divider"></div>
                ลงชื่อแพทย์ (ward):{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                <br /><br />
                <small style={{ color: 'var(--color-muted)', fontSize: '9px' }}>Generated:{' '}<span id="p-generated">{o ? o.generated : '--'}</span></small>
              </div>
            </div>
            <div className="version-attribution">Version 1.0 · CHEST 2021 Antithrombotic · MNRH ED</div>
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
