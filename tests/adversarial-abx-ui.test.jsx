// @vitest-environment jsdom
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { loadSync, unload, setValue, click } from './helpers/page.jsx';
import AbxRenalDosing from '../src/pages/tools/AbxRenalDosing.jsx';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

function loadAbxUiDom(t) {
    const unhandledErrors = [];
    const win = loadSync(AbxRenalDosing, 'tools/abx-renal-dosing.html');
    const onError = (e) => { unhandledErrors.push(e.error || e.message); };
    win.addEventListener('error', onError);
    if (t && t.after) t.after(() => win.removeEventListener('error', onError));
    return { win, doc: win.document, unhandledErrors };
}

describe('M2 Adversarial UI & PWA Challenge: tools/abx-renal-dosing.html', () => {

    test('1. DOM Initialization & Structural Contract', (t) => {
        const { doc, unhandledErrors } = loadAbxUiDom(t);
        assert.equal(unhandledErrors.length, 0, 'No unhandled errors during load');

        // Required Input Elements
        const requiredIds = [
            'in-age', 'in-weight', 'in-height', 'in-scr',
            'btn-sex-m', 'btn-sex-f',
            'btn-rrt-none', 'btn-rrt-hd', 'btn-rrt-crrt',
            'btn-wt-auto', 'btn-wt-tbw', 'btn-wt-ibw', 'btn-wt-abw',
            'out-crcl', 'out-egfr', 'badge-crcl-tier', 'badge-egfr-tier',
            'out-weight-type', 'out-weight-used', 'out-bmi', 'out-ibw', 'out-abw', 'out-bsa', 'out-absgfr',
            'discordance-banner', 'discordance-heading', 'discordance-text',
            'abx-cards-container', 'rx-note-text', 'toast-msg'
        ];

        for (const id of requiredIds) {
            const el = doc.getElementById(id);
            assert.ok(el, `Element #${id} must exist in DOM`);
        }

        // Check initial default calculation
        const crclText = doc.getElementById('out-crcl').textContent;
        const egfrText = doc.getElementById('out-egfr').textContent;
        assert.ok(parseFloat(crclText) > 0, `Initial CrCl should be numeric, got: ${crclText}`);
        assert.ok(parseFloat(egfrText) > 0, `Initial eGFR should be numeric, got: ${egfrText}`);
    });

    test('2. Form Input Resilience: Empty, Zero, Negative, and NaN values do NOT throw uncaught DOM exceptions', (t) => {
        const { win, doc, unhandledErrors } = loadAbxUiDom(t);

        const stressValues = [
            '', '0', '-1', '-50', '-999', 'abc', 'NaN', 'undefined', 'null', '0.0000', '99999'
        ];

        const inputs = ['in-age', 'in-weight', 'in-height', 'in-scr'];

        // Fuzz each field individually
        for (const inputId of inputs) {
            for (const val of stressValues) {
                setValue(doc.getElementById(inputId), val);
            }
        }

        // Fuzz all fields simultaneously
        for (const val of stressValues) {
            inputs.forEach(id => { setValue(doc.getElementById(id), val); });
        }

        assert.equal(unhandledErrors.length, 0, `Unhandled exceptions occurred during input fuzzing: ${JSON.stringify(unhandledErrors)}`);
    });

    test('3. Tactile Stepper Clamping: Minus buttons do not drive values below biological minimums', (t) => {
        const { doc } = loadAbxUiDom(t);

        const ageDec = doc.querySelector('button[aria-label="Decrease age"]');
        const ageInc = doc.querySelector('button[aria-label="Increase age"]');
        const wtDec = doc.querySelector('button[aria-label="Decrease weight"]');
        const htDec = doc.querySelector('button[aria-label="Decrease height"]');
        const scrDec = doc.querySelector('button[aria-label="Decrease creatinine"]');

        // Step Age down past min (initial 65 -> set to 2 -> step -1 twice -> min 1)
        setValue(doc.getElementById('in-age'), '2');
        click(ageDec);
        assert.equal(doc.getElementById('in-age').value, '1', 'Age reaches min 1');
        click(ageDec);
        assert.equal(doc.getElementById('in-age').value, '1', 'Age clamps at min 1');

        // Step Age up past max (set to 119 -> step +1 twice -> max 120)
        setValue(doc.getElementById('in-age'), '119');
        click(ageInc);
        assert.equal(doc.getElementById('in-age').value, '120', 'Age reaches max 120');
        click(ageInc);
        assert.equal(doc.getElementById('in-age').value, '120', 'Age clamps at max 120');

        // Step Weight down past min (set to 21 -> step -1 twice -> min 20)
        setValue(doc.getElementById('in-weight'), '21');
        click(wtDec);
        click(wtDec);
        assert.equal(doc.getElementById('in-weight').value, '20', 'Weight clamps at min 20');

        // Step Height down past min (set to 81 -> step -1 twice -> min 80)
        setValue(doc.getElementById('in-height'), '81');
        click(htDec);
        click(htDec);
        assert.equal(doc.getElementById('in-height').value, '80', 'Height clamps at min 80');

        // Step SCr down past min (set to 0.2 -> step -0.1 twice -> min 0.1)
        setValue(doc.getElementById('in-scr'), '0.2');
        assert.ok(scrDec, 'Decrement button for in-scr must exist');
        click(scrDec);
        click(scrDec);
        assert.equal(doc.getElementById('in-scr').value, '0.1', 'SCr clamps at min 0.1');
    });

    test('4. Discordance Banner Activation: Triggers when CrCl and eGFR place patient in different dosage tiers', (t) => {
        const { doc } = loadAbxUiDom(t);
        const banner = doc.getElementById('discordance-banner');
        const heading = doc.getElementById('discordance-heading');
        const text = doc.getElementById('discordance-text');

        // Discordant Clinical Case: Elderly, low weight female with borderline high SCr
        // Age 75, Female, Weight 45kg, Height 150cm, SCr 1.2 mg/dL
        // CrCl ~ 28.8 mL/min (Tier 10-29: Severe) vs eGFR ~ 47.2 mL/min/1.73m² (Tier 30-50: Moderate)
        setValue(doc.getElementById('in-age'), '75');
        setValue(doc.getElementById('in-weight'), '45');
        setValue(doc.getElementById('in-height'), '150');
        setValue(doc.getElementById('in-scr'), '1.2');
        click(doc.getElementById('btn-sex-f'));

        assert.ok(banner.classList.contains('active-discordant'), 'Banner must have active-discordant class');
        assert.notEqual(banner.style.display, 'none', 'Banner must be visible when discordant');
        assert.ok(heading.textContent.includes('Discordance'), 'Heading flags discordance');
        assert.ok(text.textContent.includes('narrow therapeutic index'), 'Guidance includes narrow therapeutic index warning');
        assert.ok(text.textContent.includes('Vancomycin'), 'Guidance mentions Vancomycin conservative clearance');

        // Concordant Clinical Case: Young healthy male with normal parameters
        // Age 30, Male, Weight 70kg, Height 175cm, SCr 0.9 mg/dL
        setValue(doc.getElementById('in-age'), '30');
        setValue(doc.getElementById('in-weight'), '70');
        setValue(doc.getElementById('in-height'), '175');
        setValue(doc.getElementById('in-scr'), '0.9');
        click(doc.getElementById('btn-sex-m'));

        assert.ok(banner.classList.contains('concordant'), 'Banner must have concordant class');
        assert.ok(heading.textContent.includes('Concordant'), 'Heading confirms concordance');

        // Dialysis Case: HD suppresses discordance banner (fixed clearance mode)
        click(doc.getElementById('btn-rrt-hd'));
        assert.equal(banner.style.display, 'none', 'HD suppresses discordance banner');

        click(doc.getElementById('btn-rrt-crrt'));
        assert.equal(banner.style.display, 'none', 'CRRT suppresses discordance banner');
    });

    test('5. Indication Filtering Engine & Overrides in UI', (t) => {
        const { doc } = loadAbxUiDom(t);

        // 1. Filter by Meningitis
        click(doc.getElementById('chip-meningitis'));
        assert.equal(doc.getElementById('active-indication-badge').textContent, 'Community-Acquired Meningitis / CNS Infection');
        assert.equal(doc.getElementById('indication-guidance-box').style.display, 'block');

        // Ceftriaxone in Meningitis must show 2g q12h high-dose CNS override
        const ceftCard = doc.getElementById('abx-card-ceftriaxone');
        assert.ok(ceftCard, 'Ceftriaxone card must be displayed in Meningitis');
        const ceftDoseHud = ceftCard.querySelector('.dose-hud-value').textContent;
        const ceftFreqHud = ceftCard.querySelector('.dose-hud-freq').textContent;
        assert.equal(ceftDoseHud, '2g', 'Meningitis overrides Ceftriaxone to 2g');
        assert.equal(ceftFreqHud, 'q12h', 'Meningitis overrides Ceftriaxone frequency to q12h');

        // 2. Filter by CAP
        click(doc.getElementById('chip-cap'));
        assert.equal(doc.getElementById('active-indication-badge').textContent, 'Community-Acquired Pneumonia (CAP)');
        const capCards = doc.querySelectorAll('.abx-card');
        assert.ok(capCards.length >= 2, 'CAP should display indicated drugs');

        // 3. Filter by All
        click(doc.getElementById('chip-all'));
        assert.equal(doc.getElementById('active-indication-badge').textContent, 'All Antimicrobials');
        assert.equal(doc.getElementById('indication-guidance-box').style.display, 'none');
        const allCards = doc.querySelectorAll('.abx-card');
        assert.ok(allCards.length >= 12, 'All antimicrobials should show at least 12 drugs');

        // Verify 8 core drugs are all present
        const coreDrugs = ['ceftriaxone', 'cefepime', 'ampicillin', 'levofloxacin', 'meropenem', 'pip_tazo', 'vancomycin', 'ciprofloxacin'];
        for (const cd of coreDrugs) {
            assert.ok(doc.getElementById(`abx-card-${cd}`), `Core drug card #abx-card-${cd} must be rendered`);
        }
    });

    test('6. 6-Tier Stanford Table Expand/Collapse & Dynamic Tier Highlighting', (t) => {
        const { doc } = loadAbxUiDom(t);

        const btn = doc.getElementById('btn-exp-ceftriaxone');
        const exp = doc.getElementById('exp-ceftriaxone');
        assert.ok(btn && exp, 'Expand trigger and container exist for Ceftriaxone');
        assert.equal(btn.getAttribute('aria-expanded'), 'false');
        assert.ok(!exp.classList.contains('open'));

        // Toggle open
        click(btn);
        assert.equal(btn.getAttribute('aria-expanded'), 'true');
        assert.ok(exp.classList.contains('open'));

        // Check active tier is highlighted
        const activeRow = exp.querySelector('tr.active-tier');
        assert.ok(activeRow, 'Active renal tier row must have class active-tier');

        // Toggle closed
        click(btn);
        assert.equal(btn.getAttribute('aria-expanded'), 'false');
        assert.ok(!exp.classList.contains('open'));
    });

    test('7. Zero-PHI Clinical Prescription Note & Toast Notification Verification', async (t) => {
        const { win, doc } = loadAbxUiDom(t);

        // Explicitly select an indication and antimicrobial (per clinical safety gate)
        click(doc.getElementById('chip-cap'));
        click(doc.querySelector('#abx-table-body tr[data-drug="ceftriaxone"] .btn-table-action.primary'));
        const note = doc.getElementById('rx-note-text').textContent;

        // Strict Zero-PHI Check (HIPAA / PDPA invariants)
        const phiPatterns = [
            /\bHN\b/i,
            /\bHospital\s*Number\b/i,
            /\bPatient\s*Name\b/i,
            /\bCitizen\s*ID\b/i,
            /\bDOB\b/i,
            /\bDate\s*of\s*Birth\b/i,
            /\bPhone\b/i,
            /\bAddress\b/i
        ];

        for (const pat of phiPatterns) {
            assert.ok(!pat.test(note), `Prescription note contains forbidden PHI marker matching: ${pat}`);
        }

        // Clinical Units Check (AGENTS.md mandatory explicit units)
        assert.ok(note.includes('CrCl') || note.includes('mL/min'), 'Note includes clearance units');
        assert.ok(note.includes('kg'), 'Note includes weight units');

        // Mock modern navigator.clipboard
        let copiedText = '';
        win.navigator.clipboard = {
            writeText: async (t) => {
                copiedText = t;
                return Promise.resolve();
            }
        };

        click(doc.getElementById('btn-copy-rx-note'));
        // Allow microtasks to execute
        await new Promise(resolve => setTimeout(resolve, 20));

        assert.equal(copiedText, note, 'Clipboard copied exact Zero-PHI note text');
        assert.equal(doc.getElementById('toast-msg').textContent, '✓ Prescription note copied (Zero-PHI compliant)');

        // Test fallback copy when clipboard fails
        const toast = doc.getElementById('toast-msg');
        win.navigator.clipboard.writeText = () => Promise.reject(new Error('Permission denied'));
        click(doc.getElementById('btn-copy-rx-note'));
        await new Promise(resolve => setTimeout(resolve, 20));
        assert.notEqual(toast.style.display, 'none', 'Fallback path shows the toast');
        assert.ok(toast.textContent.length > 0, 'Fallback path sets a toast message');
    });

    test('8. Clinical Ergonomics: 48px Touch Targets & Responsive Layout Design Tokens', () => {
        // The page's stylesheet, now its own file next to the page
        const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'pages', 'tools', 'abx-renal-dosing.css'), 'utf8');

        // Check 48px minimum touch target enforcement in CSS
        assert.ok(html.includes('.btn-step {'), 'CSS defines .btn-step');
        assert.ok(html.includes('height: 48px;'), 'CSS specifies 48px height');
        assert.ok(html.includes('min-height: 48px;'), 'CSS specifies 48px min-height');
        assert.ok(html.includes('min-width: 48px;'), 'CSS specifies 48px min-width');

        // Check Clean White clinical tone tokens (User directive: No dark mode)
        assert.ok(!/--paper:\s*#/.test(html), 'Paper comes from the shared navy token system, not a local literal');
        assert.ok(html.includes('--surface-card: #ffffff;'), 'Uses pure white card surface');
        assert.ok(html.includes('.theme-neutral'), 'Body uses .theme-neutral');

        // Check mobile responsive breakpoints
        assert.ok(html.includes('@media (max-width: 1024px)'), 'Includes 1024px breakpoint for tablet/mobile stacked columns');
        assert.ok(html.includes('@media (max-width: 480px)'), 'Includes 480px breakpoint for mobile single-column clearance grid');
    });
});

afterAll(unload);
