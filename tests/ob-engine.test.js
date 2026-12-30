import { test, describe } from 'vitest';
import assert from 'node:assert/strict';
import {
    calcMgSO4Loading,
    calcMgSO4MaintenanceIV,
    calcMgSO4IM,
    calcMgSO4RecurrentBolus,
    checkMgSO4Toxicity,
    MAINTENANCE_FORMULAS,
    DIAGNOSTIC_CRITERIA,
    MGSO4_CONC_50PCT,
    MGSO4_CONC_10PCT,
    BP_PROTOCOLS,
    ALTERNATIVE_ANTICONVULSANTS,
    CALCIUM_ANTIDOTES,
    TEXTBOOK_VARIATIONS,
    MNRH_SEVERE_PE_SO,
    MNRH_PRETERM_PPROM_SO,
    calcUrineOutputThreshold,
    calcVancomycinPretermDose,
    SERUM_MG_LEVELS,
    BP_SECOND_LINE
} from '../src/engines/ob-engine.js';

// ─── calcMgSO4Loading ────────────────────────────────────────────────────────

describe('calcMgSO4Loading', () => {
    test('loading dose is 4g', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.doseG, 4);
        assert.equal(r.doseMg, 4000);
    });

    test('50% MgSO4 volume is 8 mL', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.vol50pct, 8);  // 4000 / 500
    });

    test('10% MgSO4 volume is 40 mL', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.vol10pct, 40);  // 4000 / 100
    });

    test('diluent volume to convert 50%→10% is 32 mL', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.diluentVol, 32);  // 40 - 8
    });

    test('ampule count is 0.8 (≈1 amp)', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.ampCount, 0.8);  // 8 mL / 10 mL per amp
    });

    test('pump rate range is 80-120 mL/hr (40 mL over 20-30 min)', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.pumpRateRange.min, 80);
        assert.equal(r.pumpRateRange.max, 120);
    });

    test('max rate is 1 g/min', () => {
        const r = calcMgSO4Loading();
        assert.equal(r.rateMaxGPerMin, 1);
    });

    test('100 mL IV bag dilution option calculates total volume 108 mL and pump rate 216-324 mL/hr', () => {
        const r = calcMgSO4Loading();
        assert.ok(r.ivBagOption);
        assert.equal(r.ivBagOption.diluentVol, 100);
        assert.equal(r.ivBagOption.totalVol, 108);
        assert.equal(r.ivBagOption.pumpRateRange.min, 216);
        assert.equal(r.ivBagOption.pumpRateRange.max, 324);
    });
});

// ─── calcMgSO4MaintenanceIV ──────────────────────────────────────────────────

describe('calcMgSO4MaintenanceIV', () => {
    test('formula A rate for 1 g/hr = 100 mL/hr', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaA.rate1g, 100);
    });

    test('formula A rate for 2 g/hr = 200 mL/hr', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaA.rate2g, 200);
    });

    test('formula B rate for 1 g/hr = 25 mL/hr', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaB.rate1g, 25);
    });

    test('formula B rate for 2 g/hr = 50 mL/hr', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaB.rate2g, 50);
    });

    test('formula A uses 20 mL of 50% MgSO4 (10g)', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaA.mgso4_50pct_mL, 20);
        assert.equal(r.formulaA.mgso4_g, 10);
    });

    test('formula B uses 40 mL of 50% MgSO4 (20g)', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaB.mgso4_50pct_mL, 40);
        assert.equal(r.formulaB.mgso4_g, 20);
    });

    test('formula A final concentration is 10 mg/mL', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaA.finalConc_mg_per_mL, 10);
    });

    test('formula B final concentration is 40 mg/mL', () => {
        const r = calcMgSO4MaintenanceIV();
        assert.equal(r.formulaB.finalConc_mg_per_mL, 40);
    });
});

// ─── calcMgSO4IM ─────────────────────────────────────────────────────────────

describe('calcMgSO4IM', () => {
    test('loading dose is 10g total (5g per buttock)', () => {
        const r = calcMgSO4IM();
        assert.equal(r.loadDoseG, 10);
        assert.equal(r.dosePerSideG, 5);
    });

    test('volume per buttock is 10 mL (50% MgSO4)', () => {
        const r = calcMgSO4IM();
        assert.equal(r.volPerSide, 10);  // 5000 / 500
    });

    test('maintenance IM is 5g (10 mL) q4h', () => {
        const r = calcMgSO4IM();
        assert.equal(r.maintDoseG, 5);
        assert.equal(r.maintVol, 10);
        assert.equal(r.maintInterval, 'q4h');
    });

    test('includes lidocaine mixing note', () => {
        const r = calcMgSO4IM();
        assert.ok(r.lidocaineNote.includes('Lidocaine 2%'));
    });
});

// ─── calcMgSO4RecurrentBolus ─────────────────────────────────────────────────

describe('calcMgSO4RecurrentBolus', () => {
    test('recurrent dose is 2g', () => {
        const r = calcMgSO4RecurrentBolus();
        assert.equal(r.doseG, 2);
        assert.equal(r.doseMg, 2000);
    });

    test('50% volume is 4 mL', () => {
        const r = calcMgSO4RecurrentBolus();
        assert.equal(r.vol50pct, 4);  // 2000 / 500
    });

    test('10% volume is 20 mL', () => {
        const r = calcMgSO4RecurrentBolus();
        assert.equal(r.vol10pct, 20);  // 2000 / 100
    });

    test('diluent volume is 16 mL', () => {
        const r = calcMgSO4RecurrentBolus();
        assert.equal(r.diluentVol, 16);  // 20 - 4
    });

    test('includes second-line benzodiazepine note', () => {
        const r = calcMgSO4RecurrentBolus();
        assert.ok(r.secondLine.includes('Benzodiazepine'));
    });
});

// ─── checkMgSO4Toxicity ──────────────────────────────────────────────────────

describe('checkMgSO4Toxicity', () => {
    test('no toxicity when all parameters normal', () => {
        const r = checkMgSO4Toxicity({ rr: 16, dtrAbsent: false, urineOutput: 50 });
        assert.equal(r.isToxic, false);
        assert.equal(r.flags.length, 0);
    });

    test('DTR absent triggers critical flag', () => {
        const r = checkMgSO4Toxicity({ rr: 16, dtrAbsent: true, urineOutput: 50 });
        assert.equal(r.isToxic, true);
        assert.ok(r.flags.some(f => f.id === 'dtr' && f.severity === 'critical'));
    });

    // RTCOG OB 69-046 (2569) and the MNRH standing order use RR < 14/min.
    test('RR <14 triggers critical flag', () => {
        const r = checkMgSO4Toxicity({ rr: 13, dtrAbsent: false, urineOutput: 50 });
        assert.equal(r.isToxic, true);
        assert.ok(r.flags.some(f => f.id === 'rr' && f.severity === 'critical'));
    });

    test('RR exactly 14 does not trigger', () => {
        const r = checkMgSO4Toxicity({ rr: 14, dtrAbsent: false, urineOutput: 50 });
        assert.equal(r.isToxic, false);
    });

    test('UO <25 mL/hr triggers warning flag', () => {
        const r = checkMgSO4Toxicity({ rr: 16, dtrAbsent: false, urineOutput: 20 });
        assert.equal(r.isToxic, true);
        assert.ok(r.flags.some(f => f.id === 'uo' && f.severity === 'warning'));
    });

    test('multiple toxicity flags stack', () => {
        const r = checkMgSO4Toxicity({ rr: 8, dtrAbsent: true, urineOutput: 10 });
        assert.equal(r.isToxic, true);
        assert.equal(r.flags.length, 3);
    });

    test('null parameters are safe', () => {
        const r = checkMgSO4Toxicity({ rr: null, dtrAbsent: false, urineOutput: null });
        assert.equal(r.isToxic, false);
    });

    test('includes antidote note (Calcium gluconate)', () => {
        const r = checkMgSO4Toxicity({ rr: 16, dtrAbsent: false, urineOutput: 50 });
        assert.ok(r.antidoteNote.includes('Calcium gluconate'));
    });
});

// ─── BP_PROTOCOLS & Engine Cross-Validation ────────────────────────────────────────

describe('BP_PROTOCOLS & Engine Cross-Validation', () => {
    test('BP_PROTOCOLS has hydralazine, labetalol, nifedipine, and nicardipine with contraindications', () => {
        assert.ok(BP_PROTOCOLS.hydralazine);
        assert.ok(BP_PROTOCOLS.labetalol);
        assert.ok(BP_PROTOCOLS.nifedipine);
        assert.ok(BP_PROTOCOLS.nicardipine);
        assert.ok(BP_PROTOCOLS.contraindicatedPregnancy);
        assert.ok(BP_PROTOCOLS.hydralazine.contraindications.includes('ACS'));
        assert.ok(BP_PROTOCOLS.labetalol.contraindications.includes('astma') || BP_PROTOCOLS.labetalol.contraindications.includes('asthma'));
        assert.ok(BP_PROTOCOLS.nifedipine.contraindications.includes('hypotension'));
        assert.ok(BP_PROTOCOLS.nicardipine.contraindications.includes('shock') || BP_PROTOCOLS.nicardipine.contraindications.includes('Cardiogenic'));
    });

    test('Loading dose mathematical identities holds', () => {
        const load = calcMgSO4Loading();
        assert.equal(load.diluentVol, load.vol10pct - load.vol50pct);
        assert.equal(load.vol50pct * MGSO4_CONC_50PCT, load.doseMg);
        assert.equal(load.vol10pct * MGSO4_CONC_10PCT, load.doseMg);
    });

    test('Maintenance formulas concentration math is precise', () => {
        const m = calcMgSO4MaintenanceIV();
        assert.ok(m.formulaC);
        assert.equal(m.formulaC.mgso4_g, 20);
        assert.equal(m.formulaC.rate1g, 50);
        assert.equal(m.formulaC.rate2g, 100);
    });

    test('Recurrent bolus volume math is precise', () => {
        const r = calcMgSO4RecurrentBolus();
        assert.equal(r.vol50pct * MGSO4_CONC_50PCT, r.doseMg);
        assert.equal(r.vol10pct * MGSO4_CONC_10PCT, r.doseMg);
        assert.equal(r.diluentVol, r.vol10pct - r.vol50pct);
    });
});

// ─── Safety & Contraindications ─────────────────────────────────────────────

describe('Clinical Constants', () => {
    test('CALCIUM_ANTIDOTES has both gluconate and chloride', () => {
        assert.ok(CALCIUM_ANTIDOTES.calciumGluconate);
        assert.ok(CALCIUM_ANTIDOTES.calciumChloride);
        assert.ok(CALCIUM_ANTIDOTES.calciumChloride.route.includes('Central line'));
    });

    test('ALTERNATIVE_ANTICONVULSANTS contains 4 first-line choices', () => {
        assert.equal(ALTERNATIVE_ANTICONVULSANTS.length, 4);
        assert.ok(ALTERNATIVE_ANTICONVULSANTS.some(a => a.name.includes('Lorazepam')));
        assert.ok(ALTERNATIVE_ANTICONVULSANTS.some(a => a.name.includes('Diazepam')));
        assert.ok(ALTERNATIVE_ANTICONVULSANTS.some(a => a.name.includes('Phenytoin')));
        assert.ok(ALTERNATIVE_ANTICONVULSANTS.some(a => a.name.includes('Levetiracetam')));
    });

    test('TEXTBOOK_VARIATIONS documents Tintinalli, Rosen, and Goldfrank', () => {
        assert.ok(TEXTBOOK_VARIATIONS.tintinalli.includes('Tintinalli 9th'));
        assert.ok(TEXTBOOK_VARIATIONS.rosen.includes('Rosen 10th'));
        assert.ok(TEXTBOOK_VARIATIONS.goldfrank.includes('Goldfrank 11th'));
    });
});


// ─── MNRH Standing Order: Severe Preeclampsia (2569) ────────────────────────
describe('MNRH_SEVERE_PE_SO', () => {
    const so = MNRH_SEVERE_PE_SO;

    test('loading: 10% MgSO4 4 g (40 mL) + D5W 100 mL over 20 min = 420 mL/hr', () => {
        assert.equal(so.loading.doseG * 1000 / MGSO4_CONC_10PCT, 40);
        assert.equal(so.loading.totalVol_mL, 40 + 100);
        assert.equal(so.loading.pumpRate_mL_hr, so.loading.totalVol_mL / so.loading.durationMin * 60);
    });

    test('maintenance: 40 g in 1,080 mL; labelled 50/25 mL/h deliver 1.85/0.93 g/h', () => {
        const m = so.maintenance;
        assert.equal(m.mgso4_50pct_mL * MGSO4_CONC_50PCT / 1000, m.mgso4_g);
        assert.equal(m.totalVol_mL, m.mgso4_50pct_mL + 1000);
        const gPerMl = m.mgso4_g / m.totalVol_mL;
        assert.equal(Math.round(gPerMl * m.rate2g_mL_hr * 100) / 100, m.actual2g_g_hr);
        assert.equal(Math.round(gPerMl * m.rate1g_mL_hr * 100) / 100, m.actual1g_g_hr);
    });

    test('1 g/h criteria include BMI < 25, Cr > 1.1 mg/dL, UO < 0.5 mL/kg/h', () => {
        assert.deepEqual(so.maintenance.reduceTo1gIf, ['BMI < 25 kg/m²', 'Cr > 1.1 mg/dL', 'Urine output < 0.5 mL/kg/h']);
    });

    test('BP ladder is labetalol 20 → 40 → 80 mg then hydralazine 10 mg', () => {
        assert.deepEqual(so.bpLadder.map(s => s.drug), ['Labetalol 20 mg IV', 'Labetalol 40 mg IV', 'Labetalol 80 mg IV', 'Hydralazine 10 mg IV']);
    });

    test('controlled-BP recheck schedule totals 16 readings', () => {
        assert.equal(so.bpControlledSchedule.reduce((n, s) => n + s.times, 0), 16);
    });

    test('serum Mg table and second-line infusions are present', () => {
        assert.equal(SERUM_MG_LEVELS[0].mgdl, '5–9');
        assert.deepEqual(BP_SECOND_LINE.map(d => d.max), ['15 mg/h', '160 mg/h', '10 mg/h']);
    });
});

describe('BP escalation sequences and recurrent-seizure step-up (CodeRabbit PR 21)', () => {
    const P = BP_PROTOCOLS;
    test('hydralazine total including the 1 mg test dose stays within 20 mg', () => {
        assert.match(P.hydralazine.maxTotal, /20 mg \(รวม test dose\)/);
        assert.match(P.hydralazine.steps[2], /5–10 mg/);
        assert.match(P.hydralazine.steps[2], /1 \+ 5 \+ 10 mg/);
        // Repeat dose → 20 min recheck → labetalol only if still severe-range
        assert.match(P.hydralazine.steps[2], /วัด BP ซ้ำใน 20 min; ให้ Labetalol เฉพาะเมื่อ SBP ยัง ≥ 160 หรือ DBP ≥ 110 mmHg/);
        assert.match(P.hydralazine.steps[2], /monitor BP ต่อ/);
    });
    test('labetalol 80 mg is followed by a 10 min recheck before conditional hydralazine', () => {
        assert.match(P.labetalol.steps[2], /80 mg IV, วัด BP ซ้ำใน 10 min; ให้ Hydralazine 10 mg IV เฉพาะเมื่อ SBP ยัง ≥ 160 หรือ DBP ≥ 110/);
    });
    test('final nifedipine 20 mg is followed by a 20 min recheck before conditional labetalol', () => {
        assert.match(P.nifedipine.steps[2], /20 mg oral, วัด BP ใน 20 min; ให้ Labetalol 20 mg IV เฉพาะเมื่อ BP ยัง ≥ 160\/110/);
    });
    test('1.5 g/h step-up is scoped to patients currently on 1 g/h', () => {
        const rec = calcMgSO4RecurrentBolus();
        assert.equal(rec.infusionStepUpFromG_hr, 1);
        assert.match(rec.infusionStepUp, /1\.5 g\/h/);
    });
});

describe('calcUrineOutputThreshold', () => {
    test('calculates unrounded exact 0.5 mL/kg/h and 4h threshold for valid weights (30-200 kg)', () => {
        assert.deepEqual(calcUrineOutputThreshold(30), { perHour: 15, per4h: 60 });
        assert.deepEqual(calcUrineOutputThreshold(60), { perHour: 30, per4h: 120 });
        assert.deepEqual(calcUrineOutputThreshold(62.5), { perHour: 31.25, per4h: 125 });
        assert.deepEqual(calcUrineOutputThreshold(200), { perHour: 100, per4h: 400 });
    });

    test('returns null for out-of-range or invalid weights', () => {
        for (const bad of [null, undefined, '', false, NaN, 29.9, 200.1, -10, 'abc']) {
            assert.equal(calcUrineOutputThreshold(bad), null);
        }
    });
});

describe('calcVancomycinPretermDose', () => {
    test('calculates 20 mg/kg capped at 2,000 mg for valid weights (30-200 kg)', () => {
        assert.deepEqual(calcVancomycinPretermDose(50), { rawMg: 1000, doseMg: 1000, capped: false });
        assert.deepEqual(calcVancomycinPretermDose(100), { rawMg: 2000, doseMg: 2000, capped: false });
        assert.deepEqual(calcVancomycinPretermDose(105), { rawMg: 2100, doseMg: 2000, capped: true });
        assert.deepEqual(calcVancomycinPretermDose(200), { rawMg: 4000, doseMg: 2000, capped: true });
    });

    test('returns null for out-of-range or invalid weights', () => {
        for (const bad of [null, undefined, '', true, NaN, 29, 201, 0, 'xyz']) {
            assert.equal(calcVancomycinPretermDose(bad), null);
        }
    });
});

describe('MNRH_PRETERM_PPROM_SO', () => {
    const so = MNRH_PRETERM_PPROM_SO;

    test('contains all sections from the 3-page hospital form with audited fixes', () => {
        assert.ok(so.general.length >= 10);
        assert.match(so.tocolytics.terbutalineIV.order, /max 45 microdrop\/min/);
        assert.ok(so.tocolytics.terbutalineSC.safetyWarning.includes('10 mL'));
        assert.equal(so.tocolytics.indomethacin.gaMaxExclusive, 32);
        assert.match(so.ppromLatency.oralOrder, /Amoxicillin/);
        assert.doesNotMatch(so.ppromLatency.oralOrder, /amoxycillin/i);
        assert.equal(so.neuroprotection.gaMaxExclusive, 32);
        assert.equal(so.neuroprotection.totalVol_mL, 1080);
        assert.equal(so.neuroprotection.actual_g_hr, 0.93);
        assert.match(so.neuroprotection.order, /~0\.93 g\/hr/);
        assert.equal(so.lungMaturity.length, 1);
        assert.equal(so.gbsProphylaxis.length, 4);
        assert.equal(so.continuousOrder.medications.length, 3);
    });
});
