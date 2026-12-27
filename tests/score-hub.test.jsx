// @vitest-environment jsdom
import { test, describe, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set, click } from './helpers/page.jsx';
import { buildSummaryRows, formatSummaryText } from '../src/pages/tools/scoreHubModel.js';

const choose = (w, field, val) => {
    const btn = w.document.querySelector(`button[data-field="${field}"][data-val="${val}"]`);
    assert.ok(btn, `choice button ${field}=${val} should exist`);
    click(btn);
};

describe('Clinical Score Hub (tools/score-hub.html)', () => {
    test('Loads DOM and initializes without throwing', async () => {
        const w = await load('tools/score-hub.html');
        assert.ok($(w, 'tab-btn-aws'));
        assert.ok($(w, 'panel-aws'));
        assert.equal(w.calcAWS, undefined, 'pure React page leaks no legacy window globals');
    });

    test('1. AWS Score (CIWA-Ar) calculation and tier thresholds', async () => {
        const w = await load('tools/score-hub.html');

        // Default all 0 -> Mild (< 10)
        assert.equal(text(w, 'aws-score-display'), '0 / 67');
        assert.ok(text(w, 'aws-risk-badge').includes('Mild'));

        // Moderate tier (10 - 19)
        choose(w, 'aws-nausea', '4');
        choose(w, 'aws-tremor', '4');
        choose(w, 'aws-sweats', '4');
        assert.equal(text(w, 'aws-score-display'), '12 / 67');
        assert.ok(text(w, 'aws-risk-badge').includes('Moderate'));

        // Severe tier (>= 20)
        choose(w, 'aws-anxiety', '4');
        choose(w, 'aws-agitation', '7');
        assert.equal(text(w, 'aws-score-display'), '23 / 67');
        assert.ok(text(w, 'aws-risk-badge').includes('Severe'));
    });

    test('2. Sepsis (SIRS Criteria) evaluation', async () => {
        const w = await load('tools/score-hub.html');

        // Default 0 -> Negative
        assert.equal(text(w, 'sirs-score'), '0 / 4');
        assert.ok(text(w, 'sepsis-status-badge').includes('Negative'));

        // Check 2 items -> Positive (>= 2)
        click($(w, 'sirs-temp'));
        click($(w, 'sirs-hr'));
        assert.equal(text(w, 'sirs-score'), '2 / 4');
        assert.ok(text(w, 'sepsis-status-badge').includes('POSITIVE'));
    });

    test('3. Sepsis NEWS2 score and single parameter 3-point rule', async () => {
        const w = await load('tools/score-hub.html');

        // Default 0 -> Low Risk (0-4)
        assert.equal(text(w, 'news2-score-val'), '0');
        assert.ok(text(w, 'news2-risk-badge').includes('Low'));

        // Single parameter with 3 points -> Medium Risk trigger
        choose(w, 'news-rr', '3');
        assert.equal(text(w, 'news2-score-val'), '3');
        assert.ok(text(w, 'news2-risk-badge').includes('Medium'));

        // Total >= 7 -> High Risk
        choose(w, 'news-sbp', '3');
        choose(w, 'news-hr', '2');
        assert.equal(text(w, 'news2-score-val'), '8');
        assert.ok(text(w, 'news2-risk-badge').includes('High'));
    });

    test('4. Sepsis MEWS calculation', async () => {
        const w = await load('tools/score-hub.html');

        // Default 0 -> Low (0-1)
        assert.equal(text(w, 'mews-score-val'), '0');
        assert.ok(text(w, 'mews-risk-badge').includes('Low'));

        // MEWS 3 -> Medium (2-4)
        choose(w, 'mews-sbp', '2');
        choose(w, 'mews-hr', '1');
        assert.equal(text(w, 'mews-score-val'), '3');
        assert.ok(text(w, 'mews-risk-badge').includes('Medium'));

        // MEWS >= 5 -> High
        choose(w, 'mews-rr', '2');
        choose(w, 'mews-temp', '2');
        assert.equal(text(w, 'mews-score-val'), '7');
        assert.ok(text(w, 'mews-risk-badge').includes('High'));
    });

    test('5. Sepsis Empiric Antibiotics source update', async () => {
        const w = await load('tools/score-hub.html');

        choose(w, 'sepsis-source-select', 'cns');
        assert.ok(text(w, 'abx-title').includes('Central Nervous System'));
        assert.ok($(w, 'abx-detail-text').innerHTML.includes('Ceftriaxone 2 g IV q 12h'));
    });

    test('6. ABCD2 Score for TIA stroke risk', async () => {
        const w = await load('tools/score-hub.html');

        // Age >= 60 (+1), BP >= 140/90 (+1), Unilateral weakness (+2), Duration >= 60m (+2), DM (+1) = 7
        choose(w, 'abcd2-age', '1');
        choose(w, 'abcd2-bp', '1');
        choose(w, 'abcd2-clinical', '2');
        choose(w, 'abcd2-duration', '2');
        choose(w, 'abcd2-dm', '1');

        assert.equal(text(w, 'abcd2-score-val'), '7 / 7');
        assert.ok(text(w, 'abcd2-risk-badge').includes('High'));
    });

    test('7. HEART Score for chest pain evaluation', async () => {
        const w = await load('tools/score-hub.html');

        // Highly suspicious (+2), ST depression (+2), Age >= 65 (+2), >=3 Risk factors (+2), Trop > 3x (+2) = 10
        choose(w, 'heart-history', '2');
        choose(w, 'heart-ecg', '2');
        choose(w, 'heart-age', '2');
        choose(w, 'heart-risk', '2');
        choose(w, 'heart-trop', '2');

        assert.equal(text(w, 'heart-score-val'), '10 / 10');
        assert.ok(text(w, 'heart-risk-badge').includes('High Risk'));
    });

    test('8. Wells Score for Pulmonary Embolism (2-tier and 3-tier)', async () => {
        const w = await load('tools/score-hub.html');

        // DVT signs (+3) + Alt Dx less likely (+3) = 6.0 (PE Likely > 4.0, Moderate 2.0-6.0)
        click($(w, 'wells-dvt'));
        click($(w, 'wells-alt'));

        assert.equal(text(w, 'wells-score-val'), '6.0');
        assert.ok(text(w, 'wells-risk-badge').includes('PE Likely'));
        assert.ok(text(w, 'wells-guidance').includes('Moderate Risk'));

        // + HR > 100 (+1.5) = 7.5 -> High Risk (> 6.0)
        click($(w, 'wells-hr'));
        assert.equal(text(w, 'wells-score-val'), '7.5');
        assert.ok(text(w, 'wells-guidance').includes('High Risk'));
    });

    test('9. Revised Geneva Score for PE', async () => {
        const w = await load('tools/score-hub.html');

        // Age >= 65 (+1), HR >= 95 (+5), Prev DVT (+3), Hemoptysis (+2) = 11 (High Risk >= 11)
        choose(w, 'geneva-age', '1');
        choose(w, 'geneva-hr', '5');
        click($(w, 'geneva-prev'));
        click($(w, 'geneva-hemo'));

        assert.equal(text(w, 'geneva-score-val'), '11');
        assert.ok(text(w, 'geneva-risk-badge').includes('High Risk'));
    });

    test('10. PERC Rule (8/8 negative criteria required to rule out)', async () => {
        const w = await load('tools/score-hub.html');

        // 0 of 8 checked -> Positive (rule-out failed)
        assert.equal(text(w, 'perc-score-val'), '0 / 8');
        assert.ok(text(w, 'perc-risk-badge').includes('PERC Positive'));

        // Check all 8 PERC alone (Wells/Geneva not yet confirmed) -> rule-out NOT enabled yet
        const ids = ['perc-age', 'perc-hr', 'perc-spo2', 'perc-prev', 'perc-surg', 'perc-hemo', 'perc-estrogen', 'perc-leg'];
        ids.forEach((id) => click($(w, id)));
        assert.equal(text(w, 'perc-score-val'), '8 / 8');
        assert.ok(text(w, 'perc-risk-badge').includes('Confirm Low risk'));
        assert.ok(!text(w, 'perc-risk-badge').includes('PE Ruled Out'));

        // Explicitly confirm all-negative Wells & Geneva -> PERC Negative (Rule Out PE)
        click($(w, 'wells-assessed'));
        click($(w, 'geneva-assessed'));
        assert.ok(text(w, 'perc-risk-badge').includes('PERC Negative'));
    });

    test('11. Sepsis Resuscitation SSC 2026 guidance elements present', async () => {
        const w = await load('tools/score-hub.html');
        const html = w.document.documentElement.innerHTML;

        assert.ok(html.includes('SSC 2026'), 'Should include SSC 2026 references');
        assert.ok(html.includes('Active Fluid Removal (De-resuscitation)'), 'Should mention Active Fluid Removal (De-resuscitation)');
        assert.ok(html.includes('เป้าหมาย MAP 60-65 mmHg ในผู้ใหญ่ ≥ 65 ปี'), 'Should include MAP 60-65 mmHg target in elderly');
    });

    test('12. Instant Score Search filter and instant tab jump', async () => {
        const w = await load('tools/score-hub.html');
        const dropdown = $(w, 'search-results-dropdown');

        // Typing 'heart' filters and shows matching item
        set(w, 'score-search', 'heart');

        assert.equal(dropdown.style.display, 'block');
        const items = dropdown.querySelectorAll('.search-result-item');
        assert.ok(items.length >= 1, 'Should find at least 1 match for "heart"');

        // Click first item -> activates HEART tab
        click(items[0]);
        assert.ok($(w, 'tab-btn-heart').classList.contains('active'), 'HEART tab button should be active');
        assert.ok($(w, 'panel-heart').classList.contains('active'), 'HEART panel should be active');
        assert.equal(dropdown.style.display, 'none');

        // Typing 'wells' -> jumps to PE tab and activates Wells sub-tab
        set(w, 'score-search', 'wells');
        const peItems = dropdown.querySelectorAll('.search-result-item');
        assert.ok(peItems.length >= 1);
        click(peItems[0]);
        assert.ok($(w, 'tab-btn-pe').classList.contains('active'), 'PE tab button should be active');
        assert.ok($(w, 'panel-pe').classList.contains('active'), 'PE panel should be active');
        assert.equal($(w, 'pe-sub-wells').style.display, 'block');
    });

    test('13. Phase 2 audit fixes: CIWA-Ar drawer threshold, Reset buttons, aria-pressed, PERC cue, GRACE range guard', async () => {
        const w = await load('tools/score-hub.html');
        assert.ok(w.document.documentElement.innerHTML.includes('Mild ≤9, Moderate 10-19, Severe ≥20'));
        assert.ok(w.document.documentElement.innerHTML.includes('ปลอดภัย / ไม่มีปัจจัยเสี่ยง'));

        // aria-pressed synced on choice buttons
        choose(w, 'aws-nausea', '7');
        const btn7 = w.document.querySelector('button[data-field="aws-nausea"][data-val="7"]');
        assert.equal(btn7.getAttribute('aria-pressed'), 'true');
        assert.equal(text(w, 'aws-score-display'), '7 / 67');

        // Reset AWS restores 0 / 67
        click($(w, 'reset-aws'));
        assert.equal(text(w, 'aws-score-display'), '0 / 67');
        assert.equal(btn7.getAttribute('aria-pressed'), 'false');

        // GRACE out-of-range guard
        set(w, 'grace-age', '5');
        set(w, 'grace-hr', '80');
        set(w, 'grace-sbp', '120');
        set(w, 'grace-cr', '1.0');
        assert.equal(text(w, 'grace-score-val'), '--');
        assert.ok(text(w, 'grace-risk-badge').includes('Out of Range'));
        click($(w, 'reset-grace'));
        assert.equal($(w, 'grace-age').value, '');
    });

    test('14. Phase 3 UI/UX: quick chips, / shortcut focuses search, and Reset All clears all calculators', async () => {
        const w = await load('tools/score-hub.html');
        const chips = [...w.document.querySelectorAll('.score-quick-chips .score-chip-btn:not(#score-reset-all)')];
        assert.equal(chips.length, 8);

        // / shortcut focuses search input
        w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: '/', bubbles: true }));
        assert.equal(w.document.activeElement, $(w, 'score-search'));

        // Quick chip switches directly to Wells PE
        const wellsChip = chips.find((b) => b.textContent === 'Wells PE');
        assert.ok(wellsChip);
        click(wellsChip);
        assert.ok($(w, 'panel-pe').classList.contains('active'));
        assert.equal($(w, 'pe-sub-wells').style.display, 'block');
        click($(w, 'wells-dvt'));
        assert.equal(text(w, 'wells-score-val'), '3.0');

        // Dirty AWS too, then Reset All clears both
        choose(w, 'aws-nausea', '7');
        assert.equal(text(w, 'aws-score-display'), '7 / 67');
        click($(w, 'score-reset-all'));
        assert.equal(text(w, 'wells-score-val'), '0.0');
        assert.equal(text(w, 'aws-score-display'), '0 / 67');
    });

    test('15. Combined summary table lists all 10 scores with live management guidance', async () => {
        const w = await load('tools/score-hub.html');
        const rows = w.document.querySelectorAll('#score-summary-table tbody tr');
        assert.equal(rows.length, 10);

        // AWS severe tier updates summary table score and management
        choose(w, 'aws-nausea', '7');
        choose(w, 'aws-tremor', '7');
        choose(w, 'aws-sweats', '7');
        assert.equal(text(w, 'summary-val-aws'), '21 / 67');
        assert.ok(text(w, 'summary-mgmt-aws').includes('Thiamine'));

        // NEWS2 high risk updates summary table
        choose(w, 'news-rr', '3');
        choose(w, 'news-sbp', '3');
        choose(w, 'news-hr', '2');
        assert.equal(text(w, 'summary-val-news2'), '8');
        assert.ok(text(w, 'summary-mgmt-news2').includes('ICU'));

        // SIRS positive distinguishes possible sepsis (3h) from probable/shock (1h) per SSC 2026
        click($(w, 'sirs-temp'));
        click($(w, 'sirs-hr'));
        assert.equal(text(w, 'summary-val-sirs'), '2 / 4');
        assert.ok(text(w, 'summary-mgmt-sirs').includes('ไม่ยืนยัน Sepsis'));
        assert.ok(text(w, 'summary-mgmt-sirs').includes('Possible sepsis'));
        assert.ok(text(w, 'summary-mgmt-sirs').includes('3 ชม.'));
        assert.ok(text(w, 'summary-mgmt-sirs').includes('Probable/Definite sepsis'));
        assert.ok(text(w, 'summary-mgmt-sirs').includes('1-hr Sepsis bundle'));
        // SIRS panel bundle block agrees with summary on SSC 2026 possible vs probable/shock antibiotic timing
        assert.ok(text(w, 'sepsis-guidance').includes('ไม่ยืนยัน Sepsis'));
        assert.ok(text(w, 'sepsis-guidance').includes('Possible sepsis'));
        assert.ok(text(w, 'sepsis-guidance').includes('3 ชม.'));
        assert.ok(text(w, 'sepsis-guidance').includes('Probable/Definite sepsis'));
        assert.ok(text(w, 'sepsis-guidance').includes('1-hr Sepsis bundle'));

        // Clicking a row name jumps to that score's tab and sub-tab and populates the registry title
        click(w.document.querySelector('#summary-row-news2 .score-summary-jump'));
        assert.ok($(w, 'panel-sepsis').classList.contains('active'));
        assert.equal($(w, 'sepsis-sub-news2').style.display, 'block');
        assert.equal($(w, 'score-search').value, 'Sepsis: NEWS2 Score');

        // Reset All resets summary values back to defaults
        click($(w, 'score-reset-all'));
        assert.equal(text(w, 'summary-val-aws'), '0 / 67');
        assert.equal(text(w, 'summary-val-news2'), '0');
        assert.equal(text(w, 'summary-val-sirs'), '0 / 4');

        // Copy button writes plain-text summary and shows inline confirmation
        let copied = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copied = s; } },
        });
        await act(async () => {
            click($(w, 'score-summary-copy'));
            await Promise.resolve();
        });
        assert.equal(text(w, 'score-summary-copy'), 'คัดลอกแล้ว');
        assert.ok(copied.includes('AWS (CIWA-Ar)'));
        assert.ok(copied.includes('NEWS2'));
        assert.ok(copied.includes('SIRS'));
    });

    test('16. Review fixes: PERC requires confirmed Low Wells (< 2) & Geneva (< 4) and NEWS2 incomplete Low-Medium tier matches first', async () => {
        const w = await load('tools/score-hub.html');
        const percIds = ['perc-age', 'perc-hr', 'perc-spo2', 'perc-prev', 'perc-surg', 'perc-hemo', 'perc-estrogen', 'perc-leg'];
        percIds.forEach((id) => click($(w, id)));

        // Completing only PERC (Wells 0.0 and Geneva 0 untouched/unconfirmed) must NOT enable rule-out
        assert.equal(text(w, 'summary-val-wells'), '0.0');
        assert.equal(text(w, 'summary-val-geneva'), '0');
        assert.equal(text(w, 'summary-val-perc'), '8 / 8');
        assert.ok($(w, 'summary-badge-perc').className.includes('risk-mod'));
        assert.equal(text(w, 'summary-badge-perc'), 'PERC 8/8 — Confirm Low risk (Wells < 2 & Geneva < 4)');
        assert.equal(text(w, 'perc-risk-badge'), text(w, 'summary-badge-perc'));
        assert.ok(!text(w, 'summary-badge-perc').includes('PE Ruled Out'));
        assert.ok(!text(w, 'summary-mgmt-perc').includes('Rule out PE สำเร็จ'));
        assert.ok(!text(w, 'summary-mgmt-wells').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(!text(w, 'summary-mgmt-geneva').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(!text(w, 'perc-guidance').includes('Rule-Out PE สำเร็จ'));
        assert.ok(!text(w, 'wells-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(!text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // Copied summary text while only PERC is completed must not claim rule-out
        let copiedUnconfirmed = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copiedUnconfirmed = s; } },
        });
        await act(async () => {
            click($(w, 'score-summary-copy'));
            await Promise.resolve();
        });
        assert.ok(!copiedUnconfirmed.includes('PE Ruled Out'));
        assert.ok(!copiedUnconfirmed.includes('Rule out PE สำเร็จ'));
        assert.ok(!copiedUnconfirmed.includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // Explicitly confirming all-negative Wells (0.0) and Geneva (0) enables PE rule-out across all 3 rows and panels
        click($(w, 'wells-assessed'));
        click($(w, 'geneva-assessed'));
        assert.ok(text(w, 'summary-badge-perc').includes('PE Ruled Out'));
        assert.ok(text(w, 'summary-mgmt-perc').includes('Low pretest probability (Wells < 2 และ Geneva < 4)'));
        assert.ok(text(w, 'summary-mgmt-perc').includes('Rule out PE สำเร็จ'));
        assert.ok(text(w, 'summary-mgmt-wells').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(text(w, 'summary-mgmt-geneva').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        // Destination panels agree with summary rows when Low risk + PERC 8/8
        assert.ok(text(w, 'perc-risk-badge').includes('PE Ruled Out'));
        assert.ok(text(w, 'perc-guidance').includes('Rule-Out PE สำเร็จ'));
        assert.ok(text(w, 'wells-guidance').includes('Wells Score < 2.0 (Low risk) + PERC 8/8'));
        assert.ok(!text(w, 'wells-guidance').includes('≤ 4.0'));
        assert.ok(text(w, 'wells-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // Copied summary text agrees on no further D-dimer/CTA testing when Low risk + PERC 8/8
        let copiedLow = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copiedLow = s; } },
        });
        await act(async () => {
            click($(w, 'score-summary-copy'));
            await Promise.resolve();
        });
        assert.ok(!copiedLow.includes('ส่ง hs-D-dimer'));
        assert.ok(!copiedLow.includes('ส่ง D-dimer เพื่อ Rule out PE'));

        // PERC 8/8 with Wells >= 2 (e.g. DVT 3.0 + Alt 3.0 = 6.0) must NOT show PE Ruled Out badge or rule out PE
        click($(w, 'wells-dvt'));
        click($(w, 'wells-alt'));
        assert.equal(text(w, 'summary-val-wells'), '6.0');
        assert.ok($(w, 'summary-badge-perc').className.includes('risk-mod'));
        assert.ok(text(w, 'summary-badge-perc').includes('PERC Not Applicable (pretest probability not Low — cannot rule out PE)'));
        assert.ok(!text(w, 'summary-badge-perc').includes('PE Ruled Out'));
        assert.ok(text(w, 'summary-mgmt-perc').includes('ใช้ PERC Rule out PE ไม่ได้'));
        assert.ok(text(w, 'summary-mgmt-perc').includes('Wells < 2 และ Geneva < 4'));
        assert.ok(!text(w, 'summary-mgmt-perc').includes('Rule out PE สำเร็จ'));
        assert.ok(text(w, 'summary-mgmt-wells').includes('CTA Pulmonary Angiogram'));
        assert.ok(text(w, 'summary-mgmt-geneva').includes('ส่ง D-dimer'));
        // Destination panels agree with summary rows when pretest probability is not Low
        assert.ok($(w, 'perc-risk-badge').className.includes('risk-mod'));
        assert.equal(text(w, 'perc-risk-badge'), text(w, 'summary-badge-perc'));
        assert.ok(text(w, 'perc-guidance').includes('ใช้ PERC Rule out PE ไม่ได้'));
        assert.ok(!text(w, 'perc-guidance').includes('Rule-Out PE สำเร็จ'));
        assert.ok(text(w, 'wells-guidance').includes('CTA Pulmonary Angiogram'));
        assert.ok(!text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // Copied summary text reflects the non-Low pretest probability badge and warning consistently
        let copied = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copied = s; } },
        });
        await act(async () => {
            click($(w, 'score-summary-copy'));
            await Promise.resolve();
        });
        assert.ok(copied.includes('PERC Not Applicable (pretest probability not Low — cannot rule out PE)'));
        assert.ok(copied.includes('ใช้ PERC Rule out PE ไม่ได้'));
        assert.ok(!copied.includes('PE Ruled Out'));
        assert.ok(!copied.includes('Rule out PE สำเร็จ'));

        // Geneva-only ineligibility transition: Wells < 2 (0.0), Geneva >= 4 (4), PERC 8/8 -> not applicable, then uncheck returns eligibility
        click($(w, 'wells-dvt'));
        click($(w, 'wells-alt'));
        assert.equal(text(w, 'summary-val-wells'), '0.0');
        click($(w, 'geneva-palp'));
        assert.equal(text(w, 'summary-val-geneva'), '4');
        assert.ok(text(w, 'perc-risk-badge').includes('PERC Not Applicable (pretest probability not Low — cannot rule out PE)'));
        assert.equal(text(w, 'summary-badge-perc'), text(w, 'perc-risk-badge'));
        assert.ok(text(w, 'geneva-guidance').includes('Intermediate Risk'));
        assert.ok(!text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        let copiedGenevaHigh = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copiedGenevaHigh = s; } },
        });
        await act(async () => {
            click($(w, 'score-summary-copy'));
            await Promise.resolve();
        });
        assert.ok(copiedGenevaHigh.includes('PERC Not Applicable (pretest probability not Low — cannot rule out PE)'));
        assert.ok(!copiedGenevaHigh.includes('PE Ruled Out'));
        assert.ok(!copiedGenevaHigh.includes('Rule out PE สำเร็จ'));

        click($(w, 'geneva-palp'));
        assert.equal(text(w, 'summary-val-geneva'), '0');
        assert.ok(text(w, 'perc-risk-badge').includes('PE Ruled Out'));
        assert.equal(text(w, 'summary-badge-perc'), text(w, 'perc-risk-badge'));
        assert.ok(text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        let copiedGenevaLow = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copiedGenevaLow = s; } },
        });
        await act(async () => {
            click($(w, 'score-summary-copy'));
            await Promise.resolve();
        });
        assert.ok(copiedGenevaLow.includes('PE Ruled Out'));
        assert.ok(copiedGenevaLow.includes('Rule out PE สำเร็จ'));

        // Unit checks for cross-score PE consistency matrix
        const allPercChecks = Object.fromEntries(percIds.map((id) => [id, true]));
        const assessedPercChecks = { ...allPercChecks, 'wells-assessed': true, 'geneva-assessed': true };
        const dummy = { display: '0', badgeClass: '', badgeText: '' };
        const percDefault = { display: '8 / 8', badgeClass: 'risk-badge risk-low', badgeText: 'PERC Negative (8/8 met — PE Ruled Out)' };
        const buildPE = (wellsDisplay, genevaDisplay, checkOverrides = assessedPercChecks) => {
            const rows = buildSummaryRows({
                choices: {},
                checks: checkOverrides,
                aws: dummy, news2: dummy, mews: dummy, sirs: dummy, abcd2: dummy,
                heart: dummy, graceRes: dummy,
                wells: { display: wellsDisplay, badgeClass: '', badgeText: '' },
                geneva: { display: genevaDisplay, badgeClass: '', badgeText: '' },
                perc: percDefault,
            });
            return {
                wells: rows.find((r) => r.key === 'wells'),
                geneva: rows.find((r) => r.key === 'geneva'),
                perc: rows.find((r) => r.key === 'perc'),
                text: formatSummaryText(rows),
            };
        };

        // Case 0: Wells 0.0 + Geneva 0 unconfirmed + PERC 8/8 -> rule-out NOT enabled
        const unconfirmedOnlyPerc = buildPE('0.0', '0', allPercChecks);
        assert.equal(unconfirmedOnlyPerc.perc.badgeClass, 'risk-badge risk-mod');
        assert.equal(unconfirmedOnlyPerc.perc.badgeText, 'PERC 8/8 — Confirm Low risk (Wells < 2 & Geneva < 4)');
        assert.ok(!unconfirmedOnlyPerc.text.includes('PE Ruled Out'));
        assert.ok(!unconfirmedOnlyPerc.text.includes('Rule out PE สำเร็จ'));
        assert.ok(unconfirmedOnlyPerc.wells.management.includes('hs-D-dimer'));
        assert.ok(unconfirmedOnlyPerc.geneva.management.includes('ส่ง D-dimer'));

        // Case 0b: Only one pretest score confirmed -> rule-out NOT enabled
        const onlyWellsConfirmed = buildPE('0.0', '0', { ...allPercChecks, 'wells-assessed': true });
        assert.equal(onlyWellsConfirmed.perc.badgeClass, 'risk-badge risk-mod');
        assert.ok(!onlyWellsConfirmed.text.includes('PE Ruled Out'));
        const onlyGenevaConfirmed = buildPE('0.0', '0', { ...allPercChecks, 'geneva-assessed': true });
        assert.equal(onlyGenevaConfirmed.perc.badgeClass, 'risk-badge risk-mod');
        assert.ok(!onlyGenevaConfirmed.text.includes('PE Ruled Out'));

        // Case A: Wells 0.0 + Geneva 4 + PERC 8/8 -> not ruled out, no contradiction
        const highGeneva = buildPE('0.0', '4');
        assert.equal(highGeneva.perc.badgeClass, 'risk-badge risk-mod');
        assert.equal(highGeneva.perc.badgeText, 'PERC Not Applicable (pretest probability not Low — cannot rule out PE)');
        assert.ok(!highGeneva.text.includes('PE Ruled Out'));
        assert.ok(!highGeneva.text.includes('Rule out PE สำเร็จ'));
        assert.ok(highGeneva.wells.management.includes('hs-D-dimer'));
        assert.ok(highGeneva.geneva.management.includes('D-dimer หรือ CTA'));

        // Case B: Wells unknown ('—') + Geneva 0 + PERC 8/8 -> confirm both, no contradiction
        const missingWells = buildPE('—', '0');
        assert.equal(missingWells.perc.badgeClass, 'risk-badge risk-mod');
        assert.equal(missingWells.perc.badgeText, 'PERC 8/8 — Confirm Low risk (Wells < 2 & Geneva < 4)');
        assert.ok(!missingWells.text.includes('PE Ruled Out'));
        assert.ok(!missingWells.text.includes('Rule out PE สำเร็จ'));
        assert.ok(missingWells.wells.management.includes('ให้ครบ'));
        assert.ok(missingWells.geneva.management.includes('ส่ง D-dimer'));

        // Case C: Wells 0.0 + Geneva unknown ('—') + PERC 8/8 -> confirm both, no contradiction
        const missingGeneva = buildPE('0.0', '—');
        assert.equal(missingGeneva.perc.badgeClass, 'risk-badge risk-mod');
        assert.equal(missingGeneva.perc.badgeText, 'PERC 8/8 — Confirm Low risk (Wells < 2 & Geneva < 4)');
        assert.ok(!missingGeneva.text.includes('PE Ruled Out'));
        assert.ok(!missingGeneva.text.includes('Rule out PE สำเร็จ'));
        assert.ok(missingGeneva.wells.management.includes('hs-D-dimer'));
        assert.ok(missingGeneva.geneva.management.includes('ให้ครบ'));

        // Case D: Wells 0.0 + Geneva 0 + PERC 8/8 -> all 3 rows agree on Low risk + PERC 8/8 PE Ruled Out
        const lowBoth = buildPE('0.0', '0');
        assert.equal(lowBoth.perc.badgeClass, 'risk-badge risk-low');
        assert.ok(lowBoth.perc.badgeText.includes('PE Ruled Out'));
        assert.ok(lowBoth.wells.management.includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(lowBoth.geneva.management.includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(lowBoth.perc.management.includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // NEWS2 incomplete with single parameter = 3 gets Low-Medium urgent team assessment (not generic Medium Risk)
        const news2Row = buildSummaryRows({
            choices: {},
            checks: {},
            aws: dummy,
            news2: {
                display: '3*',
                incomplete: true,
                badgeClass: 'risk-warn',
                badgeText: 'Incomplete — at least Low-Medium Risk (single parameter = 3)',
            },
            mews: dummy, sirs: dummy, abcd2: dummy, heart: dummy, graceRes: dummy,
            wells: { display: '0.0', badgeClass: '', badgeText: 'Low' },
            geneva: dummy,
            perc: { display: '0 / 8', badgeClass: '', badgeText: 'Low' },
        }).find((r) => r.key === 'news2');
        assert.ok(news2Row.management.includes('พยาบาลแจ้งทีมแพทย์ประเมินด่วน'));
        assert.ok(!news2Row.management.includes('รายงานแพทย์ทันที'));
    });
});

afterAll(unload);
