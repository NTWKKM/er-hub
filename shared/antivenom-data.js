/**
 * shared/antivenom-data.js
 * Snake, antivenom and tetanus data shared by orders/antivenom.html (V1) and antivenom-v2.html (V2).
 */

const SNAKE_DATA = {
    // Hematotoxin
    green_pit_viper:    { name: 'งูเขียวหางไหม้',     venom: 'hematotoxin', antivenom: 'Green pit viper antivenom',     vials: 3,  dripMin: 30, label: 'เซรุ่มงูเขียวหางไหม้' },
    malayan_pit_viper:  { name: 'งูกะปะ (MVP)',         venom: 'hematotoxin', antivenom: 'Malayan pit viper antivenom',   vials: 5,  dripMin: 30, label: 'เซรุ่มงูกะปะ' },
    russell_viper:      { name: 'งูแมวเซา (RV)',         venom: 'hematotoxin', antivenom: "Russell's viper antivenom",       vials: 5,  dripMin: 30, label: 'เซรุ่มงูแมวเซา' },
    unknown_hemato:     { name: 'พิษระบบโลหิตไม่ทราบชนิด (Unknown)', venom: 'hematotoxin', antivenom: 'Hematotoxin antivenom (polyvalent)', vials: 5, dripMin: 30, label: 'เซรุ่มรวมพิษต่อระบบโลหิต' },
    // Neurotoxin
    cobra:              { name: 'งูเห่า (Cobra)',         venom: 'neurotoxin',  antivenom: 'Cobra antivenom',               vials: 10, dripMin: 60, label: 'เซรุ่มงูเห่า' },
    king_cobra:         { name: 'งูจงอาง (King Cobra)',    venom: 'neurotoxin',  antivenom: 'King cobra antivenom',          vials: 10, dripMin: 60, label: 'เซรุ่มงูจงอาง' },
    malayan_krait:      { name: 'งูทับสมิงคลา (Malayan Krait)', venom: 'neurotoxin', antivenom: 'Malayan krait antivenom',  vials: 5,  dripMin: 30, label: 'เซรุ่มงูทับสมิงคลา' },
    banded_krait:       { name: 'งูสามเหลี่ยม (Banded Krait)', venom: 'neurotoxin', antivenom: 'Neurotoxin antivenom (polyvalent)', vials: 10, dripMin: 60, label: 'เซรุ่มรวมพิษระบบประสาท' },
    unknown_neuro:      { name: 'พิษระบบประสาทไม่ทราบชนิด (Unknown)', venom: 'neurotoxin', antivenom: 'Neurotoxin antivenom (polyvalent)', vials: 10, dripMin: 60, label: 'เซรุ่มรวมพิษต่อระบบประสาท' },
};

const TETANUS_TEXT = {
    complete_5y:   'ครบ 3 เข็ม ภายใน 5 ปี<br><span style="font-size:8pt;color:var(--color-ink-2);">(ไม่ต้องฉีดเพิ่ม)</span>',
    complete_gt5y: 'ครบ 3 เข็ม &gt; 5 ปี<br><span style="font-size:8pt;color:var(--color-ink-2);">(พิจารณาฉีด Td 1 เข็ม)</span>',
    incomplete:    'ไม่ได้รับ / ไม่ครบ 3 เข็ม<br><span style="font-size:8pt;color:var(--color-ink-2);">(พิจารณา Td + Tetagam)</span>',
};

const TETANUS_ORDER = {
    complete_5y:   '☑ ไม่ต้องฉีดวัคซีนบาดทะยักเพิ่ม (ครบ 3 เข็ม ภายใน 5 ปี)',
    complete_gt5y: '☑ Tetanus toxoid (Td) 1 เข็ม IM',
    incomplete:    '☑ Tetanus vaccine + Tetagam 250 u IM',
};

const ANTIVENOM = {
    SNAKE_DATA,
    TETANUS_TEXT,
    TETANUS_ORDER,
    PARACETAMOL_ORDER: 'Paracetamol (500) 1-2 tab po prn q 4-6 hr',

    // One entry per product, in print order: banded krait and unknown neurotoxin share the polyvalent one.
    products() {
        return [...new Map(Object.values(SNAKE_DATA).map(d => [d.antivenom, d])).values()];
    },

    // The antivenom to tick, or null: without an indication nothing is ordered.
    chosenProduct(snakeKey, indicationCount) {
        return indicationCount > 0 && SNAKE_DATA[snakeKey] ? SNAKE_DATA[snakeKey].antivenom : null;
    },

    blankOptionsHTML() {
        return this.products().map(d => `<div class="antivenom-opt">☐ ${d.antivenom} .... vials in NSS 100 mL IV drip in .... min</div>`).join('');
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ANTIVENOM };
}
