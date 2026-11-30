/**
 * Home Medication: screen-only blocks (.no-print, e.g. the guideline drawer) must not print,
 * or they spill onto a near-empty second A4 page.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

test('Urgent-Clinic-Home-Medication.html: print hides .no-print blocks', () => {
    const file = path.join(__dirname, '../tools/Urgent-Clinic-Home-Medication.html');
    const { document } = new JSDOM(fs.readFileSync(file, 'utf8')).window;
    assert.ok(document.querySelector('.reference-card.no-print'), 'guideline drawer is marked no-print');

    const hidden = [...document.styleSheets]
        .flatMap((sheet) => [...sheet.cssRules])
        .filter((rule) => rule.media && rule.media.mediaText === 'print')
        .flatMap((rule) => [...rule.cssRules])
        .some((rule) => rule.selectorText
            && rule.selectorText.split(',').some((s) => s.trim() === '.no-print')
            && rule.style.getPropertyValue('display') === 'none'
            && rule.style.getPropertyPriority('display') === 'important');
    assert.ok(hidden, '@media print sets .no-print to display: none !important');
});
