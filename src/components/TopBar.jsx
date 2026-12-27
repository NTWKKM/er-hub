import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { useOnline } from '../lib/useOnline.js';
import { VERSION_LABEL } from '../lib/version.js';
import { store } from '../lib/storage.js';
import { LOGO_TOP_BAR } from '../lib/assets.js';

// Short title for narrow screens, from a "Name — guideline | Version x.y" title.
export function parseTitle(title) {
  let titleShort = title;
  if (title && title.includes('—')) {
    const parts = title.split('—');
    const namePart = parts[0].trim();
    const detailPart = parts[1].trim();
    let coreName = namePart
      .replace('Standing Order', '')
      .replace('Generator', '')
      .replace('Protocol', '')
      .replace('FAST TRACK', '')
      .replace('Fibrinolysis', '')
      .replace('Post-Intubation', '')
      .replace(/\bOrder\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (coreName === 'IV Infusion Drip Calculator') coreName = 'Drip Calc';
    else if (coreName === 'rt-PA Dose Calculator') coreName = 'rt-PA Calc';
    const verMatch = detailPart.match(/Version\s*(\d+\.\d+(\.\d+)?)/i);
    const versionStr = verMatch ? `V${verMatch[1]}` : '';
    titleShort = (/\bV\d+$/.test(coreName) ? coreName : `${coreName} ${versionStr}`).trim();
  }
  return { titleFull: title, titleShort };
}

// The bar's name and source line. "MNRH-ED" is dropped from the source: the home link says it.
export function splitTitle(title) {
  const parts = (title || '').replace(/ /g, ' ').split('—');
  const detail = parts.slice(1).join('—')
    .replace(/^\s*MNRH-ED(\s+(Guideline:|Clinical Tool))?\s*\|?/, '')
    .replace(/\s*\|\s*/g, ', ')
    .trim();
  return { name: parts[0].trim(), detail };
}

/**
 * V1/V2 switch. The two forms share no data, so it asks first once the user has typed.
 * @param {{key:string, current:'v1'|'v2', v1:string, v2:string}} versions
 */
function VersionSwitch({ versions }) {
  const touched = useRef(false);
  const navigate = useNavigate();
  useEffect(() => {
    const mark = () => { touched.current = true; };
    const reset = () => { touched.current = false; };
    const onClick = (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('#oab-clear')) {
        touched.current = false;
        return;
      }
      if (target.closest('.dose-button, button[role="radio"], button[aria-pressed]')) {
        touched.current = true;
      }
    };
    const onKeyDown = (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (target.closest('[role="radiogroup"]') && ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        touched.current = true;
      }
    };
    document.addEventListener('input', mark, true);
    document.addEventListener('change', mark, true);
    document.addEventListener('reset', reset, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('input', mark, true);
      document.removeEventListener('change', mark, true);
      document.removeEventListener('reset', reset, true);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, []);
  return (
    <nav className="nav-switch" aria-label="Version">
      {['v1', 'v2'].map((ver) => {
        const current = ver === versions.current;
        return (
          <a
            key={ver}
            className="nav-switch-link"
            data-ver={ver}
            href={`#${versions[ver]}`}
            aria-current={current ? 'page' : undefined}
            onClick={(e) => {
              if (current) { e.preventDefault(); return; }
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              if (touched.current && !window.confirm(`Switch to ${ver.toUpperCase()}? Data entered on this page will be lost.`)) return;
              store.set(`er-hub-ver-${versions.key}`, ver);
              navigate(versions[ver]);
            }}
          >{ver.toUpperCase()}</a>
        );
      })}
    </nav>
  );
}

/**
 * Sticky top bar shared by every order and tool (shared/ui/top-bar.css): home link, page
 * name, guideline and version under it, app version and connection.
 * @param {object} p
 * @param {string} p.title "Name — guideline | Version x.y"
 * @param {string} [p.shortTitle]
 * @param {object} [p.versions] see VersionSwitch
 */
export function TopBar({ title, shortTitle, versions }) {
  const online = useOnline();
  const clean = (title || '').replace(/&nbsp;/g, ' ');
  let titleShort = shortTitle || parseTitle(clean).titleShort;
  let { name, detail } = splitTitle(clean);
  if (versions) {
    name = name.replace(/ V2$/, '');
    titleShort = titleShort.replace(/ V\d+(\.\d+)*$/, '');
  }
  return (
    <header className="top-nav">
      <div className="nav-inner">
        <Link className="nav-home" to="/" aria-label="MNRH-ED Hub, home">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <img className="nav-logo" src={LOGO_TOP_BAR} alt="" />
          <span className="nav-hub">MNRH-ED Hub</span>
        </Link>
        {clean && (
          <div className="nav-heading">
            <h1 className="nav-title">
              <span className="nav-title-full">{name}</span>
              <span className="nav-title-short">{titleShort}</span>
            </h1>
            {detail && <p className="nav-detail">{detail}</p>}
          </div>
        )}
        {versions && <VersionSwitch versions={versions} />}
        <div className="nav-right" id="nav-ver-display">
          <span id="nav-ver-text" className="nav-ver">{VERSION_LABEL}</span>
          <span id="online-status" className="nav-status" role="status" data-state={online ? 'online' : 'offline'} aria-label={online ? 'Online' : 'Offline'}>
            {online ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>
    </header>
  );
}

export function SkipLink({ target = 'main-content' }) {
  return (
    <a
      href={`#${target}`}
      className="skip-link"
      onClick={(e) => {
        // Hash routing owns location.hash: move focus without navigating.
        e.preventDefault();
        const el = document.getElementById(target) || document.querySelector('main, .container, .sheet');
        if (el) {
          if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
          el.focus();
        }
      }}
    >Skip to content</a>
  );
}
