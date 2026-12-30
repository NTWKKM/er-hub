// @vitest-environment jsdom
import { test, describe, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import { load, unload, $, text, set, click, flush } from './helpers/page.jsx';
import {
    INITIAL_CHOICES,
    AWS_WETTERLING_SOMATIC,
    AWS_WETTERLING_MENTAL,
    buildSummaryRows,
    formatSummaryText,
    evalAWSWetterling,
    SCORE_CHEAT_SHEETS,
    getActiveCheatSheetKey,
    formatCheatSheetText,
} from '../src/pages/tools/scoreHubModel.js';

const choose = (w, field, val) => {
    const btn = w.document.querySelector(`button[data-field="${field}"][data-val="${val}"]`);
    assert.ok(btn, `choice button ${field}=${val} should exist`);
    click(btn);
};

describe('Clinical Score Hub (tools/score-hub.html)', () => {
    test('Loads DOM and initializes without throwing', async () => {
        const w = await load('tools/score-hub.html');
        assert.equal(w.document.querySelector('.score-quick-chips'), null, 'Redundant quick chips row should be removed');
        assert.equal($(w, 'tab-btn-sepsis').classList.contains('active'), true, 'Default active tab should be sepsis');
        assert.equal($(w, 'panel-sepsis').classList.contains('active'), true, 'Default active panel should be sepsis');
        assert.equal(w.document.querySelectorAll('.tab-bar .tab-btn').length, 5, 'Should have 5 clinical system tabs');
        assert.ok($(w, 'tab-btn-cardiac'));
        assert.ok($(w, 'tab-btn-pe'));
        assert.ok($(w, 'tab-btn-abcd2'));
        assert.ok($(w, 'tab-btn-aws'));
        assert.equal(w.calcAWS, undefined, 'pure React page leaks no legacy window globals');
    });

    test('1. AWS Score (CIWA-Ar) calculation and tier thresholds', async () => {
        const w = await load('tools/score-hub.html');

        // Default all 0 -> Mild (< 10)
        assert.equal(text(w, 'aws-score-display'), '0 / 67');
        assert.ok(text(w, 'aws-risk-badge').includes('Mild'));
        assert.ok($(w, 'aws-result-box').classList.contains('result-banner--ok'), 'Mild tier should use result-banner--ok');

        // Moderate tier (10 - 19)
        choose(w, 'aws-nausea', '4');
        choose(w, 'aws-tremor', '4');
        choose(w, 'aws-sweats', '4');
        assert.equal(text(w, 'aws-score-display'), '12 / 67');
        assert.ok(text(w, 'aws-risk-badge').includes('Moderate'));
        assert.ok($(w, 'aws-result-box').classList.contains('result-banner--warn'), 'Moderate tier should use result-banner--warn');

        // Severe tier (>= 20)
        choose(w, 'aws-anxiety', '4');
        choose(w, 'aws-agitation', '7');
        assert.equal(text(w, 'aws-score-display'), '23 / 67');
        assert.ok(text(w, 'aws-risk-badge').includes('Severe'));
        assert.ok($(w, 'aws-result-box').classList.contains('result-banner--danger'), 'Severe tier should use result-banner--danger');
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

    test('12. Score search box and redundant quick chips are removed; 5 clinical tabs navigate cleanly', async () => {
        const w = await load('tools/score-hub.html');
        assert.equal($(w, 'score-search'), null, 'Search input should be removed');
        assert.equal(w.document.querySelector('.score-quick-chips'), null, 'Quick chips row should be removed');

        const tabBtns = [...w.document.querySelectorAll('.tab-bar .tab-btn')].map((b) => b.id);
        assert.deepEqual(tabBtns, ['tab-btn-sepsis', 'tab-btn-cardiac', 'tab-btn-pe', 'tab-btn-abcd2', 'tab-btn-aws']);
        assert.ok($(w, 'tab-btn-sepsis').classList.contains('active'), 'Sepsis should be default active tab');
        assert.ok($(w, 'panel-sepsis').classList.contains('active'));

        // Click Cardiac / ACS tab -> activates HEART sub-tab by default, switch to GRACE sub-tab
        click($(w, 'tab-btn-cardiac'));
        assert.ok($(w, 'tab-btn-cardiac').classList.contains('active'), 'Cardiac tab button should be active');
        assert.ok($(w, 'panel-cardiac').classList.contains('active'), 'Cardiac panel should be active');
        assert.equal($(w, 'cardiac-sub-heart').style.display, 'block');
        assert.equal($(w, 'cardiac-sub-grace').style.display, 'none');
        assert.equal($(w, 'sub-btn-heart').getAttribute('aria-selected'), 'true');
        click($(w, 'sub-btn-grace'));
        assert.equal($(w, 'cardiac-sub-heart').style.display, 'none');
        assert.equal($(w, 'cardiac-sub-grace').style.display, 'block');
        assert.equal($(w, 'sub-btn-grace').getAttribute('aria-selected'), 'true');

        // Click PE tab -> activates Wells sub-tab
        click($(w, 'tab-btn-pe'));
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

    test('14. Phase 3 UI/UX: 5-tab sub-navigation and Reset All clear all calculators', async () => {
        const w = await load('tools/score-hub.html');
        assert.equal(w.document.querySelector('.score-quick-chips'), null);

        // Switch to Alcohol / AWS tab -> AWS (Wetterling) sub-tab
        click($(w, 'tab-btn-aws'));
        assert.ok($(w, 'panel-aws').classList.contains('active'));
        click($(w, 'sub-btn-aws-wetterling'));
        assert.equal($(w, 'aws-sub-wetterling').style.display, 'block');

        // Switch to PE Risk -> Wells PE and dirty it
        click($(w, 'tab-btn-pe'));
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

    test('15. Quick-Reference Cheat Sheet dynamically follows active score/sub-tab and copies text', async () => {
        const w = await load('tools/score-hub.html');
        const card = $(w, 'score-summary-card');
        assert.ok(card);
        // Default active tab is Sepsis -> NEWS2
        assert.equal(card.getAttribute('data-active-sheet'), 'news2');

        // Switch to Alcohol / AWS -> CIWA-Ar
        click($(w, 'tab-btn-aws'));
        assert.equal(card.getAttribute('data-active-sheet'), 'ciwa');
        assert.ok(text(w, 'score-summary-heading').includes('Cheat Sheet'));
        assert.ok(text(w, 'cheat-sheet-title').includes('CIWA-Ar'));
        assert.ok($(w, 'cheat-sheet-print'));

        // Switch to AWS (Wetterling 1997) sub-tab -> 2-part Somatic + Mental tables with columns 0..4
        click($(w, 'sub-btn-aws-wetterling'));
        assert.equal(card.getAttribute('data-active-sheet'), 'aws-wetterling');
        assert.ok(text(w, 'cheat-sheet-title').includes('Wetterling'));
        assert.ok($(w, 'cheat-sheet-table-aws-wetterling-0'));
        assert.ok($(w, 'cheat-sheet-table-aws-wetterling-1'));
        assert.ok($(w, 'cheat-sheet-legend-aws-wetterling'));
        assert.ok(text(w, 'cheat-sheet-source').includes('Wetterling et al., 1997'));
        const headers = [...w.document.querySelectorAll('#cheat-sheet-table-aws-wetterling-0 thead th')].map((el) => el.textContent);
        assert.deepEqual(headers, ['Item', '0', '1', '2', '3', '4']);
        assert.ok(text(w, 'cheat-sheet-formula').includes('Total (T) = Somatic (S) + Mental (M)'));

        // Copy button writes plain-text cheat sheet and shows inline confirmation
        let copied = '';
        Object.defineProperty(w.navigator, 'clipboard', {
            configurable: true,
            value: { writeText: async (s) => { copied = s; } },
        });
        await act(async () => {
            click($(w, 'cheat-sheet-copy'));
            await Promise.resolve();
        });
        assert.equal(text(w, 'cheat-sheet-copy'), 'คัดลอกแล้ว');
        assert.ok(copied.includes('Wetterling et al., 1997'));
        assert.ok(copied.includes('Somatic (S) Subscale'));
        assert.ok(copied.includes('Mental (M) Subscale'));
        assert.ok(copied.includes('Mild AWS'));

        // Switching sheet resets the copied label so it does not appear on a different sheet
        click($(w, 'sub-btn-ciwa'));
        assert.equal(text(w, 'cheat-sheet-copy'), 'คัดลอก Cheat Sheet');
        assert.ok($(w, 'cheat-sheet-table-ciwa-1')); // Separate Item 10 Orientation table (0–4 pts)
        click($(w, 'sub-btn-aws-wetterling'));
        assert.equal(text(w, 'cheat-sheet-copy'), 'คัดลอกแล้ว');

        // Switch tabs/sub-tabs and verify cheat sheet tracks active score
        click($(w, 'tab-btn-sepsis'));
        assert.equal(card.getAttribute('data-active-sheet'), 'news2');
        assert.ok($(w, 'cheat-sheet-table-news2-0'));
        click($(w, 'sub-btn-sirs'));
        assert.equal(card.getAttribute('data-active-sheet'), 'sirs');
        click($(w, 'sirs-temp'));
        click($(w, 'sirs-hr'));
        // SIRS panel bundle block agrees with SSC 2026 possible vs probable/shock antibiotic timing
        assert.ok(text(w, 'sepsis-guidance').includes('ไม่ยืนยัน Sepsis'));
        assert.ok(text(w, 'sepsis-guidance').includes('Possible sepsis'));
        assert.ok(text(w, 'sepsis-guidance').includes('3 ชม.'));
        assert.ok(text(w, 'sepsis-guidance').includes('Probable/Definite sepsis'));
        assert.ok(text(w, 'sepsis-guidance').includes('1-hr Sepsis bundle'));

        click($(w, 'tab-btn-cardiac'));
        assert.equal(card.getAttribute('data-active-sheet'), 'heart');
        click($(w, 'sub-btn-grace'));
        assert.equal(card.getAttribute('data-active-sheet'), 'grace');
        click($(w, 'tab-btn-pe'));
        assert.equal(card.getAttribute('data-active-sheet'), 'wells');
        click($(w, 'sub-btn-geneva'));
        assert.equal(card.getAttribute('data-active-sheet'), 'geneva');
        click($(w, 'sub-btn-perc'));
        assert.equal(card.getAttribute('data-active-sheet'), 'perc');

        // Verify all 12 cheat sheets have universal formula, outcomeHeader, 4-column legend data, and format cleanly
        assert.equal(getActiveCheatSheetKey('aws', { awsSub: 'ciwa' }), 'ciwa');
        assert.equal(getActiveCheatSheetKey('aws', { awsSub: 'aws-wetterling' }), 'aws-wetterling');
        assert.equal(getActiveCheatSheetKey('sepsis', { sepsisSub: 'mews' }), 'mews');
        assert.equal(getActiveCheatSheetKey('cardiac', { cardiacSub: 'heart' }), 'heart');
        assert.equal(getActiveCheatSheetKey('cardiac', { cardiacSub: 'grace' }), 'grace');
        assert.equal(getActiveCheatSheetKey('heart'), 'heart');
        assert.equal(getActiveCheatSheetKey('grace'), 'grace');
        assert.equal(Object.keys(SCORE_CHEAT_SHEETS).length, 12);
        Object.values(SCORE_CHEAT_SHEETS).forEach((sheet) => {
            assert.ok(sheet.title.length > 0, `${sheet.key} missing title`);
            assert.ok(sheet.formula && sheet.formula.length > 0, `${sheet.key} missing formula`);
            assert.ok(sheet.outcomeHeader && sheet.outcomeHeader.length > 0, `${sheet.key} missing outcomeHeader`);
            assert.ok(sheet.sections.length > 0, `${sheet.key} missing sections`);
            assert.ok(sheet.legend.length > 0, `${sheet.key} missing legend`);
            sheet.legend.forEach((leg) => {
                assert.ok(leg.outcome && leg.outcome.length > 0, `${sheet.key} legend row ${leg.range} missing outcome`);
                assert.ok(leg.management && leg.management.length > 0, `${sheet.key} legend row ${leg.range} missing management`);
            });
            const formatted = formatCheatSheetText(sheet);
            assert.ok(formatted.includes(sheet.title));
            assert.ok(formatted.includes(sheet.formula));
            assert.ok(formatted.includes(sheet.legend[0].outcome));
        });
        // Check rendered 4-column legend header on active sheet (perc)
        const legendHeaders = [...w.document.querySelectorAll('#cheat-sheet-legend-perc thead th')].map((el) => el.textContent);
        assert.deepEqual(legendHeaders, ['Score', 'Severity / Risk', 'PE Probability (Low-Risk)', 'Management']);
        // Check GRACE point bands match clinical-engine.js
        const graceRowsText = formatCheatSheetText(SCORE_CHEAT_SHEETS.grace);
        assert.ok(graceRowsText.includes('+39 pts'));
        assert.ok(graceRowsText.includes('+28 pts'));
        assert.ok(graceRowsText.includes('+14 pts'));
        assert.ok(graceRowsText.includes('IV (Cardiogenic shock): +59'));
    });

    test('16. Review fixes: PERC requires confirmed Low Wells (< 2) & Geneva (< 4) and NEWS2 incomplete Low-Medium tier matches first', async () => {
        const w = await load('tools/score-hub.html');
        const percIds = ['perc-age', 'perc-hr', 'perc-spo2', 'perc-prev', 'perc-surg', 'perc-hemo', 'perc-estrogen', 'perc-leg'];
        percIds.forEach((id) => click($(w, id)));

        // Completing only PERC (Wells 0.0 and Geneva 0 untouched/unconfirmed) must NOT enable rule-out
        assert.ok($(w, 'perc-risk-badge').className.includes('risk-mod'));
        assert.equal(text(w, 'perc-risk-badge'), 'PERC 8/8 — Confirm Low risk (Wells < 2 & Geneva < 4)');
        assert.ok(!text(w, 'perc-risk-badge').includes('PE Ruled Out'));
        assert.ok(!text(w, 'perc-guidance').includes('Rule-Out PE สำเร็จ'));
        assert.ok(!text(w, 'wells-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(!text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // Explicitly confirming all-negative Wells (0.0) and Geneva (0) enables PE rule-out across all 3 panels
        click($(w, 'wells-assessed'));
        click($(w, 'geneva-assessed'));
        assert.ok(text(w, 'perc-risk-badge').includes('PE Ruled Out'));
        assert.ok(text(w, 'perc-guidance').includes('Rule-Out PE สำเร็จ'));
        assert.ok(text(w, 'wells-guidance').includes('Wells Score < 2.0 (Low risk) + PERC 8/8'));
        assert.ok(!text(w, 'wells-guidance').includes('≤ 4.0'));
        assert.ok(text(w, 'wells-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));
        assert.ok(text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // PERC 8/8 with Wells >= 2 (e.g. DVT 3.0 + Alt 3.0 = 6.0) must NOT show PE Ruled Out badge or rule out PE
        click($(w, 'wells-dvt'));
        click($(w, 'wells-alt'));
        assert.ok($(w, 'perc-risk-badge').className.includes('risk-mod'));
        assert.ok(text(w, 'perc-risk-badge').includes('PERC Not Applicable (pretest probability not Low — cannot rule out PE)'));
        assert.ok(!text(w, 'perc-risk-badge').includes('PE Ruled Out'));
        assert.ok(text(w, 'perc-guidance').includes('ใช้ PERC Rule out PE ไม่ได้'));
        assert.ok(!text(w, 'perc-guidance').includes('Rule-Out PE สำเร็จ'));
        assert.ok(text(w, 'wells-guidance').includes('CTA Pulmonary Angiogram'));
        assert.ok(!text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        // Geneva-only ineligibility transition: Wells < 2 (0.0), Geneva >= 4 (4), PERC 8/8 -> not applicable, then uncheck returns eligibility
        click($(w, 'wells-dvt'));
        click($(w, 'wells-alt'));
        click($(w, 'geneva-palp'));
        assert.ok(text(w, 'perc-risk-badge').includes('PERC Not Applicable (pretest probability not Low — cannot rule out PE)'));
        assert.ok(text(w, 'geneva-guidance').includes('Intermediate Risk'));
        assert.ok(!text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

        click($(w, 'geneva-palp'));
        assert.ok(text(w, 'perc-risk-badge').includes('PE Ruled Out'));
        assert.ok(text(w, 'geneva-guidance').includes('ไม่ต้องส่ง D-dimer/CTA เพิ่ม'));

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

    test('17. AWS (Wetterling et al., 1997) scoring, sub-tab UI, reset, and unique DOM IDs', async () => {
        // Unit boundary checks
        const mild0 = evalAWSWetterling({});
        assert.equal(mild0.somatic, 0);
        assert.equal(mild0.mental, 0);
        assert.equal(mild0.total, 0);
        assert.equal(mild0.somaticMax, 17);
        assert.equal(mild0.mentalMax, 16);
        assert.equal(mild0.totalMax, 33);
        assert.equal(mild0.badgeText, 'Mild AWS (≤ 5)');

        const mild5 = evalAWSWetterling({ 'awsw-pulse': '3', 'awsw-agitation': '2' });
        assert.equal(mild5.somatic, 3);
        assert.equal(mild5.mental, 2);
        assert.equal(mild5.total, 5);
        assert.equal(mild5.badgeText, 'Mild AWS (≤ 5)');

        const mod6 = evalAWSWetterling({ 'awsw-pulse': '3', 'awsw-agitation': '3' });
        assert.equal(mod6.total, 6);
        assert.equal(mod6.badgeText, 'Moderate AWS (6-9)');

        const mod9 = evalAWSWetterling({ 'awsw-pulse': '3', 'awsw-dbp': '2', 'awsw-halluc': '4' });
        assert.equal(mod9.somatic, 5);
        assert.equal(mod9.mental, 4);
        assert.equal(mod9.total, 9);
        assert.equal(mod9.badgeText, 'Moderate AWS (6-9)');

        const sev10 = evalAWSWetterling({ 'awsw-pulse': '3', 'awsw-dbp': '3', 'awsw-agitation': '4' });
        assert.equal(sev10.somatic, 6);
        assert.equal(sev10.mental, 4);
        assert.equal(sev10.total, 10);
        assert.equal(sev10.badgeText, 'Severe AWS (≥ 10)');
        assert.ok(sev10.management.toLowerCase().includes('thiamine'));

        // DOM integration: default sub-tab is CIWA-Ar
        const w = await load('tools/score-hub.html');
        assert.equal($(w, 'aws-sub-ciwa').style.display, 'block');
        assert.equal($(w, 'aws-sub-wetterling').style.display, 'none');

        // Switch to AWS (Wetterling 1997)
        click($(w, 'sub-btn-aws-wetterling'));
        assert.equal($(w, 'aws-sub-wetterling').style.display, 'block');
        assert.equal($(w, 'aws-sub-ciwa').style.display, 'none');

        // Select Somatic + Mental items -> live score & tier update
        choose(w, 'awsw-pulse', '3');
        choose(w, 'awsw-tremor', '3');
        choose(w, 'awsw-agitation', '4');
        assert.equal(text(w, 'awsw-somatic-val'), '6 / 17');
        assert.equal(text(w, 'awsw-mental-val'), '4 / 16');
        assert.equal(text(w, 'awsw-score-display'), '10 / 33');
        assert.equal(text(w, 'awsw-risk-badge'), 'Severe AWS (≥ 10)');

        // Reset button clears only Wetterling items
        click($(w, 'reset-awsw'));
        assert.equal(text(w, 'awsw-somatic-val'), '0 / 17');
        assert.equal(text(w, 'awsw-mental-val'), '0 / 16');
        assert.equal(text(w, 'awsw-score-display'), '0 / 33');
        assert.equal(text(w, 'awsw-risk-badge'), 'Mild AWS (≤ 5)');

        // All DOM IDs on the page must be unique
        const ids = [...w.document.querySelectorAll('[id]')].map((el) => el.id);
        const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
        assert.deepEqual(dupes, [], `duplicate DOM IDs found: ${dupes.join(', ')}`);

        // INITIAL_CHOICES covers every AWS Wetterling item ID (so resetKeys resets all items)
        [...AWS_WETTERLING_SOMATIC, ...AWS_WETTERLING_MENTAL].forEach((item) => {
            assert.ok(Object.hasOwn(INITIAL_CHOICES, item.id), `INITIAL_CHOICES missing ${item.id}`);
        });

        // Exhaustive pulse (<=100) and DBP (<=95) bands leave no gap
        assert.equal(AWS_WETTERLING_SOMATIC.find((i) => i.id === 'awsw-pulse').options[0].text, '≤100');
        assert.equal(AWS_WETTERLING_SOMATIC.find((i) => i.id === 'awsw-dbp').options[0].text, '≤95');

        // buildSummaryRows includes aws-wetterling even when CIWA-Ar is 0
        const dummy = { display: '0', badgeClass: '', badgeText: '' };
        const summary = buildSummaryRows({
            choices: { 'awsw-pulse': '3', 'awsw-dbp': '3', 'awsw-agitation': '4' },
            checks: {},
            aws: dummy, news2: dummy, mews: dummy, sirs: dummy, abcd2: dummy,
            heart: dummy, graceRes: dummy, wells: dummy, geneva: dummy, perc: dummy,
        });
        const wRow = summary.find((r) => r.key === 'aws-wetterling');
        assert.ok(wRow, 'buildSummaryRows must include aws-wetterling');
        assert.equal(wRow.display, '10 / 33');
        assert.equal(wRow.badgeText, 'Severe AWS (≥ 10)');
        assert.ok(formatSummaryText(summary).includes('AWS (Wetterling 1997): 10 / 33'));

        // MEWS reference band includes 40 bpm (≤ 40) and cites Subbe 2001 ORs
        const mewsHrRow = SCORE_CHEAT_SHEETS.mews.sections[0].rows.find((r) => r.item.startsWith('Heart Rate'));
        assert.equal(mewsHrRow.cells[1], '≤ 40');
        const mewsHigh = SCORE_CHEAT_SHEETS.mews.legend.find((l) => l.range === '≥ 5');
        assert.match(mewsHigh.outcome, /5\.4 \(95% CI 2\.8–10\.7\)/);
        assert.match(mewsHigh.outcome, /10\.9 \(95% CI 2\.2–55\.6\)/);

        // Legend table is wrapped inside a horizontally scrollable container on mobile
        const legendTable = w.document.querySelector('.cheat-sheet-legend-table');
        assert.ok(legendTable && legendTable.parentElement.classList.contains('score-summary-table-wrap'));

        // Scoped cheat sheet print adds is-printing-cheat-sheet and restores on afterprint
        const formContainer = w.document.querySelector('.form-container');
        let classDuringPrint = false;
        const origPrint = w.print;
        w.print = () => {
            classDuringPrint = formContainer.classList.contains('is-printing-cheat-sheet');
        };
        try {
            w.document.getElementById('cheat-sheet-print').click();
            await flush(10);
            assert.equal(classDuringPrint, true);
            assert.equal(formContainer.classList.contains('is-printing-cheat-sheet'), true);
            w.dispatchEvent(new w.Event('afterprint'));
            await flush(10);
            assert.equal(formContainer.classList.contains('is-printing-cheat-sheet'), false);
        } finally {
            w.print = origPrint;
        }
    });
});

afterAll(unload);
