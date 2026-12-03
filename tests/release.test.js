/**
 * Release wiring: one app version, legacy URLs forwarded to their routes, precached files present.
 */
import { test, describe } from 'vitest';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROUTES, PORTAL_GROUPS } from '../src/route-table.js';

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

describe('Release', () => {
  test('the newest CHANGELOG entry is the package version', () => {
    const pkg = JSON.parse(read('package.json'));
    const m = read('CHANGELOG.md').match(/^## \[?v?(\d+\.\d+\.\d+)/m);
    assert.ok(m, 'CHANGELOG has a version heading');
    assert.equal(m[1], pkg.version);
  });

  test('every legacy page path forwards to a distinct route', () => {
    const legacy = ROUTES.map((r) => r.legacy);
    assert.equal(new Set(legacy).size, legacy.length);
    assert.equal(new Set(ROUTES.map((r) => r.path)).size, ROUTES.length);
    ROUTES.forEach((r) => assert.match(r.legacy, /\.html$/));
  });

  test('the portal links only to routes that exist', () => {
    const paths = new Set(ROUTES.map((r) => r.path));
    PORTAL_GROUPS.flatMap((g) => g.items).forEach((i) => {
      assert.ok(paths.has(i.v1), i.v1);
      if (i.v2) assert.ok(paths.has(i.v2), i.v2);
    });
  });

  test('every precached document is committed', () => {
    const list = read('vite.config.js').match(/const PRECACHE_DOCS = \[([\s\S]*?)\];/)[1].match(/'([^']+)'/g).map((s) => s.slice(1, -1));
    assert.ok(list.length > 5);
    list.forEach((p) => assert.ok(fs.existsSync(path.join(ROOT, p)), p));
  });

  test('the old hand-written service worker is gone (the PWA plugin generates sw.js)', () => {
    assert.equal(fs.existsSync(path.join(ROOT, 'service-worker.js')), false);
    const vite = read('vite.config.js');
    assert.match(vite, /VitePWA\(/);
    assert.match(vite, /ignoreURLParametersMatching:\s*\[\s*\/\.\*\/\s*\]/);
    assert.match(vite, /navigateFallbackDenylist:[\s\S]*orders\|tools/);
  });
});
