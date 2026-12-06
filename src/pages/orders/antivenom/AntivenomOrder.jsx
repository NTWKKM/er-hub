import { useCallback, useEffect, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell.jsx';
import { ActionBar } from '../../../components/ActionBar.jsx';
import { PrintHeader, StickerBox } from '../../../components/PrintParts.jsx';
import { useFieldErrors, FieldError, fieldClass } from '../../../lib/useFieldErrors.jsx';
import { ANTIVENOM } from '../../../engines/antivenom-data.js';
import { orderDateTime } from '../../../lib/format.js';
import { openBlankPdf } from '../../../lib/assets.js';
import { usePrintBlankDirect } from '../../../lib/usePrintBlankDirect.js';
import { useBlankPrint, BLANK_DATE_TIME } from '../../../lib/useBlankPrint.js';
import { ORDER_SHEETS } from '../sheets.js';
import v1Css from './antivenom-v1.css?inline';
import v2Css from './antivenom-v2.css?inline';

/*
 * Antivenom standing order, V1 and V2 (one component: the two pages share their form and
 * printed sheet; they differ in wording and in a few behaviours, marked `v2` below).
 * The order is live: every edit redraws the sheet, and Print order prints what is on it.
 */

const PDF = 'Toxico/Standing order for Antivenom update.pdf';
const HEMATO_IND = [
  'Systemic bleeding (มีเลือดออกผิดปกติ)',
  'INR > 1.2',
  'Platelet < 50,000 /mm³',
  '20min WBCT unclot (เลือดไม่แข็งตัว)',
  'Compartment syndrome',
];
const NEURO_IND = [
  'Weakness (กล้ามเนื้ออ่อนแรง)',
  'Respiratory failure (เริ่มล้มเหลวในการหายใจ)',
  'Ptosis / Dysphagia / Dysphonia (หนังตาตก/กลืนลำบาก/พูดจาอ้อแอ้)',
  'ประวัติโดนงูทับสมิงคลา หรือ งูสามเหลี่ยมกัดจริง (ให้เซรุ่มทันทีไม่ต้องรอกล้ามเนื้ออ่อนแรง)',
];
const KRAIT_IND = 3;
const KRAITS = ['malayan_krait', 'banded_krait'];
const KRAIT_HINT = 'งูทับสมิงคลา/งูสามเหลี่ยม: หากยืนยันประวัติถูกกัดจริง ให้เซรุ่มทันทีโดยไม่ต้องรอกล้ามเนื้ออ่อนแรง — โปรดเลือกข้อบ่งใช้ด้านขวาเพื่อยืนยัน';
const AUGMENTIN = 'Augmentin 1.2 g IV q 8 hr OR Augmentin (1g) 1x2 po pc';
const CIPRO_CLINDA = 'Penicillin allergy alternative: Ciprofloxacin (500) 1x2 po pc + Clindamycin (300) 1x3 po pc';

const INITIAL = {
  hn: '', weight: '', age: '', sex: null, useTime: true, tetanus: 'complete_5y',
  horse: 'no', horseDetail: '', pcn: 'no', snakeType: 'hematotoxin',
  hematoSnake: 'green_pit_viper', neuroSnake: 'cobra',
  hemato: HEMATO_IND.map(() => false), neuro: NEURO_IND.map(() => false),
};

const html = (s) => ({ __html: s });

export function AntivenomOrder({ v2 }) {
  const [f, setF] = useState(INITIAL);
  const [kraitHint, setKraitHint] = useState(false);
  const [horseConfirmed, setHorseConfirmed] = useState(false);
  const v = useFieldErrors();
  const bp = useBlankPrint(false);
  const formRef = useRef(null);
  const { range, clear: clearField, clearAll, clearWarn, warn } = v;

  const isHemato = f.snakeType === 'hematotoxin';
  const snakeKey = isHemato ? f.hematoSnake : f.neuroSnake;
  const snake = ANTIVENOM.SNAKE_DATA[snakeKey] || null;
  const inds = isHemato ? f.hemato : f.neuro;
  const indLabels = isHemato ? HEMATO_IND : NEURO_IND;
  const indCount = inds.filter(Boolean).length;
  const checkedInds = indLabels.filter((_, i) => inds[i]);
  const horseAllergy = f.horse === 'yes';
  const pcnAllergy = f.pcn === 'yes';
  const weight = parseFloat(f.weight);
  const age = v2 ? parseInt(f.age, 10) : parseFloat(f.age);
  const now = new Date();
  const dt = orderDateTime(f.useTime, now);
  const hnText = v2 ? f.hn.trim() : (f.hn.trim() || '...');

  // V1 checks weight and age as they are typed (non-blocking, never steals focus).
  useEffect(() => {
    if (v2) return;
    if (f.weight === '' || Number.isNaN(parseFloat(f.weight))) clearField('weight');
    else range('weight', f.weight, 10, 200, 'Weight ต้องอยู่ในช่วง 10–200 kg', { focus: false });
    if (f.age === '' || Number.isNaN(parseFloat(f.age))) clearField('age');
    else range('age', f.age, 1, 120, 'Age ต้องอยู่ในช่วง 1–120 ปี', { focus: false });
  }, [v2, f.weight, f.age, range, clearField]);

  const edit = (patch) => { setF((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) })); setHorseConfirmed(false); bp.setBlank(false); };
  const set = (k) => (e) => edit({ [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setInd = (k, i) => (e) => { const on = e.target.checked; edit((p) => ({ [k]: p[k].map((x, j) => (j === i ? on : x)) })); };
  const setNeuroSnake = (e) => {
    const val = e.target.value;
    const krait = KRAITS.includes(val);
    if (v2) {
      setKraitHint(krait);
      edit({ neuroSnake: val });
    } else {
      // V1 ticks the krait-bite indication for the two kraits and unticks it for any other snake.
      edit((p) => ({ neuroSnake: val, neuro: p.neuro.map((x, j) => (j === KRAIT_IND ? krait : x)) }));
    }
  };

  const createOrder = () => {
    if (!f.hn.trim()) { v.fail('hn', 'กรุณากรอก HN'); return; }
    v.clear('hn');
    if (v2) {
      if (formRef.current && formRef.current.reportValidity && !formRef.current.reportValidity()) return;
      if (indCount === 0) { warn('กรุณาเลือกเกณฑ์ข้อบ่งใช้อย่างน้อย 1 ข้อก่อนสร้างใบสั่งยา'); return; }
    } else {
      if (!range('weight', f.weight, 10, 200, 'Weight ต้องอยู่ในช่วง 10–200 kg')) return;
      if (!range('age', f.age, 1, 120, 'Age ต้องอยู่ในช่วง 1–120 ปี')) return;
      if (indCount === 0) { warn('กรุณาเลือกข้อบ่งใช้ (Indication) อย่างน้อย 1 ข้อ ก่อนคำนวณและสั่งใช้เซรุ่มต้านพิษงู'); return; }
    }
    if (horseAllergy && !horseConfirmed) {
      setHorseConfirmed(true);
      warn('⚠️ ผู้ป่วยมีประวัติแพ้เซรุ่มม้า (Horse Serum Allergy) — กด Print อีกครั้งเพื่อยืนยันการสั่งใช้');
      return;
    }
    clearWarn();
    bp.printFilled(); // a blank print may have left the sheet empty
  };

  const clear = () => {
    clearAll();
    setF(INITIAL);
    setKraitHint(false);
    setHorseConfirmed(false);
    bp.setBlank(!v2); // V1 shows the blank template after Clear
    document.getElementById('hn')?.focus();
  };

  // ?print-blank-direct=true (V1 & V2): print the blank form at once.
  const printBlankDirect = useCallback(() => bp.printBlank(), [bp]);
  usePrintBlankDirect(printBlankDirect);

  const chosen = ANTIVENOM.chosenProduct(snakeKey, indCount);
  const isNeuro = snake?.venom === 'neurotoxin';
  const blank = bp.blank;

  // ── printed values ──
  const pSex = f.sex === 'male' ? 'ชาย' : f.sex === 'female' ? 'หญิง' : '--';
  let pHorse;
  let pPcn;
  if (v2) {
    pHorse = horseAllergy ? `YES (Allergy)${f.horseDetail.trim() ? ` — ${f.horseDetail.trim()}` : ''}` : 'No';
    pPcn = pcnAllergy ? 'YES (Allergy)' : 'No';
  } else {
    pHorse = horseAllergy ? <strong style={{ color: 'var(--clin-danger)' }}>YES ⚠️ {f.horseDetail.trim() ? '(' + f.horseDetail.trim() + ')' : ''}</strong> : 'No';
    pPcn = pcnAllergy ? <strong style={{ color: 'var(--clin-danger)' }}>YES ⚠️</strong> : 'No';
  }

  let pIndications = null;
  if (v2) {
    pIndications = checkedInds.length
      ? checkedInds.map((t, i) => <span key={t}>{i > 0 && <br />}• {t}</span>)
      : '(ไม่มีข้อบ่งใช้ที่เลือก)';
  } else if (snake) {
    pIndications = checkedInds.length
      ? <><strong>Indications:</strong><br />{checkedInds.map((t, i) => <span key={t}>{i > 0 && <br />}• {t}</span>)}</>
      : <small style={{ color: 'var(--color-muted)' }}>(ยังไม่ได้เลือก indication)</small>;
  }

  const options = ANTIVENOM.products().map((d) => {
    if (blank) return <div key={d.antivenom} className="antivenom-opt">☐ {d.antivenom} .... vials in NSS 100 mL IV drip in .... min</div>;
    const on = d.antivenom === chosen;
    if (v2) return <div key={d.antivenom} className={'antivenom-opt ' + (on ? 'chosen' : '')}>{on ? '☑' : '☐'} {d.antivenom} {d.vials} vials in NSS 100 mL IV drip in {d.dripMin} min</div>;
    if (!snake) return <div key={d.antivenom} className="antivenom-opt">☐ {d.antivenom} .... vials in NSS 100 mL IV drip in .... min</div>;
    return on
      ? <div key={d.antivenom} className="antivenom-opt chosen">☑ <strong>{d.antivenom} {snake.vials} vials in NSS 100 mL IV drip in {snake.dripMin} min</strong></div>
      : <div key={d.antivenom} className="antivenom-opt">☐ {d.antivenom} .... vials in NSS 100 mL IV drip in .... min</div>;
  });

  let augmentin;
  let ciproClinda;
  if (blank) {
    augmentin = `☐ ${AUGMENTIN}`;
    ciproClinda = `☐ ${CIPRO_CLINDA}`;
  } else if (v2) {
    augmentin = pcnAllergy ? <s>{AUGMENTIN}</s> : `☑ ${AUGMENTIN}`;
    ciproClinda = `${pcnAllergy ? '☑' : '☐'} ${CIPRO_CLINDA}`;
  } else if (pcnAllergy) {
    augmentin = <>☐ {AUGMENTIN} <small style={{ color: 'var(--color-muted)' }}>— ไม่ได้เลือก (Penicillin allergy)</small></>;
    ciproClinda = <>☑ <strong>{CIPRO_CLINDA}</strong></>;
  } else {
    augmentin = <>☑ <strong>{AUGMENTIN}</strong></>;
    ciproClinda = <>☐ {CIPRO_CLINDA} <small style={{ color: 'var(--color-muted)' }}>— ไม่ได้เลือก</small></>;
  }

  // ── screen summary ──
  const showDose = v2 ? snake && indCount > 0 : snake;
  const screenDose = !showDose ? '--' : v2 ? `${snake.vials} vials` : `${snake.label} ${snake.vials} ขวด (drip ${snake.dripMin} min)`;
  const badgeClass = 'risk-badge' + (snake ? (snake.venom === 'hematotoxin' ? ' badge-hemato' : ' badge-neuro') : '');
  const breakdown = snake && indCount > 0;
  const v1Hint = !v2 && indCount === 0 && snake;

  const snakeOptionsHemato = [
    ['green_pit_viper', v2 ? 'งูเขียวหางไหม้ (Green pit viper)' : 'งูเขียวหางไหม้'],
    ['malayan_pit_viper', 'งูกะปะ (MVP)'],
    ['russell_viper', 'งูแมวเซา (RV)'],
    ['unknown_hemato', 'พิษระบบโลหิตไม่ทราบชนิด (Unknown)'],
  ];
  const snakeOptionsNeuro = [
    ['cobra', 'งูเห่า (Cobra)'], ['king_cobra', 'งูจงอาง (King Cobra)'], ['malayan_krait', 'งูทับสมิงคลา (Malayan Krait)'],
    ['banded_krait', 'งูสามเหลี่ยม (Banded Krait)'], ['unknown_neuro', 'พิษระบบประสาทไม่ทราบชนิด (Unknown)'],
  ];
  const muted = v2 ? 'var(--graphite)' : 'var(--color-muted)';
  const indTitleColor = v2 ? 'var(--cardiac-primary)' : 'var(--clin-danger)';
  const radio = (name, k, val) => ({ type: 'radio', name, value: val, checked: f[k] === val, onChange: set(k) });

  const useTimeBox = (
    <label style={v2
      ? { fontSize: '12px', fontWeight: 'normal', color: 'var(--graphite)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }
      : { float: 'right', fontSize: '12px', fontWeight: 'normal', color: 'var(--color-muted)', cursor: 'pointer', verticalAlign: 'middle' }}>
      <input type="checkbox" id="use-current-time" checked={f.useTime} onChange={set('useTime')} />{' '}บันทึกเวลาปัจจุบัน (Use Current Time)
    </label>
  );
  const sexRadios = (
    <>
      <label className="gender-radio"><input {...radio('sex', 'sex', 'male')} />{' '}ชาย</label>{' '}
      <label className="gender-radio"><input {...radio('sex', 'sex', 'female')} />{' '}หญิง</label>
    </>
  );
  const tetanusSelect = (
    <select aria-label="ประวัติวัคซีนบาดทะยัก" id="tetanus-select" required value={f.tetanus} onChange={set('tetanus')}>
      <option value="complete_5y">ครบ 3 เข็ม ภายใน 5 ปี</option>
      <option value="complete_gt5y">ครบ 3 เข็ม มากกว่า 5 ปี</option>
      <option value="incomplete">ไม่ได้รับ/ไม่ครบ/ไม่ทราบประวัติ</option>
    </select>
  );
  const horseDetail = (
    <input aria-label="ระบุอาการแพ้" type="text" id="horse-allergy-detail" className={v2 ? undefined : 'allergy-detail-input'} placeholder="ระบุอาการแพ้"
      style={v2 ? { display: horseAllergy ? 'block' : 'none', width: '100%', marginTop: '6px', fontSize: '12.5px' } : { display: horseAllergy ? 'block' : 'none' }}
      value={f.horseDetail} onChange={set('horseDetail')} />
  );
  const noLabel = v2 ? 'ไม่มีประวัติ' : 'ไม่มีประวัติแพ้';
  const allergyRow = (name, k) => (
    <div className={v2 ? undefined : 'allergy-radio-row'} style={v2 ? { display: 'flex', gap: '12px', fontSize: '13px' } : undefined}>
      <label><input {...radio(name, k, 'no')} />{' '}{noLabel}</label>{' '}
      <label><input {...radio(name, k, 'yes')} />{' '}มีประวัติแพ้</label>
    </div>
  );

  return (
    <PageShell
      title={v2 ? 'Antivenom Standing Order V2 — ED MNRH' : 'Antivenom Standing Order — ED MNRH'}
      barTitle={v2
        ? 'Antivenom Standing Order V2 — Thai Red Cross & WHO Guideline  |  Version 2.0'
        : 'Antivenom Standing Order — MNRH-ED Guideline: Thai Antivenom Guideline  |  Version 2.0.0'}
      bodyClass="theme-cardiac"
      sheets={[...ORDER_SHEETS, v2 ? v2Css : v1Css]}
      versions={{ key: 'antivenom', current: v2 ? 'v2' : 'v1', v1: '/orders/antivenom', v2: '/orders/antivenom-v2' }}
    >
      <div className="container" id="main-content">
        {/* ══════════════ FORM ══════════════ */}
        <div className="form-container">
          {v.warning && <div className="clinical-warning">{v.warning}</div>}
          <form id="antivenom-form" ref={formRef} onSubmit={(e) => e.preventDefault()}>
            {/* ROW 1 : Patient Info */}
            <div className="patient-section">
              {v2 ? (
                <div className="patient-header-row"><h3>1. ข้อมูลผู้ป่วย (Patient Information)</h3>{useTimeBox}</div>
              ) : (
                <h3>1. ข้อมูลผู้ป่วย{' '}{useTimeBox}</h3>
              )}
              <div className="patient-fields">
                <div className="patient-field">
                  <label htmlFor="hn">HN:</label>{' '}
                  <input type="text" id="hn" className={fieldClass(v.errors, 'hn')} placeholder="HN" aria-required="true" value={f.hn} onChange={set('hn')} />
                  <FieldError message={v.errors.hn} />
                </div>
                <div className="patient-field">
                  <label htmlFor="weight">น้ำหนัก (kg):</label>{' '}
                  <input type="number" id="weight" className={fieldClass(v.errors, 'weight')} step="0.1" min="10" max="200" required placeholder="55.0" value={f.weight} onChange={set('weight')} />
                  <FieldError message={v.errors.weight} />
                </div>
                <div className="patient-field">
                  <label htmlFor="age">อายุ (ปี):</label>{' '}
                  <input type="number" id="age" className={fieldClass(v.errors, 'age')} min="1" max="120" required placeholder="45" value={f.age} onChange={set('age')} />
                  <FieldError message={v.errors.age} />
                </div>
                <div className="patient-field">
                  <label>Sex:</label>{' '}
                  {v2 ? <div style={{ display: 'flex', gap: '8px', paddingTop: '4px' }}>{sexRadios}</div> : sexRadios}
                </div>
              </div>
              {v2 ? (
                <div className="allergy-grid">
                  <div className="sub-card"><strong className="sub-card-title">ประวัติวัคซีนบาดทะยัก:</strong>{tetanusSelect}</div>
                  <div className="sub-card"><strong className="sub-card-title">ประวัติแพ้เซรุ่มจากม้า:</strong>{allergyRow('horse-allergy', 'horse')}{horseDetail}</div>
                  <div className="sub-card"><strong className="sub-card-title">ประวัติแพ้ยา Penicillin:</strong>{allergyRow('penicillin-allergy', 'pcn')}</div>
                </div>
              ) : (
                <>
                  {/* Tetanus */}
                  <div className="tetanus-panel"><strong className="allergy-panel-title">ประวัติวัคซีนบาดทะยัก:</strong>{tetanusSelect}</div>
                  {/* Horse serum allergy */}
                  <div className="allergy-panel"><strong className="allergy-panel-title">ประวัติแพ้เซรุ่มจากม้า:</strong>{allergyRow('horse-allergy', 'horse')}{horseDetail}</div>
                  {/* Penicillin allergy */}
                  <div className="allergy-panel"><strong className="allergy-panel-title">ประวัติแพ้ยา Penicillin:</strong>{allergyRow('penicillin-allergy', 'pcn')}</div>
                </>
              )}
            </div>
            {/* ROW 2 : Snake Category + Indications */}
            <div className="input-layout">
              <div className="input-column">
                <h3>2. คัดกรองกลุ่มพิษงู</h3>
                {/* Hematotoxin */}
                <div className={'snake-category-box' + (isHemato ? ' selected' : '')} id="box-hemato">
                  <label style={{ fontWeight: 'bold', fontSize: '14.5px', cursor: 'pointer', ...(v2 ? { display: 'flex', alignItems: 'center', gap: '6px' } : {}) }}>
                    <input {...radio('snake-type', 'snakeType', 'hematotoxin')} />{' '}กลุ่มพิษต่อระบบโลหิต (Hematotoxin)
                  </label>
                  <div className="indication-block" id="block-hemato-ind" style={{ display: isHemato ? 'block' : 'none' }}>
                    <strong style={{ fontSize: '12px', color: muted, display: 'block', marginBottom: '4px' }}>เลือกชนิดงู:</strong>
                    <select aria-label="เลือกชนิดงู — hematotoxin" id="hemato-snake-select" style={v2 ? { width: '100%' } : { width: '100%', marginBottom: '8px' }} value={f.hematoSnake} onChange={set('hematoSnake')}>
                      {snakeOptionsHemato.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                    </select>
                  </div>
                </div>
                {/* Neurotoxin */}
                <div className={'snake-category-box' + (isHemato ? '' : ' selected')} id="box-neuro">
                  <label style={{ fontWeight: 'bold', fontSize: '14.5px', cursor: 'pointer', ...(v2 ? { display: 'flex', alignItems: 'center', gap: '6px' } : {}) }}>
                    <input {...radio('snake-type', 'snakeType', 'neurotoxin')} />{' '}กลุ่มพิษต่อระบบประสาท (Neurotoxin)
                  </label>
                  <div className="indication-block" id="block-neuro-ind" style={{ display: isHemato ? 'none' : 'block' }}>
                    <strong style={{ fontSize: '12px', color: muted, display: 'block', marginBottom: '4px' }}>เลือกชนิดงู:</strong>
                    <select aria-label="เลือกชนิดงู — neurotoxin" id="neuro-snake-select" style={v2 ? { width: '100%' } : { width: '100%', marginBottom: '8px' }} value={f.neuroSnake} onChange={setNeuroSnake}>
                      {snakeOptionsNeuro.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="input-column">
                <h3>3. เกณฑ์การให้เซรุ่ม (Indications)</h3>
                <div id="ind-hemato-block" style={{ display: isHemato ? 'block' : 'none' }}>
                  <strong style={{ fontSize: '12px', color: indTitleColor, display: 'block', marginBottom: '4px' }}>เกณฑ์ข้อบ่งใช้ (เลือกอย่างน้อย 1 ข้อ):</strong>
                  {HEMATO_IND.map((label, i) => (
                    <label key={label} className="flag-label"><input type="checkbox" className="ind-hemato" checked={f.hemato[i]} onChange={setInd('hemato', i)} />{' '}{label}</label>
                  ))}
                </div>
                <div id="ind-neuro-block" style={{ display: isHemato ? 'none' : 'block' }}>
                  <strong style={{ fontSize: '12px', color: indTitleColor, display: 'block', marginBottom: '4px' }}>เกณฑ์ข้อบ่งใช้ (เลือกอย่างน้อย 1 ข้อ):</strong>
                  {NEURO_IND.map((label, i) => (
                    <label key={label} className="flag-label">
                      <input type="checkbox" className="ind-neuro" id={i === KRAIT_IND ? 'ind-krait-bite' : undefined} checked={f.neuro[i]} onChange={setInd('neuro', i)} />{' '}{label}
                    </label>
                  ))}
                </div>
                {v2 ? (
                  <div className="ind-hint-box" id="ind-hint-box" style={{ display: kraitHint ? 'block' : 'none' }}>{kraitHint ? KRAIT_HINT : ''}</div>
                ) : (
                  <div className="ind-hint-box" id="ind-hint-box" style={{ display: v1Hint ? 'block' : 'none' }}>
                    {v1Hint && <div style={{ color: 'var(--clin-urgent)', fontWeight: 'bold' }}>กรุณาเลือกข้อบ่งใช้ (Indication) อย่างน้อย 1 ข้อ ก่อนสั่งใช้เซรุ่มต้านพิษงู</div>}
                  </div>
                )}
              </div>
            </div>
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="reference-card" style={{ marginTop: '16px', padding: '12px 16px', background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: '8px', fontSize: '12.5px', color: 'var(--color-muted)' }}>
              <details>
                <summary style={{ fontWeight: '700', cursor: 'pointer', color: 'var(--color-ink)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>ข้อมูลอ้างอิงและแนวทางเวชปฏิบัติ (Clinical Guidelines &amp; Evidence)</span>{' '}
                  <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>QSMI / Thai Red Cross Society / WHO SEARO 2024</span>
                </summary>
                <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px dashed var(--color-rule)', lineHeight: '1.6' }}>
                  <ul style={{ margin: '0', paddingLeft: '18px' }}>
                    <li><strong>Queen Saovabha Memorial Institute (QSMI) / Thai Red Cross:</strong>{' '}Guidelines for Management of Snakebite Patients in Thailand (2024 revision).</li>
                    <li><strong>Hematotoxin Indications:</strong>{' '}{'Active systemic bleeding, VCT > 20 min or 20WBCT uncoagulated, Platelet < 50,000/mm³, or INR > 1.2. Initial dose: 3-5 vials in NSS 100 mL IV drip in 30-60 min. Repeat 20WBCT q6h.'}</li>
                    <li><strong>Neurotoxin Indications:</strong>{' '}Ptosis, ophthalmoplegia, bulbar palsy, or confirmed Malayan/Banded Krait bite (give antivenom immediately before respiratory paralysis). Initial dose: 5-10 vials (10 vials for Polyvalent) in NSS 100 mL IV drip in 30-60 min.</li>
                    <li><strong>Anaphylaxis Prophylaxis:</strong>{' '}Routine pre-medication not recommended; have Adrenaline 1:1000 and resuscitation equipment ready at bedside.</li>
                  </ul>
                </div>
              </details>
            </div>
          </form>
        </div>

        {/* ══════════════ RESULTS ══════════════ */}
        <div id="results-container" className="results-container">
          <div className="dose-summary" aria-live="polite">
            <div className="dose-badge">
              <div>
                <div className="dose-label">เซรุ่มต้านพิษงู / ขนาดยาแนะนำ</div>
                <div className="dose-num" id="screen-dose">{screenDose}</div>
              </div>
            </div>
            <div>
              <div className={v2 && !breakdown ? 'risk-badge' : badgeClass} id="screen-venom-badge" style={v2 ? { display: breakdown ? 'inline-flex' : 'none' } : undefined}>
                <span id="screen-venom-label">{snake && (!v2 || breakdown) ? (snake.venom === 'hematotoxin' ? 'HEMATOTOXIN' : 'NEUROTOXIN') : '--'}</span>
              </div>
            </div>
            <div id="screen-allergy-alert" className="note-pill warn" style={{ display: horseAllergy ? (v2 ? 'block' : 'inline-block') : 'none' }}>
              {v2 ? 'มีประวัติแพ้เซรุ่มจากม้า!' : 'คนไข้มีประวัติแพ้เซรุ่มจากม้า!'}
            </div>
            <div className="dose-breakdown">
              <strong style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Order Summary</strong>
              <table style={{ marginTop: '4px' }}>
                <tbody id="dose-breakdown-body">
                  <tr id="db-row-snake" style={{ display: breakdown ? (v2 ? '' : 'table-row') : 'none' }}><td>งูที่ระบุ</td><td id="db-val-snake" style={{ fontWeight: 'bold' }}>{breakdown ? snake.name : '--'}</td></tr>
                  <tr id="db-row-vials" style={{ display: breakdown ? (v2 ? '' : 'table-row') : 'none' }}><td>จำนวน vial</td><td id="db-val-vials" style={{ fontWeight: 'bold', color: v2 ? 'var(--cardiac-primary)' : 'var(--clin-danger)' }}>{breakdown ? (v2 ? `${snake.vials} vials (${snake.label})` : `${snake.vials} vials`) : '--'}</td></tr>
                  <tr id="db-row-drip" style={{ display: breakdown ? (v2 ? '' : 'table-row') : 'none' }}><td>IV drip</td><td id="db-val-drip">{breakdown ? (v2 ? `in NSS 100 mL IV drip in ${snake.dripMin} min` : `${snake.dripMin} min`) : '--'}</td></tr>
                  <tr id="db-row-indcount" style={{ display: breakdown ? (v2 ? '' : 'table-row') : 'none' }}><td>Indications ที่เลือก</td><td id="db-val-indcount">{breakdown ? `${indCount} ข้อ` : '--'}</td></tr>
                  <tr id="db-row-placeholder" style={{ display: breakdown ? 'none' : (v2 ? '' : 'table-row') }}><td colSpan="2" style={{ color: 'var(--color-muted)', textAlign: 'center' }}>เลือกงูและ indications เพื่อดูข้อมูล</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <h3>4. ตรวจสอบและพิมพ์ใบสั่งยา</h3>
          {/* ════════════ PRINT AREA ════════════ */}
          <div id="print-area">
            <div id="print-header-container"><PrintHeader /></div>
            <div className="order-grid-5col">
              <div className="grid-header">Progress note สหสาขาวิชาชีพ</div>
              <div className="grid-header">Date/<br />Time</div>
              <div className="grid-header">Orders for one day</div>
              <div className="grid-header">Date/<br />Time</div>
              <div className="grid-header">Order for Continuation</div>
              {/* Col 1: Progress Note */}
              <div className="grid-cell">
                <strong>Venomous Snake Bite</strong><br />
                <div>HN:{' '}<span className="highlight" id="p-hn">{blank ? '............' : hnText}</span></div>
                <div>น้ำหนัก (kg):{' '}<strong className="highlight" id="p-weight">{blank ? '........' : Number.isFinite(weight) ? weight.toFixed(1) : '--'}</strong></div>
                <div>อายุ (ปี):{' '}<span id="p-age">{blank ? '......' : v2 ? (Number.isNaN(age) ? '--' : String(age)) : (!Number.isNaN(age) && age >= 1 ? age : '--')}</span></div>
                <div>เพศ:{' '}<span id="p-sex">{blank ? '........' : pSex}</span></div>
                <div className="divider"></div>
                <strong>ประวัติ:</strong>
                <div style={{ marginTop: '2px' }}>วัคซีนบาดทะยัก:</div>
                <div id="p-tetanus" style={{ paddingLeft: '4px', lineHeight: '1.25', marginBottom: '3px' }} dangerouslySetInnerHTML={html(blank ? '....................' : (ANTIVENOM.TETANUS_TEXT[f.tetanus] || '--'))} />
                <div>แพ้เซรุ่มม้า:{' '}<span id="p-horse-allergy">{blank ? '........' : pHorse}</span></div>
                <div>แพ้ Penicillin:{' '}<span id="p-penicillin-allergy">{blank ? '........' : pPcn}</span></div>
                <div className="divider"></div>
                <strong>ผลการจำแนกงู:</strong><br />
                <div>งูที่ระบุ:{' '}<strong id="p-snake-name">{blank ? '....................' : snake ? snake.name : '--'}</strong></div>
                <div>ชนิดของพิษ:{' '}<span id="p-venom-type">{blank ? '....................' : !snake ? '--' : v2 ? (snake.venom === 'hematotoxin' ? 'Hematotoxin' : 'Neurotoxin') : (snake.venom === 'hematotoxin' ? 'พิษระบบโลหิต (Hematotoxin)' : 'พิษระบบประสาท (Neurotoxin)')}</span></div>
                <div style={{ fontSize: '8.5pt', lineHeight: '1.35', marginTop: '2px' }} id="p-indications">{blank ? null : pIndications}</div>
                <div className="order-blank-space"></div>
                <div className="print-signature-block">
                  ลงชื่อแพทย์ผู้สั่งใช้ยา:{' '}<span className="dotted-line"></span><br />
                  เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                </div>
              </div>
              {/* Col 2: Date/Time */}
              <div className="grid-cell" id="p-dt-1">{blank ? BLANK_DATE_TIME : <>{dt.date}<br />{dt.time}</>}</div>
              {/* Col 3: One Day Orders */}
              <div className="grid-cell">
                <strong>Lab workup:</strong>
                <ul className="order-list">
                  <li>☐ CBC, Coagulogram, BUN, Creatinine</li>
                  <li>☐ 20-min WBCT (Whole Blood Clotting Time)</li>
                  <li id="p-neuro-labs" style={{ display: !blank && isNeuro ? 'list-item' : 'none' }}>☐ CK, Urine myoglobin</li>
                </ul>
                <div className="divider"></div>
                <strong>Antivenom Administration:</strong>
                <div className="antivenom-options-box" id="p-antivenom-options">{options}</div>
                <div className="divider"></div>
                <strong>Safety &amp; Observation:</strong>
                <ul className="order-list">
                  <li>☐ Observe signs of anaphylaxis during and post antivenom infusion</li>
                  <li>☐{' '}<strong>{!blank && weight > 0
                    ? (() => {
                        const isPeds = age < 13 || weight < 40; // WAO / RCUK: age 6-12 is in the 0.3 mg group
                        const epiMax = isPeds ? 0.3 : 0.5;
                        const epiDose = Math.round(Math.min(weight * 0.01, epiMax) * 100) / 100;
                        return `Prepare Adrenaline (1:1000) ${epiDose.toFixed(2)} mg IM at bedside (0.01 mg/kg, max ${epiMax} mg)`;
                      })()
                    : 'Prepare Adrenaline (1:1000) ........ mg IM at bedside (0.01 mg/kg, max 0.3-0.5 mg)'}</strong></li>
                  <li id="p-obs-neuro" style={{ display: !blank && isNeuro ? 'list-item' : 'none' }}>{'☐ Observe neuro signs q 1 hr. If GCS drop > 1, RR < 12, ptosis, dysphagia, or weakness notify doctor'}</li>
                  <li>☐ Observe for compartment syndrome (6Ps) of bitten extremity</li>
                </ul>
                <div className="order-blank-space"></div>
                <div className="print-signature-block">ลงชื่อแพทย์ (ER/ward){' '}<span className="dotted-line"></span></div>
              </div>
              {/* Col 4: Date/Time */}
              <div className="grid-cell" id="p-dt-2">{blank ? BLANK_DATE_TIME : <>{dt.date}<br />{dt.time}</>}</div>
              {/* Col 5: Continuation */}
              <div className="grid-cell">
                <strong>Continuation:</strong>
                <ul className="order-list">
                  <li id="p-npo">{blank ? '☐ NPO' : '☑ NPO'}</li>
                  <li id="p-record-vs">{blank ? '☐ Record vital signs' : '☑ Record vital signs'}</li>
                  <li>☐ Elevate bitten area 30 degrees</li>
                  <li>☐ Bleeding precaution</li>
                </ul>
                <div className="divider"></div>
                <strong>Standard Antibiotic:</strong>
                <ul className="order-list">
                  <li id="p-augmentin">{augmentin}</li>
                  <li id="p-paracetamol">{`${blank ? '☐' : '☑'} ${ANTIVENOM.PARACETAMOL_ORDER}`}</li>
                  <li id="p-cipro-clinda">{ciproClinda}</li>
                </ul>
                <div className="divider"></div>
                <strong>Tetanus:</strong>
                <div id="p-tetanus-order" style={{ marginTop: '4px' }}>{blank ? '....................' : (ANTIVENOM.TETANUS_ORDER[f.tetanus] || (v2 ? '' : '--'))}</div>
                <div className="order-blank-space"></div>
                <div className="print-signature-block">
                  ลงชื่อแพทย์ (ward){' '}<span className="dotted-line"></span><br />
                  เลขว.:{' '}<span className="dotted-line" style={{ minWidth: '45px' }}></span>
                </div>
              </div>
            </div>
            <div className="version-attribution">Version 2.0 · Thai Red Cross / WHO Antivenom · MNRH ED</div>
            <div id="print-sticker-container"><StickerBox hn={blank ? '....................' : hnText} /></div>
          </div>
        </div>
      </div>
      <ActionBar
        onClear={clear}
        secondary={[
          { id: 'print-blank-btn', label: 'Blank order', onClick: bp.printBlank },
          { id: 'download-pdf-btn', label: 'Original PDF', onClick: () => openBlankPdf(PDF) },
        ]}
        onPrint={createOrder}
      />
    </PageShell>
  );
}
