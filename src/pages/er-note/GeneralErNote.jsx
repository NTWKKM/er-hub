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
                <button type="button" className="chip" onClick={appendChip} data-text="Fever"><span className="chip-text">Fever</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Chest pain"><span className="chip-text">Chest pain</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Abdominal pain"><span className="chip-text">Abdominal pain</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Dyspnea"><span className="chip-text">Dyspnea</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Headache"><span className="chip-text">Headache</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Syncope"><span className="chip-text">Syncope</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Trauma"><span className="chip-text">Trauma</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Altered mental status"><span className="chip-text">Altered mental status</span></button>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="cc-text">อาการหลัก (Chief complaint)</label>
              <input type="text" id="cc-text" placeholder="พิมพ์อาการหลักของผู้ป่วย" />
            </div>
            <div className="field-row">
              <label>ประวัติการเจ็บป่วยปัจจุบัน (HPI) — เลือกได้จาก chip</label>
              <div className="chip-row" data-target="hpi-text">
                <button type="button" className="chip" onClick={appendChip} data-text="เริ่มเป็นทันที (Sudden onset)."><span className="chip-text">เริ่มเป็นทันที (Sudden onset)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ค่อยเป็นค่อยไป (Gradual onset)."><span className="chip-text">ค่อยเป็นค่อยไป (Gradual onset)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ปวดต่อเนื่อง (Constant)."><span className="chip-text">ปวดต่อเนื่อง (Constant)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ปวดเป็นพักๆ (Intermittent)."><span className="chip-text">ปวดเป็นพักๆ (Intermittent)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="อาการแย่ลงตั้งแต่เริ่มเป็น (Worsening since onset)."><span className="chip-text">อาการแย่ลงตั้งแต่เริ่มเป็น (Worsening)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่เคยมีอาการคล้ายนี้มาก่อน (No similar episodes previously)."><span className="chip-text">ไม่เคยมีอาการคล้ายนี้มาก่อน (No previous episodes)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่พบปัจจัยที่ทำให้อาการดีขึ้น (No relieving factors identified)."><span className="chip-text">ไม่พบปัจจัยบรรเทา (No relief)</span></button>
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
                <button type="button" className="chip" onClick={appendChip} data-text="DM"><span className="chip-text">DM</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="HT"><span className="chip-text">HT</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="DLP"><span className="chip-text">DLP</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="CKD"><span className="chip-text">CKD</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="CAD"><span className="chip-text">CAD</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="CVA"><span className="chip-text">CVA</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="COPD"><span className="chip-text">COPD</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Asthma"><span className="chip-text">Asthma</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีโรคประจำตัวที่ทราบ (No known medical illness)."><span className="chip-text">ไม่มีโรคประจำตัว (No known illness)</span></button>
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
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีไข้ (No fever)."><span className="chip-text">ไม่มีไข้ (No fever)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการไอ (No cough)."><span className="chip-text">ไม่มีอาการไอ (No cough)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการเจ็บหน้าอก (No chest pain)."><span className="chip-text">ไม่มีอาการเจ็บหน้าอก (No chest pain)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการหอบเหนื่อย (No dyspnea)."><span className="chip-text">ไม่มีอาการหอบเหนื่อย (No dyspnea)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการปวดท้อง (No abdominal pain)."><span className="chip-text">ไม่มีอาการปวดท้อง (No abdominal pain)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการคลื่นไส้อาเจียน/ท้องเสีย (No vomiting/diarrhea)."><span className="chip-text">ไม่มีอาการคลื่นไส้/ท้องเสีย (No GI sx)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการปัสสาวะขัด/เป็นเลือด (No dysuria/hematuria)."><span className="chip-text">ไม่มีอาการปัสสาวะขัด/เป็นเลือด (No urinary sx)</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="ไม่มีอาการปวดศีรษะ/คอแข็ง (No headache/neck stiffness)."><span className="chip-text">ไม่มีอาการปวดศีรษะ/คอแข็ง (No neuro sx)</span></button>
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
                <button type="button" className="chip" onClick={appendChip} data-text="Alert, cooperative."><span className="chip-text">Alert/cooperative</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="No pallor/jaundice/cyanosis."><span className="chip-text">Normal inspection</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Clear chest bilaterally."><span className="chip-text">Clear chest</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Normal heart sounds."><span className="chip-text">Normal heart sounds</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="Soft, non-tender abdomen."><span className="chip-text">Soft abdomen</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="No edema."><span className="chip-text">No edema</span></button>
                {' '}
                <button type="button" className="chip" onClick={appendChip} data-text="GCS 15, no focal deficit."><span className="chip-text">Neuro normal</span></button>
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
