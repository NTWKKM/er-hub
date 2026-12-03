import { LOGO_MNRH } from '../lib/assets.js';

// Printed order header (was ED_COMPONENTS.injectPrintHeader).
export function PrintHeader({ dept = '....................', ward = '....................' }) {
  return (
    <div className="print-header">
      <h4>DOCTOR ORDER &amp; PROGRESS NOTE</h4>
      <strong>Maharat Nakhon Ratchasima Hospital</strong><br />
      <small>Department: <span id="p-dept-text">{dept}</span> | Ward: <span id="p-ward-text">{ward}</span></small>
    </div>
  );
}

// Patient sticker box (was ED_COMPONENTS.injectStickerBox). HN is text, never markup.
export function StickerBox({ hn = '--' }) {
  return (
    <div className="sticker-box-container">
      <div className="sticker-area">
        <strong>ติดสติกเกอร์ผู้ป่วย</strong>{' '}
        <small>(Patient Sticker)</small>{' '}
        <span id="sticker-hn-text" style={{ fontWeight: 'bold', fontSize: '10px', marginTop: '1px' }}>{'HN: ' + hn}</span>
      </div>
    </div>
  );
}

// Stroke order print header: logo left, centred title (was ED_COMPONENTS.injectStrokeHeader).
export function StrokeHeader({ drugName = 'Alteplase' }) {
  return (
    <div className="stroke-print-header">
      <div className="stroke-logo-box">
        <img src={LOGO_MNRH} alt="Logo" className="stroke-print-logo" loading="eager" decoding="sync" />
      </div>
      <div className="stroke-title-box">
        <div className="stroke-main-title">{`Standing order for ${drugName} Stroke fast track`}</div>
        <div className="stroke-sub-title">Maharat Nakhon Ratchasima Hospital</div>
      </div>
    </div>
  );
}

// Order Date/Time cell: date over time.
export function DateTimeCell({ dt }) {
  if (!dt) return '--';
  return <>{dt.date}<br />{dt.time}</>;
}
