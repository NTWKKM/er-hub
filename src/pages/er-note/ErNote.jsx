import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { usePageFrame, useStyles } from '../../lib/useStyles.js';
import { LOGO_TOP_BAR } from '../../lib/assets.js';
import erNoteCss from '../../styles/er-note.css?inline';
import { INVESTIGATION_PRESETS, TREATMENT_PRESETS, NARRATIVE_PRESETS } from './presets.js';
import {
  CC_FIELDS, TEMPLATE_LABELS, DRAFTS_EVENT, announceDrafts, createDraft, deleteDraft, draftInRegistry,
  draftKey, genId, loadRegistry, migrateV1, purgeExpiredDrafts, updateDraftMeta, saveRegistry, DRAFT_TTL_MS,
} from './registry.js';

/*
 * ER NOTE family: React owns the page markup, navigation, the draft lifecycle and the sidebar.
 * Fields are uncontrolled, as on the static pages: drafts are read from and written to the
 * form's own elements, and each template's calculator runs on the rendered form.
 */

export const TEMPLATES = [
  ['general-er-note', 'General ER Note'], ['sepsis', 'Sepsis'], ['trauma', 'Trauma'], ['mammalian-bite', 'Mammalian Bite'],
  ['chest-pain', 'Chest Pain'], ['abdominal-pain', 'Abdominal Pain'], ['eye-injury', 'Eye Injury'],
];
export const routeOf = (template) => (template === 'index' ? '/tools/er-note' : `/tools/er-note/${template}`);
const slug = (item) => item.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();

/** Top bar and template tabs (static header of every ER NOTE page). */
export function ErNoteHeader({ template }) {
  const isIndex = template === 'index';
  return (
    <>
      <header className="top-nav">
        <div className="nav-inner">
          <Link to="/" className="nav-home" aria-label="MNRH-ED Hub, home">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <img src={LOGO_TOP_BAR} alt="" className="nav-logo" />
            <span className="nav-hub">MNRH-ED Hub</span>
          </Link>
          <div className="nav-heading">
            <h1 className="nav-title">{isIndex ? 'ER NOTE' : <Link to={routeOf('index')}>ER NOTE</Link>}</h1>
          </div>
        </div>
      </header>
      <div className="tab-bar" role="tablist">
        {TEMPLATES.map(([key, label], i) => (
          <span key={key}>
            {i > 0 && ' '}
            <Link to={routeOf(key)} className={key === template ? 'active' : undefined}>{label}</Link>
          </span>
        ))}
      </div>
    </>
  );
}

function CheckboxGroup({ id, items }) {
  return (
    <div className="checkbox-group" id={id}>
      {items.map((item) => <label key={item}><input type="checkbox" id={`${id}-${slug(item)}`} />{item}</label>)}
    </div>
  );
}

/** Labs / imaging checklists and free text (was ErNote.renderInvestigation). */
export function Investigation({ template }) {
  const p = INVESTIGATION_PRESETS[template];
  if (!p) return null;
  return (
    <>
      {p.labs.length > 0 && <div className="field-row"><label>Labs</label><CheckboxGroup id={`ix-${template}-labs`} items={p.labs} /></div>}
      {p.imaging.length > 0 && <div className="field-row"><label>Imaging</label><CheckboxGroup id={`ix-${template}-imaging`} items={p.imaging} /></div>}
      <div className="field-row"><label htmlFor={`ix-${template}-free`}>Investigation (free text)</label><input type="text" id={`ix-${template}-free`} placeholder="แลบ/ฟิล์มอื่นๆ นอกเหนือจากด้านบน" /></div>
    </>
  );
}

/** Treatment checklist and free text (was ErNote.renderTreatment). */
export function Treatment({ template }) {
  const p = TREATMENT_PRESETS[template];
  if (!p) return null;
  return (
    <>
      {p.checks.length > 0 && <div className="field-row"><label>Treatment given</label><CheckboxGroup id={`tx-${template}-checks`} items={p.checks} /></div>}
      {p.freeText && <div className="field-row"><label htmlFor={`tx-${template}-free`}>Treatment (free text)</label><textarea id={`tx-${template}-free`} placeholder="เพิ่มเติม/รายละเอียดที่ checkbox ไม่ครอบคลุม"></textarea></div>}
    </>
  );
}

const SUB_TITLES = { hpi: 'HPI', pmh: 'PMH', allergies: 'Allergies', pe: 'PE' };

/** HPI / PMH / Allergies / PE sub-cards (was ErNote.renderNarrative). */
export function Narrative({ template }) {
  const p = NARRATIVE_PRESETS[template];
  if (!p) return null;
  return ['hpi', 'pmh', 'allergies', 'pe'].map((key) => {
    const sec = p[key];
    if (!sec) return null;
    const safeId = `narr-${template}-${key}`;
    return (
      <div key={key} className="card narrative-sub-card">
        <h3 className="section-title"><span className="num">—</span>{sec.title}</h3>
        {sec.checkboxes && sec.checkboxes.length > 0 && (
          <div className="field-row">
            <label>{SUB_TITLES[key]} checklist</label>
            <div className="checkbox-group" id={`${safeId}-checks`}>
              {sec.checkboxes.map((item) => <label key={item}><input type="checkbox" id={`${safeId}-cb-${slug(item)}`} />{item}</label>)}
            </div>
          </div>
        )}
        <div className="field-row">
          <label htmlFor={`${safeId}-free`}>{SUB_TITLES[key]} detail</label>
          {sec.freeText
            ? <textarea id={`${safeId}-free`} placeholder={sec.placeholder} autoFocus={key === 'hpi' && sec.autoFocus}></textarea>
            : <input type="text" id={`${safeId}-free`} placeholder={sec.placeholder} autoFocus={key === 'hpi' && sec.autoFocus} />}
        </div>
      </div>
    );
  });
}

function relTime(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return s + ' วินาทีที่แล้ว';
  const m = Math.floor(s / 60);
  if (m < 60) return m + ' นาทีที่แล้ว';
  const h = Math.floor(m / 60);
  if (h < 24) return h + ' ชม.ที่แล้ว';
  return Math.floor(h / 24) + ' วันที่แล้ว';
}

/** Floating draft manager: every patient draft on this device, newest first. */
export function DraftSidebar({ template }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [, setTick] = useState(0);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const activeDraftId = params.get('draft');
  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(DRAFTS_EVENT, refresh);
    return () => window.removeEventListener(DRAFTS_EVENT, refresh);
  }, []);
  const q = query.toLowerCase().trim();
  let drafts = loadRegistry().drafts.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  if (q) drafts = drafts.filter((d) => (d.hn || '').toLowerCase().includes(q) || (d.cc || '').toLowerCase().includes(q));
  const openDraft = (d) => navigate(`${routeOf(d.template)}?draft=${encodeURIComponent(d.id)}`);
  const newDraft = () => {
    if (template === 'index') return;
    const id = genId();
    createDraft(template, id);
    announceDrafts();
    navigate(`${routeOf(template)}?draft=${id}`);
  };
  return (
    <>
      <button type="button" className="sidebar-fab" aria-label="Drafts" title="Drafts" onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
      <div className={'sidebar-panel' + (open ? ' open' : '')} id="sidebar-panel">
        <div className="sidebar-header">
          <h3>Patient Drafts</h3>
          <button type="button" className="sidebar-close" title="Close" onClick={() => setOpen(false)}>&times;</button>
        </div>
        <button type="button" className="sidebar-new" onClick={newDraft}>+ New Draft (this template)</button>
        <div className="sidebar-filter"><input type="text" placeholder="ค้นหา HN หรือ CC..." aria-label="ค้นหา draft ด้วย HN หรือ CC" id="sidebar-search" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="sidebar-list" id="sidebar-list">
          {!drafts.length && <div className="sidebar-empty">{q ? 'ไม่พบ draft ที่ตรง' : 'ยังไม่มี draft — พิมพ์ HN แล้วเริ่ม note'}</div>}
          {drafts.map((d) => (
            <div key={d.template + d.id} className={`sidebar-card tpl-${d.template}`} data-id={d.id} data-template={d.template} onClick={() => openDraft(d)}>
              <div className="sidebar-card-info">
                <div className="sidebar-card-hn">{d.hn || '(no HN)'}</div>
                <div className="sidebar-card-cc">{(d.cc || '(no CC)').slice(0, 40)}</div>
                <div className="sidebar-card-meta">{relTime(d.updatedAt)} · <span className="sidebar-card-template">{TEMPLATE_LABELS[d.template] || d.template}</span></div>
              </div>
              <button
                type="button"
                className="sidebar-card-delete"
                title="ลบ"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!window.confirm('ลบ draft ' + (TEMPLATE_LABELS[d.template] || d.template) + ' — HN: ' + d.hn + '?')) return;
                  deleteDraft(d.template, d.id);
                  announceDrafts();
                  if (d.template === template && d.id === activeDraftId) navigate(routeOf(template), { replace: true });
                }}
              >&times;</button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---- form ⇄ draft ---- */
// A saved radio answer that no current option matches (e.g. an older tetanus-history wording) is kept
// here, per form, until the clinician picks an option in that group: it is never silently dropped.
const legacyRadios = new WeakMap();

/** The kept legacy answer of a radio group, or null. */
export function legacyRadioValue(form, name) {
  const m = form && legacyRadios.get(form);
  return (m && m[name]) || null;
}

/** form.reset(), and forget any kept legacy answers. */
export function resetForm(form) {
  if (!form) return;
  form.reset();
  legacyRadios.delete(form);
}

function readForm(form) {
  const d = {};
  form.querySelectorAll('input,textarea,select').forEach((el) => {
    if (el.type === 'radio') { if (el.checked) d[el.name] = el.value; }
    else if (el.type === 'checkbox') d[el.id || el.name] = el.checked;
    else d[el.id || el.name] = el.value;
  });
  const legacy = legacyRadios.get(form);
  if (legacy) {
    Object.keys(legacy).forEach((name) => {
      if (d[name] !== undefined) delete legacy[name]; // reviewed: an option is now chosen
      else d[name] = legacy[name];
    });
  }
  return d;
}

function writeForm(form, d) {
  const legacy = {};
  const matched = new Map(); // radio group name → whether a saved answer matched an option
  form.querySelectorAll('input,textarea,select').forEach((el) => {
    if (el.type === 'radio') {
      el.checked = (d[el.name] === el.value);
      matched.set(el.name, matched.get(el.name) || el.checked);
    } else if (el.type === 'checkbox') el.checked = !!d[el.id || el.name];
    else if (d[el.id || el.name] != null) el.value = d[el.id || el.name];
  });
  matched.forEach((hit, name) => {
    const val = d[name];
    if (!hit && typeof val === 'string' && val !== '') legacy[name] = val;
  });
  legacyRadios.set(form, legacy);
}

function ccValue(template) {
  const info = CC_FIELDS[template];
  if (!info) return '';
  if (info.type === 'radio') {
    const checked = document.querySelector('input[name="' + info.id + '"]:checked');
    return checked ? checked.value : '';
  }
  const el = document.getElementById(info.id);
  if (!el) return '';
  if (info.type === 'select') return el.value ? (el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '') : '';
  return (el.value || '').trim();
}

function hnValue() {
  const el = document.getElementById('ernote-hn');
  return el ? (el.value || '').trim() : '';
}

// Fields set by script fire no input or change event, so a template's scores listen for this and recompute.
export const REFRESH_EVENT = 'ernote:refresh';
const refreshTemplate = () => document.dispatchEvent(new Event(REFRESH_EVENT));

/* ---- copy note: one plain-text summary of every filled field, section by section ---- */
const ROW_SEL = '.field-row, .vit, .score-line';
// Elements under `row` that belong to it, not to a row nested inside it.
const ownedBy = (row, sel) => Array.from(row.querySelectorAll(sel)).filter((el) => el.closest(ROW_SEL) === row);

function extractRow(row) {
  if (row.classList.contains('score-line')) return (row.getAttribute('data-copy') || '').trim() || null;
  const directLabel = row.querySelector(':scope > label');
  const label = directLabel ? (directLabel.childNodes[0].textContent || '').trim() : '';
  const groups = ownedBy(row, '.checkbox-group, .radio-group, .btn-group');
  if (groups.length) {
    const checked = groups.flatMap((g) => Array.from(g.querySelectorAll('input:checked')));
    if (!checked.length) {
      const form = row.closest('form');
      const names = new Set(groups.flatMap((g) => Array.from(g.querySelectorAll('input[type="radio"]')).map((r) => r.name)));
      const kept = Array.from(names).map((n) => legacyRadioValue(form, n)).filter(Boolean);
      return kept.length ? `${label || '—'}: ${kept.join(', ')} (saved earlier — review)` : null;
    }
    const vals = checked.map((inp) => {
      const lbl = inp.closest('label');
      if (!lbl) return inp.value || '';
      const tileLabel = lbl.querySelector('.tile-label'); // btn-group tiles: no SVG or emoji noise
      return tileLabel ? tileLabel.textContent.trim() : lbl.textContent.trim();
    });
    return (label || '—') + ': ' + vals.join(', ');
  }
  const el = ownedBy(row, 'input,textarea,select')[0];
  if (!el) return null;
  const val = el.tagName === 'SELECT'
    ? (el.value ? (el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : '').trim() : '')
    : el.value.trim();
  if (!val) return null;
  return (label || el.placeholder || el.id) + ': ' + val;
}

export function noteText() {
  const lines = [];
  const hn = hnValue();
  if (hn) lines.push('HN: ' + hn, '');
  document.querySelectorAll('.card').forEach((card) => {
    if (card.parentElement && card.parentElement.closest('.card')) return; // nested sub-cards: captured by the outer card
    const title = card.querySelector('.section-title');
    if (!title) return;
    const section = title.textContent.replace(/^\s*\d+\s*/, '').trim();
    const out = [];
    card.querySelectorAll(ROW_SEL).forEach((row) => {
      const line = extractRow(row);
      if (line) out.push(line);
    });
    if (out.length) lines.push('## ' + section, ...out, '');
  });
  return lines.join('\n').trim() || '(no content)';
}

/**
 * Draft lifecycle of one ER NOTE template page: retention purge on open and on return to the tab,
 * lazy-created draft id in ?draft=, save on every edit, load when the draft id changes, Clear deletes.
 * Call it after the template's own effects, so their 'ernote:refresh' listeners exist when a draft loads.
 */
export function useErNote(template, formRef, onRefresh) {
  const [params, setParams] = useSearchParams();
  const draftParam = params.get('draft');
  const currentId = useRef(draftParam);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const isIndex = template === 'index';

  const notifyRefresh = useCallback((reason = 'load') => {
    onRefreshRef.current?.(reason);
    refreshTemplate();
  }, []);

  const saveDraft = useCallback(() => {
    const form = formRef.current;
    if (!form || isIndex) return;
    if (!currentId.current || !draftInRegistry(template, currentId.current)) {
      currentId.current = genId();
      createDraft(template, currentId.current);
      setParams((p) => { const n = new URLSearchParams(p); n.set('draft', currentId.current); return n; }, { replace: true });
    }
    try { localStorage.setItem(draftKey(template, currentId.current), JSON.stringify(readForm(form))); } catch { /* storage full */ }
    updateDraftMeta(template, currentId.current, hnValue(), ccValue(template));
    announceDrafts();
  }, [formRef, isIndex, template, setParams]);

  // Retention on open, and when a long-open tab returns (e.g. next shift)
  useEffect(() => {
    migrateV1();
    purgeExpiredDrafts();
    announceDrafts();
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (purgeExpiredDrafts() > 0) {
        announceDrafts();
        if (currentId.current && !draftInRegistry(template, currentId.current)) {
          resetForm(formRef.current);
          notifyRefresh('reset');
          currentId.current = null;
          setParams((p) => { const n = new URLSearchParams(p); n.delete('draft'); return n; }, { replace: true });
        }
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [formRef, template, setParams, notifyRefresh]);

  // Save after the edit's own handlers have run (a score that ticks another field is saved with it):
  // the document hears the event after React's root listener, still in the same dispatch.
  useEffect(() => {
    const form = formRef.current;
    if (!form || isIndex) return undefined;
    const onEdit = (e) => { if (form.contains(e.target)) saveDraft(); };
    document.addEventListener('input', onEdit);
    document.addEventListener('change', onEdit);
    return () => {
      document.removeEventListener('input', onEdit);
      document.removeEventListener('change', onEdit);
    };
  }, [formRef, isIndex, saveDraft]);

  // Load the draft named in the URL: on open, and when the sidebar opens another draft of this template.
  // A draft id this page created itself (lazy create) is already on screen.
  useEffect(() => {
    const form = formRef.current;
    if (!form || isIndex) return;
    if (form.dataset.loaded !== undefined && draftParam === currentId.current) return;
    form.dataset.loaded = 'true';
    if (draftParam !== currentId.current) resetForm(form);
    currentId.current = draftParam;
    if (draftParam) {
      try {
        const d = JSON.parse(localStorage.getItem(draftKey(template, draftParam)) || '{}');
        // Tetanus history "> 10 yr" became "≥ 10 yr" (CDC: booster at 10 years or more): the old answer is
        // inside the new band, so it converts. The old "5–10 yr" may mean exactly 10 yr and is kept for review.
        if (d['tet-history'] === '≥3 doses, last >10 yr') d['tet-history'] = '≥3 doses, last ≥10 yr';
        // sepsis-onset → narr-sepsis-hpi-free (older sepsis drafts)
        if (template === 'sepsis' && d['sepsis-onset'] && !d['narr-sepsis-hpi-free']) {
          d['narr-sepsis-hpi-free'] = d['sepsis-onset'];
          try { localStorage.setItem(draftKey(template, draftParam), JSON.stringify(d)); } catch { /* storage full */ }
        }
        writeForm(form, d);
      } catch { /* unreadable draft: open empty */ }
    }
    notifyRefresh('load');
  }, [draftParam, formRef, isIndex, template, notifyRefresh]);

  const copyNote = useCallback(() => {
    const text = noteText();
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      window.alert('คัดลอกไม่สำเร็จ กรุณาลองใหม่');
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.getElementById('copy-btn');
      if (btn) {
        if (!btn.dataset.origText) btn.dataset.origText = btn.textContent;
        btn.textContent = 'คัดลอกแล้ว ✓';
        setTimeout(() => { btn.textContent = btn.dataset.origText || btn.textContent; }, 1200);
      }
    }).catch(() => window.alert('คัดลอกไม่สำเร็จ กรุณาลองใหม่'));
  }, []);

  const clearNote = useCallback(() => {
    if (!window.confirm('ล้างร่างทั้งหมด?')) return;
    resetForm(formRef.current);
    notifyRefresh('reset');
    if (currentId.current) {
      deleteDraft(template, currentId.current);
      currentId.current = null;
      setParams((p) => { const n = new URLSearchParams(p); n.delete('draft'); return n; }, { replace: true });
    }
    announceDrafts();
  }, [formRef, template, setParams, notifyRefresh]);

  const printNote = useCallback(() => window.print(), []);

  // Compatibility surface of the static pages (window.ErNote), used by tests and the console.
  useEffect(() => {
    window.ErNote = {
      templateName: template,
      CC_FIELDS,
      registry: { load: loadRegistry, save: saveRegistry, createDraft, deleteDraft, genId, draftKey, purgeExpired: purgeExpiredDrafts, TTL_MS: DRAFT_TTL_MS },
      getCurrentDraftId: () => currentId.current,
      getHN: hnValue,
      getCC: () => ccValue(template),
      saveDraft,
    };
    return () => { delete window.ErNote; };
  }, [template, saveDraft]);
  useEffect(() => {
    Object.assign(window, { copyNote, clearNote, printNote });
    return () => { delete window.copyNote; delete window.clearNote; delete window.printNote; };
  }, [copyNote, clearNote, printNote]);

  return { copyNote, clearNote, printNote, saveDraft };
}

/** Frame of an ER NOTE page: its stylesheet, title, header, tabs and the draft sidebar. */
export function ErNoteFrame({ template, title, children }) {
  useStyles(erNoteCss);
  usePageFrame({ title, lang: 'th' });
  return (
    <>
      <ErNoteHeader template={template} />
      {children}
      <DraftSidebar template={template} />
    </>
  );
}

/** Chip buttons append their text to the field the chip row targets (data-target). */
export function appendChip(e) {
  const chip = e.currentTarget;
  const target = document.getElementById(chip.closest('.chip-row').getAttribute('data-target'));
  if (!target) return;
  const text = chip.getAttribute('data-text');
  if (target.tagName === 'INPUT') {
    target.value = (target.value ? target.value + ', ' : '') + text;
  } else {
    const sep = target.value.length > 0 && !target.value.match(/[.\s]$/) ? '. ' : '';
    target.value += sep + text + ' ';
  }
  target.dispatchEvent(new Event('input', { bubbles: true })); // saves the draft
}
