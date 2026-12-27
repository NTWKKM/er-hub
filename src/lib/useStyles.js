import { useLayoutEffect } from 'react';

// Each legacy page carried its own stylesheets, and several of them style the same
// selectors (body, .container, .card) differently. A page therefore mounts its sheets
// only while it is on screen, in cascade order, and takes them away when it leaves.
const mounted = new Map(); // css text -> { el, users }

export function useStyles(...sheets) {
  useLayoutEffect(() => {
    const list = sheets.filter(Boolean);
    let prev = null;
    list.forEach((css) => {
      let rec = mounted.get(css);
      if (!rec) {
        const el = document.createElement('style');
        el.dataset.pageStyle = '';
        el.textContent = css;
        document.head.appendChild(el);
        rec = { el, users: 0 };
        mounted.set(css, rec);
      } else if (prev && !(prev.compareDocumentPosition(rec.el) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        document.head.appendChild(rec.el);
      }
      prev = rec.el;
      rec.users += 1;
    });
    return () => list.forEach((css) => {
      const rec = mounted.get(css);
      if (!rec) return;
      rec.users -= 1;
      if (rec.users <= 0) { rec.el.remove(); mounted.delete(css); }
    });
    // Sheets are module-level strings: identity never changes for a page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, sheets);
}

// The legacy <body class>, <html lang> and document title, for as long as the page is shown.
export function usePageFrame({ title, bodyClass, lang = 'th' }) {
  useLayoutEffect(() => {
    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    const classes = (bodyClass || '').split(/\s+/).filter(Boolean);
    if (title) document.title = title;
    document.documentElement.lang = lang;
    classes.forEach((c) => document.body.classList.add(c));
    window.scrollTo(0, 0);
    return () => {
      document.title = prevTitle;
      document.documentElement.lang = prevLang;
      classes.forEach((c) => document.body.classList.remove(c));
    };
  }, [title, bodyClass, lang]);
}
