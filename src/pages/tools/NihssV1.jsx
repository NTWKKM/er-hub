import { useState } from 'react';
import { Link } from 'react-router';
import { PageShell } from '../../components/PageShell.jsx';
import { useBlankPrint } from '../../lib/useBlankPrint.js';
import { usePrintBlankDirect } from '../../lib/usePrintBlankDirect.js';
import topBarCss from '../../styles/ui/top-bar.css?inline';
import pageCss from './nihss-v1.css?inline';
import { nihssTotals, clampNihss, NIHSS_X_REASON_MAX } from './nihssModel.js';

// NIHSS score sheet V1: free-entry cells, per-item maximum on blur ('X' for untestable items),
// three assessment columns with live totals, blank print without losing the entered scores.

export default function NihssV1() {
  const [cells, setCells] = useState({});
  const bp = useBlankPrint(false);
  const blank = bp.blank;
  const cell = (k) => (blank ? '' : cells[k] || '');
  const onCell = (k) => (e) => { const v = e.target.value; bp.setBlank(false); setCells((p) => ({ ...p, [k]: v })); };
  const onBlurClamp = (k) => (e) => {
    const next = clampNihss(k, e.target.value);
    if (next !== e.target.value) setCells((p) => ({ ...p, [k]: next }));
  };
  const totals = nihssTotals(blank ? {} : cells, { strict: false });
  const printWithData = () => bp.printFilled();
  const printBlank = bp.printBlank;
  const clearAll = () => { if (window.confirm('ต้องการล้างข้อมูลทั้งหมดในแบบฟอร์มนี้หรือไม่?')) setCells({}); };
  usePrintBlankDirect(printBlank);

  return (
    <PageShell
      title="NIHSS - National Institutes of Health Stroke Scale"
      barTitle="NIHSS Score Sheet"
      shortTitle="NIHSS"
      sheets={[topBarCss, pageCss]}
      versions={{ key: 'nihss', current: 'v1', v1: '/tools/nihss', v2: '/tools/nihss-v2' }}
    >
          <div className="toolbar no-print">
            <div className="toolbar-left">
              <Link to="/">MNRH-ED Hub</Link>
            </div>
            <div className="toolbar-right">
              <button onClick={printWithData}>Print with data</button>
              {' '}
              <button onClick={printBlank}>Print blank NIHSS</button>
              {' '}
              <button onClick={clearAll}>Clear all</button>
            </div>
          </div>
          <div className="sheet">
            <div className="title-bar">
              <h1>NIHSS — National Institutes of Health Stroke Scale</h1>
              <p>แบบประเมินความรุนแรงของโรคหลอดเลือดสมอง (Stroke Scale)</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th className="col-cat">หัวข้อประเมิน</th>
                  <th className="col-score">คะแนน / คำอธิบาย</th>
                  <th>
                    วันที่/เวลา
                    <br />
                    ผู้ประเมิน
                  </th>
                  <th>
                    วันที่/เวลา
                    <br />
                    ผู้ประเมิน
                  </th>
                  <th>
                    วันที่/เวลา
                    <br />
                    ผู้ประเมิน
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div className="cat-th">1a. ระดับความรู้สึกตัว</div>
                    <div className="cat-en">Level of Consciousness (ตื่นดี, ง่วงซึม)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ตื่นดี (Alert)</div>
                    <div>1 = ง่วงซึม (Drowsy)</div>
                    <div>2 = ซึมมาก (Stuporous)</div>
                    <div>3 = ไม่รู้สึกตัว (Coma)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 1a. ระดับความรู้สึกตัว Level of Consciousness — score, assessment 1" className="cell" data-key="1a-1" value={cell('1a-1')} onChange={onCell('1a-1')} onBlur={onBlurClamp('1a-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 1a. ระดับความรู้สึกตัว Level of Consciousness — score, assessment 2" className="cell" data-key="1a-2" value={cell('1a-2')} onChange={onCell('1a-2')} onBlur={onBlurClamp('1a-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 1a. ระดับความรู้สึกตัว Level of Consciousness — score, assessment 3" className="cell" data-key="1a-3" value={cell('1a-3')} onChange={onCell('1a-3')} onBlur={onBlurClamp('1a-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">1b. คำถามระดับความรู้สึกตัว</div>
                    <div className="cat-en">LOC Questions (เดือน, อายุ)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ตอบถูกทั้งสองข้อ</div>
                    <div>1 = ตอบถูกหนึ่งข้อ</div>
                    <div>2 = ตอบผิดทั้งสองข้อ</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 1b. คำถามระดับความรู้สึกตัว LOC Questions — score, assessment 1" className="cell" data-key="1b-1" value={cell('1b-1')} onChange={onCell('1b-1')} onBlur={onBlurClamp('1b-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 1b. คำถามระดับความรู้สึกตัว LOC Questions — score, assessment 2" className="cell" data-key="1b-2" value={cell('1b-2')} onChange={onCell('1b-2')} onBlur={onBlurClamp('1b-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 1b. คำถามระดับความรู้สึกตัว LOC Questions — score, assessment 3" className="cell" data-key="1b-3" value={cell('1b-3')} onChange={onCell('1b-3')} onBlur={onBlurClamp('1b-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">1c. คำสั่งระดับความรู้สึกตัว</div>
                    <div className="cat-en">LOC Commands (ลืม/หลับตา, กำ/แบมือ)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ทำได้ถูกทั้งสองคำสั่ง</div>
                    <div>1 = ทำได้ถูกหนึ่งคำสั่ง</div>
                    <div>2 = ทำไม่ได้ทั้งสองคำสั่ง</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 1c. คำสั่งระดับความรู้สึกตัว LOC Commands — score, assessment 1" className="cell" data-key="1c-1" value={cell('1c-1')} onChange={onCell('1c-1')} onBlur={onBlurClamp('1c-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 1c. คำสั่งระดับความรู้สึกตัว LOC Commands — score, assessment 2" className="cell" data-key="1c-2" value={cell('1c-2')} onChange={onCell('1c-2')} onBlur={onBlurClamp('1c-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 1c. คำสั่งระดับความรู้สึกตัว LOC Commands — score, assessment 3" className="cell" data-key="1c-3" value={cell('1c-3')} onChange={onCell('1c-3')} onBlur={onBlurClamp('1c-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">2. การกลอกตา</div>
                    <div className="cat-en">Best Gaze (ตามองตามนิ้วหรือใบหน้าผู้ตรวจ)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ปกติ (Normal)</div>
                    <div>1 = อัมพาตการกลอกตาบางส่วน (Partial gaze palsy)</div>
                    <div>2 = ตาเบือนค้าง (Forced deviation)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 2. การกลอกตา Best Gaze — score, assessment 1" className="cell" data-key="2-1" value={cell('2-1')} onChange={onCell('2-1')} onBlur={onBlurClamp('2-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 2. การกลอกตา Best Gaze — score, assessment 2" className="cell" data-key="2-2" value={cell('2-2')} onChange={onCell('2-2')} onBlur={onBlurClamp('2-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 2. การกลอกตา Best Gaze — score, assessment 3" className="cell" data-key="2-3" value={cell('2-3')} onChange={onCell('2-3')} onBlur={onBlurClamp('2-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">3. ลานสายตา</div>
                    <div className="cat-en">Visual Fields (กระตุ้นด้วยการชี้/ขู่ในลานสายตาแต่ละส่วน)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ไม่มีการสูญเสียลานสายตา</div>
                    <div>1 = สูญเสียลานสายตาบางส่วน</div>
                    <div>2 = สูญเสียลานสายตาครึ่งซีก</div>
                    <div>3 = สูญเสียลานสายตาทั้งสองข้าง (ตาบอด)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 3. ลานสายตา Visual Fields — score, assessment 1" className="cell" data-key="3-1" value={cell('3-1')} onChange={onCell('3-1')} onBlur={onBlurClamp('3-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 3. ลานสายตา Visual Fields — score, assessment 2" className="cell" data-key="3-2" value={cell('3-2')} onChange={onCell('3-2')} onBlur={onBlurClamp('3-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 3. ลานสายตา Visual Fields — score, assessment 3" className="cell" data-key="3-3" value={cell('3-3')} onChange={onCell('3-3')} onBlur={onBlurClamp('3-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">4. อัมพาตใบหน้า</div>
                    <div className="cat-en">Facial Palsy (ยิงฟัน, ยักคิ้ว, หลับตาปี๋)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ปกติ (Normal)</div>
                    <div>1 = อัมพาตเล็กน้อย (Minor)</div>
                    <div>2 = อัมพาตบางส่วน (Partial)</div>
                    <div>3 = อัมพาตสมบูรณ์ (Complete)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 4. อัมพาตใบหน้า Facial Palsy — score, assessment 1" className="cell" data-key="4-1" value={cell('4-1')} onChange={onCell('4-1')} onBlur={onBlurClamp('4-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 4. อัมพาตใบหน้า Facial Palsy — score, assessment 2" className="cell" data-key="4-2" value={cell('4-2')} onChange={onCell('4-2')} onBlur={onBlurClamp('4-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 4. อัมพาตใบหน้า Facial Palsy — score, assessment 3" className="cell" data-key="4-3" value={cell('4-3')} onChange={onCell('4-3')} onBlur={onBlurClamp('4-3')} />
                  </td>
                </tr>
                <tr>
                  <td className="subrow-label">
                    <div className="cat-th">5a. แขนซ้าย (Left)</div>
                  </td>
                  <td rowSpan="2" className="score-list">
                    <div>0 = ไม่ตก (No drift)</div>
                    <div className="cat-en">ยกแขน 90° นั่ง / 45° นอน ค้างได้ 10 วินาที</div>
                    <div>1 = ตกลง (Drift)</div>
                    <div className="cat-en">ยกได้แต่ค่อยๆ ตกก่อนครบ 10 วินาที</div>
                    <div>2 = ต้านแรงโน้มถ่วงได้บ้าง (Some effort)</div>
                    <div className="cat-en">ยกไม่ถึงท่าเริ่มต้น หรือยกแล้วร่วงทันที</div>
                    <div>3 = ไม่ต้านแรงโน้มถ่วง (No effort)</div>
                    <div className="cat-en">ขยับได้แต่แนวราบบนเตียง</div>
                    <div>4 = ไม่ขยับเลย (No movement)</div>
                    <div>X = ประเมินไม่ได้ (ตัด/ข้อติด)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 5a. แขนซ้าย — score, assessment 1" className="cell" data-key="5a-1" value={cell('5a-1')} onChange={onCell('5a-1')} onBlur={onBlurClamp('5a-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 5a. แขนซ้าย — score, assessment 2" className="cell" data-key="5a-2" value={cell('5a-2')} onChange={onCell('5a-2')} onBlur={onBlurClamp('5a-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 5a. แขนซ้าย — score, assessment 3" className="cell" data-key="5a-3" value={cell('5a-3')} onChange={onCell('5a-3')} onBlur={onBlurClamp('5a-3')} />
                  </td>
                </tr>
                <tr>
                  <td className="subrow-label">
                    <div className="cat-th">5b. แขนขวา (Right)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 5b. แขนขวา — score, assessment 1" className="cell" data-key="5b-1" value={cell('5b-1')} onChange={onCell('5b-1')} onBlur={onBlurClamp('5b-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 5b. แขนขวา — score, assessment 2" className="cell" data-key="5b-2" value={cell('5b-2')} onChange={onCell('5b-2')} onBlur={onBlurClamp('5b-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 5b. แขนขวา — score, assessment 3" className="cell" data-key="5b-3" value={cell('5b-3')} onChange={onCell('5b-3')} onBlur={onBlurClamp('5b-3')} />
                  </td>
                </tr>
                <tr>
                  <td className="subrow-label">
                    <div className="cat-th">6a. ขาซ้าย (Left)</div>
                  </td>
                  <td rowSpan="2" className="score-list">
                    <div>0 = ไม่ตก (No drift)</div>
                    <div className="cat-en">ยกขา 30° นอนหงาย ค้างได้ 5 วินาที</div>
                    <div>1 = ตกลง (Drift)</div>
                    <div className="cat-en">ยกได้แต่ค่อยๆ ตกก่อนครบ 5 วินาที</div>
                    <div>2 = ต้านแรงโน้มถ่วงได้บ้าง (Some effort)</div>
                    <div className="cat-en">ยกไม่ถึงท่าเริ่มต้น หรือยกแล้วร่วงทันที</div>
                    <div>3 = ไม่ต้านแรงโน้มถ่วง (No effort)</div>
                    <div className="cat-en">ขยับได้แต่แนวราบบนเตียง</div>
                    <div>4 = ไม่ขยับเลย (No movement)</div>
                    <div>X = ประเมินไม่ได้ (ตัด/ข้อติด)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 6a. ขาซ้าย — score, assessment 1" className="cell" data-key="6a-1" value={cell('6a-1')} onChange={onCell('6a-1')} onBlur={onBlurClamp('6a-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 6a. ขาซ้าย — score, assessment 2" className="cell" data-key="6a-2" value={cell('6a-2')} onChange={onCell('6a-2')} onBlur={onBlurClamp('6a-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 6a. ขาซ้าย — score, assessment 3" className="cell" data-key="6a-3" value={cell('6a-3')} onChange={onCell('6a-3')} onBlur={onBlurClamp('6a-3')} />
                  </td>
                </tr>
                <tr>
                  <td className="subrow-label">
                    <div className="cat-th">6b. ขาขวา (Right)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 6b. ขาขวา — score, assessment 1" className="cell" data-key="6b-1" value={cell('6b-1')} onChange={onCell('6b-1')} onBlur={onBlurClamp('6b-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 6b. ขาขวา — score, assessment 2" className="cell" data-key="6b-2" value={cell('6b-2')} onChange={onCell('6b-2')} onBlur={onBlurClamp('6b-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 6b. ขาขวา — score, assessment 3" className="cell" data-key="6b-3" value={cell('6b-3')} onChange={onCell('6b-3')} onBlur={onBlurClamp('6b-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">7. การเสียการประสานงานของแขนขา</div>
                    <div className="cat-en">Limb Ataxia (นิ้ว-จมูก, ส้นเท้า-หน้าแข้ง)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ไม่มี (No ataxia)</div>
                    <div>1 = พบในแขนหรือขาข้างเดียว</div>
                    <div>2 = พบทั้งสองข้าง (Two limbs)</div>
                    <div>X = ประเมินไม่ได้ (ตัดแขนขา/ข้อติดแข็ง joint fusion)<span className="no-print"> — ระบุเหตุผลในช่องใต้คะแนน</span></div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 7. การเสียการประสานงานของแขนขา Limb Ataxia — score, assessment 1" className="cell" data-key="7-1" value={cell('7-1')} onChange={onCell('7-1')} onBlur={onBlurClamp('7-1')} />
                    <input aria-label="NIHSS 7. Limb Ataxia — reason if untestable (X), assessment 1" className={'x-reason' + (cell('7-reason-1') ? ' has-reason' : '')} placeholder="เหตุผลถ้า X" maxLength={NIHSS_X_REASON_MAX} style={{ width: "100%", fontSize: "10px", marginTop: "2px" }} value={cell('7-reason-1')} onChange={onCell('7-reason-1')} />
                    <div className="x-reason-print" aria-hidden="true">{cell('7-reason-1')}</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 7. การเสียการประสานงานของแขนขา Limb Ataxia — score, assessment 2" className="cell" data-key="7-2" value={cell('7-2')} onChange={onCell('7-2')} onBlur={onBlurClamp('7-2')} />
                    <input aria-label="NIHSS 7. Limb Ataxia — reason if untestable (X), assessment 2" className={'x-reason' + (cell('7-reason-2') ? ' has-reason' : '')} placeholder="เหตุผลถ้า X" maxLength={NIHSS_X_REASON_MAX} style={{ width: "100%", fontSize: "10px", marginTop: "2px" }} value={cell('7-reason-2')} onChange={onCell('7-reason-2')} />
                    <div className="x-reason-print" aria-hidden="true">{cell('7-reason-2')}</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 7. การเสียการประสานงานของแขนขา Limb Ataxia — score, assessment 3" className="cell" data-key="7-3" value={cell('7-3')} onChange={onCell('7-3')} onBlur={onBlurClamp('7-3')} />
                    <input aria-label="NIHSS 7. Limb Ataxia — reason if untestable (X), assessment 3" className={'x-reason' + (cell('7-reason-3') ? ' has-reason' : '')} placeholder="เหตุผลถ้า X" maxLength={NIHSS_X_REASON_MAX} style={{ width: "100%", fontSize: "10px", marginTop: "2px" }} value={cell('7-reason-3')} onChange={onCell('7-reason-3')} />
                    <div className="x-reason-print" aria-hidden="true">{cell('7-reason-3')}</div>
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">8. การรับความรู้สึก</div>
                    <div className="cat-en">Sensory (เข็มแทงที่หน้า/แขน/ลำตัว/ขา — เทียบสองข้าง)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ปกติ (Normal)</div>
                    <div>1 = สูญเสียบางส่วน (Partial loss)</div>
                    <div>2 = สูญเสียอย่างมาก (Severe loss)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 8. การรับความรู้สึก Sensory — score, assessment 1" className="cell" data-key="8-1" value={cell('8-1')} onChange={onCell('8-1')} onBlur={onBlurClamp('8-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 8. การรับความรู้สึก Sensory — score, assessment 2" className="cell" data-key="8-2" value={cell('8-2')} onChange={onCell('8-2')} onBlur={onBlurClamp('8-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 8. การรับความรู้สึก Sensory — score, assessment 3" className="cell" data-key="8-3" value={cell('8-3')} onChange={onCell('8-3')} onBlur={onBlurClamp('8-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">9. ภาษา</div>
                    <div className="cat-en">Best Language (บอกชื่อสิ่งของ, บรรยายภาพ, อ่านประโยค)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ปกติ (Normal)</div>
                    <div>1 = พูดลำบากเล็กน้อยถึงปานกลาง</div>
                    <div>2 = พูดลำบากอย่างรุนแรง (Severe aphasia)</div>
                    <div>3 = ไม่พูดหรือฟังไม่เข้าใจเลย (Mute)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 9. ภาษา Best Language — score, assessment 1" className="cell" data-key="9-1" value={cell('9-1')} onChange={onCell('9-1')} onBlur={onBlurClamp('9-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 9. ภาษา Best Language — score, assessment 2" className="cell" data-key="9-2" value={cell('9-2')} onChange={onCell('9-2')} onBlur={onBlurClamp('9-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 9. ภาษา Best Language — score, assessment 3" className="cell" data-key="9-3" value={cell('9-3')} onChange={onCell('9-3')} onBlur={onBlurClamp('9-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">10. การพูดไม่ชัด</div>
                    <div className="cat-en">Dysarthria (ให้ผู้ป่วยพูดตามคำที่กำหนด)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = พูดชัดเจนปกติ (Normal articulation)</div>
                    <div>1 = พูดไม่ชัดเล็กน้อยถึงปานกลาง</div>
                    <div>2 = พูดไม่ชัดมากจนฟังไม่รู้เรื่อง</div>
                    <div>X = ใส่ท่อช่วยหายใจหรือมีสิ่งกีดขวางทางกายภาพ</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 10. การพูดไม่ชัด Dysarthria — score, assessment 1" className="cell" data-key="10-1" value={cell('10-1')} onChange={onCell('10-1')} onBlur={onBlurClamp('10-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 10. การพูดไม่ชัด Dysarthria — score, assessment 2" className="cell" data-key="10-2" value={cell('10-2')} onChange={onCell('10-2')} onBlur={onBlurClamp('10-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 10. การพูดไม่ชัด Dysarthria — score, assessment 3" className="cell" data-key="10-3" value={cell('10-3')} onChange={onCell('10-3')} onBlur={onBlurClamp('10-3')} />
                  </td>
                </tr>
                <tr>
                  <td>
                    <div className="cat-th">11. การละเลยครึ่งซีกและไม่ใส่ใจ</div>
                    <div className="cat-en">Extinction / Inattention (กระตุ้นสองข้างพร้อมกัน)</div>
                  </td>
                  <td className="score-list">
                    <div>0 = ไม่มีการละเลย (No neglect)</div>
                    <div>1 = ละเลยบางส่วน (Partial neglect)</div>
                    <div>2 = ละเลยสมบูรณ์ (Complete neglect)</div>
                  </td>
                  <td>
                    <input aria-label="NIHSS 11. การละเลยครึ่งซีกและไม่ใส่ใจ Extinction / Inattention — score, assessment 1" className="cell" data-key="11-1" value={cell('11-1')} onChange={onCell('11-1')} onBlur={onBlurClamp('11-1')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 11. การละเลยครึ่งซีกและไม่ใส่ใจ Extinction / Inattention — score, assessment 2" className="cell" data-key="11-2" value={cell('11-2')} onChange={onCell('11-2')} onBlur={onBlurClamp('11-2')} />
                  </td>
                  <td>
                    <input aria-label="NIHSS 11. การละเลยครึ่งซีกและไม่ใส่ใจ Extinction / Inattention — score, assessment 3" className="cell" data-key="11-3" value={cell('11-3')} onChange={onCell('11-3')} onBlur={onBlurClamp('11-3')} />
                  </td>
                </tr>
                <tr className="total">
                  <td colSpan="2">คะแนนรวม (TOTAL SCORE / max 42)</td>
                  <td>
                    <span id="total-1">{totals[1]}</span>
                  </td>
                  <td>
                    <span id="total-2">{totals[2]}</span>
                  </td>
                  <td>
                    <span id="total-3">{totals[3]}</span>
                  </td>
                </tr>
                <tr className="sig-row">
                  <th colSpan="2">ผู้ตรวจ</th>
                  <th></th>
                  <th></th>
                  <th></th>
                </tr>
                <tr className="sig-row">
                  <td colSpan="2"></td>
                  <td>
                    <input aria-label="Examiner date/time/signature — assessment 1" className="cell" data-key="sig-1" value={cell('sig-1')} onChange={onCell('sig-1')} />
                  </td>
                  <td>
                    <input aria-label="Examiner date/time/signature — assessment 2" className="cell" data-key="sig-2" value={cell('sig-2')} onChange={onCell('sig-2')} />
                  </td>
                  <td>
                    <input aria-label="Examiner date/time/signature — assessment 3" className="cell" data-key="sig-3" value={cell('sig-3')} onChange={onCell('sig-3')} />
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="footer-note">แบบประเมิน NIHSS สำหรับใช้งานทางคลินิก — โปรดกรอกคะแนนตามผลการตรวจจริง (AHA/ASA 2026 Stroke Guidelines)</div>
            {/* Clinical Evidence & Guidelines Drawer */}
            <div className="reference-card no-print" style={{ marginTop: "16px", padding: "12px 16px", background: "var(--color-paper)", border: "1px solid var(--color-rule)", borderRadius: "8px", fontSize: "12px", color: "var(--color-muted)" }}>
              <details>
                <summary style={{ fontWeight: "700", cursor: "pointer", color: "var(--color-ink)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span>ข้อมูลอ้างอิงและเกณฑ์ประเมิน (AHA/ASA 2026 NIHSS Stroke Severity)</span>
                  {' '}
                  <span style={{ fontSize: "11px", color: "var(--color-muted)" }}>Stroke 2026 / 15-domain scale</span>
                </summary>
                <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px dashed var(--color-rule)", lineHeight: "1.5" }}>
                  <ul style={{ margin: "0", paddingLeft: "18px" }}>
                    <li>
                      <strong>NIHSS Severity Stratification:</strong>
                      {' '}0 = No stroke, 1–4 = Minor stroke, 5–15 = Moderate stroke, 16–20 = Moderate-to-severe stroke, 21–42 = Severe stroke.
                    </li>
                    <li>
                      <strong>Serial Assessment Protocol:</strong>
                      {' '}Score prior to thrombolysis, at 2 hours post-infusion, 24 hours post-infusion, and on discharge. An increase of ≥4 points indicates acute neurological deterioration requiring urgent repeat CT Brain.
                    </li>
                  </ul>
                </div>
              </details>
            </div>
          </div>
          {' '}
          {' '}
    </PageShell>
  );
}
