// @vitest-environment jsdom
// TEMPORARY: compare the static text of each legacy page with its React port at first load.
import { test } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { load, unload } from './helpers/page.jsx';

const LEGACY = process.env.LEGACY_DIR;
const PAGES = (process.env.PAGES || '').split(',').filter(Boolean);

function legacyText(rel, sel) {
  const file = path.join(LEGACY, rel);
  const dir = path.dirname(file);
  const html = fs.readFileSync(file, 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
    const p = path.resolve(dir, src);
    return fs.existsSync(p) ? '<script>' + fs.readFileSync(p, 'utf8') + '</script>' : m;
  });
  const dom = new JSDOM(html, { url: 'http://localhost/' + rel, runScripts: 'dangerously', beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error('x')); w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  const root = dom.window.document.querySelector(sel);
  root.querySelectorAll('script, style, .top-nav, #order-action-bar, .oab-source, .skip-link').forEach((e) => e.remove());
  return flat(root);
}

function words(s) { return s.split(' '); }
const BLOCKS = 'div,p,li,ul,ol,h1,h2,h3,h4,h5,h6,tr,td,th,table,tbody,thead,section,header,footer,main,form,details,summary,label,br,option,select,fieldset,legend,dt,dd,dl,button,input';
function flat(root) {
  root.querySelectorAll(BLOCKS).forEach((el) => { el.before(' '); el.after(' '); });
  root.querySelectorAll('input, select option:not(:checked)').forEach((el) => el.remove());
  return root.textContent.replace(/\s+/g, ' ').trim();
}

test('fidelity', async () => {
  const out = [];
  for (const spec of PAGES) {
    const [rel, sel = '.container'] = spec.split('@');
    const a = legacyText(rel, sel);
    const w = await load(rel);
    const root = w.document.querySelector(sel);
    const clone = root.cloneNode(true);
    clone.querySelectorAll('script, style, .top-nav, #order-action-bar').forEach((e) => e.remove());
    const b = flat(clone);
    // word-level diff (LCS on words)
    const A = words(a); const B = words(b);
    const n = A.length; const m = B.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    let i = 0; let j = 0; const diffs = [];
    while (i < n && j < m) {
      if (A[i] === B[j]) { i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { diffs.push('- ' + A[i++]); } else { diffs.push('+ ' + B[j++]); }
    }
    while (i < n) diffs.push('- ' + A[i++]);
    while (j < m) diffs.push('+ ' + B[j++]);
    out.push(`### ${rel} (${A.length} vs ${B.length} words, ${diffs.length} diffs)\n` + diffs.slice(0, 80).join('\n'));
  }
  fs.writeFileSync(process.env.OUT, out.join('\n\n'));
  await unload();
}, 120000);
