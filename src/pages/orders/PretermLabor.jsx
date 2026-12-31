import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { useBlankPrint, BLANK_DATE_TIME } from '../../lib/useBlankPrint.js';
import { orderDateTime, generatedStamp } from '../../lib/format.js';
import { fieldSetter } from '../../lib/form.js';
import { calcVancomycinPretermDose, MNRH_PRETERM_PPROM_SO } from '../../engines/ob-engine.js';
import { ORDER_SHEETS } from './sheets.js';

const PAGE_CSS = `
.ob-alert { padding: 10px 12px; border-radius: 6px; margin-bottom: 10px; font-size: 13px; line-height: 1.45; }
.ob-alert--danger { background: var(--clin-danger-bg); border: 1px solid var(--clin-danger-edge); color: var(--clin-danger); }
.ob-alert--warn { background: var(--clin-warn-tint); border: 1px solid var(--clin-warn-edge); color: var(--clin-warn-dark); }
.ob-hint { font-size: 12.5px; color: var(--color-muted); margin: 3px 0 6px; line-height: 1.38; }
.ob-chk-line { display: flex; align-items: flex-start; gap: 6px; margin: 4px 0; font-size: 13px; cursor: pointer; line-height: 1.35; padding: 2px 6px; border: 1px solid transparent; border-radius: 4px; transition: background-color 120ms ease, border-color 120ms ease; }
.ob-chk-line input { margin-top: 3px; flex-shrink: 0; accent-color: var(--dom-ob-fg); }
.ob-sub-fields { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 6px 22px; align-items: center; font-size: 12.5px; }
.ob-sub-fields input { width: 96px; padding: 3px 6px; }
.ob-sec-box { margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--color-rule-soft); }
.ob-sec-box:first-child { margin-top: 0; padding-top: 0; border-top: none; }
.ob-sec-label { font-weight: 700; font-size: 13px; margin-bottom: 4px; color: var(--color-ink); }
.ob-badge-vanco { display: inline-block; padding: 1px 6px; border-radius: 4px; font-weight: 700; background: var(--color-paper-2); color: var(--color-muted); border: 1px solid var(--color-rule-soft); font-variant-numeric: tabular-nums; }
.ob-badge-vanco--ready { background: var(--dom-ob-bg); color: var(--dom-ob-fg); border-color: var(--dom-ob-edge); }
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
  .ob-sec-label { color: var(--dom-ob-fg); }
  .ob-chk-line:has(input:checked) { background: var(--dom-ob-bg); border-color: var(--dom-ob-edge); box-shadow: inset 3px 0 0 var(--dom-ob-fg); }
}
.pt-so-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10px; line-height: 1.28; margin-top: 5px; }
.pt-so-table th, .pt-so-table td { border: 1px solid #000; padding: 4px 5px; vertical-align: top; word-wrap: break-word; overflow-wrap: anywhere; }
.pt-so-table th { background: #f1f5f9; font-size: 10.5px; text-align: center; font-weight: 700; }
.pt-col-prog { width: 14%; }
.pt-col-date { width: 11%; }
.pt-col-one { width: 51%; }
.pt-col-cont { width: 24%; }
.pt-sec { font-weight: 700; text-decoration: underline; margin: 4px 0 1px; font-size: 10px; }
.pt-sec:first-child { margin-top: 0; }
.pt-item { margin: 1px 0; }
.pt-sub { padding-left: 12px; margin: 0.5px 0; font-size: 9.5px; }
.pt-foot { margin-top: 4px; font-size: 8.5px; color: #334155; display: flex; justify-content: space-between; gap: 10px; }
.pt-sig { margin-top: 6px; text-align: right; font-size: 10px; }
.ob-print-invalid-notice { display: none; }
@media print {
  .ob-alert, .no-print { display: none !important; }
  .print-area { display: block !important; }
  .print-area.ob-print-blocked { display: none !important; }
  .ob-print-invalid-notice { display: block !important; padding: 12mm; font-size: 13px; border: 1px solid #000; }
  .pt-so-table { font-size: 9.2px; line-height: 1.22; }
  .pt-so-table th, .pt-so-table td { padding: 3px 4px; }
  .pt-sub { font-size: 8.7px; }
}
`;

const INITIAL = {
  hn: '',
  weight: '',
  ga: '',
  useTime: true,
  // General & Labs
  cbc: false,
  ua: false,
  rvSwab: false,
  rls: false,
  rlsRate: '',
  efm: false,
  tas: false,
  tvcl: false,
  observeUc: false,
  onPad: false,
  notifyPed: false,
  // Tocolytic: Nifedipine
  nifLoad: false,
  nifMaint: false,
  nifCr: false,
  nifReload: false,
  nifOff: false,
  // Tocolytic: Terbutaline
  terbIv: false,
  terbSc: false,
  terbOff: false,
  // Tocolytic: Indomethacin
  indomethacin: false,
  indoBeforeAfi: '',
  indoBeforeDa: '',
  indoOff: false,
  indoAfterAfi: '',
  indoAfterDa: '',
  // Lung maturity
  dexa: false,
  // GBS prophylaxis
  ampGbs: false,
  cefazolinGbs: false,
  clindaGbs: false,
  vancoGbs: false,
  // PPROM latency
  ppromLatency: false,
  // Neuroprotection
  neuroprotection: false,
  // Continuous Order
  dietRegular: false,
  dietNpo: false,
  recordIo: false,
  triferdine: false,
  caco3: false,
  asa81: false,
};

function fmtInt(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return '______';
  return Number.isInteger(n) ? String(n) : String(Math.round(n));
}

export default function PretermLabor() {
  const [f, setF] = useState(INITIAL);
  const v = useFieldErrors();
  const bp = useBlankPrint(false);

  const vanco = calcVancomycinPretermDose(f.weight);
  const gaNum = f.ga === '' ? null : Number(f.ga);
  const gaValid = gaNum != null && Number.isFinite(gaNum) && gaNum >= 14 && gaNum <= 45;
  const gaGe32 = gaValid && gaNum >= 32;

  const generate = useCallback(() => {
    v.clearWarn();
    if (!v.range('weight', f.weight, 30, 200, 'น้ำหนักต้องอยู่ระหว่าง 30–200 kg')) return false;
    if (f.ga.trim() === '') {
      v.clear('ga');
    } else if (!v.range('ga', f.ga, 14, 45, 'GA ต้องอยู่ระหว่าง 14–45 สัปดาห์')) {
      return false;
    }
    if (!f.rls || f.rlsRate.trim() === '') {
      v.clear('rls-rate');
    } else if (!v.range('rls-rate', f.rlsRate, 0, 500, 'RLS rate ต้องอยู่ระหว่าง 0–500 mL/hr')) {
      return false;
    }
    bp.setBlank(false);
    const warnings = [];
    if (gaGe32 && f.indomethacin) warnings.push('GA ≥ 32 wk กับ Indomethacin');
    if (gaGe32 && f.neuroprotection) warnings.push('GA ≥ 32 wk กับ MgSO4 Neuroprotection');
    if (f.terbSc) warnings.push('Terbutaline SC (10 mL volume สูงผิดปกติสำหรับ SC)');
    if (warnings.length > 0) {
      v.warn(`กรุณาตรวจสอบคำเตือนความปลอดภัย: ${warnings.join(' · ')} — กด Print order อีกครั้งเพื่อยืนยันการพิมพ์`);
      return { ok: true, hold: true };
    }
    return { ok: true, hold: false };
  }, [f.weight, f.ga, f.rls, f.rlsRate, f.indomethacin, f.neuroprotection, f.terbSc, gaGe32, v, bp]);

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
  const rlsNum = f.rlsRate === '' ? null : Number(f.rlsRate);
  const isPrintValid = f.hn.trim() !== ''
    && vanco !== null
    && (f.ga.trim() === '' || gaValid)
    && (!f.rls || f.rlsRate.trim() === '' || (rlsNum !== null && Number.isFinite(rlsNum) && rlsNum >= 0 && rlsNum <= 500));
  const printBlocked = !isBlank && !isPrintValid;
  const now = new Date();
  const dt = isBlank ? null : orderDateTime(f.useTime, now);
  const generated = isBlank ? '' : generatedStamp(now);
  const hnDisplay = isBlank ? '____________________' : (f.hn.trim() || '....................');
  const wtDisplay = isBlank ? '______' : (vanco ? String(Number(f.weight)) : '______');
  const gaDisplay = isBlank ? '____' : (gaValid ? String(gaNum) : '____');
  const rlsDisplay = isBlank ? '____' : (f.rlsRate.trim() || '____');
  const vancoDisplay = isBlank ? '______' : (vanco ? fmtInt(vanco.doseMg) : '______');
  const beforeAfi = isBlank ? '..............' : (f.indoBeforeAfi.trim() || '..............');
  const beforeDa = isBlank ? '..............' : (f.indoBeforeDa.trim() || '..............');
  const afterAfi = isBlank ? '..............' : (f.indoAfterAfi.trim() || '..............');
  const afterDa = isBlank ? '..............' : (f.indoAfterDa.trim() || '..............');

  const chk = (on) => (isBlank ? '☐' : (on ? '☑' : '☐'));

  return (
    <PageShell
      title="Preterm Labor / PPROM Standing Order — ED MNRH"
      barTitle="Preterm Labor / PPROM Standing Order"
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, PAGE_CSS]}
    >
      <div className="container" id="main-content">
        <div className="form-container no-print">
          {v.warning && <div className="clinical-warning" role="alert">{v.warning}</div>}

          {gaGe32 && (f.indomethacin || f.neuroprotection) && (
            <div className="ob-alert ob-alert--danger clinical-warning" role="alert">
              <strong>แจ้งเตือน GA ≥ 32 สัปดาห์ ({gaNum} wk):</strong>
              {f.indomethacin && <div>• {MNRH_PRETERM_PPROM_SO.tocolytics.indomethacin.gaWarning}</div>}
              {f.neuroprotection && <div>• {MNRH_PRETERM_PPROM_SO.neuroprotection.gaWarning}</div>}
            </div>
          )}

          {f.terbSc && (
            <div className="ob-alert ob-alert--warn clinical-warning" role="alert">
              <strong>{MNRH_PRETERM_PPROM_SO.tocolytics.terbutalineSC.safetyWarning}</strong>
            </div>
          )}

          <form
            id="preterm-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (flow.submit().ok) scrollToResults();
            }}
          >
            <div className="input-layout">
              {/* Column 1: Patient + General & Labs */}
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
                <div className="inline-input-group">
                  <label htmlFor="ga">อายุครรภ์ (GA wk):</label>{' '}
                  <input
                    type="number"
                    id="ga"
                    className={fieldClass(v.errors, 'ga')}
                    step="0.1"
                    min="14"
                    max="45"
                    placeholder="เช่น 29"
                    value={f.ga}
                    onChange={edit('ga')}
                  />
                </div>
                <FieldError message={v.errors.ga} />
                <div className="ob-hint">
                  {vanco
                    ? <>Vancomycin 20 mg/kg: <strong>{fmtInt(vanco.doseMg)} mg</strong> IV q 8 hr{vanco.capped ? ` (capped ที่ 2,000 mg จาก ${fmtInt(vanco.rawMg)} mg)` : ''}</>
                    : 'กรอกน้ำหนัก 30–200 kg เพื่อคำนวณ Vancomycin (20 mg/kg, max 2,000 mg)'}
                </div>
                <label className="ob-chk-line">
                  <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={edit('useTime')} />
                  <span>บันทึกเวลาปัจจุบัน (Use Current Time)</span>
                </label>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">2. General &amp; Labs</div>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-cbc" checked={f.cbc} onChange={edit('cbc')} /><span>CBC</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-ua" checked={f.ua} onChange={edit('ua')} /><span>UA</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-rv" checked={f.rvSwab} onChange={edit('rvSwab')} /><span>Rectovaginal swab for C/S</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-rls" checked={f.rls} onChange={edit('rls')} /><span>RLS 1000 mL IV</span></label>
                  {f.rls && (
                    <>
                      <div className="ob-sub-fields">
                        <label htmlFor="rls-rate">Rate (mL/hr):</label>
                        <input
                          type="number"
                          id="rls-rate"
                          className={fieldClass(v.errors, 'rls-rate')}
                          min="0"
                          max="500"
                          placeholder="mL/hr"
                          value={f.rlsRate}
                          onChange={edit('rlsRate')}
                        />
                      </div>
                      <FieldError message={v.errors['rls-rate']} />
                    </>
                  )}
                  <label className="ob-chk-line"><input type="checkbox" id="gen-efm" checked={f.efm} onChange={edit('efm')} /><span>EFM</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-tas" checked={f.tas} onChange={edit('tas')} /><span>TAS</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-tvcl" checked={f.tvcl} onChange={edit('tvcl')} /><span>TVCL</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-uc" checked={f.observeUc} onChange={edit('observeUc')} /><span>Observe UC</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-pad" checked={f.onPad} onChange={edit('onPad')} /><span>On pad observe น้ำเดิน</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gen-ped" checked={f.notifyPed} onChange={edit('notifyPed')} /><span>Notify pediatrician</span></label>
                </div>
              </div>

              {/* Column 2: Tocolytic Drugs */}
              <div className="input-column">
                <h3>3. Tocolytic Drug</h3>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">Nifedipine</div>
                  <label className="ob-chk-line"><input type="checkbox" id="nif-load" checked={f.nifLoad} onChange={edit('nifLoad')} /><span>10 mg oral q 15 min × 4 doses (BP q15m, FHR q1h)</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="nif-maint" checked={f.nifMaint} onChange={edit('nifMaint')} /><span>20 mg oral q 4 hr</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="nif-cr" checked={f.nifCr} onChange={edit('nifCr')} /><span>CR 60 mg oral OD</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="nif-reload" checked={f.nifReload} onChange={edit('nifReload')} /><span>Reloading 10/20 mg oral stat then 20 mg q 30 min (max 3 doses)</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="nif-off" checked={f.nifOff} onChange={edit('nifOff')} /><span>Off nifedipine if no UC in 24 hours</span></label>
                  <div className="ob-hint">Max dose: 40 mg/hr, 160 mg/day · Hold if BP &lt; 90/60, HR &gt; 120</div>
                </div>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">Terbutaline</div>
                  <label className="ob-chk-line">
                    <input type="checkbox" id="terb-iv" checked={f.terbIv} onChange={edit('terbIv')} />
                    <span>IV: 4 amp (2 mg) + 5% D/W 500 mL rate 15 microdrop/min, titrate 15 q 15 min (max <strong>45 microdrop/min</strong>)</span>
                  </label>
                  <label className="ob-chk-line">
                    <input type="checkbox" id="terb-sc" checked={f.terbSc} onChange={edit('terbSc')} />
                    <span>SC: ½ amp (0.25 mg) dilute with sterile water 10 mL SC then ½ amp q 30 min × 4 doses</span>
                  </label>
                  <label className="ob-chk-line"><input type="checkbox" id="terb-off" checked={f.terbOff} onChange={edit('terbOff')} /><span>Off terbutaline</span></label>
                </div>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">Indomethacin (GA &lt; 32 wk)</div>
                  <label className="ob-chk-line">
                    <input type="checkbox" id="indomethacin" checked={f.indomethacin} onChange={edit('indomethacin')} />
                    <span>50 mg oral then 25 mg q 6 hr (max 200 mg/day)</span>
                  </label>
                  <div className="ob-sub-fields">
                    <label htmlFor="indo-before-afi">Before AFI:</label>
                    <input type="text" id="indo-before-afi" placeholder="AFI" value={f.indoBeforeAfi} onChange={edit('indoBeforeAfi')} />
                    <label htmlFor="indo-before-da">DA:</label>
                    <input type="text" id="indo-before-da" placeholder="Ductus" value={f.indoBeforeDa} onChange={edit('indoBeforeDa')} />
                  </div>
                  <label className="ob-chk-line"><input type="checkbox" id="indo-off" checked={f.indoOff} onChange={edit('indoOff')} /><span>Off indomethacin</span></label>
                  <div className="ob-sub-fields">
                    <label htmlFor="indo-after-afi">After AFI:</label>
                    <input type="text" id="indo-after-afi" placeholder="AFI" value={f.indoAfterAfi} onChange={edit('indoAfterAfi')} />
                    <label htmlFor="indo-after-da">DA:</label>
                    <input type="text" id="indo-after-da" placeholder="Ductus" value={f.indoAfterDa} onChange={edit('indoAfterDa')} />
                  </div>
                </div>
              </div>

              {/* Column 3: Lung Maturity, GBS, PPROM, Neuroprotection & Continuous */}
              <div className="input-column">
                <h3>4. Lung Maturity &amp; Antibiotics</h3>
                <div className="ob-sec-box">
                  <div className="ob-sec-label">Lung Maturity</div>
                  <label className="ob-chk-line"><input type="checkbox" id="dexa" checked={f.dexa} onChange={edit('dexa')} /><span>Dexamethasone 6 mg IM q 12 hr × 4 doses</span></label>
                </div>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">GBS Prophylaxis</div>
                  <label className="ob-chk-line"><input type="checkbox" id="gbs-amp" checked={f.ampGbs} onChange={edit('ampGbs')} /><span>Ampicillin 2 g IV stat then 1 g IV q 4 hr</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gbs-cef" checked={f.cefazolinGbs} onChange={edit('cefazolinGbs')} /><span>Cefazolin 2 g IV stat then 1 g q 8 hr</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="gbs-cli" checked={f.clindaGbs} onChange={edit('clindaGbs')} /><span>Clindamycin 900 mg IV q 8 hr</span></label>
                  <label className="ob-chk-line">
                    <input type="checkbox" id="gbs-van" checked={f.vancoGbs} onChange={edit('vancoGbs')} />
                    <span>Vancomycin <span className={'ob-badge-vanco' + (vanco ? ' ob-badge-vanco--ready' : '')}>{vanco ? `${fmtInt(vanco.doseMg)} mg` : '___ mg'}</span> (20 mg/kg) IV q 8 hr (max 2 g)</span>
                  </label>
                </div>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">Prolong Latency Period in PPROM</div>
                  <label className="ob-chk-line">
                    <input type="checkbox" id="pprom-latency" checked={f.ppromLatency} onChange={edit('ppromLatency')} />
                    <span>Ampicillin 2 g IV q 6 hr × 48 hr then Amoxicillin (250) 1×3 oral pc + Erythromycin (250) 1×4 oral pc until 7 days</span>
                  </label>
                </div>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">Neuroprotection (GA &lt; 32 wk)</div>
                  <label className="ob-chk-line">
                    <input type="checkbox" id="neuroprotection" checked={f.neuroprotection} onChange={edit('neuroprotection')} />
                    <span>10% MgSO<sub>4</sub> 4 g + 5% DW 100 mL IV 20 min then 50% MgSO<sub>4</sub> 40 g (80 mL) + 5% DN/2 1000 mL (total 1,080 mL) rate 25 mL/hr (nominal 1 g/hr; actual ~0.93 g/hr)</span>
                  </label>
                </div>

                <div className="ob-sec-box">
                  <div className="ob-sec-label">5. Continuous Order</div>
                  <label className="ob-chk-line"><input type="checkbox" id="diet-reg" checked={f.dietRegular} onChange={edit('dietRegular')} /><span>Regular / DM / Low salt diet</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="diet-npo" checked={f.dietNpo} onChange={edit('dietNpo')} /><span>NPO เว้นยา/ระหว่างมื้อ</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="cont-io" checked={f.recordIo} onChange={edit('recordIo')} /><span>Record I/O</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="cont-tri" checked={f.triferdine} onChange={edit('triferdine')} /><span>Triferdine 1×1 oral pc</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="cont-ca" checked={f.caco3} onChange={edit('caco3')} /><span>CaCO<sub>3</sub> (1000) 1×1 oral pc</span></label>
                  <label className="ob-chk-line"><input type="checkbox" id="cont-asa" checked={f.asa81} onChange={edit('asa81')} /><span>ASA (81) 2×1 oral hs</span></label>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Live A4 4-Column Hospital Printable Standing Order */}
        {printBlocked && (
          <div className="ob-print-invalid-notice" role="status" aria-hidden="true">
            <strong>ยังไม่สามารถพิมพ์ใบสั่งยาได้ (Incomplete / Invalid Order)</strong>
            <p>กรุณากรอก HN, น้ำหนัก (30–200 kg), GA (14–45 สัปดาห์ หากระบุ) และอัตรา RLS (0–500 mL/hr หากเลือก) ให้ครบถ้วนก่อนพิมพ์ หรือกด Blank order เพื่อพิมพ์แบบฟอร์มเปล่า</p>
          </div>
        )}
        <section className={'print-area' + (printBlocked ? ' ob-print-blocked' : '')} id="print-area" aria-label="Printable Preterm Labor / PPROM Standing Order">
          <PrintHeader dept="Emergency / Labor Room" ward="LR" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginTop: '3px' }}>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '12.5px' }}>Standing Order: Preterm Labor / PPROM</div>
              <div style={{ fontSize: '10px' }}>
                BW: <strong>{wtDisplay}</strong> kg | GA: <strong>{gaDisplay}</strong> wk |{' '}
                {isBlank ? BLANK_DATE_TIME : <>Order Date: {dt?.date} {dt?.time}</>}
              </div>
            </div>
            <StickerBox hn={hnDisplay} />
          </div>

          <table className="pt-so-table">
            <thead>
              <tr>
                <th className="pt-col-prog">Progress note</th>
                <th className="pt-col-date">Date</th>
                <th className="pt-col-one">One day order</th>
                <th className="pt-col-cont">Continuous order</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="pt-col-prog">
                  <strong>Preterm Labor / PPROM order</strong>
                  <div style={{ marginTop: '5px', fontSize: '9px' }}>
                    <div>BW: {wtDisplay} kg</div>
                    <div>GA: {gaDisplay} wk</div>
                  </div>
                </td>
                <td className="pt-col-date" style={{ textAlign: 'center' }}>
                  {isBlank ? (
                    <>
                      <div>___/___/___</div>
                      <div style={{ marginTop: '3px' }}>___:___</div>
                    </>
                  ) : (
                    <DateTimeCell dt={dt} />
                  )}
                </td>
                <td className="pt-col-one">
                  <div className="pt-item">{chk(f.cbc)} CBC &nbsp; {chk(f.ua)} UA &nbsp; {chk(f.rvSwab)} Rectovaginal swab for C/S</div>
                  <div className="pt-item">{chk(f.rls)} RLS 1000 mL IV rate <strong>{rlsDisplay}</strong> mL/hr</div>
                  <div className="pt-item">{chk(f.efm)} EFM &nbsp; {chk(f.tas)} TAS &nbsp; {chk(f.tvcl)} TVCL &nbsp; {chk(f.observeUc)} Observe UC</div>
                  <div className="pt-item">{chk(f.onPad)} On pad observe น้ำเดิน &nbsp; {chk(f.notifyPed)} Notify pediatrician</div>

                  <div className="pt-sec">Tocolytic drug</div>
                  <div className="pt-item">{chk(f.nifLoad)} Nifedipine 10 mg oral q 15 min × 4 doses</div>
                  <div className="pt-sub">- Record BP q 15 min, FHR q 1 hr; hold &amp; notify if BP &lt; 90/60 mmHg, HR &gt; 120 bpm</div>
                  <div className="pt-item">{chk(f.nifMaint)} Nifedipine 20 mg oral q 4 hr &nbsp; {chk(f.nifCr)} Nifedipine CR 60 mg oral OD</div>
                  <div className="pt-item">{chk(f.nifReload)} Reloading nifedipine 10/20 mg oral stat then 20 mg oral q 30 min (max 3 doses)</div>
                  <div className="pt-sub">- Record BP q 30 min, FHR q 1 hr; hold &amp; notify if BP &lt; 90/60 mmHg, HR &gt; 120 bpm</div>
                  <div className="pt-item">{chk(f.nifOff)} Off nifedipine if no UC in 24 hours (max dose: 40 mg/hr, 160 mg/day)</div>

                  <div className="pt-item" style={{ marginTop: '3px' }}>
                    {chk(f.terbIv)} Terbutaline 4 amp (2 mg) + 5% D/W 500 mL IV drip rate 15 microdrop/min titrate 15 microdrop q 15 min until no UC (max 45 microdrop/min)
                  </div>
                  <div className="pt-item">
                    {chk(f.terbSc)} Terbutaline ½ amp (0.25 mg) dilute with sterile water 10 mL SC then ½ amp q 30 min × 4 doses
                  </div>
                  <div className="pt-sub">- DTX, Electrolyte; Record BP, PR and FHR q 1 hr; Record I/O; notify if BP &lt; 90/60, HR &gt; 140, FHR &gt; 180</div>
                  <div className="pt-item">{chk(f.terbOff)} Off terbutaline</div>

                  <div className="pt-item" style={{ marginTop: '3px' }}>
                    {chk(f.indomethacin)} Indomethacin 50 mg oral then 25 mg q 6 hr (max dose: 200 mg/day)
                  </div>
                  <div className="pt-sub">- Before: AFI {beforeAfi} / Ductus arteriosus {beforeDa}</div>
                  <div className="pt-item">{chk(f.indoOff)} Off indomethacin</div>
                  <div className="pt-sub">- After: AFI {afterAfi} / Ductus arteriosus {afterDa}</div>

                  <div className="pt-sec">Lung maturity</div>
                  <div className="pt-item">{chk(f.dexa)} Dexamethasone 6 mg IM q 12 hr × 4 doses</div>

                  <div className="pt-sec">GBS prophylaxis</div>
                  <div className="pt-item">{chk(f.ampGbs)} Ampicillin 2 g IV stat then 1 g IV q 4 hr</div>
                  <div className="pt-item">{chk(f.cefazolinGbs)} Cefazolin 2 g IV stat then 1 g q 8 hr</div>
                  <div className="pt-item">{chk(f.clindaGbs)} Clindamycin 900 mg IV q 8 hr</div>
                  <div className="pt-item">{chk(f.vancoGbs)} Vancomycin <strong>{vancoDisplay}</strong> mg (20 mg/kg) IV q 8 hr (max dose: 2 g)</div>

                  <div className="pt-sec">Prolong latency period in PPROM</div>
                  <div className="pt-item">
                    {chk(f.ppromLatency)} Ampicillin 2 g IV q 6 hr × 48 hr then Amoxicillin (250) 1×3 oral pc + Erythromycin (250) 1×4 oral pc until 7 days
                  </div>

                  <div className="pt-sec">Neuroprotection (GA &lt; 32 wk)</div>
                  <div className="pt-item">
                    {chk(f.neuroprotection)} 10% MgSO<sub>4</sub> 4 g + 5% D/W 100 mL IV drip in 20 min then 50% MgSO<sub>4</sub> 40 g (80 mL) + 5% D/N/2 1000 mL (total 1,080 mL) IV rate 25 mL/hr (nominal 1 g/hr; actual ~0.93 g/hr)
                  </div>
                  <div className="pt-sub">- Retain Foley catheter; UO q 1 hr (&lt; 25 mL/hr notify); DTR q 1 hr (&lt; 2+ notify); RR q 1 hr (&lt; 14 /min notify)</div>
                  <div className="pt-sub">- Prepare 10% calcium gluconate 1 g at bedside</div>
                </td>
                <td className="pt-col-cont">
                  <div className="pt-item">{chk(f.dietRegular)} Regular / DM / Low salt diet</div>
                  <div className="pt-item">{chk(f.dietNpo)} NPO เว้นยา/ระหว่างมื้อ</div>
                  <div className="pt-item">- Record V/S</div>
                  <div className="pt-item">{chk(f.recordIo)} Record I/O</div>

                  <div className="pt-sec" style={{ marginTop: '6px' }}>Medication</div>
                  <div className="pt-item">{chk(f.triferdine)} Triferdine 1×1 oral pc</div>
                  <div className="pt-item">{chk(f.caco3)} CaCO<sub>3</sub> (1000) 1×1 oral pc</div>
                  <div className="pt-item">{chk(f.asa81)} ASA (81) 2×1 oral hs</div>
                </td>
              </tr>
            </tbody>
          </table>

          <div className="pt-sig">
            ลงชื่อแพทย์ .................................................. ( ว. ...................... )
          </div>
          <div className="pt-foot">
            <span>{MNRH_PRETERM_PPROM_SO.source} · Audited: Terbutaline max 45 microdrop/min, Amoxicillin</span>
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
