import { useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './rsi-checklist.css?inline';

// RSI checklist: SOAP-ME, equipment sizes, ventilator start and weight-based drug doses.

const INITIAL = { weight: '70', age: '35', height: '170', sex: 'M', indication: 'Respiratory Failure', induction: 'Ketamine', paralytic: 'Succinylcholine', fentanyl: false, lidocaine: false, atropinePremed: false, atropineBrady: false };

function DrugCard({ title, formula, dose, unit, conc, concUnit, maxDose, minDose, warning = '' }) {
  let actual = dose;
  let cls = 'drug-card';
  let warn = warning;
  if (minDose && actual < minDose) {
    actual = minDose;
    warn = `Minimum dose ${minDose} ${unit} applied. ` + warn;
  }
  if (maxDose && actual > maxDose) {
    actual = maxDose;
    cls += ' warning';
    warn = `Max dose capped at ${maxDose} ${unit}. ` + warn;
  }
  // One decimal rounds a small child's dose by up to half; use two below 1
  const fmt = (n) => n.toFixed(n < 1 ? 2 : 1);
  return (
    <div className={cls}>
      <div className="drug-title">{title}</div>
      <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Formula: {formula} | Conc: {conc} {concUnit}</div>
      <div className="drug-calc">{fmt(actual)} {unit} &rarr; Draw <span style={{ textDecoration: 'underline' }}>{fmt(actual / conc)} mL</span></div>
      {warn && <div style={{ fontSize: '12px', color: 'var(--clin-urgent)' }}>{warn}</div>}
    </div>
  );
}

function drugs(f, w) {
  const induction = {
    Ketamine: <DrugCard title="Ketamine" formula="1.5 mg/kg" dose={w * 1.5} unit="mg" conc={50} concUnit="mg/mL" />,
    Etomidate: <DrugCard title="Etomidate" formula="0.3 mg/kg" dose={w * 0.3} unit="mg" conc={2} concUnit="mg/mL" />,
    Midazolam: <DrugCard title="Midazolam" formula="0.2 mg/kg (0.1-0.3)" dose={w * 0.2} unit="mg" conc={5} concUnit="mg/mL" />,
  }[f.induction] || null;
  const paralytic = {
    Succinylcholine: <DrugCard title="Succinylcholine" formula="1.5 mg/kg" dose={w * 1.5} unit="mg" conc={20} concUnit="mg/mL" warning="CI: HyperK, crush/burn >24h, neuromuscular dz" />,
    Rocuronium: <DrugCard title="Rocuronium" formula="1.2 mg/kg" dose={w * 1.2} unit="mg" conc={10} concUnit="mg/mL" warning="Reversal: Sugammadex 16 mg/kg" />,
  }[f.paralytic] || null;
  const pre = (
    <>
      {f.fentanyl && <div className="flex-col"><DrugCard title="Fentanyl" formula="1 mcg/kg" dose={w * 1} unit="mcg" conc={50} concUnit="mcg/mL" /></div>}
      {f.lidocaine && <div className="flex-col"><DrugCard title="Lidocaine" formula="1.5 mg/kg" dose={w * 1.5} unit="mg" conc={20} concUnit="mg/mL" maxDose={100} /></div>}
      {f.atropinePremed && <div className="flex-col"><DrugCard title="Atropine (intubation premedication)" formula="0.02 mg/kg" dose={w * 0.02} unit="mg" conc={0.6} concUnit="mg/mL" maxDose={0.5} warning="Premedication: no 0.1 mg minimum (PALS 2015+)" /></div>}
      {f.atropineBrady && <div className="flex-col"><DrugCard title="Atropine (bradycardia treatment)" formula="0.02 mg/kg, min 0.1 mg" dose={w * 0.02} unit="mg" conc={0.6} concUnit="mg/mL" minDose={0.1} maxDose={0.5} warning="Bradycardia with cardiopulmonary compromise from increased vagal tone or primary AV block: 0.1 mg minimum, may repeat once" /></div>}
    </>
  );
  return { induction, paralytic, pre };
}

export function rsiView(f) {
  // Age 0 is an infant and a blank field is unknown: neither may become a 70 kg adult.
  const weight = parseFloat(f.weight);
  const age = parseFloat(f.age);
  const height = parseFloat(f.height);
  const missing = [weight > 0 || 'น้ำหนัก', age >= 0 || 'อายุ', height > 0 || 'ส่วนสูง'].filter((m) => m !== true);
  if (missing.length > 0) {
    const msg = <em>กรุณาใส่{missing.join(', ')}</em>;
    if (weight > 0) return { eq: msg, vent: msg, ...drugs(f, weight) };
    return { eq: msg, vent: msg, induction: msg, paralytic: msg, pre: msg };
  }
  const isPediatric = age < 15;
  let ettSize;
  let ettDepth;
  let blade;
  if (isPediatric) {
    ettSize = age < 1 ? 3 : age < 2 ? 3.5 : Math.round(((age / 4) + 3.5) * 2) / 2; // cuffed, PALS rounded to 0.5 mm
    ettDepth = ettSize * 3;
    blade = age < 1 ? 'Miller 1' : age < 4 ? 'Mac 2 / Miller 2' : 'Mac 2-3';
  } else {
    ettSize = f.sex === 'M' ? '7.5 - 8.0' : '7.0 - 7.5';
    ettDepth = '21 - 23';
    blade = 'Mac 3 - 4';
  }
  const lma = weight < 5 ? '1' : weight < 10 ? '1.5' : weight < 20 ? '2' : weight < 30 ? '2.5' : weight < 50 ? '3' : weight < 70 ? '4' : '5';
  const suction = Math.round(parseFloat(ettSize.toString().split(' ')[0]) * 2);
  const fmt1 = (x) => (typeof x === 'number' ? x.toFixed(1) : x);
  const eq = (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
      <div><strong>ETT Size:</strong> {fmt1(ettSize)} cuffed</div>
      <div><strong>ETT Depth:</strong> {fmt1(ettDepth)} cm at lip</div>
      <div><strong>Blade:</strong> {blade}</div>
      <div><strong>LMA Size:</strong> {lma}</div>
      <div><strong>Suction Catheter:</strong> {suction} Fr</div>
    </div>
  );
  const inches = height / 2.54;
  const devine = f.sex === 'M' ? 50 + 2.3 * (inches - 60) : 45.5 + 2.3 * (inches - 60);
  // Tidal volume goes by predicted body weight, never actual weight (except an infant, ventilated by its weight).
  // Every child ≥ 1 yr keeps one pediatric method, Traub-Kichen (2.396 × e^(0.01863 × height)), at any height:
  // switching to the adult Devine formula at 152 cm would make the weight jump (~41 → ~50 kg at the boundary).
  let ibw;
  let weightLabel = 'Ideal Body Weight (IBW)';
  if (!isPediatric) ibw = devine;
  else if (age < 1) { ibw = weight; weightLabel = 'Weight used (infant: actual weight)'; }
  else { ibw = 2.396 * Math.exp(0.01863 * height); weightLabel = 'Predicted body weight (Traub-Kichen, by height)'; }
  // Devine reaches <= 0 kg at ~97 cm (M) / ~102 cm (F): an IBW under 1 kg is a height error.
  if (!(ibw >= 1) && !(isPediatric && age < 1)) {
    return { eq, vent: <em>IBW คำนวณไม่ได้จากส่วนสูง {height} cm กรุณาตรวจสอบส่วนสูง</em>, ...drugs(f, weight) };
  }
  const rrRange = !isPediatric ? '14-16' : age < 1 ? '25-35' : age < 6 ? '20-25' : age < 12 ? '16-20' : '14-16';
  const vent = (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
      <div><strong>{weightLabel}:</strong> {ibw.toFixed(1)} kg</div>
      <div><strong>Tidal Volume (6-8 mL/kg{isPediatric && age < 1 ? '' : ' IBW'}):</strong> {Math.round(ibw * 6)} - {Math.round(ibw * 8)} mL</div>
      <div><strong>Suggested Settings:</strong> Mode AC/VC, RR {rrRange}, FiO2 100%, PEEP 5</div>
    </div>
  );
  return { eq, vent, ...drugs(f, weight) };
}

export default function RsiChecklist() {
  const [f, setF] = useState(INITIAL);
  const set = (k) => (e) => { const t = e.target; const v = t.type === 'checkbox' ? t.checked : t.value; setF((p) => ({ ...p, [k]: v })); };
  const r = rsiView(f);
  const copyDrugs = () => {
    let out = 'RSI Medications:\n';
    document.querySelectorAll('.drug-card').forEach((card) => {
      out += `- ${card.querySelector('.drug-title').textContent}: ${card.querySelector('.drug-calc').textContent.replace('→', '->')}\n`;
    });
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    navigator.clipboard.writeText(out).then(() => window.alert('Copied to clipboard!')).catch(() => {});
  };

  return (
    <PageShell title="RSI Checklist — ED MNRH" barTitle="RSI Checklist" bodyClass="theme-neutral" lang="en" sheets={[...BASE_SHEETS, pageCss]}>
          <div className="container">
            <div className="form-container">
              <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
                <h2 className="print-heading">RSI Checklist & Calculator</h2>
                <button className="no-print" onClick={() => window.print()} style={{ padding: "8px 16px", background: "var(--color-ink-2)", color: "var(--color-on-fill)", border: "none", borderRadius: "4px", cursor: "pointer" }}>Print</button>
              </div>
              {/* Patient Input Section */}
              <div className="section-card">
                <h3>1. Patient Information (ข้อมูลผู้ป่วย)</h3>
                <div className="flex-row">
                  <div className="flex-col">
                    <label>
                      Weight (น้ำหนัก):{' '}
                      <input type="number" id="weight" min="3" max="250" className="form-control" style={{ width: "80px", display: "inline-block" }} value={f.weight} onChange={set('weight')} />
                      {' '}kg
                    </label>
                  </div>
                  <div className="flex-col">
                    <label>
                      Age (อายุ):{' '}
                      <input type="number" id="age" min="0" max="120" className="form-control" style={{ width: "80px", display: "inline-block" }} value={f.age} onChange={set('age')} />
                      {' '}yrs
                    </label>
                  </div>
                  <div className="flex-col">
                    <label>
                      Height (ส่วนสูง):{' '}
                      <input type="number" id="height" min="30" max="250" className="form-control" style={{ width: "80px", display: "inline-block" }} value={f.height} onChange={set('height')} />
                      {' '}cm
                    </label>
                  </div>
                  <div className="flex-col">
                    <label>
                      Sex (เพศ):
                      <select id="sex" className="form-control" style={{ width: "100px", display: "inline-block" }} value={f.sex} onChange={set('sex')}>
                        <option value="M">Male (ชาย)</option>
                        <option value="F">Female (หญิง)</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div style={{ marginTop: "15px" }}>
                  <label>Indication (ข้อบ่งชี้):</label>
                  <div className="flex-row" style={{ gap: "15px", marginTop: "5px" }}>
                    <label>
                      <input type="radio" name="indication" defaultValue="Respiratory Failure" defaultChecked />
                      {' '}Respiratory Failure
                    </label>
                    {' '}
                    <label>
                      <input type="radio" name="indication" defaultValue="Decreased LOC" />
                      {' '}Decreased LOC
                    </label>
                    {' '}
                    <label>
                      <input type="radio" name="indication" defaultValue="Airway Protection" />
                      {' '}Airway Protection
                    </label>
                    {' '}
                    <label>
                      <input type="radio" name="indication" defaultValue="Status Epilepticus" />
                      {' '}Status Epilepticus
                    </label>
                    {' '}
                    <label>
                      <input type="radio" name="indication" defaultValue="Other" />
                      {' '}Other
                    </label>
                  </div>
                </div>
              </div>
              <div className="grid-2">
                {/* Equipment Sizes */}
                <div className="section-card">
                  <h3>2. Equipment Sizes (ขนาดอุปกรณ์)</h3>
                  <div className="result-box" id="eq-results">{r.eq}</div>
                </div>
                {/* IBW & Vent */}
                <div className="section-card">
                  <h3>3. Ventilator Prep (ตั้งค่าเครื่องช่วยหายใจ)</h3>
                  <div className="result-box" id="vent-results">{r.vent}</div>
                </div>
              </div>
              {/* Drug Calculator */}
              <div className="section-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h3>4. RSI Drugs (ยาที่ใช้)</h3>
                  <button id="copy-drugs" className="copy-btn" onClick={copyDrugs}>Copy Drugs</button>
                </div>
                <div className="grid-2">
                  <div>
                    <h4>Induction Agent (เลือก 1 ชนิด)</h4>
                    <div className="radio-group">
                      <label>
                        <input type="radio" name="induction" value="Ketamine" checked={f.induction === 'Ketamine'} onChange={set('induction')} />
                        {' '}Ketamine 1.5 mg/kg (50 mg/mL) - Hemodynamically unstable
                      </label>
                      {' '}
                      <label>
                        <input type="radio" name="induction" value="Etomidate" checked={f.induction === 'Etomidate'} onChange={set('induction')} />
                        {' '}Etomidate 0.3 mg/kg (2 mg/mL) - Hemodynamically stable
                      </label>
                      {' '}
                      <label>
                        <input type="radio" name="induction" value="Midazolam" checked={f.induction === 'Midazolam'} onChange={set('induction')} />
                        {' '}Midazolam 0.1-0.3 mg/kg (5 mg/mL) - Backup
                      </label>
                    </div>
                    <div id="induction-card">{r.induction}</div>
                  </div>
                  <div>
                    <h4>Paralytic Agent (เลือก 1 ชนิด)</h4>
                    <div className="radio-group">
                      <label>
                        <input type="radio" name="paralytic" value="Succinylcholine" checked={f.paralytic === 'Succinylcholine'} onChange={set('paralytic')} />
                        {' '}Succinylcholine 1.5 mg/kg (20 mg/mL) - Onset 45-60s
                      </label>
                      {' '}
                      <label>
                        <input type="radio" name="paralytic" value="Rocuronium" checked={f.paralytic === 'Rocuronium'} onChange={set('paralytic')} />
                        {' '}Rocuronium 1.2 mg/kg (10 mg/mL) - Onset 60-90s
                      </label>
                    </div>
                    <div id="paralytic-card">{r.paralytic}</div>
                  </div>
                </div>
                <div style={{ marginTop: "15px" }}>
                  <h4>Pre-treatment (Optional)</h4>
                  <div className="flex-row">
                    <label>
                      <input type="checkbox" id="pre-fentanyl" defaultValue="Fentanyl" checked={f.fentanyl} onChange={set('fentanyl')} />
                      {' '}Fentanyl 1-3 mcg/kg (Elevated ICP / Reactive airway)
                    </label>
                    {' '}
                    <label>
                      <input type="checkbox" id="pre-lidocaine" defaultValue="Lidocaine" checked={f.lidocaine} onChange={set('lidocaine')} />
                      {' '}Lidocaine 1.5 mg/kg (Elevated ICP)
                    </label>
                    {' '}
                    <label>
                      <input type="checkbox" id="pre-atropine" defaultValue="Atropine" checked={f.atropinePremed} onChange={set('atropinePremed')} />
                      {' '}Atropine 0.02 mg/kg — intubation premedication (no minimum)
                    </label>
                    {' '}
                    <label>
                      <input type="checkbox" id="atropine-brady" defaultValue="Atropine" checked={f.atropineBrady} onChange={set('atropineBrady')} />
                      {' '}Atropine 0.02 mg/kg — pediatric bradycardia treatment (min 0.1 mg)
                    </label>
                  </div>
                  <div id="pretreatment-cards" className="flex-row" style={{ marginTop: "10px" }}>{r.pre}</div>
                </div>
              </div>
              {/* SOAP-ME */}
              <div className="section-card">
                <h3>5. SOAP-ME Pre-Intubation Checklist</h3>
                <div className="grid-2">
                  <div className="checklist-group">
                    <h4>S - Suction</h4>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Yankauer ready
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Wall suction tested
                    </label>
                  </div>
                  <div className="checklist-group">
                    <h4>O - Oxygen</h4>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Preoxygenation (NRB 15L/min or BVM or HFNC)
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Apneic oxygenation NC 15L/min
                    </label>
                  </div>
                  <div className="checklist-group">
                    <h4>A - Airway</h4>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}ETT size selected
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Backup ETT (0.5 smaller)
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Stylet/Bougie
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Laryngoscope (Mac/Miller) + video laryngoscope
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Supraglottic airway (LMA) backup
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Surgical airway kit
                    </label>
                  </div>
                  <div className="checklist-group">
                    <h4>P - Pharmacy/Positioning</h4>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Drugs drawn up
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Patient positioned (sniffing position / ramped if obese)
                    </label>
                  </div>
                  <div className="checklist-group">
                    <h4>M - Monitoring</h4>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Pulse oximetry
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Capnography/EtCO2 ready
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Cardiac monitor
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}BP cuff
                    </label>
                  </div>
                  <div className="checklist-group">
                    <h4>E - Equipment</h4>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}BVM connected to O2
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Ventilator settings prepared
                    </label>
                  </div>
                </div>
              </div>
              {/* Post-Intubation */}
              <div className="section-card">
                <h3>6. Post-Intubation Checklist</h3>
                <div className="grid-2">
                  <div>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Tube confirmation: Bilateral breath sounds, EtCO2 waveform
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}CXR ordered
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Tube secured
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}OG/NG tube placed
                    </label>
                  </div>
                  <div>
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Ventilator connected & functioning
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Sedation initiated{' '}
                      <a href="#/orders/sedation" target="_blank" rel="noopener">(Link to Sedation Order)</a>
                    </label>
                    {' '}
                    <label className="checkbox-item">
                      <input type="checkbox" />
                      {' '}Arterial line / Central line if indicated
                    </label>
                  </div>
                </div>
              </div>
              {/* Clinical Evidence & Guidelines Drawer */}
              <div className="reference-card" style={{ marginTop: "16px", padding: "14px 18px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "12.5px", color: "var(--color-muted)" }}>
                <details>
                  <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (RSI Clinical Guidelines & Evidence)</span>
                    {' '}
                    <span style={{ fontSize: "11px", color: "var(--color-muted)" }}>DAS 2024 / Society for Airway Management / PALS</span>
                  </summary>
                  <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
                    <ul style={{ margin: "0", paddingLeft: "18px" }}>
                      <li>
                        <strong>Difficult Airway Society (DAS) & SAM Guidelines (2024):</strong>
                        {' '}Plan A (Direct/Video Laryngoscopy + Bougie), Plan B (SGA/LMA rescue), Plan C (Facemask ventilation), Plan D (eFONA / Front-of-neck surgical cricothyroidotomy).
                      </li>
                      <li>
                        <strong>Induction Agent Selection:</strong>
                        {' '}Ketamine 1.5-2 mg/kg IV (preferred in shock/bronchospasm); Etomidate 0.3 mg/kg IV (hemodynamically neutral); Propofol 1.5-2.5 mg/kg IV (caution in hypotension).
                      </li>
                      <li>
                        <strong>Paralytic Agent Selection:</strong>
                        {' '}{"Rocuronium 1.2 mg/kg IV (dose for rapid onset ≤60s; preferred in hyperkalemia, denervation/burns >24h, or crush injury; Sugammadex antidote 16 mg/kg); Succinylcholine 1.5-2 mg/kg IV (rapid onset 45s; contraindicated in malignant hyperthermia or hyperkalemia risk)."}
                      </li>
                      <li>
                        <strong>Apneic Oxygenation:</strong>
                        {' '}15 L/min via nasal cannula during laryngoscopy significantly prolongs safe apnea time without desaturation.
                      </li>
                    </ul>
                  </div>
                </details>
              </div>
            </div>
          </div>
          {' '}
          {' '}
    </PageShell>
  );
}
