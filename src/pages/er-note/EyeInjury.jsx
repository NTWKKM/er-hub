import { useEffect, useRef } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment } from './ErNote.jsx';

export default function EyeInjury() {
  const formRef = useRef(null);
  const note = useErNote('eye-injury', formRef);
  return (
    <ErNoteFrame template="eye-injury" title="Eye Injury — ER NOTE">
      
      <main className="main">
        <form id="er-form" ref={formRef} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — Eye Injury</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              กลไกและประวัติ (Mechanism & History)
            </h2>
            <div className="field-row">
              <label>กลไกการบาดเจ็บ (Mechanism)</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="eye-mech" value="Foreign body / dust" />
                  {' '}Foreign body / dust
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-mech" value="Blunt trauma" />
                  {' '}Blunt trauma
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-mech" value="Penetrating / laceration" />
                  {' '}Penetrating / laceration
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-mech" value="Chemical splash" />
                  {' '}Chemical splash
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-mech" value="Flash / UV burn" />
                  {' '}Flash / UV burn
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-mech" value="Other" />
                  {' '}Other
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="eye-chemical">สารเคมี (ถ้ามี) (Chemical agent)</label>
              <input type="text" id="eye-chemical" />
            </div>
            <div className="inline-row">
              <div className="field-row">
                <label htmlFor="eye-time">เวลาตั้งแต่บาดเจ็บ (Time since injury)</label>
                <input type="text" id="eye-time" />
              </div>
              <div className="field-row">
                <label htmlFor="eye-protection">อุปกรณ์ป้องกันดวงตา (Eye protection)</label>
                <input type="text" id="eye-protection" />
              </div>
            </div>
            <div className="field-row">
              <label>ดวงตาที่ได้รับผลกระทบ (Affected eye(s))</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="eye-right" />
                  {' '}Right
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="eye-left" />
                  {' '}Left
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="eye-both" />
                  {' '}Bilateral
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              Visual Acuity
            </h2>
            <div className="inline-row">
              <div className="field-row">
                <label htmlFor="eye-va-r">Right eye</label>
                <input type="text" id="eye-va-r" placeholder="6/60, CF, HM, LP, NLP" />
              </div>
              <div className="field-row">
                <label htmlFor="eye-va-l">Left eye</label>
                <input type="text" id="eye-va-l" placeholder="6/6" />
              </div>
              <div className="field-row">
                <label>Pinhole improvement</label>
                <div className="radio-group">
                  <label>
                    <input type="radio" name="eye-pinhole" value="Yes" />
                    {' '}Yes
                  </label>
                  {' '}
                  <label>
                    <input type="radio" name="eye-pinhole" value="No" />
                    {' '}No
                  </label>
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              External Eye Examination
            </h2>
            <div className="field-row">
              <label>Lids / adnexa</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="lid-normal" />
                  {' '}Normal
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="lid-laceration" />
                  {' '}Laceration
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="lid-edema" />
                  {' '}Edema / ecchymosis
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="lid-everted" />
                  {' '}Everted for FB search
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Conjunctiva / Sclera</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="conj-normal" />
                  {' '}Normal
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="conj-injection" />
                  {' '}Injection
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="conj-chemosis" />
                  {' '}Chemosis
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="conj-subconj" />
                  {' '}Subconjunctival hemorrhage
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Cornea</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="cornea-clear" />
                  {' '}Clear
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="cornea-abrasion" />
                  {' '}Abrasion (fluorescein positive)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="cornea-fb" />
                  {' '}Foreign body
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="cornea-laceration" />
                  {' '}Laceration / Seidel positive
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="cornea-edema" />
                  {' '}Edema / haze
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Anterior chamber</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="eye-ac" value="Normal" />
                  {' '}Normal
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-ac" value="Shallow" />
                  {' '}Shallow
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-ac" value="Hyphema" />
                  {' '}Hyphema
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-ac" value="Hypopyon" />
                  {' '}Hypopyon
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Pupil / Iris</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="pupil-round" />
                  {' '}Round, reactive
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="pupil-irregular" />
                  {' '}Irregular / peaked
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="pupil-mydriasis" />
                  {' '}Mydriasis / RAPD
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="pupil-traumatic" />
                  {' '}Traumatic mydriasis
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="eye-fundus">Lens / Fundus (if viewable)</label>
              <textarea id="eye-fundus" placeholder="lens status, red reflex, fundal view"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              Foreign Body & Seidel
            </h2>
            <div className="field-row">
              <label>Seidel test</label>
              <div className="radio-group">
                <label>
                  <input type="radio" name="eye-seidel" value="Negative" />
                  {' '}Negative
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-seidel" value="Positive" />
                  {' '}Positive (full-thickness)
                </label>
                {' '}
                <label>
                  <input type="radio" name="eye-seidel" value="Not performed" />
                  {' '}Not performed
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="eye-fb">FB location / removal</label>
              <input type="text" id="eye-fb" placeholder="tarsal conjunctiva, corneal superficial, embedded" />
            </div>
            <div className="field-row">
              <label>Orbital / penetrating injury signs</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="orbit-deform" />
                  {' '}Orbital wall deformity
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="orbit-prolapse" />
                  {' '}Uveal prolapse
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="orbit-decreased-va" />
                  {' '}Decreased VA not explained
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="orbit-none" />
                  {' '}None
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              Chemical Injury
            </h2>
            <div className="field-row">
              <label htmlFor="eye-ph">pH (pre / post irrigation)</label>
              <input type="text" id="eye-ph" placeholder="pre ___ / post ___" />
            </div>
            <div className="field-row">
              <label htmlFor="eye-irrigate">Irrigation</label>
              <input type="text" id="eye-irrigate" defaultValue="Normal saline / LR ≥30 min until pH neutral" />
            </div>
            <div className="field-row">
              <label htmlFor="eye-grade">Chemical grade / limbal ischemia</label>
              <input type="text" id="eye-grade" placeholder="Dua grade I–VI" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Investigations & Management
            </h2>
            <div id="ix-container-eye-injury"><Investigation template="eye-injury" /></div>
            <div id="tx-container-eye-injury"><Treatment template="eye-injury" /></div>
            <div className="field-row">
              <label>Medications / procedure</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="rx-topical-abx" />
                  {' '}Topical antibiotic ointment
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rx-cycloplegic" />
                  {' '}Cycloplegic
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rx-pain" />
                  {' '}Oral / topical analgesia
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rx-patch" />
                  {' '}Eye patch (not for infection/chemical)
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rx-tetanus" />
                  {' '}Tetanus prophylaxis checked
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="eye-tetanus">Tetanus</label>
              <input type="text" id="eye-tetanus" placeholder="booster / TIG as indicated" />
            </div>
            <div className="field-row">
              <label htmlFor="eye-consult">Consult / disposition</label>
              <select id="eye-consult">
                <option value="">— select —</option>
                <option>Ophthalmology ED consult now</option>
                <option>Ophthalmology next-day clinic</option>
                <option>Discharge with 24h ophthalmology f/u</option>
                <option>Admit (chemical / penetrating / hyphema)</option>
              </select>
            </div>
            <div className="field-row">
              <label>Red flags documented</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="rf-chemical" />
                  {' '}Chemical injury
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rf-penetrating" />
                  {' '}Penetrating injury / Seidel +
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rf-hyphema" />
                  {' '}Hyphema / hypopyon
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="rf-vision" />
                  {' '}Vision loss / RAPD
                </label>
              </div>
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
