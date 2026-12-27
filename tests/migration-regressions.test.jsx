// @vitest-environment jsdom
/**
 * Regression suite for React migration review findings:
 * ResusTimer hash-link guard, NSTEMI/Antivenom live validation focus & clear,
 * RSI Checklist Sedation route, NSTEMI V2 blank print & Clear, Heparin titration clear,
 * ER NOTE expired-draft form reset, TopBar VersionSwitch guard, and rt-PA print-guard CSS.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set, click, flush } from './helpers/page.jsx';
import { parseTitle, splitTitle } from '../src/components/TopBar.jsx';

afterAll(unload);

describe('ResusTimer hash-anchor guard', () => {
  test('clicking ดูข้อบ่งชี้ prevents default hash navigation and opens the drug guide drawer', async () => {
    const w = await load('tools/resus-timer.html');
    const link = w.document.querySelector('a[href="#drug-guide-drawer"]');
    assert.ok(link);
    const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true });
    act(() => { link.dispatchEvent(ev); });
    assert.equal(ev.defaultPrevented, true, 'must prevent HashRouter from navigating to #drug-guide-drawer');
    assert.ok($(w, 'drug-guide-drawer').querySelector('.drawer-body').classList.contains('open'));
  });
});

describe('NSTEMI V1 & Antivenom V1 non-stealing live validation', () => {
  test('NSTEMI V1 does not steal focus from #age when #weight is out of range, and clears error when emptied', async () => {
    const w = await load('orders/nstemi.html');
    set(w, 'weight', '5');
    await flush(10);
    assert.ok($(w, 'weight').classList.contains('field-error'));

    $(w, 'age').focus();
    set(w, 'age', '65');
    await flush(10);
    assert.equal(w.document.activeElement, $(w, 'age'), 'typing in age must not yank focus back to weight');

    set(w, 'weight', '');
    await flush(10);
    assert.equal($(w, 'weight').classList.contains('field-error'), false, 'clearing weight clears the error');
  });

  test('Antivenom V1 does not steal focus from #age when #weight is out of range, and clears error when emptied', async () => {
    const w = await load('orders/antivenom.html');
    set(w, 'weight', '5');
    await flush(10);
    assert.ok($(w, 'weight').classList.contains('field-error'));

    $(w, 'age').focus();
    set(w, 'age', '40');
    await flush(10);
    assert.equal(w.document.activeElement, $(w, 'age'));

    set(w, 'weight', '');
    await flush(10);
    assert.equal($(w, 'weight').classList.contains('field-error'), false);
  });
});

describe('RSI Checklist Sedation link', () => {
  test('links to hash route #/orders/sedation instead of ../orders/sedation.html', async () => {
    const w = await load('tools/rsi-checklist.html');
    const link = [...w.document.querySelectorAll('a')].find((a) => /Sedation Order/i.test(a.textContent));
    assert.ok(link);
    assert.equal(link.getAttribute('href'), '#/orders/sedation');
  });
});

describe('NSTEMI V2 blank print & Clear', () => {
  test('?print-blank-direct=true triggers blank print on NSTEMI V2', async () => {
    const w = await load('orders/nstemi-v2.html', { search: '?print-blank-direct=true' });
    await flush(80);
    assert.equal(w.prints.length, 1);
  });

  test('Clear resets NSTEMI V2 sheet to blank template (no default Killip Class I)', async () => {
    const w = await load('orders/nstemi-v2.html');
    set(w, 'hn', '123456');
    set(w, 'weight', '70');
    click($(w, 'oab-clear'));
    assert.match(text(w, 'p-killip'), /\.\.\./);
    assert.doesNotMatch(text(w, 'p-killip'), /Class I/);
  });
});

describe('Heparin Clear', () => {
  test('Clear resets aPTT titration inputs as well as initial dosing fields', async () => {
    const w = await load('orders/heparin.html');
    set(w, 'aptt-ratio', '2.5');
    set(w, 'current-rate-ml', '12');
    click($(w, 'oab-clear'));
    assert.equal($(w, 'aptt-ratio').value, '');
    assert.equal($(w, 'current-rate-ml').value, '');
  });
});

describe('ER NOTE expired draft DOM reset', () => {
  test('visibilitychange after 24 h expiry clears #ernote-hn from the open form', async () => {
    const w = await load('tools/er-note/general-er-note.html');
    set(w, 'ernote-hn', '7771234');
    const id = w.ErNote.getCurrentDraftId();
    assert.ok(id);

    const reg = JSON.parse(w.localStorage.getItem('ernote-registry'));
    reg.drafts[0].updatedAt = Date.now() - (25 * 60 * 60 * 1000);
    w.localStorage.setItem('ernote-registry', JSON.stringify(reg));

    Object.defineProperty(w.document, 'visibilityState', { value: 'visible', configurable: true });
    act(() => { w.document.dispatchEvent(new w.Event('visibilitychange')); });

    assert.equal($(w, 'ernote-hn').value, '', 'expired patient HN must be wiped from the visible form');
    assert.equal(w.ErNote.getCurrentDraftId(), null);
  });
});

describe('TopBar & VersionSwitch', () => {
  test('parseTitle and splitTitle format guideline titles cleanly', () => {
    assert.equal(parseTitle('STEMI Standing Order — MNRH-ED | Version 2.1').titleShort, 'STEMI V2.1');
    assert.deepEqual(splitTitle('NSTEMI Standing Order — MNRH-ED Guideline: ESC 2023 | V2'), {
      name: 'NSTEMI Standing Order',
      detail: 'ESC 2023, V2',
    });
  });

  test('switching V1 to V2 after entering data asks window.confirm and stays if declined', async () => {
    const w = await load('orders/nstemi.html');
    set(w, 'hn', '111222');
    let prompted = false;
    w.confirm = () => { prompted = true; return false; };
    const v2Link = w.document.querySelector('.nav-switch-link[data-ver="v2"]');
    assert.ok(v2Link);
    click(v2Link);
    assert.equal(prompted, true, 'must prompt before discarding entered patient data');
    assert.equal($(w, 'hn').value, '111222');
  });
});

describe('rt-PA print-guard CSS', () => {
  test('mounted stylesheets hide #print-area / .stroke-page under @media print when incomplete or unauthorized', async () => {
    const w = await load('orders/rtpa-v2.html');
    const css = [...w.document.querySelectorAll('style[data-page-style]')].map((st) => st.textContent).join('\n');
    assert.match(css, /@media print[\s\S]*is-order-incomplete[\s\S]*display:\s*none/);
    assert.match(css, /@media print[\s\S]*is-print-unauthorized[\s\S]*display:\s*none/);
  });
});

describe('Electrolyte Hub module tabs', () => {
  test('each tab button shows its own panel and marks itself selected', async () => {
    const w = await load('tools/electrolyte-hub.html');
    const ids = ['sodium', 'potassium', 'acidosis', 'minerals', 'gaps', 'workup'];
    for (const id of ids) {
      click($(w, 'tab-btn-' + id));
      await flush();
      ids.forEach((other) => {
        const on = other === id;
        assert.equal($(w, 'tab-' + other).classList.contains('active'), on, `panel ${other} when ${id} chosen`);
        assert.equal($(w, 'tab-btn-' + other).getAttribute('aria-selected'), on ? 'true' : 'false');
      });
    }
  });
});

describe('Score Hub same-score bands', () => {
  test('pressing NEWS2 RR ≤ 8 highlights that band only, not ≥ 25 (also +3)', async () => {
    const w = await load('tools/score-hub.html');
    const btns = [...w.document.querySelectorAll('.choice-btn[data-field="news-rr"][data-val="3"]')];
    assert.equal(btns.length, 2);
    click(btns[0]);
    await flush();
    assert.ok(btns[0].classList.contains('selected'));
    assert.ok(!btns[1].classList.contains('selected'));
    assert.equal($(w, 'news-rr').value, '3');
    click(btns[1]);
    await flush();
    assert.ok(!btns[0].classList.contains('selected'));
    assert.ok(btns[1].classList.contains('selected'));
  });
});

describe('Electrolyte Hub print timestamp', () => {
  test('the worksheet time is in the DOM when the print dialog opens', async () => {
    const w = await load('tools/electrolyte-hub.html');
    let atPrint = null;
    w.print = () => { atPrint = $(w, 'p-time-disp').textContent; };
    click($(w, 'btn-print'));
    assert.ok(atPrint && atPrint !== '--', `printed time was ${atPrint}`);
  });
});

describe('Electrolyte Hub invalid K⁺ / Mg²⁺', () => {
  test('K⁺ 0 and Mg²⁺ −1 keep the page up and order nothing', async () => {
    const { computeElectrolyteView, INITIAL_ELECTROLYTE_FIELDS: base } = await import('../src/pages/tools/electrolyteHubModel.js');
    const k0 = computeElectrolyteView({ ...base, k: '0' });
    assert.equal(k0.kInvalid, true);
    assert.doesNotMatch(k0.printOrdersHtml, /KCl \d/);
    assert.match(k0.kAlertHtml, /NOT CALCULATED/);
    const mgNeg = computeElectrolyteView({ ...base, mg: '-1' });
    assert.doesNotMatch(mgNeg.printOrdersHtml, /Magnesium:/);
    assert.match(mgNeg.mgDesc, /not valid/);
    // a real low K⁺ still gets its KCl order
    assert.match(computeElectrolyteView({ ...base, k: '3.0' }).printOrdersHtml, /KCl \d/);
  });
});

describe('Electrolyte Hub collapsed flowsheet summary chips', () => {
  test('includes ethanol, urine pH, urine creatinine, urine urea, and urine urate', async () => {
    const w = await load('tools/electrolyte-hub.html');
    set(w, 'fs-ethanol', '120');
    set(w, 'fs-u-ph', '6.0');
    set(w, 'fs-u-cr', '100');
    set(w, 'fs-u-urea', '800');
    set(w, 'fs-u-urate', '35');
    if ($(w, 'btn-toggle-flowsheet').getAttribute('aria-expanded') === 'true') {
      click($(w, 'btn-toggle-flowsheet'));
    }
    const strip = w.document.querySelector('.flowsheet-collapsed-strip')?.textContent || '';
    for (const expected of ['Ethanol120', 'U_pH6.0', 'U_Cr100', 'U_Urea800', 'U_Urate35']) {
      assert.ok(strip.includes(expected), `missing chip ${expected} in "${strip}"`);
    }
    assert.ok(!strip.includes('ยังไม่ได้กรอกผล Lab'));
  });
});

describe('Electrolyte Hub wizard confirmation', () => {
  test('confirming unchanged Calcium wizard defaults unlocks the print workup diagnosis', async () => {
    const w = await load('tools/electrolyte-hub.html');
    set(w, 'fs-total-ca', '11.2');
    const workupText = () => w.document.querySelector('#p-workup-disp')?.textContent || w.document.querySelector('#print-worksheet-area')?.textContent || '';
    assert.match(workupText(), /Complete Diagnostic Work-up tab/);
    const confirmBtn = $(w, 'btn-confirm-w-ca');
    assert.equal(confirmBtn.getAttribute('aria-pressed'), 'false');
    click(confirmBtn);
    assert.equal(confirmBtn.getAttribute('aria-pressed'), 'true');
    assert.doesNotMatch(workupText(), /Complete Diagnostic Work-up tab \(confirm PTH/);
  });
});

describe('NIHSS sticky header CSS guards', () => {
  test('V1 and V2 keep pinned first header above siblings and match sticky inset to scroll container', async () => {
    const fs = await import('node:fs');
    const v1 = fs.readFileSync('src/pages/tools/nihss-v1.css', 'utf8');
    const v2 = fs.readFileSync('src/pages/tools/nihss-v2.css', 'utf8');
    for (const [name, css] of [['v1', v1], ['v2', v2]]) {
      assert.match(css, /\.sheet\s*\{[\s\S]*?overflow:\s*auto;[\s\S]*?max-height:\s*calc\(100dvh/, `${name}: phone .sheet bounds vertical height so sticky thead stays visible`);
      assert.match(css, /\.sheet thead th \{ top: 0; \}/, `${name}: phone header uses container-relative top: 0`);
      assert.match(css, /\.sheet thead th:first-child:not\(\[colspan\]\) \{ z-index: 6;/, `${name}: pinned header z-index above siblings`);
    }
    assert.match(v2, /\.sheet,\s*\.table-container \{ overflow: clip; \}/, 'v2: desktop avoids scroll container above sticky thead');
    assert.match(v2, /\.table-container \{ overflow-x: visible; \}/, 'v2: phone scrolls solely inside .sheet');
  });
});
