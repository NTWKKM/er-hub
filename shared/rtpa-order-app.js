/**
 * shared/rtpa-order-app.js
 * Live standing-order controller shared by orders/rtpa.html (V1) and orders/rtpa-v2.html (V2).
 * Ported from the rTPAMNRH standalone order (ADR-41).
 *
 * Owns everything the two worksheets do the same way:
 *   - real-time sync of HN, date/time and dose into Page 1 and Pages 2–4 (no Generate step)
 *   - inline HN / weight validation with a polite, token-guarded screen-reader announcer
 *   - mouse-wheel lock on #weight and IME-safe Enter handling
 *   - < 35 kg / > 150 kg confirmation, remembered per HN + weight + regimen
 *   - raw Ctrl+P / Cmd+P guards via .is-order-incomplete / .is-print-unauthorized
 *   - beforeprint timestamp refresh, collapsible Live Preview, Clear Form, Blank Order mode
 *
 * The page supplies only what differs: regimen selection and dose rendering.
 *
 * @param {Object} opts
 * @param {function(): string} opts.getRegimenKey - current regimen ('0.9' | '0.6' | 'tnk')
 * @param {function(string, string): (Object|null)} opts.compute - (weightValue, regimenKey) → dose with
 *        `weight`, `isLowAdultWeight`, `isHighAdultWeight` and `formatted.weight`, or null when invalid
 * @param {function(Object): void} opts.render - draws the dose-specific parts of the HUD and Page 1
 * @param {function(): void} opts.resetRegimen - restores the default regimen UI on Clear Form
 * @param {Document} [opts.doc]
 * @param {Object} [opts.env] - substitutable browser environment for tests
 */
const ED_RTPA_ORDER = {
    init(opts) {
        const doc = opts.doc || document;
        const win = doc.defaultView || (typeof window !== 'undefined' ? window : null);
        const env = Object.assign({
            now: () => new Date(),
            confirm: (msg) => win.confirm(msg),
            print: () => win.print(),
            addEventListener: (ev, cb) => { if (win && win.addEventListener) win.addEventListener(ev, cb); },
            setTimeout: (fn, ms) => setTimeout(fn, ms),
            clearTimeout: (id) => clearTimeout(id)
        }, opts.env || {});
        const formatDateTime = opts.formatDateTime || ((useTime, now) => STROKE_ENGINE.formatOrderDateTime(useTime, now));

        const $ = (id) => doc.getElementById(id);
        const form = $('rtpa-form');
        const resultsContainer = $('results-container');
        const hnInput = $('hn');
        const hnError = $('hn-error');
        const weightInput = $('weight');
        const weightError = $('weight-error');
        const useTimeCheckbox = $('use-current-time');
        const printButtons = [$('form-print-btn'), $('print-btn')].filter(Boolean);
        const clearBtn = $('clear-btn');
        const previewToggleBtn = $('preview-toggle-btn');
        const orderDateCells = [$('order-date'), $('order-date-cont')].filter(Boolean);
        const resultHn = $('result-hn');

        // Clone the single embedded hospital logo into the Pages 2–4 headers (no Base64 duplication).
        const masterLogo = doc.querySelector('#print-header-container .stroke-print-logo');
        if (masterLogo) {
            doc.querySelectorAll('.stroke-page-logo-slot').forEach((slot) => {
                if (slot.childNodes.length === 0) {
                    const clone = masterLogo.cloneNode(true);
                    clone.setAttribute('alt', '');
                    slot.appendChild(clone);
                }
            });
        }

        // Polite page-level error announcer
        const announcer = doc.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.className = 'visually-hidden';
        doc.body.appendChild(announcer);
        let announceTimer = null;
        let announceToken = 0;
        let pendingAnnounceInput = null;

        function clearPendingAnnouncement() {
            if (announceTimer !== null) {
                env.clearTimeout(announceTimer);
                announceTimer = null;
            }
            announceToken += 1;
            pendingAnnounceInput = null;
            announcer.textContent = '';
        }

        function setFieldValidity(inputEl, errorEl, isInvalid, shouldAnnounce = false) {
            const errorId = inputEl.getAttribute('data-error');
            const ids = (inputEl.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
            if (isInvalid) {
                inputEl.setAttribute('aria-invalid', 'true');
                if (errorId) ids.push(errorId);
                inputEl.setAttribute('aria-describedby', ids.join(' '));
                if (shouldAnnounce && errorEl) {
                    clearPendingAnnouncement();
                    const token = announceToken;
                    const expected = errorEl.textContent;
                    pendingAnnounceInput = inputEl;
                    announceTimer = env.setTimeout(() => {
                        announceTimer = null;
                        if (token !== announceToken || pendingAnnounceInput !== inputEl ||
                            inputEl.getAttribute('aria-invalid') !== 'true' || errorEl.textContent !== expected) {
                            return;
                        }
                        announcer.textContent = expected;
                    }, 450);
                }
            } else {
                inputEl.setAttribute('aria-invalid', 'false');
                if (ids.length > 0) inputEl.setAttribute('aria-describedby', ids.join(' '));
                else inputEl.removeAttribute('aria-describedby');
                if (pendingAnnounceInput === inputEl) clearPendingAnnouncement();
            }
        }

        function computeDose() {
            if (weightInput.validity && weightInput.validity.badInput) return null;
            return opts.compute(weightInput.value, opts.getRegimenKey());
        }

        let authorizedUnusualPrintKey = null;
        let blankMode = false;
        const printAuthKey = (hn, dose) => `${hn}|${dose.formatted.weight}|${opts.getRegimenKey()}`;
        const needsWeightConfirm = (dose) => Boolean(dose && (dose.isLowAdultWeight || dose.isHighAdultWeight));

        function setDateTimeCell(el, dateStr, timeStr) {
            el.textContent = '';
            el.appendChild(doc.createTextNode(dateStr));
            el.appendChild(doc.createElement('br'));
            el.appendChild(doc.createTextNode(timeStr));
        }

        function sync() {
            if (blankMode) exitBlankMode();
            const hn = hnInput.value.trim();
            const dose = computeDose();
            const regimenKey = opts.getRegimenKey();
            const useCurrentTime = Boolean(useTimeCheckbox && useTimeCheckbox.checked);
            const { dateStr, timeStr } = formatDateTime(useCurrentTime, env.now());
            const isComplete = Boolean(hn && dose);
            const isAuthorized = isComplete && (!needsWeightConfirm(dose) || authorizedUnusualPrintKey === printAuthKey(hn, dose));

            opts.render({ hn, dose, regimenKey, isComplete });

            if (resultHn) resultHn.textContent = hn || '...';
            const stickerHn = $('sticker-hn-text');
            if (stickerHn) stickerHn.textContent = 'HN: ' + (hn || '--');
            doc.querySelectorAll('.sync-patient-hn').forEach((node) => { node.textContent = hn || '........'; });

            const showTime = isComplete && useCurrentTime;
            doc.querySelectorAll('.sync-order-date').forEach((node) => { node.textContent = showTime ? dateStr : ''; });
            doc.querySelectorAll('.sync-order-time').forEach((node) => { node.textContent = showTime ? timeStr : ''; });
            orderDateCells.forEach((el) => {
                if (isComplete) setDateTimeCell(el, dateStr, timeStr);
                else el.textContent = '...';
            });

            resultsContainer.classList.toggle('is-order-incomplete', !isComplete);
            resultsContainer.classList.toggle('is-print-unauthorized', isComplete && !isAuthorized);
            printButtons.forEach((btn) => { btn.disabled = !isComplete; });
        }

        function invalidateAuthorization() {
            authorizedUnusualPrintKey = null;
        }

        function setPreviewExpanded(expanded) {
            if (!previewToggleBtn) return;
            resultsContainer.classList.toggle('is-preview-collapsed', !expanded);
            previewToggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        }

        // Blank Order: hand-written sheet that bypasses the completeness guards until the next edit or afterprint.
        function enterBlankMode() {
            blankMode = true;
            resultsContainer.classList.add('is-blank-print');
            resultsContainer.classList.remove('is-order-incomplete', 'is-print-unauthorized');
            doc.querySelectorAll('.sync-patient-hn').forEach((node) => { node.textContent = '........'; });
            doc.querySelectorAll('.sync-order-date, .sync-order-time').forEach((node) => { node.textContent = ''; });
            const stickerHn = $('sticker-hn-text');
            if (stickerHn) stickerHn.textContent = 'HN: ....................';
        }

        function exitBlankMode() {
            blankMode = false;
            resultsContainer.classList.remove('is-blank-print');
        }

        let hnTouched = false;
        let weightTouched = false;
        const isWeightValid = () => Boolean(computeDose());

        function print() {
            const hn = hnInput.value.trim();
            const dose = computeDose();
            hnTouched = true;
            weightTouched = true;

            if (!hn) {
                setFieldValidity(hnInput, hnError, true, true);
                setFieldValidity(weightInput, weightError, !dose, false);
                sync();
                hnInput.focus();
                return false;
            }
            setFieldValidity(hnInput, hnError, false);
            if (!dose) {
                setFieldValidity(weightInput, weightError, true, true);
                sync();
                weightInput.focus();
                return false;
            }
            setFieldValidity(weightInput, weightError, false);

            if (needsWeightConfirm(dose) && authorizedUnusualPrintKey !== printAuthKey(hn, dose)) {
                const msg = dose.isLowAdultWeight
                    ? `น้ำหนัก ${dose.formatted.weight} kg ต่ำกว่าเกณฑ์ปกติสำหรับผู้ป่วยผู้ใหญ่ (< 35 kg)\nยืนยันว่าข้อมูลถูกต้องหรือไม่?`
                    : `น้ำหนัก ${dose.formatted.weight} kg สูงกว่า 150 kg (โปรดตรวจสอบว่าหน่วยเป็น kg ไม่ใช่ lbs)\nยืนยันว่าข้อมูลถูกต้องหรือไม่?`;
                if (!env.confirm(msg)) {
                    invalidateAuthorization();
                    sync();
                    weightInput.focus();
                    return false;
                }
                authorizedUnusualPrintKey = printAuthKey(hn, dose);
            }

            sync();
            env.print();
            return true;
        }

        function regimenChanged() {
            invalidateAuthorization();
            sync();
        }

        function onEnter(e, fn) {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            if (e.isComposing || e.keyCode === 229) return;
            fn();
        }

        hnInput.addEventListener('input', () => {
            invalidateAuthorization();
            if (hnInput.value.trim()) setFieldValidity(hnInput, hnError, false);
            else if (hnTouched) setFieldValidity(hnInput, hnError, true);
            sync();
        });
        hnInput.addEventListener('blur', () => {
            if (hnInput.value.length > 0) {
                hnTouched = true;
                setFieldValidity(hnInput, hnError, !hnInput.value.trim(), true);
            }
        });
        hnInput.addEventListener('keydown', (e) => onEnter(e, () => {
            if (hnInput.value.trim() && !weightInput.value.trim()) weightInput.focus();
            else print();
        }));

        weightInput.addEventListener('input', () => {
            invalidateAuthorization();
            if (isWeightValid()) setFieldValidity(weightInput, weightError, false);
            else if (weightTouched) setFieldValidity(weightInput, weightError, true);
            sync();
        });
        weightInput.addEventListener('blur', () => {
            const badInput = Boolean(weightInput.validity && weightInput.validity.badInput);
            if (weightInput.value.trim() !== '' || badInput) {
                weightTouched = true;
                setFieldValidity(weightInput, weightError, !isWeightValid(), true);
            }
        });
        weightInput.addEventListener('keydown', (e) => onEnter(e, print));
        // Block accidental mouse-wheel increments on the focused weight field
        weightInput.addEventListener('wheel', (e) => {
            if (doc.activeElement === weightInput) {
                e.preventDefault();
                weightInput.blur();
            }
        }, { passive: false });

        if (useTimeCheckbox) useTimeCheckbox.addEventListener('change', sync);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            print();
        });
        printButtons.forEach((btn) => {
            if (btn.type !== 'submit') btn.addEventListener('click', () => print());
        });

        if (previewToggleBtn) {
            previewToggleBtn.addEventListener('click', () => {
                setPreviewExpanded(previewToggleBtn.getAttribute('aria-expanded') !== 'true');
            });
        }

        env.addEventListener('beforeprint', () => {
            if (!blankMode) sync();
        });
        env.addEventListener('afterprint', () => {
            if (blankMode) sync();
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                form.reset();
                hnTouched = false;
                weightTouched = false;
                invalidateAuthorization();
                clearPendingAnnouncement();
                setFieldValidity(hnInput, hnError, false);
                setFieldValidity(weightInput, weightError, false);
                setPreviewExpanded(false);
                opts.resetRegimen();
                sync();
                hnInput.focus();
            });
        }

        sync();

        return { sync, print, regimenChanged, enterBlankMode, exitBlankMode, setPreviewExpanded };
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ED_RTPA_ORDER };
}
