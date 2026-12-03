import { useRef } from 'react';
import { Link } from 'react-router';
import { ErNoteFrame, useErNote } from './ErNote.jsx';

export default function ErNoteIndex() {
  const formRef = useRef(null);
  useErNote('index', formRef);
  return (
    <ErNoteFrame template="index" title="ER NOTE Hub — ER NOTE">
      
      <main className="main">
        <form id="er-form" ref={formRef} style={{ display: "none" }}></form>
        <div className="card">
          <h2 className="section-title">
            <span className="num">T</span>
            Templates
          </h2>
          <ol style={{ paddingLeft: "20px", margin: "0", lineHeight: "2" }}>
            <li>
              <Link to="/tools/er-note/general-er-note">General ER Note</Link>
            </li>
            <li>
              <Link to="/tools/er-note/sepsis">Sepsis</Link>
            </li>
            <li>
              <Link to="/tools/er-note/trauma">Trauma</Link>
            </li>
            <li>
              <Link to="/tools/er-note/mammalian-bite">Mammalian Bite</Link>
            </li>
            <li>
              <Link to="/tools/er-note/chest-pain">Chest Pain</Link>
            </li>
            <li>
              <Link to="/tools/er-note/abdominal-pain">Abdominal Pain</Link>
            </li>
            <li>
              <Link to="/tools/er-note/eye-injury">Eye Injury</Link>
            </li>
          </ol>
        </div>
        <div className="card">
          <h2 className="section-title">
            <span className="num">i</span>
            Instructions
          </h2>
          <ul style={{ margin: "0", paddingLeft: "20px", color: "var(--muted)" }}>
            <li>
              Data is stored only in this browser (localStorage) A draft left 24 hours without edits is deleted at the next check, which runs when an ER NOTE page opens or comes back into view.
            </li>
            <li>
              Press{' '}
              <strong>Copy Note</strong>
              {' '}to copy a plain-text summary.
            </li>
            <li>
              Press{' '}
              <strong>Print</strong>
              {' '}to generate an A4 printout.
            </li>
            <li>
              Press{' '}
              <strong>Clear</strong>
              {' '}to reset the current template.
            </li>
          </ul>
        </div>
      </main>
      <footer className="footer">Maharat Nakhon Ratchasima Hospital · Emergency Department</footer>
      {' '}
    </ErNoteFrame>
  );
}
