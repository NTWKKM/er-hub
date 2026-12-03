import { useEffect, useRef } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './resus-timer.css?inline';
import { mount } from './scripts/resus-timer.js';

// Cardiac arrest timer, metronome and event log (ACLS / PALS 2025-2026).
export default function ResusTimer() {
  const h = useRef(null);
  useEffect(() => {
    const m = mount();
    h.current = m.handlers;
    return () => { h.current = null; m.cleanup(); };
  }, []);
  return (
    <PageShell
      title="Resuscitation Timer & ACLS 2026 Guide — ED MNRH"
      barTitle={"Resuscitation Timer — ACLS 2026"}
      bodyClass=""
      sheets={[...BASE_SHEETS, pageCss]}
    >
      <div id="nav-container" className="no-print"></div>
      <div className="container">
        {/* Patient mode, metronome and sound */}
        <header className="resus-header no-print">
          <div className="header-tools">
            <select aria-label="Patient mode (adult or pediatric)" id="patient-mode" className="tool-btn" onChange={(event) => h.current && h.current.h0(event)} title="Patient Mode">
              <option value="adult">Adult (≥ Puberty)</option>
              <option value="pediatric">Child (1 yr - Puberty)</option>
              <option value="infant">{"Infant (< 1 yr)"}</option>
            </select>
            <button className="tool-btn" id="btn-metronome" onClick={(event) => h.current && h.current.h1(event)} title="CPR Metronome: 110 bpm (100-120 bpm guideline range)">
              <span className="metro-pulse" id="metro-dot"></span>
              {' '}
              <span>Metronome 110 bpm</span>
            </button>
            {' '}
            <button className="tool-btn" id="btn-mute" onClick={(event) => h.current && h.current.h2(event)} title="Audio Alerts">
              <span id="mute-icon">Sound on</span>
            </button>
          </div>
        </header>
        {/* Main Timer Dashboard Deck */}
        <div className="resus-dashboard no-print" id="resus-dashboard">
          <div className="timer-hero-grid">
            <div className="total-time-box">
              <span className="timer-label">Total Code Time</span>
              <div className="digital-clock" id="total-clock">00:00</div>
            </div>
            <div className="cycle-time-box">
              <div className="cycle-header">
                <span className="cycle-title" id="cycle-label">Cycle 1 (2:00 CPR)</span>
                {' '}
                <span className="cycle-clock" id="cycle-clock">02:00</span>
              </div>
              <div className="cycle-progress-bar-wrap">
                <div className="cycle-progress-bar" id="cycle-bar"></div>
              </div>
            </div>
          </div>
          {/* 2-Minute Alert Strobe Banner */}
          <div className="cycle-alert-banner" id="cycle-alert-banner">
            <span>{"2-MINUTE CYCLE COMPLETE: 1) Pause CPR <10s 2) Check Rhythm/Pulse 3) Switch Compressor 4) Check ETCO2"}</span>
            {' '}
            <button className="tool-btn" style={{ background: "var(--color-surface)", color: "var(--color-print-ink)" }} onClick={(event) => h.current && h.current.h3(event)}>Acknowledge</button>
          </div>
          {/* Main Control Buttons */}
          <div className="main-controls">
            <button className="btn-ctrl btn-start-code" id="btn-start" onClick={(event) => h.current && h.current.h4(event)}>Start Resuscitation</button>
            {' '}
            <button className="btn-ctrl btn-pause-code" id="btn-pause" onClick={(event) => h.current && h.current.h5(event)} disabled>Pause</button>
            {' '}
            <button className="btn-ctrl btn-rosc-code" id="btn-rosc" onClick={(event) => h.current && h.current.h6(event)} disabled>ROSC Achieved</button>
            {' '}
            <button className="btn-ctrl btn-reset-code" id="btn-reset" onClick={(event) => h.current && h.current.h7(event)}>↺ Reset</button>
          </div>
          {/* Adaptive Clinical Guidance */}
          <div className="guidance-bar" id="guidance-bar">
            <div id="guidance-text">
              <strong>ACLS 2026:</strong>
              {' '}{"Push hard (5–6 cm), push fast (100–120/min), complete chest recoil, minimize interruptions (CCF > 80%)."}
            </div>
            <div className="epi-timer-pill" id="epi-pill" style={{ display: "none" }}>
              <span>Epi Interval:</span>
              {' '}
              <span id="epi-pill-time">--:--</span>
            </div>
          </div>
        </div>
        {/* Action Columns Grid (Rhythms, Defibrillation, Medications) */}
        <div className="action-columns no-print">
          {/* Rhythm & Defibrillation Panel */}
          <div className="card-panel">
            <div className="card-panel-title">
              <span>1. Rhythm Check & Defibrillation</span>
              {' '}
              <small style={{ color: "var(--graphite)" }}>{"Every 2 min (<10s pause)"}</small>
            </div>
            <div className="rhythm-toggle-group">
              <button className="btn-rhythm btn-rhythm-shockable" id="btn-rhythm-shockable" onClick={(event) => h.current && h.current.h8(event)} disabled>
                Shockable
                <br />
                <small style={{ fontWeight: "normal" }}>VF / Pulseless VT</small>
              </button>
              {' '}
              <button className="btn-rhythm btn-rhythm-nonshockable" id="btn-rhythm-nonshockable" onClick={(event) => h.current && h.current.h9(event)} disabled>
                Non-Shockable
                <br />
                <small style={{ fontWeight: "normal" }}>PEA / Asystole</small>
              </button>
            </div>
            <div className="shock-dock">
              <select aria-label="Defibrillation shock energy (J)" className="shock-energy-select" id="shock-energy-select" disabled></select>
              <button className="btn-shock-fire" id="btn-shock" onClick={(event) => h.current && h.current.h10(event)} disabled>Deliver Shock</button>
            </div>
            <div className="persisting-vf-alert" id="persisting-vf-alert">
              <strong>Persisting/Refractory VF (≥3 shocks):</strong>
              {' '}ตรวจสอบตำแหน่ง Pad และพิจารณา{' '}
              <strong>Vector Change (AP Placement)</strong>
              {' '}หรือ{' '}
              <strong>DSED</strong>
              {' '}พร้อมให้ Antiarrhythmic.
            </div>
          </div>
          {/* Core Medications Panel */}
          <div className="card-panel">
            <div className="card-panel-title">
              <span>2. Core Medications</span>
              {' '}
              <small style={{ color: "var(--graphite)" }}>IV / IO Access</small>
            </div>
            {/* Epinephrine */}
            <div className="med-action-block">
              <button className="btn-med btn-med-epi" id="btn-med-epi" onClick={(event) => h.current && h.current.h11(event)} disabled>
                <span>
                  Epinephrine{' '}
                  <span id="epi-dose-label">1 mg IV/IO</span>
                </span>
                {' '}
                <span id="badge-epi-count">Dose #1</span>
              </button>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "4px" }}>
                <small style={{ color: "var(--graphite)", fontSize: "11.5px" }}>Non-shockable: ให้ทันที | Shockable: ให้หลัง Shock #2</small>
                {' '}
                <span id="epi-last-given" style={{ fontSize: "11.5px", color: "var(--graphite)" }}>ยังไม่ได้ให้</span>
              </div>
            </div>
            {/* Antiarrhythmics */}
            <div className="med-action-block">
              <div className="med-row">
                <button className="btn-med btn-med-amio" id="btn-med-amio" onClick={(event) => h.current && h.current.h12(event)} disabled>
                  <span>
                    Amiodarone{' '}
                    <span id="amio-dose-label">300 mg</span>
                  </span>
                  {' '}
                  <span id="badge-amio-count">Dose #1</span>
                </button>
                {' '}
                <button className="btn-med btn-med-lido" id="btn-med-lido" onClick={(event) => h.current && h.current.h13(event)} disabled title="Lidocaine 1-1.5 mg/kg (Dose 1) or 0.5-0.75 mg/kg (Dose 2)">
                  <span>
                    Lidocaine{' '}
                    <span id="lido-dose-label">1-1.5 mg/kg</span>
                  </span>
                </button>
              </div>
              <small style={{ color: "var(--graphite)", fontSize: "11.5px", marginTop: "4px", display: "block" }}>ข้อบ่งชี้: Refractory VF/pVT หลัง Shock ครั้งที่ 2–3</small>
            </div>
            {/* Special Resuscitation Meds Quick Bar */}
            <div style={{ marginTop: "10px", borderTop: "1px solid var(--rule)", paddingTop: "8px" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", color: "var(--graphite)", marginBottom: "6px", display: "flex", justifyContent: "space-between", fontFamily: "var(--font-ui)" }}>
                <span>Special Resuscitation Drugs</span>
                {' '}
                <a href="#drug-guide-drawer" onClick={(event) => h.current && h.current.h14(event)} style={{ color: "var(--accent-cyan)", fontWeight: "600", textDecoration: "none" }}>ดูข้อบ่งชี้</a>
              </div>
              <div className="special-meds-grid">
                <button className="btn-quick-med" onClick={(event) => h.current && h.current.h15(event)} disabled>
                  <span>Calcium Gluconate</span>
                  {' '}
                  <span className="dose-sub">10% 10-20 mL (1-2g)</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={(event) => h.current && h.current.h16(event)} disabled>
                  <span>Sodium Bicarb</span>
                  {' '}
                  <span className="dose-sub">7.5% 50 mEq (50 mL)</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={(event) => h.current && h.current.h17(event)} disabled>
                  <span>Magnesium SO4</span>
                  {' '}
                  <span className="dose-sub">2g IV in D5W 10mL</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={(event) => h.current && h.current.h18(event)} disabled>
                  <span>Push-Dose Epi</span>
                  {' '}
                  <span className="dose-sub">10-20 mcg (10mcg/mL)</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={(event) => h.current && h.current.h19(event)} disabled>
                  <span>Intralipid 20%</span>
                  {' '}
                  <span className="dose-sub">1.5 mL/kg Bolus</span>
                </button>
                {' '}
                <button className="btn-quick-med" onClick={(event) => h.current && h.current.h20(event)} disabled>
                  <span>Naloxone</span>
                  {' '}
                  <span className="dose-sub">0.4 - 2 mg IV/IO/IM</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 1: Clinical Indications Guide for Resus Meds */}
        <div className="collapsible-drawer no-print" id="drug-guide-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded="false" onClick={(event) => h.current && h.current.h21(event)} onKeyDown={(event) => h.current && h.current.h22(event)}>
            <span>คำแนะนำการใช้ยาในภาวะฉุกเฉิน (Resuscitation Drug Indications Guide)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-drug-guide">▼</span>
          </div>
          <div className="drawer-body" id="body-drug-guide">
            <div className="drug-guide-grid">
              <div className="drug-guide-card">
                <h4>Epinephrine (1:10,000 IV/IO)</h4>
                <span className="indication-tag">Cardiac Arrest ทุก Rhythm</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}1 mg IV/IO ทุก 3–5 นาที ตามด้วย NSS flush 20 mL.
                </p>
                <p>
                  <strong>ข้อบ่งชี้ & จังหวะการให้:</strong>
                </p>
                <p>
                  •{' '}
                  <em>Non-shockable (Asystole/PEA):</em>
                  {' '}ให้ทันทีที่เปิดเส้นได้ (As soon as feasible) เพื่อเพิ่ม Coronary Perfusion Pressure.
                </p>
                <p>
                  •{' '}
                  <em>Shockable (VF/pVT):</em>
                  {' '}ให้หลังจากการ Defibrillate ครั้งที่ 2 ล้มเหลว (Cycle 2–3).
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Amiodarone / Lidocaine</h4>
                <span className="indication-tag">Refractory VF / Pulseless VT</span>
                <p>
                  <strong>ขนาด Amiodarone:</strong>
                  {' '}Dose 1: 300 mg bolus, Dose 2: 150 mg bolus.
                </p>
                <p>
                  <strong>ขนาด Lidocaine:</strong>
                  {' '}Dose 1: 1–1.5 mg/kg, Dose 2: 0.5–0.75 mg/kg (Max รวม 3 mg/kg).
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}ให้เมื่อ Shockable Rhythm ดื้อต่อการช็อกไฟฟ้าตั้งแต่ 2–3 ครั้งขึ้นไป เพื่อเพิ่มโอกาสเกิด ROSC.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Calcium Gluconate / Chloride 10%</h4>
                <span className="indication-tag">Hyperkalemia / CCB Overdose / Hypocalcemia</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}Calcium Gluconate 10% 10–30 mL (1–3 g) หรือ Calcium Chloride 10% 5–10 mL (500–1000 mg) IV/IO.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}1) ผู้ป่วยฟอกไต/ESRD ที่สงสัย Hyperkalemia 2) สงสัยพิษ Calcium Channel Blocker 3) Severe Hypocalcemia หรือ Hypermagnesemia.
                </p>
                <p>
                  <em>*ข้อควรระวัง:</em>
                  {' '}ห้ามให้แบบ Routine หากไม่มีข้อบ่งชี้ และห้ามฉีดพร้อม Bicarb ในสายเดียวกัน.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Sodium Bicarbonate (7.5% / 8.4%)</h4>
                <span className="indication-tag">Acidosis / Hyperkalemia / TCA Overdose</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}1 mEq/kg (50 mL = 50 mEq) IV/IO push ช้าๆ.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}1) Known Pre-existing Severe Metabolic Acidosis (เช่น DKA, Sepsis) 2) Severe Hyperkalemia 3) พิษจากยา TCA / Sodium channel blocker (QRS กว้าง).
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Magnesium Sulfate</h4>
                <span className="indication-tag">Torsades de Pointes / Eclampsia</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}1–2 g IV/IO เจือจางใน D5W/NSS 10 mL push ใน 1–2 นาที.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}Polymorphic VT ร่วมกับ Prolonged QT interval (Torsades de Pointes) หรือภาวะชักจาก Eclampsia.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Push-Dose Epinephrine (10 mcg/mL)</h4>
                <span className="indication-tag">Peri-arrest Severe Hypotension</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}0.5–2 mL (5–20 mcg) IV push ทุก 2–5 นาที.
                </p>
                <p>
                  <strong>วิธีผสม:</strong>
                  {' '}Epi 1:1,000 (1 mg/mL) 1 mL + NSS 99 mL = 10 mcg/mL.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}ช่วยประคองความดันขณะรอตั้งสาย Norepinephrine / Epinephrine Drip หลัง ROSC หรือช่วง Periarrest.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>20% Lipid Emulsion (Intralipid)</h4>
                <span className="indication-tag">LAST (Local Anesthetic Toxicity)</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}Bolus 1.5 mL/kg ใน 2–3 นาที ตามด้วย Infusion 0.25 mL/kg/min.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}พิษจากยาชาเฉพาะที่ (Lidocaine, Bupivacaine) หรือยา Lipophilic รุนแรงที่ไม่ตอบสนองต่อการรักษามาตรฐาน.
                </p>
              </div>
              <div className="drug-guide-card">
                <h4>Naloxone</h4>
                <span className="indication-tag">Opioid Overdose / Respiratory Arrest</span>
                <p>
                  <strong>ขนาด:</strong>
                  {' '}0.4–2 mg IV/IO/IM/IN ซ้ำได้ทุก 2–3 นาที.
                </p>
                <p>
                  <strong>ข้อบ่งชี้:</strong>
                  {' '}สงสัยภาวะหยุดหายใจจากพิษกลุ่ม Opioid (รูม่านตาหดเล็ก Pinpoint pupils, ประวัติใช้ยาแก้ปวด/สารเสพติด).
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 2: 5 H's & 5 T's Diagnostic Checklist */}
        <div className="collapsible-drawer no-print" id="ht-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded="false" onClick={(event) => h.current && h.current.h23(event)} onKeyDown={(event) => h.current && h.current.h24(event)}>
            <span>Reversible Causes: 5 H's & 5 T's Checklist (ACLS 2026)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-ht">▼</span>
          </div>
          <div className="drawer-body" id="body-ht">
            <div className="ht-checklist-grid">
              <div className="ht-column">
                <h4>5 H's</h4>
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h25(event)} />
                  <div>
                    <strong>Hypovolemia:</strong>
                    {' '}ให้ IV Fluid Bolus, เตรียมเลือดหากมีภาวะตกเลือด (Hemorrhagic Shock)
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h26(event)} />
                  <div>
                    <strong>Hypoxia:</strong>
                    {' '}100% O2, ตรวจสอบท่อช่วยหายใจ (ETT / SGA) และทรวงอกทั้ง 2 ข้าง
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h27(event)} />
                  <div>
                    <strong>Hydrogen ion (Acidosis):</strong>
                    {' '}เพิ่มการช่วยหายใจอย่างเหมาะสม, พิจารณา NaHCO3 หากเป็น Metabolic
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h28(event)} />
                  <div>
                    <strong>Hypo / Hyperkalemia:</strong>
                    {' '}เจาะ Stat Lytes/ABG, ให้ Calcium Gluconate + NaHCO3 + RI/Glucose
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h29(event)} />
                  <div>
                    <strong>Hypothermia:</strong>
                    {' '}ห่มผ้าอุ่น, ให้อุ่นสารน้ำ (Warmed IV fluids), Active rewarming
                  </div>
                </label>
              </div>
              <div className="ht-column">
                <h4>5 T's</h4>
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h30(event)} />
                  <div>
                    <strong>Tension Pneumothorax:</strong>
                    {' '}Needle Decompression (2nd ICS MCL / 5th ICS AAL) → ICD
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h31(event)} />
                  <div>
                    <strong>Tamponade (Cardiac):</strong>
                    {' '}{"Bedside POCUS (<10s) → ทำ Pericardiocentesis ทันที"}
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h32(event)} />
                  <div>
                    <strong>Toxins:</strong>
                    {' '}ประเมิน Antidote (Naloxone, Intralipid, Bicarb, Calcium, Glucagon)
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h33(event)} />
                  <div>
                    <strong>Thrombosis (Pulmonary - Massive PE):</strong>
                    {' '}POCUS RV strain, พิจารณา Thrombolysis / ECPR
                  </div>
                </label>
                {' '}
                <label className="ht-item">
                  {' '}
                  <input type="checkbox" onChange={(event) => h.current && h.current.h34(event)} />
                  <div>
                    <strong>Thrombosis (Coronary - STEMI/ACS):</strong>
                    {' '}เตรียมนำส่ง Cath Lab / ทำ Primary PCI หลัง ROSC
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 3: Post-ROSC Care Protocol (Part 11) */}
        <div className="collapsible-drawer no-print" id="rosc-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded="false" onClick={(event) => h.current && h.current.h35(event)} onKeyDown={(event) => h.current && h.current.h36(event)}>
            <span>Post-Cardiac Arrest Care Protocol (ACLS Part 11 Guidelines)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-rosc">▼</span>
          </div>
          <div className="drawer-body" id="body-rosc">
            <div className="rosc-bundle-grid">
              <div className="rosc-item">
                <strong>1. Airway & Oxygenation</strong>
                {' '}เริ่มต้นด้วย 100% O2 จนกระทั่งวัดค่าได้แน่นอน → ปรับ FiO2 เพื่อคุม{' '}
                <strong>SpO2 90–98%</strong>
                {' '}{"(PaO2 60–105 mmHg). หลีกเลี่ยงทั้ง Hypoxemia และ Severe Hyperoxia (PaO2 > 250)."}
              </div>
              <div className="rosc-item">
                <strong>2. Ventilation (PaCO2)</strong>
                {' '}ตั้งเป้า{' '}
                <strong>PaCO2 35–45 mmHg (Normocapnia)</strong>
                . เริ่มต้นหายใจ 10–12 ครั้ง/นาที. หลีกเลี่ยงการ Hyperventilate ที่ทำให้หลอดเลือดสมองหดตัว.
              </div>
              <div className="rosc-item">
                <strong>3. Hemodynamics & MAP</strong>
                {' '}ป้องกันความดันตกอย่างเด็ดขาด! ตั้งเป้า{' '}
                <strong>MAP ≥ 65 mmHg</strong>
                {' '}(หรือ SBP ≥ 90). ให้ IV Fluid bolus และเริ่ม Norepinephrine / Epinephrine Drip ทันทีหากความดันต่ำ.
              </div>
              <div className="rosc-item">
                <strong>4. 12-Lead ECG</strong>
                {' '}ทำ 12-lead ECG โดยเร็วที่สุดเพื่อตรวจหา{' '}
                <strong>STEMI / Acute Coronary Occlusion</strong>
                {' '}→ Activate Cath Lab ทำ Emergent Coronary Angiography.
              </div>
              <div className="rosc-item">
                <strong>5. Targeted Temperature Management</strong>
                {' '}คุมอุณหภูมิ{' '}
                <strong>32°C – 37.5°C อย่างน้อย 36 ชั่วโมง</strong>
                {' '}ในผู้ป่วยที่ไม่รู้สึกตัว. ป้องกันไข้ (≥38°C) อย่างเคร่งครัด. Rewarm ช้าๆ ไม่เกิน 0.5°C/ชม. (ไม่แนะนำให้โหลดน้ำเกลือเย็นจัดก่อนถึง รพ.).
              </div>
              <div className="rosc-item">
                <strong>6. Neuro & Seizure Management</strong>
                {' '}ทำ EEG ตรวจหา Seizure / Non-convulsive status ในผู้ป่วย Coma. ให้ยากันชักเมื่อมี Seizure เท่านั้น (ไม่แนะนำให้ยากันชักแบบ Prophylaxis).
              </div>
              <div className="rosc-item">
                <strong>7. Metabolic & Diagnostics</strong>
                {' '}คุม Blood Glucose{' '}
                <strong>140–180 mg/dL</strong>
                {' '}{"(ระวัง Hypoglycemia <70). พิจารณา CT Brain หรือ Head-to-Pelvis CT และ Bedside Echo/POCUS เพื่อหาสาเหตุ."}
              </div>
            </div>
          </div>
        </div>
        {/* Collapsible Drawer 4: Clinical Guidelines & Evidence */}
        <div className="collapsible-drawer no-print" id="evidence-drawer">
          <div className="drawer-header" role="button" tabIndex="0" aria-expanded="false" onClick={(event) => h.current && h.current.h37(event)} onKeyDown={(event) => h.current && h.current.h38(event)}>
            <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (AHA ACLS 2025/2026 Guidelines & Evidence)</span>
            {' '}
            <span className="drawer-toggle-icon" id="icon-evidence">▼</span>
          </div>
          <div className="drawer-body" id="body-evidence" style={{ lineHeight: "1.6", fontSize: "13px", color: "var(--color-muted)" }}>
            <ul style={{ margin: "0", paddingLeft: "18px" }}>
              <li>
                <strong>2025 AHA Guidelines for CPR and ECC:</strong>
                {' '}Part 9: Adult Advanced Cardiovascular Life Support (Circulation. 2025;152:e1-e120) — High quality CPR (100-120 bpm, 5-6 cm depth, full recoil), Epinephrine 1 mg q3-5m (ASAP in non-shockable; after 2nd shock in VF/pVT). Amiodarone 300 mg / 150 mg or Lidocaine 1-1.5 mg/kg for refractory VF/pVT.
              </li>
              <li>
                <strong>Refractory VF & DOSE-VF Trial:</strong>
                {' '}In refractory VF after 3 standard shocks, consider Vector Change (VC) or Double Sequential External Defibrillation (DSED) (N Engl J Med. 2022;387:1947-1956).
              </li>
              <li>
                <strong>Targeted Temperature Management (TTM):</strong>
                {' '}{"Part 11: Post-Cardiac Arrest Care — Maintain constant core temperature 32–37.5°C for ≥36 hours for comatose ROSC patients. Actively prevent fever (>37.7°C) for ≥72 hours."}
              </li>
            </ul>
          </div>
        </div>
        {/* Timeline Log Section */}
        <div className="timeline-dock">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <div style={{ fontWeight: "700", fontSize: "15px", textTransform: "uppercase", color: "var(--ink)", fontFamily: "var(--font-ui)" }}>Resuscitation Event Timeline</div>
            <div className="export-actions no-print">
              <button className="btn-export" onClick={(event) => h.current && h.current.h39(event)} title="Undo last action">↩ Undo</button>
              {' '}
              <button className="btn-export" onClick={(event) => h.current && h.current.h40(event)}>Copy EMR Note</button>
              {' '}
              <button className="btn-export" onClick={(event) => h.current && h.current.h41(event)}>Print Sheet</button>
            </div>
          </div>
          {/* Custom Quick-Event Input */}
          <div className="custom-note-bar no-print">
            <input aria-label="Custom event note" type="text" className="custom-note-input" id="custom-note-input" placeholder="พิมพ์บันทึกเหตุการณ์ฉุกเฉิน (เช่น ใส่ ETT เบอร์ 7.5 ลึก 21cm, เปิด IO ขาขวา, ส่ง ABG)..." onKeyPress={(event) => h.current && h.current.h42(event)} />
            {' '}
            <button className="btn-note-add" onClick={(event) => h.current && h.current.h43(event)}>+ Add Log</button>
          </div>
          <div className="print-only-header">
            <h2>MAHARAT NAKHON RATCHASIMA HOSPITAL</h2>
            <h3>Emergency Department — Official Resuscitation Record</h3>
            <p id="print-header-meta">Date: -- | Total Code Duration: -- | Outcome: --</p>
          </div>
          {/* Scrollable Timeline */}
          <div className="timeline-scroll" id="timeline-container">
            {/* Timeline items injected by JS */}
          </div>
          {/* Summary Ribbon */}
          <div className="summary-ribbon">
            <div className="stat-item">
              Duration:{' '}
              <strong id="stat-duration">00:00</strong>
            </div>
            <div className="stat-item">
              Shocks:{' '}
              <strong id="stat-shocks">0</strong>
            </div>
            <div className="stat-item">
              Epi Doses:{' '}
              <strong id="stat-epi">0</strong>
            </div>
            <div className="stat-item">
              Antiarrhythmic:{' '}
              <strong id="stat-amio">0</strong>
            </div>
            <div className="stat-item">
              Status:{' '}
              <strong id="stat-outcome" style={{ color: "var(--accent-amber)" }}>Ready</strong>
            </div>
          </div>
        </div>
      </div>
      {/* Components Script */}
      {' '}
      {' '}
      {' '}
    </PageShell>
  );
}
