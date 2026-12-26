import { LOGO_MNRH } from '../../../lib/assets.js';

// Shared MNRH Stroke FAST TRACK print packet Pages 2–4 (Inclusion/Exclusion, Consent, Timeline).
// Identical between V1 and V2 except optional TNK wording when `isTnk` is true (V2 only).
export function RtpaPages2to4({ o, isTnk = false }) {
  return (
    <>
              {/* ==================== STROKE DOCUMENT PAGE 2: Inclusion/Exclusion Criteria ==================== */}
              <div className="stroke-page page-checklist" id="stroke-page-1">
                <div className="stroke-page-header">
                  <div className="stroke-page-logo-slot" aria-hidden="true"><img src={LOGO_MNRH} alt="" className="stroke-print-logo" loading="eager" decoding="sync" /></div>
                  <h2>Maharat Nakhon Ratchasima Hospital</h2>
                </div>
                <div className="checklist-frame">
                  <div className="checklist-frame-top">
                    Resident / Attending staff{' '}
                    <span className="dotted-line" style={{ minWidth: "400px" }}></span>
                  </div>
                  {/* Inclusion Criteria (AHA/ASA 2026 section 4.3, 4.6.1) */}
                  <p style={{ fontSize: "9pt", margin: "2px 0" }}>
                    <strong>Inclusion criteria (all of below)</strong>
                  </p>
                  <ul className="stroke-checklist">
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Clinical diagnosis of ischemic stroke with a disabling deficit, regardless of NIHSS (mild non-disabling deficit: IVT not recommended)
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Onset of symptoms or last known well <4.5 hours before beginning treatment"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Age ≥ 18 years
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Non-contrast CT brain shows no hemorrhage!
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"SBP < 185 and DBP < 110 mmHg before IVT (lower first; IVT only once below target)"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Blood glucose checked; if < 50 or > 400 mg/dl, corrected and disabling deficit persists"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Risks and benefits discussed; informed consent
                    </li>
                  </ul>
                  {/* Absolute (AHA/ASA 2026 Table 8) */}
                  <div className="stroke-section-title">Absolute exclusion criteria (any one of below)</div>
                  <ul className="stroke-checklist">
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      CT: extensive clear hypodensity responsible for the symptoms
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      CT: acute intracranial hemorrhage
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Moderate to severe traumatic brain injury < 14 days (LOC > 30 min and GCS < 13, or hemorrhage, contusion or skull fracture on imaging)"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Intracranial or intraspinal surgery < 14 days"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Acute spinal cord injury within 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Intra-axial intracranial neoplasm
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Symptoms consistent with infective (bacterial) endocarditis
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Platelet < 100,000 /mm3, INR > 1.7, aPTT > 40 s or PT > 15 s"}
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Known or suspected aortic arch dissection
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Amyloid immunotherapy or amyloid-related imaging abnormalities (ARIA)
                    </li>
                  </ul>
                  {/* Relative (AHA/ASA 2026 Table 8; microbleeds: 4.6.1 rec 13) */}
                  <div className="stroke-section-title">Relative exclusion criteria (individual benefit vs risk)</div>
                  <ul className="stroke-checklist">
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Pre-existing disability or frailty
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      DOAC (direct thrombin or direct factor Xa inhibitor) within 48 hours
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Ischemic stroke within 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      History of previous intracranial hemorrhage (higher risk with amyloid angiopathy)
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Major non-CNS trauma within 14 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Major non-CNS surgery within 10 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      GI/GU tract bleeding within 21 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Intracranial arterial dissection
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Unruptured, untreated intracranial vascular malformation
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      STEMI within 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Acute pericarditis
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Left atrial or ventricular thrombus
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Systemic active malignancy
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Pregnancy or post-partum period
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Lumbar (dural) puncture within 7 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Arterial puncture at a non-compressible site within 7 days
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Moderate to severe traumatic brain injury, 14 days to 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      Intracranial or intraspinal surgery, 14 days to 3 months
                    </li>
                    <li>
                      <span className="yn-pair" aria-hidden="true">
                        <span className="chk-sq"></span>
                        Y
                        <span className="yn-gap"></span>
                        <span className="chk-sq"></span>
                        N
                      </span>
                      {"Known > 10 cerebral microbleeds on MRI"}
                    </li>
                  </ul>
                  {/* Benefit generally greater than bleeding risk (AHA/ASA 2026 Table 8) */}
                  <div className="stroke-section-title">Not exclusions: benefit generally greater than bleeding risk</div>
                  <p className="stroke-checklist">
                    Extracranial cervical dissection; extra-axial intracranial neoplasm; stroke during or just after angiography; unruptured intracranial aneurysm; remote stable GI/GU bleeding; remote MI; recreational drug use; uncertain diagnosis or stroke mimic; Moya-Moya
                  </p>
                </div>
                <p style={{ fontSize: "9pt", margin: "4px 0 2px 0" }}>
                  สรุปผลการประเมิน{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ให้ยา rt-PA{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ไม่ให้ยา rt-PA เนื่องจาก:{' '}
                  <span className="dotted-line" style={{ minWidth: "250px" }}></span>
                </p>
                <p style={{ fontSize: "9pt", margin: "2px 0" }}>
                  แพทย์ผู้ประเมิน{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                  {' '}Staff NM{' '}
                  <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                  {' '}วันที่{' '}
                  <span className="sync-order-date dotted-line" style={{ minWidth: "80px" }}>{o.syncDate}</span>
                  {' '}เวลา{' '}
                  <span className="sync-order-time dotted-line" style={{ minWidth: "80px" }}>{o.syncTime}</span>
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "3px" }}>
                  <p style={{ fontSize: "7pt", margin: "0" }}>Update วันที่ 30 พ.ย. 69 (AHA/ASA 2026)</p>
                  <div className="stroke-sticker">
                    <strong>ติดสติกเกอร์ ชื่อ-สกุล</strong>
                    <br />
                    อายุ HN:{' '}
                    <span className="sync-patient-hn">{o.syncHn}</span>
                    , AN ผู้ป่วย
                  </div>
                </div>
              </div>
              {/* ==================== STROKE DOCUMENT PAGE 3: Informed Consent ==================== */}
              <div className="stroke-page page-consent" id="stroke-page-2">
                <div className="stroke-page-header">
                  <div className="stroke-page-logo-slot" aria-hidden="true"><img src={LOGO_MNRH} alt="" className="stroke-print-logo" loading="eager" decoding="sync" /></div>
                  <p style={{ fontSize: "11pt" }}>
                    <strong>โรงพยาบาลมหาราชนครราชสีมา</strong>
                  </p>
                  <p style={{ fontSize: "11pt" }}>
                    <strong>หนังสือแสดงความยินยอมฉีดยาละลายลิ่มเลือด ({isTnk ? 'TNK' : 'rt-PA'}) ทางหลอดเลือดดำ</strong>
                  </p>
                  <p style={{ fontSize: "10pt" }}>
                    <strong>ผู้ป่วยโรคหลอดเลือดสมองตีบหรืออุดตันระยะเฉียบพลัน</strong>
                  </p>
                </div>
                <p style={{ fontSize: "9pt", textAlign: "center", margin: "4px 0" }}>
                  ให้ผู้ป่วยหรือผู้มีอำนาจกระทำการแทนผู้ป่วยเป็นผู้กรอกข้อความและกาเครื่องหมายในช่อง{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                </p>
                <p style={{ fontSize: "9pt" }}>
                  โดยหนังสือฉบับนี้ ข้าพเจ้า นาย/นาง/นางสาว{' '}
                  <span className="dotted-line" style={{ minWidth: "350px" }}></span>
                  {' '}อายุ{' '}
                  <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                  {' '}ปี
                </p>
                <p style={{ fontSize: "9pt" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรประชาชน{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรข้าราชการ{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรประกันสังคม{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}บัตรทอง เลขที่{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                </p>
                <p style={{ fontSize: "9pt" }}>
                  สังกัด{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                  {' '}ในฐานะเป็น{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ผู้ป่วย{' '}
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}ผู้มีอำนาจกระทำการแทนในฐานะ{' '}
                  <span className="dotted-line" style={{ minWidth: "150px" }}></span>
                  {' '}ของผู้ป่วย
                </p>
                <div className="consent-text">
                  <p>
                    ข้าพเจ้าได้รับทราบ การรักษาโรคหลอดเลือดสมองตีบหรืออุดตันเฉียบพลัน ด้วยการให้ยาละลายลิ่มเลือดทางหลอดเลือดดำ เป็นการรักษามาตรฐานที่ใช้ในการรักษาผู้ป่วย โดยมีโอกาสที่จะใช้ได้ภายใน 4.5 ชั่วโมงนับตั้งแต่เริ่มมีอาการจนถึงเริ่มให้ยา ทางโรงพยาบาลมหาราชนครราชสีมา ขอชี้แจงประโยชน์และภาวะแทรกซ้อนที่อาจเกิดขึ้นจากการฉีดยาละลายลิ่มเลือดทางหลอดเลือดดำ ดังนี้
                  </p>
                </div>
                <p style={{ fontSize: "10pt", fontWeight: "bold", margin: "8px 0 4px 0", textDecoration: "underline" }}>ประโยชน์ที่ได้รับ</p>
                <div className="consent-text">
                  <p>
                    จากการศึกษาพบว่าผู้ป่วยที่ได้รับยาละลายลิ่มเลือดทางหลอดเลือดดำ 31 - 50 % จะมีอาการดีขึ้นภายหลังได้รับยา 24 ชั่วโมง และมีอาการเกือบเป็นปกติที่เวลา 3 เดือน หลังได้รับยาเทียบกับกลุ่มที่ไม่ได้รับยาจะมีอาการดีขึ้นหลัง 24 ชั่วโมง หรือมีอาการเกือบปกติที่ 3 เดือน 20 - 30 %
                  </p>
                </div>
                <p style={{ fontSize: "10pt", fontWeight: "bold", margin: "8px 0 4px 0", textDecoration: "underline" }}>ภาวะแทรกซ้อนที่อาจเกิดขึ้น</p>
                <div className="consent-text">
                  <p>
                    จากการศึกษาพบว่าผู้ป่วยมีโอกาสเกิดภาวะแทรกซ้อนได้แก่ ภาวะเลือดออกในสมองได้ 6.4% รวมถึงภาวะแทรกซ้อนอื่นๆ ได้แก่ ภาวะเลือดออกที่ร่างกายส่วนอื่นๆ การแพ้ยา แต่อย่างไรก็ตามการคัดเลือกสภาวะผู้ป่วยที่เหมาะสมก็จะสามารถช่วยลดโอกาสเกิดภาวะแทรกซ้อนได้
                  </p>
                </div>
                <p style={{ fontSize: "10pt", margin: "10px 0 4px 0" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}
                  <strong>ไม่ยินยอม</strong>
                  {' '}ให้ฉีดยาละลายลิ่มเลือดทางหลอดเลือดดำ
                </p>
                <p style={{ fontSize: "10pt", margin: "4px 0" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}
                  <strong>ยินยอม</strong>
                  {' '}ให้ฉีดยาละลายลิ่มเลือดทางหลอดเลือดดำ
                </p>
                <div className="consent-text" style={{ textIndent: "0", marginTop: "8px" }}>
                  <p style={{ textIndent: "40px" }}>
                    หากมีเหตุสุดวิสัยอันเกิดจากภาวะแทรกซ้อน ข้าพเจ้าจะไม่ถือเป็นความผิดของ โรงพยาบาลมหาราชนครราชสีมา และจะไม่เรียกร้องหรือฟ้องร้องเพื่อดำเนินคดีกับบุคลากรและส่วนราชการต้นสังกัดของโรงพยาบาลมหาราชนครราชสีมา แต่อย่างใด
                  </p>
                  <p style={{ textIndent: "40px" }}>ข้าพเจ้าได้รับทราบข้อมูลที่เกี่ยวข้องทั้งหมดและเข้าใจแล้ว จึงลงลายมือชื่อ/ลายพิมพ์นิ้วมือไว้เป็นหลักฐาน</p>
                </div>
                {/* Signature Section */}
                <table className="sig-grid" style={{ marginTop: "12px" }}>
                  <tbody>
                    <tr>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}ผู้ให้ความยินยอม
                      </td>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}พยาน (ญาติ)
                      </td>
                    </tr>
                    <tr>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                    </tr>
                    <tr>
                      <td>
                        เกี่ยวข้องเป็น{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                        {' '}กับผู้ป่วย
                      </td>
                      <td>
                        เกี่ยวข้องเป็น{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                        {' '}กับผู้ป่วย
                      </td>
                    </tr>
                    <tr>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table className="sig-grid" style={{ marginTop: "10px" }}>
                  <tbody>
                    <tr>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}ผู้ให้ข้อมูลทางการแพทย์
                      </td>
                      <td>
                        ลงชื่อ{' '}
                        <span className="dotted-line"></span>
                        {' '}พยาน(เจ้าหน้าที่)
                      </td>
                    </tr>
                    <tr>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                      <td>
                        (
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                        )
                      </td>
                    </tr>
                    <tr>
                      <td>
                        ตำแหน่ง{' '}
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                      </td>
                      <td>
                        ตำแหน่ง{' '}
                        <span className="dotted-line" style={{ minWidth: "180px" }}></span>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                      <td>
                        วันที่{' '}
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        /
                        <span className="dotted-line" style={{ minWidth: "40px" }}></span>
                        {' '}เวลา{' '}
                        <span className="dotted-line" style={{ minWidth: "60px" }}></span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div className="stroke-footnote">
                  <p>
                    <strong>หมายเหตุ</strong>
                    {' '}1. ให้ชี้แจงกับผู้ป่วย,ญาติทุกครั้งก่อนลงลายมือชื่อในหนังสือฉบับนี้
                  </p>
                  <p style={{ paddingLeft: "28px" }}>
                    2. ผู้ให้คำยินยอมได้แก่ 1) ผู้ป่วย กรณีบรรลุนิติภาวะและมีสติสัมปชัญญะสมบูรณ์ 2) สามี ภรรยา บุพการี ญาติ ผู้สืบสันดานตามกฎหมาย ผู้แทนโดยชอบธรรม 3) ผู้อนุบาลหรือผู้พิทักษ์ตามกฎหมาย กรณี ผู้ป่วยยังไม่บรรลุนิติภาวะหรือมีสติสัมปชัญญะไม่สมบูรณ์ ผู้ป่วยเป็นคนไร้ความสามารถ
                  </p>
                  <p style={{ paddingLeft: "28px" }}>3. กรณีลายพิมพ์นิ้วมือ ต้องระบุว่าเป็นของใครและใช้นิ้วใด</p>
                  <p style={{ paddingLeft: "28px" }}>4. กรณีผู้ป่วยมาคนเดียวให้ระบุ "ผู้ป่วยมาคนเดียว"</p>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "6px" }}>
                  <div>
                    <p style={{ fontSize: "7pt", margin: "0" }}>
                      <strong>หมายเหตุ</strong>
                      {' '}อ้างอิงจากเอกสารสถาบันประสาทวิทยาและ รพ.มหาราชนครราชสีมา
                    </p>
                    <p style={{ fontSize: "7pt", margin: "0" }}>Update วันที่ 7 กุมภาพันธ์ 2563</p>
                  </div>
                  <div className="stroke-sticker">
                    <strong>ติดสติกเกอร์ผู้ป่วย</strong>
                    <br />
                    ชื่อ-สกุล อายุ HN:{' '}
                    <span className="sync-patient-hn">{o.syncHn}</span>
                    {' '}AN
                  </div>
                </div>
              </div>
              {/* ==================== STROKE DOCUMENT PAGE 4: IV rt-PA Timeline Checklist ==================== */}
              <div className="stroke-page page-timeline" id="stroke-page-3">
                <div className="stroke-page-header">
                  <div className="stroke-page-logo-slot" aria-hidden="true"><img src={LOGO_MNRH} alt="" className="stroke-print-logo" loading="eager" decoding="sync" /></div>
                  <h2>Maharat Nakhon Ratchasima Hospital</h2>
                  <p>
                    <strong>Timeline and Pre-evaluation Protocol for IV rt-PA</strong>
                  </p>
                  <p>ตารางเวลาและประเมินก่อนให้ยาละลายลิ่มเลือดทางเส้นเลือดดำ (IV rt-PA)</p>
                </div>
                <p style={{ fontSize: "10pt", textAlign: "center", margin: "4px 0" }}>
                  วันที่{' '}
                  <span className="sync-order-date dotted-line" style={{ minWidth: "200px" }}>{o.syncDate}</span>
                </p>
                <table className="p3-table">
                  <colgroup>
                    <col />
                    <col style={{ width: "58px" }} />
                    <col style={{ width: "68px" }} />
                    <col style={{ width: "86px" }} />
                  </colgroup>
                  <tbody>
                    <tr>
                      <td colSpan="2">
                        Resident MED/ER{' '}
                        <span className="dotted-line" style={{ minWidth: "145px" }}></span>
                        {' '}Staff NM{' '}
                        <span className="dotted-line" style={{ minWidth: "145px" }}></span>
                      </td>
                      <td className="time-col">
                        <strong>Time</strong>
                      </td>
                      <td className="sig-col">
                        <strong>Signature</strong>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        Symptoms at onset อ่อนแรง ชา ปากเบี้ยว พูดไม่ชัด เดินเซ
                        <br />
                        ตามัว อื่นๆ{' '}
                        <span className="dotted-line" style={{ minWidth: "220px" }}></span>
                      </td>
                      <td className="sub-col">Onset</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        แรกรับ NIHSS{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                        {' '}BP{' '}
                        <span className="dotted-line" style={{ minWidth: "100px" }}></span>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">Time of arrival (Door)</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลา Primary doctor ประเมินผู้ป่วย</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลาส่งทำ CT Scan Brain</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลาผล Lab ออก</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">เวลาปรึกษา Staff NM / Staff ER (ไม่ต้องรอ Lab)</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        <strong>Inclusion and exclusion criteria checklist</strong>
                        {' '}(ต้องประเมินตามใบ checklist ให้ครบก่อนเสมอ)
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}มี Inclusion criteria ครบทุกข้อ
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}ไม่มี Absolute exclusion criteria
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}อื่นๆ (ระบุ){' '}
                        <span className="dotted-line" style={{ minWidth: "260px" }}></span>
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}Staff NM/ER ให้ rt-PA{' '}
                        <span className="dotted-line" style={{ minWidth: "240px" }}></span>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        CT scan result{' '}
                        <span className="dotted-line" style={{ minWidth: "300px" }}></span>
                        <br />
                  
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}No evidence of ICH{' '}
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}No edema or brain shifting
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        <strong>Blood test results</strong>
                        {' '}( ถ้าผู้ป่วยไม่มีโรคเลือด/โรคตับ/กินยา anticoagulation
                        <br />
                        <strong>
                          <u>ไม่ต้องรอ lab ก่อนให้ rt-PA</u>
                        </strong>
                        {' '}ให้ติดตามผล lab ทุก 5-10 นาที
                        <br />
                        ถ้าพบอาการผิดปกติดังนี้ให้
                        <span id="p4-lab-action">{isTnk ? ' notify แพทย์ทันที' : 'หยุด rt-PA ทันที'}</span>
                        )
                        <div style={{ display: "grid", gridTemplateColumns: "195px auto", paddingLeft: "8px", marginTop: "2px", lineHeight: "1.4" }}>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}{"BS < 50, > 400 mg/dl"}
                          </div>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}{"Plt < 100,000"}
                          </div>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}{"INR > 1.7"}
                          </div>
                          <div>
                            <span className="chk-sq" aria-hidden="true"></span>
                            {' '}PTT prolonged
                          </div>
                        </div>
                      </td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">
                        <strong>
                          Immediate physical examination before{' '}
                          <span id="p4-exam-drug">{isTnk ? 'TNK bolus' : 'rt-PA infusion'}</span>
                        </strong>
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}No rapid spontaneous improvement{' '}
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}{"SBP <185, DBP < 110 mmHg"}
                        <br />
                        <span className="chk-sq" aria-hidden="true"></span>
                        {' '}Consent form is signed
                        <br />
                        ก่อนให้ยา NIHSS{' '}
                        <span className="dotted-line" style={{ minWidth: "45px" }}></span>
                        {' '}BP{' '}
                        <span className="dotted-line" style={{ minWidth: "65px" }}></span>
                        {' '}DOOR TO NEEDLE TIME{' '}
                        <span className="dotted-line" style={{ minWidth: "45px" }}></span>
                        {' '}นาที
                      </td>
                      <td className="time-col" style={{ verticalAlign: "middle" }}>DTN time</td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">{isTnk ? 'Tenecteplase (TNK)' : 'Rt-PA'}</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">Departure time from ER</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td colSpan="2">Arrival time to stroke unit</td>
                      <td></td>
                      <td></td>
                    </tr>
                    <tr>
                      <td>Total time</td>
                      <td className="sub-col">Given</td>
                      <td className="time-col">Y &nbsp;&nbsp;&nbsp;&nbsp; N</td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
                <p style={{ fontSize: "9.5pt", margin: "6px 0 2px 0" }}>
                  <span className="chk-sq" aria-hidden="true"></span>
                  {' '}Thrombolytic is not given{' '}
                  <strong>ไม่ให้ยาเนื่องจาก</strong>
                </p>
                <p style={{ fontSize: "9pt", paddingLeft: "20px", margin: "2px 0" }}>
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Excluded by clinical{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Minimal neurological deficit{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Excluded by History
                </p>
                <p style={{ fontSize: "9pt", paddingLeft: "20px", margin: "2px 0" }}>
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Abnormal blood test{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Spontaneous improve{' '}
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Hemorrhagic stroke
                </p>
                <p style={{ fontSize: "9pt", paddingLeft: "20px", margin: "2px 0" }}>
                  <span className="chk-circle" aria-hidden="true"></span>
                  {' '}Others{' '}
                  <span className="dotted-line" style={{ minWidth: "400px" }}></span>
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "8px" }}>
                  <p style={{ fontSize: "7pt", margin: "0" }}>Update วันที่ 7 กุมภาพันธ์ 2563</p>
                  <div className="stroke-sticker">
                    <strong>ติดสติกเกอร์ ชื่อ-สกุล</strong>
                    <br />
                    อายุ HN:{' '}
                    <span className="sync-patient-hn">{o.syncHn}</span>
                    {' '}AN ผู้ป่วย
                  </div>
                </div>
              </div>
    </>
  );
}
