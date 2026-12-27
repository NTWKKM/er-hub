import { useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { TOOL_SCREEN_SHEETS } from './sheets.js';
import {
  MNRH_SEVERE_PE_SO as so, ALTERNATIVE_ANTICONVULSANTS, CALCIUM_ANTIDOTES, calcMgSO4RecurrentBolus,
  BP_SECOND_LINE, BP_PROTOCOLS, DIAGNOSTIC_CRITERIA as dx, SERUM_MG_LEVELS, calcMgSO4IM, calcMgSO4Loading,
  calcMgSO4MaintenanceIV, TEXTBOOK_VARIATIONS,
} from '../../engines/ob-engine.js';

// MgSO4 for severe pre-eclampsia / eclampsia: the MNRH standing order 2569 (RTCOG OB 69-046).
// Every figure comes from ob-engine.js; the page adds the 1 g/h criteria and the urine threshold.

const PAGE_CSS = `
.load-figure { display: grid; gap: var(--space-2xs); }
.so-grid { display: grid; gap: var(--space-md); }
.uo-out { font-weight: 700; font-variant-numeric: tabular-nums; }
.ladder > li::before { color: var(--color-error); }
.rate-option { transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out); }
.rate-option.is-active { background: var(--color-accent-soft); border-color: var(--color-accent-edge); }
@media (prefers-reduced-motion: reduce) { .rate-option { transition: none; } }
`;
const CRIT_IDS = ['crit-bmi', 'crit-cr', 'crit-uo'];
const L = so.loading;
const M = so.maintenance;
const cg = CALCIUM_ANTIDOTES.calciumGluconate;
const cc = CALCIUM_ANTIDOTES.calciumChloride;
const SERUM_MG_NOTE = 'Notify ถ้า serum Mg < 4.8 หรือ > 8.4 mg/dL (ตรวจ q 4 h); RTCOG therapeutic 5–9 mg/dL (4–7 mEq/L)';
const rec = calcMgSO4RecurrentBolus();
const im = calcMgSO4IM();
const ld = calcMgSO4Loading();
const mf = calcMgSO4MaintenanceIV();

function Row({ cells }) {
  return (
    <tr>
      {cells.map((c, i) => {
        const obj = c !== null && typeof c === 'object';
        return <td key={i} className={obj && c.num ? 'num' : undefined}>{obj ? (c.node !== undefined ? c.node : c.text) : c}</td>;
      })}
    </tr>
  );
}

function DxCard({ c, cls }) {
  return (
    <div className={'callout ' + cls}>
      <p className="callout-title">{c.label}</p>
      <ul className="list">{c.criteria.map((x) => <li key={x.text}>{x.text}</li>)}</ul>
      <p className="muted" style={{ marginTop: 'var(--space-2xs)' }}>{c.note}</p>
    </div>
  );
}

// The displayed numbers are the comparison boundary, so they are exact (no rounding to whole mL).
function urineThreshold(raw) {
  const w = parseFloat(raw);
  if (!(w >= 30 && w <= 200)) return null;
  const fmt = (v) => String(Math.round(v * 100) / 100);
  return { perHour: fmt(w * 0.5), per4h: fmt(w * 0.5 * 4) };
}

export default function Mgso4Calculator() {
  const [crit, setCrit] = useState([false, false, false]);
  const [weight, setWeight] = useState('');
  const reduce = crit.some(Boolean);
  const currentG = reduce ? 1 : 2; // the 1.5 g/h step-up only raises a 1 g/h maintenance
  const uo = urineThreshold(weight);

  return (
    <PageShell
      title="MgSO4 Calculator (Pre-eclampsia/Eclampsia) | ED MNRH"
      barTitle="MgSO4 Calculator (Pre-eclampsia/Eclampsia) — MNRH Standing Order 2569, RTCOG CPG OB 69-046 (Update 2569)"
      shortTitle="MgSO4 Calculator"
      bodyClass="tool-screen"
      sheets={[...TOOL_SCREEN_SHEETS, PAGE_CSS]}
    >
          <main className="screen">
            {/* Print only: on screen the top bar carries the name and source */}
            <div className="screen-head">
              <h2>Severe preeclampsia: MgSO4 and BP orders</h2>
              <p className="source" id="so-source">MNRH Standing Order 2569, RTCOG CPG OB 69-046 (Update 2569)</p>
            </div>
            {/* Contraindication */}
            <section className="callout is-danger" id="safety-alert-container" aria-labelledby="mg-ci-title">
              <h2 className="callout-title" id="mg-ci-title">Myasthenia gravis: ห้ามใช้ MgSO4</h2>
              <p>
                แมกนีเซียมยับยั้ง presynaptic acetylcholine release ทำให้เกิด respiratory failure เฉียบพลัน ให้ใช้ anticonvulsant อื่นแทน:
              </p>
              <ul className="list" id="alt-med-container" style={{ marginTop: "var(--space-2xs)" }}>{ALTERNATIVE_ANTICONVULSANTS.map((m) => <li key={m.name}><strong>{m.name}</strong>: {m.dose}</li>)}</ul>
            </section>
            {/* Signature: the standing order sheet */}
            <div className="split-wide">
              <section className="panel" aria-labelledby="so-orders-title">
                <div className="panel-head">
                  <h2 id="so-orders-title">MgSO4 orders</h2>
                  <span className="meta">Admit LR, NPO, retained Foley catheter</span>
                </div>
                <ol className="steps">
                  <li>
                    <div className="load-figure">
                      <span className="step-title">Loading dose</span>
                      <div className="figure-row">
                        <span className="figure-big" id="load-dose-val">
                          4
                          <span className="unit">g IV</span>
                        </span>
                        {' '}
                        <span className="figure-label" id="load-dose-sub">{`in ${L.durationMin} min, pump ${L.pumpRate_mL_hr} mL/h`}</span>
                      </div>
                      <p className="step-body" id="load-dose-mix">{`${L.drug} + ${L.diluent} (รวม ${L.totalVol_mL} mL) IV drip ใน ${L.durationMin} นาที`}</p>
                    </div>
                  </li>
                  <li>
                    <div className="so-grid">
                      <div>
                        <span className="step-title">Maintenance</span>
                        <p className="step-body" id="maint-mix">{`50% MgSO4 ${M.mgso4_g} g (${M.mgso4_50pct_mL} mL) + ${M.diluent}`}</p>
                      </div>
                      <div className="rate-options">
                        <div id="rate-2g" className={'rate-option' + (reduce ? '' : ' is-active')}>
                          <span className="figure-mid" id="rate-2g-val">{`${M.rate2g_mL_hr} mL/h`}</span>
                          {' '}
                          <span className="small" id="rate-2g-lbl">rate 2 g/h</span>
                        </div>
                        <div id="rate-1g" className={'rate-option' + (reduce ? ' is-active' : '')}>
                          <span className="figure-mid" id="rate-1g-val">{`${M.rate1g_mL_hr} mL/h`}</span>
                          {' '}
                          <span className="small" id="rate-1g-lbl">rate 1 g/h</span>
                        </div>
                      </div>
                      <fieldset style={{ border: "0", margin: "0", padding: "0" }}>
                        <legend className="field-label">ใช้ 1 g/h ถ้ามีข้อใดข้อหนึ่ง</legend>
                        <div id="reduce-criteria">{M.reduceTo1gIf.map((c, i) => <label key={CRIT_IDS[i]} className="check"><input type="checkbox" id={CRIT_IDS[i]} checked={crit[i]} onChange={(e) => { const on = e.target.checked; setCrit((p) => p.map((x, k) => (k === i ? on : x))); }} /> {c}</label>)}</div>
                      </fieldset>
                      <p className="small muted" id="maint-actual">{`ปริมาตรจริง ${M.totalVol_mL.toLocaleString('en-US')} mL: ${M.rate2g_mL_hr} mL/h ให้จริง ${M.actual2g_g_hr} g/h, ${M.rate1g_mL_hr} mL/h ให้จริง ${M.actual1g_g_hr} g/h`}</p>
                      <p className="small muted" id="maint-duration">{M.duration}</p>
                    </div>
                  </li>
                  <li>
                    <div>
                      <span className="step-title">เตรียมไว้ข้างเตียง</span>
                      <p className="step-body" id="bedside-list">{so.bedside.join(', ') + `; ${so.admission[3]}`}</p>
                    </div>
                  </li>
                </ol>
              </section>
              <section className="panel" aria-labelledby="monitor-title">
                <div className="panel-head">
                  <h2 id="monitor-title">Monitoring</h2>
                  <span className="meta">แจ้งแพทย์เมื่อ</span>
                </div>
                <div className="field" style={{ marginBottom: "var(--space-sm)" }}>
                  <label htmlFor="ob-weight">น้ำหนักผู้ป่วย (kg) สำหรับเกณฑ์ urine output</label>
                  {' '}
                  <input type="number" id="ob-weight" min="30" max="200" step="0.5" inputMode="decimal" placeholder="เช่น 65" value={weight} onChange={(e) => setWeight(e.target.value)} />
                  {' '}
                  <span className="field-hint" id="uo-threshold" aria-live="polite">{uo ? <>Notify แพทย์ ถ้า urine &lt; <span className="uo-out">{uo.perHour} mL/h</span> (&lt; <span className="uo-out">{uo.per4h} mL</span> ต่อ 4 ชม.)</> : 'ใส่น้ำหนักเพื่อคำนวณเกณฑ์ Notify แพทย์ (0.5 mL/kg/h)'}</span>
                </div>
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">Monitor</th>
                        <th scope="col" className="num">ทุก</th>
                        <th scope="col">Notify ถ้า</th>
                      </tr>
                    </thead>
                    <tbody id="monitor-body">{so.monitoring.map((m) => <Row key={m.what} cells={[m.what, { text: m.every, num: true }, m.what === 'Urine output' ? `Notify แพทย์ (${m.notify})` : m.notify]} />)}</tbody>
                  </table>
                </div>
                <div className="callout is-warn" id="antidote-banner-body" style={{ marginTop: "var(--space-md)" }}><><p className="callout-title">สงสัยพิษ MgSO4 — หยุดยา / พิจารณา Antidote</p><p>DTR หาย, RR &lt; 14/min หรือ urine &lt; 25 mL/h (แยกจากเกณฑ์ Notify &lt; 0.5 mL/kg/h): ให้ <strong>{cg.name} {cg.dose}</strong></p><p className="muted">{SERUM_MG_NOTE}</p></></div>
              </section>
            </div>
            {/* BP control */}
            <section className="panel" aria-labelledby="bp-title">
              <div className="panel-head">
                <h2 id="bp-title">BP ≥ 160/110 mmHg</h2>
                <span className="meta">ให้ยาเมื่อ BP สูงต่อเนื่อง ≥ 15 นาที</span>
              </div>
              <div className="split">
                <div>
                  <ol className="steps ladder" id="bp-ladder">{so.bpLadder.map((s) => <li key={s.drug}><div><span className="step-title">{s.drug}</span><p className="step-body">{s.how}, {s.recheck}</p></div></li>)}</ol>
                  <p className="callout small" id="labetalol-ci" style={{ marginTop: "var(--space-sm)" }}><><strong>Labetalol ห้ามใช้:</strong> {so.labetalolContraindications}</></p>
                </div>
                <div className="so-grid">
                  <details className="disclosure">
                    <summary>
                      {"BP < 160/110: ตารางวัดซ้ำ"}
                      <span className="summary-meta">รวม 16 ครั้ง</span>
                    </summary>
                    <div className="disclosure-body">
                      <div className="table-wrap">
                        <table className="data">
                          <thead>
                            <tr>
                              <th scope="col">ความถี่</th>
                              <th scope="col">จำนวนครั้ง</th>
                            </tr>
                          </thead>
                          <tbody id="bp-schedule">{so.bpControlledSchedule.map((s) => <Row key={s.every} cells={[s.every, { text: `${s.times}`, num: true }]} />)}</tbody>
                        </table>
                      </div>
                    </div>
                  </details>
                  <div className="callout is-danger small">
                    <p className="callout-title">ห้ามใช้ในครรภ์</p>
                    <p>ACE inhibitors, ARBs, direct renin inhibitors, sodium nitroprusside (fetal renal failure, oligohydramnios)</p>
                  </div>
                </div>
              </div>
            </section>
            {/* Recurrent seizure */}
            <details className="disclosure" id="recurrent-details">
              <summary>
                ชักซ้ำระหว่างได้ MgSO4
                <span className="summary-meta">MgSO4 2 g IV</span>
              </summary>
              <div className="disclosure-body">
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">ความเข้มข้น</th>
                        <th scope="col">ปริมาณ</th>
                        <th scope="col">วิธีเตรียม</th>
                      </tr>
                    </thead>
                    <tbody id="recurrent-table-body"><><Row cells={['50%', { text: `${rec.vol50pct} mL`, num: true }, `ดูด 50% ${rec.vol50pct} mL + NSS ${rec.diluentVol} mL ได้ ${rec.vol10pct} mL of 10%`]} /><Row cells={['10%', { text: `${rec.vol10pct} mL`, num: true }, `10% MgSO4 ${rec.vol10pct} mL slow IV push`]} /></></tbody>
                  </table>
                </div>
                <p className="small" id="recurrent-stepup">{currentG === rec.infusionStepUpFromG_hr ? `${rec.rateNote}; ${rec.infusionStepUp}` : rec.rateNote}</p>
                <div className="callout is-danger small" id="recurrent-2ndline-note"><><p className="callout-title">Second line</p><p>{rec.secondLine}</p></></div>
              </div>
            </details>
            {/* Second-line BP infusions */}
            <details className="disclosure">
              <summary>
                Second-line antihypertensive infusions
                <span className="summary-meta">Nicardipine, labetalol, hydralazine</span>
              </summary>
              <div className="disclosure-body">
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">ยา</th>
                        <th scope="col">วิธีผสม</th>
                        <th scope="col">Rate</th>
                        <th scope="col">Max</th>
                      </tr>
                    </thead>
                    <tbody id="bp-second-line">{BP_SECOND_LINE.map((d) => <Row key={d.name} cells={[{ node: <strong>{d.name}</strong> }, d.mix, d.rate, { text: d.max, num: true }]} />)}</tbody>
                  </table>
                </div>
                <h3>First-line ทางเลือก (RTCOG)</h3>
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">ยา</th>
                        <th scope="col">Dose escalation</th>
                        <th scope="col">Max total</th>
                        <th scope="col">ข้อระวัง</th>
                      </tr>
                    </thead>
                    <tbody id="bp-table-body">{['labetalol', 'hydralazine', 'nifedipine'].map((k) => { const p = BP_PROTOCOLS[k]; return <Row key={k} cells={[{ node: <strong>{p.name}</strong> }, { node: p.steps.map((x, i) => <span key={i}>{i > 0 && <br />}{x}</span>) }, { text: p.maxTotal, num: true }, p.contraindications]} />; })}</tbody>
                  </table>
                </div>
              </div>
            </details>
            {/* Labs and criteria */}
            <details className="disclosure">
              <summary>
                Labs และเกณฑ์วินิจฉัย
                <span className="summary-meta">Severe features</span>
              </summary>
              <div className="disclosure-body">
                <div>
                  <h3 style={{ marginBottom: "var(--space-xs)" }}>Lab orders</h3>
                  <ul className="check-list" id="lab-list">{so.labs.map((l) => <li key={l}>{l}</li>)}</ul>
                </div>
                <div className="split" id="dx-grid-container"><><DxCard c={dx.severePreeclampsia} cls="is-danger" /><div className="so-grid"><DxCard c={dx.preeclampsia} cls="" /><DxCard c={dx.eclampsia} cls="is-warn" /></div></></div>
              </div>
            </details>
            {/* Serum Mg */}
            <details className="disclosure">
              <summary>
                ระดับ serum Mg และ antidote
                <span className="summary-meta">แนวทาง 2569</span>
              </summary>
              <div className="disclosure-body">
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr>
                        <th scope="col">Effect</th>
                        <th scope="col">mg/dL</th>
                        <th scope="col">mEq/L</th>
                        <th scope="col">mmol/L</th>
                      </tr>
                    </thead>
                    <tbody id="mg-level-body">{SERUM_MG_LEVELS.map((l) => <Row key={l.effect} cells={[l.effect, { text: l.mgdl, num: true }, { text: l.meql, num: true }, { text: l.mmoll, num: true }]} />)}</tbody>
                  </table>
                </div>
                <p className="small" id="antidote-alt"><><strong>ทางเลือก:</strong> {cc.name} {cc.dose}, {cc.route} (ห้ามให้ทาง peripheral IV)</></p>
              </div>
            </details>
            {/* Legacy reference */}
            <details className="disclosure no-print">
              <summary>
                Reference: สูตรอื่น, IM Pritchard, textbook
                <span className="summary-meta">ไม่ใช่ order หลัก</span>
              </summary>
              <div className="disclosure-body">
                <div>
                  <h3 style={{ marginBottom: "var(--space-xs)" }}>IM Pritchard (กรณีไม่มี infusion pump หรือ refer)</h3>
                  <p className="small" id="im-regimen-body">{`Loading: 4 g IV (over 5-15 min) + 50% MgSO4 ${im.volPerSide} mL (${im.dosePerSideG} g) deep IM ข้างละ buttock รวม ${im.loadDoseG} g IM, ${im.lidocaineNote}. Maintenance ${im.maintVol} mL (${im.maintDoseG} g) deep IM ${im.maintInterval} สลับข้าง; Cr > 1.0 mg/dL ลด maintenance 50%`}</p>
                </div>
                <div>
                  <h3 style={{ marginBottom: "var(--space-xs)" }}>Loading 4 g: วิธีเตรียมอื่น</h3>
                  <div className="table-wrap">
                    <table className="data">
                      <thead>
                        <tr>
                          <th scope="col">ความเข้มข้น</th>
                          <th scope="col">ปริมาณ</th>
                          <th scope="col">วิธีเตรียม</th>
                          <th scope="col">Pump rate</th>
                        </tr>
                      </thead>
                      <tbody id="loading-table-body"><><Row cells={['50%', { text: `${ld.vol50pct} mL`, num: true }, `50% ${ld.vol50pct} mL + sterile water/NSS ${ld.diluentVol} mL ได้ ${ld.vol10pct} mL of 10%`, { text: `${ld.pumpRateRange.min}–${ld.pumpRateRange.max} mL/h`, num: true }]} /><Row cells={['IV bag', { text: `${ld.vol50pct} mL`, num: true }, `50% ${ld.vol50pct} mL ใน D5W หรือ NSS ${ld.ivBagOption.diluentVol} mL (รวม ${ld.ivBagOption.totalVol} mL)`, { text: `${ld.ivBagOption.pumpRateRange.min}–${ld.ivBagOption.pumpRateRange.max} mL/h`, num: true }]} /></></tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <h3 style={{ marginBottom: "var(--space-xs)" }}>Maintenance: สูตรอื่น</h3>
                  <div className="table-wrap">
                    <table className="data">
                      <thead>
                        <tr>
                          <th scope="col">สูตร</th>
                          <th scope="col">ผสม</th>
                          <th scope="col">1 g/h</th>
                          <th scope="col">2 g/h</th>
                        </tr>
                      </thead>
                      <tbody id="formula-body">{['formulaA', 'formulaB', 'formulaC'].map((k) => { const fm = mf[k]; return <Row key={k} cells={[fm.label, `50% ${fm.mgso4_50pct_mL} mL (${fm.mgso4_g} g) ใน ${fm.diluent}`, { text: `${fm.rate1g} mL/h`, num: true }, { text: `${fm.rate2g} mL/h`, num: true }]} />; })}</tbody>
                    </table>
                  </div>
                </div>
                <div className="small muted" id="textbook-ref-box">{[TEXTBOOK_VARIATIONS.tintinalli, TEXTBOOK_VARIATIONS.rosen, TEXTBOOK_VARIATIONS.goldfrank].map((t) => <p key={t}>{t}</p>)}</div>
                <ul className="list small muted">
                  <li>
                    ACOG Practice Bulletin 222 (2020, reaffirmed 2024): Gestational hypertension and preeclampsia. Obstet Gynecol. 2020;135(6):e237-e260.
                  </li>
                  <li>Magpie Trial. Lancet 2002;359:1877-1890.</li>
                  <li>แนวทางเวชปฏิบัติ RTCOG OB 69-046: การดูแลความดันโลหิตสูงในสตรีตั้งครรภ์ (Update 2569).</li>
                </ul>
              </div>
            </details>
          </main>
          {' '}
          {' '}
          {' '}
    </PageShell>
  );
}
