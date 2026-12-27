import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './tb-calculator.css?inline';
import { computeTB } from './tbCalculatorModel.js';

const html = (s) => ({ __html: s });

const getWeightBand = (val) => {
  const n = parseFloat(val);
  const kg = Number.isFinite(n) && n > 0 ? Math.floor(n) : -1;
  if (kg <= 0) return 'none';
  if (kg < 35) return 'low';
  if (kg >= 70) return 'high';
  return 'standard';
};

// TB weight-based dosing (Thai CPG 2018/2022, WHO 2025/2026 MDR-TB), renal and hepatitis regimens (React state).
export default function TbCalculator() {
  const [weight, setWeightRaw] = useState('55');
  const [patientType, setPatientType] = useState('adult-standard');
  const [renal, setRenal] = useState('normal');
  const [liver, setLiverRaw] = useState('normal');
  const [special, setSpecial] = useState('none');
  const [hepKey, setHepKey] = useState('interim');
  const [mdrDrugs, setMdrDrugs] = useState([]);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimer = useRef(null);

  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const wNum = parseFloat(weight);
  const bandKg = Number.isFinite(wNum) && wNum > 0 ? Math.floor(wNum) : -1;
  const isIndividualBand = bandKg > 0 && (bandKg < 35 || bandKg >= 70);

  const setWeight = (val) => {
    const nextStr = String(val);
    const prevBand = getWeightBand(weight);
    const nextBand = getWeightBand(nextStr);
    setWeightRaw(nextStr);
    if (nextBand !== prevBand) {
      if (nextBand === 'low' || nextBand === 'high') setBreakdownOpen(true);
      else if (renal !== 'ckd-severe') setBreakdownOpen(false);
    }
  };
  const adjustWeight = (delta) => {
    setWeight(Math.min(150, Math.max(2, (parseFloat(weight) || 0) + delta)));
  };
  const onRenalChange = (nextRenal) => {
    setRenal(nextRenal);
    if (nextRenal !== renal) {
      if (nextRenal === 'ckd-severe') setBreakdownOpen(true);
      else if (!isIndividualBand) setBreakdownOpen(false);
    }
  };

  // Hepatitis replaces the standard regimen: standard is disabled and auto-switches to hepatitis;
  // returning to normal liver function restores standard.
  const onLiverChange = (nextLiver) => {
    setLiverRaw(nextLiver);
    if (nextLiver === 'abnormal' && special === 'none') setSpecial('hepatitis');
    else if (nextLiver === 'normal' && liver === 'abnormal' && special === 'hepatitis') setSpecial('none');
  };

  const toggleMdrDrug = (val) => (e) => {
    const on = e.target.checked;
    setMdrDrugs((prev) => (on ? (prev.includes(val) ? prev : [...prev, val]) : prev.filter((x) => x !== val)));
  };

  const resetTB = () => {
    setWeightRaw('55');
    setPatientType('adult-standard');
    setRenal('normal');
    setLiverRaw('normal');
    setSpecial('none');
    setHepKey('interim');
    setMdrDrugs([]);
    setBreakdownOpen(false);
  };

  const tb = computeTB({ weightRaw: weight, patientType, renal, liver, special, hepKey, mdrDrugs });

  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 2500);
  };

  const copyPrescriptionNote = () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      showToast('คัดลอกไม่สำเร็จ กรุณาลองใหม่');
      return;
    }
    navigator.clipboard.writeText(tb.rxNote).then(() => {
      showToast('คัดลอก Clinical Note เรียบร้อยแล้ว');
    }).catch(() => {
      showToast('คัดลอกไม่สำเร็จ กรุณาลองใหม่');
    });
  };
  return (
    <PageShell
      title="TB Calculator — ED MNRH"
      barTitle={"TB Weight-Based Dosing Calculator — CPG การรักษาวัณโรค พ.ศ. 2561 & 2565 (2022)"}
      shortTitle="TB Dose Calc CPG 2022"
      bodyClass="theme-neutral"
      sheets={[...BASE_SHEETS, pageCss]}
    >
      <div className="container">
        <div className="form-container">
          <form id="calc-form" onSubmit={(e) => e.preventDefault()}>
            <div className="section-grid">
              {/* Column 1: Patient Profile */}
              <div className="section-card">
                <div className="section-card-title">
                  <span>1. ข้อมูลผู้ป่วย (Patient Profile)</span>
                </div>
                <div className="input-group-row">
                  <label htmlFor="tb-weight">น้ำหนักตัว (Weight):</label>
                  <div className="weight-control-box">
                    <div className="weight-input-row">
                      <button type="button" className="stepper-btn" onClick={() => adjustWeight(-1)}>-1</button>
                      {' '}
                      <input type="number" id="tb-weight" className="weight-num-input" step="0.5" min="2" max="150" value={weight} onChange={(e) => setWeight(e.target.value)} required />
                      {' '}
                      <span className="unit-label">kg</span>
                      {' '}
                      <button type="button" className="stepper-btn" onClick={() => adjustWeight(1)}>+1</button>
                    </div>
                    <input aria-label="Body weight (kg) slider" type="range" id="tb-weight-slider" className="weight-slider" min="2" max="150" step="0.5" value={weight} onChange={(e) => setWeight(e.target.value)} />
                    <div className="preset-pills-row">
                      <button type="button" className={'preset-pill' + (bandKg > 0 && bandKg < 35 ? ' active' : '')} aria-pressed={bandKg > 0 && bandKg < 35} onClick={() => setWeight(25)} title="< 35 kg: คำนวณยาเดี่ยวรายบุคคลตาม mg/kg">25 kg (individual)</button>
                      {' '}
                      <button type="button" className={'preset-pill' + (bandKg >= 35 && bandKg <= 49 ? ' active' : '')} aria-pressed={bandKg >= 35 && bandKg <= 49} onClick={() => setWeight(35)} title="35-49 kg: H300 R450 Z1000 E800 (≈3 เม็ด)">35 kg (35–49 kg)</button>
                      {' '}
                      <button type="button" className={'preset-pill' + (bandKg >= 50 && bandKg <= 69 ? ' active' : '')} aria-pressed={bandKg >= 50 && bandKg <= 69} onClick={() => setWeight(50)} title="50-69 kg: H300 R600 Z1500 E1000 (≈4 เม็ด)">50 kg (50–69 kg)</button>
                      {' '}
                      <button type="button" className={'preset-pill' + (bandKg >= 70 ? ' active' : '')} aria-pressed={bandKg >= 70} onClick={() => setWeight(70)} title=">= 70 kg: คำนวณยาเดี่ยวรายบุคคล (อ้างอิง H300 R600 Z2000 E1200)">{"70 kg (>= 70 kg)"}</button>
                      {' '}
                      <button type="button" id="tb-reset-btn" className="preset-pill tb-reset-btn" aria-label="รีเซ็ตค่าทั้งหมด" onClick={resetTB}>รีเซ็ต</button>
                    </div>
                  </div>
                </div>
                <div className="input-group-row">
                  <label htmlFor="tb-patient-type">กลุ่มผู้ป่วย (Patient Category):</label>
                  <select id="tb-patient-type" className="form-select" value={patientType} onChange={(e) => setPatientType(e.target.value)} required>
                    <option value="adult-standard">ผู้ใหญ่ (Adult ≥ 15 ปี)</option>
                    <option value="pediatric">{"เด็ก (Pediatric < 15 ปี)"}</option>
                  </select>
                </div>
              </div>
              {/* Column 2: Clinical Status */}
              <div className="section-card">
                <div className="section-card-title">
                  <span>2. สถานะทางคลินิก (Clinical Status)</span>
                </div>
                <div className="input-group-row">
                  <label htmlFor="tb-renal">การทำงานของไต (Renal Function):</label>
                  <select id="tb-renal" className="form-select" value={renal} onChange={(e) => onRenalChange(e.target.value)} required>
                    <option value="normal">ปกติ (CrCl ≥ 30 mL/min)</option>
                    <option value="ckd-severe">{"ไตวายรุนแรง (CrCl < 30 หรือ Hemodialysis)"}</option>
                  </select>
                </div>
                <div className="input-group-row">
                  <label htmlFor="tb-liver">การทำงานของตับ (Liver Function):</label>
                  <select id="tb-liver" className="form-select" value={liver} onChange={(e) => onLiverChange(e.target.value)} required>
                    <option value="normal">ปกติ (Normal Liver Function)</option>
                    <option value="abnormal">{"ตับอักเสบ (Liver Disease / AST, ALT > 3x)"}</option>
                  </select>
                </div>
                <div className="input-group-row">
                  <label htmlFor="tb-special">สูตรพิเศษ / ดื้อยา (Regimen Choice):</label>
                  <select id="tb-special" className="form-select" value={special} onChange={(e) => setSpecial(e.target.value)} required>
                    <option value="none" disabled={liver === 'abnormal'}>สูตรมาตรฐาน (Standard CPG Regimen)</option>
                    <option value="tpt">ยารักษาวัณโรคแฝง (TPT Regimens)</option>
                    <option value="h-mono">ดื้อยา Isoniazid (H-mono resistance)</option>
                    <option value="hepatitis">ช่วงตับอักเสบ — สูตรยาทางเลือก (Hepatitis / DILI)</option>
                    <option value="mdr-bpal">MDR/RR-TB — BPaL/BPaLM (6-month WHO 2025/2026)</option>
                    <option value="mdr-shorter">MDR/RR-TB — Shorter All-Oral Bdq Regimen</option>
                    <option value="mdr-longer">MDR/RR-TB — Individualized Longer Regimen</option>
                  </select>
                </div>
              </div>
            </div>
          </form>
        </div>
        <div id="result-container" className="results-wrapper">
          {/* Warning Box for Renal/Liver */}
          <div id="clinical-warning" className="clinical-warning-card" style={{ display: tb.warningHtml ? 'block' : 'none' }} dangerouslySetInnerHTML={html(tb.warningHtml)} />
          {/* Adult Result Box */}
          <div id="result-adult" className={'result-box' + (tb.activeBox === 'adult' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">ยารักษาวัณโรคผู้ใหญ่ (Adult Regimen)</h2>
              <span className="meta-badge primary">2HRZE / 4HR</span>
            </div>
            <div id="inline-warn-adult" dangerouslySetInnerHTML={html(tb.inlineWarn.adult)} />
            <div className="fdc-card-grid">
              <div className="fdc-card primary-choice">
                <div className="fdc-phase-tag">ระยะเข้มข้น (2 เดือนแรก)</div>
                <div className="fdc-title">
                  ยารวมเม็ด 4-FDC fixed-dose{' '}
                  <span className="fdc-subtitle">(H75/R150/Z400/E275)</span>
                </div>
                <div className="fdc-dose-display" id="fdc-4-val">{tb.adult.fdc4}</div>
              </div>
              <div className="fdc-card">
                <div className="fdc-phase-tag">ระยะต่อเนื่อง (4 เดือนหลัง)</div>
                <div className="fdc-title">
                  ยารวมเม็ด 2-FDC fixed-dose{' '}
                  <span className="fdc-subtitle">(H150/R300 หรือ H75/R150)</span>
                </div>
                <div className="fdc-dose-display" id="fdc-2-val">{tb.adult.fdc2}</div>
              </div>
            </div>
            <details
              className="tb-breakdown-details"
              open={breakdownOpen}
              onToggle={(e) => setBreakdownOpen(e.currentTarget.open)}
            >
              <summary className="tb-breakdown-summary">ดูตารางคำนวณขนาดยาเดี่ยว (Single Drug Breakdown — H / R / Z / E)</summary>
              <div className="clinical-table-wrapper">
              <table className="clinical-table">
                <thead>
                  <tr>
                    <th>ตัวยา (Drug)</th>
                    <th>คำนวณตามน้ำหนักตัว (Calculated Dose)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="drug-name-col">
                      Isoniazid (H)
                      <small>5 (4-6) mg/kg/day • Max 300 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="adult-h-val">{tb.adult.hVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="adult-h-range">{tb.adult.hRange}</span>
                      {' '}
                      <span className="tablet-suggestion" id="adult-h-tabs">{tb.adult.hTabs}</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Rifampicin (R)
                      <small>10 (8-12) mg/kg/day • Max 600 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="adult-r-val">{tb.adult.rVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="adult-r-range">{tb.adult.rRange}</span>
                      {' '}
                      <span className="tablet-suggestion" id="adult-r-tabs">{tb.adult.rTabs}</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Pyrazinamide (Z)
                      <small>25 (20-30) mg/kg/day • Max 2,000 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="adult-z-val">{tb.adult.zVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="adult-z-range">{tb.adult.zRange}</span>
                      {' '}
                      <span className="dose-warn-badge" id="adult-z-warn" style={{ display: tb.shortWarn ? 'inline-block' : 'none' }}>{tb.shortWarn}</span>
                      {' '}
                      <span className="tablet-suggestion" id="adult-z-tabs">{tb.adult.zTabs}</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Ethambutol (E)
                      <small>15 (15-20) mg/kg/day • Max 1,200 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="adult-e-val">{tb.adult.eVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="adult-e-range">{tb.adult.eRange}</span>
                      {' '}
                      <span className="dose-warn-badge" id="adult-e-warn" style={{ display: tb.shortWarn ? 'inline-block' : 'none' }}>{tb.shortWarn}</span>
                      {' '}
                      <span className="tablet-suggestion" id="adult-e-tabs">{tb.adult.eTabs}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              </div>
            </details>
          </div>
          {/* Pediatric Result Box */}
          <div id="result-pediatric" className={'result-box' + (tb.activeBox === 'pediatric' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">{"ยารักษาวัณโรคเด็ก (Pediatric Regimen < 15 ปี)"}</h2>
              <span className="meta-badge primary">2HRZE / 4HR</span>
            </div>
            <div id="inline-warn-pediatric" dangerouslySetInnerHTML={html(tb.inlineWarn.pediatric)} />
            <div className="clinical-table-wrapper">
              <table className="clinical-table">
                <thead>
                  <tr>
                    <th>ตัวยา (Drug)</th>
                    <th>คำนวณตามน้ำหนักตัว (Calculated Dose)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="drug-name-col">
                      Isoniazid (H)
                      <small>10 (10-15) mg/kg/day • Max 300 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="child-h-val">{tb.child.hVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="child-h-range">{tb.child.hRange}</span>
                    </td>
                  </tr>
                  <tr style={{ background: "var(--clin-neuro-bg)" }}>
                    <td className="drug-name-col" style={{ paddingLeft: "20px", color: "var(--clin-danger)" }}>
                      ↳ ยาน้ำ INH Syrup
                      <small>10 mg/mL</small>
                    </td>
                    <td className="dose-value" id="child-h-syrup-val" style={{ color: "var(--clin-danger)" }}>{tb.child.hSyrup}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Rifampicin (R)
                      <small>15 (10-20) mg/kg/day • Max 600 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="child-r-val">{tb.child.rVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="child-r-range">{tb.child.rRange}</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Pyrazinamide (Z)
                      <small>35 (30-40) mg/kg/day • Max 2,000 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="child-z-val">{tb.child.zVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="child-z-range">{tb.child.zRange}</span>
                      {' '}
                      <span className="dose-warn-badge" id="child-z-warn" style={{ display: tb.shortWarn ? 'inline-block' : 'none' }}>{tb.shortWarn}</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Ethambutol (E)
                      <small>20 (15-25) mg/kg/day • Max 1,200 mg</small>
                    </td>
                    <td>
                      <span className="dose-value" id="child-e-val">{tb.child.eVal}</span>
                      {' '}
                      <span className="dose-range-tag" id="child-e-range">{tb.child.eRange}</span>
                      {' '}
                      <span className="dose-warn-badge" id="child-e-warn" style={{ display: tb.shortWarn ? 'inline-block' : 'none' }}>{tb.shortWarn}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <h3 style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--color-ink-2)", margin: "24px 0 10px 0" }}>ยารวมเม็ดละลายน้ำ (Child Dispersible FDCs)</h3>
            <div className="fdc-card-grid">
              <div className="fdc-card">
                <div className="fdc-phase-tag">3-FDC Child (RHZ 75/50/150)</div>
                <div className="fdc-dose-display" id="child-rhz-val">{tb.child.rhz}</div>
              </div>
              <div className="fdc-card">
                <div className="fdc-phase-tag">2-FDC Child (RH 75/50)</div>
                <div className="fdc-dose-display" id="child-rh-val">{tb.child.rh}</div>
              </div>
            </div>
          </div>
          {/* TPT Result Box */}
          <div id="result-tpt" className={'result-box' + (tb.activeBox === 'tpt' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">ยาป้องกันวัณโรคแฝง (TPT Regimens)</h2>
              <span className="meta-badge primary">Latent TB Infection</span>
            </div>
            <div id="inline-warn-tpt" dangerouslySetInnerHTML={html(tb.inlineWarn.tpt)} />
            <div className="clinical-table-wrapper">
              <table className="clinical-table">
                <thead>
                  <tr>
                    <th>สูตรการรักษา (Regimen)</th>
                    <th>ขนาดยาตามน้ำหนัก (Dose)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="drug-name-col">
                      3HP (Isoniazid + Rifapentine)
                      <small>สัปดาห์ละ 1 ครั้ง x 12 สัปดาห์ (อายุ ≥ 2 ปี)</small>
                    </td>
                    <td className="dose-value" id="tpt-3hp-val">{tb.tpt.hp3}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      1HP (Isoniazid + Rifapentine)
                      <small>วันละ 1 ครั้ง x 28 วัน</small>
                    </td>
                    <td className="dose-value" id="tpt-1hp-val">{tb.tpt.hp1}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      3HR (Isoniazid + Rifampicin)
                      <small>วันละ 1 ครั้ง x 3 เดือน</small>
                    </td>
                    <td className="dose-value" id="tpt-3hr-val">{tb.tpt.hr3}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      4R (Rifampicin)
                      <small>วันละ 1 ครั้ง x 4 เดือน</small>
                    </td>
                    <td className="dose-value" id="tpt-4r-val">{tb.tpt.r4}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      6H (Isoniazid)
                      <small>วันละ 1 ครั้ง x 6-9 เดือน</small>
                    </td>
                    <td className="dose-value" id="tpt-6h-val">{tb.tpt.h6}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          {/* BPaL / BPaLM Result Box */}
          <div id="result-bpal" className={'result-box' + (tb.activeBox === 'bpal' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">MDR/RR-TB — BPaL / BPaLM (WHO 2025/2026)</h2>
              <span className="meta-badge primary">6-Month Regimen</span>
            </div>
            <div id="inline-warn-bpal"></div>
            <div style={{ background: "var(--clin-warn-bg)", color: "var(--clin-urgent-deep)", padding: "10px 12px", borderRadius: "6px", marginBottom: "12px", fontSize: "0.9em", lineHeight: "1.4" }}>
              การใช้สูตร BPaL / BPaLM (6 เดือน) ควรใช้ภายใต้การดูแลของผู้เชี่ยวชาญวัณโรค และมีการตรวจคลื่นไฟฟ้าหัวใจ (ECG) เป็นระยะ
            </div>
            <div className="clinical-table-wrapper">
              <table className="clinical-table">
                <thead>
                  <tr>
                    <th>ยา (Drug)</th>
                    <th>ขนาดยา (Dose) สำหรับผู้ใหญ่</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="drug-name-col">
                      Bedaquiline (B)
                      <small>Week 1-2: 400 mg daily, Week 3-26: 200 mg 3x/week</small>
                    </td>
                    <td className="dose-value">400 mg (4 tabs) OD x 2 wks, แล้ว 200 mg (2 tabs) 3x/wk</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Pretomanid (Pa)
                      <small>200 mg daily</small>
                    </td>
                    <td className="dose-value">200 mg OD (พร้อมอาหาร)</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Linezolid (L)
                      <small>600 mg daily</small>
                    </td>
                    <td className="dose-value">600 mg OD (ปรับลดเหลือ 300 mg ได้ถ้ามีผลข้างเคียง)</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Moxifloxacin (M)
                      <small>400 mg daily (เฉพาะสูตร BPaLM)</small>
                    </td>
                    <td className="dose-value">400 mg OD</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          {/* MDR Shorter Result Box */}
          <div id="result-mdr-shorter" className={'result-box' + (tb.activeBox === 'mdr-shorter' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">MDR/RR-TB — Shorter All-Oral Bdq Regimen</h2>
              <span className="meta-badge primary">CPG 2022 ตาราง 6.3</span>
            </div>
            <div id="inline-warn-mdr-shorter" dangerouslySetInnerHTML={html(tb.inlineWarn.mdrShorter)} />
            <div id="mdr-shorter-output" dangerouslySetInnerHTML={html(tb.mdrShorterHtml)} />
          </div>
          {/* MDR Longer Result Box */}
          <div id="result-mdr-longer" className={'result-box' + (tb.activeBox === 'mdr-longer' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">MDR/RR-TB — Individualized Longer Regimen</h2>
              <span className="meta-badge primary">CPG 2022 ตาราง 6.4-6.6</span>
            </div>
            <div id="inline-warn-mdr-longer" dangerouslySetInnerHTML={html(tb.inlineWarn.mdrLonger)} />
            <div style={{ background: "var(--clin-warn-bg)", color: "var(--clin-urgent-deep)", padding: "10px 12px", borderRadius: "6px", marginBottom: "12px", fontSize: "0.9em", lineHeight: "1.4" }}>
              การเลือกยาต้องอิงผลทดสอบความไวต่อยา (DST) และดุลยพินิจผู้เชี่ยวชาญวัณโรคดื้อยา เครื่องมือนี้ช่วยคำนวณขนาดยาเท่านั้น ไม่ใช่ตัวช่วยตัดสินใจเลือกสูตรยา
            </div>
            <div id="mdr-rule-status" style={{ padding: "8px 12px", fontWeight: "600", marginBottom: "12px", borderRadius: "6px", background: "var(--color-paper-2)", color: "var(--color-ink-2)" }}>{tb.mdrRuleStatus}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: "12px", marginBottom: "16px" }}>
              <div className="drug-group-section" style={{ background: "var(--color-paper)", padding: "10px", borderRadius: "6px", border: "1px solid var(--color-rule-soft)" }}>
                <h3 style={{ fontSize: "0.95em", margin: "0 0 8px 0", color: "var(--color-ink)", borderBottom: "1px solid var(--color-rule-soft)", paddingBottom: "4px" }}>Group A (เลือกให้ครบ 3 ถ้าเป็นไปได้)</h3>
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="lfx" checked={mdrDrugs.includes('lfx')} onChange={toggleMdrDrug('lfx')} />
                  {' '}Levofloxacin
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="mfx" checked={mdrDrugs.includes('mfx')} onChange={toggleMdrDrug('mfx')} />
                  {' '}Moxifloxacin
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="bdq" checked={mdrDrugs.includes('bdq')} onChange={toggleMdrDrug('bdq')} />
                  {' '}Bedaquiline
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="lzd" checked={mdrDrugs.includes('lzd')} onChange={toggleMdrDrug('lzd')} />
                  {' '}Linezolid
                </label>
              </div>
              <div className="drug-group-section" style={{ background: "var(--color-paper)", padding: "10px", borderRadius: "6px", border: "1px solid var(--color-rule-soft)" }}>
                <h3 style={{ fontSize: "0.95em", margin: "0 0 8px 0", color: "var(--color-ink)", borderBottom: "1px solid var(--color-rule-soft)", paddingBottom: "4px" }}>Group B</h3>
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="cfz" checked={mdrDrugs.includes('cfz')} onChange={toggleMdrDrug('cfz')} />
                  {' '}Clofazimine
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="cs" checked={mdrDrugs.includes('cs')} onChange={toggleMdrDrug('cs')} />
                  {' '}Cycloserine/Terizidone
                </label>
              </div>
              <div className="drug-group-section" style={{ background: "var(--color-paper)", padding: "10px", borderRadius: "6px", border: "1px solid var(--color-rule-soft)" }}>
                <h3 style={{ fontSize: "0.95em", margin: "0 0 8px 0", color: "var(--color-ink)", borderBottom: "1px solid var(--color-rule-soft)", paddingBottom: "4px" }}>Group C</h3>
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="e" checked={mdrDrugs.includes('e')} onChange={toggleMdrDrug('e')} />
                  {' '}Ethambutol
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="dlm" checked={mdrDrugs.includes('dlm')} onChange={toggleMdrDrug('dlm')} />
                  {' '}Delamanid
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="z" checked={mdrDrugs.includes('z')} onChange={toggleMdrDrug('z')} />
                  {' '}Pyrazinamide
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="ipm" checked={mdrDrugs.includes('ipm')} onChange={toggleMdrDrug('ipm')} />
                  {' '}Imipenem-cilastatin/Meropenem
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="am" checked={mdrDrugs.includes('am')} onChange={toggleMdrDrug('am')} />
                  {' '}Amikacin
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="eto" checked={mdrDrugs.includes('eto')} onChange={toggleMdrDrug('eto')} />
                  {' '}Ethionamide/Prothionamide
                </label>
                {' '}
                <label style={{ display: "block", marginBottom: "6px", cursor: "pointer" }}>
                  <input type="checkbox" className="mdr-drug" value="pas" checked={mdrDrugs.includes('pas')} onChange={toggleMdrDrug('pas')} />
                  {' '}PAS
                </label>
              </div>
            </div>
            <div id="mdr-dose-output" dangerouslySetInnerHTML={html(tb.mdrLongerHtml)} />
          </div>
          {/* H-mono Resistance Result Box */}
          <div id="result-hmono" className={'result-box' + (tb.activeBox === 'hmono' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">สูตรรักษา H-monoresistance — 6(H)RZELfx</h2>
              <span className="meta-badge primary">CPG 2022 หัวข้อ 5.3</span>
            </div>
            <div id="inline-warn-hmono" dangerouslySetInnerHTML={html(tb.inlineWarn.hmono)} />
            <div style={{ background: "var(--clin-warn-bg)", color: "var(--clin-urgent-deep)", padding: "10px 12px", borderRadius: "6px", marginBottom: "12px", fontSize: "0.9em", lineHeight: "1.4" }}>
              สำหรับผู้ป่วยวัณโรคที่ดื้อยา Isoniazid ชนิด mono-resistance (สัมผัสยา H หรือตรวจพบ mutation katG/inhA) ให้ใช้สูตร 6(H)RZELfx นาน 6 เดือน (ไม่แนะนำให้ใช้ FDC ที่มี H ขนาดปกติ)
            </div>
            <div className="clinical-table-wrapper">
              <table className="clinical-table">
                <thead>
                  <tr>
                    <th>ยา</th>
                    <th>ขนาดยา (mg/day)</th>
                    <th>คำแนะนำจำนวนเม็ด</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="drug-name-col">
                      Rifampicin (R)
                      <small>8-12 mg/kg/day</small>
                    </td>
                    <td className="dose-value" id="hmono-r-val">{tb.hmono.rVal}</td>
                    <td className="dose-value" id="hmono-r-tabs">{tb.hmono.rTabs}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Pyrazinamide (Z)
                      <small>20-30 mg/kg/day</small>
                    </td>
                    <td className="dose-value">
                      <span id="hmono-z-val">{tb.hmono.zVal}</span>
                      <span className="dose-warn-badge" id="hmono-z-warn" style={{ display: tb.shortWarn ? 'inline-block' : 'none' }}>{tb.shortWarn}</span>
                    </td>
                    <td className="dose-value" id="hmono-z-tabs">{tb.hmono.zTabs}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Ethambutol (E)
                      <small>15-20 mg/kg/day</small>
                    </td>
                    <td className="dose-value">
                      <span id="hmono-e-val">{tb.hmono.eVal}</span>
                      <span className="dose-warn-badge" id="hmono-e-warn" style={{ display: tb.shortWarn ? 'inline-block' : 'none' }}>{tb.shortWarn}</span>
                    </td>
                    <td className="dose-value" id="hmono-e-tabs">{tb.hmono.eTabs}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      Levofloxacin (Lfx)
                      <small>{"<50kg: 750mg, ≥50kg: 1000mg"}</small>
                    </td>
                    <td className="dose-value" id="hmono-lfx-val">{tb.hmono.lfxVal}</td>
                    <td className="dose-value" id="hmono-lfx-tabs">{tb.hmono.lfxTabs}</td>
                  </tr>
                  <tr>
                    <td className="drug-name-col">
                      High-dose INH (H)
                      <small>10-15 mg/kg/day (ทางเลือกกรณี inhA mutation)</small>
                    </td>
                    <td className="dose-value" id="hmono-h-val">{tb.hmono.hVal}</td>
                    <td className="dose-value" id="hmono-h-tabs">{tb.hmono.hTabs}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          {/* Hepatitis / DILI Result Box */}
          <div id="result-hepatitis" className={'result-box' + (tb.activeBox === 'hepatitis' ? ' active' : '')}>
            <div className="result-header">
              <h2 className="result-header-title">สูตรยาวัณโรคช่วงตับอักเสบ (Hepatitis / DILI)</h2>
              <span className="meta-badge primary">NTP 2021 หน้า 62 / WHO 2010 หัวข้อ 8.3–8.4</span>
            </div>
            <div id="inline-warn-hepatitis" dangerouslySetInnerHTML={html(tb.inlineWarn.hepatitis)} />
            <div style={{ background: "var(--clin-warn-bg)", color: "var(--clin-urgent-deep)", padding: "10px 12px", borderRadius: "6px", marginBottom: "12px", fontSize: "0.9em", lineHeight: "1.5" }}>
              <strong>หยุดยา H, R, Z ทันที</strong>
              {' '}{"เมื่อ AST/ALT > 3 เท่าของค่าปกติร่วมกับอาการ (คลื่นไส้ อาเจียน ปวดท้อง ตัวเหลือง) หรือ AST/ALT > 5 เท่าแม้ไม่มีอาการ —"}{' '}
              <strong>หยุดเฉพาะ R</strong>
              {' '}{"เมื่อ total bilirubin > 3 mg/dL แต่ AST/ALT ปกติหรือสูงไม่เกิน 3 เท่า — ตรวจหาสาเหตุอื่น (viral hepatitis, alcohol, ยาอื่น) และปรึกษาผู้เชี่ยวชาญ"}
            </div>
            <div className="input-group-row" style={{ marginBottom: "12px" }}>
              <label htmlFor="tb-hep-regimen">เลือกสูตรตามสถานการณ์ (Regimen by Scenario):</label>
              <select id="tb-hep-regimen" className="form-select" value={hepKey} onChange={(e) => setHepKey(e.target.value)}>
                <option value="interim">ระหว่างรอตับฟื้น (TB รุนแรง รอไม่ได้) — E + Lfx + S/Am</option>
                <option value="no-z">Z เป็นสาเหตุ / เคยตัวเหลือง (เลี่ยง Z) — 2HRE / 7HR</option>
                <option value="no-h">H เป็นสาเหตุ — 6-9 RZE</option>
                <option value="no-r">R เป็นสาเหตุ (ยาทำลายตับ 1 ตัว) — 2HES / 10HE</option>
                <option value="no-hr">ใช้ H และ R ไม่ได้ / โรคตับรุนแรงไม่คงที่ — 18-24 SE + Lfx</option>
              </select>
            </div>
            <div id="hep-regimen-summary" style={{ padding: "8px 12px", fontWeight: "600", marginBottom: "12px", borderRadius: "6px", background: "var(--color-paper-2)", color: "var(--color-ink-2)" }}>{tb.hep.summary}</div>
            <div id="hep-dose-output" dangerouslySetInnerHTML={html(tb.hep.doseHtml)} />
            <h3 style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--color-ink-2)", margin: "24px 0 8px 0" }}>การเริ่มยาใหม่ทีละตัว (Sequential Re-challenge)</h3>
            <div id="hep-rechallenge-scope" style={{ display: tb.hep.scope ? undefined : 'none', padding: "8px 12px", marginBottom: "8px", borderRadius: "6px", background: "var(--clin-warn-bg)", color: "var(--clin-urgent-deep)", fontSize: "0.9em", lineHeight: "1.5" }}>{tb.hep.scope}</div>
            <ol id="hep-rechallenge-steps" style={{ display: tb.hep.hideSteps ? 'none' : undefined, margin: "0 0 8px 0", paddingLeft: "20px", lineHeight: "1.6", fontSize: "0.92em" }}>
              <li>
                {"รอจน AST/ALT < 2 เท่าของค่าปกติ, total bilirubin < 1.5 mg/dL และอาการหายไป (ระหว่างนี้ให้สูตรชั่วคราวถ้า TB รุนแรง) — ถ้าเป็น"}{' '}
                <strong>fulminant hepatitis ห้าม re-challenge</strong>
                {' '}ยากลุ่มนี้อีก
              </li>
              <li>
                เริ่ม{' '}
                <strong>Isoniazid</strong>
                {' '}ขนาดปกติ — ตรวจ AST/ALT และ total bilirubin ภายใน 1 สัปดาห์
              </li>
              <li>
                ไม่ผิดปกติ → เพิ่ม{' '}
                <strong>Rifampicin</strong>
                {' '}ขนาดปกติ (1 สัปดาห์หลังยาตัวก่อน) — ตรวจซ้ำภายใน 1 สัปดาห์
              </li>
              <li>
                ไม่ผิดปกติ → เพิ่ม{' '}
                <strong>Pyrazinamide</strong>
                {' '}เป็นตัวสุดท้าย — ถ้าเคยตัวเหลืองหรือตับอักเสบรุนแรง พิจารณาไม่เริ่ม Z แล้วใช้สูตร 2HRE / 7HR (รวม 9 เดือน; WHO 2010)
              </li>
              <li>
                AST/ALT หรือ total bilirubin กลับสูงตามเกณฑ์หลังเพิ่มยาตัวใด → หยุดยาตัวนั้นและห้ามใช้อีก แล้วเลือกสูตรตามยาที่เป็นสาเหตุด้านบน
              </li>
            </ol>
            <p style={{ margin: "8px 0 0 0", fontSize: "0.85em", color: "var(--color-muted)", lineHeight: "1.5" }}>
              โรคตับเรื้อรังที่มีอยู่เดิม: ยิ่งโรคตับรุนแรงหรือไม่คงที่ ยิ่งใช้ยาทำลายตับน้อยตัว (2 ตัว: 2HRE/7HR หรือ 6-9 RZE → 1 ตัว: 2HES/10HE → ไม่มี: 18-24 SE + Lfx) และตรวจ LFT เป็นระยะ
            </p>
          </div>
          {/* EMR Note */}
          <div className="emr-section">
            <div className="emr-header">
              <h3 className="emr-title">Clinical Note (สำหรับเวชระเบียน)</h3>
              <button type="button" id="btn-copy-note" className="btn-copy" onClick={copyPrescriptionNote}>
                <span>คัดลอก Note</span>
              </button>
            </div>
            <div id="clinical-note-text" className="note-preview">{tb.rxNote}</div>
          </div>
          {/* Clinical Evidence & Guidelines Drawer */}
          <div className="reference-card no-print" style={{ marginTop: "20px", padding: "14px 18px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "var(--tb-fs-12-5, 12.5px)", color: "var(--color-ink-2)" }}>
            <details>
              <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Thailand TB CPG 2018/2022 & WHO 2025/2026)</span>
                {' '}
                <span style={{ fontSize: "var(--tb-fs-11, 11px)", color: "var(--color-muted)" }}>Thailand CPG 2565 / WHO TB Consolidated Module 4</span>
              </summary>
              <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.6" }}>
                <ul style={{ margin: "0", paddingLeft: "18px" }}>
                  <li>
                    <strong>Thailand CPG for Tuberculosis 2565 (2022) & 2561 (2018):</strong>
                    {' '}{"สำนักวัณโรค กรมควบคุมโรค กระทรวงสาธารณสุข — First-line 4-FDC weight bands (35-49 kg: 3 tabs, 50-69 kg: 4 tabs, ≥70 kg: single drugs). Pediatric dispersible FDC (RHZ 75/50/150 mg & RH 75/50 mg)."}
                  </li>
                  <li>
                    <strong>MDR/RR-TB Regimens:</strong>
                    {' '}WHO 2025/2026 6-month all-oral BPaL (Bedaquiline + Pretomanid + Linezolid) / BPaLM (+ Moxifloxacin) for pulmonary MDR/RR-TB without prior exposure. Shorter Bedaquiline (9-11 months) and Longer Individualized Regimens per CPG 2022 Tables 6.3–6.6.
                  </li>
                  <li>
                    <strong>Hepatitis / DILI:</strong>
                    {' '}{"Thailand NTP 2021 p. 62 — stop H, R, Z at AST/ALT > 3× ULN with symptoms or > 5× without; stop R only at total bilirubin > 3 mg/dL with AST/ALT ≤ 3× ULN; re-challenge once AST/ALT < 2× ULN and total bilirubin < 1.5 mg/dL, H → R → Z at full dose 1 week apart, never in fulminant hepatitis. WHO Treatment of Tuberculosis Guidelines 4th ed. (2010) sections 8.3–8.4 — interim non-hepatotoxic regimen, omit Z after jaundice, and alternatives by implicated drug: 2HRE/7HR (Z), 6-9 RZE (H), 2HES/10HE (R), 18-24 SE + FQ (H and R)."}
                  </li>
                  <li>
                    <strong>TB Preventive Treatment (TPT):</strong>
                    {' '}3HP (Rifapentine + INH once weekly for 12 weeks) / 1HP (daily for 1 month) per CPG 2022 Table 9.2.
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
      <div id="toast" className="toast-notify" role="status" aria-live="polite" style={{ display: toastMsg ? 'block' : 'none' }}>{toastMsg}</div>
      {' '}
      {' '}
    </PageShell>
  );
}
