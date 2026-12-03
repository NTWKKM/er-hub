import { useCallback, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router';
import { PageShell } from '../../components/PageShell.jsx';
import { usePrintBlankDirect } from '../../lib/usePrintBlankDirect.js';
import { BASE_SHEETS } from './sheets.js';
import pageCss from './nihss-v2.css?inline';
import { nihssTotals } from './nihssModel.js';

// NIHSS score sheet V2: score cells are dropdowns (UN for untestable items),
// three assessment columns with live totals, blank print without losing the entered scores.

export default function NihssV2() {
  const [cells, setCells] = useState({});
  const [blank, setBlank] = useState(false);
  const cell = (k) => (blank ? '' : cells[k] || '');
  const onCell = (k) => (e) => { const v = e.target.value; setCells((p) => ({ ...p, [k]: v })); };
  const totals = nihssTotals(blank ? {} : cells, { strict: true });
  const printWithData = () => window.print();
  const printBlank = useCallback(() => {
    flushSync(() => setBlank(true));
    window.print();
    setBlank(false);
  }, []);
  const clearAll = () => { if (window.confirm('ต้องการล้างข้อมูลทั้งหมดในแบบฟอร์มนี้หรือไม่?')) setCells({}); };
  usePrintBlankDirect(printBlank);

  return (
    <PageShell
      title="NIHSS V2 — National Institutes of Health Stroke Scale"
      barTitle="NIHSS Score Sheet V2"
      shortTitle="NIHSS"
      sheets={[...BASE_SHEETS, pageCss]}
      versions={{ key: 'nihss', current: 'v2', v1: '/tools/nihss', v2: '/tools/nihss-v2' }}
    >
          <div className="toolbar no-print">
            <div className="toolbar-left">
              <Link to="/">MNRH-ED Hub</Link>
            </div>
            <div className="toolbar-right">
              <button className="btn-primary" onClick={printWithData}>Print with data</button>
              {' '}
              <button onClick={printBlank}>Print blank NIHSS</button>
              {' '}
              <button onClick={clearAll}>Clear all</button>
            </div>
          </div>
          <div className="sheet">
            <div className="title-bar">
              <h1>NIHSS — National Institutes of Health Stroke Scale</h1>
              <p>แบบประเมินความรุนแรงของโรคหลอดเลือดสมอง (Stroke Scale Assessment Worksheet)</p>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th className="col-cat">หัวข้อประเมิน</th>
                    <th className="col-score">คะแนน / คำอธิบาย</th>
                    <th className="col-chk">
                      <span style={{ whiteSpace: "nowrap" }}>แรกรับ</span>
                      <br />
                      <span style={{ whiteSpace: "nowrap" }}>(Admission)</span>
                    </th>
                    <th className="col-chk col-chk-post1h">
                      <span style={{ whiteSpace: "nowrap" }}>หลังให้ยา 1 ชม.</span>
                      <br />
                      <span style={{ whiteSpace: "nowrap" }}>(Post 1h)</span>
                    </th>
                    <th className="col-chk col-chk-post24h">
                      <span style={{ whiteSpace: "nowrap" }}>24 ชั่วโมง</span>
                      <br />
                      <span style={{ whiteSpace: "nowrap" }}>(Post 24h)</span>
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
                      <select className="cell" data-key="1a-1" value={cell('1a-1')} onChange={onCell('1a-1')} aria-label="1a. Level of Consciousness - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: Alert (ตื่นดี)</option>
                        <option value="1">1: Drowsy (ง่วงซึม)</option>
                        <option value="2">2: Stupor (ซึมมาก)</option>
                        <option value="3">3: Coma (หมดสติ)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="1a-2" value={cell('1a-2')} onChange={onCell('1a-2')} aria-label="1a. Level of Consciousness - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: Alert (ตื่นดี)</option>
                        <option value="1">1: Drowsy (ง่วงซึม)</option>
                        <option value="2">2: Stupor (ซึมมาก)</option>
                        <option value="3">3: Coma (หมดสติ)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="1a-3" value={cell('1a-3')} onChange={onCell('1a-3')} aria-label="1a. Level of Consciousness - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: Alert (ตื่นดี)</option>
                        <option value="1">1: Drowsy (ง่วงซึม)</option>
                        <option value="2">2: Stupor (ซึมมาก)</option>
                        <option value="3">3: Coma (หมดสติ)</option>
                      </select>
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
                      <select className="cell" data-key="1b-1" value={cell('1b-1')} onChange={onCell('1b-1')} aria-label="1b. LOC Questions - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ถูกทั้ง 2 ข้อ</option>
                        <option value="1">1: ถูก 1 ข้อ</option>
                        <option value="2">2: ผิดทั้ง 2 ข้อ</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="1b-2" value={cell('1b-2')} onChange={onCell('1b-2')} aria-label="1b. LOC Questions - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ถูกทั้ง 2 ข้อ</option>
                        <option value="1">1: ถูก 1 ข้อ</option>
                        <option value="2">2: ผิดทั้ง 2 ข้อ</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="1b-3" value={cell('1b-3')} onChange={onCell('1b-3')} aria-label="1b. LOC Questions - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ถูกทั้ง 2 ข้อ</option>
                        <option value="1">1: ถูก 1 ข้อ</option>
                        <option value="2">2: ผิดทั้ง 2 ข้อ</option>
                      </select>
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
                      <select className="cell" data-key="1c-1" value={cell('1c-1')} onChange={onCell('1c-1')} aria-label="1c. LOC Commands - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ถูกทั้ง 2 คำสั่ง</option>
                        <option value="1">1: ถูก 1 คำสั่ง</option>
                        <option value="2">2: ทำไม่ได้ทั้ง 2 ข้อ</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="1c-2" value={cell('1c-2')} onChange={onCell('1c-2')} aria-label="1c. LOC Commands - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ถูกทั้ง 2 คำสั่ง</option>
                        <option value="1">1: ถูก 1 คำสั่ง</option>
                        <option value="2">2: ทำไม่ได้ทั้ง 2 ข้อ</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="1c-3" value={cell('1c-3')} onChange={onCell('1c-3')} aria-label="1c. LOC Commands - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ถูกทั้ง 2 คำสั่ง</option>
                        <option value="1">1: ถูก 1 คำสั่ง</option>
                        <option value="2">2: ทำไม่ได้ทั้ง 2 ข้อ</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">2. การเคลื่อนไหวของลูกตา</div>
                      <div className="cat-en">Best Gaze (กลอกตามองตามนิ้ว)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ปกติ (Normal)</div>
                      <div>1 = มองตามได้บางส่วน (Partial gaze palsy)</div>
                      <div>2 = ลูกตามองค้างข้างเดียว (Forced deviation)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="2-1" value={cell('2-1')} onChange={onCell('2-1')} aria-label="2. Best Gaze - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: บางส่วน (Partial)</option>
                        <option value="2">2: ตาเบือนค้าง (Forced)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="2-2" value={cell('2-2')} onChange={onCell('2-2')} aria-label="2. Best Gaze - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: บางส่วน (Partial)</option>
                        <option value="2">2: ตาเบือนค้าง (Forced)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="2-3" value={cell('2-3')} onChange={onCell('2-3')} aria-label="2. Best Gaze - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: บางส่วน (Partial)</option>
                        <option value="2">2: ตาเบือนค้าง (Forced)</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">3. ลานสายตา</div>
                      <div className="cat-en">Visual Fields (ตรวจลานสายตาทั้ง 4 ด้าน)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ปกติ (No visual loss)</div>
                      <div>1 = ลานสายตาแคบลงบางส่วน (Partial hemianopia)</div>
                      <div>2 = ลานสายตาบกพร่องครึ่งซีก (Complete hemianopia)</div>
                      <div>3 = มองไม่เห็นสองข้าง/ตาบอด (Bilateral hemianopia/Blind)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="3-1" value={cell('3-1')} onChange={onCell('3-1')} aria-label="3. Visual Fields - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (No loss)</option>
                        <option value="1">1: บางส่วน (Partial)</option>
                        <option value="2">2: ครึ่งซีก (Hemianopia)</option>
                        <option value="3">3: ตาบอด/สองข้าง (Blind)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="3-2" value={cell('3-2')} onChange={onCell('3-2')} aria-label="3. Visual Fields - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (No loss)</option>
                        <option value="1">1: บางส่วน (Partial)</option>
                        <option value="2">2: ครึ่งซีก (Hemianopia)</option>
                        <option value="3">3: ตาบอด/สองข้าง (Blind)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="3-3" value={cell('3-3')} onChange={onCell('3-3')} aria-label="3. Visual Fields - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (No loss)</option>
                        <option value="1">1: บางส่วน (Partial)</option>
                        <option value="2">2: ครึ่งซีก (Hemianopia)</option>
                        <option value="3">3: ตาบอด/สองข้าง (Blind)</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">4. การเคลื่อนไหวกล้ามเนื้อใบหน้า</div>
                      <div className="cat-en">Facial Palsy (ยิ้ม ยิงฟัน หลับตาแน่น)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ใบหน้าเคลื่อนไหวปกติ</div>
                      <div>1 = ปากเบี้ยวหรืออัมพาตเล็กน้อย</div>
                      <div>2 = อัมพาตส่วนล่างของใบหน้าชัดเจน</div>
                      <div>3 = อัมพาตทั้งหน้าส่วนบนและส่วนล่าง</div>
                    </td>
                    <td>
                      <select className="cell" data-key="4-1" value={cell('4-1')} onChange={onCell('4-1')} aria-label="4. Facial Palsy - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: เล็กน้อย (Minor)</option>
                        <option value="2">2: อัมพาตส่วนล่าง (Partial)</option>
                        <option value="3">3: อัมพาตทั้งหน้า (Complete)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="4-2" value={cell('4-2')} onChange={onCell('4-2')} aria-label="4. Facial Palsy - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: เล็กน้อย (Minor)</option>
                        <option value="2">2: อัมพาตส่วนล่าง (Partial)</option>
                        <option value="3">3: อัมพาตทั้งหน้า (Complete)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="4-3" value={cell('4-3')} onChange={onCell('4-3')} aria-label="4. Facial Palsy - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: เล็กน้อย (Minor)</option>
                        <option value="2">2: อัมพาตส่วนล่าง (Partial)</option>
                        <option value="3">3: อัมพาตทั้งหน้า (Complete)</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">5a. กำลังแขนซ้าย</div>
                      <div className="cat-en">Left Arm Motor (ยกแขนค้าง 10 วินาที)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ยกแขนค้างได้ 10 วินาที</div>
                      <div>1 = แขนค่อยๆ ตกลงมาก่อนครบ 10 วินาที</div>
                      <div>2 = ยกต้านแรงโน้มถ่วงได้บ้างแต่ไม่ครบ 10 วินาที</div>
                      <div>3 = ขยับแขนได้แต่ยกไม่ลอยจากเตียง</div>
                      <div>4 = ไม่มีการขยับเลย</div>
                      <div>UN = ตัดแขน / มีข้อติดแข็ง (Untestable)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="5a-1" value={cell('5a-1')} onChange={onCell('5a-1')} aria-label="5a. Left Arm Motor - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (10s)</option>
                        <option value="1">{"1: ตกลง (<10s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="5a-2" value={cell('5a-2')} onChange={onCell('5a-2')} aria-label="5a. Left Arm Motor - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (10s)</option>
                        <option value="1">{"1: ตกลง (<10s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="5a-3" value={cell('5a-3')} onChange={onCell('5a-3')} aria-label="5a. Left Arm Motor - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (10s)</option>
                        <option value="1">{"1: ตกลง (<10s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">5b. กำลังแขนขวา</div>
                      <div className="cat-en">Right Arm Motor (ยกแขนค้าง 10 วินาที)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ยกแขนค้างได้ 10 วินาที</div>
                      <div>1 = แขนค่อยๆ ตกลงมาก่อนครบ 10 วินาที</div>
                      <div>2 = ยกต้านแรงโน้มถ่วงได้บ้างแต่ไม่ครบ 10 วินาที</div>
                      <div>3 = ขยับแขนได้แต่ยกไม่ลอยจากเตียง</div>
                      <div>4 = ไม่มีการขยับเลย</div>
                      <div>UN = ตัดแขน / มีข้อติดแข็ง (Untestable)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="5b-1" value={cell('5b-1')} onChange={onCell('5b-1')} aria-label="5b. Right Arm Motor - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (10s)</option>
                        <option value="1">{"1: ตกลง (<10s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="5b-2" value={cell('5b-2')} onChange={onCell('5b-2')} aria-label="5b. Right Arm Motor - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (10s)</option>
                        <option value="1">{"1: ตกลง (<10s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="5b-3" value={cell('5b-3')} onChange={onCell('5b-3')} aria-label="5b. Right Arm Motor - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (10s)</option>
                        <option value="1">{"1: ตกลง (<10s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">6a. กำลังขาซ้าย</div>
                      <div className="cat-en">Left Leg Motor (ยกขา 30 องศาค้าง 5 วินาที)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ยกขาค้างได้ 5 วินาที</div>
                      <div>1 = ขาคอยๆ ตกลงมาก่อน 5 วินาที</div>
                      <div>2 = ขยับต้านแรงโน้มถ่วงได้บ้างแต่ตกลงเร็ว</div>
                      <div>3 = ขยับขาได้แต่ยกไม่ลอยจากเตียง</div>
                      <div>4 = ไม่มีการขยับเลย</div>
                      <div>UN = ตัดขา / มีข้อติดแข็ง (Untestable)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="6a-1" value={cell('6a-1')} onChange={onCell('6a-1')} aria-label="6a. Left Leg Motor - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (5s)</option>
                        <option value="1">{"1: ตกลง (<5s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="6a-2" value={cell('6a-2')} onChange={onCell('6a-2')} aria-label="6a. Left Leg Motor - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (5s)</option>
                        <option value="1">{"1: ตกลง (<5s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="6a-3" value={cell('6a-3')} onChange={onCell('6a-3')} aria-label="6a. Left Leg Motor - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (5s)</option>
                        <option value="1">{"1: ตกลง (<5s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">6b. กำลังขาขวา</div>
                      <div className="cat-en">Right Leg Motor (ยกขา 30 องศาค้าง 5 วินาที)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ยกขาค้างได้ 5 วินาที</div>
                      <div>1 = ขาคอยๆ ตกลงมาก่อน 5 วินาที</div>
                      <div>2 = ขยับต้านแรงโน้มถ่วงได้บ้างแต่ตกลงเร็ว</div>
                      <div>3 = ขยับขาได้แต่ยกไม่ลอยจากเตียง</div>
                      <div>4 = ไม่มีการขยับเลย</div>
                      <div>UN = ตัดขา / มีข้อติดแข็ง (Untestable)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="6b-1" value={cell('6b-1')} onChange={onCell('6b-1')} aria-label="6b. Right Leg Motor - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (5s)</option>
                        <option value="1">{"1: ตกลง (<5s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="6b-2" value={cell('6b-2')} onChange={onCell('6b-2')} aria-label="6b. Right Leg Motor - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (5s)</option>
                        <option value="1">{"1: ตกลง (<5s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="6b-3" value={cell('6b-3')} onChange={onCell('6b-3')} aria-label="6b. Right Leg Motor - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ไม่ตก (5s)</option>
                        <option value="1">{"1: ตกลง (<5s)"}</option>
                        <option value="2">2: ต้านแรงได้บ้าง</option>
                        <option value="3">3: ไม่ต้านแรงโน้มถ่วง</option>
                        <option value="4">4: ไม่ขยับเลย</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">7. การประสานงานของแขนขา</div>
                      <div className="cat-en">Limb Ataxia (Finger-to-nose, Heel-to-shin)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ปกติ ไม่มี ataxia</div>
                      <div>1 = มี ataxia 1 ข้าง (แขนหรือขา)</div>
                      <div>2 = มี ataxia 2 ข้างขึ้นไป</div>
                      <div>UN = ตัดแขนขา / ข้อติดแข็ง (Untestable)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="7-1" value={cell('7-1')} onChange={onCell('7-1')} aria-label="7. Limb Ataxia - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ไม่มี (No ataxia)</option>
                        <option value="1">1: มี 1 ข้าง (1 limb)</option>
                        <option value="2">2: มี 2 ข้างขึ้นไป</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="7-2" value={cell('7-2')} onChange={onCell('7-2')} aria-label="7. Limb Ataxia - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ไม่มี (No ataxia)</option>
                        <option value="1">1: มี 1 ข้าง (1 limb)</option>
                        <option value="2">2: มี 2 ข้างขึ้นไป</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="7-3" value={cell('7-3')} onChange={onCell('7-3')} aria-label="7. Limb Ataxia - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ไม่มี (No ataxia)</option>
                        <option value="1">1: มี 1 ข้าง (1 limb)</option>
                        <option value="2">2: มี 2 ข้างขึ้นไป</option>
                        <option value="UN">UN: ประเมินไม่ได้</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">8. ความรู้สึกทางผิวหนัง</div>
                      <div className="cat-en">Sensory (Pinprick test)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ปกติ</div>
                      <div>1 = ความรู้สึกลดลงเล็กน้อยถึงปานกลาง</div>
                      <div>2 = ชามากหรือไม่รู้สึกเลย</div>
                    </td>
                    <td>
                      <select className="cell" data-key="8-1" value={cell('8-1')} onChange={onCell('8-1')} aria-label="8. Sensory - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: ชาบางส่วน (Partial)</option>
                        <option value="2">2: ชามาก (Severe)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="8-2" value={cell('8-2')} onChange={onCell('8-2')} aria-label="8. Sensory - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: ชาบางส่วน (Partial)</option>
                        <option value="2">2: ชามาก (Severe)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="8-3" value={cell('8-3')} onChange={onCell('8-3')} aria-label="8. Sensory - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: ชาบางส่วน (Partial)</option>
                        <option value="2">2: ชามาก (Severe)</option>
                      </select>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div className="cat-th">9. ภาษาและการสื่อความหมาย</div>
                      <div className="cat-en">Best Language (อธิบายรูปภาพ/อ่านคำ)</div>
                    </td>
                    <td className="score-list">
                      <div>0 = ปกติ ไม่มี aphasia</div>
                      <div>1 = บกพร่องเล็กน้อยถึงปานกลาง</div>
                      <div>2 = บกพร่องรุนแรง พูดหรือเข้าใจได้น้อยมาก</div>
                      <div>3 = ไม่พูดเลย / ไม่เข้าใจภาษาเลย (Global aphasia)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="9-1" value={cell('9-1')} onChange={onCell('9-1')} aria-label="9. Best Language - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: บกพร่องเล็กน้อย-ปานกลาง</option>
                        <option value="2">2: บกพร่องรุนแรง (Severe)</option>
                        <option value="3">3: ไม่พูด/ไม่เข้าใจ (Mute)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="9-2" value={cell('9-2')} onChange={onCell('9-2')} aria-label="9. Best Language - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: บกพร่องเล็กน้อย-ปานกลาง</option>
                        <option value="2">2: บกพร่องรุนแรง (Severe)</option>
                        <option value="3">3: ไม่พูด/ไม่เข้าใจ (Mute)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="9-3" value={cell('9-3')} onChange={onCell('9-3')} aria-label="9. Best Language - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (Normal)</option>
                        <option value="1">1: บกพร่องเล็กน้อย-ปานกลาง</option>
                        <option value="2">2: บกพร่องรุนแรง (Severe)</option>
                        <option value="3">3: ไม่พูด/ไม่เข้าใจ (Mute)</option>
                      </select>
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
                      <div>UN = ใส่ท่อช่วยหายใจหรือมีสิ่งกีดขวางทางกายภาพ (Untestable)</div>
                    </td>
                    <td>
                      <select className="cell" data-key="10-1" value={cell('10-1')} onChange={onCell('10-1')} aria-label="10. Dysarthria - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ชัดเจนปกติ (Normal)</option>
                        <option value="1">1: ไม่ชัดเล็กน้อย-ปานกลาง</option>
                        <option value="2">2: ไม่ชัดมาก/ฟังไม่รู้เรื่อง</option>
                        <option value="UN">UN: ใส่ท่อช่วยหายใจ</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="10-2" value={cell('10-2')} onChange={onCell('10-2')} aria-label="10. Dysarthria - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ชัดเจนปกติ (Normal)</option>
                        <option value="1">1: ไม่ชัดเล็กน้อย-ปานกลาง</option>
                        <option value="2">2: ไม่ชัดมาก/ฟังไม่รู้เรื่อง</option>
                        <option value="UN">UN: ใส่ท่อช่วยหายใจ</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="10-3" value={cell('10-3')} onChange={onCell('10-3')} aria-label="10. Dysarthria - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ชัดเจนปกติ (Normal)</option>
                        <option value="1">1: ไม่ชัดเล็กน้อย-ปานกลาง</option>
                        <option value="2">2: ไม่ชัดมาก/ฟังไม่รู้เรื่อง</option>
                        <option value="UN">UN: ใส่ท่อช่วยหายใจ</option>
                      </select>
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
                      <select className="cell" data-key="11-1" value={cell('11-1')} onChange={onCell('11-1')} aria-label="11. Extinction / Inattention - แรกรับ (Admission)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (No neglect)</option>
                        <option value="1">1: ละเลย 1 มิติ (Partial)</option>
                        <option value="2">2: ละเลยสมบูรณ์ (Complete)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="11-2" value={cell('11-2')} onChange={onCell('11-2')} aria-label="11. Extinction / Inattention - หลังได้ rt-PA (Post 1h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (No neglect)</option>
                        <option value="1">1: ละเลย 1 มิติ (Partial)</option>
                        <option value="2">2: ละเลยสมบูรณ์ (Complete)</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell" data-key="11-3" value={cell('11-3')} onChange={onCell('11-3')} aria-label="11. Extinction / Inattention - 24 ชั่วโมง (Post 24h)">
                        <option value=""></option>
                        <option value="0">0: ปกติ (No neglect)</option>
                        <option value="1">1: ละเลย 1 มิติ (Partial)</option>
                        <option value="2">2: ละเลยสมบูรณ์ (Complete)</option>
                      </select>
                    </td>
                  </tr>
                  <tr className="total">
                    <td colSpan="2">คะแนนรวม (TOTAL SCORE / max 42)</td>
                    <td>
                      <span id="total-1" className="total-score-badge">{totals[1]}</span>
                    </td>
                    <td>
                      <span id="total-2" className="total-score-badge">{totals[2]}</span>
                    </td>
                    <td>
                      <span id="total-3" className="total-score-badge">{totals[3]}</span>
                    </td>
                  </tr>
                  <tr className="sig-row">
                    <th colSpan="2">ผู้ตรวจ (Examiner)</th>
                    <th></th>
                    <th></th>
                    <th></th>
                  </tr>
                  <tr className="sig-row">
                    <td colSpan="2"></td>
                    <td>
                      <input className="cell" data-key="sig-1" value={cell('sig-1')} onChange={onCell('sig-1')} placeholder="ลงชื่อ" aria-label="ผู้ตรวจ (Examiner) - แรกรับ (Admission)" />
                    </td>
                    <td>
                      <input className="cell" data-key="sig-2" value={cell('sig-2')} onChange={onCell('sig-2')} placeholder="ลงชื่อ" aria-label="ผู้ตรวจ (Examiner) - หลังได้ rt-PA (Post 1h)" />
                    </td>
                    <td>
                      <input className="cell" data-key="sig-3" value={cell('sig-3')} onChange={onCell('sig-3')} placeholder="ลงชื่อ" aria-label="ผู้ตรวจ (Examiner) - 24 ชั่วโมง (Post 24h)" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="footer-note">
              แบบประเมิน NIHSS V2 สำหรับใช้งานทางคลินิก — ศูนย์โรคหลอดเลือดสมอง โรงพยาบาลมหาราชนครราชสีมา (AHA/ASA 2026 Stroke Guidelines)
            </div>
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
