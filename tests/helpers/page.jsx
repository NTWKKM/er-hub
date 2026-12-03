/**
 * Page harness for DOM tests: renders a React page (by its route or its legacy .html path)
 * in the test file's jsdom and returns `window`, so legacy assertions keep working.
 * Test files that use it start with: // @vitest-environment jsdom
 */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router';
import { ROUTES } from '../../src/route-table.js';
import { PAGE_LOADERS } from '../../src/pages/loaders.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root = null;
let host = null;

export function routeOf(relPath) {
  if (relPath.startsWith('/')) return relPath;
  const r = ROUTES.find((x) => x.legacy === relPath);
  if (!r) throw new Error('No route for ' + relPath);
  return r.path;
}

export const $ = (w, id) => w.document.getElementById(id);
export const text = (w, id) => $(w, id).textContent.replace(/\s+/g, ' ').trim();
export const sheet = (w) => (w.document.querySelector('#print-area, .print-area') || w.document.body).textContent.replace(/\s+/g, ' ');

function prepareWindow(w, storage) {
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.confirm = () => true;
  w.alert = () => {};
  w.open = () => null;
  w.fetch = () => Promise.reject(new Error('offline'));
  w.matchMedia = w.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  w.localStorage.clear();
  w.sessionStorage.clear();
  Object.entries(storage).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.copied = '';
  Object.defineProperty(w.navigator, 'clipboard', { configurable: true, writable: true, value: { writeText: (t) => { w.copied = t; return Promise.resolve(); } } });
  w.prints = [];
  w.print = () => w.prints.push(sheet(w));
  if (!('innerText' in w.HTMLElement.prototype) || !Object.getOwnPropertyDescriptor(w.HTMLElement.prototype, 'innerText')?.get) {
    Object.defineProperty(w.HTMLElement.prototype, 'innerText', {
      configurable: true,
      get() { return this.textContent; },
      set(v) { this.textContent = v; },
    });
  }
}

export async function unload() {
  if (root) {
    const r = root;
    root = null;
    await act(async () => r.unmount());
  }
  if (host) { host.remove(); host = null; }
  document.body.className = '';
}

export async function load(relPath, { search = '', storage = {} } = {}) {
  await unload();
  const w = window;
  prepareWindow(w, storage);
  const path = routeOf(relPath);
  const loader = PAGE_LOADERS[path];
  if (!loader) throw new Error('No page loader for ' + path);
  const { default: Page } = await loader();
  host = document.createElement('div');
  host.id = 'root';
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path + search]}>
        <Routes><Route path={path} element={<Page />} /></Routes>
      </MemoryRouter>,
    );
  });
  // Let mount effects (timers of 0 ms) run.
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return w;
}

const valueSetter = (el) => {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype
    : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  return Object.getOwnPropertyDescriptor(proto, 'value').set;
};

export function setValue(el, value) {
  act(() => {
    valueSetter(el).call(el, String(value));
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

export function set(w, id, value) {
  const el = $(w, id);
  if (!el) throw new Error('No element #' + id);
  setValue(el, value);
}

export function setAll(w, values) { Object.entries(values).forEach(([id, v]) => set(w, id, v)); }

export function click(el) {
  act(() => { el.click(); });
}

export function check(el, on = true) {
  if (el.checked !== on) click(el);
}

export function pick(w, name, value) {
  const el = [...w.document.querySelectorAll(`input[name="${name}"]`)].find((r) => r.value === value);
  if (!el) throw new Error(`No radio ${name}=${value}`);
  click(el);
}

export async function flush(ms = 0) {
  await act(async () => { await new Promise((r) => setTimeout(r, ms)); });
}

export function submit(w, id) {
  act(() => { $(w, id).dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); });
}

/**
 * Synchronous load for suites written against the static pages' synchronous JSDOM loads:
 * the page component is imported by the test, so rendering needs no await.
 */
export function loadSync(Page, relPath, { search = '', storage = {} } = {}) {
  if (root) { const r = root; root = null; act(() => r.unmount()); }
  if (host) { host.remove(); host = null; }
  document.body.className = '';
  const w = window;
  prepareWindow(w, storage);
  const path = routeOf(relPath);
  host = document.createElement('div');
  host.id = 'root';
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root.render(
      <MemoryRouter initialEntries={[path + search]}>
        <Routes><Route path={path} element={<Page />} /></Routes>
      </MemoryRouter>,
    );
  });
  return w;
}

/** The rendered page as HTML text, entities decoded (for suites that searched the page source). */
export function renderedHtml(w) {
  return w.document.documentElement.outerHTML.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
}
