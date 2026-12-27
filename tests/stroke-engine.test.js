import { test, describe } from 'vitest';
import assert from 'node:assert/strict';
import { STROKE_ENGINE } from '../src/engines/stroke-engine.js';

describe('rt-PA Stroke Dosing Engine', () => {
    test('invalid inputs return null', () => {
        assert.equal(STROKE_ENGINE.calcRtpaDose(-10, 0.9), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(70, 0.5), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(0, 0.9), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(70, null), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(Infinity, 0.9), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(-Infinity, 0.9), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(NaN, 0.9), null);
    });

    test('0.9 mg/kg regimen calculations', () => {
        // Normal weight: 50 kg
        const dose50 = STROKE_ENGINE.calcRtpaDose(50, 0.9);
        assert.ok(dose50);
        assert.equal(dose50.totalDose, 45);
        assert.equal(dose50.pushPercent, 10);
        assert.equal(dose50.pushDose, 4.5);
        assert.equal(dose50.dripDose, 40.5);

        // Cap weight: 100 kg (max 90 mg)
        const dose100 = STROKE_ENGINE.calcRtpaDose(100, 0.9);
        assert.ok(dose100);
        assert.equal(dose100.totalDose, 90);
        assert.equal(dose100.pushDose, 9.0);
        assert.equal(dose100.dripDose, 81.0);

        // Over-cap weight: 120 kg (max 90 mg)
        const dose120 = STROKE_ENGINE.calcRtpaDose(120, 0.9);
        assert.ok(dose120);
        assert.equal(dose120.totalDose, 90);
        assert.equal(dose120.pushDose, 9.0);
        assert.equal(dose120.dripDose, 81.0);
    });

    test('0.9 mg/kg remainder/rounding logic', () => {
        // Rounding floor checks: 55 kg
        // calculatedTotal = 49.5 mg
        // idealPush = 4.95 mg -> pushDose = 4.9 mg
        // remainder = 0.05 mg -> dripDose = (49.5 * 0.9) + 0.05 = 44.55 + 0.05 = 44.6 mg
        const dose55 = STROKE_ENGINE.calcRtpaDose(55, 0.9);
        assert.ok(dose55);
        assert.equal(dose55.totalDose, 49.5);
        assert.equal(dose55.pushDose, 4.9);
        assert.equal(dose55.dripDose, 44.6);
        assert.equal(dose55.pushDose + dose55.dripDose, 49.5);

        // 55.55 kg: 55.55 * 0.9 = 49.995 -> totalDose = 50.00
        // idealPush derived from totalDose (50.00 * 0.10 = 5.0) -> pushDose = 5.0 mg, dripDose = 45.0 mg
        const dose55_55 = STROKE_ENGINE.calcRtpaDose(55.55, 0.9);
        assert.ok(dose55_55);
        assert.equal(dose55_55.totalDose, 50);
        assert.equal(dose55_55.pushDose, 5.0, '55.55kg 0.9 regimen push dose must be strictly 5.0 mg (not 4.9 mg)');
        assert.equal(dose55_55.dripDose, 45.0, '55.55kg 0.9 regimen drip dose must be strictly 45.0 mg');
        assert.equal(dose55_55.pushDose + dose55_55.dripDose, 50);
    });

    test('0.6 mg/kg regimen calculations', () => {
        // Normal weight: 50 kg
        // calculatedTotal = 30 mg
        // idealPush = 4.5 mg -> pushDose = 4.5 mg
        // remainder = 0 mg -> dripDose = 25.5 mg
        const dose50 = STROKE_ENGINE.calcRtpaDose(50, 0.6);
        assert.ok(dose50);
        assert.equal(dose50.totalDose, 30);
        assert.equal(dose50.pushPercent, 15);
        assert.equal(dose50.pushDose, 4.5);
        assert.equal(dose50.dripDose, 25.5);

        // Non-capped weight above 83.3 kg: 85 kg (85 * 0.6 = 51.0 mg)
        // idealPush = 51 * 0.15 = 7.65 -> pushDose = 7.6 mg
        // dripDose = 51.0 - 7.6 = 43.4 mg
        const dose85 = STROKE_ENGINE.calcRtpaDose(85, 0.6);
        assert.ok(dose85);
        assert.equal(dose85.totalDose, 51.0);
        assert.equal(dose85.pushDose, 7.6);
        assert.equal(dose85.dripDose, 43.4);

        // Non-capped weight: 90 kg (90 * 0.6 = 54.0 mg)
        // idealPush = 54 * 0.15 = 8.1 mg -> pushDose = 8.1 mg
        // dripDose = 54.0 - 8.1 = 45.9 mg
        const dose90 = STROKE_ENGINE.calcRtpaDose(90, 0.6);
        assert.ok(dose90);
        assert.equal(dose90.totalDose, 54.0);
        assert.equal(dose90.pushDose, 8.1);
        assert.equal(dose90.dripDose, 45.9);

        // Max cap boundary: 100 kg (100 * 0.6 = 60.0 mg, max ceiling)
        // idealPush = 60 * 0.15 = 9.0 mg -> pushDose = 9.0 mg
        // dripDose = 60.0 - 9.0 = 51.0 mg
        const dose100 = STROKE_ENGINE.calcRtpaDose(100, 0.6);
        assert.ok(dose100);
        assert.equal(dose100.totalDose, 60.0);
        assert.equal(dose100.pushDose, 9.0);
        assert.equal(dose100.dripDose, 51.0);

        // Over-cap weight: 110 kg (should clamp at 60.0 mg)
        const dose110 = STROKE_ENGINE.calcRtpaDose(110, 0.6);
        assert.ok(dose110);
        assert.equal(dose110.totalDose, 60.0);
        assert.equal(dose110.pushDose, 9.0);
        assert.equal(dose110.dripDose, 51.0);
    });

    test('0.6 mg/kg remainder/rounding logic', () => {
        // Rounding floor checks: 55 kg
        // calculatedTotal = 33 mg
        // idealPush = 33 * 0.15 = 4.95 mg -> pushDose = 4.9 mg
        // remainder = 0.05 mg -> dripDose = (33 * 0.85) + 0.05 = 28.05 + 0.05 = 28.1 mg
        const dose55 = STROKE_ENGINE.calcRtpaDose(55, 0.6);
        assert.ok(dose55);
        assert.equal(dose55.totalDose, 33);
        assert.equal(dose55.pushDose, 4.9);
        assert.equal(dose55.dripDose, 28.1);
        assert.equal(dose55.pushDose + dose55.dripDose, 33);

        // IEEE 754 precision checks: 60 kg (36 * 0.15 = 5.3999999999999995)
        const dose60 = STROKE_ENGINE.calcRtpaDose(60, 0.6);
        assert.ok(dose60);
        assert.equal(dose60.totalDose, 36);
        assert.equal(dose60.pushDose, 5.4, '60kg push dose must be exact 5.4 mg, not 5.3 mg');
        assert.equal(dose60.dripDose, 30.6, '60kg drip dose must be exact 30.6 mg, not 30.7 mg');
        assert.equal(dose60.pushDose + dose60.dripDose, 36);

        // IEEE 754 precision checks: 30 kg (18 * 0.15 = 2.6999999999999997)
        const dose30 = STROKE_ENGINE.calcRtpaDose(30, 0.6);
        assert.ok(dose30);
        assert.equal(dose30.totalDose, 18);
        assert.equal(dose30.pushDose, 2.7, '30kg push dose must be exact 2.7 mg, not 2.6 mg');
        assert.equal(dose30.dripDose, 15.3, '30kg drip dose must be exact 15.3 mg, not 15.4 mg');
        assert.equal(dose30.pushDose + dose30.dripDose, 18);
    });

    test('Tenecteplase (TNK) 0.25 mg/kg stroke dosing calculations per AHA/ASA 2026', () => {
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(0), null);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(-10), null);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(Infinity), null);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(-Infinity), null);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(NaN), null);

        // AHA/ASA 2026 Table 7 weight bands, both edges of each
        for (const [kg, mg, ml] of [
            [50, 15, 3], [59.99, 15, 3], [60, 17.5, 3.5], [62.5, 17.5, 3.5], [69.99, 17.5, 3.5], [70, 20, 4],
            [79.99, 20, 4], [80, 22.5, 4.5], [89.99, 22.5, 4.5], [90, 25, 5], [99, 25, 5]
        ]) {
            const d = STROKE_ENGINE.calcTnkStrokeDose(kg);
            assert.equal(d.totalDose, mg, `${kg} kg`);
            assert.equal(d.volumeMl, ml, `${kg} kg`);
            assert.equal(d.isCapped, mg >= 25, `${kg} kg`);
        }

        // Below 50 kg: 1-kg band (completed kg x 0.25 mg), never above 0.25 mg/kg
        for (const [kg, mg, ml, text] of [[45, 11.25, 2.25, '11.25'], [45.9, 11.25, 2.25, '11.25'], [35, 8.75, 1.75, '8.75'], [49.99, 12.25, 2.45, '12.25'], [40, 10, 2, '10.0']]) {
            const d = STROKE_ENGINE.calcTnkStrokeDose(kg);
            assert.equal(d.totalDose, mg, `${kg} kg`);
            assert.equal(d.volumeMl, ml, `${kg} kg`);
            assert.equal(d.formatted.totalDose, text);
        }

        // Printed dose and printed volume name the same amount at every weight
        for (let cents = 1000; cents <= 25000; cents += 1) {
            const d = STROKE_ENGINE.calcTnkStrokeDose(cents / 100);
            assert.equal(Math.round(Number(d.formatted.volumeMl) * 500), Math.round(Number(d.formatted.totalDose) * 100), `${cents / 100} kg`);
            if (cents < 5000) assert.ok(d.totalDose <= cents / 400 + 1e-9, `${cents / 100} kg stays at or under 0.25 mg/kg`);
        }

        // 100 kg: 100 * 0.25 = 25.0 mg -> reaches max 25 mg ceiling
        const tnk100 = STROKE_ENGINE.calcTnkStrokeDose(100);
        assert.ok(tnk100);
        assert.equal(tnk100.totalDose, 25);
        assert.equal(tnk100.isCapped, true);

        // 100.01 kg: 100.01 * 0.25 = 25.0025 > 25 mg -> capped (consistent with Alteplase hundredths precision)
        const tnk100_01 = STROKE_ENGINE.calcTnkStrokeDose(100.01);
        assert.ok(tnk100_01);
        assert.equal(tnk100_01.totalDose, 25);
        assert.equal(tnk100_01.isCapped, true);

        // 100.1 kg: 100.1 * 0.25 = 25.025 > 25 mg -> capped
        const tnk100_1 = STROKE_ENGINE.calcTnkStrokeDose(100.1);
        assert.ok(tnk100_1);
        assert.equal(tnk100_1.totalDose, 25);
        assert.equal(tnk100_1.isCapped, true);

        // 100.2 kg: 100.2 * 0.25 = 25.05 > 25 mg -> capped
        const tnk100_2 = STROKE_ENGINE.calcTnkStrokeDose(100.2);
        assert.ok(tnk100_2);
        assert.equal(tnk100_2.totalDose, 25);
        assert.equal(tnk100_2.isCapped, true);

        // 120 kg: Capped at 25 mg (5 mL)
        const tnk120 = STROKE_ENGINE.calcTnkStrokeDose(120);
        assert.ok(tnk120);
        assert.equal(tnk120.totalDose, 25);
        assert.equal(tnk120.volumeMl, 5);
        assert.equal(tnk120.isCapped, true);
    });

    test('TNK stays under 0.4 mg/kg at every weight, and never above 0.25 mg/kg below 50 kg', () => {
        for (let cents = 1000; cents <= 25000; cents += 1) {
            const mg = STROKE_ENGINE.calcTnkStrokeDose(cents / 100).totalDose;
            assert.ok(mg * 1000 < cents * 4, `${cents / 100} kg stays under 0.4 mg/kg`);
            if (cents < 5000) assert.ok(mg * 400 <= cents, `${cents / 100} kg stays at or under 0.25 mg/kg`);
        }
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(37.51).totalDose, 9.25);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(38).totalDose, 9.5);
    });

    test('TNK band follows the entered weight: entries finer than 0.01 kg never round up into a heavier band', () => {
        for (const raw of ['49.994', '49.995', '49.999', '49.9999999999', 49.999]) {
            const d = STROKE_ENGINE.calcTnkStrokeDose(raw);
            assert.equal(d.totalDose, 12.25, `${raw} kg`);
            assert.equal(d.volumeMl, 2.45, `${raw} kg`);
            assert.equal(d.bandLabel, '1-kg band', `${raw} kg`);
            assert.equal(d.formatted.weight, '49.99', `${raw} kg prints the weight its band was chosen from`);
        }
        for (const [raw, mg, text] of [
            ['50', 15, '50.00'], ['50.001', 15, '50.00'], ['59.999', 15, '59.99'], ['69.999', 17.5, '69.99'],
            ['79.999', 20, '79.99'], ['89.999', 22.5, '89.99'], ['39.999', 9.75, '39.99']
        ]) {
            const d = STROKE_ENGINE.calcTnkStrokeDose(raw);
            assert.equal(d.totalDose, mg, `${raw} kg`);
            assert.equal(d.formatted.weight, text, `${raw} kg`);
        }
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose('34.999').isLowAdultWeight, true);
        // An entry already at 0.01 kg keeps its exact value (no float loss from the cut)
        for (let cents = 1000; cents <= 25000; cents += 1) {
            const text = (cents / 100).toFixed(2);
            assert.equal(STROKE_ENGINE.calcTnkStrokeDose(text).formatted.weight, text);
        }
    });

    test('Strict weight parse rejects hexadecimal and other non-decimal strings', () => {
        for (const bad of ['0x20', '0b11', '0o17', 'Infinity', '1e2', '+50', '-50', '50kg', '1_0', '.', '']) {
            assert.ok(Number.isNaN(STROKE_ENGINE.strictParseNumber(bad)), bad);
        }
        assert.equal(STROKE_ENGINE.calcRtpaDose('0x20', '0.9'), null);
        assert.equal(STROKE_ENGINE.strictParseNumber(' 35.55 '), 35.55);
        assert.equal(STROKE_ENGINE.strictParseNumber('60.'), 60);
    });

    test('rt-PA precision verification: Push Dose + Drip Dose === Total Dose across 10,000 physiological weights', () => {
        // Known edge cases where raw float previously caused 0.01 mg mismatch
        const edge2085 = STROKE_ENGINE.calcRtpaDose(20.85, 0.9);
        assert.equal(edge2085.totalDose, 18.77);
        assert.equal(edge2085.pushDose, 1.8);
        assert.equal(edge2085.dripDose, 16.97);
        assert.equal(edge2085.pushDose + edge2085.dripDose, edge2085.totalDose);

        const edge2145 = STROKE_ENGINE.calcRtpaDose(21.45, 0.9);
        assert.equal(edge2145.totalDose, 19.31);
        assert.equal(edge2145.pushDose, 1.9);
        assert.equal(edge2145.dripDose, 17.41);
        assert.equal(edge2145.pushDose + edge2145.dripDose, edge2145.totalDose);

        // Exhaustive test across 10,000 weight points (20.00 to 120.00 kg)
        for (let w = 2000; w <= 12000; w++) {
            const weight = w / 100;
            for (const regimen of [0.9, 0.6]) {
                const res = STROKE_ENGINE.calcRtpaDose(weight, regimen);
                const sum = Math.round((res.pushDose + res.dripDose) * 100) / 100;
                assert.equal(sum, res.totalDose, `Mismatch at weight ${weight} kg with regimen ${regimen}`);
            }
        }
    });
    test('Integer-exact rounding matches a BigInt oracle at every 0.01 kg from 10 to 250 kg (ADR-41)', () => {
        for (const [regimen, mgPerKgTenths, pushPct, maxDose, dripPct] of [[0.9, 9n, 10n, 90n, 90n], [0.6, 6n, 15n, 60n, 85n]]) {
            for (let wc = 1000; wc <= 25000; wc++) {
                const w = BigInt(wc);
                // round-half-up(w * tenths / 10) in 0.01 mg
                let total = (w * mgPerKgTenths * 2n + 10n) / 20n;
                if (total > maxDose * 100n) total = maxDose * 100n;
                const floorPush = (total * pushPct) / 1000n;
                const diff = total - maxDose * dripPct;
                const minPush = diff > 0n ? (diff + 9n) / 10n : -((-diff) / 10n);
                const push = floorPush > minPush ? floorPush : minPush;
                const drip = total - push * 10n;
                const res = STROKE_ENGINE.calcRtpaDose(wc / 100, regimen);
                assert.equal(res.formatted.totalDose, (Number(total) / 100).toFixed(2), `total @ ${wc / 100} kg ${regimen}`);
                assert.equal(res.formatted.pushDose, (Number(push) / 10).toFixed(1), `push @ ${wc / 100} kg ${regimen}`);
                assert.equal(res.formatted.dripDose, (Number(drip) / 100).toFixed(2), `drip @ ${wc / 100} kg ${regimen}`);
                assert.ok(drip <= maxDose * dripPct, `drip must not exceed cap @ ${wc / 100} kg ${regimen}`);
            }
        }
    });

    test('Near-ceiling weights step push to 9.0 mg so drip never exceeds 81.00 / 51.00 mg', () => {
        const std = STROKE_ENGINE.calcRtpaDose(99.95, 0.9);
        assert.equal(std.totalDose, 89.96);
        assert.equal(std.pushDose, 9.0);
        assert.equal(std.dripDose, 80.96);
        assert.equal(std.isCapped, false);
        const low = STROKE_ENGINE.calcRtpaDose(99.9, 0.6);
        assert.equal(low.totalDose, 59.94);
        assert.equal(low.pushDose, 9.0);
        assert.equal(low.dripDose, 50.94);
        assert.equal(STROKE_ENGINE.calcRtpaDose(99.999, 0.9).isCapped, true, '99.999 kg rounds to 100.00 kg = 90.00 mg (max dose reached)');
        assert.equal(STROKE_ENGINE.calcRtpaDose(99.999, 0.9).totalDose, 90);
        assert.equal(STROKE_ENGINE.calcRtpaDose(100.01, 0.9).isCapped, true, '100.01 kg (90.01 mg) is reduced to 90 mg');
        assert.equal(STROKE_ENGINE.calcRtpaDose(35.55, 0.9).totalDose, 32.0, '35.55 kg x 0.9 = 31.995 must round to 32.00 mg');
        assert.equal(STROKE_ENGINE.calcRtpaDose('35.855', 0.9).formatted.weight, '35.86', 'exact decimal half-up avoids float * 100 drift');
        assert.equal(STROKE_ENGINE.calcRtpaDose('35.855', 0.9).formatted.totalDose, '32.27');
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose('35.855').formatted.weight, '35.85', 'TNK still truncates to completed 0.01 kg');
    });

    test('Strict parsing, physiological bounds, and unusual adult weight flags', () => {
        assert.equal(STROKE_ENGINE.calcRtpaDose('1e2', 0.9), null, 'scientific notation rejected');
        assert.equal(STROKE_ENGINE.calcRtpaDose('70kg', 0.9), null, 'unit suffix rejected');
        assert.equal(STROKE_ENGINE.calcRtpaDose('', 0.9), null);
        assert.equal(STROKE_ENGINE.calcRtpaDose(9.99, 0.9), null, 'below 10 kg rejected');
        assert.equal(STROKE_ENGINE.calcRtpaDose(250.01, 0.9), null, 'above 250 kg rejected');
        assert.ok(STROKE_ENGINE.calcRtpaDose('10', '0.9'), 'string inputs accepted');
        assert.equal(STROKE_ENGINE.calcRtpaDose(34.99, 0.9).isLowAdultWeight, true);
        assert.equal(STROKE_ENGINE.calcRtpaDose(35, 0.9).isLowAdultWeight, false);
        assert.equal(STROKE_ENGINE.calcRtpaDose(150, 0.9).isHighAdultWeight, false);
        assert.equal(STROKE_ENGINE.calcRtpaDose(150.01, 0.9).isHighAdultWeight, true);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(9), null);
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(90).isCapped, true, '90 kg band delivers max 25 mg (max dose reached)');
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(100).isCapped, true, '100.00 kg x 0.25 = 25.00 mg reaches 25 mg ceiling');
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(100.01).isCapped, true, '100.01 kg exceeds 25 mg ceiling consistently with Alteplase');
        assert.equal(STROKE_ENGINE.calcTnkStrokeDose(160).isHighAdultWeight, true);
        assert.equal(STROKE_ENGINE.calcRtpaDose(55.548, 0.9).formatted.weight, '55.55');
    });

    test('Zero-PHI HN guard allows valid ASCII identifiers and rejects names/spaces/overflow', () => {
        for (const valid of ['6700999', 'A-123/45', 'HN_01', '12345678901234567890', ' 6700999 ']) {
            assert.equal(STROKE_ENGINE.isValidHn(valid), true, `expected valid: ${valid}`);
        }
        for (const bad of ['', '   ', 'สมชาย ใจดี', '123 456', '-123', '/123', '123456789012345678901', null, undefined]) {
            assert.equal(STROKE_ENGINE.isValidHn(bad), false, `expected rejected: ${bad}`);
        }
    });

    test('formatOrderDateTime renders Buddhist Era date and 24h time in Asia/Bangkok', () => {
        const { dateStr, timeStr } = STROKE_ENGINE.formatOrderDateTime(true, new Date('2026-11-29T17:30:00Z'));
        assert.equal(dateStr, '30/11/2569');
        assert.equal(timeStr, '00:30 น.');
        assert.deepEqual(STROKE_ENGINE.formatOrderDateTime(false), { dateStr: '_____/_____/_________', timeStr: '____:____ น.' });
    });
});
