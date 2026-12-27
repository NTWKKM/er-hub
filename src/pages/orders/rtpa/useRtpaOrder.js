import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { STROKE_ENGINE } from '../../../engines/stroke-engine.js';

export const HN_ERROR_MESSAGE = 'กรุณากรอก HN ของผู้ป่วยให้ถูกต้อง (รหัสตัวเลขหรือ A-Z, -, / ไม่เกิน 20 ตัวอักษร ห้ามกรอกชื่อ-สกุล)';
const WEIGHT_ERROR_MESSAGE = 'กรุณากรอกน้ำหนักให้ถูกต้อง (ระหว่าง 10 ถึง 250 kg)';

/**
 * Live rt-PA order controller shared by V1 and V2 (was ED_RTPA_ORDER, ADR-41).
 * Page 1 and Pages 2–4 follow every keystroke; Print stays disabled until a valid Zero-PHI HN
 * and 10–250 kg weight are entered; < 35 kg or > 150 kg opens a native <dialog> confirmation
 * for this HN + weight + regimen; raw Ctrl+P on an incomplete or unconfirmed order prints only
 * the guard warning (.is-order-incomplete / .is-print-unauthorized); Blank order sets
 * .is-blank-print until the next edit or afterprint.
 *
 * @param {object} o
 * @param {(weight:string, regimen:string) => object|null} o.compute
 * @param {string} o.defaultRegimen
 */
export function useRtpaOrder({ compute, defaultRegimen = '0.9' }) {
  const [hn, setHnRaw] = useState('');
  const [weight, setWeightRaw] = useState('');
  const [regimen, setRegimenRaw] = useState(defaultRegimen);
  const [useTime, setUseTimeRaw] = useState(true);
  const [hnInvalid, setHnInvalid] = useState(false);
  const [weightInvalid, setWeightInvalid] = useState(false);
  const [authKey, setAuthKey] = useState(null);
  const [pendingConfirm, setPendingConfirm] = useState(null);
  const [blank, setBlank] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [notice, setNotice] = useState('');
  const [, setTick] = useState(0);
  const touched = useRef({ hn: false, weight: false });
  const badInput = useRef(false);
  const announceTimer = useRef(null);
  const announceOwner = useRef(null);
  const hnRef = useRef(null);
  const weightRef = useRef(null);

  const hnTrim = hn.trim();
  const hnValid = STROKE_ENGINE.isValidHn(hnTrim);
  // Zero-PHI quarantine: invalid strings (e.g. Thai names, spaces) never reach DOM previews or print.
  const safeHn = hnValid ? hnTrim : '';
  const dose = badInput.current ? null : compute(weight, regimen);
  const isComplete = Boolean(safeHn && dose);
  const needsConfirm = Boolean(dose && (dose.isLowAdultWeight || dose.isHighAdultWeight));
  const key = dose && safeHn ? `${safeHn}|${dose.formatted.weight}|${regimen}` : null;
  const isAuthorized = isComplete && (!needsConfirm || authKey === key);
  const now = new Date();
  const { dateStr, timeStr } = STROKE_ENGINE.formatOrderDateTime(useTime, now);

  const clearAnnouncement = useCallback((owner = null) => {
    if (owner && announceOwner.current !== owner) return;
    if (announceTimer.current) clearTimeout(announceTimer.current);
    announceTimer.current = null;
    announceOwner.current = null;
    setAnnouncement('');
  }, []);

  // A field error is read out once the user pauses (polite live region, 450 ms; pass 0 for immediate notices).
  // Even delay 0 clears first and restores on a zero-delay timer so repeated identical notices re-announce.
  const announce = useCallback((text, delay = 450, owner = null) => {
    clearAnnouncement();
    announceOwner.current = owner;
    announceTimer.current = setTimeout(() => { announceTimer.current = null; setAnnouncement(text); }, Math.max(0, delay));
  }, [clearAnnouncement]);

  useEffect(() => () => clearAnnouncement(), [clearAnnouncement]);

  // Timestamps are taken again just before the dialog opens; a blank sheet returns to the order after it.
  useEffect(() => {
    const before = () => { if (!blank) flushSync(() => setTick((t) => t + 1)); };
    const after = () => setBlank(false);
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, [blank]);

  const edited = () => { setAuthKey(null); setPendingConfirm(null); setBlank(false); };

  const setHn = (value) => {
    edited();
    setHnRaw(value);
    if (STROKE_ENGINE.isValidHn(value)) { setHnInvalid(false); clearAnnouncement('hn'); }
    else if (touched.current.hn) setHnInvalid(true);
  };
  const setWeight = (value, isBad = false) => {
    edited();
    badInput.current = isBad;
    setWeightRaw(value);
    const valid = !isBad && Boolean(compute(value, regimen));
    if (valid) { setWeightInvalid(false); clearAnnouncement('weight'); }
    else if (touched.current.weight) setWeightInvalid(true);
  };
  const setRegimen = (value) => { edited(); setRegimenRaw(value); };
  const setUseTime = (on) => { setBlank(false); setUseTimeRaw(on); };

  const onHnBlur = () => {
    if (hn.length > 0) {
      touched.current.hn = true;
      const bad = !STROKE_ENGINE.isValidHn(hn);
      setHnInvalid(bad);
      if (bad) announce(HN_ERROR_MESSAGE, 450, 'hn');
    }
  };
  const onWeightBlur = (e) => {
    const isBad = Boolean(e.target.validity && e.target.validity.badInput);
    if (weight.trim() !== '' || isBad) {
      touched.current.weight = true;
      const bad = isBad || !compute(weight, regimen);
      setWeightInvalid(bad);
      if (bad) announce(WEIGHT_ERROR_MESSAGE, 450, 'weight');
    }
  };

  const confirmWeight = () => {
    if (!pendingConfirm) return false;
    const confirmedKey = pendingConfirm.key;
    flushSync(() => {
      setAuthKey(confirmedKey);
      setPendingConfirm(null);
      setBlank(false);
    });
    window.print();
    return true;
  };

  const cancelWeight = () => {
    setPendingConfirm(null);
    setAuthKey(null);
    weightRef.current?.focus();
  };

  const print = () => {
    touched.current = { hn: true, weight: true };
    if (!safeHn) {
      setHnInvalid(true);
      setWeightInvalid(!dose);
      announce(HN_ERROR_MESSAGE, 450, 'hn');
      hnRef.current?.focus();
      return false;
    }
    setHnInvalid(false);
    if (!dose) {
      setWeightInvalid(true);
      announce(WEIGHT_ERROR_MESSAGE, 450, 'weight');
      weightRef.current?.focus();
      return false;
    }
    setWeightInvalid(false);
    if (needsConfirm && authKey !== key) {
      const isLow = dose.isLowAdultWeight;
      setPendingConfirm({
        key,
        title: isLow
          ? 'ยืนยันน้ำหนักต่ำกว่าเกณฑ์ผู้ใหญ่ (< 35 kg)'
          : 'ยืนยันน้ำหนักสูงกว่า 150 kg (ตรวจสอบหน่วย kg / lbs)',
        message: isLow
          ? `น้ำหนัก ${dose.formatted.weight} kg ต่ำกว่าเกณฑ์ปกติสำหรับผู้ป่วยผู้ใหญ่ (< 35 kg)\nยืนยันว่าข้อมูลถูกต้องหรือไม่?`
          : `น้ำหนัก ${dose.formatted.weight} kg สูงกว่า 150 kg (โปรดตรวจสอบว่าหน่วยเป็น kg ไม่ใช่ lbs)\nยืนยันว่าข้อมูลถูกต้องหรือไม่?`,
      });
      return false;
    }
    flushSync(() => setBlank(false));
    window.print();
    return true;
  };

  // Enter moves on or prints; an IME composing Enter keeps its default action.
  const onEnter = (fn) => (e) => {
    if (e.key !== 'Enter') return;
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    fn();
  };
  const onHnKeyDown = onEnter(() => {
    if (safeHn && !weight.trim()) weightRef.current?.focus();
    else print();
  });
  const onWeightKeyDown = onEnter(print);

  // A scroll wheel over the focused weight field never changes the number.
  useEffect(() => {
    const el = weightRef.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (document.activeElement === el) { e.preventDefault(); el.blur(); }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const printBlank = () => {
    flushSync(() => setBlank(true));
    window.print();
  };

  const clear = (resetRegimen) => {
    setHnRaw('');
    setWeightRaw('');
    badInput.current = false;
    setUseTimeRaw(true);
    touched.current = { hn: false, weight: false };
    setAuthKey(null);
    setPendingConfirm(null);
    setBlank(false);
    clearAnnouncement();
    setNotice('');
    setHnInvalid(false);
    setWeightInvalid(false);
    setPreviewOpen(false);
    setRegimenRaw(defaultRegimen);
    if (resetRegimen) resetRegimen();
    hnRef.current?.focus();
  };

  const showTime = isComplete && useTime;
  const resultsClass = [
    'results-container',
    !blank && !isComplete && 'is-order-incomplete',
    !blank && isComplete && !isAuthorized && 'is-print-unauthorized',
    blank && 'is-blank-print',
    !previewOpen && 'is-preview-collapsed',
  ].filter(Boolean).join(' ');

  return {
    hn, hnTrim, safeHn, hnValid, weight, regimen, useTime, dose, isComplete, isAuthorized, blank, previewOpen, announcement, notice,
    hnInvalid, weightInvalid, hnRef, weightRef, dateStr, timeStr, showTime, resultsClass, pendingConfirm,
    setHn, setWeight, setRegimen, setUseTime, setPreviewOpen, onHnBlur, onWeightBlur, onHnKeyDown, onWeightKeyDown,
    print, confirmWeight, cancelWeight, printBlank, clear, announce, clearAnnouncement, setNotice,
    // Pages 2–4 stickers and dates
    syncHn: blank ? '........' : (safeHn || '........'),
    syncDate: blank || !showTime ? '' : dateStr,
    syncTime: blank || !showTime ? '' : timeStr,
    stickerHn: blank ? '....................' : (safeHn || '--'),
  };
}

// Field validity attributes: aria-invalid and aria-describedby pointing at the error once invalid.
export function fieldAria(invalid, errorId) {
  return { 'aria-invalid': invalid ? 'true' : 'false', 'aria-describedby': invalid ? errorId : undefined };
}
