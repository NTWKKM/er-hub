// @vitest-environment jsdom
// Clinical unit tests and Thailand CPG 2018 & 2022 dosing execution verification for the TB Weight-Based Dosing Calculator.
// The page keeps its original DOM script (src/pages/tools/scripts/tb-calculator.js), so the suite drives the rendered page.
import { describe, test, afterAll } from 'vitest';
import assert from 'node:assert/strict';
import { act } from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { loadSync, unload, renderedHtml, setValue, click } from './helpers/page.jsx';
import TbCalculator from '../src/pages/tools/TbCalculator.jsx';

afterAll(unload);

describe('TB Weight-Based Dosing Calculator Clinical Verification', () => {

    test('the page and its script carry the Thailand CPG 2018 & 2022 clinical elements', () => {
        // Text the page writes only for some inputs lives in its script, as it did in the static page source
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html')) + fs.readFileSync(path.join(__dirname, '../src/pages/tools/tbCalculatorModel.js'), 'utf8');

        // Check CPG citation
        assert.ok(html.includes('2561 & 2565 (2022)'), 'Should cite Thailand CPG 2018 & 2022');

        // Check Adult 4-FDC & 2-FDC
        assert.ok(html.includes('H75/R150/Z400/E275'), 'Should include Adult 4-FDC composition');
        assert.ok(html.includes('H150/R300'), 'Should include Adult 2-FDC composition');

        // Check Pediatric mg/kg formulas
        assert.ok(html.includes('10 (10-15) mg/kg/day'), 'Should include child Isoniazid mg/kg formula');
        assert.ok(html.includes('15 (10-20) mg/kg/day'), 'Should include child Rifampicin mg/kg formula');
        assert.ok(html.includes('35 (30-40) mg/kg/day'), 'Should include child Pyrazinamide mg/kg formula');
        assert.ok(html.includes('20 (15-25) mg/kg/day'), 'Should include child Ethambutol mg/kg formula');

        // Check Pediatric Dispersible FDCs
        assert.ok(html.includes('RHZ 75/50/150'), 'Should include child 3-FDC dispersible composition');
        assert.ok(html.includes('RH 75/50'), 'Should include child 2-FDC dispersible composition');

        // Check Renal Failure adjustments (CrCl < 30 / HD)
        assert.ok(html.includes('3 ครั้ง/สัปดาห์'), 'Should specify 3x/week for Z & E in renal failure');
        assert.ok(html.includes('ถ้าฟอกไต ให้หลังฟอกไต'), 'Should specify post-hemodialysis administration, conditional on dialysis');

        // Check Hepatoxicity & H-monoresistance
        assert.ok(html.includes('6(H)RZELfx'), 'Should include 6HRZELfx regimen for H-monoresistance');
        assert.ok(html.includes('Levofloxacin'), 'Should include Levofloxacin for H-monoresistance');

        // Check TPT Regimens
        assert.ok(html.includes('3HP'), 'Should include 3HP preventive regimen');
        assert.ok(html.includes('1HP'), 'Should include 1HP preventive regimen');
        assert.ok(html.includes('4R'), 'Should include 4R preventive regimen');
        assert.ok(html.includes('3HR'), 'Should include 3HR preventive regimen');
        assert.ok(html.includes('6H'), 'Should include 6H preventive regimen');

        // Check MDR-TB Bedaquiline summary & dropdown options
        assert.ok(html.includes('Bedaquiline'), 'Should include Bedaquiline in MDR-TB section');
        assert.ok(html.includes('Group A'), 'Should include WHO Group A classification');
        assert.ok(html.includes('mdr-shorter'), 'Should include mdr-shorter dropdown option');
        assert.ok(html.includes('mdr-longer'), 'Should include mdr-longer dropdown option');
        assert.ok(!html.includes('value="mdr"'), 'Should remove legacy value="mdr" dropdown option');
    });

    test('Execution Test: Adult 4-FDC tablet weight boundaries calculation correctness', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        function runCalcAtWeight(w, patientType = 'adult-standard') {
            const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
            const doc = dom.window.document;
            const wInput = doc.getElementById('tb-weight');
            const typeSelect = doc.getElementById('tb-patient-type');

            setValue(wInput, w);
            setValue(typeSelect, patientType);

            // Trigger calculateTBDoses

            const fdcText = doc.getElementById('fdc-4-val').innerText;
            const hVal = doc.getElementById('adult-h-val').innerText;
            const rVal = doc.getElementById('adult-r-val').innerText;

            return { fdcText, hVal, rVal };
        }

        // Test Band < 35 kg -> คำนวณรายบุคคล
        const b30 = runCalcAtWeight(30);
        assert.ok(b30.fdcText.includes('< 35 kg'), `Weight 30kg should specify per-kg calculation (< 35 kg), got: ${b30.fdcText}`);

        // Test Band 35 - 49 kg -> ≈3 tabs (H300 R450 Z1000 E800)
        const b35 = runCalcAtWeight(35);
        assert.ok(b35.fdcText.includes('3 เม็ด'), `Weight 35kg (boundary) should give ≈3 tabs 4-FDC, got: ${b35.fdcText}`);
        assert.strictEqual(b35.hVal, '300 mg/day');
        assert.strictEqual(b35.rVal, '450 mg/day');

        const b49 = runCalcAtWeight(49);
        assert.ok(b49.fdcText.includes('3 เม็ด'), `Weight 49kg (boundary) should give ≈3 tabs 4-FDC, got: ${b49.fdcText}`);

        // Test Band 50 - 69 kg -> ≈4 tabs (H300 R600 Z1500 E1000)
        const b50 = runCalcAtWeight(50);
        assert.ok(b50.fdcText.includes('4 เม็ด'), `Weight 50kg (boundary) should give ≈4 tabs 4-FDC, got: ${b50.fdcText}`);
        assert.strictEqual(b50.rVal, '600 mg/day');

        const b69 = runCalcAtWeight(69);
        assert.ok(b69.fdcText.includes('4 เม็ด'), `Weight 69kg should give ≈4 tabs 4-FDC, got: ${b69.fdcText}`);

        // Test Band >= 70 kg -> คำนวณรายบุคคล (ค่าอ้างอิง Z2000/E1200)
        const b70 = runCalcAtWeight(70);
        assert.ok(b70.fdcText.includes('70 kg'), `Weight 70kg should specify individual calculation (≥ 70 kg), got: ${b70.fdcText}`);
    });

    test('Execution Test: Pediatric dispersible FDC, LFX max cap (1500mg), and TPT 3HP patient type branch', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        function runChildCalc(w, patientType = 'pediatric') {
            const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
            const doc = dom.window.document;
            setValue(doc.getElementById('tb-weight'), w);
            setValue(doc.getElementById('tb-patient-type'), patientType);
            return {
                rhzVal: doc.getElementById('child-rhz-val').innerText,
                rhVal: doc.getElementById('child-rh-val').innerText,
                tpt3hp: doc.getElementById('tpt-3hp-val').innerText,
                warning: doc.getElementById('clinical-warning').innerText
            };
        }

        assert.ok(runChildCalc(5).rhzVal.includes('1 เม็ด'), 'Child 5kg should get 1 tab');
        assert.ok(runChildCalc(10).rhzVal.includes('2 เม็ด'), 'Child 10kg should get 2 tabs');
        assert.ok(runChildCalc(14).rhzVal.includes('3 เม็ด'), 'Child 14kg should get 3 tabs');
        assert.ok(runChildCalc(20).rhzVal.includes('4 เม็ด'), 'Child 20kg should get 4 tabs');

        // Test Pediatric LFX max cap = 1500 mg (CPG 2022 Table 7.1)
        const domH = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const docH = domH.window.document;
        setValue(docH.getElementById('tb-weight'), 110);
        setValue(docH.getElementById('tb-patient-type'), 'pediatric');
        setValue(docH.getElementById('tb-special'), 'h-mono');
        assert.ok(docH.getElementById('clinical-warning').innerHTML.includes('1500 mg/day'), 'Pediatric LFX max cap should be 1500 mg/day');

        // Test TPT 3HP patient type branch: pediatric > 30kg gets H700/Rpt750 vs adult >= 30kg gets H900/Rpt900
        const childOver30 = runChildCalc(35, 'pediatric');
        assert.strictEqual(childOver30.tpt3hp, 'H 700 mg + Rpt 750 mg', 'Pediatric 35kg should get H 700 mg + Rpt 750 mg');

        const adultOver30 = runChildCalc(35, 'adult-standard');
        assert.strictEqual(adultOver30.tpt3hp, 'H 900 mg + Rpt 900 mg', 'Adult 35kg should get H 900 mg + Rpt 900 mg');
    });

    test('Execution Test: H-monoresistance 6(H)RZELfx regimen dosage table (CPG 2022 Section 5.3)', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        function runHMonoCalc(w, patientType = 'adult-standard') {
            const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
            const doc = dom.window.document;
            setValue(doc.getElementById('tb-weight'), w);
            setValue(doc.getElementById('tb-patient-type'), patientType);
            setValue(doc.getElementById('tb-special'), 'h-mono');
            return {
                hmonoActive: doc.getElementById('result-hmono').classList.contains('active'),
                rVal: doc.getElementById('hmono-r-val').innerText,
                zVal: doc.getElementById('hmono-z-val').innerText,
                eVal: doc.getElementById('hmono-e-val').innerText,
                lfxVal: doc.getElementById('hmono-lfx-val').innerText,
                hHighVal: doc.getElementById('hmono-h-val').innerText,
                note: doc.getElementById('clinical-note-text').innerText
            };
        }

        // Test adult <50kg (45kg): Lfx 750mg
        const a45 = runHMonoCalc(45);
        assert.strictEqual(a45.hmonoActive, true, '#result-hmono should be active');
        assert.strictEqual(a45.lfxVal, '750 mg/day');
        assert.strictEqual(a45.rVal, '450 mg/day');
        assert.strictEqual(a45.zVal, '1000 mg/day');
        assert.strictEqual(a45.eVal, '800 mg/day');
        assert.strictEqual(a45.hHighVal, '400 mg/day');
        assert.ok(a45.note.includes('H-monoresistance Regimen [6(H)RZELfx x 6 เดือน]'));

        // Test adult High-dose H boundary at 29, 30, 34, 35 kg (CPG Table 6.3 30-35kg band = 400mg)
        const a29 = runHMonoCalc(29);
        assert.strictEqual(a29.hHighVal, '363 mg/day', '29kg fallback should be 363 mg/day');

        const a30 = runHMonoCalc(30);
        assert.strictEqual(a30.hHighVal, '400 mg/day', '30kg boundary should be 400 mg/day');

        const a34 = runHMonoCalc(34);
        assert.strictEqual(a34.hHighVal, '400 mg/day', '34kg boundary should be 400 mg/day');

        const a35 = runHMonoCalc(35);
        assert.strictEqual(a35.hHighVal, '400 mg/day', '35kg boundary should be 400 mg/day');

        // Test adult >=50kg (60kg): Lfx 1000mg
        const a60 = runHMonoCalc(60);
        assert.strictEqual(a60.lfxVal, '1000 mg/day');
        assert.strictEqual(a60.rVal, '600 mg/day');
        assert.strictEqual(a60.zVal, '1500 mg/day');
        assert.strictEqual(a60.eVal, '1000 mg/day');

        // Test pediatric (20kg): Lfx 300mg (15 mg/kg)
        const c20 = runHMonoCalc(20, 'pediatric');
        assert.strictEqual(c20.lfxVal, '300 mg/day');
        assert.strictEqual(c20.rVal, '300 mg/day');
    });

    test('Execution Test: Multi-warning stacking and universal EMR note renal/liver alerts', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        // Test 1: H-mono + ckd-severe + abnormal liver stacking
        const dom1 = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const doc1 = dom1.window.document;
        setValue(doc1.getElementById('tb-weight'), 50);
        setValue(doc1.getElementById('tb-special'), 'h-mono');
        setValue(doc1.getElementById('tb-renal'), 'ckd-severe');
        setValue(doc1.getElementById('tb-liver'), 'abnormal');

        const warningHTML = doc1.getElementById('clinical-warning').innerHTML;
        const noteText = doc1.getElementById('clinical-note-text').innerText;

        assert.ok(warningHTML.includes('H-monoresistance'), 'Warning box should contain H-mono callout');
        assert.ok(warningHTML.includes('ไตวายรุนแรง (CrCl &lt; 30 หรือฟอกไต)'), 'Warning box should contain updated Renal wording');
        assert.ok(warningHTML.includes('ตับอักเสบ'), 'Warning box should contain Liver callout');
        assert.ok(noteText.includes('⚠️ หมายเหตุปรับยาตามภาวะไต (CrCl < 30 หรือฟอกไต)'), 'EMR note should contain updated renal warning note');
        assert.ok(noteText.includes('⚠️ หมายเหตุภาวะตับ'), 'EMR note should contain liver warning note');

        // Test 2: MDR-longer + Amikacin checked + ckd-severe
        const dom2 = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const doc2 = dom2.window.document;
        setValue(doc2.getElementById('tb-weight'), 50);
        setValue(doc2.getElementById('tb-special'), 'mdr-longer');
        setValue(doc2.getElementById('tb-renal'), 'ckd-severe');
        const amCb = doc2.querySelector('.mdr-drug[value="am"]');
        if (amCb && !amCb.checked) click(amCb);

        const warningHTML2 = doc2.getElementById('clinical-warning').innerHTML;
        const noteText2 = doc2.getElementById('clinical-note-text').innerText;

        assert.ok(warningHTML2.includes('Amikacin + ไตวายรุนแรง'), 'Warning box should contain Amikacin nephrotoxicity alert');
        assert.ok(noteText2.includes('Amikacin (Nephrotoxic)'), 'EMR note should contain Amikacin renal adjustment note');
    });

    test('Execution Test: Context-aware inline table warnings & drug specificity', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        // Test 1: TPT Drug Specificity — TPT has H, so ckd-severe gives NO renal warning, but abnormal liver gives liver warning
        const domTPT = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const docTPT = domTPT.window.document;
        setValue(docTPT.getElementById('tb-weight'), 50);
        setValue(docTPT.getElementById('tb-special'), 'tpt');
        setValue(docTPT.getElementById('tb-renal'), 'ckd-severe');
        setValue(docTPT.getElementById('tb-liver'), 'abnormal');

        const tptWarnHTML = docTPT.getElementById('inline-warn-tpt').innerHTML;
        assert.strictEqual(tptWarnHTML.includes('ไตวายรุนแรง'), false, 'TPT inline warning should NOT contain renal alert (no Z/E/Am in TPT)');
        assert.ok(tptWarnHTML.includes('ตับอักเสบ'), 'TPT inline warning should contain liver alert for H');

        // Test 2: H-mono inline warning — shows both Z/E renal and liver alerts
        const domHMono = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const docHMono = domHMono.window.document;
        setValue(docHMono.getElementById('tb-weight'), 50);
        setValue(docHMono.getElementById('tb-special'), 'h-mono');
        setValue(docHMono.getElementById('tb-renal'), 'ckd-severe');
        setValue(docHMono.getElementById('tb-liver'), 'abnormal');

        const hmonoWarnHTML = docHMono.getElementById('inline-warn-hmono').innerHTML;
        assert.ok(hmonoWarnHTML.includes('Z/E/LFX ในสูตรนี้ต้องปรับเป็น 3 วัน/สัปดาห์'), 'H-mono inline warning should list Z/E renal adjustment');
        assert.ok(hmonoWarnHTML.includes('ในสูตรนี้มีผลต่อตับ'), 'H-mono inline warning should list liver risk');

        // Test 2b: Verify H-mono table dosage cells & rxNote lines display 3 วัน/สัปดาห์ when renal === ckd-severe
        const hmonoZVal = docHMono.getElementById('hmono-z-val').innerText;
        const hmonoEVal = docHMono.getElementById('hmono-e-val').innerText;
        const hmonoZWarnText = docHMono.getElementById('hmono-z-warn').innerText;
        const hmonoNote = docHMono.getElementById('clinical-note-text').innerText;

        assert.ok(hmonoZVal.includes('3 วัน/สัปดาห์'), 'H-mono Z table cell should state 3 วัน/สัปดาห์ when renal === ckd-severe');
        assert.ok(hmonoEVal.includes('3 วัน/สัปดาห์'), 'H-mono E table cell should state 3 วัน/สัปดาห์ when renal === ckd-severe');
        assert.ok(hmonoZWarnText.includes('ปรับกิน 3 วัน/สัปดาห์'), 'H-mono Z dose warn badge should display short warning');
        assert.ok(hmonoNote.includes('- PZA (1250mg) [3 วัน/สัปดาห์]:'), 'H-mono rxNote PZA line should specify [3 วัน/สัปดาห์]');
        assert.ok(hmonoNote.includes('- EMB (750mg) [3 วัน/สัปดาห์]:'), 'H-mono rxNote EMB line should specify [3 วัน/สัปดาห์]');

        // Test 3: MDR-longer dynamic checkbox update
        const domLonger = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const docLonger = domLonger.window.document;
        setValue(docLonger.getElementById('tb-weight'), 50);
        setValue(docLonger.getElementById('tb-special'), 'mdr-longer');
        setValue(docLonger.getElementById('tb-renal'), 'ckd-severe');

        // Check Cfz & Bdq only (no renal-adjusted drugs; Lfx goes to 3x/week since v3.12.0)
        if (!docLonger.querySelector('.mdr-drug[value="cfz"]').checked) click(docLonger.querySelector('.mdr-drug[value="cfz"]'));
        if (!docLonger.querySelector('.mdr-drug[value="bdq"]').checked) click(docLonger.querySelector('.mdr-drug[value="bdq"]'));

        let longerWarnHTML = docLonger.getElementById('inline-warn-mdr-longer').innerHTML;
        assert.strictEqual(longerWarnHTML.includes('ไตวายรุนแรง'), false, 'MDR-longer inline warning should be clean when no renal drugs are checked');

        // Check Amikacin dynamically
        if (!docLonger.querySelector('.mdr-drug[value="am"]').checked) click(docLonger.querySelector('.mdr-drug[value="am"]'));

        longerWarnHTML = docLonger.getElementById('inline-warn-mdr-longer').innerHTML;
        assert.ok(longerWarnHTML.includes('AM ปรับเป็น 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)'), 'MDR-longer inline warning should state 2-3x/week for AM when checked');
        assert.strictEqual(longerWarnHTML.includes('AM ในสูตรนี้ต้องปรับเป็น 3 วัน/สัปดาห์'), false, 'AM must not be grouped under 3 days/week');
    });

    test('Execution Test: MDR/RR-TB Shorter Bdq Regimen weight boundaries (CPG 2022 Table 6.3)', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        function runShorterCalc(w) {
            const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
            const doc = dom.window.document;
            setValue(doc.getElementById('tb-weight'), w);
            setValue(doc.getElementById('tb-special'), 'mdr-shorter');
            return {
                html: doc.getElementById('mdr-shorter-output').innerHTML,
                note: doc.getElementById('clinical-note-text').innerText
            };
        }

        // Test <30kg safeguard
        const under30 = runShorterCalc(25);
        assert.ok(under30.html.includes('น้ำหนัก &lt; 30 kg — ปรึกษาผู้เชี่ยวชาญ'));
        assert.ok(under30.note.includes('น้ำหนัก < 30 kg'));

        // Weight 35kg (band 30-35)
        const w35 = runShorterCalc(35);
        assert.ok(w35.html.includes('500 mg/day'), 'Pto at 35kg should be 500mg');
        assert.ok(w35.html.includes('1000 mg/day'), 'Z at 35kg should be 1000mg');
        assert.ok(w35.html.includes('400 mg/day high-dose'), 'H at 35kg should be 400mg');
        assert.ok(w35.html.includes('800 mg/day'), 'E at 35kg should be 800mg');

        // Weight 36kg (band 36-45)
        const w36 = runShorterCalc(36);
        assert.ok(w36.html.includes('500 mg/day'), 'Pto at 36kg should be 500mg');
        assert.ok(w36.html.includes('1000 mg/day'), 'Z at 36kg should be 1000mg');

        // Weight 55kg (band 46-55)
        const w55 = runShorterCalc(55);
        assert.ok(w55.html.includes('750 mg/day'), 'Pto at 55kg should be 750mg');
        assert.ok(w55.html.includes('1500 mg/day'), 'Z at 55kg should be 1500mg');
        assert.ok(w55.html.includes('600 mg/day high-dose'), 'H at 55kg should be 600mg');
        assert.ok(w55.html.includes('1200 mg/day'), 'E at 55kg should be 1200mg');

        // Weight 56kg (band 56-70)
        const w56 = runShorterCalc(56);
        assert.ok(w56.html.includes('750 mg/day'), 'Pto at 56kg should be 750mg');
        assert.ok(w56.html.includes('1500 mg/day'), 'Z at 56kg should be 1500mg');

        // Weight 71kg (band >70)
        const w71 = runShorterCalc(71);
        assert.ok(w71.html.includes('1000 mg/day'), 'Pto at 71kg should be 1000mg');
        assert.ok(w71.html.includes('2000 mg/day'), 'Z at 71kg should be 2000mg');
        assert.ok(w71.html.includes('1200 mg/day'), 'E at 71kg should be 1200mg');
    });

    test('Execution Test: MDR/RR-TB Individualized Longer Regimen dosage table & selection validator (CPG 2022 Tables 6.4-6.6)', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));

        function runLongerCalc(w, checkedDrugs = []) {
            const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
            const doc = dom.window.document;
            setValue(doc.getElementById('tb-weight'), w);
            setValue(doc.getElementById('tb-special'), 'mdr-longer');
            
            checkedDrugs.forEach(val => {
                const cb = doc.querySelector(`.mdr-drug[value="${val}"]`);
                if (cb) if (!cb.checked) click(cb);
            });
            return {
                status: doc.getElementById('mdr-rule-status').innerText,
                doseHtml: doc.getElementById('mdr-dose-output').innerHTML,
                note: doc.getElementById('clinical-note-text').innerText
            };
        }

        // Test Selection Rules
        // 4 drugs from A+B -> ครบเกณฑ์ ไม่ต้องใช้ C
        const rule4AB = runLongerCalc(40, ['lfx', 'bdq', 'lzd', 'cfz']);
        assert.ok(rule4AB.status.includes('ครบเกณฑ์ ไม่ต้องใช้ C'), '4 A+B drugs should satisfy rule without C');

        // 3 drugs from A+B + 0 from C -> ⚠️ A+B=3 ต้องเพิ่ม Group C
        const rule3AB = runLongerCalc(40, ['lfx', 'bdq', 'lzd']);
        assert.ok(rule3AB.status.includes('ต้องเพิ่ม Group C'), '3 A+B with 0 C should warn to add Group C');

        // 3 drugs from A+B + 1 from C -> ✅ ครบเกณฑ์
        const rule3AB1C = runLongerCalc(40, ['lfx', 'bdq', 'lzd', 'e']);
        assert.ok(rule3AB1C.status.includes('ครบเกณฑ์'), '3 A+B with 1 C should satisfy rule');

        // 2 drugs from A+B + 2 from C -> ⚠️ A+B=2 ต้องเพิ่ม Group C อย่างน้อย 3 ตัว
        const rule2AB2C = runLongerCalc(40, ['lfx', 'bdq', 'e', 'z']);
        assert.ok(rule2AB2C.status.includes('ต้องเพิ่ม Group C อย่างน้อย 3 ตัว'), '2 A+B with 2 C should warn to add at least 3 C drugs');

        // 2 drugs from A+B + 3 from C -> ✅ ครบเกณฑ์
        const rule2AB3C = runLongerCalc(40, ['lfx', 'bdq', 'e', 'z', 'eto']);
        assert.ok(rule2AB3C.status.includes('ครบเกณฑ์'), '2 A+B with 3 C should satisfy rule');

        // Test Weight-based Dosing Table Output for 35, 45, 55, 70, 71 kg
        const allDrugs = ['lfx', 'mfx', 'bdq', 'lzd', 'cfz', 'cs', 'e', 'dlm', 'z', 'am', 'eto', 'pas', 'ipm'];

        // 35 kg (band 30-35)
        const d35 = runLongerCalc(35, allDrugs);
        assert.ok(d35.doseHtml.includes('3 เม็ด (250mg)'), 'Lfx at 35kg should be 3 tabs');
        assert.ok(d35.doseHtml.includes('2 แคปซูล (250mg)'), 'Cs at 35kg should be 2 caps');
        assert.ok(d35.doseHtml.includes('2.5mL'), 'Am at 35kg should be 2.5mL');
        assert.ok(d35.doseHtml.includes('2 เม็ด (250mg)'), 'Eto at 35kg should be 2 tabs');

        // 45 kg (band 36-45)
        const d45 = runLongerCalc(45, allDrugs);
        assert.ok(d45.doseHtml.includes('3 เม็ด (250mg)'), 'Lfx at 45kg should be 3 tabs');
        assert.ok(d45.doseHtml.includes('3mL'), 'Am at 45kg should be 3mL');

        // 55 kg (band 46-55)
        const d55 = runLongerCalc(55, allDrugs);
        assert.ok(d55.doseHtml.includes('4 เม็ด (250mg)'), 'Lfx at 55kg should be 4 tabs');
        assert.ok(d55.doseHtml.includes('1 เม็ด (600mg)'), 'Lzd at 55kg should be 1 tab');
        assert.ok(d55.doseHtml.includes('3 แคปซูล (250mg)'), 'Cs at 55kg should be 3 caps');

        // 70 kg (band 56-70)
        const d70 = runLongerCalc(70, allDrugs);
        assert.ok(d70.doseHtml.includes('4 เม็ด (250mg)'), 'Lfx at 70kg should be 4 tabs');
        assert.ok(d70.doseHtml.includes('4mL'), 'Am at 70kg should be 4mL');

        // 71 kg (band >70)
        const d71 = runLongerCalc(71, allDrugs);
        assert.ok(d71.doseHtml.includes('4 เม็ด (500mg)'), 'PZA at 71kg should be 4 tabs');
        assert.ok(d71.doseHtml.includes('4 เม็ด (250mg)'), 'Eto at 71kg should be 4 tabs');
    });

    test('Execution Test: MDR/RR-TB BPaL / BPaLM WHO 2025/2026 6-month regimen display & EMR note generation', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));
        const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const doc = dom.window.document;

        setValue(doc.getElementById('tb-weight'), 55);
        setValue(doc.getElementById('tb-special'), 'mdr-bpal');

        const bpalBox = doc.getElementById('result-bpal');
        assert.ok(bpalBox.classList.contains('active'), 'BPaL result box should be active when mdr-bpal is selected');
        assert.ok(bpalBox.textContent.includes('Bedaquiline (B)'), 'Should contain Bedaquiline');
        assert.ok(bpalBox.textContent.includes('Pretomanid (Pa)'), 'Should contain Pretomanid');
        assert.ok(bpalBox.textContent.includes('Linezolid (L)'), 'Should contain Linezolid');
        assert.ok(bpalBox.textContent.includes('Moxifloxacin (M)'), 'Should contain Moxifloxacin');

        const note = doc.getElementById('clinical-note-text').textContent;
        assert.ok(note.includes('BPaL / BPaLM (WHO 2025/2026 6-Month Regimen)'), 'Clinical note should include BPaL/BPaLM header');
        assert.ok(note.includes('Bedaquiline: 400 mg OD x 2 wks, then 200 mg 3x/wk'), 'Clinical note should include Bdq loading/maintenance dose');
        assert.ok(note.includes('Pretomanid: 200 mg OD'), 'Clinical note should include Pretomanid dose');
        assert.ok(note.includes('Linezolid: 600 mg OD'), 'Clinical note should include Linezolid dose');
    });

    test('Execution Test: Hepatitis / DILI regimen options (WHO 2010 sections 8.3-8.4)', () => {
        const html = renderedHtml(loadSync(TbCalculator, 'tools/tb-calculator.html'));
        function runHep(regimen, { weight = 50, renal = 'normal', type = 'adult-standard' } = {}) {
            const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
            const doc = dom.window.document;
            setValue(doc.getElementById('tb-weight'), weight);
            setValue(doc.getElementById('tb-patient-type'), type);
            setValue(doc.getElementById('tb-renal'), renal);
            setValue(doc.getElementById('tb-liver'), 'abnormal');
            setValue(doc.getElementById('tb-special'), 'hepatitis');
            setValue(doc.getElementById('tb-hep-regimen'), regimen);
            // rows[drug] = { rx: recommended dose under the name, dose: calculated mg, note }
            const rows = {};
            doc.querySelectorAll('#hep-dose-output tr[data-drug]').forEach(tr => {
                const [name, dose, note] = tr.querySelectorAll('td');
                rows[tr.dataset.drug] = { rx: name.querySelector('small').textContent, dose: dose.textContent, note: note.textContent };
            });
            return {
                box: doc.getElementById('result-hepatitis'),
                adultActive: doc.getElementById('result-adult').classList.contains('active'),
                rows,
                summary: doc.getElementById('hep-regimen-summary').textContent,
                scope: doc.getElementById('hep-rechallenge-scope'),
                stepsShown: doc.getElementById('hep-rechallenge-steps').style.display !== 'none',
                warning: doc.getElementById('clinical-warning').innerHTML,
                note: doc.getElementById('clinical-note-text').textContent
            };
        }

        // Interim: no hepatotoxic drug; 50 kg -> E 1000, Lfx 1000, S 750 or Am 750 (15 mg/kg), each with its recommended dose
        const interim = runHep('interim');
        assert.ok(interim.box.classList.contains('active'), 'Hepatitis box should be active');
        assert.ok(!interim.adultActive, 'Standard adult box should be hidden');
        assert.deepStrictEqual(Object.keys(interim.rows), ['e', 'lfx', 's', 'am'], 'Interim regimen must hold no H, R or Z');
        assert.strictEqual(interim.rows.e.dose, '1000 mg/day');
        assert.strictEqual(interim.rows.e.rx, '15 (15-20) mg/kg/day • max 1,200 mg');
        assert.strictEqual(interim.rows.lfx.dose, '1000 mg/day');
        assert.strictEqual(interim.rows.lfx.rx, '< 50 kg: 750 mg/day • ≥ 50 kg: 1,000 mg/day');
        assert.strictEqual(interim.rows.s.dose, '750 mg IM/IV วันละครั้ง');
        assert.strictEqual(interim.rows.s.rx, '15 (12-18) mg/kg/day • max 1 g');
        assert.ok(interim.rows.s.note.includes('อายุ > 59 ปี ลดเป็น 500 mg'), 'Elderly streptomycin is 10 mg/kg');
        assert.strictEqual(interim.rows.am.dose, '750 mg IM/IV วันละครั้ง');
        assert.strictEqual(interim.rows.am.rx, '15 (15-20) mg/kg/day • max 1 g');
        assert.ok(interim.note.includes('Ethambutol (E): 1000 mg/day [15 (15-20) mg/kg/day • max 1,200 mg]'), 'Note carries the recommended dose');
        assert.ok(!interim.warning.includes('เพื่อดูขนาดยาสูตรทางเลือก'), 'No pointer to the option once it is chosen');
        // Re-challenge needs AST/ALT < 2x ULN, total bilirubin < 1.5 mg/dL and resolved symptoms (NTP 2021 p. 62)
        // NTP 2021 order: H -> R -> Z at full dose, 1 week apart, labs within 1 week of each
        assert.ok(interim.note.includes('Re-challenge เมื่อ AST/ALT < 2x ULN, total bilirubin < 1.5 mg/dL และอาการหายแล้ว: H → 1 สัปดาห์ → R → 1 สัปดาห์ → Z'));
        assert.ok(interim.note.includes('ตรวจ AST/ALT และ total bilirubin ภายใน 1 สัปดาห์หลังเพิ่มยาแต่ละตัว'));
        assert.ok(interim.note.includes('ห้าม re-challenge ถ้าเป็น fulminant hepatitis'));
        assert.ok(interim.stepsShown && interim.scope.style.display === 'none', 'Interim shows the general steps without a caveat');
        // The interim summary (screen and note) restarts drugs only under the full re-challenge condition
        const fullCondition = 'จนกว่า AST/ALT < 2x ULN, total bilirubin < 1.5 mg/dL และอาการหายแล้ว แล้วเริ่มยาใหม่ทีละตัว';
        assert.ok(interim.summary.includes(fullCondition), 'Interim summary requires resolved symptoms');
        assert.ok(interim.note.includes(`Hepatitis / DILI Regimen [E + Lfx + S (หรือ Am)]: ชั่วคราว ${fullCondition}`), 'Note summary requires resolved symptoms');

        // Z implicated: 2HRE/7HR, no Z
        const noZ = runHep('no-z');
        assert.ok(noZ.summary.startsWith('2HRE / 7HR'));
        assert.deepStrictEqual(Object.keys(noZ.rows), ['h', 'r', 'e']);
        assert.strictEqual(noZ.rows.h.dose, '300 mg/day');
        assert.strictEqual(noZ.rows.r.dose, '600 mg/day');
        assert.ok(noZ.note.includes('Hepatitis / DILI Regimen [2HRE / 7HR]'));
        assert.ok(noZ.note.includes('H → 1 สัปดาห์ → R; ไม่เริ่ม Z ซ้ำ'), 'No Z re-start when Z is implicated');

        // H implicated: 6-9 RZE; R implicated: 2HES/10HE
        const noH = runHep('no-h');
        assert.deepStrictEqual(Object.keys(noH.rows), ['r', 'z', 'e']);
        assert.strictEqual(noH.rows.z.dose, '1500 mg/day');
        assert.ok(noH.note.includes('; ไม่เริ่ม H ซ้ำ (H เป็นสาเหตุ)'), 'No H re-start when H is implicated');
        assert.ok(!noH.note.includes('H →') && !noH.note.includes('→ H'));
        assert.ok(noH.scope.textContent.includes('ไม่เริ่ม H ซ้ำ'));
        // Prior jaundice still bars Z when H is out, and the 2HRE/7HR fallback is unavailable: screen and note agree
        assert.ok(noH.note.includes('R → 1 สัปดาห์ → Z (ถ้าเคยตัวเหลือง ไม่เริ่ม Z และใช้ 2HRE/7HR ไม่ได้ — ปรึกษาผู้เชี่ยวชาญ)'));
        assert.ok(noH.scope.textContent.includes('ถ้าเคยตัวเหลือง ไม่เริ่ม Z และใช้ 2HRE / 7HR ไม่ได้'));
        const noR = runHep('no-r');
        assert.ok(noR.summary.startsWith('2HES / 10HE'));
        assert.deepStrictEqual(Object.keys(noR.rows), ['h', 'e', 's', 'am']);
        assert.ok(noR.note.includes('และอาการหายแล้ว: H; ไม่เริ่ม R ซ้ำ') && !noR.note.includes('→ R'), 'No R re-start when R is implicated');

        // H and R: 18-24 SE + Lfx; S and Am capped at 1 g; renal moves E/Lfx to 3 days/week and S/Am after dialysis
        const noHR = runHep('no-hr', { weight: 80, renal: 'ckd-severe' });
        assert.strictEqual(noHR.rows.s.dose, '1000 mg 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)');
        assert.strictEqual(noHR.rows.am.dose, '1000 mg 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)');
        assert.ok(noHR.note.includes('Streptomycin (S): 1000 mg 2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)'), 'Note carries the conditional dialysis timing');
        // No H or R in 18-24 SE + Lfx: no R/H re-challenge on screen or in the note
        assert.ok(!noHR.note.includes('Re-challenge เมื่อ'), 'No sequential R/H re-challenge for SE + Lfx');
        assert.ok(noHR.note.includes('ไม่ re-challenge H หรือ R'));
        assert.ok(!noHR.stepsShown, 'Sequential steps hidden for SE + Lfx');
        assert.ok(noHR.scope.textContent.includes('ไม่ re-challenge H หรือ R') && noHR.scope.style.display !== 'none');
        assert.strictEqual(noHR.rows.lfx.dose, '1000 mg (3 วัน/สัปดาห์)');
        assert.strictEqual(noHR.rows.e.dose, '1200 mg (3 วัน/สัปดาห์)');

        // Pediatric uses pediatric mg/kg and says so (20 kg: H 200, R 300, Lfx 300)
        const ped = runHep('no-z', { weight: 20, type: 'pediatric' });
        assert.strictEqual(ped.rows.h.dose, '200 mg/day');
        assert.strictEqual(ped.rows.h.rx, '10 (10-15) mg/kg/day • max 300 mg');
        assert.strictEqual(ped.rows.r.dose, '300 mg/day');
        assert.strictEqual(runHep('interim', { weight: 20, type: 'pediatric' }).rows.lfx.rx, '15 mg/kg/day • max 1,500 mg');

        // Hepatitis on the standard regimen switches to the hepatitis regimen instead of warning over 2HRZE
        const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const doc = dom.window.document;
        setValue(doc.getElementById('tb-weight'), 50);
        assert.ok(doc.getElementById('result-adult').classList.contains('active'), 'Normal liver starts on the standard regimen');
        setValue(doc.getElementById('tb-liver'), 'abnormal');
        const special = doc.getElementById('tb-special');
        assert.strictEqual(special.value, 'hepatitis', 'Select moves to the hepatitis regimen');
        assert.ok(special.querySelector('option[value="none"]').disabled, 'Standard regimen cannot be chosen with hepatitis');
        assert.ok(doc.getElementById('result-hepatitis').classList.contains('active'), 'Hepatitis box replaces the standard box');
        assert.ok(!doc.getElementById('result-adult').classList.contains('active'));
        assert.deepStrictEqual([...doc.querySelectorAll('#hep-dose-output tr[data-drug]')].map(tr => tr.dataset.drug), ['e', 'lfx', 's', 'am'], 'Starts on the interim non-hepatotoxic regimen');
        assert.ok(!doc.getElementById('clinical-warning').innerHTML.includes('ตับอักเสบ'), 'No liver warning over the liver regimen');
        assert.strictEqual(doc.getElementById('clinical-warning').style.display, 'none');
        const noZWarn = (() => { setValue(doc.getElementById('tb-hep-regimen'), 'no-z'); return doc.getElementById('inline-warn-hepatitis').innerHTML; })();
        assert.ok(!noZWarn.includes('มีผลต่อตับ'), 'H/R in 2HRE/7HR do not trigger the "affects the liver" line inside the hepatitis box');
        const hepNote = doc.getElementById('clinical-note-text').textContent;
        assert.ok(hepNote.includes('Hepatitis / DILI Regimen [2HRE / 7HR]'));
        assert.ok(!hepNote.includes('หลีกเลี่ยงยาทำลายตับ'), 'Note does not tell to avoid H/R/Z while prescribing them');
        // Back to normal liver function returns to the standard regimen
        setValue(doc.getElementById('tb-liver'), 'normal');
        assert.strictEqual(special.value, 'none');
        assert.ok(!special.querySelector('option[value="none"]').disabled);
        assert.ok(doc.getElementById('result-adult').classList.contains('active'));
        // A hepatitis regimen chosen with normal liver function (after DILI has resolved) stays chosen
        setValue(special, 'hepatitis');
        assert.strictEqual(special.value, 'hepatitis');
        assert.ok(doc.getElementById('result-hepatitis').classList.contains('active'));
        // Other regimens keep their box with the liver warning
        setValue(doc.getElementById('tb-liver'), 'abnormal');
        setValue(special, 'h-mono');
        assert.strictEqual(special.value, 'h-mono');
        assert.ok(doc.getElementById('result-hmono').classList.contains('active'));
        assert.ok(doc.getElementById('clinical-warning').innerHTML.includes('ตับอักเสบ'));
    });

    test('Phase 2 audit fixes: initial patientType, CKD 4-FDC lead warning, zero/empty weight guard, AM note text', () => {
        const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const doc = dom.window.document;
        assert.strictEqual(doc.getElementById('tb-patient-type').value, 'adult-standard', 'Initial patientType matches option value');

        // CKD severe leads 4-FDC card with "ไม่แนะนำ 4-FDC"
        setValue(doc.getElementById('tb-weight'), 55);
        setValue(doc.getElementById('tb-renal'), 'ckd-severe');
        assert.ok(doc.getElementById('fdc-4-val').textContent.startsWith('ไม่แนะนำ 4-FDC ในไตวายรุนแรง'), 'CKD 4-FDC must lead with not-recommended warning');

        // MDR longer rxNote shows AM as 2-3 ครั้ง/สัปดาห์ (not 3 วัน/สัปดาห์)
        setValue(doc.getElementById('tb-special'), 'mdr-longer');
        const amCb = doc.querySelector('.mdr-drug[value="am"]');
        if (amCb && !amCb.checked) click(amCb);
        const note = doc.getElementById('clinical-note-text').textContent;
        assert.ok(note.includes('Amikacin:') && note.includes('[2-3 ครั้ง/สัปดาห์ (ถ้าฟอกไต ให้หลังฟอกไต)]'), 'rxNote Amikacin line must state 2-3x/week');

        // Blank/zero weight suppresses LFX 750mg recommendation
        setValue(doc.getElementById('tb-special'), 'h-mono');
        setValue(doc.getElementById('tb-weight'), '');
        assert.strictEqual(doc.getElementById('hmono-lfx-val').textContent, '--');
        assert.strictEqual(doc.getElementById('hmono-r-val').textContent, '--');

        // Blank weight on hepatitis interim regimen renders '--' and never 'null mg'
        setValue(doc.getElementById('tb-special'), 'hepatitis');
        assert.ok(!doc.getElementById('hep-dose-output').textContent.includes('null'));
        assert.ok(!doc.getElementById('clinical-note-text').textContent.includes('null'));
        assert.strictEqual(doc.querySelector('#hep-dose-output tr[data-drug="lfx"] td.dose-value').textContent, '--');

        // Copied rxNote must show weight-required warning instead of 0 mg doses when weight is blank
        assert.match(doc.getElementById('clinical-note-text').textContent, /กรุณากรอกน้ำหนักตัว/);
        assert.doesNotMatch(doc.getElementById('clinical-note-text').textContent, /\b0\s*mg\b|BW 0 kg/);
        setValue(doc.getElementById('tb-special'), 'none');
        assert.match(doc.getElementById('clinical-note-text').textContent, /กรุณากรอกน้ำหนักตัว/);
        assert.doesNotMatch(doc.getElementById('clinical-note-text').textContent, /\b0\s*mg\b|BW 0 kg/);
    });

    test('Phase 3 UI/UX: progressive disclosure breakdown, active preset pill, reset button', () => {
        const dom = { window: loadSync(TbCalculator, 'tools/tb-calculator.html') };
        const doc = dom.window.document;
        const details = doc.querySelector('.tb-breakdown-details');
        assert.ok(details, 'Single drug breakdown details exists');
        assert.strictEqual(details.open, false, 'Collapsed by default for standard 55 kg adult');

        // Active preset pill matches 55 kg (50-69 kg band)
        const pills = [...doc.querySelectorAll('.preset-pill:not(.tb-reset-btn)')];
        assert.strictEqual(pills[2].classList.contains('active'), true, '50-69 kg pill highlighted at 55 kg');

        // Individual band (< 35 kg) or CKD severe opens breakdown
        setValue(doc.getElementById('tb-weight'), 30);
        assert.strictEqual(details.open, true, 'Opens for < 35 kg individual band');

        setValue(doc.getElementById('tb-weight'), 55);
        assert.strictEqual(details.open, false);
        setValue(doc.getElementById('tb-renal'), 'ckd-severe');
        assert.strictEqual(details.open, true, 'Opens for severe renal impairment');

        // Reset restores defaults
        click(doc.getElementById('tb-reset-btn'));
        assert.strictEqual(doc.getElementById('tb-weight').value, '55');
        assert.strictEqual(doc.getElementById('tb-renal').value, 'normal');
        assert.strictEqual(details.open, false);

        // Manual open is tracked so Reset collapses it
        act(() => {
            details.open = true;
            details.dispatchEvent(new dom.window.Event('toggle'));
        });
        click(doc.getElementById('tb-reset-btn'));
        assert.strictEqual(details.open, false, 'Reset collapses manually opened breakdown');

        // Manual collapse at qualifying weight still allows renal change or band switch to reopen
        setValue(doc.getElementById('tb-weight'), 30);
        assert.strictEqual(details.open, true);
        act(() => {
            details.open = false;
            details.dispatchEvent(new dom.window.Event('toggle'));
        });
        assert.strictEqual(details.open, false);
        setValue(doc.getElementById('tb-renal'), 'ckd-severe');
        assert.strictEqual(details.open, true, 'Renal change reopens manually collapsed breakdown');
        act(() => {
            details.open = false;
            details.dispatchEvent(new dom.window.Event('toggle'));
        });
        setValue(doc.getElementById('tb-weight'), 70);
        assert.strictEqual(details.open, true, 'Switching to >= 70 kg band reopens manually collapsed breakdown');
    });

});
