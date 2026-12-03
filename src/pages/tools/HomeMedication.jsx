import { useEffect, useRef } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { ER_NOTE_SHEETS } from './sheets.js';
import pageCss from './home-medication.css?inline';
import { mount } from './scripts/home-medication.js';

// Urgent clinic home medication sheet with a 24 h local draft.
export default function HomeMedication() {
  const h = useRef(null);
  useEffect(() => {
    const m = mount();
    h.current = m.handlers;
    return () => { h.current = null; m.cleanup(); };
  }, []);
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
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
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
                  <input type="text" id="home-med-diag" placeholder="ระบุการวินิจฉัย" />
                </div>
                <div className="meta-field">
                  <label htmlFor="home-med-wound-cat">Wound category</label>
                  {' '}
                  <input type="text" id="home-med-wound-cat" placeholder="ประเภทบาดแผล" />
                </div>
              </div>
              <div className="meta-row">
                <div className="meta-field" style={{ flex: "2", flexDirection: "row", alignItems: "center", gap: "12px", marginTop: "10px" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
                    {' '}
                    <input type="checkbox" id="home-med-has-underlying" />
                    {' '}โรคประจำตัว : PU, ตับ, หัวใจ, Stroke{' '}
                    <span style={{ fontSize: "11px", color: "var(--muted)", fontWeight: "normal" }}>(เลี่ยง NSAIDs)</span>
                    {' '}
                  </label>
                </div>
              </div>
              <div className="meta-row">
                <div className="meta-field" style={{ flex: "2", flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: "20px" }}>
                  <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
                    {' '}
                    <label>
                      <input type="checkbox" id="home-med-allergy-none" />
                      {' '}ไม่แพ้ยา
                    </label>
                    {' '}
                    <label>
                      <input type="checkbox" id="home-med-allergy-yes" />
                      {' '}แพ้ยา
                    </label>
                    {' '}
                    <input aria-label="Drug allergy details" type="text" id="home-med-allergy-detail" placeholder="ระบุชื่อยาที่แพ้..." style={{ width: "220px" }} />
                    {' '}
                  </span>
                  {' '}
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginLeft: "auto" }}>
                    {' '}BW{' '}
                    <input aria-label="Body weight (kg)" type="text" id="home-med-weight" placeholder="น้ำหนัก" style={{ width: "60px", textAlign: "center" }} />
                    {' '}kg{' '}
                  </span>
                </div>
              </div>
            </div>
            <table className="med-table">
              <thead>
                <tr className="header-row">
                  <th style={{ width: "4%" }}></th>
                  <th style={{ width: "48%", fontSize: "13.5px", padding: "4px" }}>Adult</th>
                  <th style={{ width: "48%", fontSize: "13.5px", padding: "4px" }}>Pediatric</th>
                </tr>
              </thead>
              <tbody>
                {/* สัตว์/คนกัด */}
                <tr>
                  <td className="side-header" style={{ fontSize: "11px", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>สัตว์/คนกัด</div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-amox-500" />
                        {' '}Amoxicillin (500 mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x3 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>15 cap</span>
                      </div>
                    </div>
                    <div style={{ paddingLeft: "20px", fontSize: "11px", color: "var(--muted)", marginBottom: "6px" }}>(บาดแผลสุนัขกัดทั่วไป)</div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-coamox-1g" />
                        {' '}Co-amoxiclav (1 g)
                      </label>
                      <div style={{ float: "right" }}>
                        1x2 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>10 tab</span>
                      </div>
                    </div>
                    <div style={{ paddingLeft: "20px", fontSize: "11px", color: "var(--muted)", marginBottom: "8px" }}>(สุนัขกัดที่มือ, แผลลึกหรือแผลฉีกขาด, แมวกัด, คนกัด)</div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "11.5px" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "3px" }}>
                      <label>
                        <input type="checkbox" id="home-med-doxy-100" />
                        {' '}Doxycycline (100mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x2 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>10 cap</span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "3px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cipro-500" />
                        {' '}Ciprofloxacin (500mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x2 po pc{' '}
                        <span style={{ marginLeft: "10px" }}>10 tab</span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-clinda-300" />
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
                        <input type="checkbox" id="home-med-amox-syr" />
                        {' '}Amoxicillin syrup (250 mg/5 mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Amoxicillin syrup dose (tsp)" type="text" id="home-med-amox-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp tid po pc{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10 kg → ½ tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Amoxicillin syrup quantity" type="text" id="home-med-amox-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-coamox-syr" />
                        {' '}Co-amoxiclav syrup (400+57mg/5 mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Amoxicillin-clavulanate syrup dose (tsp)" type="text" id="home-med-coamox-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp bid po pc{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10 kg → ½ tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Amoxicillin-clavulanate syrup quantity" type="text" id="home-med-coamox-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "11.5px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cotri-susp" />
                        {' '}Cotrimoxazole susp. (40+200/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(8-10MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Co-trimoxazole suspension dose (tsp)" type="text" id="home-med-cotri-susp-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp bid po pc{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10 kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Co-trimoxazole suspension quantity" type="text" id="home-med-cotri-susp-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-metro-susp" />
                        {' '}+ Metronidazole susp. (200mg/5mL) 60 ml
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(20-30MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Metronidazole suspension dose (tsp)" type="text" id="home-med-metro-susp-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp tid po pc{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10 kg → ½ tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Metronidazole suspension quantity" type="text" id="home-med-metro-susp-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
                {/* บาดแผล/แผลสด */}
                <tr>
                  <td className="side-header" style={{ fontSize: "11px", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>บาดแผล/แผลสด</div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "3px" }}>
                      <label>
                        <input type="checkbox" id="home-med-diclox-500" />
                        {' '}Dicloxacillin (500mg)
                      </label>
                      <div style={{ float: "right" }}>
                        1x4 po ac hs{' '}
                        <span style={{ marginLeft: "10px" }}>8 cap</span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cepha-250" />
                        {' '}Cephalexin (250mg)
                      </label>
                      <div style={{ float: "right" }}>
                        2x3 po ac{' '}
                        <span style={{ marginLeft: "10px" }}>12 cap</span>
                      </div>
                    </div>
                    <div style={{ fontSize: "10.5px", color: "var(--muted)", marginBottom: "6px" }}>*จ่ายยาปฏิชีวนะเฉพาะกรณีมีความเสี่ยงต่อการติดเชื้อสูงเท่านั้น</div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "11.5px" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-clinda-300-wound" />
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
                        <input type="checkbox" id="home-med-diclox-syr" />
                        {' '}Dicloxacillin syrup (125 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Dicloxacillin syrup dose (tsp)" type="text" id="home-med-diclox-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp qid po ac hs{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10 kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Dicloxacillin syrup quantity" type="text" id="home-med-diclox-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-cepha-syr" />
                        {' '}Cephalexin syrup (125 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(25-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Cephalexin syrup dose (tsp)" type="text" id="home-med-cepha-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp po tid ac{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Cephalexin syrup quantity" type="text" id="home-med-cepha-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-diclox-250-cap" />
                        {' '}Dicloxacillin (250mg) capsule
                      </label>
                      <div style={{ float: "right" }}>
                        1x4 po ac hs{' '}
                        <span style={{ marginLeft: "10px" }}>8 cap</span>
                      </div>
                    </div>
                    <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", fontSize: "11.5px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>แพ้ penicillins</div>
                    <div style={{ marginBottom: "2px" }}>
                      <label>
                        <input type="checkbox" id="home-med-eryth-syr" />
                        {' '}Erythromycin syrup (125 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(20-50 MKDay)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Erythromycin syrup dose (tsp)" type="text" id="home-med-eryth-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp po qid ac{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Erythromycin syrup quantity" type="text" id="home-med-eryth-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                  </td>
                </tr>
                {/* หมายเหตุ antibiotic */}
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: "6px", fontSize: "12px", backgroundColor: "var(--paper-2)", fontWeight: "500" }}>
                    หมายเหตุ: กรณีแผลสดจากอุบัติเหตุทั่วไป สามารถให้ยา antibiotic นาน 2 วัน | *กรณีสัตว์/คนกัดสามารถให้ยานาน 3-5 วัน*
                  </td>
                </tr>
                {/* Analgesics */}
                <tr>
                  <td className="side-header" style={{ fontSize: "11px", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>Analgesics</div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px", fontWeight: "bold" }}>Paracetamol (500 mg)</div>
                    <div style={{ paddingLeft: "10px", marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-500-1tab" />
                        {' '}1 tab po prn q 6 hr
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Paracetamol 500 1tab quantity" type="text" id="home-med-para-500-1tab-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ paddingLeft: "10px", marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-500-2tab" />
                        {' '}2 tab po prn q 6 hr (น้ำหนัก ≥ 67 kg)
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Paracetamol 500 2tab quantity" type="text" id="home-med-para-500-2tab-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ paddingLeft: "10px", marginBottom: "6px" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-other" />
                        {' '}อื่นๆ
                      </label>
                      {' '}
                      <input aria-label="Paracetamol other details" type="text" id="home-med-para-other-detail" style={{ width: "180px" }} />
                    </div>
                    <div style={{ borderTop: "1px dashed var(--line)", margin: "6px 0" }}></div>
                    <div style={{ marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-ibu-200" />
                        {' '}Ibuprofen (200 mg) 2x3 po pc
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Ibuprofen 200 quantity" type="text" id="home-med-ibu-200-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ marginBottom: "3px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-naprox-250" />
                        {' '}Naproxen (250 mg) 1x2 po pc
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Naproxen 250 quantity" type="text" id="home-med-naprox-250-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ marginBottom: "6px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-vine" />
                        {' '}ยาเถาวัลย์เปรียง 2x3 po pc{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>(ไม่ใช้ร่วมกับ NSAIDs)</span>
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Derris scandens (เถาวัลย์เปรียง) capsule quantity" type="text" id="home-med-vine-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}cap
                      </span>
                    </div>
                    <div style={{ borderTop: "1px dashed var(--line)", margin: "6px 0" }}></div>
                    <div style={{ marginBottom: "2px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-tramadol-50" />
                        {' '}Tramadol (50 mg) 1 cap po prn q 8 hr
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Tramadol 50 quantity" type="text" id="home-med-tramadol-50-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}cap
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-syr" />
                        {' '}Paracetamol syrup (120mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(10-15 MKDose)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Paracetamol syrup dose (tsp)" type="text" id="home-med-para-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp po prn q 6 hr{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10kg → 1 tsp]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Paracetamol syrup quantity" type="text" id="home-med-para-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-para-325" />
                        {' '}Paracetamol (325mg) 1 tab po prn q6hr
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Paracetamol 325 quantity" type="text" id="home-med-para-325-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tab
                      </span>
                    </div>
                    <div style={{ marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>
                      <label>
                        <input type="checkbox" id="home-med-ibu-syr" />
                        {' '}Ibuprofen syrup (100 mg/5mL)
                      </label>
                      {' '}
                      <span style={{ fontSize: "10.5px", color: "var(--muted)", float: "right" }}>(5-10 MKDose)</span>
                      <div style={{ paddingLeft: "20px", marginTop: "2px" }}>
                        sig{' '}
                        <input aria-label="Ibuprofen syrup dose (tsp)" type="text" id="home-med-ibu-syr-tsp" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tsp po prn q 6 hr{' '}
                        <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>[~10kg → 4 mL]</span>
                        {' '}
                        <span style={{ float: "right" }}>
                          <input aria-label="Ibuprofen syrup quantity" type="text" id="home-med-ibu-syr-qty" style={{ width: "30px", textAlign: "center" }} />
                          {' '}ขวด
                        </span>
                      </div>
                    </div>
                    <div style={{ marginBottom: "2px", borderTop: "1px dashed var(--line)", paddingTop: "4px", display: "flex", justifyContent: "space-between" }}>
                      <label>
                        <input type="checkbox" id="home-med-ibu-200-child" />
                        {' '}Ibuprofen (200 mg) 1x3 po pc
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Ibuprofen 200 child quantity" type="text" id="home-med-ibu-200-child-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}tab
                      </span>
                    </div>
                  </td>
                </tr>
                {/* ยาอื่นๆ */}
                <tr>
                  <td className="side-header" style={{ fontSize: "11px", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "2px" }}>ยาอื่นๆ</div>
                  </td>
                  <td colSpan="2">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                      <label>
                        <input type="checkbox" id="home-med-plygesal" />
                        {' '}ยาไพลจีซาล (ยานวดแก้ปวดกล้ามเนื้อ) ทาถูนวดบริเวณที่ปวด วันละ 2 ครั้ง เช้า เย็น
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Plygesal quantity" type="text" id="home-med-plygesal-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}หลอด
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                      <label>
                        <input type="checkbox" id="home-med-aloe" />
                        {' '}เจลว่านหางจระเข้ (รักษาแผลไฟไหม้ น้ำร้อนลวก) ทาบริเวณแผล วันละ 3-4 ครั้ง
                      </label>
                      {' '}
                      <span>
                        <input aria-label="Aloe vera gel quantity" type="text" id="home-med-aloe-qty" style={{ width: "40px", textAlign: "center" }} />
                        {' '}หลอด
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <label>
                        <input type="checkbox" id="home-med-other-drug" />
                        {' '}อื่นๆ
                      </label>
                      {' '}
                      <input aria-label="Other medication details" type="text" id="home-med-other-drug-detail" style={{ flex: "1" }} />
                    </div>
                  </td>
                </tr>
                {/* Emergency Immunization */}
                <tr>
                  <td className="side-header" style={{ fontSize: "11px", width: "4%" }}>
                    <div style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontWeight: "bold", letterSpacing: "1px" }}>Emergency Immunization</div>
                  </td>
                  <td colSpan="2" className="no-padding-print" style={{ padding: "0" }}>
                    <table className="sub-table" style={{ width: "100%" }}>
                      <thead>
                        <tr className="header-row" style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", fontSize: "11.5px" }}>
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
                                <input type="checkbox" id="home-med-dt-1dose" />
                                {' '}1 dose (1 เข็ม)
                              </label>
                              <br />
                              <span style={{ paddingLeft: "18px", fontSize: "11px", color: "var(--muted)" }}>0.5 mL IM</span>
                            </div>
                            <div>
                              <label>
                                <input type="checkbox" id="home-med-dt-course" />
                                {' '}1 course (3 เข็ม 0,1,7 mo)
                              </label>
                              <br />
                              <span style={{ paddingLeft: "18px", fontSize: "11px", color: "var(--muted)" }}>0.5 mL IM</span>
                            </div>
                          </td>
                          <td style={{ width: "40%", verticalAlign: "top", padding: "6px", borderRight: "1px solid var(--line)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig" />
                                {' '}ERIG (Max 40 IU/kg)
                              </label>
                              {' '}
                              <span style={{ fontSize: "11px" }}>
                                BW ={' '}
                                <input aria-label="ERIG body weight (kg)" type="text" id="home-med-erig-weight" style={{ width: "45px", textAlign: "center" }} />
                                {' '}kg
                              </span>
                            </div>
                            <div style={{ marginBottom: "6px", paddingLeft: "18px" }}>
                              sig SC รอบแผล ไม่เกิน{' '}
                              <input aria-label="ERIG dose (IU)" type="text" id="home-med-erig-unit" style={{ width: "60px", textAlign: "center" }} />
                              {' '}Unit
                            </div>
                            <div style={{ textDecoration: "underline", marginBottom: "4px", fontWeight: "bold", fontSize: "11px", paddingLeft: "18px" }}>กรุณาระบุจำนวนที่ต้องการเบิก</div>
                            <div style={{ marginBottom: "2px", paddingLeft: "18px" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig-small" />
                                {' '}{"แผลเล็ก (<5 ซม.) / 1 Vial"}
                              </label>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px", paddingLeft: "18px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig-large" />
                                {' '}แผลใหญ่ / เบิกตามน้ำหนัก
                              </label>
                              {' '}
                              <span>
                                <input aria-label="ERIG vials" type="text" id="home-med-erig-vials" style={{ width: "30px", textAlign: "center" }} />
                                {' '}Vial
                              </span>
                            </div>
                            <div style={{ marginBottom: "4px", paddingLeft: "18px" }}>
                              <label>
                                <input type="checkbox" id="home-med-erig-obs" />
                                {' '}ให้สังเกตอาการหลังฉีด 30 นาที
                              </label>
                            </div>
                            <div style={{ textAlign: "right", fontSize: "10px", color: "var(--muted)", marginBottom: "6px" }}>หมายเหตุ : 1,000 IU/Vial/5 ml, 511 บาท</div>
                            <div style={{ fontWeight: "bold", textDecoration: "underline", marginBottom: "4px", borderTop: "1px dashed var(--line)", paddingTop: "4px" }}>กรณีแพ้ ERIG</div>
                            <div style={{ marginBottom: "2px" }}>
                              <label>
                                <input type="checkbox" id="home-med-hrig" />
                                {' '}HRIG (Max 20 IU/kg)
                              </label>
                            </div>
                            <div style={{ paddingLeft: "18px", marginBottom: "2px" }}>
                              sig{' '}
                              <input aria-label="HRIG dose (IU)" type="text" id="home-med-hrig-unit" style={{ width: "50px", textAlign: "center" }} />
                              {' '}Unit (
                              <input aria-label="HRIG volume (mL)" type="text" id="home-med-hrig-ml" style={{ width: "40px", textAlign: "center" }} />
                              {' '}ml) SC ฉีดรอบแผล
                            </div>
                            <div style={{ textAlign: "right", fontSize: "10px", color: "var(--muted)" }}>หมายเหตุ : 300 IU/Vial/2ml, 1,623 บาท</div>
                          </td>
                          <td style={{ width: "35%", verticalAlign: "top", padding: "6px" }}>
                            <div style={{ marginBottom: "2px", fontWeight: "bold" }}>Complete Vaccinated</div>
                            <div style={{ marginBottom: "2px", paddingLeft: "5px", fontSize: "11px", color: "var(--muted)" }}>Booster IM</div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px", paddingLeft: "5px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-booster-1dose" />
                                {' '}1 dose
                              </label>
                              {' '}
                              <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>{"Last dose < 6 mo"}</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", paddingLeft: "5px", alignItems: "center" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-booster-2dose" />
                                {' '}2 dose
                              </label>
                              {' '}
                              <span style={{ fontSize: "10.5px", color: "var(--muted)" }}>{"Last dose > 6 mo"}</span>
                            </div>
                            <div style={{ borderTop: "1px dashed var(--line)", margin: "6px 0" }}></div>
                            <div style={{ marginBottom: "4px", fontWeight: "bold" }}>Rabies vaccine 1 course</div>
                            <div style={{ marginBottom: "2px", paddingLeft: "5px" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-course-id" />
                                {' '}ID กรณีมี Bleeding tendency
                              </label>
                            </div>
                            <div style={{ marginBottom: "8px", paddingLeft: "5px" }}>
                              <label>
                                <input type="checkbox" id="home-med-rabies-course-im" />
                                {' '}IM
                              </label>
                            </div>
                            <div style={{ fontSize: "11px", display: "flex", alignItems: "center", gap: "4px" }}>
                              หมายเหตุ:{' '}
                              <input aria-label="Rabies vaccine note" type="text" id="home-med-rabies-note" style={{ flex: "1" }} />
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
              </tbody>
            </table>
            <div style={{ textAlign: "right", marginTop: "20px", fontSize: "14px", color: "var(--text)" }}>
              แพทย์{' '}
              <input aria-label="Prescribing physician" type="text" id="home-med-doctor" style={{ width: "200px", textAlign: "center" }} />
            </div>
          </div>
          {/* Clinical Evidence & Guidelines Drawer */}
          <div className="reference-card no-print" style={{ maxWidth: "850px", margin: "16px auto 0 auto", padding: "14px 18px", background: "var(--paper)", border: "1px solid var(--line)", borderRadius: "8px", fontSize: "12.5px", color: "var(--muted)" }}>
            <details>
              <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Rabies & Tetanus PEP Guidelines)</span>
                {' '}
                <span style={{ fontSize: "11px", color: "var(--muted)" }}>WHO 2024 / Thai DDC CPG / Queen Saovabha</span>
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
                    {' '}{"Thai Red Cross ID 2-site (0.1 mL at 2 sites on Days 0, 3, 7, 28) or IM Essen 5-dose (Days 0, 3, 7, 14, 28). Previous complete PEP: Booster only (1 dose Day 0 if <6 months; 2 doses Days 0,3 if >6 months; no RIG needed)."}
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
        <button type="button" className="btn btn-secondary" id="copy-btn" onClick={(event) => h.current && h.current.h0(event)}>Copy Note</button>
        {' '}
        <button type="button" className="btn btn-danger" onClick={(event) => h.current && h.current.h1(event)}>Clear</button>
        {' '}
        <button type="button" className="btn btn-secondary" onClick={(event) => h.current && h.current.h2(event)}>Print Blank Order</button>
        {' '}
        <button type="button" className="btn btn-primary" onClick={(event) => h.current && h.current.h3(event)}>Print</button>
      </div>
      <footer className="footer">Maharat Nakhon Ratchasima Hospital · Emergency Department</footer>
      {' '}
    </PageShell>
  );
}
