// @vitest-environment jsdom
import { test, describe, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { loadSync, unload } from './helpers/page.jsx';
import ResusTimer from '../src/pages/tools/ResusTimer.jsx';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

function loadResusTimerDom() {
    return loadSync(ResusTimer, 'tools/resus-timer.html');
}

describe('Resuscitation Assistant & Timer (tools/resus-timer.html) DOM Execution', () => {
    test('Initializes with default adult patient mode and guidance', () => {
        const win = loadResusTimerDom();
        const doc = win.document;

        const modeSelect = doc.getElementById('patient-mode');
        assert.ok(modeSelect, 'Patient mode selector should exist');
        assert.equal(modeSelect.value, 'adult');

        const guidance = doc.getElementById('guidance-text');
        assert.ok(guidance.innerHTML.includes('Adult CPR Mode'), 'Should display Adult CPR guidance by default');
        assert.ok(guidance.innerHTML.includes('Ratio: 30:2'), 'Should specify 30:2 ratio for adult');
    });

    test('Switching to child/pediatric mode updates guidance to PALS recommendations', () => {
        const win = loadResusTimerDom();
        const doc = win.document;

        const modeSelect = doc.getElementById('patient-mode');
        modeSelect.value = 'pediatric';
        win.updatePatientModeGuidance();

        const guidance = doc.getElementById('guidance-text');
        assert.ok(guidance.innerHTML.includes('Pediatric CPR Mode'), 'Should display Pediatric CPR guidance');
        assert.ok(guidance.innerHTML.includes('Depth: 2 inches (5 cm)'), 'Should specify 2 inches depth');
        assert.ok(guidance.innerHTML.includes('Ratio: 15:2'), 'Should specify 15:2 ratio');
    });

    test('Switching to infant mode updates guidance to 2-thumb encircling technique', () => {
        const win = loadResusTimerDom();
        const doc = win.document;

        const modeSelect = doc.getElementById('patient-mode');
        modeSelect.value = 'infant';
        win.updatePatientModeGuidance();

        const guidance = doc.getElementById('guidance-text');
        assert.ok(guidance.innerHTML.includes('Infant CPR Mode'), 'Should display Infant CPR guidance');
        assert.ok(guidance.innerHTML.includes('2-thumb-encircling'), 'Should specify 2-thumb encircling technique');
        assert.ok(guidance.innerHTML.includes('Depth: 1.5 inches (4 cm)'), 'Should specify 1.5 inches depth');
    });
});

afterAll(unload);
