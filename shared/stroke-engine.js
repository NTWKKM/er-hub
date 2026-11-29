/**
 * shared/stroke-engine.js
 * Core clinical calculation engine for stroke thrombolytic (rt-PA / Alteplase, Tenecteplase) dosing.
 *
 * Dose math runs in integers (weight in 0.01 kg, total in 0.01 mg, push in 0.1 mg) and converts
 * to mg only at the end. Floats mis-round exact halves: 35.55 kg x 0.9 = 31.995 mg must give
 * 32.00 mg, not 31.99 mg. Ported from the rTPAMNRH standalone order (ADR-41).
 */

const RTPA_REGIMENS = Object.freeze({
    0.9: Object.freeze({ regimen: 0.9, maxDose: 90, mgPerKgTenths: 9, pushPercent: 10, dripPercent: 90 }),
    0.6: Object.freeze({ regimen: 0.6, maxDose: 60, mgPerKgTenths: 6, pushPercent: 15, dripPercent: 85 })
});

const STROKE_WEIGHT_LIMITS = Object.freeze({
    min: 10,        // physiological lower bound accepted by the calculator (kg)
    max: 250,       // physiological upper bound accepted by the calculator (kg)
    lowAdult: 35,   // < 35 kg needs explicit confirmation before printing
    highAdult: 150  // > 150 kg needs explicit confirmation (lbs-vs-kg entry guard)
});

const STROKE_ENGINE = {
    REGIMENS: RTPA_REGIMENS,
    WEIGHT_LIMITS: STROKE_WEIGHT_LIMITS,

    /**
     * Strict numeric parse: rejects scientific notation, signs, unit suffixes and empty strings.
     * @param {*} val
     * @returns {number} finite number or NaN
     */
    strictParseNumber(val) {
        if (val === undefined || val === null) return NaN;
        if (typeof val === 'number') return Number.isFinite(val) ? val : NaN;
        const trimmed = String(val).trim();
        if (trimmed === '' || /[eE+]/.test(trimmed)) return NaN;
        const num = Number(trimmed);
        return Number.isFinite(num) ? num : NaN;
    },

    /**
     * Parse and bound-check a weight entry, rounded to 0.01 kg.
     * @param {*} rawWeight
     * @returns {{weight:number, weightCents:number}|null}
     */
    parseWeight(rawWeight) {
        const parsed = this.strictParseNumber(rawWeight);
        if (!Number.isFinite(parsed) || parsed < STROKE_WEIGHT_LIMITS.min || parsed > STROKE_WEIGHT_LIMITS.max) {
            return null;
        }
        const weightCents = Math.round(parsed * 100);
        return { weight: weightCents / 100, weightCents };
    },

    /**
     * Weight flags shared by every regimen.
     * @param {number} weight - kg, already rounded to 0.01
     */
    weightFlags(weight) {
        return {
            isLowAdultWeight: weight < STROKE_WEIGHT_LIMITS.lowAdult,
            isHighAdultWeight: weight > STROKE_WEIGHT_LIMITS.highAdult
        };
    },

    /**
     * Calculates rt-PA (Alteplase) dosing parameters.
     *
     * Total = round-half-up(min(weight x regimen, max), 0.01 mg)
     * Push  = max(floor(Total x push%, 0.1 mg), ceil(Total - maxDrip, 0.1 mg))
     * Drip  = Total - Push  (never above 81.00 / 51.00 mg; Push + Drip === Total exactly)
     *
     * @param {number|string} rawWeight - Patient weight in kg (10–250)
     * @param {number|string} rawRegimen - Dosing regimen (0.9 or 0.6)
     * @returns {Object|null} Dosing parameters or null if invalid inputs
     */
    calcRtpaDose(rawWeight, rawRegimen) {
        const spec = RTPA_REGIMENS[this.strictParseNumber(rawRegimen)];
        if (!spec) return null;
        const parsed = this.parseWeight(rawWeight);
        if (!parsed) return null;

        const { regimen, maxDose, mgPerKgTenths, pushPercent, dripPercent } = spec;
        const { weight, weightCents } = parsed;
        const maxDoseCents = maxDose * 100;
        const maxDripCents = maxDose * dripPercent;
        const uncappedCents = Math.round(weightCents * mgPerKgTenths / 10);
        const totalCents = Math.min(uncappedCents, maxDoseCents);
        // Near-ceiling weights (e.g. 99.90–99.99 kg at 0.9 mg/kg) step push up to 9.0 mg so drip never exceeds the cap.
        const minPushTenths = Math.ceil((totalCents - maxDripCents) / 10);
        const pushTenths = Math.max(Math.floor(totalCents * pushPercent / 1000), minPushTenths);
        const dripCents = totalCents - pushTenths * 10;

        const totalDose = totalCents / 100;
        const pushDose = pushTenths / 10;
        const dripDose = dripCents / 100;

        return {
            weight,
            regimen,
            maxDose,
            totalDose,
            pushDose,
            dripDose,
            pushPercent,
            dripPercent,
            // True only when the ceiling actually reduced the dose (100.00 kg = 90.00 mg exactly is not capped).
            isCapped: uncappedCents > maxDoseCents,
            ...this.weightFlags(weight),
            formatted: {
                weight: weight.toFixed(2),
                regimen: String(regimen),
                totalDose: totalDose.toFixed(2),
                pushDose: pushDose.toFixed(1),
                dripDose: dripDose.toFixed(2),
                pushPercent: String(pushPercent),
                dripPercent: String(dripPercent)
            }
        };
    },

    /**
     * Calculates Tenecteplase (TNK) dosing for Acute Ischemic Stroke per AHA/ASA 2026 Guidelines.
     * 0.25 mg/kg rounded half-up to 0.1 mg, max 25 mg, 5 mg/mL.
     *
     * @param {number|string} rawWeight - Patient weight in kg (10–250)
     * @returns {Object|null} TNK dosing parameters or null if invalid inputs
     */
    calcTnkStrokeDose(rawWeight) {
        const parsed = this.parseWeight(rawWeight);
        if (!parsed) return null;
        const { weight, weightCents } = parsed;
        // weightCents x 0.25 mg/kg = weightCents x 25 / 1000 tenths-of-mg (exact integer quotient before rounding)
        const uncappedTenths = Math.round(weightCents * 25 / 1000);
        const totalTenths = Math.min(uncappedTenths, 250);
        const totalDose = totalTenths / 10;
        const volumeMl = Math.round(totalTenths / 5) / 10; // 5 mg/mL
        return {
            weight,
            totalDose,
            volumeMl,
            maxCap: 25,
            concentration: 5,
            isCapped: uncappedTenths > 250,
            ...this.weightFlags(weight),
            formatted: {
                weight: weight.toFixed(2),
                totalDose: totalDose.toFixed(1),
                volumeMl: volumeMl.toFixed(1)
            }
        };
    },

    /**
     * Thai Buddhist Era date and 24-hour time, fixed to Asia/Bangkok regardless of device zone.
     * @param {boolean} useCurrentTime - false returns handwriting placeholders
     * @param {Date} [now]
     * @returns {{dateStr:string, timeStr:string}}
     */
    formatOrderDateTime(useCurrentTime, now = new Date()) {
        if (!useCurrentTime) {
            return { dateStr: '_____/_____/_________', timeStr: '____:____ น.' };
        }
        const dateStr = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
            timeZone: 'Asia/Bangkok',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(now);
        const rawTimeStr = new Intl.DateTimeFormat('th-TH', {
            timeZone: 'Asia/Bangkok',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23'
        }).format(now);
        const timeStr = rawTimeStr.replace(/\s*น\.?$/, '').trim() + ' น.';
        return { dateStr, timeStr };
    }
};

// Export for Node testing environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { STROKE_ENGINE };
}
