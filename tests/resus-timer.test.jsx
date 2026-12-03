// @vitest-environment jsdom
import { test, describe, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { load, unload, $, set } from './helpers/page.jsx';

describe('Resuscitation Assistant & Timer (tools/resus-timer.html) DOM Execution', () => {
    test('Initializes with default adult patient mode and guidance', async () => {
        const w = await load('tools/resus-timer.html');
        const doc = w.document;

        const modeSelect = doc.getElementById('patient-mode');
        assert.ok(modeSelect, 'Patient mode selector should exist');
        assert.equal(modeSelect.value, 'adult');

        const guidance = doc.getElementById('guidance-text');
        assert.ok(guidance.innerHTML.includes('Adult CPR Mode'), 'Should display Adult CPR guidance by default');
        assert.ok(guidance.innerHTML.includes('Ratio: 30:2'), 'Should specify 30:2 ratio for adult');
        assert.equal(w.startCode, undefined, 'pure React page leaks no legacy window globals');
    });

    test('Switching to child/pediatric mode updates guidance to PALS recommendations', async () => {
        const w = await load('tools/resus-timer.html');
        set(w, 'patient-mode', 'pediatric');

        const guidance = $(w, 'guidance-text');
        assert.ok(guidance.innerHTML.includes('Pediatric CPR Mode'), 'Should display Pediatric CPR guidance');
        assert.ok(guidance.innerHTML.includes('Depth: 2 inches (5 cm)'), 'Should specify 2 inches depth');
        assert.ok(guidance.innerHTML.includes('Ratio: 15:2'), 'Should specify 15:2 ratio');
    });

    test('Switching to infant mode updates guidance to 2-thumb encircling technique', async () => {
        const w = await load('tools/resus-timer.html');
        set(w, 'patient-mode', 'infant');

        const guidance = $(w, 'guidance-text');
        assert.ok(guidance.innerHTML.includes('Infant CPR Mode'), 'Should display Infant CPR guidance');
        assert.ok(guidance.innerHTML.includes('2-thumb-encircling'), 'Should specify 2-thumb encircling technique');
        assert.ok(guidance.innerHTML.includes('Depth: 1.5 inches (4 cm)'), 'Should specify 1.5 inches depth');
    });
});

afterAll(unload);
