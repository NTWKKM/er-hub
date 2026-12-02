/**
 * Page harness for DOM tests: loads a page with its local scripts inlined and runs it in jsdom.
 */
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { after } = require('node:test');

const opened = [];
after(() => opened.forEach(w => w.close())); // running timers would keep the test process alive

function load(relPath, { search = '', storage = {} } = {}) {
    const filePath = path.join(__dirname, '..', '..', relPath);
    const dir = path.dirname(filePath);
    const html = fs.readFileSync(filePath, 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
        const p = path.resolve(dir, src);
        return fs.existsSync(p) ? '<script>' + fs.readFileSync(p, 'utf8') + '</script>' : m;
    });
    const dom = new JSDOM(html, {
        url: 'http://localhost/' + relPath + search,
        runScripts: 'dangerously',
        beforeParse(w) {
            w.scrollTo = () => {};
            w.HTMLElement.prototype.scrollIntoView = () => {};
            w.confirm = () => true;
            w.alert = () => {};
            w.fetch = () => Promise.reject(new Error('offline'));
            Object.entries(storage).forEach(([k, v]) => w.localStorage.setItem(k, v));
            w.copied = '';
            Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: t => { w.copied = t; return Promise.resolve(); } } });
            w.prints = [];
            w.print = () => w.prints.push(sheet(w));
            // jsdom has no innerText; the TB page writes results through it
            Object.defineProperty(w.HTMLElement.prototype, 'innerText', {
                configurable: true,
                get() { return this.textContent; },
                set(v) { this.textContent = v; }
            });
        }
    });
    opened.push(dom.window);
    return new Promise(resolve => dom.window.addEventListener('load', () => resolve(dom.window)));
}

const $ = (w, id) => w.document.getElementById(id);
const text = (w, id) => $(w, id).textContent.replace(/\s+/g, ' ').trim();
const sheet = w => (w.document.querySelector('#print-area, .print-area') || w.document.body).textContent.replace(/\s+/g, ' ');

function set(w, id, value) {
    const el = $(w, id);
    el.value = String(value);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
}
function setAll(w, values) { Object.entries(values).forEach(([id, v]) => set(w, id, v)); }
function pick(w, name, value) {
    [...w.document.querySelectorAll(`input[name="${name}"]`)].find(r => r.value === value).click();
}

module.exports = { load, $, text, sheet, set, setAll, pick };
