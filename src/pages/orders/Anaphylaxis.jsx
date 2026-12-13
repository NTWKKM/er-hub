import { useCallback, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ActionBar, useOrderPrint, scrollToResults } from '../../components/ActionBar.jsx';
import { PrintHeader, StickerBox, DateTimeCell } from '../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../lib/useFieldErrors.jsx';
import { orderDateTime, generatedStamp } from '../../lib/format.js';
import { fieldSetter, radioProps } from '../../lib/form.js';
import { ORDER_SHEETS } from './sheets.js';

const PAGE_CSS = `
.checklist-group { margin-bottom: var(--space-sm); }
.treatment-section { background: var(--clin-danger-bg); border: 1px solid var(--clin-danger-edge); padding: var(--space-sm); border-radius: var(--radius-sm); margin-bottom: var(--space-sm); min-width: 0; overflow-wrap: anywhere; }
.treatment-section .flag-label { flex-wrap: wrap; min-width: 0; }
.treatment-section h4 { color: var(--clin-danger); margin-top: 0; margin-bottom: var(--space-xs); border-bottom: 1px solid var(--clin-danger-edge); padding-bottom: var(--space-2xs); }
.dose-highlight { font-weight: bold; color: var(--clin-danger); font-size: 1.1em; background: var(--clin-warn-tint); padding: var(--space-3xs) 6px; border-radius: var(--radius-xs); }
.refractory-link { display: inline-block; background: var(--clin-danger); color: var(--color-on-fill); padding: 6px var(--space-sm); border-radius: var(--radius-xs); text-decoration: none; font-size: 14px; margin-top: var(--space-xs); font-weight: bold; }
.refractory-link:hover { background: var(--clin-danger); }
.beta-blocker-alert { background: var(--clin-warn-tint); padding: var(--space-xs); border-radius: var(--radius-xs); border: 1px solid var(--clin-warn-edge); font-size: 13.5px; margin-top: var(--space-xs); }
`;

/**
 * Adjunct doses. Each adjunct follows one rule:
 * - Chlorpheniramine, hydrocortisone, salbutamol: age band (RCUK: < 6, 6-12, adult from 13 yr —
 *   "adult or child more than 12 years").
 * - Famotidine, dexamethasone, glucagon: weight-based while the patient is a child by the CDC definition
 *   ("a prepubertal patient weighing less than 40 kg"): under 18 and under 40 kg (puberty is not recorded,
 *   so the lower dose), e.g. a 13-year-old of 30 kg gets famotidine 0.25 mg/kg and glucagon 20-30 mcg/kg.
 *   An adult (≥ 18 yr) gets famotidine 20 mg and glucagon 1-5 mg at any weight. With no weight, a child by
 *   age stays weight-based.
 * An unknown age (NaN) gives the adult age-band doses, as the legacy page did.
 * (Weight < 40 kg also caps the IM epinephrine dose and sizes the fluid bolus: those are not adjuncts.)
 */
export function adjunctDoses(age, weight) {
  const ageChild = age < 13;
  const young = age < 6;
  // CDC: a child is a prepubertal patient < 40 kg. Puberty is not recorded, so a patient under 18 and under
  // 40 kg counts as a child; an adult (≥ 18 yr) is never prepubertal and gets the adult dose at any weight.
  const weightChild = (weight < 40 && age < 18) || (!(weight > 0) && ageChild);
  const mg = (perKg, max) => (weight > 0 ? `${Math.min(Math.round(weight * perKg * 10) / 10, max)} mg` : '-- mg');
  const hydrocortisone = ageChild ? `Hydrocortisone ${young ? '50' : '100'} mg IV ช้าๆ` : 'Hydrocortisone 200 mg IV';
  const dexamethasone = weightChild ? `Dexamethasone ${mg(0.6, 8)} IV (0.6 mg/kg)` : 'Dexamethasone 8 mg IV';
  return {
    h1: ageChild ? `Chlorpheniramine ${young ? '2.5' : '5'} mg IV ช้าๆ` : 'Chlorpheniramine 10 mg IV',
    h2: weightChild ? `Famotidine ${mg(0.25, 20)} IV (0.25 mg/kg)` : 'Ranitidine 50 mg IV หรือ Famotidine 20 mg IV',
    steroid: `${hydrocortisone} หรือ ${dexamethasone}`,
    neb: ageChild ? `Salbutamol NB ${young ? '2.5' : '5'} mg` : 'Salbutamol NB 2.5-5 mg',
    glucagon: weightChild
      ? `${weight > 0 ? `${(Math.min(weight * 0.02, 1)).toFixed(2)}-${(Math.min(weight * 0.03, 1)).toFixed(2)}` : '--'} mg IV ช้าๆ ใน 5 นาที (20-30 mcg/kg, max 1 mg)`
      : '1-5 mg IV ช้าๆ ใน 5 นาที',
  };
}

const TRIGGERS = [['Drug', 'ยา (Drug)'], ['Food', 'อาหาร (Food)'], ['Insect Sting', 'แมลงกัดต่อย (Insect Sting)'], ['Unknown', 'ไม่ทราบ (Unknown)']];
const DX = ['Anaphylaxis', 'Anaphylactic Shock', 'Severe Allergic Reaction'];
const INITIAL = {
  hn: '', weight: '', age: '', useTime: true, hxBb: false, hxAcei: false, dx: 'Anaphylaxis',
  triggers: [], ivf: true, h1: false, h2: false, steroid: false, neb: false, glucagon: false,
};

export default function Anaphylaxis() {
  const [f, setF] = useState(INITIAL);
  const [order, setOrder] = useState(null);
  const v = useFieldErrors();

  const wt = parseFloat(f.weight);
  const ageNow = parseFloat(f.age);
  const labels = adjunctDoses(ageNow, wt);
  const labelPeds = ageNow < 13 || wt < 40;

  const generate = useCallback(() => {
    v.clearWarn();
    if (!v.range('weight', f.weight, 10, 200, 'น้ำหนักต้องอยู่ระหว่าง 10-200 kg')) return false;
    if (!v.range('age', f.age, 1, 120, 'อายุต้องอยู่ระหว่าง 1-120 ปี')) return false;
    const weight = parseFloat(f.weight);
    const age = parseFloat(f.age);
    const isPeds = age < 13 || weight < 40; // WAO / RCUK: age 6-12 is in the 0.3 mg group
    // Epinephrine IM 0.01 mg/kg, max 0.3 mg (child) / 0.5 mg (adult), to 2 decimals
    const maxDose = isPeds ? 0.3 : 0.5;
    const epi = Math.round(Math.min(weight * 0.01, maxDose) * 100) / 100;
    const now = new Date();
    setOrder({
      hn: f.hn.trim() || '...', weight, age, isPeds, epi, maxDose, dx: f.dx, hxBb: f.hxBb, hxAcei: f.hxAcei,
      triggers: TRIGGERS.map(([val]) => val).filter((val) => f.triggers.includes(val)),
      dose: adjunctDoses(age, weight),
      ticks: { ivf: f.ivf, h1: f.h1, h2: f.h2, steroid: f.steroid, neb: f.neb, glucagon: f.hxBb && f.glucagon },
      dt: orderDateTime(f.useTime, now), generated: generatedStamp(now),
    });
    // The beta-blocker alert holds the print for a second press (it was a hold selector).
    return { ok: true, hold: f.hxBb };
  }, [f, v]);

  const flow = useOrderPrint(generate);
  const set = fieldSetter(setF, flow.invalidate);
  const setBb = (e) => {
    const on = e.target.checked;
    setF((p) => ({ ...p, hxBb: on, glucagon: on }));
    flow.invalidate();
  };
  const setTrigger = (val) => (e) => {
    const on = e.target.checked;
    setF((p) => ({ ...p, triggers: on ? [...p.triggers, val] : p.triggers.filter((t) => t !== val) }));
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
  const Box = ({ id, children, style, optional }) => {
    const on = !!(o && o.ticks[id]);
    const shown = optional ? on : true;
    return (
      <div id={`p-box-${id}`} className={'fib-order-box' + (on ? ' chosen' : '')} style={{ ...style, display: shown ? 'block' : 'none' }}>
        <span id={`p-chk-${id}`}>{on ? '☑' : '☐'}</span>{' '}{children}
      </div>
    );
  };

  return (
    <PageShell title="Anaphylaxis Standing Order — ED MNRH" barTitle="Anaphylaxis Standing Order" bodyClass="theme-cardiac" sheets={[...ORDER_SHEETS, PAGE_CSS]}>
      <div className="container" id="main-content">
        <div className="form-container">
          {v.warning && <div className="clinical-warning">{v.warning}</div>}
          <form id="ana-form" onSubmit={(e) => { e.preventDefault(); if (flow.submit().ok) scrollToResults(); }}>
            <div className="input-layout">
              {/* Column 1: Patient */}
              <div className="input-column">
                <h3>1. ข้อมูลผู้ป่วย (Patient Data)</h3>
                <div className="inline-input-group">
                  <label htmlFor="hn">HN:</label>{' '}
                  <input type="text" id="hn" required placeholder="กรอก HN" value={f.hn} onChange={set('hn')} />
                </div>
                <div className="inline-input-group">
                  <label htmlFor="weight">น้ำหนัก (BW kg):</label>{' '}
                  <input type="number" id="weight" className={fieldClass(v.errors, 'weight')} step="0.1" min="10" max="200" required placeholder="10-200" value={f.weight} onChange={set('weight')} />
                </div>
                <FieldError message={v.errors.weight} />
                <div className="inline-input-group">
                  <label htmlFor="age">อายุ (Age yr):</label>{' '}
                  <input type="number" id="age" className={fieldClass(v.errors, 'age')} min="1" max="120" required placeholder="1-120" value={f.age} onChange={set('age')} />
                </div>
                <FieldError message={v.errors.age} />
                <div style={{ marginTop: '12px' }}>
                  <label className="flag-label" style={{ fontWeight: 'normal' }}>
                    <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={set('useTime')} />{' '}บันทึกเวลาปัจจุบัน (Use Current Time)
                  </label>
                </div>
                <div style={{ marginTop: '14px', padding: '10px', background: 'var(--color-paper)', borderRadius: '6px' }}>
                  <strong style={{ fontSize: '14.5px', color: 'var(--clin-danger)' }}>Allergy &amp; Med History:</strong>{' '}
                  <label className="flag-label" style={{ marginTop: '6px' }}>
                    <input type="checkbox" id="hx-bb" checked={f.hxBb} onChange={setBb} />{' '}Beta-blocker use{' '}<small>(เพิ่มความเสี่ยงดื้อต่อ Epi, อาจต้องใช้ Glucagon)</small>
                  </label>{' '}
                  <label className="flag-label">
                    <input type="checkbox" id="hx-acei" checked={f.hxAcei} onChange={set('hxAcei')} />{' '}ACEi use{' '}<small>(เพิ่มความเสี่ยงรุนแรง)</small>
                  </label>
                </div>
              </div>
              {/* Column 2: Indication */}
              <div className="input-column">
                <h3>2. การวินิจฉัยและสิ่งกระตุ้น (Diagnosis &amp; Trigger)</h3>
                <div style={{ marginBottom: '12px' }}>
                  {DX.map((d) => (
                    <label key={d} className="flag-label"><input {...radioProps(f, set, 'dx', d, 'ana-dx')} />{' '}{d}</label>
                  ))}
                </div>
                <strong style={{ fontSize: '14.5px' }}>สิ่งกระตุ้น (Suspected Triggers):</strong>
                <div className="checklist-group" style={{ marginTop: '6px' }}>
                  {TRIGGERS.map(([val, label]) => (
                    <label key={val} className="flag-label">
                      <input type="checkbox" className="ana-trigger" value={val} checked={f.triggers.includes(val)} onChange={setTrigger(val)} />{' '}{label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {/* Second Line Meds Selection */}
            <h3>3. เลือกยาเพิ่มเติม (Adjunctive Treatments)</h3>
            <div className="treatment-section" style={{ background: 'var(--color-paper)', borderColor: 'var(--color-rule-soft)' }}>
              <label className="flag-label">
                <input type="checkbox" id="chk-ivf" checked={f.ivf} onChange={set('ivf')} />{' '}
                <strong>IV Fluid Resuscitation:</strong>{' '}0.9% NSS{' '}<span id="lbl-ivf-vol">{labelPeds && wt > 0 ? `${Math.min(Math.round(wt * 20), 1000)} mL (20 mL/kg, max 1000 mL)` : '1000 mL'}</span>{' '}IV rapid (ในเด็ก 20 mL/kg)
              </label>
              <p style={{ margin: '4px 0', fontSize: '13px', color: 'var(--color-muted)' }}>Antihistamine และ Corticosteroid ไม่ใช่การรักษาฉุกเฉินเริ่มต้น เลือกเมื่อให้ Epinephrine และอาการคงที่แล้ว (Corticosteroid: refractory anaphylaxis หรือหอบหืดที่คุมไม่ได้)</p>
              <label className="flag-label">
                <input type="checkbox" id="chk-h1" checked={f.h1} onChange={set('h1')} />{' '}<strong>H1 Antagonist:</strong>{' '}<span id="lbl-h1">{labels.h1}</span>
              </label>{' '}
              <label className="flag-label">
                <input type="checkbox" id="chk-h2" checked={f.h2} onChange={set('h2')} />{' '}<strong>H2 Antagonist:</strong>{' '}<span id="lbl-h2">{labels.h2}</span>
              </label>{' '}
              <label className="flag-label">
                <input type="checkbox" id="chk-steroid" checked={f.steroid} onChange={set('steroid')} />{' '}<strong>Corticosteroid:</strong>{' '}<span id="lbl-steroid">{labels.steroid}</span>
              </label>{' '}
              <label className="flag-label">
                <input type="checkbox" id="chk-neb" checked={f.neb} onChange={set('neb')} />{' '}<strong>Bronchodilator:</strong>{' '}<span id="lbl-neb">{labels.neb}</span>{' '}(ถ้ามี Bronchospasm)
              </label>
              <div id="glucagon-section" className="glucagon-box" style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', display: f.hxBb ? 'block' : 'none' }}>
                <label className="flag-label">
                  <input type="checkbox" id="chk-glucagon" checked={f.glucagon} onChange={set('glucagon')} />{' '}
                  <strong>Glucagon (สำหรับผู้ป่วยใช้ Beta-blocker):</strong>{' '}<span id="lbl-glucagon">{labels.glucagon}</span>
                </label>
              </div>
            </div>
            <div className="treatment-section">
              <h4>Refractory Anaphylaxis</h4>
              <p style={{ margin: '0', fontSize: '13px', color: 'var(--color-muted)' }}>หากให้ Epinephrine IM ไปแล้ว 3 doses (ทุก 5-15 นาที) อาการยังไม่ดีขึ้น พิจารณาให้ Epinephrine IV Infusion</p>
              <a href="#/tools/drip-calculator" target="_blank" rel="noopener" className="refractory-link">คำนวณ Epinephrine IV Drip</a>
            </div>
            <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="reference-card" style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: '8px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
              <details>
                <summary style={{ fontWeight: '700', cursor: 'pointer', color: 'var(--color-ink)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines &amp; Evidence)</span>{' '}
                  <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>EAACI 2024 / WAO 2020 / Cochrane CD007596</span>
                </summary>
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', lineHeight: '1.6' }}>
                  <ul style={{ margin: '0', paddingLeft: '18px' }}>
                    <li><strong>EAACI 2024 / WAO 2020:</strong>{' '}Epinephrine IM (1:1000) 0.01 mg/kg (Adults: 0.5 mg, Children: 0.01 mg/kg max 0.3-0.5 mg) into anterolateral mid-thigh is the{' '}<em>only first-line life-saving medication</em>. Repeat q5-15 min if needed.</li>
                    <li><strong>Steroid &amp; Antihistamine Downgrade:</strong>{' '}Systemic corticosteroids and H1/H2 antihistamines are systematically downgraded to second/third-line. Meta-analyses (Cochrane CD007596) show corticosteroids{' '}<em>do not prevent biphasic anaphylaxis</em>{' '}and must never delay epinephrine or aggressive crystalloid boluses.</li>
                    <li><strong>Beta-Blocker Refractory Anaphylaxis:</strong>{' '}If patient fails to respond to multiple IM epinephrine doses due to beta-blockade, give IV Glucagon 1-5 mg over 5 min (under 18 years and under 40 kg: 20-30 mcg/kg, max 1 mg) followed by infusion 5-15 mcg/min.</li>
                    <li><strong>{'Pediatric adjunct doses (age ≤ 12):'}</strong>{' '}Chlorpheniramine and Hydrocortisone by age band, Salbutamol by age (Resuscitation Council UK table; UK MOD CGO, reviewed Oct 2026). From age 13 (more than 12 years) these three use the adult dose. Famotidine 0.25 mg/kg IV (max 20 mg), Dexamethasone 0.6 mg/kg (max 8 mg) (CHOP Anaphylaxis Pathway) and Glucagon 20-30 mcg/kg (max 1 mg) stay weight-based under 18 years and under 40 kg (CDC: a child is a prepubertal patient under 40 kg); from 40 kg or from 18 years, Famotidine 20 mg and Glucagon 1-5 mg.</li>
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
                <div className="dose-label">Epinephrine 1:1000 IM Dose</div>
                <div className="dose-num" id="screen-epi-dose">{o ? o.epi.toFixed(2) + ' mg' : '-- mg'}</div>
              </div>
            </div>
            <div className="note-pill warn" style={{ display: 'inline-block', marginLeft: '15px', verticalAlign: 'top', marginTop: '5px' }}>ฉีดเข้ากล้ามเนื้อ (IM) ต้นขาด้านนอก (Mid-outer thigh) ทันที</div>
            <div id="screen-bb-alert" className="beta-blocker-alert" style={{ display: o && o.hxBb ? 'block' : 'none' }}>ผู้ป่วยมีประวัติใช้ Beta-blocker: อาจตอบสนองต่อ Epinephrine ลดลง พิจารณาเตรียม Glucagon</div>
          </div>
          <h3>4. ตรวจสอบและพิมพ์ใบสั่งยา</h3>
          <div id="print-area">
            <div id="print-header-target">{o && <PrintHeader />}</div>
            <div className="order-grid-5col">
              <div className="grid-header">Progress note สหสาขาวิชาชีพ</div>
              <div className="grid-header">Date/<br />Time</div>
              <div className="grid-header">Orders for one day</div>
              <div className="grid-header">Date/<br />Time</div>
              <div className="grid-header">Order for Continuation</div>
              {/* Col 1: Progress Note */}
              <div className="grid-cell">
                <strong><span id="p-dx">{o ? o.dx : '--'}</span></strong><br />
                HN:{' '}<span id="p-hn" className="highlight">{o ? o.hn : '--'}</span><br />
                BW:{' '}<strong id="p-weight" className="highlight">{o ? o.weight.toFixed(1) : '--'}</strong>{' '}kg, Age:{' '}<strong id="p-age">{o ? o.age : '--'}</strong>{' '}yr<br />
                <div style={{ marginTop: '6px' }}><strong>Triggers:</strong>{' '}<span id="p-triggers">{o ? (o.triggers.length ? o.triggers.join(', ') : 'Not specified') : '--'}</span></div>
                <div style={{ marginTop: '6px' }}>
                  <strong>History:</strong><br />
                  Beta-blocker:{' '}<span id="p-hx-bb">{o ? (o.hxBb ? 'Yes ⚠️' : 'No') : '--'}</span><br />
                  ACEi:{' '}<span id="p-hx-acei">{o ? (o.hxAcei ? 'Yes ⚠️' : 'No') : '--'}</span>
                </div>
                <div className="divider"></div>
                <strong style={{ color: 'var(--clin-danger)' }}>Epinephrine IM Administration Record</strong><br />
                <small>Repeat q 5-15 min if no improvement</small>
                <ul className="order-list" style={{ marginTop: '4px' }}>
                  <li>☐ Dose 1: _____ น.{' '}<small>BP=___/___</small></li>
                  <li>☐ Dose 2: _____ น.{' '}<small>BP=___/___</small></li>
                  <li>☐ Dose 3: _____ น.{' '}<small>BP=___/___</small></li>
                </ul>
                <div className="divider"></div>
                ลงชื่อแพทย์ประเมิน:{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
              </div>
              {/* Col 2: Date/Time */}
              <div className="grid-cell" id="p-dt-1"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 3: One day orders */}
              <div className="grid-cell">
                <strong style={{ fontSize: '1.1em', color: 'var(--clin-danger)' }}>First-Line Treatment:</strong>
                <div className="fib-order-box chosen" style={{ borderColor: 'var(--clin-danger)', background: 'var(--clin-danger-bg)', marginTop: '4px' }}>
                  ☑{' '}<strong>Epinephrine 1:1000 (1 mg/mL)</strong><br />
                  Dose 0.01 mg/kg ={' '}<span className="dose-highlight"><span id="p-epi-dose">{o ? o.epi.toFixed(2) : '--'}</span>{' '}mg IM</span>{' '}ที่ mid-outer thigh ทันที<br />
                  <small>*(Max dose:{' '}<span id="p-epi-max">{o ? o.maxDose.toFixed(1) : '--'}</span>{' '}mg)*</small><br />
                  - สามารถซ้ำได้ทุก 5-15 นาที หากอาการไม่ดีขึ้น (Max 3 doses ก่อนพิจารณา IV drip)
                </div>
                <div className="divider"></div>
                <strong>Adjunctive Treatments:</strong>
                <Box id="ivf"><strong>0.9% NSS</strong>{' '}<span id="p-ivf-vol">{o && o.ticks.ivf ? (o.isPeds ? `${Math.min(Math.round(o.weight * 20), 1000)} mL` : '1000 mL') : '--'}</span>{' '}IV load rapid</Box>
                <Box id="h1"><strong id="p-h1-dose">{o ? o.dose.h1 : 'Chlorpheniramine 10 mg IV'}</strong></Box>
                <Box id="h2"><strong id="p-h2-dose">{o ? o.dose.h2 : 'Ranitidine 50 mg IV หรือ Famotidine 20 mg IV'}</strong></Box>
                <Box id="steroid"><strong id="p-steroid-dose">{o ? o.dose.steroid : 'Hydrocortisone 200 mg IV หรือ Dexamethasone 8 mg IV'}</strong></Box>
                <Box id="neb" optional><strong id="p-neb-dose">{o ? o.dose.neb : 'Salbutamol NB 2.5 mg'}</strong>{' '}stat</Box>
                <Box id="glucagon" optional style={{ borderColor: 'var(--clin-warn-edge)', background: 'var(--clin-warn-bg)' }}>
                  <strong>Glucagon{' '}<span id="p-glucagon-dose">{o ? o.dose.glucagon : '1-5 mg IV ช้าๆ ใน 5 นาที'}</span></strong>{' '}(เนื่องจากมีประวัติใช้ Beta-blocker)
                </Box>
                <div className="divider"></div>
                <strong>Monitoring &amp; Positioning:</strong>
                <ul className="order-list">
                  <li>☑ Recumbent position with elevated lower extremities</li>
                  <li>☑ Keep O2 sat ≥ 90%</li>
                  <li>☑ Record VS q 15 min for 1st hour, then q 30 min for next 3 hours</li>
                </ul>
              </div>
              {/* Col 4: Date/Time */}
              <div className="grid-cell" id="p-dt-2"><DateTimeCell dt={o?.dt} /></div>
              {/* Col 5: Continuation */}
              <div className="grid-cell">
                <strong>Continuation / Disposition Plan:</strong>
                <ul className="order-list">
                  <li>☐ Observe for at least 4 hours (6 hours if respiratory symptoms, 12-24 hours if severe or high biphasic risk)</li>
                  <li>☐ Consult Medicine / Pediatrician for admission (If refractory or high risk)</li>
                </ul>
                <div className="divider"></div>
                <strong>Discharge Plan (If applicable):</strong>
                <ul className="order-list">
                  <li>☐ Prescription for Epinephrine Auto-injector (EpiPen)</li>
                  <li>☐ Referral to Allergy clinic</li>
                </ul>
                <div style={{ height: '40px' }}></div>
                ลงชื่อแพทย์ (ward):{' '}<span className="dotted-line"></span><br />
                เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                <br /><br />
                <div id="sticker-target" style={{ height: '120px', width: '100%' }}>{o && <StickerBox hn={o.hn} />}</div>
                <small style={{ color: 'var(--color-muted)', fontSize: '9px' }}>
                  Version: 1.0.0 | WAO/EAACI 2024 / ACEP 2024<br />
                  ED MNRH | Generated:{' '}<span id="p-generated">{o ? o.generated : '--'}</span>
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ActionBar onClear={clear} onPrint={flow.onPrint} status={flow.status} ready={flow.ready} />
    </PageShell>
  );
}
