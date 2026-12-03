import { useEffect, useRef } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './score-hub.css?inline';
import { mount } from './scripts/score-hub.js';

// Clinical score and risk hub: CIWA-Ar, sepsis screens, ABCD2, HEART, GRACE, PE scores.
export default function ScoreHub() {
  const h = useRef(null);
  useEffect(() => {
    const m = mount();
    h.current = m.handlers;
    return () => { h.current = null; m.cleanup(); };
  }, []);
  return (
    <PageShell
      title="Clinical Score Hub — ED MNRH"
      barTitle={"Clinical Score & Risk Hub"}
      bodyClass=""
      sheets={[...BASE_SHEETS, pageCss]}
    >
      <div className="container">
        <div className="form-container">
          {/* Instant Score Search Bar */}
          <div className="search-container" role="search">
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
                  <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2"></circle>
                  <path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"></path>
                </svg>
              </span>
              {' '}
              <input type="text" id="score-search" placeholder="ค้นหาคะแนนประเมิน (เช่น AWS, Sepsis, NEWS2, MEWS, SIRS, ABCD2, HEART, GRACE, PE, Wells, Geneva, PERC, Abx)..." aria-label="ค้นหาคะแนนประเมินทางการแพทย์" autoComplete="off" />
              {' '}
              <button type="button" id="score-search-clear" style={{ display: "none" }} aria-label="Clear search">✕</button>
            </div>
            <div id="search-results-dropdown" className="search-results-dropdown" role="listbox" aria-label="ผลการค้นหาคะแนน"></div>
          </div>
          {/* Navigation Tabs */}
          <div className="tab-bar" role="tablist">
            <button className="tab-btn active" onClick={(event) => h.current && h.current.h0(event)} id="tab-btn-aws" role="tab" aria-selected="true">AWS Score (CIWA-Ar)</button>
            {' '}
            <button className="tab-btn" onClick={(event) => h.current && h.current.h1(event)} id="tab-btn-sepsis" role="tab">Sepsis Screening</button>
            {' '}
            <button className="tab-btn" onClick={(event) => h.current && h.current.h2(event)} id="tab-btn-abcd2" role="tab">ABCD2 Score (TIA)</button>
            {' '}
            <button className="tab-btn" onClick={(event) => h.current && h.current.h3(event)} id="tab-btn-heart" role="tab">HEART Score</button>
            {' '}
            <button className="tab-btn" onClick={(event) => h.current && h.current.h4(event)} id="tab-btn-grace" role="tab">GRACE Score</button>
            {' '}
            <button className="tab-btn" onClick={(event) => h.current && h.current.h5(event)} id="tab-btn-pe" role="tab">PE Risk & Probability</button>
          </div>
          {/* TAB 1: AWS / CIWA-Ar Score */}
          <div className="tab-panel active" id="panel-aws">
            <div className="calc-card">
              <div className="calc-card-title">
                <span>Clinical Institute Withdrawal Assessment for Alcohol (CIWA-Ar)</span>
                {' '}
                <span style={{ fontSize: "12px", fontWeight: "normal", color: "var(--graphite)" }}>คะแนนรวมเต็ม 67</span>
              </div>
              <div className="item-grid">
                <div className="input-group">
                  <label>1. Nausea & Vomiting (คลื่นไส้อาเจียน)</label>
                  {' '}
                  <input type="hidden" id="aws-nausea" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h6(event)}>0 - None (ไม่มีอาการ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h7(event)}>1 - Mild nausea, no vomiting (คลื่นไส้เล็กน้อย)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h8(event)}>4 - Intermittent nausea with dry heaves (ผะอืดผะอมเป็นพักๆ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h9(event)}>7 - Constant nausea / frequent vomiting (คลื่นไส้ตลอดเวลา/อาเจียนบ่อย)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>2. Tremor (มือสั่น - เหยียดมือออก)</label>
                  {' '}
                  <input type="hidden" id="aws-tremor" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h10(event)}>0 - No tremor (ไม่สั่น)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h11(event)}>1 - Not visible, felt at fingertips (สัมผัสได้ที่ปลายนิ้ว)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h12(event)}>4 - Moderate with arms extended (สั่นปานกลาง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h13(event)}>7 - Severe, even arms not extended (สั่นรุนแรง)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>3. Paroxysmal Sweats (เหงื่อแตก)</label>
                  {' '}
                  <input type="hidden" id="aws-sweats" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h14(event)}>0 - No sweat visible (ไม่มีเหงื่อออก)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h15(event)}>1 - Barely perceptible, palms moist (ชื้นที่ฝ่ามือ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h16(event)}>4 - Beads of sweat visible on forehead (เหงื่อผุดเป็นเม็ด)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h17(event)}>7 - Drenching sweats (เหงื่อโซมตัว เปียกโชก)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>4. Anxiety (ความวิตกกังวล)</label>
                  {' '}
                  <input type="hidden" id="aws-anxiety" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h18(event)}>0 - No anxiety, at ease (ปกติ ผ่อนคลาย)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h19(event)}>1 - Mildly anxious (วิตกกังวลเล็กน้อย)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h20(event)}>4 - Moderately anxious (กังวลปานกลาง/กระสับกระส่าย)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h21(event)}>7 - Acute panic states (ตื่นตระหนกรุนแรง Panic)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>5. Agitation (กระวนกระวาย อยู่นิ่งไม่ได้)</label>
                  {' '}
                  <input type="hidden" id="aws-agitation" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h22(event)}>0 - Normal activity (ปกติ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h23(event)}>1 - Slightly more than normal (ขยับตัวมากกว่าปกติ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h24(event)}>4 - Moderately fidgety / restless (ผุดลุกผุดนั่ง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h25(event)}>7 - Paces back & forth / thrashing (ดิ้นรนตลอดเวลา)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>6. Tactile Disturbances (ประสาทสัมผัสหลอน)</label>
                  {' '}
                  <input type="hidden" id="aws-tactile" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h26(event)}>0 - None (ปกติ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h27(event)}>1 - Mild itching, pins & needles (คัน/ชาเล็กน้อย)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h28(event)}>4 - Moderate hallucinations (รู้สึกมีแมลงไต่ตามตัว)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h29(event)}>7 - Continuous hallucinations (สัมผัสหลอนตลอดเวลา)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>7. Auditory Disturbances (หูแว่ว)</label>
                  {' '}
                  <input type="hidden" id="aws-auditory" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h30(event)}>0 - Not present (ปกติ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h31(event)}>1 - Mild harshness (ได้ยินเสียงดังเกินจริง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h32(event)}>4 - Moderate hallucinations (ได้ยินเสียงพูด/หูแว่ว)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h33(event)}>7 - Continuous hallucinations (หูแว่วรุนแรง)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>8. Visual Disturbances (เห็นภาพหลอน)</label>
                  {' '}
                  <input type="hidden" id="aws-visual" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h34(event)}>0 - Not present (ปกติ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h35(event)}>1 - Mild sensitivity to light (สู้แสงไม่ได้)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h36(event)}>4 - Moderate hallucinations (เห็นภาพหลอนปานกลาง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h37(event)}>7 - Continuous hallucinations (ภาพหลอนตลอดเวลา)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>9. Headache & Fullness in Head (ปวดศีรษะ)</label>
                  {' '}
                  <input type="hidden" id="aws-headache" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h38(event)}>0 - Not present (ไม่ปวด)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h39(event)}>1 - Very mild (ปวดตึงเล็กน้อย)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h40(event)}>4 - Moderate (ปวดปานกลาง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h41(event)}>7 - Extremely severe (ปวดรุนแรงมาก)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>10. Orientation & Sensorium (การรับรู้วันเวลาสถานที่)</label>
                  {' '}
                  <input type="hidden" id="aws-orientation" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h42(event)}>0 - Oriented (รับรู้ครบถ้วน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h43(event)}>1 - Uncertain about date (สับสนเรื่องวันที่)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h44(event)}>2 - Disoriented date 1-2 days (สับสนวันที่ 1-2 วัน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h45(event)}>{"3 - Disoriented date >2 days (สับสนวันที่ >2 วัน)"}</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h46(event)}>4 - Disoriented place/person (สับสนสถานที่/บุคคล)</button>
                  </div>
                </div>
              </div>
            </div>
            {/* AWS Result Banner */}
            <div className="result-banner" id="aws-result-box">
              <div className="result-header-row">
                <div>
                  <span style={{ fontWeight: "700", color: "var(--graphite)" }}>CIWA-Ar Total Score:</span>
                  <div className="score-val-large" id="aws-score-display">0 / 67</div>
                </div>
                <div>
                  <span className="risk-badge risk-low" id="aws-risk-badge">Mild Withdrawal</span>
                </div>
              </div>
              <div className="clinical-guidance-box" id="aws-guidance">
                <h5>แนวทางการรักษา (Symptom-Triggered Benzodiazepine Protocol):</h5>
                <div id="aws-treatment-text">
                  {"คะแนน < 10: Mild alcohol withdrawal — ไม่จำเป็นต้องให้ Benzodiazepines ทันที ติดตามอาการและประเมิน CIWA-Ar ทุก 4-8 ชั่วโมง"}
                </div>
              </div>
            </div>
          </div>
          {/* TAB 2: Sepsis Screening & Early Warning Scores */}
          <div className="tab-panel" id="panel-sepsis">
            <div className="sub-nav">
              <button className="sub-btn active" id="sub-btn-news2" onClick={(event) => h.current && h.current.h47(event)}>NEWS2 Score (SSC 2026 Primary Screen)</button>
              {' '}
              <button className="sub-btn" id="sub-btn-mews" onClick={(event) => h.current && h.current.h48(event)}>MEWS Score</button>
              {' '}
              <button className="sub-btn" id="sub-btn-sirs" onClick={(event) => h.current && h.current.h49(event)}>SIRS Criteria</button>
              {' '}
              <button className="sub-btn" id="sub-btn-abx" onClick={(event) => h.current && h.current.h50(event)}>Initial Antibiotics by Source</button>
            </div>
            {/* Sub panel: SIRS Criteria */}
            <div id="sepsis-sub-sirs" style={{ display: "none" }}>
              <div className="calc-card">
                <div className="calc-card-title">SIRS Criteria (Systemic Inflammatory Response Syndrome)</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-temp" onChange={(event) => h.current && h.current.h51(event)} />
                    {' '}
                    <label htmlFor="sirs-temp">
                      <strong>{"Body Temp > 38°C or < 36°C"}</strong>
                      {' '}{"(ไข้ > 38°C หรือ อุณหภูมิกาย < 36°C)"}
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-hr" onChange={(event) => h.current && h.current.h51(event)} />
                    {' '}
                    <label htmlFor="sirs-hr">
                      <strong>{"Heart Rate > 90 bpm"}</strong>
                      {' '}{"(ชีพจร > 90 ครั้ง/นาที)"}
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-rr" onChange={(event) => h.current && h.current.h51(event)} />
                    {' '}
                    <label htmlFor="sirs-rr">
                      <strong>{"Respiratory Rate > 20 /min or PaCO2 < 32 mmHg"}</strong>
                      {' '}{"(หายใจ > 20 ครั้ง/นาที)"}
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-wbc" onChange={(event) => h.current && h.current.h51(event)} />
                    {' '}
                    <label htmlFor="sirs-wbc">
                      <strong>{"WBC > 12,000 or < 4,000 /mm³ or Band form > 10%"}</strong>
                      {' '}(เม็ดเลือดขาวผิดปกติ)
                    </label>
                  </div>
                </div>
              </div>
              <div className="result-banner">
                <div className="result-header-row">
                  <div>
                    <span style={{ fontWeight: "700", color: "var(--graphite)" }}>SIRS Score Total:</span>
                    {' '}
                    <span id="sirs-score" style={{ fontSize: "1.5em", fontWeight: "700" }}>0 / 4</span>
                  </div>
                  <div id="sepsis-status-badge">
                    <span className="risk-badge risk-low">Low Risk</span>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="sepsis-guidance">
                  <h5>Sepsis Resuscitation Bundle Checklist (1-Hour Bundle):</h5>
                  <ul style={{ margin: "4px 0 0 18px", padding: "0" }}>
                    <li>เจาะ Serum Lactate และเก็บ Hemoculture 2 Mins ก่อนเริ่ม Antibiotic</li>
                    <li>ให้ Empiric IV Antibiotics ภายใน 1 ชั่วโมงแรก</li>
                    <li>
                      {"หากมี Hypotension (MAP < 65) หรือ Lactate ≥ 4 mmol/L: ให้ 0.9% NSS 30 mL/kg IV drip in 3 hr (ระวัง fluid overload ในผู้ป่วยสูงอายุ/CHF)"}
                    </li>
                    <li>
                      เริ่ม Norepinephrine IV drip เพื่อรักษา MAP ≥ 65 mmHg{' '}
                      <strong>(หมายเหตุ SSC 2026: เป้าหมาย MAP 60-65 mmHg ในผู้ใหญ่ ≥ 65 ปี)</strong>
                    </li>
                    <li>
                      <strong>SSC 2026 Update:</strong>
                      {' '}พิจารณาทำ Active Fluid Removal (De-resuscitation) หลังพ้นระยะช็อก
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            {/* Sub panel: MEWS */}
            <div id="sepsis-sub-mews" style={{ display: "none" }}>
              <div className="calc-card">
                <div className="calc-card-title">MEWS (Modified Early Warning Score)</div>
                <div className="item-grid">
                  <div className="input-group">
                    <label>Systolic BP (mmHg)</label>
                    {' '}
                    <input type="hidden" id="mews-sbp" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h52(event)}>≤ 70 (+3)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h53(event)}>71-80 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h54(event)}>81-100 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h55(event)}>101-199 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h53(event)}>≥ 200 (+2)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Heart Rate (bpm)</label>
                    {' '}
                    <input type="hidden" id="mews-hr" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h56(event)}>≤ 40 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h57(event)}>41-50 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h58(event)}>51-100 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h57(event)}>101-110 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h56(event)}>111-129 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h59(event)}>≥ 130 (+3)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Respiratory Rate (/min)</label>
                    {' '}
                    <input type="hidden" id="mews-rr" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h60(event)}>{"< 9 (+2)"}</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h61(event)}>9-14 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h62(event)}>15-20 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h60(event)}>21-29 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h63(event)}>≥ 30 (+3)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Temperature (°C)</label>
                    {' '}
                    <input type="hidden" id="mews-temp" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h64(event)}>{"< 35.0 (+2)"}</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h65(event)}>35.0-38.4 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h64(event)}>≥ 38.5 (+2)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Consciousness (AVPU)</label>
                    {' '}
                    <input type="hidden" id="mews-avpu" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h66(event)}>Alert (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h67(event)}>Voice (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h68(event)}>Pain (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h69(event)}>Unresponsive (+3)</button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="result-banner">
                <div className="result-header-row">
                  <div>
                    <span style={{ fontWeight: "700", color: "var(--graphite)" }}>MEWS Score Total:</span>
                    <div className="score-val-large" id="mews-score-val">0</div>
                  </div>
                  <div>
                    <span className="risk-badge risk-low" id="mews-risk-badge">Low Risk (0-1)</span>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="mews-guidance">
                  <strong>MEWS 0-1: Low Risk</strong>
                  {' '}— ประเมินสัญญาณชีพตามรอบปกติทุก 4-6 ชั่วโมง
                </div>
              </div>
            </div>
            {/* Sub panel: NEWS2 */}
            <div id="sepsis-sub-news2">
              <div className="calc-card">
                <div className="calc-card-title">NEWS2 (National Early Warning Score 2)</div>
                <div className="item-grid">
                  <div className="input-group">
                    <label>Respirations (/min)</label>
                    {' '}
                    <input type="hidden" id="news-rr" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h70(event)}>≤ 8 (+3)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h71(event)}>9-11 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h72(event)}>12-20 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h73(event)}>21-24 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h70(event)}>≥ 25 (+3)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>SpO2 Scale 1 (%)</label>
                    {' '}
                    <input type="hidden" id="news-spo2" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h74(event)}>≤ 91 (+3)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h75(event)}>92-93 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h76(event)}>94-95 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h77(event)}>≥ 96 (0)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Air or Oxygen</label>
                    {' '}
                    <input type="hidden" id="news-o2" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h78(event)}>Room Air (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h79(event)}>Supplemental O2 (+2)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Systolic BP (mmHg)</label>
                    {' '}
                    <input type="hidden" id="news-sbp" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h80(event)}>≤ 90 (+3)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h81(event)}>91-100 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h82(event)}>101-110 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h83(event)}>111-219 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h80(event)}>≥ 220 (+3)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Pulse Rate (bpm)</label>
                    {' '}
                    <input type="hidden" id="news-hr" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h84(event)}>≤ 40 (+3)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h85(event)}>41-50 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h86(event)}>51-90 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h85(event)}>91-110 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h87(event)}>111-130 (+2)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h84(event)}>≥ 131 (+3)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Consciousness (AVPU)</label>
                    {' '}
                    <input type="hidden" id="news-avpu" defaultValue="0" />
                    <div className="choice-group vertical">
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h88(event)}>Alert (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h89(event)}>CVPU / New Confusion / Voice / Pain / Unresponsive (+3)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Temperature (°C)</label>
                    {' '}
                    <input type="hidden" id="news-temp" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h90(event)}>≤ 35.0 (+3)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h91(event)}>35.1-36.0 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h92(event)}>36.1-38.0 (0)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h91(event)}>38.1-39.0 (+1)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h93(event)}>≥ 39.1 (+2)</button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="result-banner">
                <div className="result-header-row">
                  <div>
                    <span style={{ fontWeight: "700", color: "var(--graphite)" }}>NEWS2 Score Total:</span>
                    <div className="score-val-large" id="news2-score-val">0</div>
                  </div>
                  <div>
                    <span className="risk-badge risk-low" id="news2-risk-badge">Low Clinical Risk</span>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="news2-guidance">NEWS2 0-4: ประเมินสัญญาณชีพตามรอบปกติทุก 4-6 ชั่วโมง</div>
              </div>
            </div>
            {/* Sub panel: Antibiotics */}
            <div id="sepsis-sub-abx" style={{ display: "none" }}>
              <div className="calc-card">
                <div className="calc-card-title">Initial Empiric Antibiotics Selection by Infection Source</div>
                <div className="input-group" style={{ marginBottom: "16px" }}>
                  <label>เลือกตำแหน่งหรือจุดกำเนิดการติดเชื้อ (Source of Infection):</label>
                  {' '}
                  <input type="hidden" id="sepsis-source-select" defaultValue="unknown" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h94(event)}>1. Unknown / Undifferentiated Sepsis (ไม่ทราบสาเหตุชัดเจน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h95(event)}>2. Pulmonary (Community-Acquired Pneumonia / HAP)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h96(event)}>3. Intra-abdominal Infection / Peritonitis / Cholangitis</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h97(event)}>4. Urinary Tract Infection / Pyelonephritis / Urosepsis</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h98(event)}>5. Skin & Soft Tissue / Cellulitis / Necrotizing Fasciitis</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h99(event)}>6. Central Nervous System (Acute Bacterial Meningitis)</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="abx-recommendation-box" style={{ borderLeftColor: "var(--signal-orange)" }}>
                  <h4 style={{ margin: "0 0 8px 0", color: "var(--ink)" }} id="abx-title">Unknown / Undifferentiated Sepsis:</h4>
                  <div id="abx-detail-text">
                    <strong>Empiric First-line:</strong>
                    {' '}Ceftriaxone 2 g IV OD
                    <br />
                    <em>หากมีภาวะเสี่ยงต่อ Pseudomonas infection (เช่น Neutropenia, Structural lung disease, Recent ICU):</em>
                    {' '}Cefepime 2 g IV q 8h หรือ Piperacillin/Tazobactam 4.5 g IV q 6h
                    <br />
                    <em>หากสงสัย MRSA (เช่น มีสายสวนหลอดเลือดดำ, ผื่นติดเชื้อ):</em>
                    {' '}เพิ่ม Vancomycin 15-20 mg/kg IV q 8-12h
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* TAB 3: ABCD2 Score */}
          <div className="tab-panel" id="panel-abcd2">
            <div className="calc-card">
              <div className="calc-card-title">ABCD2 Score for TIA Stroke Risk Stratification</div>
              <div className="item-grid">
                <div className="input-group">
                  <label>A - Age (อายุ)</label>
                  {' '}
                  <input type="hidden" id="abcd2-age" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h100(event)}>{"< 60 ปี (0 คะแนน)"}</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h101(event)}>≥ 60 ปี (+1 คะแนน)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>B - Blood Pressure (ความดันโลหิต)</label>
                  {' '}
                  <input type="hidden" id="abcd2-bp" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h102(event)}>{"SBP < 140 และ DBP < 90 mmHg (0 คะแนน)"}</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h103(event)}>SBP ≥ 140 หรือ DBP ≥ 90 mmHg (+1 คะแนน)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>C - Clinical Features (อาการทางคลินิก)</label>
                  {' '}
                  <input type="hidden" id="abcd2-clinical" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h104(event)}>อาการอื่นๆ (0 คะแนน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h105(event)}>พูดไม่ชัด/สื่อความหมายไม่ได้ โดยไม่มีแขนขาอ่อนแรง (+1 คะแนน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h106(event)}>แขนหรือขาอ่อนแรงซีกใดซีกหนึ่ง (Unilateral weakness) (+2 คะแนน)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>D - Duration of Symptoms (ระยะเวลาที่มีอาการ)</label>
                  {' '}
                  <input type="hidden" id="abcd2-duration" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h107(event)}>{"< 10 นาที (0 คะแนน)"}</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h108(event)}>10 - 59 นาที (+1 คะแนน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h109(event)}>≥ 60 นาที (+2 คะแนน)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>D - Diabetes Mellitus (เบาหวาน)</label>
                  {' '}
                  <input type="hidden" id="abcd2-dm" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h110(event)}>ไม่มีประวัติเบาหวาน (0 คะแนน)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h111(event)}>มีประวัติเบาหวาน (+1 คะแนน)</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="result-banner">
              <div className="result-header-row">
                <div>
                  <span style={{ fontWeight: "700", color: "var(--graphite)" }}>ABCD2 Total Score:</span>
                  <div className="score-val-large" id="abcd2-score-val">0 / 7</div>
                </div>
                <div>
                  <span className="risk-badge risk-low" id="abcd2-risk-badge">Low 2-Day Stroke Risk (1.0%)</span>
                </div>
              </div>
              <div className="clinical-guidance-box" id="abcd2-guidance">
                <strong>แนวทางดูแลรักษา TIA:</strong>
                {' '}คะแนน 0-3 ความเสี่ยงต่ำ พิจารณาตรวจหาสาเหตุ TIA (Carotid Doppler, Echo, Holter) และเริ่ม Antiplatelet single agent (Aspirin 81-325 mg/day)
              </div>
            </div>
          </div>
          {/* TAB 4: HEART Score */}
          <div className="tab-panel" id="panel-heart">
            <div className="calc-card">
              <div className="calc-card-title">HEART Score for ED Chest Pain Evaluation</div>
              <div className="item-grid">
                <div className="input-group">
                  <label>H - History (ประวัติเจ็บแน่นหน้าอก)</label>
                  {' '}
                  <input type="hidden" id="heart-history" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h112(event)}>0 - Slightly suspicious (สงสัยน้อยมาก)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h113(event)}>1 - Moderately suspicious (สงสัยปานกลาง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h114(event)}>2 - Highly suspicious (สงสัยสูง แน่นหน้าอกร้าวไปแขน/กราม)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>E - ECG (คลื่นไฟฟ้าหัวใจ)</label>
                  {' '}
                  <input type="hidden" id="heart-ecg" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h115(event)}>0 - Normal (ปกติ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h116(event)}>1 - Non-specific repolarization / LBBB / Pacemaker</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h117(event)}>2 - Significant ST-depression (ST-segment ลดลงชัดเจน)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>A - Age (อายุ)</label>
                  {' '}
                  <input type="hidden" id="heart-age" defaultValue="0" />
                  <div className="choice-group">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h118(event)}>{"0 - < 45 ปี"}</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h119(event)}>1 - 45 - 64 ปี</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h120(event)}>2 - ≥ 65 ปี</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>R - Risk Factors (ปัจจัยเสี่ยง CAD)</label>
                  {' '}
                  <input type="hidden" id="heart-risk" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h121(event)}>0 - No known risk factors (ไม่มีปัจจัยเสี่ยง)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h122(event)}>1 - 1 or 2 risk factors (มีปัจจัยเสี่ยง 1-2 ข้อ)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h123(event)}>2 - ≥ 3 risk factors or history of CAD (มี ≥3 ข้อ หรือมีประวัติ CAD)</button>
                  </div>
                </div>
                <div className="input-group">
                  <label>T - Initial Troponin (ผล Troponin แรกรับ)</label>
                  {' '}
                  <input type="hidden" id="heart-trop" defaultValue="0" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h124(event)}>0 - Normal limit (ปกติ ≤ Normal limit)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h125(event)}>1 - 1-3x normal limit (สูงกว่าปกติ 1-3 เท่า)</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h126(event)}>{"2 - > 3x normal limit (สูงกว่าปกติ > 3 เท่า)"}</button>
                  </div>
                </div>
              </div>
            </div>
            <div className="result-banner">
              <div className="result-header-row">
                <div>
                  <span style={{ fontWeight: "700", color: "var(--graphite)" }}>HEART Score Total:</span>
                  <div className="score-val-large" id="heart-score-val">0 / 10</div>
                </div>
                <div>
                  <span className="risk-badge risk-low" id="heart-risk-badge">Low Risk (0.9-1.7% MACE)</span>
                </div>
              </div>
              <div className="clinical-guidance-box" id="heart-guidance">
                <strong>ข้อแนะนำ:</strong>
                {' '}คะแนน 0-3 ความเสี่ยงต่ำ โอกาสเกิด MACE ใน 6 สัปดาห์ต่ำ สามารถพิจารณาให้กลับบ้านได้พร้อมนัดตรวจติดตาม
              </div>
            </div>
          </div>
          {/* TAB 5: GRACE Score */}
          <div className="tab-panel" id="panel-grace">
            <div className="calc-card">
              <div className="calc-card-title">GRACE Risk Score (Global Registry of Acute Coronary Events)</div>
              <div className="item-grid">
                <div className="input-group">
                  <label htmlFor="grace-age">Age (อายุ - ปี)</label>
                  {' '}
                  <input type="number" id="grace-age" defaultValue="60" min="18" max="110" onInput={(event) => h.current && h.current.h127(event)} />
                </div>
                <div className="input-group">
                  <label htmlFor="grace-hr">Heart Rate (ชีพจร - bpm)</label>
                  {' '}
                  <input type="number" id="grace-hr" defaultValue="80" min="30" max="220" onInput={(event) => h.current && h.current.h127(event)} />
                </div>
                <div className="input-group">
                  <label htmlFor="grace-sbp">Systolic BP (mmHg)</label>
                  {' '}
                  <input type="number" id="grace-sbp" defaultValue="120" min="50" max="260" onInput={(event) => h.current && h.current.h127(event)} />
                </div>
                <div className="input-group">
                  <label htmlFor="grace-cr">Serum Creatinine (mg/dL)</label>
                  {' '}
                  <input type="number" id="grace-cr" defaultValue="1.0" step="0.1" min="0.2" max="15.0" onInput={(event) => h.current && h.current.h127(event)} />
                </div>
                <div className="input-group">
                  <label>Killip Class</label>
                  {' '}
                  <input type="hidden" id="grace-killip" defaultValue="1" />
                  <div className="choice-group vertical">
                    <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h128(event)}>Class I - No heart failure</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h129(event)}>Class II - Rales, JVD, S3 gallop</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h130(event)}>Class III - Frank pulmonary edema</button>
                    {' '}
                    <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h131(event)}>Class IV - Cardiogenic shock</button>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginTop: "16px" }}>
                <div className="check-item">
                  <input type="checkbox" id="grace-arrest" onChange={(event) => h.current && h.current.h127(event)} />
                  {' '}
                  <label htmlFor="grace-arrest">Cardiac Arrest at Admission (+39)</label>
                </div>
                <div className="check-item">
                  <input type="checkbox" id="grace-st" onChange={(event) => h.current && h.current.h127(event)} />
                  {' '}
                  <label htmlFor="grace-st">ST-segment Deviation (+28)</label>
                </div>
                <div className="check-item">
                  <input type="checkbox" id="grace-enzyme" onChange={(event) => h.current && h.current.h127(event)} defaultChecked />
                  {' '}
                  <label htmlFor="grace-enzyme">Elevated Cardiac Enzymes/Troponin (+14)</label>
                </div>
              </div>
            </div>
            <div className="result-banner">
              <div className="result-header-row">
                <div>
                  <span style={{ fontWeight: "700", color: "var(--graphite)" }}>GRACE Score:</span>
                  <div className="score-val-large" id="grace-score-val">122</div>
                </div>
                <div>
                  <span className="risk-badge risk-mod" id="grace-risk-badge">Intermediate Risk (109-140)</span>
                </div>
              </div>
              <div className="clinical-guidance-box" id="grace-guidance">
                <strong>การจัดกลุ่มความเสี่ยง NSTEMI:</strong>
                {' '}คะแนน 109-140 ความเสี่ยงปานกลาง (In-hospital mortality 1-3%) — แนะนำ Invasive Strategy ภายใน 72 ชั่วโมง
              </div>
            </div>
          </div>
          {/* TAB 6: PE Risk & Probability */}
          <div className="tab-panel" id="panel-pe">
            <div className="sub-nav">
              <button className="sub-btn active" id="sub-btn-wells" onClick={(event) => h.current && h.current.h132(event)}>Wells' Criteria for PE</button>
              {' '}
              <button className="sub-btn" id="sub-btn-geneva" onClick={(event) => h.current && h.current.h133(event)}>Revised Geneva Score</button>
              {' '}
              <button className="sub-btn" id="sub-btn-perc" onClick={(event) => h.current && h.current.h134(event)}>PERC Rule (Rule-Out)</button>
            </div>
            {/* Wells Criteria */}
            <div id="pe-sub-wells">
              <div className="calc-card">
                <div className="calc-card-title">Wells' Criteria for Pulmonary Embolism</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="wells-dvt" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-dvt">
                      Clinical signs and symptoms of DVT (ขาบวม ปวด ขาโตข้างเดียว){' '}
                      <strong>[+3.0]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-alt" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-alt">
                      PE is #1 diagnosis OR equally likely as other diagnosis{' '}
                      <strong>[+3.0]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-hr" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-hr">
                      {"Heart rate > 100 bpm"}{' '}
                      <strong>[+1.5]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-immob" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-immob">
                      Immobilization ≥ 3 days OR surgery in past 4 weeks{' '}
                      <strong>[+1.5]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-prev" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-prev">
                      Previous objectively diagnosed PE or DVT{' '}
                      <strong>[+1.5]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-hemo" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-hemo">
                      Hemoptysis (ไอเป็นเลือด){' '}
                      <strong>[+1.0]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-ca" onChange={(event) => h.current && h.current.h135(event)} />
                    {' '}
                    <label htmlFor="wells-ca">
                      Malignancy with active treatment within 6 months or palliative{' '}
                      <strong>[+1.0]</strong>
                    </label>
                  </div>
                </div>
              </div>
              <div className="result-banner">
                <div className="result-header-row">
                  <div>
                    <span style={{ fontWeight: "700", color: "var(--graphite)" }}>Wells' PE Score:</span>
                    <div className="score-val-large" id="wells-score-val">0.0</div>
                  </div>
                  <div>
                    <span className="risk-badge risk-low" id="wells-risk-badge">PE Unlikely (≤ 4.0)</span>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="wells-guidance">
                  <strong>คำแนะนำ 2-Tier Strategy:</strong>
                  {' '}คะแนน ≤ 4.0 (PE Unlikely) — แนะนำส่งตรวจ High Sensitivity D-dimer หาก D-dimer ปกติ สามารถ Rule out PE ได้โดยไม่ต้องทำ CTA
                </div>
              </div>
            </div>
            {/* Geneva Score */}
            <div id="pe-sub-geneva" style={{ display: "none" }}>
              <div className="calc-card">
                <div className="calc-card-title">Revised Geneva Score for PE</div>
                <div className="item-grid">
                  <div className="input-group">
                    <label>Age (อายุ)</label>
                    {' '}
                    <input type="hidden" id="geneva-age" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h136(event)}>{"< 65 ปี (0 คะแนน)"}</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h137(event)}>≥ 65 ปี (+1 คะแนน)</button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Heart Rate (ชีพจร)</label>
                    {' '}
                    <input type="hidden" id="geneva-hr" defaultValue="0" />
                    <div className="choice-group">
                      <button type="button" className="choice-btn selected" onClick={(event) => h.current && h.current.h138(event)}>{"< 75 bpm (0 คะแนน)"}</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h139(event)}>75 - 94 bpm (+3 คะแนน)</button>
                      {' '}
                      <button type="button" className="choice-btn" onClick={(event) => h.current && h.current.h140(event)}>≥ 95 bpm (+5 คะแนน)</button>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-prev" onChange={(event) => h.current && h.current.h141(event)} />
                    {' '}
                    <label htmlFor="geneva-prev">Previous DVT or PE (+3)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-surg" onChange={(event) => h.current && h.current.h141(event)} />
                    {' '}
                    <label htmlFor="geneva-surg">Surgery or lower limb fracture in past month (+2)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-ca" onChange={(event) => h.current && h.current.h141(event)} />
                    {' '}
                    <label htmlFor="geneva-ca">Active malignant solid tumor or hematologic malignancy (+2)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-leg-pain" onChange={(event) => h.current && h.current.h141(event)} />
                    {' '}
                    <label htmlFor="geneva-leg-pain">Unilateral lower limb pain (+3)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-hemo" onChange={(event) => h.current && h.current.h141(event)} />
                    {' '}
                    <label htmlFor="geneva-hemo">Hemoptysis (+2)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-palp" onChange={(event) => h.current && h.current.h141(event)} />
                    {' '}
                    <label htmlFor="geneva-palp">Pain on deep vein palpation & unilateral edema (+4)</label>
                  </div>
                </div>
              </div>
              <div className="result-banner">
                <div className="result-header-row">
                  <div>
                    <span style={{ fontWeight: "700", color: "var(--graphite)" }}>Geneva Score Total:</span>
                    <div className="score-val-large" id="geneva-score-val">0</div>
                  </div>
                  <div>
                    <span className="risk-badge risk-low" id="geneva-risk-badge">Low Risk (8% PE Probability)</span>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="geneva-guidance">Geneva Score 0-3 (Low Risk): พิจารณาตรวจ D-dimer เพื่อ Rule-out</div>
              </div>
            </div>
            {/* PERC Rule */}
            <div id="pe-sub-perc" style={{ display: "none" }}>
              <div className="calc-card">
                <div className="calc-card-title">Pulmonary Embolism Rule-out Criteria (PERC Rule)</div>
                <p style={{ fontSize: "13px", color: "var(--graphite)", marginTop: "-8px", marginBottom: "14px" }}>
                  ใช้ในผู้ป่วยที่มีความเสี่ยงต่อ PE ต่ำ (Low risk / PE unlikely) หากเข้าเกณฑ์ครบทั้ง 8 ข้อ สามารถ Rule out PE ได้โดยไม่ต้องส่ง D-dimer หรือ CTA
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="perc-age" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-age">{"1. Age < 50 years (อายุ < 50 ปี)"}</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-hr" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-hr">{"2. Pulse < 100 bpm (ชีพจร < 100 ครั้ง/นาที)"}</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-spo2" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-spo2">3. SaO2 ≥ 95% on room air (ความอิ่มตัวออกซิเจนในเลือด ≥ 95% ในอากาศปกติ)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-prev" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-prev">4. No prior DVT or PE (ไม่มีประวัติ DVT หรือ PE ในอดีต)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-surg" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-surg">5. No recent surgery or trauma ≤ 4 weeks (ไม่มีผ่าตัด/อุบัติเหตุใน 4 สัปดาห์)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-hemo" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-hemo">6. No hemoptysis (ไม่มีอาการไอเป็นเลือด)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-estrogen" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-estrogen">7. No estrogen use (ไม่ได้ใช้ยาคุมกำเนิดชนิดฮอร์โมน/Estrogen)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-leg" onChange={(event) => h.current && h.current.h142(event)} />
                    {' '}
                    <label htmlFor="perc-leg">8. No unilateral leg swelling (ไม่มีขาบวมโตข้างเดียว)</label>
                  </div>
                </div>
              </div>
              <div className="result-banner">
                <div className="result-header-row">
                  <div>
                    <span style={{ fontWeight: "700", color: "var(--graphite)" }}>PERC Criteria Met:</span>
                    <div className="score-val-large" id="perc-score-val">0 / 8</div>
                  </div>
                  <div>
                    <span className="risk-badge risk-high" id="perc-risk-badge">PERC Positive (Rule-out failed)</span>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="perc-guidance">
                  เข้าเกณฑ์ไม่ครบ 8 ข้อ (0/8): มีปัจจัยเสี่ยง (PERC Positive) ไม่สามารถ Rule out PE ได้ แนะนำพิจารณาตรวจ D-dimer เพิ่มเติม
                </div>
              </div>
            </div>
          </div>
          {/* Clinical Evidence & Guidelines Drawer */}
          <div className="reference-card no-print" style={{ marginTop: "24px", padding: "14px 18px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "12.5px", color: "var(--color-muted)" }}>
            <details>
              <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Scoring Evidence & SSC 2026)</span>
                {' '}
                <span style={{ fontSize: "11px", color: "var(--color-muted)" }}>SSC 2026 / CIWA-Ar / HEART / Wells & PERC / ABCD2</span>
              </summary>
              <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
                <ul style={{ margin: "0", paddingLeft: "18px" }}>
                  <li>
                    <strong>Surviving Sepsis Campaign (SSC 2026):</strong>
                    {' '}NEWS2/SIRS recommended for hospital screening; qSOFA is formally deprecated as single screen. Norepinephrine first-line vasopressor targeting MAP ≥ 65 mmHg (60-65 mmHg in age ≥ 65y). 1-hour resuscitation bundle with dynamic fluid responsiveness assessment.
                  </li>
                  <li>
                    <strong>CIWA-Ar (Clinical Institute Withdrawal Assessment for Alcohol):</strong>
                    {' '}Validated 10-item scale for symptom-triggered benzodiazepine therapy (Mild ≤9, Moderate 10-18, Severe ≥19).
                  </li>
                  <li>
                    <strong>HEART Score for Chest Pain:</strong>
                    {' '}{"History, ECG, Age, Risk factors, Troponin (Low risk 0-3: <1.7% MACE, safe for early discharge; Moderate 4-6; High 7-10)."}
                  </li>
                  <li>
                    <strong>Wells PE Score & PERC Rule:</strong>
                    {' '}{"2-tier (Unlikely ≤4.0, Likely >4.0). In low-risk/PE-unlikely patients, PERC Rule (all 8 criteria negative) safely excludes PE without D-dimer or imaging (Ann Emerg Med. 2008;52(4):377-383)."}
                  </li>
                  <li>
                    <strong>ABCD2 Score for TIA:</strong>
                    {' '}2-day stroke risk assessment (Age, BP, Clinical features, Duration, Diabetes). High score 6-7 predicts 8.1% 48-hour stroke risk requiring immediate dual antiplatelet therapy and neurovascular admission.
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
      {' '}
      {' '}
      {' '}
    </PageShell>
  );
}
