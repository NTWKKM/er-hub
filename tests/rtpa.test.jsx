// @vitest-environment jsdom
/**
 * rt-PA Stroke FAST TRACK V1 and V2 (ADR-41): live order, print guards, unusual-weight
 * confirmation, IME-safe Enter, blank sheets, and the V2 TNK wording.
 */
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set, click, submit, flush } from './helpers/page.jsx';

afterAll(unload);

const PAGES = ['orders/rtpa.html', 'orders/rtpa-v2.html'];
const rc = (w) => $(w, 'results-container');
const pickRegimen = (w, value) => {
  const btn = w.document.querySelector(`.dose-button[data-dose="${value}"]`);
  if (btn) click(btn);
  else click(w.document.querySelector(`input[name="dose-radio"][value="${value}"]`));
};
const fire = (w, el, ev) => { act(() => { el.dispatchEvent(ev); }); return ev; };

describe('rt-PA V1 and V2 order', () => {
  test('Page 1 re-syncs on every input and locks printing while incomplete', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      assert.ok(rc(w).classList.contains('is-order-incomplete'), `${page}: empty form starts incomplete`);
      assert.ok($(w, 'oab-print').disabled, `${page}: Print order disabled while incomplete`);
      assert.equal(text(w, 'oab-status'), 'Enter HN and weight to print');
      set(w, 'hn', '1122334');
      set(w, 'weight', '65');
      assert.ok(!rc(w).classList.contains('is-order-incomplete'), `${page}: HN + weight completes the order`);
      assert.ok(!$(w, 'oab-print').disabled);
      assert.equal(text(w, 'result-weight'), '65.00');
      assert.equal(text(w, 'total-dose'), '58.50');
      set(w, 'weight', '70');
      assert.equal(text(w, 'total-dose'), '63.00', `${page}: weight change re-syncs`);
      set(w, 'hn', '9999999');
      assert.equal(text(w, 'result-hn'), '9999999');
      w.document.querySelectorAll('.sync-patient-hn').forEach((n) => assert.equal(n.textContent, '9999999'));
      click($(w, 'use-current-time'));
      assert.ok(text(w, 'order-date').includes('_____/_____/_________'), `${page}: unticked time blanks the date`);
      pickRegimen(w, '0.6');
      assert.equal(text(w, 'total-dose'), '42.00', `${page}: regimen switch re-syncs`);
      set(w, 'weight', '300');
      assert.ok(rc(w).classList.contains('is-order-incomplete'), `${page}: out-of-range weight locks printing`);
      assert.equal(text(w, 'total-dose'), '...');
    }
  });

  test('unusual weight opens native <dialog> (Cancel focused); Ctrl+P stays blocked until confirmed', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      const dlg = () => $(w, 'weight-confirm-dialog');
      set(w, 'hn', '5550001');
      set(w, 'weight', '160');
      assert.ok(rc(w).classList.contains('is-print-unauthorized'), `${page}: > 150 kg starts unauthorized`);
      click($(w, 'oab-print'));
      assert.ok(dlg().hasAttribute('open'), `${page}: dialog opens for > 150 kg`);
      assert.equal(w.document.activeElement, $(w, 'weight-confirm-cancel'), `${page}: safe Cancel receives focus`);
      assert.match(text(w, 'weight-confirm-desc'), /lbs/);
      click($(w, 'weight-confirm-cancel'));
      assert.ok(!dlg().hasAttribute('open'), `${page}: cancel closes dialog`);
      assert.equal(w.prints.length, 0, `${page}: declined confirmation never prints`);
      assert.ok(rc(w).classList.contains('is-print-unauthorized'));
      click($(w, 'oab-print'));
      click($(w, 'weight-confirm-accept'));
      assert.ok(!dlg().hasAttribute('open'), `${page}: accept closes dialog`);
      assert.equal(w.prints.length, 1, `${page}: confirmed unusual weight prints`);
      assert.ok(!rc(w).classList.contains('is-print-unauthorized'));
      set(w, 'weight', '30');
      assert.ok(rc(w).classList.contains('is-print-unauthorized'), `${page}: < 35 kg needs a fresh confirmation`);
      click($(w, 'oab-print'));
      assert.match(text(w, 'weight-confirm-desc'), /< 35 kg/);
      click($(w, 'weight-confirm-accept'));
      assert.equal(w.prints.length, 2);
    }
  });

  test('a confirmed unusual weight reprints without asking until HN, weight or regimen changes', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      const dlg = () => $(w, 'weight-confirm-dialog');
      set(w, 'hn', '5550002');
      set(w, 'weight', '15');
      click($(w, 'oab-print'));
      assert.ok(dlg().hasAttribute('open'));
      click($(w, 'weight-confirm-accept'));
      assert.equal(w.prints.length, 1);
      click($(w, 'oab-print'));
      assert.ok(!dlg().hasAttribute('open'), `${page}: same HN + weight + regimen reprints without asking`);
      assert.equal(w.prints.length, 2);
      set(w, 'hn', '5550003');
      click($(w, 'oab-print'));
      assert.ok(dlg().hasAttribute('open'), `${page}: a new HN asks again`);
      click($(w, 'weight-confirm-accept'));
      assert.equal(w.prints.length, 3);
      set(w, 'weight', '9.99');
      click($(w, 'oab-print'));
      assert.equal(w.prints.length, 3, `${page}: 9.99 kg never prints`);
    }
  });

  test('Zero-PHI HN guard quarantines Thai names and spaces from preview/print and locks Print', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      assert.equal($(w, 'hn').maxLength, 20, `${page}: maxLength=20`);
      set(w, 'weight', '70');
      set(w, 'hn', 'สมชาย ใจดี');
      act(() => { $(w, 'hn').dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
      assert.equal($(w, 'hn').getAttribute('aria-invalid'), 'true');
      assert.ok($(w, 'oab-print').disabled, `${page}: invalid HN locks Print`);
      assert.ok(rc(w).classList.contains('is-order-incomplete'));
      assert.equal(text(w, 'result-hn'), '...');
      w.document.querySelectorAll('.sync-patient-hn').forEach((n) => assert.equal(n.textContent, '........'));
      assert.doesNotMatch(text(w, 'sticker-hn-text'), /สมชาย/);
      assert.doesNotMatch(w.document.querySelector('.preview-readiness-bar').textContent, /สมชาย/);
      set(w, 'hn', '6700999');
      assert.equal($(w, 'hn').getAttribute('aria-invalid'), 'false');
      assert.ok(!$(w, 'oab-print').disabled);
      assert.equal(text(w, 'result-hn'), '6700999');
    }
  });

  test('IME: a composing Enter keeps its default action and does not print', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      set(w, 'hn', '5550004');
      set(w, 'weight', '70');
      const composing = fire(w, $(w, 'hn'), new w.KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }));
      assert.equal(composing.defaultPrevented, false);
      assert.equal(w.prints.length, 0);
      const plain = fire(w, $(w, 'hn'), new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      assert.equal(plain.defaultPrevented, true);
      assert.equal(w.prints.length, 1, `${page}: plain Enter prints`);
    }
  });

  test('guard warnings and Pages 2–4 sit inside the results container; preview starts collapsed', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      ['stroke-page-1', 'stroke-page-2', 'stroke-page-3', 'print-incomplete-warning', 'print-unconfirmed-warning']
        .forEach((id) => assert.ok(rc(w).contains($(w, id)), `${page}: #${id}`));
      assert.equal(w.document.querySelectorAll('.stroke-page-logo-slot img.stroke-print-logo').length, 3);
      assert.equal($(w, 'preview-toggle-btn').getAttribute('aria-expanded'), 'false');
      click($(w, 'preview-toggle-btn'));
      assert.ok(!rc(w).classList.contains('is-preview-collapsed'));
    }
  });

  test('Clear purges the patient from every page and closes any open confirmation dialog', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      set(w, 'hn', '7777777');
      set(w, 'weight', '160');
      click($(w, 'oab-print'));
      assert.ok($(w, 'weight-confirm-dialog').hasAttribute('open'));
      click($(w, 'oab-clear'));
      assert.ok(!$(w, 'weight-confirm-dialog').hasAttribute('open'), `${page}: Clear closes dialog`);
      assert.equal($(w, 'hn').value, '');
      assert.equal(text(w, 'result-hn'), '...');
      assert.equal(text(w, 'total-dose'), '...');
      w.document.querySelectorAll('.sync-patient-hn').forEach((n) => assert.equal(n.textContent, '........'));
      assert.doesNotMatch(text(w, 'sticker-hn-text'), /7777777/);
    }
  });

  test('Blank order carries no patient value or dose, and the order returns after printing', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      set(w, 'hn', '8888888');
      set(w, 'weight', '72');
      click($(w, 'print-blank-btn'));
      assert.equal(w.prints.length, 1);
      assert.doesNotMatch(w.prints[0], /8888888|64\.80|72\.00/);
      assert.ok(rc(w).classList.contains('is-blank-print'));
      act(() => { w.dispatchEvent(new w.Event('afterprint')); });
      assert.equal(text(w, 'result-hn'), '8888888');
    }
  });

  test('V1 dose buttons: radiogroup with roving tabindex and arrow keys', async () => {
    const w = await load('orders/rtpa.html');
    const btns = [...w.document.querySelectorAll('.dose-button')];
    assert.equal(w.document.querySelector('.button-dose-group').getAttribute('role'), 'radiogroup');
    assert.deepEqual(btns.map((b) => b.getAttribute('aria-checked')), ['true', 'false']);
    assert.deepEqual(btns.map((b) => b.tabIndex), [0, -1]);
    fire(w, w.document.querySelector('.button-dose-group'), new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    const after = [...w.document.querySelectorAll('.dose-button')];
    assert.deepEqual(after.map((b) => b.getAttribute('aria-checked')), ['false', 'true']);
    assert.equal(w.document.activeElement, after[1]);
  });
});

describe('rt-PA V2 regimens and wording', () => {
  test('default alteplase 0.9 HUD', async () => {
    const w = await load('orders/rtpa-v2.html');
    set(w, 'weight', '60');
    assert.equal(text(w, 'hud-total-dose'), '54.00');
    assert.equal(text(w, 'hud-push-dose'), '5.4');
    assert.equal(text(w, 'hud-drip-dose'), '48.60');
    assert.equal(text(w, 'hud-regimen-badge'), '0.9 mg/kg');
    assert.equal(text(w, 'hud-push-title'), 'Push (10%)');
    assert.equal($(w, 'hud-metric-drip').classList.contains('disabled'), false);
  });
  test('TNK: single bolus HUD and printed order by weight band', async () => {
    const w = await load('orders/rtpa-v2.html');
    set(w, 'weight', '60');
    pickRegimen(w, 'tnk');
    assert.equal(text(w, 'hud-total-dose'), '17.5');
    assert.equal(text(w, 'hud-total-unit'), 'mg (3.5 mL)');
    assert.equal(text(w, 'hud-drip-dose'), '—');
    assert.equal(text(w, 'hud-push-title'), 'Push (Single Bolus)');
    assert.equal($(w, 'hud-metric-drip').getAttribute('aria-disabled'), 'true');
    set(w, 'hn', '123456');
    set(w, 'weight', '70');
    submit(w, 'rtpa-form');
    assert.ok(text(w, 'print-drug-header').includes('Tenecteplase'));
    assert.ok(text(w, 'print-drug-details').includes('20.0'));
    assert.ok(text(w, 'print-drug-details').includes('4.0'));
    assert.ok($(w, 'print-drug-details').innerHTML.includes('<li><u>ไม่ต้องต่อ IV drip</u></li>'));
  });
  test('switching regimens back and forth re-renders the order', async () => {
    const w = await load('orders/rtpa-v2.html');
    set(w, 'hn', '333444');
    set(w, 'weight', '60');
    for (const [r, header, total, push] of [['tnk', 'Tenecteplase', '17.5', 'Push (Single Bolus)'], ['0.9', 'Alteplase', '54.00', 'Push (10%)'], ['0.6', '0.6', '36.00', 'Push (15%)'], ['tnk', 'Tenecteplase', '17.5', 'Push (Single Bolus)']]) {
      pickRegimen(w, r);
      assert.equal(text(w, 'hud-push-title'), push);
      assert.ok(text(w, 'print-drug-header').includes(header), r);
      assert.ok(text(w, 'print-drug-details').includes(total), r);
    }
  });
  test('Page 4 and Page 1 name the agent, live and blank', async () => {
    const w = await load('orders/rtpa-v2.html');
    const page1 = () => {
      const copy = w.document.querySelector('#print-area .order-grid-5col').cloneNode(true);
      copy.querySelectorAll('#print-med-container, #result-hn, #result-weight, #order-date, #order-date-cont').forEach((el) => el.remove());
      return copy.textContent;
    };
    const alteplaseText = page1();
    assert.match(alteplaseText, /ปากบวม เพื่อพิจารณา stop rt-PA/);
    assert.match(alteplaseText, /Record BP ระหว่างให้ rt-PA/);
    const tnkText = alteplaseText.replace(' เพื่อพิจารณา stop rt-PA', '').replace('Record BP ระหว่างให้ rt-PA', 'Record BP หลังให้ TNK').replaceAll('rt-PA', 'TNK');
    assert.equal(text(w, 'p4-lab-action'), 'หยุด rt-PA ทันที');
    assert.equal(text(w, 'p4-exam-drug'), 'rt-PA infusion');
    pickRegimen(w, 'tnk');
    assert.equal(page1(), tnkText);
    assert.equal(text(w, 'p4-lab-action'), 'notify แพทย์ทันที');
    assert.equal(text(w, 'p4-exam-drug'), 'TNK bolus');
    click($(w, 'print-blank-btn'));
    assert.equal(page1(), tnkText, 'blank TNK sheet names TNK');
    assert.equal(text(w, 'p4-exam-drug'), 'TNK bolus');
    pickRegimen(w, '0.6');
    assert.equal(page1(), alteplaseText);
    pickRegimen(w, 'tnk');
    click($(w, 'oab-clear'));
    assert.equal(page1(), alteplaseText, 'Clear returns to alteplase');
  });
});

describe('rt-PA packet wording (rendered)', () => {
  const sheetText = (w) => w.document.getElementById('results-container').textContent.replace(/\s+/g, ' ');
  test('clinical wording, BP boundaries, Nicardipine and DTX lines', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      const t = sheetText(w);
      ['110mmg', 'bacteria endocarditis', 'intracranial of intraspinal surgery', 'direct factor a inhibitor', 'Lumber puncture', 'Maharat NakhonRatchasima', 'keep 80 – 180 mg%']
        .forEach((bad) => assert.ok(!t.includes(bad), `${page}: ${bad}`));
      ['110 mmHg', 'infective (bacterial) endocarditis', 'Intracranial or intraspinal surgery', 'direct factor Xa inhibitor', 'Arterial puncture at a non-compressible site', 'Maharat Nakhon Ratchasima Hospital',
        'titrate ทีละ 10 ml/hr ทุก 5-15 min (max 75 ml/hr หรือ 15 mg/hr)', 'Serial DTX q 6 hr keep 140 – 180 mg/dL (treat hypoglycemia < 60 mg/dL promptly)',
        'Timeline and Pre-evaluation Protocol for IV rt-PA', 'SBP < 185 and DBP < 110 mmHg before IVT']
        .forEach((good) => assert.ok(t.includes(good), `${page}: ${good}`));
      assert.ok(!/SBP\s*>=?\s*180/.test(t) && !/DBP\s*>=?\s*105/.test(t), `${page}: post-lysis trigger uses ≥`);
      assert.match(t, /SBP ≥ 180 or DBP ≥ 105 mmHg notify/);
      assert.match(t, /SBP ≥ 180 mmHg or DBP ≥ 105 mmHg ให้ Notify/);
      assert.match(t, /SBP ≥ 185 or DBP ≥ 110 mmHg notify/);
      const items = [...w.document.querySelectorAll('#print-area .order-list > li')].filter((el) => el.textContent.startsWith('Record BP ระหว่างให้ rt-PA'));
      assert.equal(items.length, 1);
      assert.ok(items[0].querySelector(':scope > ul'));
    }
  });
  test('Page 2 follows AHA/ASA 2026 Table 8 and is identical on V1 and V2', async () => {
    const sections = [];
    for (const page of PAGES) {
      const w = await load(page);
      const p = $(w, 'stroke-page-1');
      sections.push({
        lists: [...p.querySelectorAll('ul.stroke-checklist')].map((ul) => [...ul.children].map((li) => li.textContent.replace(/^YN/, ''))),
        titles: [...p.querySelectorAll('.stroke-section-title')].map((x) => x.textContent),
      });
    }
    assert.deepEqual(sections[0], sections[1]);
    assert.equal(sections[0].lists.map((l) => l.length).join(','), '7,10,19');
  });
  test('Blank NIHSS popup blocker announces fallback without alert()', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      set(w, 'hn', '1234567');
      set(w, 'weight', '70');
      const origOpen = w.open;
      w.open = () => null;
      try {
        click($(w, 'print-nihss-blank-btn'));
        assert.match(text(w, 'oab-status'), /บล็อกหน้าต่างป๊อปอัป/);
      } finally {
        w.open = origOpen;
      }
    }
  });
  test('correcting an invalid weight clears stale announcement from ActionBar', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      const live = () => w.document.querySelector('[aria-live="polite"].visually-hidden')?.textContent || '';
      set(w, 'hn', '1234567');
      set(w, 'weight', '5');
      act(() => { w.document.getElementById('weight').dispatchEvent(new w.FocusEvent('focusout', { bubbles: true })); });
      // Editing HN while weight is invalid must NOT cancel the pending weight error announcement.
      set(w, 'hn', '1234568');
      await flush(500);
      assert.match(live(), /กรุณากรอกน้ำหนักให้ถูกต้อง/);
      assert.equal(text(w, 'oab-status'), 'Enter HN and weight to print');
      set(w, 'weight', '75');
      assert.equal(live(), '');
      assert.equal(text(w, 'oab-status'), '');
    }
  });
  test('V2 rescue tips adapt wording when TNK is selected', async () => {
    const w = await load('orders/rtpa-v2.html');
    const pop = $(w, 'rescue-tips-pop');
    assert.match(pop.textContent, /หยุดยา alteplase ที่ยังหยดอยู่ทันที/);
    pickRegimen(w, 'tnk');
    assert.match(pop.textContent, /ไม่มีขวดยาหยดต่อเนื่องให้หยุด/);
    assert.match(pop.textContent, /งด ACE inhibitor \(หลังได้รับ Tenecteplase\)/);
  });
  test('readiness bar sits outside #results-container and reflects completion', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      const bar = w.document.querySelector('.preview-readiness-bar');
      assert.ok(bar, `${page}: readiness bar exists`);
      assert.equal(rc(w).contains(bar), false, `${page}: outside #results-container`);
      assert.match(bar.textContent, /กรอก HN และน้ำหนัก \(10–250 kg\) เพื่อดูใบสั่งยา/);
      set(w, 'hn', '1122334');
      set(w, 'weight', '65');
      assert.match(bar.textContent, /พร้อมพิมพ์ 4 หน้า · HN 1122334 · 65\.00 kg · Total 58\.50 mg/);
      assert.ok(bar.classList.contains('is-ready'));
    }
  });
  test('printed sheets contain zero inline style attributes and use Max dose reached badge', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      for (const id of ['print-area', 'stroke-page-1', 'stroke-page-2', 'stroke-page-3']) {
        // #sticker-hn-text lives inside shared PrintParts.jsx used by non-rt-PA orders as well.
        const inlineStyled = $(w, id).querySelectorAll('[style]:not(#sticker-hn-text)');
        assert.equal(inlineStyled.length, 0, `${page}: #${id} has no inline styles`);
      }
      assert.ok(w.document.querySelector('.p3-col-sub'));
      assert.ok(w.document.querySelector('.p3-col-time'));
      assert.ok(w.document.querySelector('.p3-col-sig'));
      assert.ok(w.document.querySelector('.p3-dtn-cell'));
      const badge = w.document.querySelector('#max-dose-badge, #hud-max-dose-badge');
      assert.equal(badge.textContent, '⚠ Max dose reached');
      set(w, 'weight', '100');
      assert.ok(badge.classList.contains('visible'), `${page}: 100 kg reaches max dose`);
    }
  });

  test('TopBar prompts after Clear and button-based alternative regimen selection in V1', async () => {
    const w = await load('orders/rtpa.html');
    set(w, 'hn', '1122334');
    click($(w, 'oab-clear'));
    pickRegimen(w, '0.6');
    let prompted = false;
    w.confirm = () => { prompted = true; return false; };
    click(w.document.querySelector('.nav-switch-link[data-ver="v2"]'));
    assert.equal(prompted, true, 'must prompt when switching after selecting alternative regimen');
  });

  test('openBlankNihss retry clears notice and announcement timer on success', async () => {
    for (const page of PAGES) {
      const w = await load(page);
      const origOpen = w.open;
      const live = () => w.document.querySelector('[aria-live="polite"].visually-hidden');
      try {
        w.open = () => null;
        click($(w, 'print-nihss-blank-btn'));
        assert.match(text(w, 'oab-status'), /เบราว์เซอร์บล็อก/);
        await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
        assert.match(live().textContent, /เบราว์เซอร์บล็อก/);

        w.open = () => ({ opener: null });
        click($(w, 'print-nihss-blank-btn'));
        await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
        assert.doesNotMatch(text(w, 'oab-status'), /เบราว์เซอร์บล็อก/);
        assert.equal(live().textContent, '');
      } finally {
        w.open = origOpen;
      }
    }
  });

  test('WeightConfirmDialog Escape closes native modal with cancel result before calling cancelWeight', async () => {
    const w = await load('orders/rtpa.html');
    set(w, 'hn', '5550001');
    set(w, 'weight', '160');
    const dlg = $(w, 'weight-confirm-dialog');
    const events = [];
    dlg.showModal = function () { this.setAttribute('open', ''); this.returnValue = ''; };
    dlg.close = function (val = '') {
      events.push(`close:${val}`);
      this.returnValue = val;
      this.removeAttribute('open');
      this.dispatchEvent(new w.Event('close'));
    };
    click($(w, 'oab-print'));
    assert.equal(dlg.open, true);
    fire(w, dlg, new w.Event('cancel', { cancelable: true }));
    assert.deepEqual(events, ['close:cancel']);
    assert.equal(dlg.hasAttribute('open'), false);
    assert.ok(rc(w).classList.contains('is-print-unauthorized'));
  });
});
