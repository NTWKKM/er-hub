import { useEffect, useRef } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment, Narrative } from './ErNote.jsx';
import { mount } from './scripts/sepsis.js';

export default function Sepsis() {
  const formRef = useRef(null);
  useEffect(() => mount(), []);
  const note = useErNote('sepsis', formRef);
  return (
    <ErNoteFrame template="sepsis" title="Sepsis — ER NOTE">
      
      <div className="float-status risk-low" id="sepsis-float-status">
        <div className="fs-label">Sepsis Risk</div>
        <div className="fs-risk" id="fs-risk-text">Low</div>
        <div className="fs-scores">
          <div className="fs-score" id="fs-sirs">
            <span className="fs-score-name">SIRS</span>
            <span className="fs-score-val">0/4</span>
          </div>
          <div className="fs-score" id="fs-news2">
            <span className="fs-score-name">NEWS2</span>
            <span className="fs-score-val">0</span>
          </div>
          <div className="fs-score" id="fs-mews">
            <span className="fs-score-name">MEWS</span>
            <span className="fs-score-val">0</span>
          </div>
        </div>
      </div>
      <main className="main">
        <form id="er-form" ref={formRef} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — Sepsis</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              Vital Signs & Lactate
            </h2>
            <div className="vitals-compact">
              <div className="vit">
                <label htmlFor="sepsis-temp">T° (°C)</label>
                <input type="number" id="sepsis-temp" step="0.1" placeholder="36.5" />
              </div>
              <div className="vit">
                <label htmlFor="sepsis-hr">HR (/min)</label>
                <input type="number" id="sepsis-hr" placeholder="72" />
              </div>
              <div className="vit">
                <label htmlFor="sepsis-rr">RR (/min)</label>
                <input type="number" id="sepsis-rr" placeholder="16" />
              </div>
              <div className="vit">
                <label htmlFor="sepsis-bp">BP (mmHg)</label>
                <input type="text" id="sepsis-bp" placeholder="120/80" />
              </div>
              <div className="vit">
                <label htmlFor="sepsis-spo2">SpO₂ (%)</label>
                <input type="number" id="sepsis-spo2" placeholder="98" />
              </div>
              <div className="vit">
                <label htmlFor="sepsis-lactate">Lactate (mmol/L)</label>
                <input type="number" id="sepsis-lactate" step="0.1" placeholder="1.2" />
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              Screening & Early Warning Scores
            </h2>
            <div className="field-row">
              <label>SIRS criteria</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="sirs-temp" data-pt="1" />
                  {' '}{"Temp >38 or <36"}
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sirs-hr" data-pt="1" />
                  {' '}{"HR >90"}
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sirs-rr" data-pt="1" />
                  {' '}{"RR >20 or PaCO₂ <32"}
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sirs-wbc" data-pt="1" />
                  {' '}{"WBC >12k or <4k or >10% bands"}
                </label>
              </div>
            </div>
            {/* SIRS boxes and NEWS2/MEWS groups the user set by hand (JSON list of ids and group names);
         saved with the draft so ownership is never guessed */}
            {' '}
            <input type="hidden" id="score-manual-ids" defaultValue="" />
            {' '}
            {/* Position of the checked band in each NEWS2/MEWS group: the draft keeps only points, and ≤8 and ≥25 share 3.
         -1 marks a band restored from a draft without positions that the clinician has not yet reviewed. */}
            {' '}
            <input type="hidden" id="score-band-index" defaultValue="" />
            <div className="score-box score-line" id="sirs-line" data-copy="SIRS: 0/4">
              SIRS:{' '}
              <span id="sirs-score">0</span>
              /4
            </div>
            <div className="field-row" style={{ marginTop: "14px" }}>
              <label>NEWS2 — RR (/min)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-rr" value="3" />
                  {' '}≤8
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-rr" value="1" />
                  {' '}9–11
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-rr" value="0" />
                  {' '}12–20
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-rr" value="2" />
                  {' '}21–24
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-rr" value="3" />
                  {' '}≥25
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>NEWS2 — SpO₂ (%)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-spo2" value="3" />
                  {' '}≤91
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-spo2" value="2" />
                  {' '}92–93
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-spo2" value="1" />
                  {' '}94–95
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-spo2" value="0" />
                  {' '}≥96
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>NEWS2 — Air / O₂</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-o2" value="0" />
                  {' '}Room air
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-o2" value="2" />
                  {' '}Supplemental O₂
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>NEWS2 — SBP (mmHg)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-sbp" value="3" />
                  {' '}≤90
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-sbp" value="2" />
                  {' '}91–100
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-sbp" value="1" />
                  {' '}101–110
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-sbp" value="0" />
                  {' '}111–219
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-sbp" value="3" />
                  {' '}≥220
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>NEWS2 — Pulse (/min)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-hr" value="3" />
                  {' '}≤40
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-hr" value="1" />
                  {' '}41–50
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-hr" value="0" />
                  {' '}51–90
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-hr" value="1" />
                  {' '}91–110
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-hr" value="2" />
                  {' '}111–130
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-hr" value="3" />
                  {' '}≥131
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>NEWS2 — Consciousness</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-conscious" value="0" />
                  {' '}Alert
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-conscious" value="3" />
                  {' '}New confusion / CVPU
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>NEWS2 — Temp (°C)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="news2-temp" value="3" />
                  {' '}≤35.0
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-temp" value="1" />
                  {' '}35.1–36.0
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-temp" value="0" />
                  {' '}36.1–38.0
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-temp" value="1" />
                  {' '}38.1–39.0
                </label>
                {' '}
                <label>
                  <input type="radio" name="news2-temp" value="2" />
                  {' '}≥39.1
                </label>
              </div>
            </div>
            <div className="score-box score-line" id="news2-line" data-copy="NEWS2: 0 (low)">
              NEWS2:{' '}
              <span id="news2-score">0</span>
              {' '}—{' '}
              <span id="news2-risk">low</span>
            </div>
            <div className="field-row" style={{ marginTop: "14px" }}>
              <label>MEWS — SBP (mmHg)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="mews-sbp" value="3" />
                  {' '}≤70
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-sbp" value="2" />
                  {' '}71–80
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-sbp" value="1" />
                  {' '}81–100
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-sbp" value="0" />
                  {' '}101–199
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-sbp" value="2" />
                  {' '}≥200
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>MEWS — HR (/min)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="mews-hr" value="2" />
                  {' '}≤40
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-hr" value="1" />
                  {' '}41–50
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-hr" value="0" />
                  {' '}51–100
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-hr" value="1" />
                  {' '}101–110
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-hr" value="2" />
                  {' '}111–129
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-hr" value="3" />
                  {' '}≥130
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>MEWS — RR (/min)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="mews-rr" value="2" />
                  {' '}{"<9"}
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-rr" value="0" />
                  {' '}9–14
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-rr" value="1" />
                  {' '}15–20
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-rr" value="2" />
                  {' '}21–29
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-rr" value="3" />
                  {' '}≥30
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>MEWS — Temp (°C)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="mews-temp" value="2" />
                  {' '}{"<35"}
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-temp" value="0" />
                  {' '}35–38.4
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-temp" value="2" />
                  {' '}≥38.5
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>MEWS — AVPU</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="mews-avpu" value="0" />
                  {' '}Alert
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-avpu" value="1" />
                  {' '}Voice
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-avpu" value="2" />
                  {' '}Pain
                </label>
                {' '}
                <label>
                  <input type="radio" name="mews-avpu" value="3" />
                  {' '}Unresponsive
                </label>
              </div>
            </div>
            <div className="score-box score-line" id="mews-line" data-copy="MEWS: 0 (low)">
              MEWS:{' '}
              <span id="mews-score">0</span>
              {' '}—{' '}
              <span id="mews-risk">low</span>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              ตำแหน่งการติดเชื้อและแหล่ง (Infection & Source)
            </h2>
            <div className="field-row">
              <label>แหล่งที่สงสัยของการติดเชื้อ (Presumed source)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="sepsis-source-type" value="UTI" />
                  {' '}UTI
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="Pneumonia" />
                  {' '}Pneumonia
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="Skin/Soft tissue" />
                  {' '}Skin / Soft tissue
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="Intra-abdominal" />
                  {' '}Intra-abdominal
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="CNS" />
                  {' '}CNS
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="Line/Device-related" />
                  {' '}Line / Device-related
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="Unknown" />
                  {' '}Unknown
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-source-type" value="Other" />
                  {' '}Other
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="sepsis-source-other">ระบุแหล่งอื่นๆ (Other source detail)</label>
              <input type="text" id="sepsis-source-other" placeholder="ระบุถ้าเลือก Other หรือเพิ่มรายละเอียด" />
            </div>
            <div className="field-row">
              <label>ปัจจัยเสี่ยง (Risk factors)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="sepsis-dm" />
                  {' '}DM
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-ckd" />
                  {' '}CKD
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-malignancy" />
                  {' '}Malignancy
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-steroid" />
                  {' '}Steroid / immunosuppressant
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-none-risk" />
                  {' '}None
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              HPI, PMH, allergies, PE
            </h2>
            <div id="narr-container-sepsis"><Narrative template="sepsis" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              Antibiotics & Source Control
            </h2>
            <div className="field-row">
              <label>ABx timing</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="sepsis-abx-timing" value="Septic shock / probable-definite sepsis → within 1h (strong)" />
                  {' '}Shock / probable-definite → 1h
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-abx-timing" value="Possible sepsis, no shock → within 3h if concern persists (conditional)" />
                  {' '}Possible, no shock → 3h
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-abx-timing" value="Low likelihood → defer ABx, monitor closely (conditional)" />
                  {' '}Low likelihood → defer, monitor
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="sepsis-abx">Antibiotic regimen</label>
              <input type="text" id="sepsis-abx" placeholder="e.g. Ceftriaxone 2g IV" />
            </div>
            <div className="field-row">
              <label>Stewardship</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="sepsis-no-anaerobic" />
                  {' '}No anaerobic coverage — no risk factor (Rec 28)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-prolonged-betalactam" />
                  {' '}Prolonged β-lactam infusion after loading dose (Rec 33)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-deescalate" />
                  {' '}De-escalate when pathogen identified (Rec 36)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-no-antifungal" />
                  {' '}No empiric antifungal (Rec 27)
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Fluids, Hemodynamics & Respiratory Support
            </h2>
            <div className="field-row">
              <label>Fluid type</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="sepsis-fluid-type" value="Balanced crystalloid (preferred, Rec 44)" />
                  {' '}Balanced crystalloid (preferred)
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-fluid-type" value="0.9% NS (TBI exception, Rec 44 remark)" />
                  {' '}0.9% NS (TBI exception)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="sepsis-fluid">Fluid volume / rate</label>
              <input type="text" id="sepsis-fluid" placeholder="30 mL/kg first 3h if hypoperfusion (Rec 10)" />
            </div>
            <div className="field-row">
              <label>MAP target</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="sepsis-map-target" value="MAP ≥65 mmHg (Rec 13)" />
                  {' '}MAP ≥65 mmHg
                </label>
                {' '}
                <label>
                  <input type="radio" name="sepsis-map-target" value="MAP 60–65 mmHg, age ≥65 (Rec 14)" />
                  {' '}MAP 60–65 mmHg (age ≥65)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="sepsis-vaso">Vasopressor</label>
              <input type="text" id="sepsis-vaso" placeholder="Norepinephrine first-line (Rec 53)" />
            </div>
            <div className="field-row">
              <label>Adjuncts</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="sepsis-corticosteroid" />
                  {' '}IV corticosteroid — septic shock (Rec 79)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-no-betablocker" />
                  {' '}No beta-blocker given (Rec 64)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="sepsis-fluid-removal" />
                  {' '}Active fluid removal post-acute phase (Rec 89)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Respiratory support</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="resp-hfnc" />
                  {' '}{"HFNC — P/F<200 or SpO₂/FiO₂<235 (Rec 67)"}
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="resp-proning" />
                  {' '}Awake proning trial (Rec 70)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="resp-invasive" />
                  {' '}Invasive ventilation
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">7</span>
              Cultures & Investigations
            </h2>
            <div id="ix-container-sepsis"><Investigation template="sepsis" /></div>
            <div className="field-row">
              <label>Cultures sent</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="culture-blood" />
                  {' '}Blood
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="culture-urine" />
                  {' '}Urine
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="culture-sputum" />
                  {' '}Sputum
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="culture-wound" />
                  {' '}Wound / other
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="culture-before-abx" />
                  {' '}Sent before ABx (Rec 7)
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">8</span>
              Supportive Treatment
            </h2>
            <div id="tx-container-sepsis"><Treatment template="sepsis" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">9</span>
              Post-Sepsis Care & Disposition
            </h2>
            <div className="field-row">
              <label>Post-sepsis care</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="post-transition" />
                  {' '}Transition care program initiated
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="post-handoff" />
                  {' '}Structured handoff completed
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="post-medrec" />
                  {' '}Medication reconciliation
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="post-rehab" />
                  {' '}Rehab referral
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="post-education" />
                  {' '}Patient & family education
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="sepsis-disposition">Disposition</label>
              <select id="sepsis-disposition">
                <option value="">— select —</option>
                <option>ICU</option>
                <option>Ward</option>
                <option>Step-down / HDU</option>
                <option>Discharge with OPD f/u</option>
              </select>
            </div>
            <div className="field-row">
              <label htmlFor="sepsis-fu">F/U</label>
              <input type="text" id="sepsis-fu" />
            </div>
          </div>
        </form>
      </main>
      <div className="action-bar">
        <button type="button" className="btn btn-secondary" id="copy-btn" onClick={note.copyNote}>Copy Note</button>
        {' '}
        <button type="button" className="btn btn-danger" onClick={note.clearNote}>Clear</button>
        {' '}
        <button type="button" className="btn btn-primary" onClick={note.printNote}>Print</button>
      </div>
      <footer className="footer">Maharat Nakhon Ratchasima Hospital · Emergency Department</footer>
      {' '}
      {' '}
    </ErNoteFrame>
  );
}
