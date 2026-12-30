import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import portalCss from '../styles/ui/portal.css?inline';
import { useStyles, usePageFrame } from '../lib/useStyles.js';
import { PORTAL_GROUPS } from '../route-table.js';
import { store } from '../lib/storage.js';
import { useOnline } from '../lib/useOnline.js';
import { VERSION_LABEL } from '../lib/version.js';
import { LOGO_TOP_BAR } from '../lib/assets.js';

const VER_PREFIX = 'er-hub-ver-';
const ALL_ITEMS = PORTAL_GROUPS.flatMap((g) => g.items);
const PROTO_KEYS = new Set(PORTAL_GROUPS.filter((g) => g.proto).flatMap((g) => g.items.map((i) => i.key)));

function readVersions() {
  const out = {};
  ALL_ITEMS.forEach((i) => {
    const saved = store.get(VER_PREFIX + i.key);
    out[i.key] = i.v2 && saved === 'v2' ? 'v2' : 'v1';
  });
  return out;
}

// Every word must match the title, category, code or keywords.
const haystack = (i) => `${i.title} ${i.cat} ${i.code} ${i.k || ''}`.toLowerCase();
const HAY = Object.fromEntries(ALL_ITEMS.map((i) => [i.key, haystack(i)]));

const isOrderItem = (item) => item.v1.startsWith('/orders/');

function domainOf(cat, isOrder) {
  const c = (cat || '').toLowerCase();
  if (c.includes('neuro')) return 'neuro';
  if (c.includes('cardiac') || c.includes('anticoag')) return 'cardiac';
  if (c.includes('pulm')) return 'pulm';
  if (c.includes('resus') || c.includes('procedural')) return 'resus';
  if (c.includes('burn') || c.includes('trauma')) return 'burn';
  if (c.includes('nephro') || c.includes('renal') || c.includes('antimicrobial')) return 'nephro';
  if (c.includes('obstetric')) return 'ob';
  if (c.includes('allergy') || c.includes('tox')) return 'tox';
  if (c.includes('doc')) return 'doc';
  return isOrder ? 'cardiac' : 'doc';
}

const CHEVRON_RIGHT = (
  <svg className="row-arrow" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Crisp 18x18 inline SVG domain icons (zero emoji, aria-hidden="true")
function DomainIcon({ cat, isOrder }) {
  const c = (cat || '').toLowerCase();
  if (c.includes('neuro')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M9.5 4a3.5 3.5 0 0 0-3.3 4.6A3.5 3.5 0 0 0 5 15a3.5 3.5 0 0 0 4.5 4.8V4Zm5 0a3.5 3.5 0 0 1 3.3 4.6A3.5 3.5 0 0 1 19 15a3.5 3.5 0 0 1-4.5 4.8V4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('cardiac') || c.includes('anticoag')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M3 12h4l2.5-6 4 12 2.5-6H21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('pulmonary')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M12 4v8m0 0-3 2c-2.5 1.5-4.5 4.5-4.5 6h4.5c1.5 0 3-1 3-3v-5Zm0 0 3 2c2.5 1.5 4.5 4.5 4.5 6h-4.5c-1.5 0-3-1-3-3v-5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('resuscitation')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('burn') || c.includes('trauma')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M12 3c2 3 6 5.5 6 10a6 6 0 1 1-12 0c0-2.5 1.5-4.5 3-6 .2 1.8 1.2 3 2.5 3.5C11 8 11.2 5.2 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('nephro') || c.includes('renal') || c.includes('antimicrobial')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M12 3.5C8.5 8 6 11.2 6 14.5a6 6 0 1 0 12 0C18 11.2 15.5 8 12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('obstetric')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M12 20s-7-4.4-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.6-7 10-7 10Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('allergy') || c.includes('toxicology')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M12 3 4 6.5v5.2c0 4.6 3.4 8.3 8 9.3 4.6-1 8-4.7 8-9.3V6.5L12 3Zm0 5v4.5m0 3.5h.01" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('doc')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M7 3h7l5 5v13H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm7 0v5h5M10 13h6M10 17h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes('procedural')) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1H9V5Zm0 8 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (isOrder) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
        <path d="M6 4h12v16H6zM9 9h6M9 13h6M9 17h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 7h8M8 12h2m4 0h2M8 16h2m4 0h2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Portal() {
  useStyles(portalCss);
  usePageFrame({ title: 'MNRH-ED Standing Order Hub, Maharat Nakhon Ratchasima Hospital', lang: 'en' });
  const online = useOnline();
  const navigate = useNavigate();
  const [versions, setVersions] = useState(readVersions);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'orders' | 'tools'
  const [showProto, setShowProto] = useState(false);
  const inputRef = useRef(null);
  const searchBtnRef = useRef(null);

  const hrefOf = (item) => (item.v2 && versions[item.key] === 'v2' ? item.v2 : item.v1);

  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const isSearching = words.length > 0;
  const protoVisible = showProto || isSearching;
  const visible = useMemo(() => {
    const w = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const includeProto = showProto || w.length > 0;
    return Object.fromEntries(ALL_ITEMS.map((i) => {
      const matchesProto = includeProto || !PROTO_KEYS.has(i.key);
      const matchesFilter = filter === 'all' || (filter === 'orders' ? isOrderItem(i) : !isOrderItem(i));
      const matchesQuery = w.every((x) => HAY[i.key].includes(x));
      return [i.key, matchesProto && matchesFilter && matchesQuery];
    }));
  }, [query, filter, showProto]);
  const shownCount = ALL_ITEMS.filter((i) => visible[i.key]).length;
  const orderCount = ALL_ITEMS.filter(isOrderItem).length;
  const toolCount = ALL_ITEMS.length - orderCount;
  const protoTotal = ALL_ITEMS.filter((i) => PROTO_KEYS.has(i.key) && (filter === 'all' || (filter === 'orders' ? isOrderItem(i) : !isOrderItem(i)))).length;
  const isFiltered = filter !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setFilter('all');
    setQuery('');
  };

  const openSearch = (seed = '') => {
    setOpen(true);
    if (seed) setQuery((q) => q + seed);
    setTimeout(() => inputRef.current && inputRef.current.focus(), 0);
  };
  const closeSearch = () => {
    setQuery('');
    setOpen(false);
    setTimeout(() => searchBtnRef.current && searchBtnRef.current.focus(), 0);
  };

  // Typing anywhere starts a search: "/" opens it, any other letter or digit opens it with that character.
  // Thai IME composition fires e.key === 'Process' before a character is committed.
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.key === 'Process') {
        if (!open) openSearch();
        return;
      }
      if (e.key.length !== 1 || e.key === ' ') return;
      e.preventDefault();
      openSearch(e.key === '/' ? '' : e.key);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const firstMatch = ALL_ITEMS.find((i) => visible[i.key]);

  return (
    <>
      <header className={'bar' + (open ? ' is-searching' : '')}>
        <div className="bar-inner">
          <div className="bar-brand">
            <img className="bar-logo" src={LOGO_TOP_BAR} alt="MNRH Logo" width="27" height="36" />
            <span className="bar-name">MNRH-ED Hub</span>
          </div>
          <div className="hub-filters" role="group" aria-label="Filter by category" hidden={open}>
            {[
              { id: 'all', label: 'All', ariaLabel: 'All orders and tools', count: ALL_ITEMS.length },
              { id: 'orders', label: 'Orders', ariaLabel: 'Standing Orders', count: orderCount },
              { id: 'tools', label: 'Tools', ariaLabel: 'Clinical Tools', count: toolCount },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className="filter-pill"
                aria-label={f.ariaLabel}
                aria-pressed={filter === f.id ? 'true' : 'false'}
                onClick={() => setFilter(f.id)}
              >
                <span>{f.label}</span>
                <span className="filter-count">{f.count}</span>
              </button>
            ))}
          </div>
          <div className="find" id="hub-find" role="search" hidden={!open}>
            <label className="visually-hidden" htmlFor="hub-search">Search orders and tools</label>
            <input
              ref={inputRef}
              className="find-input"
              id="hub-search"
              type="search"
              placeholder="Search orders and tools"
              autoComplete="off"
              spellCheck="false"
              enterKeyHint="go"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (firstMatch && query.trim()) {
                    e.preventDefault();
                    navigate(hrefOf(firstMatch));
                  }
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  closeSearch();
                }
              }}
            />
          </div>
          <button
            ref={searchBtnRef}
            className="bar-search"
            id="hub-search-btn"
            type="button"
            aria-label={open ? 'Close search' : 'Search orders and tools'}
            aria-expanded={open ? 'true' : 'false'}
            aria-controls="hub-find"
            onClick={() => (open ? closeSearch() : openSearch())}
          >
            {open ? (
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            ) : (
              <>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                <span className="bar-search-label">Search</span>
                <kbd className="bar-kbd" aria-hidden="true">/</kbd>
              </>
            )}
          </button>
          <div className="bar-meta" id="nav-ver-display">
            <span className="bar-ver" id="nav-ver-text">{VERSION_LABEL}</span>
            <span className="bar-status" id="online-status" role="status" data-state={online ? 'online' : 'offline'}>{online ? 'Online' : 'Offline'}</span>
          </div>
        </div>
      </header>

      <main className="hub">
        <h1 className="visually-hidden">Standing orders and ER tools</h1>

        <div className="hub-reset-bar" hidden={!isFiltered}>
          <button
            type="button"
            id="hub-reset-filter"
            className="hub-reset-btn"
            hidden={!isFiltered}
            onClick={resetFilters}
          >Show all</button>
        </div>

        {PORTAL_GROUPS.map((g) => {
          const n = g.items.filter((i) => visible[i.key]).length;
          return (
            <div key={g.id} className={g.proto ? 'proto-wrap' : undefined}>
              {g.proto && (
                <div className="proto-disclosure" hidden={isSearching || protoTotal === 0}>
                  <button
                    type="button"
                    id="hub-hide-proto"
                    className="proto-disclosure-btn"
                    aria-expanded={showProto ? 'true' : 'false'}
                    aria-controls="proto-group-section"
                    onClick={() => setShowProto((v) => !v)}
                  >
                    <span>{showProto ? 'Hide prototypes' : `Show prototypes (${protoTotal})`}</span>
                    <svg className="proto-disclosure-chevron" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
                      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              )}
              <section
                id={g.proto ? 'proto-group-section' : undefined}
                className={'group' + (g.proto ? ' group--proto' : '')}
                aria-labelledby={g.id}
                hidden={g.proto ? (!protoVisible || n === 0) : n === 0}
              >
                <div className="group-head">
                  <h2 id={g.id}>{g.title}</h2>
                  <span className="group-count">{n}</span>
                  {g.note && <p className="group-note">{g.note}</p>}
                </div>
                <ol className="list">
                  {g.items.map((item) => {
                    const isOrder = isOrderItem(item);
                    const domain = domainOf(item.cat, isOrder);
                    return (
                      <li key={item.key} className="item" hidden={!visible[item.key]}>
                        <div className="row" data-key={item.key} data-domain={domain}>
                          <span className={'row-icon' + (isOrder ? ' is-order' : '')} data-domain={domain} aria-hidden="true">
                            <DomainIcon cat={item.cat} isOrder={isOrder} />
                          </span>
                          <span className="row-code">{item.code}</span>
                          <div className="row-main">
                            <Link className="row-link" to={hrefOf(item)}>{item.title}</Link>
                            <span className="row-cat">{item.cat}</span>
                          </div>
                          <div className="row-side">
                            {item.v2 ? (
                              <span className="ver" role="group" aria-label={`${item.verLabel} version`}>
                                {['v1', 'v2'].map((ver) => (
                                  <button
                                    key={ver}
                                    className="ver-btn"
                                    type="button"
                                    data-ver={ver}
                                    aria-label={`${item.title} ${ver.toUpperCase()}`}
                                    aria-pressed={versions[item.key] === ver ? 'true' : 'false'}
                                    onClick={() => {
                                      store.set(VER_PREFIX + item.key, ver);
                                      setVersions((v) => ({ ...v, [item.key]: ver }));
                                    }}
                                  >{ver.toUpperCase()}</button>
                                ))}
                              </span>
                            ) : CHEVRON_RIGHT}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            </div>
          );
        })}

        <div className="empty" id="hub-empty" role="status" hidden={!(shownCount === 0 && (words.length > 0 || filter !== 'all'))}>
          <p>No matching order or tool</p>
          <p>Try a drug, a condition or a code such as T3</p>
          <button type="button" className="hub-reset-btn hub-empty-reset" onClick={resetFilters}>Show all</button>
        </div>
      </main>

      <footer className="foot">Maharat Nakhon Ratchasima Hospital, Emergency Department</footer>
    </>
  );
}
