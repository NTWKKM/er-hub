import { useCallback, useRef, useState } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment, legacyRadioValue } from './ErNote.jsx';

// syncDisabilityBand: a live GCS edit sets (or, for V = T, clears) the band.
// clearIntubatedBand: on draft load, a V = T draft drops any saved band (no band applies to E+M).
function computeTraumaScores(form, syncDisabilityBand = false, clearIntubatedBand = false) {
  let tetPlan = '— select wound type + history —';
  let tetCopy = 'Tetanus: not assessed';
  let gcsText = '—';
  let gcsCopy = 'GCS: not assessed';

  if (form) {
    const wound = form.querySelector('input[name="tet-wound"]:checked');
    const hist = form.querySelector('input[name="tet-history"]:checked');
    // An older draft's history wording matches no option: keep it visible until the interval is re-selected.
    const legacyHistory = !hist ? legacyRadioValue(form, 'tet-history') : null;
    if (legacyHistory) {
      tetPlan = `Review tetanus history: saved answer "${legacyHistory}" matches no current option — re-select the interval`;
      tetCopy = `Tetanus prophylaxis: review history (saved earlier: ${legacyHistory})`;
    } else if (wound && hist) {
      const isDirty = wound.value === 'dirty / major';
      const doses = hist.value;
      if (doses === '≥3 doses, last <5 yr') tetPlan = 'No Td/TIG needed';
      else if (doses === '≥3 doses, last 5–<10 yr') tetPlan = isDirty ? 'Td/Tdap booster only' : 'No Td/TIG needed';
      else if (doses === '≥3 doses, last ≥10 yr') tetPlan = 'Td/Tdap booster only';
      else if (doses === '<3 doses or unknown') tetPlan = isDirty ? 'Td/Tdap + TIG 250 U IM' : 'Td/Tdap booster only';
      else tetPlan = 'Review tetanus history';
      tetCopy = 'Tetanus prophylaxis: ' + tetPlan;
    }

    const e = form.querySelector('input[name="gcs-e"]:checked');
    const v = form.querySelector('input[name="gcs-v"]:checked');
    const m = form.querySelector('input[name="gcs-m"]:checked');
    // V = T: no band applies to E+M, complete or not, so clear it before the completeness check.
    if (v && v.value === 'T' && (syncDisabilityBand || clearIntubatedBand)) {
      form.querySelectorAll('input[name="trauma-d"]').forEach((r) => { r.checked = false; });
    }
    if (e || v || m) {
      const parts = [];
      if (e) parts.push('E' + e.value);
      if (v) parts.push('V' + v.value);
      if (m) parts.push('M' + m.value);
      if (!e || !v || !m) {
        gcsText = parts.join(' ') + ' (incomplete)';
        gcsCopy = 'GCS: ' + gcsText;
      } else if (v.value === 'T') {
        const emTotal = parseInt(e.value, 10) + parseInt(m.value, 10);
        gcsText = `${parts.join(' ')} (${emTotal}T)`;
        gcsCopy = `GCS: ${gcsText} (intubated)`;
      } else {
        const total = parseInt(e.value, 10) + parseInt(v.value, 10) + parseInt(m.value, 10);
        gcsText = parts.join(' ') + ' = ' + total;
        gcsCopy = 'GCS: ' + gcsText;
        if (syncDisabilityBand) {
          const band = total === 15 ? 'Awake / obeying' : total >= 13 ? 'GCS 13–14' : total >= 9 ? 'GCS 9–12' : 'GCS ≤8';
          form.querySelectorAll('input[name="trauma-d"]').forEach((r) => { r.checked = r.value === band; });
        }
      }
    }
  }
  return { tetPlan, tetCopy, gcsText, gcsCopy };
}

export default function Trauma() {
  const formRef = useRef(null);
  const [scores, setScores] = useState(() => computeTraumaScores(null));
  const recompute = useCallback((reason) => setScores(computeTraumaScores(formRef.current, false, reason === 'load')), []);
  const onFormChange = useCallback((evt) => {
    const syncBand = Boolean(evt?.target && ['gcs-e', 'gcs-v', 'gcs-m'].includes(evt.target.name));
    setScores(computeTraumaScores(formRef.current, syncBand));
  }, []);
  const note = useErNote('trauma', formRef, recompute);
  return (
    <ErNoteFrame template="trauma" title="Trauma — ER NOTE">
      
      <main className="main">
        <form id="er-form" ref={formRef} onChange={onFormChange} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — Trauma</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              กลไกการบาดเจ็บและเหตุการณ์ (Mechanism & Event)
            </h2>
            <div className="field-row">
              <label htmlFor="trauma-mech">กลไกการบาดเจ็บ (Mechanism)</label>
              <select id="trauma-mech">
                <option value="">— select —</option>
                <option>RTA</option>
                <option>Motorcycle</option>
                <option>Pedestrian</option>
                <option>Fall</option>
                <option>Assault</option>
                <option>Penetrating</option>
                <option>Crush</option>
                <option>Other</option>
              </select>
            </div>
            <div className="inline-row">
              <div className="field-row">
                <label htmlFor="trauma-time">เวลาที่บาดเจ็บ (Time of injury)</label>
                <input type="time" id="trauma-time" />
              </div>
              <div className="field-row">
                <label>เข็มขัดนิรภัย/หมวกกันน็อก (Seatbelt / Helmet)</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="trauma-protect" value="Yes" />
                    {' '}Yes
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="trauma-protect" value="No" />
                    {' '}No
                  </label>
                </div>
              </div>
              <div className="field-row">
                <label htmlFor="trauma-extricate">การช่วยออกจากพาหนะ (Extrication)</label>
                <input type="text" id="trauma-extricate" placeholder="time & method" />
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="trauma-scene">ลักษณะสถานที่เกิดเหตุ (Scene description)</label>
              <textarea id="trauma-scene"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              Primary Survey (ATLS 11 — xABCDE)
            </h2>
            <div className="field-row">
              <label>x — Exsanguinating hemorrhage control</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="trauma-x" value="No active external bleeding" />
                  {' '}None
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-x" value="Direct pressure / tourniquet / packing applied" />
                  {' '}Controlled with TXA if needed
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-x" value="Ongoing hemorrhage — massive transfusion protocol" />
                  {' '}Ongoing → MTP
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>A — Airway</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="trauma-a" value="Patent, protecting" />
                  {' '}Patent
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-a" value="Obstruction / requires adjunct" />
                  {' '}Obstructed
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-a" value="Intubated" />
                  {' '}Intubated
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>B — Breathing</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="trauma-b" value="Spontaneous, equal air entry" />
                  {' '}Spontaneous
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-b" value="Tachypnea / shallow" />
                  {' '}Tachypnea / shallow
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-b" value="Flail / pneumothorax / hemothorax" />
                  {' '}Thoracic injury
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-b" value="Ventilated" />
                  {' '}Ventilated
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>C — Circulation</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="trauma-c" value="Stable pulse & BP" />
                  {' '}Stable
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-c" value="Tachycardia" />
                  {' '}Tachycardia
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-c" value="Hypotension / shock" />
                  {' '}Hypotension / shock
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-c" value="In arrest" />
                  {' '}Arrest
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>D — Disability</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="trauma-d" value="Awake / obeying" />
                  {' '}Awake
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-d" value="GCS 13–14" />
                  {' '}GCS 13–14
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-d" value="GCS 9–12" />
                  {' '}GCS 9–12
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-d" value="GCS ≤8" />
                  {' '}GCS ≤8
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>GCS Score (Eye / Verbal / Motor)</label>
              <div className="radio-group" style={{ flexWrap: "wrap", gap: "8px 16px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", marginRight: "4px" }}>E:</span>
                {' '}
                <label>
                  <input type="radio" name="gcs-e" value="4" />
                  {' '}4 Spont
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-e" value="3" />
                  {' '}3 To voice
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-e" value="2" />
                  {' '}2 To pain
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-e" value="1" />
                  {' '}1 None
                </label>
              </div>
              <div className="radio-group" style={{ flexWrap: "wrap", gap: "8px 16px", marginTop: "6px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", marginRight: "4px" }}>V:</span>
                {' '}
                <label>
                  <input type="radio" name="gcs-v" value="5" />
                  {' '}5 Oriented
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-v" value="4" />
                  {' '}4 Confused
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-v" value="3" />
                  {' '}3 Words
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-v" value="2" />
                  {' '}2 Sounds
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-v" value="1" />
                  {' '}1 None
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-v" value="T" />
                  {' '}T Intubated
                </label>
              </div>
              <div className="radio-group" style={{ flexWrap: "wrap", gap: "8px 16px", marginTop: "6px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", marginRight: "4px" }}>M:</span>
                {' '}
                <label>
                  <input type="radio" name="gcs-m" value="6" />
                  {' '}6 Obey
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-m" value="5" />
                  {' '}5 Localize
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-m" value="4" />
                  {' '}4 Withdraw
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-m" value="3" />
                  {' '}3 Flex
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-m" value="2" />
                  {' '}2 Extend
                </label>
                {' '}
                <label>
                  <input type="radio" name="gcs-m" value="1" />
                  {' '}1 None
                </label>
              </div>
              <div className="score-box score-line" id="gcs-line" data-copy={scores.gcsCopy} style={{ marginTop: "8px" }}>
                GCS Total:{' '}
                <span id="gcs-total">{scores.gcsText}</span>
              </div>
            </div>
            <div className="field-row">
              <label>E — Exposure / Environment</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="trauma-e" value="Warm, no hypothermia" />
                  {' '}Warm
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-e" value="Hypothermia <35°C" />
                  {' '}Hypothermia
                </label>
                {' '}
                <label>
                  <input type="radio" name="trauma-e" value="Significant soft tissue injuries" />
                  {' '}Significant soft tissue injury
                </label>
              </div>
            </div>
            <div className="inline-row">
              <div className="field-row">
                <label htmlFor="trauma-rr">RR</label>
                <input type="text" id="trauma-rr" placeholder="/min" />
              </div>
              <div className="field-row">
                <label htmlFor="trauma-spo2">SpO₂</label>
                <input type="text" id="trauma-spo2" placeholder="%" />
              </div>
              <div className="field-row">
                <label htmlFor="trauma-hr">HR</label>
                <input type="text" id="trauma-hr" placeholder="/min" />
              </div>
              <div className="field-row">
                <label htmlFor="trauma-bp">BP</label>
                <input type="text" id="trauma-bp" placeholder="mmHg" />
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              Secondary Survey
            </h2>
            <div className="field-row">
              <label>Head / Neck / C-spine</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="ss-head-normal" />
                  {' '}Normal
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-laceration" />
                  {' '}Scalp laceration
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-cspine" />
                  {' '}C-spine tenderness / collar
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-neuro-deficit" />
                  {' '}Focal neurological deficit
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Chest / Abdomen / Pelvis</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="ss-chest-normal" />
                  {' '}Normal exam
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-chest-injury" />
                  {' '}Chest wall injury / crepitus
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-abd-tender" />
                  {' '}Abdominal tenderness / guarding
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-pelvis" />
                  {' '}Pelvic instability
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Extremities / Neuro</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="ss-ext-normal" />
                  {' '}Normal
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-fracture" />
                  {' '}Deformity / fracture
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-open-fracture" />
                  {' '}Open fracture
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="ss-neuro-periph" />
                  {' '}Peripheral neurovascular deficit
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="trauma-other">Other findings / injuries</label>
              <textarea id="trauma-other"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              Resuscitation & Imaging
            </h2>
            <div id="ix-container-trauma"><Investigation template="trauma" /></div>
            <div className="field-row">
              <label htmlFor="trauma-iv">IV access</label>
              <input type="text" id="trauma-iv" placeholder="2 large-bore IVs" />
            </div>
            <div className="field-row">
              <label htmlFor="trauma-o2">O₂</label>
              <input type="text" id="trauma-o2" placeholder="L/min" />
            </div>
            <div className="field-row">
              <label htmlFor="trauma-fluid">Fluids / blood</label>
              <input type="text" id="trauma-fluid" placeholder="crystalloid / PRBC / FFP / platelet" />
            </div>
            <div id="tx-container-trauma"><Treatment template="trauma" /></div>
            <div className="field-row">
              <label htmlFor="trauma-labs">FAST / Imaging / Labs</label>
              <textarea id="trauma-labs" placeholder="FAST positive / negative; eFAST zones; CT findings"></textarea>
            </div>
            <div className="field-row">
              <label>Damage control resuscitation</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="dc-txa" />
                  {' '}TXA 1 g IV over 10 min (within 3 hr)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="dc-mtp" />
                  {' '}Massive transfusion protocol (1:1:1 PRBC:FFP:Platelet)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="dc-permissive" />
                  {' '}Permissive hypotension
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="dc-rewarm" />
                  {' '}Active rewarming
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="dc-surgery" />
                  {' '}Damage control surgery indicated
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              Tetanus Prophylaxis (CDC 2024)
            </h2>
            <div className="field-row">
              <label>Wound type</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="tet-wound" value="clean minor" />
                  {' '}Clean minor
                </label>
                {' '}
                <label>
                  <input type="radio" name="tet-wound" value="dirty / major" />
                  {' '}Dirty / major / devitalized
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Immunization history</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="tet-history" value="≥3 doses, last <5 yr" />
                  {' '}{"≥3 doses, last <5 yr"}
                </label>
                {' '}
                <label>
                  <input type="radio" name="tet-history" value="≥3 doses, last 5–<10 yr" />
                  {' '}{"≥3 doses, last 5–<10 yr"}
                </label>
                {' '}
                <label>
                  <input type="radio" name="tet-history" value="≥3 doses, last ≥10 yr" />
                  {' '}{"≥3 doses, last ≥10 yr"}
                </label>
                {' '}
                <label>
                  <input type="radio" name="tet-history" value="<3 doses or unknown" />
                  {' '}{"<3 doses / unknown"}
                </label>
              </div>
            </div>
            <div className="score-box score-line" id="tet-line" data-copy={scores.tetCopy}>
              Tetanus prophylaxis:{' '}
              <span id="tet-plan">{scores.tetPlan}</span>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Disposition
            </h2>
            <div className="field-row">
              <label htmlFor="trauma-disp">Decision</label>
              <select id="trauma-disp">
                <option value="">— select —</option>
                <option>OR / damage control surgery</option>
                <option>ICU</option>
                <option>Trauma ward / observation</option>
                <option>Discharge with wound care advice</option>
              </select>
            </div>
            <div className="field-row">
              <label htmlFor="trauma-consult">Consults</label>
              <input type="text" id="trauma-consult" placeholder="Ortho / Neurosurgery / CT surgery" />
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
