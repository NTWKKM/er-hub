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
const RECENT_KEY = 'er-hub-recent';
const RECENT_MAX = 4;
const ALL_ITEMS = PORTAL_GROUPS.flatMap((g) => g.items);
const BY_KEY = Object.fromEntries(ALL_ITEMS.map((i) => [i.key, i]));

function readVersions() {
  const out = {};
  ALL_ITEMS.forEach((i) => {
    const saved = store.get(VER_PREFIX + i.key);
    out[i.key] = i.v2 && saved === 'v2' ? 'v2' : 'v1';
  });
  return out;
}

function readRecent() {
  try {
    const list = JSON.parse(store.get(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list.filter((k) => typeof k === 'string' && Object.hasOwn(BY_KEY, k)).slice(0, RECENT_MAX) : [];
  } catch { return []; }
}

// Every word must match the title, category, code or keywords.
const haystack = (i) => `${i.title} ${i.cat} ${i.code} ${i.k || ''}`.toLowerCase();
const HAY = Object.fromEntries(ALL_ITEMS.map((i) => [i.key, haystack(i)]));

export function Portal() {
  useStyles(portalCss);
  usePageFrame({ title: 'MNRH-ED Standing Order Hub, Maharat Nakhon Ratchasima Hospital', lang: 'en' });
  const online = useOnline();
  const navigate = useNavigate();
  const [versions, setVersions] = useState(readVersions);
  const [recent, setRecent] = useState(readRecent);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const searchBtnRef = useRef(null);

  const hrefOf = (item) => (item.v2 && versions[item.key] === 'v2' ? item.v2 : item.v1);

  const remember = (key) => {
    const list = [key, ...readRecent().filter((k) => k !== key)].slice(0, RECENT_MAX);
    store.set(RECENT_KEY, JSON.stringify(list));
    setRecent(list);
  };

  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = useMemo(() => {
    const w = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return Object.fromEntries(ALL_ITEMS.map((i) => [i.key, w.every((x) => HAY[i.key].includes(x))]));
  }, [query]);
  const shownCount = ALL_ITEMS.filter((i) => visible[i.key]).length;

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
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      e.preventDefault();
      openSearch(e.key === '/' ? '' : e.key);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const firstMatch = ALL_ITEMS.find((i) => visible[i.key]);

  return (
    <>
      <header className={'bar' + (open ? ' is-searching' : '')}>
        <div className="bar-inner">
          <img className="bar-logo" src={LOGO_TOP_BAR} alt="MNRH Logo" width="27" height="36" />
          <span className="bar-name">MNRH-ED Hub</span>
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
                    remember(firstMatch.key);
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
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <div className="bar-meta" id="nav-ver-display">
            <span className="bar-ver" id="nav-ver-text">{VERSION_LABEL}</span>
            <span className="bar-status" id="online-status" role="status" data-state={online ? 'online' : 'offline'}>{online ? 'Online' : 'Offline'}</span>
          </div>
        </div>
      </header>

      <main className="hub">
        <h1 className="visually-hidden">Standing orders and ER tools</h1>

        <nav className="recent" id="recent" aria-label="Recently used" hidden={recent.length === 0}>
          {recent.map((key) => {
            const item = BY_KEY[key];
            return (
              <Link key={key} className="recent-link" to={hrefOf(item)} data-key={key} onClick={() => remember(key)}>
                {item.title + (item.v2 ? ' ' + versions[key].toUpperCase() : '')}
              </Link>
            );
          })}
        </nav>

        {PORTAL_GROUPS.map((g) => {
          const n = g.items.filter((i) => visible[i.key]).length;
          return (
            <section key={g.id} className={'group' + (g.proto ? ' group--proto' : '')} aria-labelledby={g.id} hidden={n === 0}>
              <div className="group-head">
                <h2 id={g.id}>{g.title}</h2>
                <span className="group-count">{n}</span>
                {g.note && <p className="group-note">{g.note}</p>}
              </div>
              <ol className="list">
                {g.items.map((item) => (
                  <li key={item.key} className="item" hidden={!visible[item.key]}>
                    <div className="row" data-key={item.key}>
                      <span className="row-code">{item.code}</span>
                      <div className="row-main">
                        <Link className="row-link" to={hrefOf(item)} onClick={() => remember(item.key)}>{item.title}</Link>
                        <span className="row-cat">{item.cat}</span>
                      </div>
                      {item.v2 && (
                        <div className="row-side">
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
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        <div className="empty" id="hub-empty" role="status" hidden={!(words.length && shownCount === 0)}>
          <p>No matching order or tool</p>
          <p>Try a drug, a condition or a code such as T3</p>
        </div>
      </main>

      <footer className="foot">Maharat Nakhon Ratchasima Hospital, Emergency Department</footer>
    </>
  );
}
