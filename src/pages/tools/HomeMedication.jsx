import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { useBlankPrint } from '../../lib/useBlankPrint.js';
import { ER_NOTE_SHEETS } from './sheets.js';
import pageCss from './home-medication.css?inline';
import {
  readDraft, isDraftExpired, writeDraft, removeDraft, applyWeight, applyCheck, applyHrigUnit, compileHomeMedNote, effectiveErigVials,
} from './homeMedicationModel.js';

// Urgent clinic home medication sheet with a 24 h local draft (React state).
export default function HomeMedication() {
  const [fields, setFields] = useState(readDraft);
  const [copyState, setCopyState] = useState('idle');
  const copyTimer = useRef(null);
  const bp = useBlankPrint(false);
  const blank = bp.blank;

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // Purge expired draft if the tab stays open across a 24 h shift boundary.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && isDraftExpired()) {
        removeDraft();
        setFields({});
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const update = (updater) => {
    bp.setBlank(false);
    setFields((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      writeDraft(next);
      return next;
    });
  };

  const txt = (id) => ({
    value: blank ? '' : (fields[id] ?? ''),
    onChange: (e) => update({ [id]: e.target.value }),
  });

  const chk = (id) => ({
    checked: blank ? false : Boolean(fields[id]),
    onChange: (e) => update((prev) => applyCheck(prev, id, e.target.checked)),
  });

  const weightInput = {
    value: blank ? '' : (fields['home-med-weight'] ?? ''),
    onChange: (e) => update((prev) => applyWeight(prev, e.target.value)),
  };

  const erigWeightInput = {
    value: blank ? '' : (fields['home-med-erig-weight'] ?? ''),
    onChange: (e) => update((prev) => applyWeight(prev, e.target.value)),
  };

  const flashCopy = (state, ms) => {
    setCopyState(state);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopyState('idle'), ms);
  };

  const copyNote = () => {
    const text = compileHomeMedNote(fields);
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      flashCopy('error', 2500);
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      flashCopy('ok', 1200);
    }).catch(() => {
      flashCopy('error', 2500);
    });
  };

  const clearNote = () => {
    if (!window.confirm('ต้องการล้างข้อมูลทั้งหมดหรือไม่?')) return;
    bp.setBlank(false);
    setFields({});
    removeDraft();
  };

  const MED_CHECK_IDS = [
    'home-med-amox-500', 'home-med-coamox-1g', 'home-med-doxy-100', 'home-med-cipro-500', 'home-med-clinda-300',
    'home-med-amox-syr', 'home-med-coamox-syr', 'home-med-cotri-susp', 'home-med-metro-susp',
    'home-med-diclox-500', 'home-med-cepha-250', 'home-med-clinda-300-wound',
    'home-med-diclox-syr', 'home-med-cepha-syr', 'home-med-diclox-250-cap', 'home-med-eryth-syr',
    'home-med-para-500-1tab', 'home-med-para-500-2tab', 'home-med-para-other',
    'home-med-ibu-200', 'home-med-naprox-250', 'home-med-vine', 'home-med-tramadol-50',
    'home-med-para-syr', 'home-med-para-325', 'home-med-ibu-syr', 'home-med-ibu-200-child',
    'home-med-plygesal', 'home-med-aloe', 'home-med-other-drug',
    'home-med-dt-1dose', 'home-med-dt-course', 'home-med-erig', 'home-med-hrig',
    'home-med-rabies-booster-1dose', 'home-med-rabies-booster-2dose', 'home-med-rabies-course-id', 'home-med-rabies-course-im',
  ];
  const checkedMedCount = blank ? 0 : MED_CHECK_IDS.filter((id) => Boolean(fields[id])).length;

  const jumpToCat = (id) => {
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  return (
    <PageShell
      title="Urgent Clinic Home Medication — ED MNRH"
      barTitle={"Urgent Clinic Home Medication — MNRH-ED  |  v1.0"}
      shortTitle="Home Med"
      bodyClass=""
      sheets={[...ER_NOTE_SHEETS, pageCss]}
    >
      {' '}
      {' '}
      <main className="main" id="main-content">
        <form id="er-form">
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" {...txt('ernote-hn')} />
            {' '}
            <span className="strip-label">Home Medication Checklist</span>
          </div>
          <div className="card med-card">
            <div className="print-title" style={{ textAlign: "center", fontSize: "18px", fontWeight: "bold", marginBottom: "15px", color: "var(--text)" }}>Urgent Clinic Home Medication (ใบสั่งยาและแผนการรักษากลับบ้าน)</div>
            <div className="meta-input-group">
              <div className="meta-row">
                <div className="meta-field" style={{ flex: "2" }}>
                  <label htmlFor="home-med-diag">Diagnosis 1</label>
                  {' '}
                  <input type="text" id="home-med-diag" placeholder="ระบุการวินิจฉัย" {...txt('home-med-diag')} />
                </div>
                <div className="meta-field">
                  <label htmlFor="home-med-wound-cat">Wound category</label>
                  {' '}
                  <input type="text" id="home-med-wound-cat" placeholder="ประเภทบาดแผล" {...txt('home-med-wound-cat')} />
                </div>
              </div>
              <div className="meta-row">
                <div className="meta-field" style={{ flex: "2", flexDirection: "row", alignItems: "center", gap: "12px", marginTop: "10px" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                    {' '}
                    <input type="checkbox" id="home-med-has-underlying" {...chk('home-med-has-underlying')} />
                    {' '}โรคประจำตัว : PU, ตับ, หัวใจ, Stroke{' '}
                    <span style={{ fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)", fontWeight: "normal" }}>(เลี่ยง NSAIDs)</span>
                    {' '}
                  </label>
                </div>
              </div>
              <div className="meta-row">
                <div className="meta-field" style={{ flex: "2", flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: "20px" }}>
                  <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
                    {' '}
                    <label>
                      <input type="checkbox" id="home-med-allergy-none" {...chk('home-med-allergy-none')} />
                      {' '}ไม่แพ้ยา
                    </label>
                    {' '}
                    <label>
                      <input type="checkbox" id="home-med-allergy-yes" {...chk('home-med-allergy-yes')} />
                      {' '}แพ้ยา
                    </label>
                    {' '}
                    <input aria-label="Drug allergy details" type="text" id="home-med-allergy-detail" placeholder="ระบุชื่อยาที่แพ้..." style={{ width: "220px" }} {...txt('home-med-allergy-detail')} />
                    {' '}
                  </span>
                  {' '}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginLeft: "auto" }}>
                    {' '}BW{' '}
                    <input aria-label="Body weight (kg)" type="text" id="home-med-weight" placeholder="น้ำหนัก" style={{ width: "var(--hm-bw-w, 60px)", textAlign: "center" }} {...weightInput} />
                    {' '}kg{' '}
                  </span>
                </div>
              </div>
            </div>
            <div className="hm-jump-bar no-print" role="navigation" aria-label="ข้ามไปยังหมวดยา">
              <button type="button" className="hm-jump-pill" onClick={() => jumpToCat('hm-cat-bite')}>สัตว์/คนกัด</button>
              <button type="button" className="hm-jump-pill" onClick={() => jumpToCat('hm-cat-wound')}>บาดแผล/แผลสด</button>
              <button type="button" className="hm-jump-pill" onClick={() => jumpToCat('hm-cat-pain')}>แก้ปวด/ลดไข้</button>
              <button type="button" className="hm-jump-pill" onClick={() => jumpToCat('hm-cat-other')}>ยาอื่นๆ</button>
              <button type="button" className="hm-jump-pill" onClick={() => jumpToCat('hm-cat-imm')}>วัคซีน/RIG</button>
            </div>
            <table className="med-table">
              <thead>
                <tr className="header-row">
                  <th style={{ width: "4%" }}></th>
                  <th style={{ width: "48%", fontSize: "var(--hm-fs-13-5, 13.5px)", padding: "4px" }}>Adult</th>
                  <th style={{ width: "48%", fontSize: "var(--hm-fs-13-5, 13.5px)", padding: "4px" }}>Pediatric</th>
                </tr>
              </thead>
              <tbody>
                {/* สัตว์/คนกัด */}
                <tr id="hm-cat-bite">
                  <td className="side-header" style={{ fontSize: "var(--hm-fs-11, 11px)", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>สัตว์/คนกัด</div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-amox-500" {...chk('home-med-amox-500')} />
                        {' '}Amoxicillin (500 mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x3 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>15 cap</span>
                      </div>
                    </div>
                    <div style={{ paddingLeft: "20px", fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)", marginBottom: "6px" }}>(บาดแผลสุนัขกัดทั่วไป)</div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-coamox-1g" {...chk('home-med-coamox-1g')} />
                        {' '}Co-amoxiclav (1 g)
                      </label>
                      <div style={{ float: "right" }}>
                        1x2 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>10 tab</span>
                      </div>
                    </div>
                    <div style={{ paddingLeft: "20px", fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)", marginBottom: "8px" }}>(สุนัขกัดที่มือ, แผลลึกหรือแผลฉีกขาด, แมวกัด, คนกัด)</div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "var(--hm-fs-11-5, 11.5px)" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "3px" }}>
                      <label>
                        <input type="checkbox" id="home-med-doxy-100" {...chk('home-med-doxy-100')} />
                        {' '}Doxycycline (100mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x2 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>10 cap</span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "3px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cipro-500" {...chk('home-med-cipro-500')} />
                        {' '}Ciprofloxacin (500mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x2 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>10 tab</span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-clinda-300" {...chk('home-med-clinda-300')} />
                        {' '}+ Clindamycin (300mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x3 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>15 cap</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-amox-syr" {...chk('home-med-amox-syr')} />
                        {' '}Amoxicillin syrup (250 mg/5 mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Amoxicillin syrup dose (tsp)" type="text" id="home-med-amox-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-amox-syr-tsp')} />
                        {' '}tsp tid po pc{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10 kg → ½ tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Amoxicillin syrup quantity" type="text" id="home-med-amox-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-amox-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-coamox-syr" {...chk('home-med-coamox-syr')} />
                        {' '}Co-amoxiclav syrup (400+57mg/5 mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Amoxicillin-clavulanate syrup dose (tsp)" type="text" id="home-med-coamox-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-coamox-syr-tsp')} />
                        {' '}tsp bid po pc{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10 kg → ½ tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Amoxicillin-clavulanate syrup quantity" type="text" id="home-med-coamox-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-coamox-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "var(--hm-fs-11-5, 11.5px)", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cotri-susp" {...chk('home-med-cotri-susp')} />
                        {' '}Cotrimoxazole susp. (40+200/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(8-10MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Co-trimoxazole suspension dose (tsp)" type="text" id="home-med-cotri-susp-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-cotri-susp-tsp')} />
                        {' '}tsp bid po pc{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10 kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Co-trimoxazole suspension quantity" type="text" id="home-med-cotri-susp-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-cotri-susp-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-metro-susp" {...chk('home-med-metro-susp')} />
                        {' '}+ Metronidazole susp. (200mg/5mL) 60 ml
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(20-30MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Metronidazole suspension dose (tsp)" type="text" id="home-med-metro-susp-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-metro-susp-tsp')} />
                        {' '}tsp tid po pc{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10 kg → ½ tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Metronidazole suspension quantity" type="text" id="home-med-metro-susp-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-metro-susp-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
                {/* บาดแผล/แผลสด */}
                <tr id="hm-cat-wound">
                  <td className="side-header" style={{ fontSize: "var(--hm-fs-11, 11px)", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>บาดแผล/แผลสด</div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "3px" }}>
                      <label>
                        <input type="checkbox" id="home-med-diclox-500" {...chk('home-med-diclox-500')} />
                        {' '}Dicloxacillin (500mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x4 po ac hs{' '}
                        <span style={{ marginLeft: "10px" }}>8 cap</span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cepha-250" {...chk('home-med-cepha-250')} />
                        {' '}Cephalexin (250mg)
                      </label>
                      <div style={{ float: "right" }}>
                        2x3 po ac{' '}
                        <span style={{ marginLeft: "10px" }}>12 cap</span>
                      </div>
                    </div>
                    <div style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", marginBottom: "6px" }}>*จ่ายยาปฏิชีวนะเฉพาะกรณีมีความเสี่ยงต่อการติดเชื้อสูงเท่านั้น</div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "var(--hm-fs-11-5, 11.5px)" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-clinda-300-wound" {...chk('home-med-clinda-300-wound')} />
                        {' '}Clindamycin (300 mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x3 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>6 cap</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-diclox-syr" {...chk('home-med-diclox-syr')} />
                        {' '}Dicloxacillin syrup (125 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Dicloxacillin syrup dose (tsp)" type="text" id="home-med-diclox-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-diclox-syr-tsp')} />
                        {' '}tsp qid po ac hs{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10 kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Dicloxacillin syrup quantity" type="text" id="home-med-diclox-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-diclox-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cepha-syr" {...chk('home-med-cepha-syr')} />
                        {' '}Cephalexin syrup (125 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Cephalexin syrup dose (tsp)" type="text" id="home-med-cepha-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-cepha-syr-tsp')} />
                        {' '}tsp po tid ac{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Cephalexin syrup quantity" type="text" id="home-med-cepha-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-cepha-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-diclox-250-cap" {...chk('home-med-diclox-250-cap')} />
                        {' '}Dicloxacillin (250mg) capsule
                      </label>
                      <div style={{ float: "right" }}>
                        1x4 po ac hs{' '}
                        <span style={{ marginLeft: "10px" }}>8 cap</span>
                      </div>
                    </div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "var(--hm-fs-11-5, 11.5px)", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-eryth-syr" {...chk('home-med-eryth-syr')} />
                        {' '}Erythromycin syrup (125 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(20-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Erythromycin syrup dose (tsp)" type="text" id="home-med-eryth-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-eryth-syr-tsp')} />
                        {' '}tsp po qid ac{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Erythromycin syrup quantity" type="text" id="home-med-eryth-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-eryth-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
                {/* หมายเหตุ antibiotic */}
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: "6px", fontSize: "var(--hm-fs-12, 12px)", backgroundColor: "var(--paper-2)", fontWeight: "500" }}>
                    หมายเหตุ: กรณีแผลสดจากอุบัติเหตุทั่วไป สามารถให้ยา antibiotic นาน 2 วัน | *กรณีสัตว์/คนกัดสามารถให้ยานาน 3-5 วัน*
                  </td>
                </tr>
                {/* Analgesics */}
                <tr id="hm-cat-pain">
                  <td className="side-header" style={{ fontSize: "var(--hm-fs-11, 11px)", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>Analgesics</div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px", fontWeight: "bold" }}>Paracetamol (500 mg)</div>
                    <div style={{ paddingLeft: "10px", marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-500-1tab" {...chk('home-med-para-500-1tab')} />
                        {' '}1 tab po prn q 6 hr
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Paracetamol 500 1tab quantity" type="text" id="home-med-para-500-1tab-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-para-500-1tab-qty')} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ paddingLeft: "10px", marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-500-2tab" {...chk('home-med-para-500-2tab')} />
                        {' '}2 tab po prn q 6 hr (น้ำหนัก ≥ 67 kg)
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Paracetamol 500 2tab quantity" type="text" id="home-med-para-500-2tab-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-para-500-2tab-qty')} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ paddingLeft: "10px", marginBottom: "6px" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-other" {...chk('home-med-para-other')} />
                        {' '}อื่นๆ
                      </label>
                      {' '}
                      <input aria-label="Paracetamol other details" type="text" id="home-med-para-other-detail" style={{ width: "180px" }} {...txt('home-med-para-other-detail')} />
                    </div>
                    <div style={{ borderTop: "1px dashed var(--line)", margin: "6px 0" }}></div>
                    <div style={{ marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-ibu-200" {...chk('home-med-ibu-200')} />
                        {' '}Ibuprofen (200 mg) 2x3 po pc
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Ibuprofen 200 quantity" type="text" id="home-med-ibu-200-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-ibu-200-qty')} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-naprox-250" {...chk('home-med-naprox-250')} />
                        {' '}Naproxen (250 mg) 1x2 po pc
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Naproxen 250 quantity" type="text" id="home-med-naprox-250-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-naprox-250-qty')} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ marginBottom: "6px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-vine" {...chk('home-med-vine')} />
                        {' '}ยาเถาวัลย์เปรียง 2x3 po pc{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>(ไม่ใช้ร่วมกับ NSAIDs)</span>
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Derris scandens (เถาวัลย์เปรียง) capsule quantity" type="text" id="home-med-vine-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-vine-qty')} />
                        {' '}cap
                      </span>
                    </div>
                    <div style={{ borderTop: "1px dashed var(--line)", margin: "6px 0" }}></div>
                    <div style={{ marginBottom: "2px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-tramadol-50" {...chk('home-med-tramadol-50')} />
                        {' '}Tramadol (50 mg) 1 cap po prn q 8 hr
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Tramadol 50 quantity" type="text" id="home-med-tramadol-50-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-tramadol-50-qty')} />
                        {' '}cap
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-syr" {...chk('home-med-para-syr')} />
                        {' '}Paracetamol syrup (120mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(10-15 MKDose)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Paracetamol syrup dose (tsp)" type="text" id="home-med-para-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-para-syr-tsp')} />
                        {' '}tsp po prn q 6 hr{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Paracetamol syrup quantity" type="text" id="home-med-para-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-para-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-325" {...chk('home-med-para-325')} />
                        {' '}Paracetamol (325mg) 1 tab po prn q6hr
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Paracetamol 325 quantity" type="text" id="home-med-para-325-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-para-325-qty')} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-ibu-syr" {...chk('home-med-ibu-syr')} />
                        {' '}Ibuprofen syrup (100 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)", float: "right" }}>(5-10 MKDose)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Ibuprofen syrup dose (mL)" type="text" id="home-med-ibu-syr-tsp" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-ibu-syr-tsp')} />
                        {' '}mL po prn q 6 hr{' '}
                        <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>[~10kg → 4 mL]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Ibuprofen syrup quantity" type="text" id="home-med-ibu-syr-qty" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-ibu-syr-qty')} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "2px", borderTop: "1px dashed var(--line)", paddingTop: "4px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-ibu-200-child" {...chk('home-med-ibu-200-child')} />
                        {' '}Ibuprofen (200 mg) 1x3 po pc
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Ibuprofen 200 child quantity" type="text" id="home-med-ibu-200-child-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-ibu-200-child-qty')} />
                        {' '}tab
                      </span>
                    </div>
                  </td>
                </tr>
                {/* ยาอื่นๆ */}
                <tr id="hm-cat-other">
                  <td className="side-header" style={{ fontSize: "var(--hm-fs-11, 11px)", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>ยาอื่นๆ</div>
                  </td>
                  <td colSpan="2">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                      <label>
                        <input type="checkbox" id="home-med-plygesal" {...chk('home-med-plygesal')} />
                        {' '}ยาไพลจีซาล (ยานวดแก้ปวดกล้ามเนื้อ) ทาถูนวดบริเวณที่ปวด วันละ 2 ครั้ง เช้า เย็น
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Plygesal quantity" type="text" id="home-med-plygesal-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-plygesal-qty')} />
                        {' '}หลอด
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                      <label>
                        <input type="checkbox" id="home-med-aloe" {...chk('home-med-aloe')} />
                        {' '}เจลว่านหางจระเข้ (รักษาแผลไฟไหม้ น้ำร้อนลวก) ทาบริเวณแผล วันละ 3-4 ครั้ง
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Aloe vera gel quantity" type="text" id="home-med-aloe-qty" style={{ width: "40px", textAlign: "center" }} {...txt('home-med-aloe-qty')} />
                        {' '}หลอด
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <label>
                        <input type="checkbox" id="home-med-other-drug" {...chk('home-med-other-drug')} />
                        {' '}อื่นๆ
                      </label>
                      {' '}
                      <input aria-label="Other medication details" type="text" id="home-med-other-drug-detail" style={{ flex: "1" }} {...txt('home-med-other-drug-detail')} />
                    </div>
                  </td>
                </tr>
                {/* Emergency Immunization */}
                <tr id="hm-cat-imm">
                  <td className="side-header" style={{ fontSize: "var(--hm-fs-11, 11px)", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "1px" }}>Emergency Immunization</div>
                  </td>
                  <td colSpan="2" className="no-padding-print" style={{ padding: "0" }}>
                    <table className="sub-table" style={{ width: "100%" }}>
                      <thead>
                        <tr className="header-row" style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", fontSize: "var(--hm-fs-11-5, 11.5px)" }}>
                          <th style={{ width: "25%", borderRight: "1px solid var(--line)", padding: "3px" }}>dT</th>
                          <th style={{ width: "40%", borderRight: "1px solid var(--line)", padding: "3px" }}>RIG</th>
                          <th style={{ width: "35%", padding: "3px" }}>Rabies vaccine</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={{ width: "25%", verticalAlign: "top", padding: "6px", borderRight: "1px solid var(--line)" }}>
                            <div style={{ marginBottom: "8px" }}>
                              <label>
                                <input type="checkbox" id="home-med-dt-1dose" {...chk('home-med-dt-1dose')} />
                                {' '}1 dose (1 เข็ม)
                              </label>
                              <br />
                              <span style={{ paddingLeft: "18px", fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)" }}>0.5 mL IM</span>
                            </div>
                            <div>
                              <label>
                                <input type="checkbox" id="home-med-dt-course" {...chk('home-med-dt-course')} />
                                {' '}1 course (3 เข็ม 0,1,7 mo)
                              </label>
                              <br />
                              <span style={{ paddingLeft: "18px", fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)" }}>0.5 mL IM</span>
                            </div>
                          </td>
                          <td style={{ width: "40%", verticalAlign: "top", padding: "6px", borderRight: "1px solid var(--line)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig" {...chk('home-med-erig')} />
                                {' '}ERIG (Max 40 IU/kg)
                              </label>
                              {' '}
                              <span style={{ fontSize: "var(--hm-fs-11, 11px)" }}>
                                BW ={' '}
                                <input aria-label="ERIG body weight (kg)" type="text" id="home-med-erig-weight" style={{ width: "45px", textAlign: "center" }} {...erigWeightInput} />
                                {' '}kg
                              </span>
                            </div>
                            <div style={{ marginBottom: "6px", paddingLeft: "18px" }}>
                              sig ฉีดรอบแผล + IM ส่วนที่เหลือ ไม่เกิน{' '}
                              <input aria-label="ERIG dose (IU)" type="text" id="home-med-erig-unit" style={{ width: "60px", textAlign: "center" }} {...txt('home-med-erig-unit')} />
                              {' '}Unit
                            </div>
                            <div style={{ textDecoration: "underline", marginBottom: "4px", fontWeight: "bold", fontSize: "var(--hm-fs-11, 11px)", paddingLeft: "18px" }}>กรุณาระบุจำนวนที่ต้องการเบิก</div>
                            <div style={{ marginBottom: "2px", paddingLeft: "18px" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig-small" {...chk('home-med-erig-small')} />
                                {' '}{"แผลเล็ก (<5 ซม.) / 1 Vial"}
                              </label>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px", paddingLeft: "18px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig-large" {...chk('home-med-erig-large')} />
                                {' '}แผลใหญ่ / เบิกตามน้ำหนัก
                              </label>
                              {' '}
                              <span>
                                {/* Shows the vial count the note will request (1 for a small wound); the weight-based count returns when that is cleared. */}
                                <input aria-label="ERIG vials" type="text" id="home-med-erig-vials" style={{ width: "30px", textAlign: "center" }} {...txt('home-med-erig-vials')} value={blank ? '' : effectiveErigVials(fields)} readOnly={!blank && Boolean(fields['home-med-erig-small'])} />
                                {' '}Vial
                              </span>
                            </div>
                            <div style={{ marginBottom: "4px", paddingLeft: "18px" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig-obs" {...chk('home-med-erig-obs')} />
                                {' '}ให้สังเกตอาการหลังฉีด 30 นาที
                              </label>
                            </div>
                            <div style={{ textAlign: "right", fontSize: "var(--hm-fs-10, 10px)", color: "var(--muted)", marginBottom: "6px" }}>หมายเหตุ : 1,000 IU/Vial/5 ml, 511 บาท</div>
                            <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>กรณีแพ้ ERIG</div>
                            <div style={{ marginBottom: "2px" }}>
                              <label>
                                <input type="checkbox" id="home-med-hrig" {...chk('home-med-hrig')} />
                                {' '}HRIG (Max 20 IU/kg)
                              </label>
                            </div>
                            <div style={{ paddingLeft: "18px", marginBottom: "2px" }}>
                              sig{' '}
                              <input aria-label="HRIG dose (IU)" type="text" id="home-med-hrig-unit" style={{ width: "50px", textAlign: "center" }} value={blank ? '' : (fields['home-med-hrig-unit'] ?? '')} onChange={(e) => update((prev) => applyHrigUnit(prev, e.target.value))} />
                              {' '}Unit (
                              <input aria-label="HRIG volume (mL)" type="text" id="home-med-hrig-ml" style={{ width: "50px", textAlign: "center" }} readOnly title="คำนวณจากขนาด Unit (150 IU/mL)" value={blank ? '' : (fields['home-med-hrig-ml'] ?? '')} />
                              {' '}ml) ฉีดรอบแผล + IM ส่วนที่เหลือ
                            </div>
                            <div style={{ textAlign: "right", fontSize: "var(--hm-fs-10, 10px)", color: "var(--muted)" }}>หมายเหตุ : 300 IU/Vial/2ml, 1,623 บาท</div>
                          </td>
                          <td style={{ width: "35%", verticalAlign: "top", padding: "6px" }}>
                            <div style={{ marginBottom: "2px", fontWeight: "bold" }}>Complete Vaccinated</div>
                            <div style={{ marginBottom: "2px", paddingLeft: "5px", fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)" }}>Booster IM</div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px", paddingLeft: "5px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-booster-1dose" {...chk('home-med-rabies-booster-1dose')} />
                                {' '}1 dose
                              </label>
                              {' '}
                              <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>{"Last dose < 6 mo"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", paddingLeft: "5px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-booster-2dose" {...chk('home-med-rabies-booster-2dose')} />
                                {' '}2 dose
                              </label>
                              {' '}
                              <span style={{ fontSize: "var(--hm-fs-10-5, 10.5px)", color: "var(--muted)" }}>{"Last dose ≥ 6 mo"}</span>
                            </div>
                            <div style={{ borderTop: "1px dashed var(--line)", margin: "6px 0" }}></div>
                            <div style={{ marginBottom: "4px", fontWeight: "bold" }}>Rabies vaccine 1 course <span style={{ fontWeight: "normal", fontSize: "var(--hm-fs-10, 10px)", color: "var(--muted)" }}>(TRC-ID 2-2-2-0-2 / Essen IM)</span></div>
                            <div style={{ marginBottom: "2px", paddingLeft: "5px" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-course-id" {...chk('home-med-rabies-course-id')} />
                                {' '}ID กรณีมี Bleeding tendency
                              </label>
                            </div>
                            <div style={{ marginBottom: "8px", paddingLeft: "5px" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-course-im" {...chk('home-med-rabies-course-im')} />
                                {' '}IM
                              </label>
                            </div>
                            <div style={{ fontSize: "var(--hm-fs-11, 11px)", display: "flex", alignItems: "center", gap: "4px" }}>
                              หมายเหตุ:{' '}
                              <input aria-label="Rabies vaccine note" type="text" id="home-med-rabies-note" style={{ flex: "1" }} {...txt('home-med-rabies-note')} />
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
            <div style={{ textAlign: "right", marginTop: "20px", fontSize: "var(--hm-fs-14, 14px)", color: "var(--text)" }}>
              แพทย์{' '}
              <input aria-label="Prescribing physician" type="text" id="home-med-doctor" style={{ width: "200px", textAlign: "center" }} {...txt('home-med-doctor')} />
            </div>
          </div>
          {/* Clinical Evidence & Guidelines Drawer */}
          <div className="reference-card no-print" style={{ maxWidth: "850px", margin: "16px auto 0 auto", padding: "14px 18px", background: "var(--paper)", border: "1px solid var(--line)", borderRadius: "8px", fontSize: "var(--hm-fs-12-5, 12.5px)", color: "var(--muted)" }}>
            <details>
              <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Rabies & Tetanus PEP Guidelines)</span>
                {' '}
                <span style={{ fontSize: "var(--hm-fs-11, 11px)", color: "var(--muted)" }}>WHO 2024 / Thai DDC CPG / Queen Saovabha</span>
              </summary>
              <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--line)", lineHeight: "1.6" }}>
                <ul style={{ margin: "0", paddingLeft: "18px" }}>
                  <li>
                    <strong>Rabies Exposure Categorization:</strong>
                    {' '}Category I (intact skin touch/lick: no PEP), Category II (minor scratches without bleeding: vaccine alone), Category III (transdermal bites, scratches with blood, mucous membrane lick, bat exposure: Vaccine + RIG).
                  </li>
                  <li>
                    <strong>Rabies Immunoglobulin (RIG):</strong>
                    {' '}ERIG max 40 IU/kg or HRIG max 20 IU/kg infiltrated thoroughly around wound margins. Remaining volume injected IM in distant site (e.g. deltoid or thigh, never same limb as vaccine).
                  </li>
                  <li>
                    <strong>Vaccine Regimens:</strong>
                    {' '}{"Thai Red Cross ID 2-site (0.1 mL at 2 sites on Days 0, 3, 7, 28) or IM Essen 5-dose (Days 0, 3, 7, 14, 28). Previous complete PEP: Booster only (1 dose Day 0 if <6 months; 2 doses Days 0,3 if ≥6 months; no RIG needed)."}
                  </li>
                  <li>
                    <strong>Tetanus Prophylaxis:</strong>
                    {' '}{"dT/Tdap 0.5 mL IM booster if last dose >10 years (clean minor wound) or >5 years (contaminated wound). TIG 250–500 IU IM if high-risk dirty wound with unknown/incomplete (<3 doses) primary series."}
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </form>
      </main>
      <div className="action-bar">
        <span id="hm-selected-count" className="hm-selected-count no-print" aria-live="polite">
          เลือกแล้ว {checkedMedCount} รายการ
        </span>
        <button type="button" className="btn btn-secondary" id="copy-btn" onClick={copyNote}>
          {copyState === 'ok' ? 'คัดลอกแล้ว ✓' : copyState === 'error' ? 'คัดลอกไม่สำเร็จ' : 'Copy Note'}
        </button>
        {' '}
        <button type="button" className="btn btn-danger" onClick={clearNote}>Clear</button>
        {' '}
        <button type="button" className="btn btn-secondary" onClick={bp.printBlank}>Print Blank Order</button>
        {' '}
        <button type="button" className="btn btn-primary" onClick={bp.printFilled}>Print</button>
      </div>
      <footer className="footer">Maharat Nakhon Ratchasima Hospital · Emergency Department</footer>
      {' '}
    </PageShell>
  );
}
