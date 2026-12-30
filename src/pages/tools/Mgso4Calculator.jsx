import { useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { GuidelinesPopover, BottomTipBar, InfoPopoverTrigger } from '../../components/GuidelinesPopover.jsx';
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
.so-grid { display: grid; gap: var(--space-sm); }
.uo-out { font-weight: 700; font-variant-numeric: tabular-nums; }
.ladder > li::before { color: var(--color-error); }
.rate-option { transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out); }
.rate-option.is-active { background: var(--color-accent-soft); border-color: var(--color-accent-edge); }
.mgso4-divider { border-top: var(--rule-hair) solid var(--color-rule-soft); padding-top: var(--space-md); margin-top: var(--space-md); }
.mgso4-head-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-xs); margin-bottom: var(--space-xs); }
.mgso4-ci-bar { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2xs) var(--space-md); }
.mgso4-ci-bar .list { display: flex; flex-wrap: wrap; gap: var(--space-2xs) var(--space-md); padding-left: 0; list-style: none; }
.mgso4-pop-section { display: grid; gap: var(--space-xs); padding-top: var(--space-sm); border-top: var(--rule-hair) solid var(--color-rule-soft); }
.mgso4-pop-section:first-child { border-top: 0; padding-top: 0; }
.mgso4-pop-section h3 { font-size: var(--text-md); margin: 0; color: var(--color-ink); }
@media screen {
  main[data-screen="ob"] .panel { border-top: 3px solid var(--dom-ob-fg); }
  main[data-screen="ob"] #safety-alert-container { background: var(--clin-danger-bg); border: var(--rule-hair) solid var(--clin-danger-edge); border-left: 4px solid var(--clin-danger); }
  main[data-screen="ob"] .load-figure { background: var(--dom-ob-bg); border: var(--rule-hair) solid var(--dom-ob-edge); border-left: 4px solid var(--dom-ob-fg); border-radius: var(--radius-input); padding: var(--space-sm) var(--space-md); }
  main[data-screen="ob"] .load-figure .figure-big { color: var(--dom-ob-fg); }
  main[data-screen="ob"] #rate-2g.is-active { background: var(--dom-ob-bg); border-color: var(--dom-ob-edge); border-left: 4px solid var(--dom-ob-fg); color: var(--dom-ob-fg); }
  main[data-screen="ob"] #rate-2g.is-active .figure-mid { color: var(--dom-ob-fg); }
  main[data-screen="ob"] #rate-1g.is-active { background: var(--clin-warn-bg); border-color: var(--clin-warn-edge); border-left: 4px solid var(--clin-warn); color: var(--clin-warn-dark); }
  main[data-screen="ob"] #rate-1g.is-active .figure-mid { color: var(--clin-warn-dark); }
  main[data-screen="ob"] #antidote-banner-body { background: var(--clin-warn-bg); border: var(--rule-hair) solid var(--clin-warn-edge); border-left: 4px solid var(--clin-warn); }
  main[data-screen="ob"] #antidote-banner-body .callout-title { color: var(--clin-warn-dark); }
}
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
      barTitle="MgSO4 Calculator (Pre-eclampsia/Eclampsia)"
      shortTitle="MgSO4 Calculator"
      bodyClass="tool-screen"
      sheets={[...TOOL_SCREEN_SHEETS, PAGE_CSS]}
    >
          <main className="screen" data-screen="ob">
            {/* Print only: on screen the top bar carries the name and source */}
            <div className="screen-head">
              <h2>Severe preeclampsia: MgSO4 and BP orders</h2>
              <p className="source" id="so-source">MNRH Standing Order 2569, RTCOG CPG OB 69-046 (Update 2569)</p>
            </div>
            {/* Contraindication (concise critical alert) */}
            <section className="callout is-danger mgso4-ci-bar" id="safety-alert-container" aria-labelledby="mg-ci-title">
              <strong id="mg-ci-title" style={{ color: 'var(--color-error)' }}>Myasthenia gravis: ห้ามใช้ MgSO4</strong>
              <ul className="list small" id="alt-med-container">{ALTERNATIVE_ANTICONVULSANTS.map((m) => <li key={m.name}><strong>{m.name}</strong>: {m.dose}</li>)}</ul>
            </section>
            {/* Single-Column Vertical Workbench */}
            <div className="workbench-split">
              {/* Inputs & BP ladder */}
              <div className="workbench-inputs">
                <section className="panel" aria-labelledby="so-inputs-title">
                  <div className="mgso4-head-row">
                    <h2 id="so-inputs-title" style={{ fontSize: 'var(--text-lg)', margin: 0 }}>Parameters & Criteria</h2>
                    <InfoPopoverTrigger
                      targetId="mgso4-guidelines-pop"
                      buttonId="mgso4-guidelines-inline-btn"
                      ariaLabel="Recurrent seizure, serum Mg & protocol reference"
                      title="Recurrent seizure, serum Mg & protocol reference"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="ob-weight">น้ำหนักผู้ป่วย (kg) — เกณฑ์ urine output</label>
                    <input type="number" id="ob-weight" min="30" max="200" step="0.5" inputMode="decimal" placeholder="เช่น 65" value={weight} onChange={(e) => setWeight(e.target.value)} />
                    <span className="field-hint" id="uo-threshold" aria-live="polite">{uo ? <>Notify แพทย์ ถ้า urine &lt; <span className="uo-out">{uo.perHour} mL/h</span> (&lt; <span className="uo-out">{uo.per4h} mL</span> ต่อ 4 ชม.)</> : 'ใส่น้ำหนักเพื่อคำนวณเกณฑ์ Notify แพทย์ (0.5 mL/kg/h)'}</span>
                  </div>
                  <fieldset className="mgso4-divider" style={{ border: "0", margin: "0", marginTop: "var(--space-md)", padding: "var(--space-md) 0 0" }}>
                    <legend className="field-label" style={{ marginBottom: "var(--space-2xs)" }}>ใช้ 1 g/h ถ้ามีข้อใดข้อหนึ่ง</legend>
                    <div id="reduce-criteria">{M.reduceTo1gIf.map((c, i) => <label key={CRIT_IDS[i]} className="check"><input type="checkbox" id={CRIT_IDS[i]} checked={crit[i]} onChange={(e) => { const on = e.target.checked; setCrit((p) => p.map((x, k) => (k === i ? on : x))); }} /> {c}</label>)}</div>
                  </fieldset>
                  <div className="mgso4-divider">
                    <div className="panel-head" style={{ marginBottom: "var(--space-xs)" }}>
                      <h2 id="bp-title">BP ≥ 160/110 mmHg</h2>
                      <span className="meta">สูงต่อเนื่อง ≥ 15 นาที</span>
                    </div>
                    <ol className="steps ladder" id="bp-ladder">{so.bpLadder.map((s) => <li key={s.drug}><div><span className="step-title">{s.drug}</span><p className="step-body">{s.how}, {s.recheck}</p></div></li>)}</ol>
                    <p className="small muted" id="labetalol-ci" style={{ marginTop: "var(--space-xs)" }}><strong>Labetalol ห้ามใช้:</strong> {so.labetalolContraindications}</p>
                  </div>
                </section>
              </div>
              {/* Active MgSO4 orders, monitoring & antidote */}
              <div className="workbench-result">
                <section className="panel" aria-labelledby="so-orders-title">
                  <div className="panel-head">
                    <h2 id="so-orders-title">MgSO4 orders</h2>
                    <span className="meta">NPO, Foley</span>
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
                          <span className="figure-label" id="load-dose-sub">{`in ${L.durationMin} min, ${L.pumpRate_mL_hr} mL/h`}</span>
                        </div>
                        <p className="step-body" id="load-dose-mix">{`${L.drug} + ${L.diluent} (รวม ${L.totalVol_mL} mL)`}</p>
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
                        <p className="small muted" id="maint-actual">{`${M.rate2g_mL_hr} mL/h → ${M.actual2g_g_hr} g/h, ${M.rate1g_mL_hr} mL/h → ${M.actual1g_g_hr} g/h`}</p>
                        <p className="small muted" id="maint-duration">{M.duration}</p>
                      </div>
                    </li>
                    <li>
                      <div>
                        <span className="step-title">ข้างเตียง</span>
                        <p className="step-body" id="bedside-list">{so.bedside.join(', ') + `; ${so.admission[3]}`}</p>
                      </div>
                    </li>
                  </ol>
                  <div className="mgso4-divider">
                    <div className="panel-head" style={{ marginBottom: "var(--space-2xs)" }}>
                      <h2 id="monitor-title">Monitoring</h2>
                      <span className="meta">แจ้งแพทย์เมื่อ</span>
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
                  </div>
                  <div className="callout is-warn" id="antidote-banner-body" style={{ marginTop: "var(--space-md)" }}>
                    <p className="callout-title">สงสัยพิษ MgSO4 — หยุดยา / พิจารณา Antidote</p>
                    <p>DTR หาย, RR &lt; 14/min หรือ urine &lt; 25 mL/h: ให้ <strong>{cg.name} {cg.dose}</strong></p>
                  </div>
                  <div className="print-only" style={{ marginTop: "var(--space-sm)" }}>
                    <div className="callout is-danger small">
                      <p className="callout-title">ห้ามใช้ในครรภ์</p>
                      <p>ACE inhibitors, ARBs, direct renin inhibitors, sodium nitroprusside (fetal renal failure, oligohydramnios)</p>
                    </div>
                    <p className="small muted" style={{ marginTop: "var(--space-xs)" }}>{SERUM_MG_NOTE}</p>
                  </div>
                </section>
              </div>
            </div>
          </main>
          <GuidelinesPopover
            id="mgso4-guidelines-pop"
            title="MgSO4 Standing Order 2569 & Reference"
            subtitle="RTCOG CPG OB 69-046 (Update 2569)"
          >
            <div className="mgso4-pop-section" id="recurrent-details">
              <h3>ชักซ้ำระหว่างได้ MgSO4 (2 g IV)</h3>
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
              <div className="callout is-danger small" id="recurrent-2ndline-note"><p className="callout-title">Second line</p><p>{rec.secondLine}</p></div>
            </div>
            <div className="mgso4-pop-section">
              <h3>Serum Mg & Antidote</h3>
              <p className="small muted">{SERUM_MG_NOTE}</p>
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
              <p className="small" id="antidote-alt"><strong>ทางเลือก:</strong> {cc.name} {cc.dose}, {cc.route} (ห้ามให้ทาง peripheral IV)</p>
            </div>
            <div className="mgso4-pop-section">
              <h3>BP &lt; 160/110: ตารางวัดซ้ำ (รวม 16 ครั้ง)</h3>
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
              <div className="callout is-danger small">
                <p className="callout-title">ห้ามใช้ในครรภ์</p>
                <p>ACE inhibitors, ARBs, direct renin inhibitors, sodium nitroprusside (fetal renal failure, oligohydramnios)</p>
              </div>
            </div>
            <div className="mgso4-pop-section">
              <h3>Second-line antihypertensive infusions</h3>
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
            <div className="mgso4-pop-section">
              <h3>Labs & เกณฑ์วินิจฉัย</h3>
              <ul className="check-list" id="lab-list">{so.labs.map((l) => <li key={l}>{l}</li>)}</ul>
              <div className="so-grid" id="dx-grid-container"><DxCard c={dx.severePreeclampsia} cls="is-danger" /><DxCard c={dx.preeclampsia} cls="" /><DxCard c={dx.eclampsia} cls="is-warn" /></div>
            </div>
            <div className="mgso4-pop-section">
              <h3>IM Pritchard & สูตรอ้างอิงอื่น</h3>
              <p className="small" id="im-regimen-body">{`Loading: 4 g IV (over 5-15 min) + 50% MgSO4 ${im.volPerSide} mL (${im.dosePerSideG} g) deep IM ข้างละ buttock รวม ${im.loadDoseG} g IM, ${im.lidocaineNote}. Maintenance ${im.maintVol} mL (${im.maintDoseG} g) deep IM ${im.maintInterval} สลับข้าง; Cr > 1.0 mg/dL ลด maintenance 50%`}</p>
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
              <div className="small muted" id="textbook-ref-box">{[TEXTBOOK_VARIATIONS.tintinalli, TEXTBOOK_VARIATIONS.rosen, TEXTBOOK_VARIATIONS.goldfrank].map((t) => <p key={t}>{t}</p>)}</div>
              <ul className="list small muted">
                <li>ACOG Practice Bulletin 222 (2020, reaffirmed 2024): Gestational hypertension and preeclampsia. Obstet Gynecol. 2020;135(6):e237-e260.</li>
                <li>Magpie Trial. Lancet 2002;359:1877-1890.</li>
                <li>แนวทางเวชปฏิบัติ RTCOG OB 69-046: การดูแลความดันโลหิตสูงในสตรีตั้งครรภ์ (Update 2569).</li>
              </ul>
            </div>
          </GuidelinesPopover>
          <BottomTipBar targetId="mgso4-guidelines-pop" buttonId="mgso4-guidelines-btn" />
    </PageShell>
  );
}
