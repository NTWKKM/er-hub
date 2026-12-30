// Every screen of the app: its hash route, the legacy static file it replaces (old bookmarks,
// QR codes and the rt-PA NIHSS popup still open those paths), and its portal entry.
// Pure data: vite.config.js reads it to write the legacy redirect files.

export const ROUTES = [
  { path: '/orders/rtpa', legacy: 'orders/rtpa.html' },
  { path: '/orders/rtpa-v2', legacy: 'orders/rtpa-v2.html' },
  { path: '/orders/nstemi', legacy: 'orders/nstemi.html' },
  { path: '/orders/nstemi-v2', legacy: 'orders/nstemi-v2.html' },
  { path: '/orders/stemi', legacy: 'orders/stemi.html' },
  { path: '/orders/pe', legacy: 'orders/pe.html' },
  { path: '/orders/heparin', legacy: 'orders/heparin.html' },
  { path: '/orders/antivenom', legacy: 'orders/antivenom.html' },
  { path: '/orders/antivenom-v2', legacy: 'orders/antivenom-v2.html' },
  { path: '/orders/sedation', legacy: 'orders/sedation.html' },
  { path: '/orders/anaphylaxis', legacy: 'orders/anaphylaxis.html' },
  { path: '/orders/severe-preeclampsia', legacy: 'orders/severe-preeclampsia.html' },
  { path: '/orders/preterm-labor', legacy: 'orders/preterm-labor.html' },
  { path: '/tools/drip-calculator', legacy: 'tools/drip-calculator.html' },
  { path: '/tools/nihss', legacy: 'tools/nihss.html' },
  { path: '/tools/nihss-v2', legacy: 'tools/nihss-v2.html' },
  { path: '/tools/tb-calculator', legacy: 'tools/tb-calculator.html' },
  { path: '/tools/electrolyte-hub', legacy: 'tools/electrolyte-hub.html' },
  { path: '/tools/burn-manager', legacy: 'tools/burn-manager.html' },
  { path: '/tools/mgso4-calculator', legacy: 'tools/mgso4-calculator.html' },
  { path: '/tools/home-medication', legacy: 'tools/Urgent-Clinic-Home-Medication.html' },
  { path: '/tools/score-hub', legacy: 'tools/score-hub.html' },
  { path: '/tools/rsi-checklist', legacy: 'tools/rsi-checklist.html' },
  { path: '/tools/resus-timer', legacy: 'tools/resus-timer.html' },
  { path: '/tools/abx-renal-dosing', legacy: 'tools/abx-renal-dosing.html' },
  { path: '/tools/er-note', legacy: 'tools/er-note/index.html' },
  { path: '/tools/er-note/general-er-note', legacy: 'tools/er-note/general-er-note.html' },
  { path: '/tools/er-note/sepsis', legacy: 'tools/er-note/sepsis.html' },
  { path: '/tools/er-note/trauma', legacy: 'tools/er-note/trauma.html' },
  { path: '/tools/er-note/mammalian-bite', legacy: 'tools/er-note/mammalian-bite.html' },
  { path: '/tools/er-note/chest-pain', legacy: 'tools/er-note/chest-pain.html' },
  { path: '/tools/er-note/abdominal-pain', legacy: 'tools/er-note/abdominal-pain.html' },
  { path: '/tools/er-note/eye-injury', legacy: 'tools/er-note/eye-injury.html' },
];

// Portal rows, in the order the portal lists them. `k` holds extra search words.
// `v2` marks items that exist as V1 and V2; the remembered choice is er-hub-ver-<key>.
export const PORTAL_GROUPS = [
  {
    id: 'g-active',
    title: 'Orders and tools',
    items: [
      { key: 'rtpa', code: '01', title: 'rt-PA Stroke FAST TRACK', cat: 'Neurology', k: 'stroke อัมพาต tpa alteplase tenecteplase tnk fast track neurology', v1: '/orders/rtpa', v2: '/orders/rtpa-v2', verLabel: 'rt-PA' },
      { key: 'nstemi', code: '02', title: 'NSTEMI Standing Order', cat: 'Cardiac', k: 'acs grace หัวใจ troponin dapt cardiac', v1: '/orders/nstemi', v2: '/orders/nstemi-v2', verLabel: 'NSTEMI' },
      { key: 'severe-preeclampsia', code: '09', title: 'Severe Preeclampsia Standing Order', cat: 'Obstetric', k: 'severe preeclampsia eclampsia mgso4 labetalol hydralazine ครรภ์เป็นพิษ ความดันสูง ob obstetric', v1: '/orders/severe-preeclampsia' },
      { key: 'preterm-labor', code: '10', title: 'Preterm Labor / PPROM Standing Order', cat: 'Obstetric', k: 'preterm labor pprom nifedipine terbutaline indomethacin dexamethasone gbs neuroprotection mgso4 คลอดก่อนกำหนด น้ำเดิน ob obstetric', v1: '/orders/preterm-labor' },
      { key: 'drip', code: 'T1', title: 'IV Infusion Drip Calculator', cat: 'Calculator', k: 'infusion pump norepinephrine levophed dopamine drip rate calculator', v1: '/tools/drip-calculator' },
      { key: 'nihss', code: 'T2', title: 'NIHSS Score Sheet', cat: 'Neurology', k: 'stroke score อัมพาต neurology', v1: '/tools/nihss', v2: '/tools/nihss-v2', verLabel: 'NIHSS' },
      { key: 'tb', code: 'T5', title: 'TB Weight-Based Dosing Calculator', cat: 'Calculator', k: 'วัณโรค tuberculosis rifampicin isoniazid ethambutol pyrazinamide calculator', v1: '/tools/tb-calculator' },
      { key: 'electrolyte', code: 'T3', title: 'Electrolyte & Acid-Base Hub', cat: 'Nephrology / Critical Care', k: 'potassium sodium calcium hyperkalemia hypokalemia hyponatremia เกลือแร่ dka abg acid base', v1: '/tools/electrolyte-hub' },
      { key: 'burn', code: 'T4', title: 'Burn Management & Resuscitation Hub', cat: 'Trauma / Burns', k: 'แผลไหม้ น้ำร้อนลวก parkland tbsa fluid trauma', v1: '/tools/burn-manager' },
      { key: 'mgso4', code: 'T6', title: 'MgSO4 Calculator (Pre-eclampsia/Eclampsia)', cat: 'Obstetric', k: 'magnesium preeclampsia eclampsia ครรภ์เป็นพิษ ob obstetric ชัก', v1: '/tools/mgso4-calculator' },
      { key: 'homemed', code: 'T7', title: 'Urgent Clinic Home Medication', cat: 'Documentation', k: 'ยากลับบ้าน home medication urgent clinic prescription documentation', v1: '/tools/home-medication' },
      { key: 'score', code: 'T8', title: 'Clinical Score & Risk Hub', cat: 'Calculator', k: 'wells curb heart score risk calculator', v1: '/tools/score-hub' },
    ],
  },
  {
    id: 'g-proto',
    title: 'Prototype',
    proto: true,
    note: 'In development. Check against the source guideline before use.',
    items: [
      { key: 'stemi', code: '03', title: 'STEMI Standing Order', cat: 'Cardiac', k: 'mi stemi หัวใจ tnk sk streptokinase cardiac', v1: '/orders/stemi' },
      { key: 'pe', code: '04', title: 'Massive PE Fibrinolysis', cat: 'Pulmonary', k: 'pulmonary embolism ลิ่มเลือด ปอด fibrinolysis', v1: '/orders/pe' },
      { key: 'heparin', code: '05', title: 'Heparin Protocol', cat: 'Anticoag.', k: 'ufh anticoagulation anticoag ptt', v1: '/orders/heparin' },
      { key: 'antivenom', code: '06', title: 'Antivenom Standing Order', cat: 'Toxicology', k: 'งู งูกัด snake bite cobra viper toxicology', v1: '/orders/antivenom', v2: '/orders/antivenom-v2', verLabel: 'Antivenom' },
      { key: 'sedation', code: '07', title: 'Post-Intubation Sedation', cat: 'Procedural', k: 'fentanyl midazolam dormicum ventilator ใส่ท่อ procedural', v1: '/orders/sedation' },
      { key: 'anaphylaxis', code: '08', title: 'Anaphylaxis Standing Order', cat: 'Allergy', k: 'แพ้ adrenaline epinephrine allergy shock', v1: '/orders/anaphylaxis' },
      { key: 'ernote', code: 'T9', title: 'ER NOTE Tool', cat: 'Documentation', k: 'note บันทึก er note sepsis trauma chest pain documentation', v1: '/tools/er-note' },
      { key: 'rsi', code: 'T10', title: 'RSI Checklist', cat: 'Procedural', k: 'intubation ใส่ท่อ airway rapid sequence', v1: '/tools/rsi-checklist' },
      { key: 'resus', code: 'T11', title: 'Resuscitation Timer', cat: 'Resuscitation', k: 'cpr acls arrest กู้ชีพ timer epinephrine', v1: '/tools/resus-timer' },
      { key: 'abx', code: 'T12', title: 'Antimicrobial Renal Dosing Guide (CrCl & eGFR)', cat: 'Antimicrobial / Renal', k: 'antibiotic antimicrobial ยาฆ่าเชื้อ crcl egfr renal ไต', v1: '/tools/abx-renal-dosing' },
    ],
  },
];

// Old portal links: index.html?order=<slug> (and #rtpa) opened an order directly.
export const LEGACY_ORDER_SLUGS = ['rtpa', 'nstemi', 'stemi', 'pe', 'heparin', 'antivenom', 'sedation', 'anaphylaxis', 'severe-preeclampsia', 'preterm-labor'];
