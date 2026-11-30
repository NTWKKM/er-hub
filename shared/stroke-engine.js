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

// AHA/ASA 2026 Table 7 (Stroke. 2026; doi:10.1161/STR.0000000000000513)
const TNK_STROKE_BANDS = Object.freeze([
    { label: '<60 kg', max: 60, mg: 15 },
    { label: '60 to <70 kg', max: 70, mg: 17.5 },
    { label: '70 to <80 kg', max: 80, mg: 20 },
    { label: '80 to <90 kg', max: 90, mg: 22.5 },
    { label: '≥90 kg', max: Infinity, mg: 25 }
]);
const TNK_PER_KG_BELOW = 50;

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
        if (!/^(\d+\.?\d*|\.\d+)$/.test(trimmed)) return NaN;
        const num = Number(trimmed);
        return Number.isFinite(num) ? num : NaN;
    },

    /**
     * Parse and bound-check a weight entry. `weightCents` is rounded to the nearest 0.01 kg;
     * `floorCents` is completed 0.01 kg, so it never crosses a threshold the entered weight has not reached.
     * @param {*} rawWeight
     * @returns {{weight:number, weightCents:number, floorCents:number}|null}
     */
    parseWeight(rawWeight) {
        const parsed = this.strictParseNumber(rawWeight);
        if (!Number.isFinite(parsed) || parsed < STROKE_WEIGHT_LIMITS.min || parsed > STROKE_WEIGHT_LIMITS.max) {
            return null;
        }
        const weightCents = Math.round(parsed * 100);
        // Not Math.floor(parsed * 100): 35.55 * 100 = 3554.9999999999995 would lose 0.01 kg.
        const floorCents = weightCents / 100 > parsed ? weightCents - 1 : weightCents;
        return { weight: weightCents / 100, weightCents, floorCents };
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
     * Table 7 weight bands (0.25 mg/kg, max 25 mg, 5 mg/mL). Below 50 kg the 1-kg band footnote applies:
     * 15 mg for every patient < 60 kg would exceed 0.4 mg/kg below 37.5 kg. The footnote limits 1-kg bands to
     * accurate weights; using them for estimated weights too is a local safety rule (ADR-40).
     * Entries finer than 0.01 kg are cut, not rounded up, for band, dose and printed weight alike:
     * 49.999 kg is 49.99 kg (12.25 mg), never the 50 kg band (15 mg).
     *
     * @param {number|string} rawWeight - Patient weight in kg (10–250)
     * @returns {Object|null} TNK dosing parameters or null if invalid inputs
     */
    calcTnkStrokeDose(rawWeight) {
        const parsed = this.parseWeight(rawWeight);
        if (!parsed) return null;
        const weightCents = parsed.floorCents;
        const weight = weightCents / 100;
        const band = TNK_STROKE_BANDS.find((row) => weight < row.max);
        // Hundredths of a mg. 1-kg band = completed kg x 0.25 mg, so a light patient never exceeds 0.25 mg/kg.
        const doseHundredths = weight < TNK_PER_KG_BELOW
            ? Math.floor(weightCents / 100) * 25
            : band.mg * 100;
        const totalDose = doseHundredths / 100;
        const volumeMl = doseHundredths / 500; // 5 mg/mL; exact, so dose and volume name one amount
        // The cap badge compares plain 0.25 mg/kg (0.1 mg precision) with the ceiling.
        const uncappedTenths = Math.round(weightCents * 25 / 1000);
        const fmt = (n) => (Number.isInteger(n * 10) ? n.toFixed(1) : n.toFixed(2));
        return {
            weight,
            totalDose,
            volumeMl,
            bandLabel: weight < TNK_PER_KG_BELOW ? '1-kg band' : band.label,
            maxCap: 25,
            concentration: 5,
            isCapped: uncappedTenths > 250,
            ...this.weightFlags(weight),
            formatted: {
                weight: weight.toFixed(2),
                totalDose: fmt(totalDose),
                volumeMl: fmt(volumeMl)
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
