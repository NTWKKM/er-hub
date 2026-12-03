/* eslint-disable */
// Urgent Clinic Home Medication — ED MNRH: the page's original script, run on the React-rendered page.
// Listeners carry the page's AbortSignal and go when the page unmounts.


export function mount() {
  const ac = new AbortController();
  const { signal } = ac;
  // DOMContentLoaded work ran after the whole script; it still does.
  const readyQueue = [];
  const onReady = (fn) => { readyQueue.push(fn); };
  const ED_COMPONENTS = { injectNavBar() {} }; // the top bar is React's

  // Timers the page starts stop with it
  const timers = { interval: new Set(), timeout: new Set(), frame: new Set() };
  const setInterval = (fn, ms, ...a) => { const id = window.setInterval(fn, ms, ...a); timers.interval.add(id); return id; };
  const setTimeout = (fn, ms, ...a) => { const id = window.setTimeout(fn, ms, ...a); timers.timeout.add(id); return id; };
  const requestAnimationFrame = (fn) => { const id = window.requestAnimationFrame(fn); timers.frame.add(id); return id; };

  onReady(function() {
      ED_COMPONENTS.injectNavBar(undefined,
          '../docs/logo-top-bar.png',
          'Urgent Clinic Home Medication — MNRH-ED &nbsp;|&nbsp; v1.0',
          'Home Med');
  });

  // Auto-save form fields locally for this standalone tool
  const storageKey = 'er-hub-home-med-draft';
  const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;

  function saveDraft() {
      const data = {};
      document.querySelectorAll('input[type="text"], input[type="number"]').forEach(el => {
          data[el.id] = el.value;
      });
      document.querySelectorAll('input[type="checkbox"]').forEach(el => {
          data[el.id] = el.checked;
      });
      try { localStorage.setItem(storageKey, JSON.stringify({ savedAt: Date.now(), fields: data })); } catch(e) {}
  }

  function loadDraft() {
      let saved = null;
      try { saved = localStorage.getItem(storageKey); } catch(e) {}
      if (!saved) return;
      try {
          const parsed = JSON.parse(saved);
          // Draft holds the HN: discard if older than 24 h or in the legacy
          // un-timestamped format, so identifiers do not linger on shared PCs.
          const age = Date.now() - Number(parsed && parsed.savedAt);
          if (!parsed || !parsed.fields || !(age >= 0 && age < DRAFT_TTL_MS)) {
              try { localStorage.removeItem(storageKey); } catch (_) {}
              return;
          }
          const data = parsed.fields;
          document.querySelectorAll('input[type="text"], input[type="number"]').forEach(el => {
              if (data[el.id] !== undefined) el.value = data[el.id];
          });
          document.querySelectorAll('input[type="checkbox"]').forEach(el => {
              if (data[el.id] !== undefined) el.checked = data[el.id];
          });
      } catch (e) {
          console.error(e);
      }
  }

  // Attach event listeners for autosave
  document.querySelectorAll('input').forEach(el => {
      el.addEventListener('input', saveDraft, { signal });
      el.addEventListener('change', saveDraft, { signal });
  });

  // Weight inputs synchronization + ERIG/HRIG auto-calculation
  document.getElementById('home-med-weight').addEventListener('input', function() {
      var val = this.value;
      var erigWeight = document.getElementById('home-med-erig-weight');
      if (erigWeight) {
          erigWeight.value = val;
      }
      // Auto-calculate ERIG (40 IU/kg, max 3000 IU) and HRIG (20 IU/kg, max 1500 IU)
      // No weight clears them: the last patient's dose must not stay behind.
      var bw = parseFloat(val);
      var hasWeight = bw > 0;
      document.getElementById('home-med-erig-unit').value = hasWeight ? Math.min(Math.round(bw * 40), 3000) : '';
      document.getElementById('home-med-hrig-unit').value = hasWeight ? Math.min(Math.round(bw * 20), 1500) : '';
      saveDraft();
  }, { signal });

  // Action buttons handlers
  function clearNote() {
    if (confirm('ต้องการล้างข้อมูลทั้งหมดหรือไม่?')) {
      document.getElementById('er-form').reset();
      try { localStorage.removeItem(storageKey); } catch(e) {}
    }
  }

  function printNote() {
    window.print();
  }

  function printBlank() {
    const saved = {};
    // Save and clear all text/number inputs
    document.querySelectorAll('input[type="text"], input[type="number"]').forEach(el => {
        saved[el.id] = el.value;
        el.value = '';
    });
    // Save and clear all checkbox inputs
    document.querySelectorAll('input[type="checkbox"]').forEach(el => {
        saved[el.id] = el.checked;
        el.checked = false;
    });

    const restore = () => {
      document.querySelectorAll('input[type="text"], input[type="number"]').forEach(el => {
          if (saved[el.id] !== undefined) el.value = saved[el.id];
      });
      document.querySelectorAll('input[type="checkbox"]').forEach(el => {
          if (saved[el.id] !== undefined) el.checked = saved[el.id];
      });
    };
    window.addEventListener('afterprint', restore, { once: true, signal });

    // Trigger print
    window.print();
  }

  // Custom clipboard note compiler optimized for this checkbox checklist
  function copyNote() {
    var lines = [];
    var hn = document.getElementById('ernote-hn') ? document.getElementById('ernote-hn').value.trim() : '';
    if (hn) lines.push('HN: ' + hn, '');

    lines.push('## Diagnosis & Metadata');
    var diag = document.getElementById('home-med-diag') ? document.getElementById('home-med-diag').value.trim() : '';
    if (diag) lines.push('Diagnosis: ' + diag);
    var woundCat = document.getElementById('home-med-wound-cat') ? document.getElementById('home-med-wound-cat').value.trim() : '';
    if (woundCat) lines.push('Wound Category: ' + woundCat);
    var weight = document.getElementById('home-med-weight') ? document.getElementById('home-med-weight').value.trim() : '';
    if (weight) lines.push('BW: ' + weight + ' kg');
  
    var underlying = document.getElementById('home-med-has-underlying');
    if (underlying && underlying.checked) {
      lines.push('โรคประจำตัว: PU, ตับ, หัวใจ, Stroke (เลี่ยง NSAIDs)');
    }
  
    var allergyNone = document.getElementById('home-med-allergy-none');
    var allergyYes = document.getElementById('home-med-allergy-yes');
    var allergyDetail = document.getElementById('home-med-allergy-detail') ? document.getElementById('home-med-allergy-detail').value.trim() : '';
    if (allergyNone && allergyNone.checked) {
      lines.push('ประวัติแพ้ยา: ไม่แพ้ยา');
    } else if (allergyYes && allergyYes.checked) {
      lines.push('ประวัติแพ้ยา: แพ้ยา ' + (allergyDetail || ''));
    }
    lines.push('');

    lines.push('## Home Medications & Immunization');

    // Helper to add checkbox item
    function addCheck(id, text) {
      var el = document.getElementById(id);
      if (el && el.checked) {
        lines.push('- ' + text);
      }
    }

    // Helper to add checkbox with quantity
    function addCheckQty(id, text, qtyId, unit) {
      var el = document.getElementById(id);
      if (el && el.checked) {
        var qtyEl = document.getElementById(qtyId);
        var qty = qtyEl ? qtyEl.value.trim() : '';
        lines.push('- ' + text + (qty ? ' (' + qty + ' ' + unit + ')' : ''));
      }
    }

    // Helper to add a pediatric syrup: teaspoons per dose and number of bottles
    function addSyrup(id, name, sig) {
      if (!document.getElementById(id).checked) return;
      var tsp = document.getElementById(id + '-tsp').value.trim();
      var qty = document.getElementById(id + '-qty').value.trim();
      lines.push('- ' + name + ' sig: ' + (tsp || '___') + ' ' + sig + ' (' + (qty || '___') + ' ขวด) [Pediatric]');
    }

    // Helper to add checkbox with details
    function addCheckDetail(id, text, detailId) {
      var el = document.getElementById(id);
      if (el && el.checked) {
        var detEl = document.getElementById(detailId);
        var det = detEl ? detEl.value.trim() : '';
        lines.push('- ' + text + (det ? ': ' + det : ''));
      }
    }

    // 1. สัตว์/คนกัด
    addCheck('home-med-amox-500', 'Amoxicillin (500 mg) 1x3 po pc (15 cap) [Adult]');
    addCheck('home-med-coamox-1g', 'Co-amoxiclav (1 g) 1x2 po pc (10 tab) [Adult]');
    addCheck('home-med-doxy-100', 'Doxycycline (100mg) 1x2 po pc (10 cap) [Adult]');
    addCheck('home-med-cipro-500', 'Ciprofloxacin (500mg) 1x2 po pc (10 tab) [Adult]');
    addCheck('home-med-clinda-300', '+ Clindamycin (300mg) 1x3 po pc (15 cap) [Adult]');
  
    // Pediatric สัตว์/คนกัด
    addSyrup('home-med-amox-syr', 'Amoxicillin syrup (250 mg/5 mL)', 'tsp tid po pc');
    addSyrup('home-med-coamox-syr', 'Co-amoxiclav syrup (400+57mg/5 mL)', 'tsp bid po pc');
    addSyrup('home-med-cotri-susp', 'Cotrimoxazole susp. (40+200/5mL)', 'tsp bid po pc');
    addSyrup('home-med-metro-susp', '+ Metronidazole susp. (200mg/5mL) 60 ml', 'tsp tid po pc');

    // 2. บาดแผล/แผลสด
    addCheck('home-med-diclox-500', 'Dicloxacillin (500mg) 1x4 po ac hs (8 cap) [Adult]');
    addCheck('home-med-cepha-250', 'Cephalexin (250mg) 2x3 po ac (12 cap) [Adult]');
    addCheck('home-med-clinda-300-wound', 'Clindamycin (300 mg) 1x3 po pc (6 cap) [Adult]');
  
    addSyrup('home-med-diclox-syr', 'Dicloxacillin syrup (125 mg/5mL)', 'tsp qid po ac hs');
    addSyrup('home-med-cepha-syr', 'Cephalexin syrup (125 mg/5mL)', 'tsp po tid ac');
    addCheck('home-med-diclox-250-cap', 'Dicloxacillin (250mg) capsule 1x4 po ac hs (8 cap) [Pediatric]');
    addSyrup('home-med-eryth-syr', 'Erythromycin syrup (125 mg/5mL)', 'tsp po qid ac');

    // 3. Analgesics
    addCheckQty('home-med-para-500-1tab', 'Paracetamol (500 mg) 1 tab po prn q 6 hr', 'home-med-para-500-1tab-qty', 'tab');
    addCheckQty('home-med-para-500-2tab', 'Paracetamol (500 mg) 2 tab po prn q 6 hr (for BW >= 67 kg)', 'home-med-para-500-2tab-qty', 'tab');
    addCheckDetail('home-med-para-other', 'Paracetamol อื่นๆ', 'home-med-para-other-detail');
    addCheckQty('home-med-ibu-200', 'Ibuprofen (200 mg) 2x3 po pc', 'home-med-ibu-200-qty', 'tab');
    addCheckQty('home-med-naprox-250', 'Naproxen (250 mg) 1x2 po pc', 'home-med-naprox-250-qty', 'tab');
    addCheckQty('home-med-vine', 'ยาเถาวัลย์เปรียง 2x3 po pc', 'home-med-vine-qty', 'cap');
    addCheckQty('home-med-tramadol-50', 'Tramadol (50 mg) 1 cap po prn q 8 hr', 'home-med-tramadol-50-qty', 'cap');
  
    addSyrup('home-med-para-syr', 'Paracetamol syrup (120mg/5mL)', 'tsp po prn q 6 hr');
    addCheckQty('home-med-para-325', 'Paracetamol (325mg) 1 tab po prn q6hr', 'home-med-para-325-qty', 'tab');
    addSyrup('home-med-ibu-syr', 'Ibuprofen syrup (100 mg/5mL)', 'tsp po prn q 6 hr');
    addCheckQty('home-med-ibu-200-child', 'Ibuprofen (200 mg) 1x3 po pc', 'home-med-ibu-200-child-qty', 'tab');

    // 4. ยาอื่นๆ
    addCheckQty('home-med-plygesal', 'ยาไพลจีซาล (ยานวดแก้ปวดกล้ามเนื้อ) ทาถูนวดบริเวณที่ปวด วันละ 2 ครั้ง เช้า เย็น', 'home-med-plygesal-qty', 'หลอด');
    addCheckQty('home-med-aloe', 'เจลว่านหางจระเข้ (รักษาแผลไฟไหม้ น้ำร้อนลวก) ทาบริเวณแผล วันละ 3-4 ครั้ง', 'home-med-aloe-qty', 'หลอด');
    addCheckDetail('home-med-other-drug', 'ยาอื่นๆ', 'home-med-other-drug-detail');

    // 5. Emergency Immunization
    addCheck('home-med-dt-1dose', 'dT: 1 dose (0.5 mL IM)');
    addCheck('home-med-dt-course', 'dT: 1 course (0.5 mL IM at 0, 1, 7 months)');
  
    if (document.getElementById('home-med-erig') && document.getElementById('home-med-erig').checked) {
      var erigUnit = document.getElementById('home-med-erig-unit').value.trim();
      var erigVials = document.getElementById('home-med-erig-vials').value.trim();
      var erigVialSelect = document.getElementById('home-med-erig-small').checked ? 'แผลเล็ก/1 Vial' : (document.getElementById('home-med-erig-large').checked ? 'แผลใหญ่/เบิกตามน้ำหนัก' : '');
      lines.push('- ERIG (Max 40 IU/kg): sig SC รอบแผล ไม่เกิน ' + (erigUnit || '___') + ' Unit, เบิก ' + (erigVials || '___') + ' Vial (' + erigVialSelect + ')');
      if (document.getElementById('home-med-erig-obs').checked) {
        lines.push('  (ให้สังเกตอาการหลังฉีด 30 นาที)');
      }
    }
    if (document.getElementById('home-med-hrig') && document.getElementById('home-med-hrig').checked) {
      var hrigUnit = document.getElementById('home-med-hrig-unit').value.trim();
      var hrigMl = document.getElementById('home-med-hrig-ml').value.trim();
      lines.push('- HRIG (Max 20 IU/kg): sig ' + (hrigUnit || '___') + ' Unit (' + (hrigMl || '___') + ' ml) SC ฉีดรอบแผล');
    }

    addCheck('home-med-rabies-booster-1dose', 'Rabies vaccine: Booster 1 dose IM (Last dose < 6 mo)');
    addCheck('home-med-rabies-booster-2dose', 'Rabies vaccine: Booster 2 dose IM (Last dose > 6 mo)');
    addCheck('home-med-rabies-course-id', 'Rabies vaccine 1 course: ID (กรณีมี Bleeding tendency)');
    addCheck('home-med-rabies-course-im', 'Rabies vaccine 1 course: IM');
  
    var rabiesNote = document.getElementById('home-med-rabies-note') ? document.getElementById('home-med-rabies-note').value.trim() : '';
    if (rabiesNote) lines.push('  หมายเหตุ: ' + rabiesNote);

    var doctor = document.getElementById('home-med-doctor') ? document.getElementById('home-med-doctor').value.trim() : '';
    if (doctor) lines.push('', 'แพทย์ผู้สั่งการรักษา: ' + doctor);

    var text = lines.join('\n').trim() || '(no content)';
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      alert('คัดลอกไม่สำเร็จ กรุณาลองใหม่');
      return;
    }
    navigator.clipboard.writeText(text).then(function() {
      var btn = document.getElementById('copy-btn');
      if (btn) {
        if (!btn.dataset.origText) btn.dataset.origText = btn.textContent;
        btn.textContent = 'คัดลอกแล้ว ✓';
        setTimeout(function() { btn.textContent = btn.dataset.origText || btn.textContent; }, 1200);
      }
    }).catch(function() {
      alert('คัดลอกไม่สำเร็จ กรุณาลองใหม่');
    });
  }

  // Purge expired draft if the tab stays open across a 24 h shift boundary.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    let saved = null;
    try { saved = localStorage.getItem(storageKey); } catch(e) {}
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      const age = Date.now() - Number(parsed && parsed.savedAt);
      if (!parsed || !parsed.fields || !(age >= 0 && age < DRAFT_TTL_MS)) {
        try { localStorage.removeItem(storageKey); } catch (_) {}
        const form = document.getElementById('er-form');
        if (form) form.reset();
      }
    } catch (_) {
      try { localStorage.removeItem(storageKey); } catch (__) {}
    }
  }, { signal });

  // Run on load
  loadDraft();
  readyQueue.forEach((fn) => fn());

  // Page functions stay reachable as globals, as on the static page (console, tests)
  const exposed = { saveDraft, loadDraft, clearNote, printNote, printBlank, copyNote };
  Object.assign(window, exposed);

  const handlers = {
    h0(event) { copyNote(); },
    h1(event) { clearNote(); },
    h2(event) { printBlank(); },
    h3(event) { printNote(); }
  };
  return {
    handlers,
    cleanup() {
      ac.abort();
      timers.interval.forEach((id) => window.clearInterval(id));
      timers.timeout.forEach((id) => window.clearTimeout(id));
      timers.frame.forEach((id) => window.cancelAnimationFrame(id));
      Object.keys(exposed).forEach((k) => { if (window[k] === exposed[k]) delete window[k]; });
    },
  };
}
