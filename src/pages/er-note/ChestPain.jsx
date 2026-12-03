import { useCallback, useRef, useState } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment } from './ErNote.jsx';

const HEART_NAMES = ['heart-history', 'heart-ecg', 'heart-age', 'heart-rf', 'heart-trop'];

function computeHeart(form) {
  let score = 0;
  if (form) {
    HEART_NAMES.forEach((name) => {
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      if (checked) score += parseInt(checked.value, 10) || 0;
    });
  }
  let risk = 'low risk';
  if (score >= 7) risk = 'high risk (consider early invasive strategy)';
  else if (score >= 4) risk = 'moderate risk (observe, serial troponin)';
  const riskClass = score >= 7 ? 'risk-high' : score >= 4 ? 'risk-medium' : 'risk-low';
  return { score, risk, riskClass, copy: `HEART: ${score}/10 (${risk})` };
}

export default function ChestPain() {
  const formRef = useRef(null);
  const [heart, setHeart] = useState(() => computeHeart(null));
  const recompute = useCallback(() => setHeart(computeHeart(formRef.current)), []);
  const note = useErNote('chest-pain', formRef, recompute);
  return (
    <ErNoteFrame template="chest-pain" title="Chest Pain — ER NOTE">
      
      <main className="main">
        <form id="er-form" ref={formRef} onChange={recompute} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — Chest Pain</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              ประวัติอาการเจ็บหน้าอก (Chest Pain HPI)
            </h2>
            <div className="field-row">
              <label htmlFor="chest-onset">การเริ่มและระยะเวลา (Onset & duration)</label>
              <input type="text" id="chest-onset" placeholder="e.g. sudden at rest, 30 min before arrival" />
            </div>
            <div className="field-row">
              <label>ระดับความรุนแรง (Severity 0–10)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="chest-severity" value="0–3" />
                  {' '}Mild 0–3
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-severity" value="4–6" />
                  {' '}Moderate 4–6
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-severity" value="7–10" />
                  {' '}Severe 7–10
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>ลักษณะของอาการ (Character)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="chest-pressure" />
                  {' '}Pressure / squeezing
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-tearing" />
                  {' '}Tearing / ripping
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-pleuritic" />
                  {' '}Pleuritic
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-positional" />
                  {' '}Positional / reproducible
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-burning" />
                  {' '}Burning
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>การกระจายของอาการ (Radiation)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="chest-rad-arm" />
                  {' '}Left arm / jaw
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-rad-back" />
                  {' '}Back
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-rad-shoulder" />
                  {' '}Shoulder
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-rad-none" />
                  {' '}None
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>อาการร่วม (Associated symptoms)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="chest-sweat" />
                  {' '}Diaphoresis
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-nausea" />
                  {' '}Nausea / vomiting
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-dyspnea" />
                  {' '}Dyspnea
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-syncope" />
                  {' '}Syncope / presyncope
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-palpitation" />
                  {' '}Palpitation
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              ปัจจัยเสี่ยงและ ECG (Risk Factors & ECG)
            </h2>
            <div className="field-row">
              <label>ปัจจัยเสี่ยง (Risk factors)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="chest-htn" />
                  {' '}HTN
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-dm" />
                  {' '}DM
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-hld" />
                  {' '}HLD
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-smoke" />
                  {' '}Smoking
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-fam" />
                  {' '}Family history
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="chest-prior" />
                  {' '}Prior CAD / PCI / CABG
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>ECG findings</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="ecg-normal" />
                  {' '}Normal
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ecg-ste" />
                  {' '}ST elevation
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ecg-std" />
                  {' '}ST depression
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ecg-twi" />
                  {' '}T-wave inversion
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ecg-lbbb" />
                  {' '}New LBBB
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ecg-nonspec" />
                  {' '}Non-specific
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Rhythm</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="chest-rhythm" value="Sinus rhythm" />
                  {' '}Sinus rhythm
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-rhythm" value="Atrial fibrillation" />
                  {' '}Atrial fibrillation
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-rhythm" value="Other" />
                  {' '}Other
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="chest-trop-0">0h troponin</label>
              <input type="text" id="chest-trop-0" placeholder="ng/L" />
            </div>
            <div className="field-row">
              <label htmlFor="chest-trop-1">1h / 3h troponin (if serial)</label>
              <input type="text" id="chest-trop-1" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              HEART Score
            </h2>
            <div className="field-row">
              <label>History</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="heart-history" value="0" />
                  {' '}Slightly suspicious (0)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-history" value="1" />
                  {' '}Moderately suspicious (1)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-history" value="2" />
                  {' '}Highly suspicious (2)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>ECG</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="heart-ecg" value="0" />
                  {' '}Normal (0)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-ecg" value="1" />
                  {' '}Non-specific repolarization (1)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-ecg" value="2" />
                  {' '}Significant ST deviation (2)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Age</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="heart-age" value="0" />
                  {' '}{"<45 (0)"}
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-age" value="1" />
                  {' '}45–64 (1)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-age" value="2" />
                  {' '}≥65 (2)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Risk factors</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="heart-rf" value="0" />
                  {' '}None (0)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-rf" value="1" />
                  {' '}1–2 risk factors (1)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-rf" value="2" />
                  {' '}≥3 or prior atherosclerosis (2)
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Troponin</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="heart-trop" value="0" />
                  {' '}≤ normal limit (0)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-trop" value="1" />
                  {' '}1–3× normal (1)
                </label>
                {' '}
                <label>
                  <input type="radio" name="heart-trop" value="2" />
                  {' '}{">3× normal (2)"}
                </label>
              </div>
            </div>
            <div className={`score-box score-line ${heart.riskClass}`} id="heart-line" data-copy={heart.copy}>
              HEART:{' '}
              <span id="heart-score">{heart.score}</span>
              /10 —{' '}
              <span id="heart-risk">{heart.risk}</span>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              ACS Risk Stratification
            </h2>
            <div className="field-row">
              <label>Stratification</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="chest-strata" value="STEMI → activate cath lab" />
                  {' '}STEMI → cath lab
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-strata" value="NSTEMI → risk stratify / consult cards" />
                  {' '}NSTEMI
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-strata" value="Unstable angina" />
                  {' '}Unstable angina
                </label>
                {' '}
                <label>
                  <input type="radio" name="chest-strata" value="Non-ACS chest pain" />
                  {' '}Non-ACS
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Initial management</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="mx-oxygen" />
                  {' '}{"O₂ only if SpO₂ <90%"}
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="mx-asa" />
                  {' '}Aspirin 162–325 mg
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="mx-p2y12" />
                  {' '}P2Y12 loading
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="mx-anticoag" />
                  {' '}Anticoagulation
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="mx-bb" />
                  {' '}Beta-blocker
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="mx-statin" />
                  {' '}High-intensity statin
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="mx-morphine" />
                  {' '}Analgesia
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="chest-meds-detail">Specific P2Y12 / anticoag</label>
              <input type="text" id="chest-meds-detail" placeholder="Ticagrelor 180 mg / Prasugrel 60 mg / Enoxaparin 1 mg/kg" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              Investigations
            </h2>
            <div id="ix-container-chest-pain"><Investigation template="chest-pain" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Treatment
            </h2>
            <div id="tx-container-chest-pain"><Treatment template="chest-pain" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">7</span>
              Disposition
            </h2>
            <div className="field-row">
              <label htmlFor="chest-disp">Decision</label>
              <select id="chest-disp">
                <option value="">— select —</option>
                <option>Cath lab activation</option>
                <option>ICU / CCU</option>
                <option>Obs / serial troponin</option>
                <option>Ward admission</option>
                <option>Discharge with OPD f/u</option>
              </select>
            </div>
            <div className="field-row">
              <label htmlFor="chest-followup">F/U / consult note</label>
              <input type="text" id="chest-followup" />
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
