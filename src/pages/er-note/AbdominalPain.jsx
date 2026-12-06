import { useCallback, useRef, useState } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment } from './ErNote.jsx';

const ALV_IDS = ['alv-migratory', 'alv-anorexia', 'alv-nausea', 'alv-tenderness', 'alv-rebound', 'alv-elevated-wbc', 'alv-left-shift', 'alv-fever'];
const AIR_NAMES = ['air-vomit', 'air-rlq', 'air-rebound', 'air-temp', 'air-wbc', 'air-pmn', 'air-crp'];

function computeAbdScores(form) {
  let alv = 0;
  let air = 0;
  if (form) {
    ALV_IDS.forEach((id) => {
      const el = form.querySelector(`#${id}`);
      if (el && el.checked) alv += parseInt(el.getAttribute('data-pt') || '1', 10);
    });
    AIR_NAMES.forEach((name) => {
      const el = form.querySelector(`input[name="${name}"]:checked`);
      if (el) air += parseInt(el.value, 10) || 0;
    });
  }
  const alvRisk = alv >= 7 ? 'high probability (surgical consult)' : alv >= 5 ? 'intermediate (imaging)' : 'unlikely';
  const alvClass = alv >= 7 ? 'risk-high' : alv >= 5 ? 'risk-medium' : 'risk-low';
  const airRisk = air >= 9 ? 'high risk (imaging / surgical consult)' : air >= 5 ? 'intermediate risk' : 'low risk';
  const airClass = air >= 9 ? 'risk-high' : air >= 5 ? 'risk-medium' : 'risk-low';
  return {
    alv: { score: alv, risk: alvRisk, riskClass: alvClass, copy: `Alvarado: ${alv}/10 (${alvRisk})` },
    air: { score: air, risk: airRisk, riskClass: airClass, copy: `AIR: ${air}/12 (${airRisk})` },
  };
}

export default function AbdominalPain() {
  const formRef = useRef(null);
  const [scores, setScores] = useState(() => computeAbdScores(null));
  const recompute = useCallback(() => setScores(computeAbdScores(formRef.current)), []);
  const note = useErNote('abdominal-pain', formRef, recompute);
  return (
    <ErNoteFrame template="abdominal-pain" title="Abdominal Pain — ER NOTE">
      
      <main className="main">
        <form id="er-form" ref={formRef} onChange={recompute} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — Abdominal Pain</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              ประวัติอาการปวด (Pain History)
            </h2>
            <div className="field-row">
              <label htmlFor="abdo-onset">การเริ่มและความก้าวหน้า (Onset & progression)</label>
              <input type="text" id="abdo-onset" placeholder="sudden vs gradual, constant vs colicky" />
            </div>
            <div className="field-row">
              <label>ตำแหน่ง (Location)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="abdo-location" value="RUQ" />
                  {' '}RUQ
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="LUQ" />
                  {' '}LUQ
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="RLQ" />
                  {' '}RLQ
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="LLQ" />
                  {' '}LLQ
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="Epigastric" />
                  {' '}Epigastric
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="Periumbilical" />
                  {' '}Periumbilical
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="Suprapubic" />
                  {' '}Suprapubic
                </label>
                {' '}
                <label>
                  <input type="radio" name="abdo-location" value="Diffuse" />
                  {' '}Diffuse
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>ลักษณะของอาการ (Character)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="abdo-colicky" />
                  {' '}Colicky / cramping
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-burning" />
                  {' '}Burning
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-constant" />
                  {' '}Constant
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-sharp" />
                  {' '}Sharp / stabbing
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-pleuritic" />
                  {' '}Pleuritic / worse on inspiration
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>การกระจายของอาการ (Radiation)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="abdo-back" />
                  {' '}Back
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-shoulder" />
                  {' '}Shoulder
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-groin" />
                  {' '}Groin
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-none" />
                  {' '}None
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>อาการร่วม (Associated symptoms)</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="abdo-vomit" />
                  {' '}Vomiting
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-fever" />
                  {' '}Fever
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-constipation" />
                  {' '}Constipation
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-diarrhea" />
                  {' '}Diarrhea
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-hematemesis" />
                  {' '}Hematemesis / melena
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-dysuria" />
                  {' '}Dysuria / frequency
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abdo-anorexia" />
                  {' '}Anorexia
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              ประวัติการผ่าตัดและสูตินรีเวช (Past Surgery & Gynae)
            </h2>
            <div className="field-row">
              <label htmlFor="abdo-surgery">ประวัติการผ่าตัดช่องท้อง (Prior abdominal surgery)</label>
              <textarea id="abdo-surgery" placeholder="appendectomy, cholecystectomy, caesarean"></textarea>
            </div>
            <div className="inline-row">
              <div className="field-row">
                <label htmlFor="abdo-lmp">ประจำเดือนครั้งสุดท้าย (LMP)</label>
                <input type="text" id="abdo-lmp" />
              </div>
              <div className="field-row">
                <label htmlFor="abdo-hcg">การตรวจการตั้งครรภ์ (Pregnancy test)</label>
                <select id="abdo-hcg">
                  <option value="">— select —</option>
                  <option>Negative</option>
                  <option>Positive</option>
                  <option>Not done</option>
                </select>
              </div>
              <div className="field-row">
                <label htmlFor="abdo-gynae">ประวัติสูตินรีเวช (Gynae history)</label>
                <input type="text" id="abdo-gynae" />
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              Physical Exam
            </h2>
            <div className="field-row">
              <label htmlFor="abdo-general">General appearance</label>
              <input type="text" id="abdo-general" placeholder="well / toxic / distended" />
            </div>
            <div className="field-row">
              <label>Abdomen</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="exam-soft" />
                  {' '}Soft, non-tender
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-local" />
                  {' '}Localized tenderness
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-guard" />
                  {' '}Guarding / rigidity
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-rebound" />
                  {' '}Rebound tenderness
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-mass" />
                  {' '}Palpable mass
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-hernia" />
                  {' '}Hernia
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-bowel" />
                  {' '}Abnormal bowel sounds
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="exam-distended" />
                  {' '}Distended
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="abdo-rectal">Rectal / pelvic</label>
              <input type="text" id="abdo-rectal" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              Alvarado Score (Appendicitis)
            </h2>
            <div className="field-row">
              <label>Symptoms / signs</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="alv-migratory" data-pt="1" />
                  {' '}Migratory RLQ pain (1)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-anorexia" data-pt="1" />
                  {' '}Anorexia (1)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-nausea" data-pt="1" />
                  {' '}Nausea / vomiting (1)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-tenderness" data-pt="2" />
                  {' '}RLQ tenderness (2)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-rebound" data-pt="1" />
                  {' '}Rebound tenderness (1)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-elevated-wbc" data-pt="2" />
                  {' '}Elevated WBC &gt; 10,000/µL (&gt; 10 × 10⁹/L) (2)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-left-shift" data-pt="1" />
                  {' '}Left shift PMN &gt; 75% (1)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="alv-fever" data-pt="1" />
                  {' '}Fever ≥ 37.3°C (1)
                </label>
              </div>
            </div>
            <div className={`score-box score-line ${scores.alv.riskClass}`} id="alvarado-line" data-copy={scores.alv.copy}>
              Alvarado:{' '}
              <span id="alvarado-score">{scores.alv.score}</span>
              /10 —{' '}
              <span id="alvarado-risk">{scores.alv.risk}</span>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              AIR Score — Andersson Appendicitis Inflammatory Response (12-point)
            </h2>
            <div className="inline-row">
              <div className="field-row">
                <label>Vomiting</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-vomit" value="0" />
                    {' '}No (0)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-vomit" value="1" />
                    {' '}Yes (1)
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label>Pain in RLQ</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-rlq" value="0" />
                    {' '}No (0)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-rlq" value="1" />
                    {' '}Yes (1)
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label>Rebound tenderness / muscular defence</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-rebound" value="0" />
                    {' '}None (0)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-rebound" value="1" />
                    {' '}Light (1)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-rebound" value="2" />
                    {' '}Medium (2)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-rebound" value="3" />
                    {' '}Strong (3)
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label>Body temperature</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-temp" value="0" />
                    {' '}{"<38.5°C (0)"}
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-temp" value="1" />
                    {' '}≥38.5°C (1)
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label>WBC (×10⁹/L)</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-wbc" value="0" />
                    {' '}{"<10.0 (0)"}
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-wbc" value="1" />
                    {' '}10.0–14.9 (1)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-wbc" value="2" />
                    {' '}≥15.0 (2)
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label>Polymorphonuclear leucocytes (%)</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-pmn" value="0" />
                    {' '}{"<70% (0)"}
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-pmn" value="1" />
                    {' '}70–84% (1)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-pmn" value="2" />
                    {' '}≥85% (2)
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label>CRP (mg/L)</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="air-crp" value="0" />
                    {' '}{"<10 (0)"}
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-crp" value="1" />
                    {' '}10–49 (1)
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="air-crp" value="2" />
                    {' '}≥50 (2)
                  </label>
                </div>
              </div>
            </div>
            <div className={`score-box score-line ${scores.air.riskClass}`} id="air-line" data-copy={scores.air.copy}>
              AIR:{' '}
              <span id="air-score">{scores.air.score}</span>
              /12 —{' '}
              <span id="air-risk">{scores.air.risk}</span>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Investigations
            </h2>
            <div id="ix-container-abdominal-pain"><Investigation template="abdominal-pain" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">7</span>
              Treatment
            </h2>
            <div id="tx-container-abdominal-pain"><Treatment template="abdominal-pain" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">8</span>
              Plan & Disposition
            </h2>
            <div className="field-row">
              <label htmlFor="abdo-dx">Working diagnosis</label>
              <input type="text" id="abdo-dx" />
            </div>
            <div className="field-row">
              <label htmlFor="abdo-plan">Plan</label>
              <textarea id="abdo-plan"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">9</span>
              Disposition
            </h2>
            <div className="field-row">
              <label htmlFor="abdo-disp">Decision</label>
              <select id="abdo-disp">
                <option value="">— select —</option>
                <option>OR / surgical consult</option>
                <option>Admit / obs</option>
                <option>Discharge with surgical f/u</option>
                <option>Discharge with GP f/u</option>
              </select>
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
