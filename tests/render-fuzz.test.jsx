// @vitest-environment jsdom
/**
 * Render fuzz: every free-text and number field of every page takes odd values (zero,
 * negative, text, huge, blank). In React a calculation that throws during render unmounts
 * the whole page and loses what was typed (the legacy pages only skipped one update), so
 * no value a user can type may throw.
 */
import { describe, test, afterAll, beforeAll, afterEach } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, setValue } from './helpers/page.jsx';
import { ROUTES } from '../src/route-table.js';

const ODD_VALUES = ['0', '-1', '0.0001', 'abc', '1e9', ''];
const TEXT_TYPES = new Set(['text', 'number', 'search', 'tel', '']);

let swallowed = [];
const onError = (e) => { swallowed.push(e.error || e.message); e.preventDefault(); };
beforeAll(() => window.addEventListener('error', onError));
afterEach(() => { swallowed = []; });
afterAll(async () => { window.removeEventListener('error', onError); await unload(); });

describe('Render fuzz', () => {
  ROUTES.forEach(({ path }) => {
    test(`${path}: no typed value blanks the page`, async () => {
      const w = await load(path);
      const root = w.document.getElementById('root');
      const fields = [...w.document.querySelectorAll('#root input, #root textarea')]
        .filter((el) => TEXT_TYPES.has(el.getAttribute('type') || '') && !el.readOnly && !el.disabled && el.id);
      for (const { id } of fields) {
        for (const value of ODD_VALUES) {
          const el = w.document.getElementById(id);
          if (!el) continue; // the field left the screen after an earlier value
          setValue(el, value);
          assert.ok(root.childElementCount > 0, `${path}: #${id} = ${JSON.stringify(value)} unmounted the page`);
        }
      }
      assert.deepEqual(swallowed.map(String), [], 'no uncaught render errors');
    }, 120000);
  });
});
