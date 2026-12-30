import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PageShell } from '../../components/PageShell.jsx';
import { GuidelinesPopover, BottomTipBar, InfoPopoverTrigger } from '../../components/GuidelinesPopover.jsx';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './score-hub.css?inline';
import {
  INITIAL_CHOICES, INITIAL_CHECKS, INITIAL_GRACE, SEPSIS_ABX,
  AWS_WETTERLING_SOMATIC, AWS_WETTERLING_MENTAL, SCORE_CHEAT_SHEETS,
  evalAWS, evalAWSWetterling, evalSIRS, evalNEWS2, evalMEWS, evalABCD2, evalHEART, evalGRACE,
  evalWells, evalGeneva, evalPERC, evalPEResults, getActiveCheatSheetKey, formatCheatSheetText,
} from './scoreHubModel.js';

const html = (s) => ({ __html: s });

function resultBannerClass(badgeClass = '') {
  if (/\brisk-(vhigh|danger)\b|\bdanger\b/.test(badgeClass)) return 'result-banner result-banner--danger';
  if (/\brisk-high\b/.test(badgeClass)) return 'result-banner result-banner--urgent';
  if (/\brisk-(mod|warn)\b/.test(badgeClass)) return 'result-banner result-banner--warn';
  if (/\brisk-low\b|\bsafe\b/.test(badgeClass)) return 'result-banner result-banner--ok';
  return 'result-banner result-banner--info';
}

// Clinical score and risk hub: Sepsis, Cardiac/ACS, PE, TIA (ABCD2), Alcohol/AWS (React state).
export default function ScoreHub() {
  const [tab, setTab] = useState('sepsis');
  const [awsSub, setAwsSub] = useState('ciwa');
  const [sepsisSub, setSepsisSub] = useState('news2');
  const [cardiacSub, setCardiacSub] = useState('heart');
  const [peSub, setPeSub] = useState('wells');
  const [choices, setChoices] = useState(INITIAL_CHOICES);
  const [checks, setChecks] = useState(INITIAL_CHECKS);
  const [grace, setGrace] = useState(INITIAL_GRACE);
  const [cheatCopiedKey, setCheatCopiedKey] = useState(null);
  const [printingCheat, setPrintingCheat] = useState(false);
  const copyTimerRef = useRef(null);
  const afterPrintRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    if (afterPrintRef.current && typeof window !== 'undefined') {
      window.removeEventListener('afterprint', afterPrintRef.current);
      afterPrintRef.current = null;
    }
  }, []);

  // Two bands can carry the same points (NEWS2 RR ≤ 8 and ≥ 25 both +3): the highlight follows
  // the band pressed, as the legacy page's event.target did, not every button worth that score.
  const [bands, setBands] = useState({});
  const setChoice = (id, val, band = val) => {
    setChoices((p) => ({ ...p, [id]: val }));
    setBands((p) => ({ ...p, [id]: band }));
  };
  // NEWS2 SpO2 has two scales (RCP 2017). Scale 2 (hypercapnic, target 88–92%) has its own bands; a
  // reading ≥ 93% is scored by the oxygen it is measured on, so those bands also set Air or Oxygen.
  const [spo2Scale, setSpo2Scale] = useState('1');
  const SPO2_S2_O2 = { 's2-0-air': '0', 's2-1-o2': '2', 's2-2-o2': '2', 's2-3-o2': '2' };
  // Re-pressing the current scale changes nothing. A real scale change clears SpO2 so a new band must be
  // chosen for that scale: the score never assumes a normal saturation the clinician did not select.
  const selectSpo2Scale = (scale) => {
    if (scale === spo2Scale) return;
    setSpo2Scale(scale);
    setChoice('news-spo2', '', 'unset');
  };
  const setSpo2S2 = (val, band) => {
    setChoice('news-spo2', val, band);
    if (SPO2_S2_O2[band] !== undefined) setChoice('news-o2', SPO2_S2_O2[band]);
  };
  const spo2S2O2Lock = spo2Scale === '2' ? SPO2_S2_O2[bands['news-spo2']] : undefined;
  const toggleCheck = (id) => (e) => setChecks((p) => ({ ...p, [id]: e.target.checked }));
  const setGraceField = (id) => (e) => setGrace((p) => ({ ...p, [id]: e.target.value }));

  const resetKeys = (prefix, { clearGrace = false, clearSpo2Scale = false } = {}) => {
    setChoices((prev) => {
      const next = { ...prev };
      Object.keys(INITIAL_CHOICES).forEach((k) => { if (k.startsWith(prefix)) next[k] = INITIAL_CHOICES[k]; });
      return next;
    });
    setBands((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => { if (k.startsWith(prefix)) delete next[k]; });
      return next;
    });
    setChecks((prev) => {
      const next = { ...prev };
      Object.keys(INITIAL_CHECKS).forEach((k) => { if (k.startsWith(prefix)) next[k] = INITIAL_CHECKS[k]; });
      return next;
    });
    if (clearGrace) setGrace({ ...INITIAL_GRACE });
    if (clearSpo2Scale) setSpo2Scale('1');
  };

  const resetAllScores = () => {
    setChoices({ ...INITIAL_CHOICES });
    setChecks({ ...INITIAL_CHECKS });
    setGrace({ ...INITIAL_GRACE });
    setBands({});
    setSpo2Scale('1');
  };

  const aws = evalAWS(choices);
  const awsW = evalAWSWetterling(choices);
  const sirs = evalSIRS(checks);
  const news2 = evalNEWS2(choices);
  const mews = evalMEWS(choices);
  const abx = SEPSIS_ABX[choices['sepsis-source-select']] || SEPSIS_ABX.unknown;
  const abcd2 = evalABCD2(choices);
  const heart = evalHEART(choices);
  const graceRes = evalGRACE(grace, choices, checks);
  const { wells, geneva, perc } = evalPEResults({
    checks,
    wells: evalWells(checks),
    geneva: evalGeneva(choices, checks),
    perc: evalPERC(checks),
  });
  const activeCheatKey = getActiveCheatSheetKey(tab, { awsSub, sepsisSub, cardiacSub, peSub });
  const activeCheat = SCORE_CHEAT_SHEETS[activeCheatKey] || SCORE_CHEAT_SHEETS.ciwa;

  const copyCheatSheet = () => {
    const targetKey = activeCheat.key;
    const payload = formatCheatSheetText(activeCheat);
    const markCopied = () => {
      setCheatCopiedKey(targetKey);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCheatCopiedKey(null), 1800);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(payload)
        .then(markCopied)
        .catch(() => window.prompt?.('คัดลอกข้อความด้านล่าง:', payload));
    } else {
      window.prompt?.('คัดลอกข้อความด้านล่าง:', payload);
    }
  };

  const printCheatSheet = () => {
    if (typeof window === 'undefined' || typeof window.print !== 'function') return;
    if (afterPrintRef.current) {
      window.removeEventListener('afterprint', afterPrintRef.current);
    }
    const onAfterPrint = () => {
      setPrintingCheat(false);
      afterPrintRef.current = null;
    };
    afterPrintRef.current = onAfterPrint;
    window.addEventListener('afterprint', onAfterPrint, { once: true });
    flushSync(() => setPrintingCheat(true));
    try {
      window.print();
    } catch {
      window.removeEventListener('afterprint', onAfterPrint);
      afterPrintRef.current = null;
      setPrintingCheat(false);
    }
  };

  const choiceProps = (id, val, band = val) => {
    const on = bands[id] !== undefined ? bands[id] === band : choices[id] === val;
    return {
      className: 'choice-btn' + (on ? ' selected' : ''),
      'aria-pressed': on,
      'data-field': id,
      'data-val': val,
      onClick: () => setChoice(id, val, band),
    };
  };
  return (
    <PageShell
      title="Clinical Score Hub — ED MNRH"
      barTitle={"Clinical Score & Risk Hub"}
      bodyClass=""
      sheets={[...BASE_SHEETS, pageCss]}
    >
      <div className="container">
        <div className={'form-container' + (printingCheat ? ' is-printing-cheat-sheet' : '')}>
          {/* Unified 5-System Clinical Navigation Bar */}
          <div className="score-nav-bar no-print">
            <div className="tab-bar" role="tablist" aria-label="หมวดหมู่คะแนนทางคลินิก">
              <button type="button" className={'tab-btn' + (tab === 'sepsis' ? ' active' : '')} onClick={() => setTab('sepsis')} id="tab-btn-sepsis" role="tab" aria-selected={tab === 'sepsis' ? 'true' : 'false'}>Sepsis</button>
              <button type="button" className={'tab-btn' + (tab === 'cardiac' ? ' active' : '')} onClick={() => setTab('cardiac')} id="tab-btn-cardiac" role="tab" aria-selected={tab === 'cardiac' ? 'true' : 'false'}>Cardiac / ACS</button>
              <button type="button" className={'tab-btn' + (tab === 'pe' ? ' active' : '')} onClick={() => setTab('pe')} id="tab-btn-pe" role="tab" aria-selected={tab === 'pe' ? 'true' : 'false'}>PE Risk</button>
              <button type="button" className={'tab-btn' + (tab === 'abcd2' ? ' active' : '')} onClick={() => setTab('abcd2')} id="tab-btn-abcd2" role="tab" aria-selected={tab === 'abcd2' ? 'true' : 'false'}>TIA (ABCD2)</button>
              <button type="button" className={'tab-btn' + (tab === 'aws' ? ' active' : '')} onClick={() => setTab('aws')} id="tab-btn-aws" role="tab" aria-selected={tab === 'aws' ? 'true' : 'false'}>Alcohol / AWS</button>
            </div>
            <div className="score-nav-actions">
              <button
                type="button"
                id="score-reset-all"
                className="score-reset-all-btn"
                aria-label="ล้างคะแนนทั้งหมด"
                onClick={resetAllScores}
              >
                ล้างทั้งหมด
              </button>
              <InfoPopoverTrigger
                targetId="score-guidelines-pop"
                ariaLabel="Clinical Scoring Evidence & Guidelines"
                title="ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ"
              />
            </div>
          </div>
          {/* TAB 1: AWS (Wetterling 1997 / CIWA-Ar) Score */}
          <div className={'tab-panel' + (tab === 'aws' ? ' active' : '')} id="panel-aws">
            <div className="sub-nav" role="tablist" aria-label="Alcohol Withdrawal Scales">
              <button
                type="button"
                role="tab"
                aria-selected={awsSub === 'aws-wetterling' ? 'true' : 'false'}
                className={'sub-btn' + (awsSub === 'aws-wetterling' ? ' active' : '')}
                id="sub-btn-aws-wetterling"
                onClick={() => setAwsSub('aws-wetterling')}
              >
                AWS (Wetterling 1997)
              </button>
              {' '}
              <button
                type="button"
                role="tab"
                aria-selected={awsSub === 'ciwa' ? 'true' : 'false'}
                className={'sub-btn' + (awsSub === 'ciwa' ? ' active' : '')}
                id="sub-btn-ciwa"
                onClick={() => setAwsSub('ciwa')}
              >
                CIWA-Ar
              </button>
            </div>
            {/* Sub panel: AWS (Wetterling 1997) */}
            <div id="aws-sub-wetterling" style={{ display: awsSub === 'aws-wetterling' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
                  <div className="calc-card">
                    <div className="calc-card-title">
                      <span>AWS (Wetterling et al., 1997) — Somatic (S) Subscale</span>
                      {' '}
                      <span className="calc-card-meta">6 ข้อ (เต็ม {awsW.somaticMax} คะแนน)</span>
                    </div>
                    <div className="item-grid">
                      {AWS_WETTERLING_SOMATIC.map((item, idx) => (
                        <div className="input-group" key={item.id}>
                          <label htmlFor={item.id}>{`${idx + 1}. ${item.label} (${item.th})`}</label>
                          {' '}
                          <input type="hidden" id={item.id} value={choices[item.id]} readOnly />
                          <div className="choice-group vertical" role="group" aria-label={`${item.label} score`}>
                            {item.options.map((opt) => (
                              <button key={opt.val} type="button" {...choiceProps(item.id, opt.val)}>
                                <span className="choice-text">{`${opt.val} - ${opt.text}`}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="calc-card">
                    <div className="calc-card-title">
                      <span>AWS (Wetterling et al., 1997) — Mental (M) Subscale</span>
                      {' '}
                      <span className="calc-card-meta">5 ข้อ (เต็ม {awsW.mentalMax} คะแนน)</span>
                    </div>
                    <div className="item-grid">
                      {AWS_WETTERLING_MENTAL.map((item, idx) => (
                        <div className="input-group" key={item.id}>
                          <label htmlFor={item.id}>{`${idx + 1}. ${item.label} (${item.th})`}</label>
                          {' '}
                          <input type="hidden" id={item.id} value={choices[item.id]} readOnly />
                          <div className="choice-group vertical" role="group" aria-label={`${item.label} score`}>
                            {item.options.map((opt) => (
                              <button key={opt.val} type="button" {...choiceProps(item.id, opt.val)}>
                                <span className="choice-text">{`${opt.val} - ${opt.text}`}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="workbench-result">
                  <div className={resultBannerClass(awsW.badgeClass)} id="awsw-result-box">
                    <div className="result-header-row">
                      <div>
                        <span className="result-label">AWS (Wetterling 1997) Total (T = S + M):</span>
                        <div className="score-val-large" id="awsw-score-display">{awsW.display}</div>
                        <div className="awsw-subscore-row">
                          <span>Somatic (S): <strong id="awsw-somatic-val">{`${awsW.somatic} / ${awsW.somaticMax}`}</strong></span>
                          <span>Mental (M): <strong id="awsw-mental-val">{`${awsW.mental} / ${awsW.mentalMax}`}</strong></span>
                        </div>
                      </div>
                      <div className="result-actions">
                        <span className={awsW.badgeClass} id="awsw-risk-badge">{awsW.badgeText}</span>
                        <button type="button" className="sub-btn" id="reset-awsw" aria-label="Reset AWS Wetterling score" onClick={() => resetKeys('awsw-')}>Reset</button>
                      </div>
                    </div>
                    <div className="clinical-guidance-box" id="awsw-guidance">
                      <h5>แนวทางการรักษา (AWS Wetterling 1997):</h5>
                      <div id="awsw-treatment-text" dangerouslySetInnerHTML={html(awsW.html)} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Sub panel: CIWA-Ar */}
            <div id="aws-sub-ciwa" style={{ display: awsSub === 'ciwa' ? 'block' : 'none' }}>
            <div className="workbench-split">
              <div className="workbench-inputs">
            <div className="calc-card">
              <div className="calc-card-title">
                <span>Clinical Institute Withdrawal Assessment for Alcohol (CIWA-Ar)</span>
                {' '}
                <span className="calc-card-meta">คะแนนรวมเต็ม 67</span>
              </div>
              <div className="item-grid">
                <div className="input-group">
                  <label>1. Nausea & Vomiting (คลื่นไส้อาเจียน)</label>
                  {' '}
                  <input type="hidden" id="aws-nausea" value={choices['aws-nausea']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-nausea', '0')}><span className="choice-text">0 - None (ไม่มีอาการ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-nausea', '1')}><span className="choice-text">1 - Mild nausea, no vomiting (คลื่นไส้เล็กน้อย)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-nausea', '4')}><span className="choice-text">4 - Intermittent nausea with dry heaves (ผะอืดผะอมเป็นพักๆ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-nausea', '7')}><span className="choice-text">7 - Constant nausea / frequent vomiting (คลื่นไส้ตลอดเวลา/อาเจียนบ่อย)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>2. Tremor (มือสั่น - เหยียดมือออก)</label>
                  {' '}
                  <input type="hidden" id="aws-tremor" value={choices['aws-tremor']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-tremor', '0')}><span className="choice-text">0 - No tremor (ไม่สั่น)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-tremor', '1')}><span className="choice-text">1 - Not visible, felt at fingertips (สัมผัสได้ที่ปลายนิ้ว)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-tremor', '4')}><span className="choice-text">4 - Moderate with arms extended (สั่นปานกลาง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-tremor', '7')}><span className="choice-text">7 - Severe, even arms not extended (สั่นรุนแรง)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>3. Paroxysmal Sweats (เหงื่อแตก)</label>
                  {' '}
                  <input type="hidden" id="aws-sweats" value={choices['aws-sweats']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-sweats', '0')}><span className="choice-text">0 - No sweat visible (ไม่มีเหงื่อออก)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-sweats', '1')}><span className="choice-text">1 - Barely perceptible, palms moist (ชื้นที่ฝ่ามือ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-sweats', '4')}><span className="choice-text">4 - Beads of sweat visible on forehead (เหงื่อผุดเป็นเม็ด)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-sweats', '7')}><span className="choice-text">7 - Drenching sweats (เหงื่อโซมตัว เปียกโชก)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>4. Anxiety (ความวิตกกังวล)</label>
                  {' '}
                  <input type="hidden" id="aws-anxiety" value={choices['aws-anxiety']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-anxiety', '0')}><span className="choice-text">0 - No anxiety, at ease (ปกติ ผ่อนคลาย)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-anxiety', '1')}><span className="choice-text">1 - Mildly anxious (วิตกกังวลเล็กน้อย)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-anxiety', '4')}><span className="choice-text">4 - Moderately anxious (กังวลปานกลาง/กระสับกระส่าย)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-anxiety', '7')}><span className="choice-text">7 - Acute panic states (ตื่นตระหนกรุนแรง Panic)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>5. Agitation (กระวนกระวาย อยู่นิ่งไม่ได้)</label>
                  {' '}
                  <input type="hidden" id="aws-agitation" value={choices['aws-agitation']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-agitation', '0')}><span className="choice-text">0 - Normal activity (ปกติ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-agitation', '1')}><span className="choice-text">1 - Slightly more than normal (ขยับตัวมากกว่าปกติ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-agitation', '4')}><span className="choice-text">4 - Moderately fidgety / restless (ผุดลุกผุดนั่ง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-agitation', '7')}><span className="choice-text">7 - Paces back & forth / thrashing (ดิ้นรนตลอดเวลา)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>6. Tactile Disturbances (ประสาทสัมผัสหลอน)</label>
                  {' '}
                  <input type="hidden" id="aws-tactile" value={choices['aws-tactile']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-tactile', '0')}><span className="choice-text">0 - None (ปกติ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-tactile', '1')}><span className="choice-text">1 - Mild itching, pins & needles (คัน/ชาเล็กน้อย)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-tactile', '4')}><span className="choice-text">4 - Moderate hallucinations (รู้สึกมีแมลงไต่ตามตัว)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-tactile', '7')}><span className="choice-text">7 - Continuous hallucinations (สัมผัสหลอนตลอดเวลา)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>7. Auditory Disturbances (หูแว่ว)</label>
                  {' '}
                  <input type="hidden" id="aws-auditory" value={choices['aws-auditory']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-auditory', '0')}><span className="choice-text">0 - Not present (ปกติ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-auditory', '1')}><span className="choice-text">1 - Mild harshness (ได้ยินเสียงดังเกินจริง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-auditory', '4')}><span className="choice-text">4 - Moderate hallucinations (ได้ยินเสียงพูด/หูแว่ว)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-auditory', '7')}><span className="choice-text">7 - Continuous hallucinations (หูแว่วรุนแรง)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>8. Visual Disturbances (เห็นภาพหลอน)</label>
                  {' '}
                  <input type="hidden" id="aws-visual" value={choices['aws-visual']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-visual', '0')}><span className="choice-text">0 - Not present (ปกติ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-visual', '1')}><span className="choice-text">1 - Mild sensitivity to light (สู้แสงไม่ได้)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-visual', '4')}><span className="choice-text">4 - Moderate hallucinations (เห็นภาพหลอนปานกลาง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-visual', '7')}><span className="choice-text">7 - Continuous hallucinations (ภาพหลอนตลอดเวลา)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>9. Headache & Fullness in Head (ปวดศีรษะ)</label>
                  {' '}
                  <input type="hidden" id="aws-headache" value={choices['aws-headache']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-headache', '0')}><span className="choice-text">0 - Not present (ไม่ปวด)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-headache', '1')}><span className="choice-text">1 - Very mild (ปวดตึงเล็กน้อย)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-headache', '4')}><span className="choice-text">4 - Moderate (ปวดปานกลาง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-headache', '7')}><span className="choice-text">7 - Extremely severe (ปวดรุนแรงมาก)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>10. Orientation & Sensorium (การรับรู้วันเวลาสถานที่)</label>
                  {' '}
                  <input type="hidden" id="aws-orientation" value={choices['aws-orientation']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('aws-orientation', '0')}><span className="choice-text">0 - Oriented (รับรู้ครบถ้วน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-orientation', '1')}><span className="choice-text">1 - Uncertain about date (สับสนเรื่องวันที่)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-orientation', '2')}><span className="choice-text">2 - Disoriented date 1-2 days (สับสนวันที่ 1-2 วัน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-orientation', '3')}><span className="choice-text">{"3 - Disoriented date >2 days (สับสนวันที่ >2 วัน)"}</span></button>
                    {' '}
                    <button type="button" {...choiceProps('aws-orientation', '4')}><span className="choice-text">4 - Disoriented place/person (สับสนสถานที่/บุคคล)</span></button>
                  </div>
                </div>
              </div>
            </div>
              </div>
              <div className="workbench-result">
            {/* AWS Result Banner */}
            <div className={resultBannerClass(aws.badgeClass)} id="aws-result-box">
              <div className="result-header-row">
                <div>
                  <span className="result-label">CIWA-Ar Total Score:</span>
                  <div className="score-val-large" id="aws-score-display">{aws.display}</div>
                </div>
                <div className="result-actions">
                  <span className={aws.badgeClass} id="aws-risk-badge">{aws.badgeText}</span>
                  <button type="button" className="sub-btn" id="reset-aws" aria-label="Reset AWS score" onClick={() => resetKeys('aws-')}>Reset</button>
                </div>
              </div>
              <div className="clinical-guidance-box" id="aws-guidance">
                <h5>แนวทางการรักษา (Symptom-Triggered Benzodiazepine Protocol):</h5>
                <div id="aws-treatment-text" dangerouslySetInnerHTML={html(aws.html)} />
              </div>
            </div>
              </div>
            </div>
            </div>
          </div>
          {/* TAB 2: Sepsis Screening & Early Warning Scores */}
          <div className={'tab-panel' + (tab === 'sepsis' ? ' active' : '')} id="panel-sepsis">
            <div className="sub-nav" role="tablist" aria-label="Sepsis Screening Tools">
              <button type="button" role="tab" aria-selected={sepsisSub === 'news2' ? 'true' : 'false'} aria-controls="sepsis-sub-news2" className={'sub-btn' + (sepsisSub === 'news2' ? ' active' : '')} id="sub-btn-news2" onClick={() => setSepsisSub('news2')}>NEWS2 Score (SSC 2026 Primary Screen)</button>
              {' '}
              <button type="button" role="tab" aria-selected={sepsisSub === 'mews' ? 'true' : 'false'} aria-controls="sepsis-sub-mews" className={'sub-btn' + (sepsisSub === 'mews' ? ' active' : '')} id="sub-btn-mews" onClick={() => setSepsisSub('mews')}>MEWS Score</button>
              {' '}
              <button type="button" role="tab" aria-selected={sepsisSub === 'sirs' ? 'true' : 'false'} aria-controls="sepsis-sub-sirs" className={'sub-btn' + (sepsisSub === 'sirs' ? ' active' : '')} id="sub-btn-sirs" onClick={() => setSepsisSub('sirs')}>SIRS Criteria</button>
              {' '}
              <button type="button" role="tab" aria-selected={sepsisSub === 'abx' ? 'true' : 'false'} aria-controls="sepsis-sub-abx" className={'sub-btn' + (sepsisSub === 'abx' ? ' active' : '')} id="sub-btn-abx" onClick={() => setSepsisSub('abx')}>Initial Antibiotics by Source</button>
            </div>
            {/* Sub panel: SIRS Criteria */}
            <div id="sepsis-sub-sirs" role="tabpanel" aria-labelledby="sub-btn-sirs" style={{ display: sepsisSub === 'sirs' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">SIRS Criteria (Systemic Inflammatory Response Syndrome)</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-temp" checked={checks['sirs-temp']} onChange={toggleCheck('sirs-temp')} />
                    {' '}
                    <label htmlFor="sirs-temp">
                      <strong>{"Body Temp > 38°C or < 36°C"}</strong>
                      {' '}{"(ไข้ > 38°C หรือ อุณหภูมิกาย < 36°C)"}
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-hr" checked={checks['sirs-hr']} onChange={toggleCheck('sirs-hr')} />
                    {' '}
                    <label htmlFor="sirs-hr">
                      <strong>{"Heart Rate > 90 bpm"}</strong>
                      {' '}{"(ชีพจร > 90 ครั้ง/นาที)"}
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-rr" checked={checks['sirs-rr']} onChange={toggleCheck('sirs-rr')} />
                    {' '}
                    <label htmlFor="sirs-rr">
                      <strong>{"Respiratory Rate > 20 /min or PaCO2 < 32 mmHg"}</strong>
                      {' '}{"(หายใจ > 20 ครั้ง/นาที)"}
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="sirs-wbc" checked={checks['sirs-wbc']} onChange={toggleCheck('sirs-wbc')} />
                    {' '}
                    <label htmlFor="sirs-wbc">
                      <strong>{"WBC > 12,000 or < 4,000 /mm³ or Band form > 10%"}</strong>
                      {' '}(เม็ดเลือดขาวผิดปกติ)
                    </label>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
              <div className={resultBannerClass(sirs.badgeClass)}>
                <div className="result-header-row">
                  <div>
                    <span className="result-label">SIRS Score Total:</span>
                    {' '}
                    <span id="sirs-score" className="score-val-large">{sirs.display}</span>
                  </div>
                  <div id="sepsis-status-badge" className="result-actions">
                    <span className={sirs.badgeClass}>{sirs.badgeText}</span>
                    <button type="button" className="sub-btn" id="reset-sirs" aria-label="Reset SIRS score" onClick={() => resetKeys('sirs-')}>Reset</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="sepsis-guidance">
                  <h5>Sepsis Resuscitation Bundle Checklist (SSC 2026):</h5>
                  {sirs.badgeText.includes('POSITIVE') ? (
                    <p style={{ margin: '4px 0 8px' }}>
                      <strong>SIRS ≥ 2 ไม่ยืนยัน Sepsis โดยลำพัง</strong>
                      {' '}— ประเมินทันทีว่าสงสัยการติดเชื้อ/Sepsis หรือภาวะช็อกหรือไม่ (SSC 2026)
                    </p>
                  ) : (
                    <p style={{ margin: '4px 0 8px' }}>
                      SIRS &lt; 2: เฝ้าระวังอาการติดเชื้อและติดตาม V/S ตามรอบ (SSC 2026: แนะนำใช้ NEWS2/SIRS ร่วมกับอาการทางคลินิก) — หากสงสัย Sepsis หรือภาวะช็อกทางคลินิก ให้ใช้แนวทางด้านล่าง
                    </p>
                  )}
                  <ul style={{ margin: "4px 0 0 18px", padding: "0" }}>
                    <li>เจาะ Serum Lactate และเก็บ Hemoculture อย่างน้อย 2 sets จาก 2 ตำแหน่ง (ผู้ใหญ่ 20–30 mL ต่อ set; จำนวนขวดต่อ set ตาม SOP ของ รพ.) ก่อนเริ่ม Antibiotic</li>
                    <li>
                      <strong>เวลาให้ Empiric IV Antibiotics (SSC 2026):</strong>
                      {' '}กรณี Possible sepsis ไม่มีช็อก → ตรวจประเมินด่วนและให้ IV Abx ใน <strong>3 ชม.</strong> หากยังสงสัยการติดเชื้อ;
                      {' '}กรณี Probable/Definite sepsis หรือ Septic shock → เริ่ม <strong>1-hr Sepsis bundle</strong> ทันที (ให้ IV Abx ใน <strong>1 ชม.</strong>)
                    </li>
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
              </div>
            </div>
            {/* Sub panel: MEWS */}
            <div id="sepsis-sub-mews" role="tabpanel" aria-labelledby="sub-btn-mews" style={{ display: sepsisSub === 'mews' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">MEWS (Modified Early Warning Score)</div>
                <div className="item-grid">
                  <div className="input-group">
                    <label>Systolic BP (mmHg)</label>
                    {' '}
                    <input type="hidden" id="mews-sbp" value={choices['mews-sbp']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('mews-sbp', '3')}><span className="choice-text">≤ 70 (+3)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-sbp', '2', '2-lo')}><span className="choice-text">71-80 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-sbp', '1')}><span className="choice-text">81-100 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-sbp', '0')}><span className="choice-text">101-199 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-sbp', '2', '2-hi')}><span className="choice-text">≥ 200 (+2)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Heart Rate (bpm)</label>
                    {' '}
                    <input type="hidden" id="mews-hr" value={choices['mews-hr']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('mews-hr', '2', '2-lo')}><span className="choice-text">≤ 40 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-hr', '1', '1-lo')}><span className="choice-text">41-50 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-hr', '0')}><span className="choice-text">51-100 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-hr', '1', '1-hi')}><span className="choice-text">101-110 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-hr', '2', '2-hi')}><span className="choice-text">111-129 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-hr', '3')}><span className="choice-text">≥ 130 (+3)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Respiratory Rate (/min)</label>
                    {' '}
                    <input type="hidden" id="mews-rr" value={choices['mews-rr']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('mews-rr', '2', '2-lo')}><span className="choice-text">{"< 9 (+2)"}</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-rr', '0')}><span className="choice-text">9-14 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-rr', '1')}><span className="choice-text">15-20 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-rr', '2', '2-hi')}><span className="choice-text">21-29 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-rr', '3')}><span className="choice-text">≥ 30 (+3)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Temperature (°C)</label>
                    {' '}
                    <input type="hidden" id="mews-temp" value={choices['mews-temp']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('mews-temp', '2', '2-lo')}><span className="choice-text">{"< 35.0 (+2)"}</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-temp', '0')}><span className="choice-text">35.0-38.4 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-temp', '2', '2-hi')}><span className="choice-text">≥ 38.5 (+2)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Consciousness (AVPU)</label>
                    {' '}
                    <input type="hidden" id="mews-avpu" value={choices['mews-avpu']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('mews-avpu', '0')}><span className="choice-text">Alert (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-avpu', '1')}><span className="choice-text">Voice (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-avpu', '2')}><span className="choice-text">Pain (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('mews-avpu', '3')}><span className="choice-text">Unresponsive (+3)</span></button>
                    </div>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
              <div className={resultBannerClass(mews.badgeClass)}>
                <div className="result-header-row">
                  <div>
                    <span className="result-label">MEWS Score Total:</span>
                    <div className="score-val-large" id="mews-score-val">{mews.display}</div>
                  </div>
                  <div className="result-actions">
                    <span className={mews.badgeClass} id="mews-risk-badge">{mews.badgeText}</span>
                    <button type="button" className="sub-btn" id="reset-mews" aria-label="Reset MEWS score" onClick={() => resetKeys('mews-')}>Reset</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="mews-guidance" dangerouslySetInnerHTML={html(mews.html)} />
              </div>
                </div>
              </div>
            </div>
            {/* Sub panel: NEWS2 */}
            <div id="sepsis-sub-news2" role="tabpanel" aria-labelledby="sub-btn-news2" style={{ display: sepsisSub === 'news2' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">NEWS2 (National Early Warning Score 2)</div>
                <div className="item-grid">
                  <div className="input-group">
                    <label>Respirations (/min)</label>
                    {' '}
                    <input type="hidden" id="news-rr" value={choices['news-rr']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('news-rr', '3', '3-lo')}><span className="choice-text">≤ 8 (+3)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-rr', '1')}><span className="choice-text">9-11 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-rr', '0')}><span className="choice-text">12-20 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-rr', '2')}><span className="choice-text">21-24 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-rr', '3', '3-hi')}><span className="choice-text">≥ 25 (+3)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>SpO2 (%)</label>
                    <div className="choice-group" role="group" aria-label="NEWS2 SpO2 scale" style={{ marginBottom: "6px" }}>
                      <button type="button" id="news-spo2-scale-1" className={'choice-btn' + (spo2Scale === '1' ? ' selected' : '')} aria-pressed={spo2Scale === '1'} onClick={() => selectSpo2Scale('1')}><span className="choice-text">Scale 1 (standard)</span></button>
                      {' '}
                      <button type="button" id="news-spo2-scale-2" className={'choice-btn' + (spo2Scale === '2' ? ' selected' : '')} aria-pressed={spo2Scale === '2'} onClick={() => selectSpo2Scale('2')}><span className="choice-text">Scale 2 (hypercapnic, target 88–92%)</span></button>
                    </div>
                    {spo2Scale === '2' ? (
                      <div id="news-spo2-scale2-note" style={{ fontSize: "var(--sh-fs-11, 11px)", color: "var(--color-muted)", margin: "2px 0 6px" }}>
                        Scale 2 สำหรับ hypercapnic respiratory failure ที่แพทย์กำหนดเป้าหมาย SpO2 88–92% — ค่า ≥ 93% คิดคะแนนตามการได้ O2 (ปุ่มจะตั้งค่า Air or Oxygen ให้ตรงกัน). (RCP NEWS2 chart, 2017)
                      </div>
                    ) : null}
                    {' '}
                    <input type="hidden" id="news-spo2" value={choices['news-spo2']} readOnly />
                    {spo2Scale === '1' ? (
                      <div className="choice-group">
                        <button type="button" {...choiceProps('news-spo2', '3')}><span className="choice-text">≤ 91 (+3)</span></button>
                        {' '}
                        <button type="button" {...choiceProps('news-spo2', '2')}><span className="choice-text">92-93 (+2)</span></button>
                        {' '}
                        <button type="button" {...choiceProps('news-spo2', '1')}><span className="choice-text">94-95 (+1)</span></button>
                        {' '}
                        <button type="button" {...choiceProps('news-spo2', '0')}><span className="choice-text">≥ 96 (0)</span></button>
                      </div>
                    ) : (
                      <div className="choice-group" id="news-spo2-scale2">
                        {[
                          ['3', 's2-3-lo', '≤ 83 (+3)'],
                          ['2', 's2-2-lo', '84-85 (+2)'],
                          ['1', 's2-1-lo', '86-87 (+1)'],
                          ['0', 's2-0-target', '88-92 (0)'],
                          ['0', 's2-0-air', '≥ 93 on air (0)'],
                          ['1', 's2-1-o2', '93-94 on O2 (+1)'],
                          ['2', 's2-2-o2', '95-96 on O2 (+2)'],
                          ['3', 's2-3-o2', '≥ 97 on O2 (+3)'],
                        ].map(([val, band, label]) => (
                          <button key={band} type="button" {...choiceProps('news-spo2', val, band)} data-band={band} onClick={() => setSpo2S2(val, band)}><span className="choice-text">{label}</span></button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="input-group">
                    <label>Air or Oxygen</label>
                    {' '}
                    <input type="hidden" id="news-o2" value={choices['news-o2']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('news-o2', '0')} disabled={spo2S2O2Lock === '2'} title={spo2S2O2Lock === '2' ? 'SpO2 Scale 2 band was measured on O2' : undefined}><span className="choice-text">Room Air (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-o2', '2')} disabled={spo2S2O2Lock === '0'} title={spo2S2O2Lock === '0' ? 'SpO2 Scale 2 band was measured on air' : undefined}><span className="choice-text">Supplemental O2 (+2)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Systolic BP (mmHg)</label>
                    {' '}
                    <input type="hidden" id="news-sbp" value={choices['news-sbp']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('news-sbp', '3', '3-lo')}><span className="choice-text">≤ 90 (+3)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-sbp', '2')}><span className="choice-text">91-100 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-sbp', '1')}><span className="choice-text">101-110 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-sbp', '0')}><span className="choice-text">111-219 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-sbp', '3', '3-hi')}><span className="choice-text">≥ 220 (+3)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Pulse Rate (bpm)</label>
                    {' '}
                    <input type="hidden" id="news-hr" value={choices['news-hr']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('news-hr', '3', '3-lo')}><span className="choice-text">≤ 40 (+3)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-hr', '1', '1-lo')}><span className="choice-text">41-50 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-hr', '0')}><span className="choice-text">51-90 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-hr', '1', '1-hi')}><span className="choice-text">91-110 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-hr', '2')}><span className="choice-text">111-130 (+2)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-hr', '3', '3-hi')}><span className="choice-text">≥ 131 (+3)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Consciousness (AVPU)</label>
                    {' '}
                    <input type="hidden" id="news-avpu" value={choices['news-avpu']} readOnly />
                    <div className="choice-group vertical">
                      <button type="button" {...choiceProps('news-avpu', '0')}><span className="choice-text">Alert (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-avpu', '3')}><span className="choice-text">CVPU / New Confusion / Voice / Pain / Unresponsive (+3)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Temperature (°C)</label>
                    {' '}
                    <input type="hidden" id="news-temp" value={choices['news-temp']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('news-temp', '3')}><span className="choice-text">≤ 35.0 (+3)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-temp', '1', '1-lo')}><span className="choice-text">35.1-36.0 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-temp', '0')}><span className="choice-text">36.1-38.0 (0)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-temp', '1', '1-hi')}><span className="choice-text">38.1-39.0 (+1)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('news-temp', '2')}><span className="choice-text">≥ 39.1 (+2)</span></button>
                    </div>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
              <div className={resultBannerClass(news2.badgeClass)}>
                <div className="result-header-row">
                  <div>
                    <span className="result-label">NEWS2 Score Total:</span>
                    <div className="score-val-large" id="news2-score-val">{news2.display}</div>
                  </div>
                  <div className="result-actions">
                    <span className={news2.badgeClass} id="news2-risk-badge">{news2.badgeText}</span>
                    <button type="button" className="sub-btn" id="reset-news2" aria-label="Reset NEWS2 score" onClick={() => resetKeys('news-', { clearSpo2Scale: true })}>Reset</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="news2-guidance" dangerouslySetInnerHTML={html(news2.html)} />
              </div>
                </div>
              </div>
            </div>
            {/* Sub panel: Antibiotics */}
            <div id="sepsis-sub-abx" role="tabpanel" aria-labelledby="sub-btn-abx" style={{ display: sepsisSub === 'abx' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">Initial Empiric Antibiotics Selection by Infection Source</div>
                <div className="input-group">
                  <label>เลือกตำแหน่งหรือจุดกำเนิดการติดเชื้อ (Source of Infection):</label>
                  {' '}
                  <input type="hidden" id="sepsis-source-select" value={choices['sepsis-source-select']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('sepsis-source-select', 'unknown')}><span className="choice-text">1. Unknown / Undifferentiated Sepsis (ไม่ทราบสาเหตุชัดเจน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('sepsis-source-select', 'pulmonary')}><span className="choice-text">2. Pulmonary (Community-Acquired Pneumonia / HAP)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('sepsis-source-select', 'intraabdominal')}><span className="choice-text">3. Intra-abdominal Infection / Peritonitis / Cholangitis</span></button>
                    {' '}
                    <button type="button" {...choiceProps('sepsis-source-select', 'uti')}><span className="choice-text">4. Urinary Tract Infection / Pyelonephritis / Urosepsis</span></button>
                    {' '}
                    <button type="button" {...choiceProps('sepsis-source-select', 'softtissue')}><span className="choice-text">5. Skin & Soft Tissue / Cellulitis / Necrotizing Fasciitis</span></button>
                    {' '}
                    <button type="button" {...choiceProps('sepsis-source-select', 'cns')}><span className="choice-text">6. Central Nervous System (Acute Bacterial Meningitis)</span></button>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
                  <div className="result-banner result-banner--info">
                    <div className="clinical-guidance-box" id="abx-recommendation-box">
                      <h4 className="abx-rec-title" id="abx-title">{abx.title}</h4>
                      <div id="abx-detail-text" dangerouslySetInnerHTML={html(abx.html)} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* TAB 3: ABCD2 Score */}
          <div className={'tab-panel' + (tab === 'abcd2' ? ' active' : '')} id="panel-abcd2">
            <div className="workbench-split">
              <div className="workbench-inputs">
            <div className="calc-card">
              <div className="calc-card-title">ABCD2 Score for TIA Stroke Risk Stratification</div>
              <div className="item-grid">
                <div className="input-group">
                  <label>A - Age (อายุ)</label>
                  {' '}
                  <input type="hidden" id="abcd2-age" value={choices['abcd2-age']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('abcd2-age', '0')}><span className="choice-text">{"< 60 ปี (0 คะแนน)"}</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-age', '1')}><span className="choice-text">≥ 60 ปี (+1 คะแนน)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>B - Blood Pressure (ความดันโลหิต)</label>
                  {' '}
                  <input type="hidden" id="abcd2-bp" value={choices['abcd2-bp']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('abcd2-bp', '0')}><span className="choice-text">{"SBP < 140 และ DBP < 90 mmHg (0 คะแนน)"}</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-bp', '1')}><span className="choice-text">SBP ≥ 140 หรือ DBP ≥ 90 mmHg (+1 คะแนน)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>C - Clinical Features (อาการทางคลินิก)</label>
                  {' '}
                  <input type="hidden" id="abcd2-clinical" value={choices['abcd2-clinical']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('abcd2-clinical', '0')}><span className="choice-text">อาการอื่นๆ (0 คะแนน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-clinical', '1')}><span className="choice-text">พูดไม่ชัด/สื่อความหมายไม่ได้ โดยไม่มีแขนขาอ่อนแรง (+1 คะแนน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-clinical', '2')}><span className="choice-text">แขนหรือขาอ่อนแรงซีกใดซีกหนึ่ง (Unilateral weakness) (+2 คะแนน)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>D - Duration of Symptoms (ระยะเวลาที่มีอาการ)</label>
                  {' '}
                  <input type="hidden" id="abcd2-duration" value={choices['abcd2-duration']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('abcd2-duration', '0')}><span className="choice-text">{"< 10 นาที (0 คะแนน)"}</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-duration', '1')}><span className="choice-text">10 - 59 นาที (+1 คะแนน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-duration', '2')}><span className="choice-text">≥ 60 นาที (+2 คะแนน)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>D - Diabetes Mellitus (เบาหวาน)</label>
                  {' '}
                  <input type="hidden" id="abcd2-dm" value={choices['abcd2-dm']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('abcd2-dm', '0')}><span className="choice-text">ไม่มีประวัติเบาหวาน (0 คะแนน)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('abcd2-dm', '1')}><span className="choice-text">มีประวัติเบาหวาน (+1 คะแนน)</span></button>
                  </div>
                </div>
              </div>
            </div>
              </div>
              <div className="workbench-result">
            <div className={resultBannerClass(abcd2.badgeClass)}>
              <div className="result-header-row">
                <div>
                  <span className="result-label">ABCD2 Total Score:</span>
                  <div className="score-val-large" id="abcd2-score-val">{abcd2.display}</div>
                </div>
                <div className="result-actions">
                  <span className={abcd2.badgeClass} id="abcd2-risk-badge">{abcd2.badgeText}</span>
                  <button type="button" className="sub-btn" id="reset-abcd2" aria-label="Reset ABCD2 score" onClick={() => resetKeys('abcd2-')}>Reset</button>
                </div>
              </div>
              <div className="clinical-guidance-box" id="abcd2-guidance" dangerouslySetInnerHTML={html(abcd2.html)} />
            </div>
              </div>
            </div>
          </div>
          {/* TAB 2: Cardiac / ACS (HEART & GRACE) */}
          <div className={'tab-panel' + (tab === 'cardiac' ? ' active' : '')} id="panel-cardiac">
            <div className="sub-nav" role="tablist" aria-label="Cardiac / ACS Risk Scores">
              <button type="button" role="tab" aria-selected={cardiacSub === 'heart' ? 'true' : 'false'} aria-controls="cardiac-sub-heart" className={'sub-btn' + (cardiacSub === 'heart' ? ' active' : '')} id="sub-btn-heart" onClick={() => setCardiacSub('heart')}>HEART Score</button>
              {' '}
              <button type="button" role="tab" aria-selected={cardiacSub === 'grace' ? 'true' : 'false'} aria-controls="cardiac-sub-grace" className={'sub-btn' + (cardiacSub === 'grace' ? ' active' : '')} id="sub-btn-grace" onClick={() => setCardiacSub('grace')}>GRACE Score</button>
            </div>
            <div id="cardiac-sub-heart" role="tabpanel" aria-labelledby="sub-btn-heart" style={{ display: cardiacSub === 'heart' ? 'block' : 'none' }}>
            <div className="workbench-split">
              <div className="workbench-inputs">
            <div className="calc-card">
              <div className="calc-card-title">HEART Score for ED Chest Pain Evaluation</div>
              <div className="item-grid">
                <div className="input-group">
                  <label>H - History (ประวัติเจ็บแน่นหน้าอก)</label>
                  {' '}
                  <input type="hidden" id="heart-history" value={choices['heart-history']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('heart-history', '0')}><span className="choice-text">0 - Slightly suspicious (สงสัยน้อยมาก)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-history', '1')}><span className="choice-text">1 - Moderately suspicious (สงสัยปานกลาง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-history', '2')}><span className="choice-text">2 - Highly suspicious (สงสัยสูง แน่นหน้าอกร้าวไปแขน/กราม)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>E - ECG (คลื่นไฟฟ้าหัวใจ)</label>
                  {' '}
                  <input type="hidden" id="heart-ecg" value={choices['heart-ecg']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('heart-ecg', '0')}><span className="choice-text">0 - Normal (ปกติ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-ecg', '1')}><span className="choice-text">1 - Non-specific repolarization / LBBB / Pacemaker</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-ecg', '2')}><span className="choice-text">2 - Significant ST-depression (ST-segment ลดลงชัดเจน)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>A - Age (อายุ)</label>
                  {' '}
                  <input type="hidden" id="heart-age" value={choices['heart-age']} readOnly />
                  <div className="choice-group">
                    <button type="button" {...choiceProps('heart-age', '0')}><span className="choice-text">{"0 - < 45 ปี"}</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-age', '1')}><span className="choice-text">1 - 45 - 64 ปี</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-age', '2')}><span className="choice-text">2 - ≥ 65 ปี</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>R - Risk Factors (ปัจจัยเสี่ยง CAD)</label>
                  {' '}
                  <input type="hidden" id="heart-risk" value={choices['heart-risk']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('heart-risk', '0')}><span className="choice-text">0 - No known risk factors (ไม่มีปัจจัยเสี่ยง)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-risk', '1')}><span className="choice-text">1 - 1 or 2 risk factors (มีปัจจัยเสี่ยง 1-2 ข้อ)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-risk', '2')}><span className="choice-text">2 - ≥ 3 risk factors or history of CAD (มี ≥3 ข้อ หรือมีประวัติ CAD)</span></button>
                  </div>
                </div>
                <div className="input-group">
                  <label>T - Initial Troponin (ผล Troponin แรกรับ)</label>
                  {' '}
                  <input type="hidden" id="heart-trop" value={choices['heart-trop']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('heart-trop', '0')}><span className="choice-text">0 - Normal limit (ปกติ ≤ Normal limit)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-trop', '1')}><span className="choice-text">1 - 1-3x normal limit (สูงกว่าปกติ 1-3 เท่า)</span></button>
                    {' '}
                    <button type="button" {...choiceProps('heart-trop', '2')}><span className="choice-text">{"2 - > 3x normal limit (สูงกว่าปกติ > 3 เท่า)"}</span></button>
                  </div>
                </div>
              </div>
            </div>
              </div>
              <div className="workbench-result">
            <div className={resultBannerClass(heart.badgeClass)}>
              <div className="result-header-row">
                <div>
                  <span className="result-label">HEART Score Total:</span>
                  <div className="score-val-large" id="heart-score-val">{heart.display}</div>
                </div>
                <div className="result-actions">
                  <span className={heart.badgeClass} id="heart-risk-badge">{heart.badgeText}</span>
                  <button type="button" className="sub-btn" id="reset-heart" aria-label="Reset HEART score" onClick={() => resetKeys('heart-')}>Reset</button>
                </div>
              </div>
              <div className="clinical-guidance-box" id="heart-guidance" dangerouslySetInnerHTML={html(heart.html)} />
            </div>
              </div>
            </div>
          </div>
            <div id="cardiac-sub-grace" role="tabpanel" aria-labelledby="sub-btn-grace" style={{ display: cardiacSub === 'grace' ? 'block' : 'none' }}>
            <div className="workbench-split">
              <div className="workbench-inputs">
            <div className="calc-card">
              <div className="calc-card-title">GRACE Risk Score (Global Registry of Acute Coronary Events)</div>
              <div className="item-grid">
                <div className="input-group">
                  <label htmlFor="grace-age">Age (อายุ - ปี)</label>
                  {' '}
                  <input type="number" id="grace-age" min="18" max="110" value={grace['grace-age']} onChange={setGraceField('grace-age')} />
                </div>
                <div className="input-group">
                  <label htmlFor="grace-hr">Heart Rate (ชีพจร - bpm)</label>
                  {' '}
                  <input type="number" id="grace-hr" min="30" max="220" value={grace['grace-hr']} onChange={setGraceField('grace-hr')} />
                </div>
                <div className="input-group">
                  <label htmlFor="grace-sbp">Systolic BP (mmHg)</label>
                  {' '}
                  <input type="number" id="grace-sbp" min="50" max="260" value={grace['grace-sbp']} onChange={setGraceField('grace-sbp')} />
                </div>
                <div className="input-group">
                  <label htmlFor="grace-cr">Serum Creatinine (mg/dL)</label>
                  {' '}
                  <input type="number" id="grace-cr" step="0.1" min="0.2" max="15.0" value={grace['grace-cr']} onChange={setGraceField('grace-cr')} />
                </div>
                <div className="input-group">
                  <label>Killip Class</label>
                  {' '}
                  <input type="hidden" id="grace-killip" value={choices['grace-killip']} readOnly />
                  <div className="choice-group vertical">
                    <button type="button" {...choiceProps('grace-killip', '1')}><span className="choice-text">Class I - No heart failure</span></button>
                    {' '}
                    <button type="button" {...choiceProps('grace-killip', '2')}><span className="choice-text">Class II - Rales, JVD, S3 gallop</span></button>
                    {' '}
                    <button type="button" {...choiceProps('grace-killip', '3')}><span className="choice-text">Class III - Frank pulmonary edema</span></button>
                    {' '}
                    <button type="button" {...choiceProps('grace-killip', '4')}><span className="choice-text">Class IV - Cardiogenic shock</span></button>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginTop: "16px" }}>
                <div className="check-item">
                  <input type="checkbox" id="grace-arrest" checked={checks['grace-arrest']} onChange={toggleCheck('grace-arrest')} />
                  {' '}
                  <label htmlFor="grace-arrest">Cardiac Arrest at Admission (+39)</label>
                </div>
                <div className="check-item">
                  <input type="checkbox" id="grace-st" checked={checks['grace-st']} onChange={toggleCheck('grace-st')} />
                  {' '}
                  <label htmlFor="grace-st">ST-segment Deviation (+28)</label>
                </div>
                <div className="check-item">
                  <input type="checkbox" id="grace-enzyme" checked={checks['grace-enzyme']} onChange={toggleCheck('grace-enzyme')} />
                  {' '}
                  <label htmlFor="grace-enzyme">Elevated Cardiac Enzymes/Troponin (+14)</label>
                </div>
              </div>
            </div>
              </div>
              <div className="workbench-result">
            <div className={resultBannerClass(graceRes.badgeClass)}>
              <div className="result-header-row">
                <div>
                  <span className="result-label">GRACE Score:</span>
                  <div className="score-val-large" id="grace-score-val">{graceRes.display}</div>
                </div>
                <div className="result-actions">
                  <span className={graceRes.badgeClass} id="grace-risk-badge">{graceRes.badgeText}</span>
                  <button type="button" className="sub-btn" id="reset-grace" aria-label="Reset GRACE score" onClick={() => resetKeys('grace-', { clearGrace: true })}>Reset</button>
                </div>
              </div>
              <div className="clinical-guidance-box" id="grace-guidance" dangerouslySetInnerHTML={html(graceRes.html)} />
            </div>
              </div>
            </div>
          </div>
          </div>
          {/* TAB 3: PE Risk & Probability */}
          <div className={'tab-panel' + (tab === 'pe' ? ' active' : '')} id="panel-pe">
            <div className="sub-nav" role="tablist" aria-label="PE Risk Assessment Tools">
              <button type="button" role="tab" aria-selected={peSub === 'wells' ? 'true' : 'false'} aria-controls="pe-sub-wells" className={'sub-btn' + (peSub === 'wells' ? ' active' : '')} id="sub-btn-wells" onClick={() => setPeSub('wells')}>Wells' Criteria for PE</button>
              {' '}
              <button type="button" role="tab" aria-selected={peSub === 'geneva' ? 'true' : 'false'} aria-controls="pe-sub-geneva" className={'sub-btn' + (peSub === 'geneva' ? ' active' : '')} id="sub-btn-geneva" onClick={() => setPeSub('geneva')}>Revised Geneva Score</button>
              {' '}
              <button type="button" role="tab" aria-selected={peSub === 'perc' ? 'true' : 'false'} aria-controls="pe-sub-perc" className={'sub-btn' + (peSub === 'perc' ? ' active' : '')} id="sub-btn-perc" onClick={() => setPeSub('perc')}>PERC Rule (Rule-Out)</button>
            </div>
            {/* Wells Criteria */}
            <div id="pe-sub-wells" role="tabpanel" aria-labelledby="sub-btn-wells" style={{ display: peSub === 'wells' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">Wells' Criteria for Pulmonary Embolism</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="wells-dvt" checked={checks['wells-dvt']} onChange={toggleCheck('wells-dvt')} />
                    {' '}
                    <label htmlFor="wells-dvt">
                      Clinical signs and symptoms of DVT (ขาบวม ปวด ขาโตข้างเดียว){' '}
                      <strong>[+3.0]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-alt" checked={checks['wells-alt']} onChange={toggleCheck('wells-alt')} />
                    {' '}
                    <label htmlFor="wells-alt">
                      PE is #1 diagnosis OR equally likely as other diagnosis{' '}
                      <strong>[+3.0]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-hr" checked={checks['wells-hr']} onChange={toggleCheck('wells-hr')} />
                    {' '}
                    <label htmlFor="wells-hr">
                      {"Heart rate > 100 bpm"}{' '}
                      <strong>[+1.5]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-immob" checked={checks['wells-immob']} onChange={toggleCheck('wells-immob')} />
                    {' '}
                    <label htmlFor="wells-immob">
                      Immobilization ≥ 3 days OR surgery in past 4 weeks{' '}
                      <strong>[+1.5]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-prev" checked={checks['wells-prev']} onChange={toggleCheck('wells-prev')} />
                    {' '}
                    <label htmlFor="wells-prev">
                      Previous objectively diagnosed PE or DVT{' '}
                      <strong>[+1.5]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-hemo" checked={checks['wells-hemo']} onChange={toggleCheck('wells-hemo')} />
                    {' '}
                    <label htmlFor="wells-hemo">
                      Hemoptysis (ไอเป็นเลือด){' '}
                      <strong>[+1.0]</strong>
                    </label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="wells-ca" checked={checks['wells-ca']} onChange={toggleCheck('wells-ca')} />
                    {' '}
                    <label htmlFor="wells-ca">
                      Malignancy with active treatment within 6 months or palliative{' '}
                      <strong>[+1.0]</strong>
                    </label>
                  </div>
                  <div className="check-item check-item--confirm">
                    <input type="checkbox" id="wells-assessed" checked={checks['wells-assessed']} onChange={toggleCheck('wells-assessed')} />
                    {' '}
                    <label htmlFor="wells-assessed">
                      <strong>ยืนยันว่าประเมินเกณฑ์ Wells PE ครบทุกข้อแล้ว</strong> (รวมกรณีไม่มีปัจจัยเสี่ยง / 0.0)
                    </label>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
              <div className={resultBannerClass(wells.badgeClass)}>
                <div className="result-header-row">
                  <div>
                    <span className="result-label">Wells' PE Score:</span>
                    <div className="score-val-large" id="wells-score-val">{wells.display}</div>
                  </div>
                  <div className="result-actions">
                    <span className={wells.badgeClass} id="wells-risk-badge">{wells.badgeText}</span>
                    <button type="button" className="sub-btn" id="reset-wells" aria-label="Reset Wells PE score" onClick={() => resetKeys('wells-')}>Reset</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="wells-guidance" dangerouslySetInnerHTML={html(wells.html)} />
              </div>
                </div>
              </div>
            </div>
            {/* Geneva Score */}
            <div id="pe-sub-geneva" role="tabpanel" aria-labelledby="sub-btn-geneva" style={{ display: peSub === 'geneva' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">Revised Geneva Score for PE</div>
                <div className="item-grid">
                  <div className="input-group">
                    <label>Age (อายุ)</label>
                    {' '}
                    <input type="hidden" id="geneva-age" value={choices['geneva-age']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('geneva-age', '0')}><span className="choice-text">{"≤ 65 ปี (0 คะแนน)"}</span></button>
                      {' '}
                      <button type="button" {...choiceProps('geneva-age', '1')}><span className="choice-text">&gt; 65 ปี (+1 คะแนน)</span></button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Heart Rate (ชีพจร)</label>
                    {' '}
                    <input type="hidden" id="geneva-hr" value={choices['geneva-hr']} readOnly />
                    <div className="choice-group">
                      <button type="button" {...choiceProps('geneva-hr', '0')}><span className="choice-text">{"< 75 bpm (0 คะแนน)"}</span></button>
                      {' '}
                      <button type="button" {...choiceProps('geneva-hr', '3')}><span className="choice-text">75 - 94 bpm (+3 คะแนน)</span></button>
                      {' '}
                      <button type="button" {...choiceProps('geneva-hr', '5')}><span className="choice-text">≥ 95 bpm (+5 คะแนน)</span></button>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "14px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-prev" checked={checks['geneva-prev']} onChange={toggleCheck('geneva-prev')} />
                    {' '}
                    <label htmlFor="geneva-prev">Previous DVT or PE (+3)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-surg" checked={checks['geneva-surg']} onChange={toggleCheck('geneva-surg')} />
                    {' '}
                    <label htmlFor="geneva-surg">Surgery or lower limb fracture in past month (+2)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-ca" checked={checks['geneva-ca']} onChange={toggleCheck('geneva-ca')} />
                    {' '}
                    <label htmlFor="geneva-ca">Active malignant solid tumor or hematologic malignancy (+2)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-leg-pain" checked={checks['geneva-leg-pain']} onChange={toggleCheck('geneva-leg-pain')} />
                    {' '}
                    <label htmlFor="geneva-leg-pain">Unilateral lower limb pain (+3)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-hemo" checked={checks['geneva-hemo']} onChange={toggleCheck('geneva-hemo')} />
                    {' '}
                    <label htmlFor="geneva-hemo">Hemoptysis (+2)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="geneva-palp" checked={checks['geneva-palp']} onChange={toggleCheck('geneva-palp')} />
                    {' '}
                    <label htmlFor="geneva-palp">Pain on deep vein palpation & unilateral edema (+4)</label>
                  </div>
                  <div className="check-item check-item--confirm">
                    <input type="checkbox" id="geneva-assessed" checked={checks['geneva-assessed']} onChange={toggleCheck('geneva-assessed')} />
                    {' '}
                    <label htmlFor="geneva-assessed">
                      <strong>ยืนยันว่าประเมินเกณฑ์ Revised Geneva ครบทุกข้อแล้ว</strong> (รวมกรณีไม่มีปัจจัยเสี่ยง / 0)
                    </label>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
              <div className={resultBannerClass(geneva.badgeClass)}>
                <div className="result-header-row">
                  <div>
                    <span className="result-label">Geneva Score Total:</span>
                    <div className="score-val-large" id="geneva-score-val">{geneva.display}</div>
                  </div>
                  <div className="result-actions">
                    <span className={geneva.badgeClass} id="geneva-risk-badge">{geneva.badgeText}</span>
                    <button type="button" className="sub-btn" id="reset-geneva" aria-label="Reset Geneva PE score" onClick={() => resetKeys('geneva-')}>Reset</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="geneva-guidance" dangerouslySetInnerHTML={html(geneva.html)} />
              </div>
                </div>
              </div>
            </div>
            {/* PERC Rule */}
            <div id="pe-sub-perc" role="tabpanel" aria-labelledby="sub-btn-perc" style={{ display: peSub === 'perc' ? 'block' : 'none' }}>
              <div className="workbench-split">
                <div className="workbench-inputs">
              <div className="calc-card">
                <div className="calc-card-title">
                  <span>Pulmonary Embolism Rule-out Criteria (PERC Rule)</span>
                  <InfoPopoverTrigger targetId="score-guidelines-pop" ariaLabel="PERC Rule eligibility details" title="รายละเอียดเกณฑ์ PERC Rule" />
                </div>
                <p className="calc-cue">
                  เกณฑ์คัดออก (Rule-out): ติ๊กข้อที่ผู้ป่วย &apos;ปลอดภัย / ไม่มีปัจจัยเสี่ยง&apos; — ต้องครบทั้ง 8 ข้อจึงเป็น PERC Negative
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="check-item">
                    <input type="checkbox" id="perc-age" checked={checks['perc-age']} onChange={toggleCheck('perc-age')} />
                    {' '}
                    <label htmlFor="perc-age">{"1. Age < 50 years (อายุ < 50 ปี)"}</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-hr" checked={checks['perc-hr']} onChange={toggleCheck('perc-hr')} />
                    {' '}
                    <label htmlFor="perc-hr">{"2. Pulse < 100 bpm (ชีพจร < 100 ครั้ง/นาที)"}</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-spo2" checked={checks['perc-spo2']} onChange={toggleCheck('perc-spo2')} />
                    {' '}
                    <label htmlFor="perc-spo2">3. SaO2 ≥ 95% on room air (ความอิ่มตัวออกซิเจนในเลือด ≥ 95% ในอากาศปกติ)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-prev" checked={checks['perc-prev']} onChange={toggleCheck('perc-prev')} />
                    {' '}
                    <label htmlFor="perc-prev">4. No prior DVT or PE (ไม่มีประวัติ DVT หรือ PE ในอดีต)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-surg" checked={checks['perc-surg']} onChange={toggleCheck('perc-surg')} />
                    {' '}
                    <label htmlFor="perc-surg">5. No recent surgery or trauma ≤ 4 weeks (ไม่มีผ่าตัด/อุบัติเหตุใน 4 สัปดาห์)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-hemo" checked={checks['perc-hemo']} onChange={toggleCheck('perc-hemo')} />
                    {' '}
                    <label htmlFor="perc-hemo">6. No hemoptysis (ไม่มีอาการไอเป็นเลือด)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-estrogen" checked={checks['perc-estrogen']} onChange={toggleCheck('perc-estrogen')} />
                    {' '}
                    <label htmlFor="perc-estrogen">7. No estrogen use (ไม่ได้ใช้ยาคุมกำเนิดชนิดฮอร์โมน/Estrogen)</label>
                  </div>
                  <div className="check-item">
                    <input type="checkbox" id="perc-leg" checked={checks['perc-leg']} onChange={toggleCheck('perc-leg')} />
                    {' '}
                    <label htmlFor="perc-leg">8. No unilateral leg swelling (ไม่มีขาบวมโตข้างเดียว)</label>
                  </div>
                </div>
              </div>
                </div>
                <div className="workbench-result">
              <div className={resultBannerClass(perc.badgeClass)}>
                <div className="result-header-row">
                  <div>
                    <span className="result-label">PERC Criteria Met:</span>
                    <div className="score-val-large" id="perc-score-val">{perc.display}</div>
                  </div>
                  <div className="result-actions">
                    <span className={perc.badgeClass} id="perc-risk-badge">{perc.badgeText}</span>
                    <button type="button" className="sub-btn" id="reset-perc" aria-label="Reset PERC rule" onClick={() => resetKeys('perc-')}>Reset</button>
                  </div>
                </div>
                <div className="clinical-guidance-box" id="perc-guidance" dangerouslySetInnerHTML={html(perc.html)} />
              </div>
                </div>
              </div>
            </div>
          </div>
          {/* Quick-Reference Cheat Sheet for Active Score */}
          <section className="score-summary-card cheat-sheet-card" id="score-summary-card" aria-labelledby="score-summary-heading" data-active-sheet={activeCheat.key}>
            <div className="score-summary-head">
              <div>
                <h2 id="score-summary-heading" className="score-summary-title">Cheat Sheet — ตารางเกณฑ์คะแนนอ้างอิง</h2>
                <p className="cheat-sheet-subtitle" id="cheat-sheet-title">{activeCheat.title}</p>
              </div>
              <div className="score-summary-actions cheat-sheet-actions no-print">
                <button
                  type="button"
                  id="cheat-sheet-copy"
                  className="sub-btn score-summary-copy-btn"
                  aria-label="คัดลอกตารางเกณฑ์คะแนน"
                  onClick={copyCheatSheet}
                >
                  {cheatCopiedKey === activeCheat.key ? 'คัดลอกแล้ว' : 'คัดลอก Cheat Sheet'}
                </button>
                <button
                  type="button"
                  id="cheat-sheet-print"
                  className="sub-btn score-summary-copy-btn"
                  aria-label="พิมพ์ตารางเกณฑ์คะแนน"
                  onClick={printCheatSheet}
                >
                  พิมพ์
                </button>
              </div>
            </div>
            {activeCheat.formula && (
              <div className="cheat-sheet-formula" id="cheat-sheet-formula">{activeCheat.formula}</div>
            )}
            <div className={'cheat-sheet-sections' + (activeCheat.sections.length > 1 ? ' is-multi' : '')}>
              {activeCheat.sections.map((sec, sIdx) => (
                <div key={`${activeCheat.key}-sec-${sIdx}`} className="cheat-sheet-section">
                  <h3 className="cheat-sheet-section-title">{sec.heading}</h3>
                  <div className="score-summary-table-wrap">
                    <table className="score-summary-table cheat-sheet-table" id={`cheat-sheet-table-${activeCheat.key}-${sIdx}`}>
                      <thead>
                        <tr>
                          {sec.columns.map((col, cIdx) => (
                            <th key={`${activeCheat.key}-col-${sIdx}-${cIdx}`} scope="col">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.rows.map((row, rIdx) => (
                          <tr key={`${activeCheat.key}-row-${sIdx}-${rIdx}`}>
                            <th scope="row" className="cheat-sheet-item-cell">{row.item}</th>
                            {row.cells.map((cell, vIdx) => (
                              <td key={`${activeCheat.key}-cell-${sIdx}-${rIdx}-${vIdx}`} className={cell === '—' ? 'cheat-sheet-na' : undefined}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
            {activeCheat.legend && activeCheat.legend.length > 0 && (
              <div className="cheat-sheet-legend-wrap">
                <h3 className="cheat-sheet-section-title">Risk Stratification &amp; Management</h3>
                <div className="score-summary-table-wrap">
                  <table className="score-summary-table cheat-sheet-legend-table" id={`cheat-sheet-legend-${activeCheat.key}`}>
                    <thead>
                      <tr>
                        <th scope="col">Score</th>
                        <th scope="col">Severity / Risk</th>
                        <th scope="col">{activeCheat.outcomeHeader || 'Outcome / Mortality'}</th>
                        <th scope="col">Management</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeCheat.legend.map((leg, lIdx) => (
                        <tr key={`${activeCheat.key}-leg-${lIdx}`}>
                          <td className="score-summary-val">{leg.range}</td>
                          <td className="score-summary-risk">
                            <span className={leg.cls}>{leg.label}</span>
                          </td>
                          <td className="cheat-sheet-outcome">{leg.outcome || '—'}</td>
                          <td className="score-summary-mgmt">{leg.management}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activeCheat.source && (
              <p className="cheat-sheet-source" id="cheat-sheet-source">{activeCheat.source}</p>
            )}
          </section>
        </div>
      </div>
      <GuidelinesPopover
        id="score-guidelines-pop"
        title="ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Scoring Evidence & SSC 2026)"
        subtitle="SSC 2026 / CIWA-Ar / HEART / Wells & PERC / ABCD2"
      >
        <ul>
          <li>
            <strong>Surviving Sepsis Campaign (SSC 2026):</strong>
            {' '}NEWS2/SIRS recommended for hospital screening; qSOFA is formally deprecated as single screen. Norepinephrine first-line vasopressor targeting MAP ≥ 65 mmHg (60-65 mmHg in age ≥ 65y). 1-hour resuscitation bundle with dynamic fluid responsiveness assessment.
          </li>
          <li>
            <strong>CIWA-Ar (Clinical Institute Withdrawal Assessment for Alcohol):</strong>
            {' '}Validated 10-item scale for symptom-triggered benzodiazepine therapy (Mild ≤9, Moderate 10-19, Severe ≥20).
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
      </GuidelinesPopover>
      <BottomTipBar targetId="score-guidelines-pop" buttonId="score-guidelines-btn" />
      {' '}
      {' '}
      {' '}
    </PageShell>
  );
}
