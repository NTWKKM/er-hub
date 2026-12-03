import { useRef } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment, appendChip } from './ErNote.jsx';

export default function GeneralErNote() {
  const formRef = useRef(null);
  const note = useErNote('general-er-note', formRef);
  return (
    <ErNoteFrame template="general-er-note" title="General ER Note — ER NOTE">
      
      <main className="main">
        <form id="er-form" ref={formRef} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — General</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              ประวัติการเจ็บป่วย (Chief Complaint & HPI)
            </h2>
            <div className="field-row">
              <label>อาการหลักที่พบบ่อย (คลิกเพื่อใส่)</label>
              <div className="chip-row" data-target="cc-text">
                <button type="button" className="chip" onClick={appendChip} data-text="Fever">Fever</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Chest pain">Chest pain</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Abdominal pain">Abdominal pain</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Dyspnea">Dyspnea</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Headache">Headache</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Syncope">Syncope</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Trauma">Trauma</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Altered mental status">Altered mental status</button>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="cc-text">อาการหลัก (Chief complaint)</label>
              <input type="text" id="cc-text" placeholder="พิมพ์อาการหลักของผู้ป่วย" />
            </div>
            <div className="field-row">
              <label>ประวัติการเจ็บป่วยปัจจุบัน (HPI) — เลือกได้จาก chip</label>
              <div className="chip-row" data-target="hpi-text">
                <button type="button" className="chip" onClick={appendChip} data-text="เริ่มเป็นทันที (Sudden onset).">เริ่มเป็นทันที (Sudden onset)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ค่อยเป็นค่อยไป (Gradual onset).">ค่อยเป็นค่อยไป (Gradual onset)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ปวดต่อเนื่อง (Constant).">ปวดต่อเนื่อง (Constant)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ปวดเป็นพักๆ (Intermittent).">ปวดเป็นพักๆ (Intermittent)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="อาการแย่ลงตั้งแต่เริ่มเป็น (Worsening since onset).">อาการแย่ลงตั้งแต่เริ่มเป็น (Worsening)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่เคยมีอาการคล้ายนี้มาก่อน (No similar episodes previously).">ไม่เคยมีอาการคล้ายนี้มาก่อน (No previous episodes)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่พบปัจจัยที่ทำให้อาการดีขึ้น (No relieving factors identified).">ไม่พบปัจจัยบรรเทา (No relief)</button>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="hpi-text">ประวัติการเจ็บป่วยปัจจุบัน (History of present illness)</label>
              <textarea id="hpi-text" placeholder="ใช้ chip ด้านบนเพื่อเร่งการพิมพ์ หรือพิมพ์เองได้"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              ประวัติการเจ็บป่วยเดิม ยา และการแพ้ยา (PMH, Medications & Allergies)
            </h2>
            <div className="field-row">
              <label>โรคประจำตัว (เลือกจาก chip)</label>
              <div className="chip-row" data-target="pmh-text">
                <button type="button" className="chip" onClick={appendChip} data-text="DM">DM</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="HT">HT</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="DLP">DLP</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="CKD">CKD</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="CAD">CAD</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="CVA">CVA</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="COPD">COPD</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Asthma">Asthma</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีโรคประจำตัวที่ทราบ (No known medical illness).">ไม่มีโรคประจำตัว (No known illness)</button>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="pmh-text">ประวัติการเจ็บป่วยเดิม (Past medical history)</label>
              <textarea id="pmh-text"></textarea>
            </div>
            <div className="inline-row">
              <div className="field-row">
                <label htmlFor="meds-text">ยาที่รับประทาน (Medications)</label>
                <input type="text" id="meds-text" />
              </div>
              <div className="field-row">
                <label htmlFor="allergy-text">การแพ้ยา (Allergies)</label>
                <input type="text" id="allergy-text" placeholder="NKDA / ระบุยาที่แพ้" />
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              Vitals & General Appearance
            </h2>
            <div className="vitals-grid">
              <div className="field-row">
                <label htmlFor="vit-bp">BP</label>
                <input type="text" id="vit-bp" />
              </div>
              <div className="field-row">
                <label htmlFor="vit-hr">HR</label>
                <input type="text" id="vit-hr" />
              </div>
              <div className="field-row">
                <label htmlFor="vit-rr">RR</label>
                <input type="text" id="vit-rr" />
              </div>
              <div className="field-row">
                <label htmlFor="vit-t">Temp</label>
                <input type="text" id="vit-t" />
              </div>
              <div className="field-row">
                <label htmlFor="vit-spo2">SpO₂</label>
                <input type="text" id="vit-spo2" />
              </div>
              <div className="field-row">
                <label htmlFor="vit-gcs">GCS / E V M</label>
                <input type="text" id="vit-gcs" />
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="gen-app">General appearance</label>
              <input type="text" id="gen-app" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              การตรวจระบบอวัยวะ (Review of Systems — chip-assisted)
            </h2>
            <div className="field-row">
              <label>ROS chips</label>
              <div className="chip-row" data-target="ros-text">
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีไข้ (No fever).">ไม่มีไข้ (No fever)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการไอ (No cough).">ไม่มีอาการไอ (No cough)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการเจ็บหน้าอก (No chest pain).">ไม่มีอาการเจ็บหน้าอก (No chest pain)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการหอบเหนื่อย (No dyspnea).">ไม่มีอาการหอบเหนื่อย (No dyspnea)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการปวดท้อง (No abdominal pain).">ไม่มีอาการปวดท้อง (No abdominal pain)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการคลื่นไส้อาเจียน/ท้องเสีย (No vomiting/diarrhea).">ไม่มีอาการคลื่นไส้/ท้องเสีย (No GI sx)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการปัสสาวะขัด/เป็นเลือด (No dysuria/hematuria).">ไม่มีอาการปัสสาวะขัด/เป็นเลือด (No urinary sx)</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการปวดศีรษะ/คอแข็ง (No headache/neck stiffness).">ไม่มีอาการปวดศีรษะ/คอแข็ง (No neuro sx)</button>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="ros-text">บันทึก ROS (ROS notes)</label>
              <textarea id="ros-text"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              Physical Examination (chip-assisted)
            </h2>
            <div className="field-row">
              <label>Exam chips</label>
              <div className="chip-row" data-target="exam-text">
                <button type="button" className="chip" onClick={appendChip} data-text="Alert, cooperative.">Alert/cooperative</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="No pallor/jaundice/cyanosis.">Normal inspection</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Clear chest bilaterally.">Clear chest</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Normal heart sounds.">Normal heart sounds</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Soft, non-tender abdomen.">Soft abdomen</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="No edema.">No edema</button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="GCS 15, no focal deficit.">Neuro normal</button>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="exam-text">Physical examination</label>
              <textarea id="exam-text"></textarea>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Investigations
            </h2>
            <div id="ix-container-general"><Investigation template="general-er-note" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">7</span>
              Treatment
            </h2>
            <div id="tx-container-general"><Treatment template="general-er-note" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">8</span>
              Plan & Disposition
            </h2>
            <div className="field-row">
              <label htmlFor="general-dx">Working diagnosis</label>
              <input type="text" id="general-dx" />
            </div>
            <div className="field-row">
              <label htmlFor="general-plan">Plan</label>
              <textarea id="general-plan"></textarea>
            </div>
            <div className="field-row">
              <label htmlFor="general-disp">Disposition</label>
              <select id="general-disp">
                <option value="">— select —</option>
                <option>Admit</option>
                <option>Observation</option>
                <option>Discharge with clinic f/u</option>
                <option>Discharge with GP f/u</option>
                <option>Refer / consult</option>
                <option>AMA / left without being seen</option>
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
