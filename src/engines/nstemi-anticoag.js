/**
 * shared/nstemi-anticoag.js
 * NSTEMI anticoagulant order text shared by orders/nstemi.html (V1) and nstemi-v2.html (V2).
 * Doses come from clinical-engine.js; the pages own selection, override and layout.
 */

import { CLINICAL_ENGINE } from './clinical-engine.js';

const NSTEMI_ANTICOAG = {
    FONDA_MIN_EGFR: 30,   // Avoid fondaparinux when eGFR < 30 (product label CrCl < 30; physician decision, ADR-40)
    ENOX_MIN_EGFR: 15,

    // UFH for ACS: 60 u/kg (max 4,000) then 12 u/kg/hr (max 1,000)
    heparin(weight) {
        if (!(weight > 0)) return { bolus: null, infusion: null };
        return {
            bolus: Math.min(Math.round(weight * 60), 4000),
            infusion: Math.min(Math.round(weight * 12), 1000)
        };
    },

    /**
     * @param {{choice: string|undefined, weight: number, egfr: number|null, freq: string}} order
     * @returns {string} the three anticoagulant options for the printed order
     */
    printHTML({ choice, weight, egfr, freq }) {
        const chk = val => (choice === val) ? '☑' : '☐';

        // Fondaparinux
        const fondaSelected = choice === 'fonda';
        const fondaNA       = egfr !== null && egfr < this.FONDA_MIN_EGFR;
        const fondaOvr      = fondaSelected && fondaNA;
        const fondaRecClass = fondaSelected ? 'recommended' : '';

        let fondaWarning = '&nbsp;<small>(Preferred)</small>';
        if (fondaOvr) {
            fondaWarning = `&nbsp;<span style="color:var(--clin-danger);font-weight:bold;font-size:9px;">ใช้นอกGuideline ไม่ควรให้เมื่อ eGFR &lt; ${this.FONDA_MIN_EGFR}</span>`;
        } else if (fondaNA) {
            fondaWarning = `&nbsp;<span style="color:var(--clin-danger);font-size:9px;">GFR&lt;${this.FONDA_MIN_EGFR} — ห้ามให้</span>`;
        }

        let html = `
        <div class="ac-opt ${fondaRecClass} ${fondaNA ? 'na' : ''}">
            <strong>${chk('fonda')} Fondaparinux</strong>
            ${fondaWarning}<br>
            2.5 mg SC OD × 5 Days<br>
            <span style="font-size:9px;color:var(--color-muted);">(CI: eGFR &lt;${this.FONDA_MIN_EGFR} mL/min)<br>(— ถ้าทำ PCI ต้องเพิ่ม UFH bolus)</span>
        </div>`;

        // Enoxaparin
        const enoxSelected = choice === 'enox';
        const enoxNA       = egfr !== null && egfr < this.ENOX_MIN_EGFR;
        const enoxOvr      = enoxSelected && enoxNA;
        const enoxRecClass = enoxSelected ? 'recommended' : '';

        if (!enoxNA || enoxOvr) {
            const enox = CLINICAL_ENGINE.calcEnoxaparinACS({ weight, freq });
            const enoxDose = enox.dose || 0;

            const chkEnox = chk('enox');
            // A standard syringe is ticked only when it holds exactly the calculated dose (0.4 mL = 40 mg,
            // 0.6 mL = 60 mg); every other dose prints its own volume, so one order never carries two doses.
            const standardDose = weight > 0 && (enoxDose === 40 || enoxDose === 60);
            const chk40 = (choice === 'enox' && standardDose && enoxDose === 40) ? '☑' : '☐';
            const chk60 = (choice === 'enox' && standardDose && enoxDose === 60) ? '☑' : '☐';
            const customSyringeNote = (choice === 'enox' && weight > 0 && !standardDose)
                ? ` <span style="color:var(--clin-danger);font-weight:bold;">(สั่งตามน้ำหนักจริง: ${enoxDose} mg = ${(enoxDose / 100).toFixed(2)} mL)</span>`
                : '';
            const chkQ12 = (choice === 'enox' && freq === 'q12h') ? '☑' : '☐';
            const chkOD = (choice === 'enox' && freq === 'q24h') ? '☑' : '☐';

            let enoxWarning = '';
            if (enoxOvr) {
                enoxWarning = `&nbsp;<span style="color:var(--clin-danger);font-weight:bold;font-size:9px;">ใช้นอกGuideline ไม่ควรให้เมื่อ eGFR &lt; ${this.ENOX_MIN_EGFR}</span>`;
            }

            html += `
            <div class="ac-opt ${enoxRecClass} ${enoxNA ? 'na' : ''}">
                <strong>${chkEnox} Enoxaparin</strong>${enoxWarning}<br>
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<strong>${chk40} 0.4 ml</strong> &nbsp;<strong>${chk60} 0.6 ml</strong>${customSyringeNote}<br>
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SC &nbsp;<strong>${chkQ12} q 12 hr</strong> &nbsp;<strong>${chkOD} OD</strong> × 5 Days<br>
                <span style="font-size:9px;color:var(--color-muted);">(${enox.mgPerKg} mg/kg = ${weight > 0 ? enoxDose + ' mg' : '............ mg'} — GFR &lt; ${CLINICAL_ENGINE.ENOX_OD_EGFR} → 1 mg/kg once daily)<br>
                (CI: eGFR &lt;${this.ENOX_MIN_EGFR} mL/min)<br>
                (0.4 ml = 40 mg, 0.6 ml = 60 mg)</span>
            </div>`;
        } else {
            html += `
            <div class="ac-opt na">
                <strong>☐ Enoxaparin</strong>
                &nbsp;<span style="font-size:9px;color:var(--clin-danger);">GFR&lt;${this.ENOX_MIN_EGFR} — ไม่แนะนำ</span><br>
                <span style="font-size:9px;color:var(--color-muted);">(CI: eGFR &lt;${this.ENOX_MIN_EGFR} mL/min)</span>
            </div>`;
        }

        // Heparin IV
        const hepRec = choice === 'hep';
        let hepBody;
        if (hepRec) {
            const { bolus: hepBolus, infusion: hepInf } = this.heparin(weight);
            if (hepBolus === null) {
                hepBody = `<strong>.................... u</strong> (60u/kg) IV bolus<br>
                       then Heparin 10,000u + NSS 100ml<br>
                       IV drip <strong>.................... u/hr</strong> (12u/kg/hr) = ............ ml/hr<br>
                       MAX 1,000 u/hr × 2 Days`;
            } else {
                const hepRate = (hepInf / 100).toFixed(1);
                hepBody = `<strong>${hepBolus} u</strong> (60u/kg) IV bolus<br>
                       then Heparin 10,000u + NSS 100ml<br>
                       IV drip <strong>${hepInf} u/hr</strong> (12u/kg/hr) = ${hepRate} ml/hr<br>
                       MAX 1,000 u/hr × 2 Days`;
            }
        } else {
            hepBody = `<span style="font-size:9px;">(กรณี GFR &lt; ${this.ENOX_MIN_EGFR} เท่านั้น)</span>`;
        }

        html += `
        <div class="ac-opt ${hepRec ? 'recommended' : 'na'}">
            <strong>${chk('hep')} Heparin IV</strong>
            &nbsp;<small>(eGFR &lt;${this.ENOX_MIN_EGFR} mL/min)</small><br>
            ${hepBody}
        </div>`;

        return html;
    },

    screenLabel({ choice, weight, freq }) {
        if (choice === 'fonda') return 'Fondaparinux 2.5 mg SC OD × 5d';
        if (choice === 'enox') {
            const { dose } = CLINICAL_ENGINE.calcEnoxaparinACS({ weight, freq });
            return `Enoxaparin ${dose == null ? '--' : dose} mg SC ${freq} × 5d`;   // no weight yet: never "null mg"
        }
        if (choice === 'hep') {
            const { bolus, infusion } = this.heparin(weight);
            if (bolus === null) return 'Heparin IV — Bolus -- u → -- u/hr';
            return `Heparin IV — Bolus ${bolus}u → ${infusion}u/hr`;
        }
        return '--';
    },

    blankHTML() {
        return `
        <div class="ac-opt">
            <strong>☐ Fondaparinux</strong> &nbsp;<small>(Preferred)</small><br>
            2.5 mg SC OD × 5 Days<br>
            <span style="font-size:9px;color:var(--color-muted);">(CI: eGFR &lt;${this.FONDA_MIN_EGFR} mL/min)<br>(— ถ้าทำ PCI ต้องเพิ่ม UFH bolus)</span>
        </div>
        <div class="ac-opt">
            <strong>☐ Enoxaparin</strong><br>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<strong>☐ 0.4 ml</strong> &nbsp;<strong>☐ 0.6 ml</strong><br>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SC &nbsp;<strong>☐ q 12 hr</strong> &nbsp;<strong>☐ OD</strong> × 5 Days<br>
            <span style="font-size:9px;color:var(--color-muted);">(1 mg/kg q12h ทุกอายุ = ............ mg — GFR &lt; ${CLINICAL_ENGINE.ENOX_OD_EGFR} → 1 mg/kg once daily)<br>
            (CI: eGFR &lt;${this.ENOX_MIN_EGFR} mL/min)<br>
            (0.4 ml = 40 mg, 0.6 ml = 60 mg)</span>
        </div>
        <div class="ac-opt">
            <strong>☐ Heparin IV</strong> &nbsp;<small>(eGFR &lt;${this.ENOX_MIN_EGFR} mL/min)</small><br>
            Bolus <strong>.................... u</strong> IV bolus then IV drip <strong>.................... u/hr</strong> = ............ ml/hr
        </div>`;
    }
};

export { NSTEMI_ANTICOAG };
