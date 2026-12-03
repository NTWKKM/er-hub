// Sepsis template calculators, run on the rendered form (was the page's inline script).
// Listeners carry the page's AbortSignal, so they go when the page unmounts.

export function mount() {
  const ac = new AbortController();
  const { signal } = ac;

  function sumChecked(ids){
    let s=0;
    ids.forEach(id=>{ const el=document.getElementById(id); if(el && el.checked) s += parseInt(el.dataset.pt||'1',10); });
    return s;
  }
  function sumRadioGroups(names){
    let s=0;
    names.forEach(name=>{
      const checked = document.querySelector('input[name="'+name+'"]:checked');
      if (checked) s += parseInt(checked.value,10)||0;
    });
    return s;
  }
  function anySingleParamAtLeast(names, threshold){
    return names.some(name=>{
      const checked = document.querySelector('input[name="'+name+'"]:checked');
      return checked && (parseInt(checked.value,10)||0) >= threshold;
    });
  }

  /* ---- Vital signs → screening score auto-link ----
   * Typing a vital sign ticks the matching SIRS box and selects the NEWS2/MEWS band. A choice the user
   * makes by hand is kept: radios carry data-auto-linked only while the script owns them, and a SIRS box
   * the user touched carries data-manual. */

  // [vital, [[highest value in the band, points], ...]]
  const SCORE_BANDS = {
    'news2-rr':   ['rr',   [[8,3],[11,1],[20,0],[24,2],[Infinity,3]]],
    'news2-hr':   ['hr',   [[40,3],[50,1],[90,0],[110,1],[130,2],[Infinity,3]]],
    'news2-sbp':  ['sbp',  [[90,3],[100,2],[110,1],[219,0],[Infinity,3]]],
    'news2-temp': ['temp', [[35.0,3],[36.0,1],[38.0,0],[39.0,1],[Infinity,2]]],
    'news2-spo2': ['spo2', [[91,3],[93,2],[95,1],[Infinity,0]]],
    'mews-sbp':   ['sbp',  [[70,3],[80,2],[100,1],[199,0],[Infinity,2]]],
    'mews-hr':    ['hr',   [[40,2],[50,1],[100,0],[110,1],[129,2],[Infinity,3]]],
    'mews-rr':    ['rr',   [[8.99,2],[14,0],[20,1],[29,2],[Infinity,3]]],
    'mews-temp':  ['temp', [[34.99,2],[38.4,0],[Infinity,2]]]
  };

  function readVitals(){
    const num = id => parseFloat(document.getElementById(id).value);
    return { temp: num('sepsis-temp'), hr: num('sepsis-hr'), rr: num('sepsis-rr'), sbp: num('sepsis-bp'), spo2: num('sepsis-spo2') };
  }
  // Index of the matched band. Radios list the bands in SCORE_BANDS order, and two bands can share
  // points (RR ≤8 and ≥25 both score 3), so a radio is found by position, never by its value.
  function bandIndex(name, v){
    const [vital, bands] = SCORE_BANDS[name];
    return isNaN(v[vital]) ? null : bands.findIndex(b => v[vital] <= b[0]);
  }
  const bandRadios = name => document.querySelectorAll('input[name="'+name+'"]');
  function sirsFromVitals(v){
    return { 'sirs-temp': v.temp > 38 || v.temp < 36, 'sirs-hr': v.hr > 90, 'sirs-rr': v.rr > 20 };
  }
  const checkedRadio = name => document.querySelector('input[name="'+name+'"]:checked');

  const SIRS_AUTO_IDS = Object.keys(sirsFromVitals({}));
  const ownershipField = document.getElementById('score-manual-ids');
  const bandField = document.getElementById('score-band-index');
  // Manual: a SIRS box the user touched, or a score group whose checked band the script did not set
  function storeOwnership(){
    const sirs = SIRS_AUTO_IDS.filter(id => document.getElementById(id).dataset.manual);
    const groups = Object.keys(SCORE_BANDS).filter(name => { const c = checkedRadio(name); return c && !c.dataset.autoLinked; });
    ownershipField.value = JSON.stringify(sirs.concat(groups));
    const bands = {};
    Object.keys(SCORE_BANDS).forEach(name => {
      const i = [...bandRadios(name)].findIndex(r => r.checked);
      if (i >= 0) bands[name] = reviewGroups.has(name) ? -1 : i; // a later save must not settle an unreviewed band
    });
    bandField.value = JSON.stringify(bands);
  }
  // null: the draft predates saved band positions
  function storedBands(){
    try { const b = JSON.parse(bandField.value); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch(e){ return null; }
  }

  // A band whose points another band of the group shares, restored without its position, may be the wrong
  // one: the clinician is asked to check it until they choose a band in that group.
  const reviewGroups = new Set();
  function flagReview(name, on){
    const row = bandRadios(name)[0].closest('.field-row');
    let note = row.querySelector('.band-review');
    if (on) reviewGroups.add(name); else reviewGroups.delete(name);
    if (on && !note){
      note = document.createElement('div');
      note.className = 'field-note band-review';
      note.setAttribute('role', 'status');
      note.textContent = 'ตรวจสอบช่วงที่เลือก: draft เดิมบันทึกเฉพาะคะแนน และมีช่วงอื่นที่ได้คะแนนเท่ากัน กรุณาเลือกช่วงที่ถูกต้องอีกครั้ง';
      row.querySelector('.radio-group').after(note);
    }
    if (!on && note) note.remove();
  }
  function storedOwnership(){
    try { const ids = JSON.parse(ownershipField.value); return Array.isArray(ids) ? ids : null; } catch(e){ return null; }
  }

  function autoLinkVitals(){
    const v = readVitals();
    Object.entries(sirsFromVitals(v)).forEach(([id, active]) => {
      const cb = document.getElementById(id);
      if (cb.dataset.manual) return;
      cb.checked = active;
      cb.classList.toggle('auto-filled', active);
    });
    Object.keys(SCORE_BANDS).forEach(name => {
      const existing = checkedRadio(name);
      if (existing && !existing.dataset.autoLinked) return; // chosen by hand
      if (existing) { existing.checked = false; delete existing.dataset.autoLinked; }
      const idx = bandIndex(name, v);
      const target = idx === null ? null : bandRadios(name)[idx];
      if (target) { target.checked = true; target.dataset.autoLinked = 'true'; }
    });
  }

  // After a draft loads or the form clears, restore which choices the script owns from the ownership
  // saved with the draft. Drafts saved before it existed carry none: nothing is then taken from the
  // clinician, so every restored choice stays manual (a SIRS box is script-owned only while unticked
  // and not met by the vital signs, where the script would do the same).
  function relinkVitals(){
    const v = readVitals();
    const manualIds = storedOwnership();
    Object.entries(sirsFromVitals(v)).forEach(([id, active]) => {
      const cb = document.getElementById(id);
      const manual = manualIds ? manualIds.includes(id) : (cb.checked || active);
      if (manual) cb.dataset.manual = 'true'; else delete cb.dataset.manual;
      cb.classList.toggle('auto-filled', !manual && cb.checked);
    });
    const savedBands = storedBands();
    Object.keys(SCORE_BANDS).forEach(name => {
      const radios = bandRadios(name);
      radios.forEach(r => delete r.dataset.autoLinked);
      // Loading checks every radio with the saved points and the last one wins: put back the band saved
      const restored = checkedRadio(name);
      const saved = savedBands && radios[savedBands[name]];
      if (saved && restored && saved.value === restored.value) saved.checked = true;
      const shared = restored && [...radios].filter(r => r.value === restored.value).length > 1;
      flagReview(name, Boolean(shared && (!savedBands || savedBands[name] === -1)));
      const checked = checkedRadio(name);
      if (!checked || !manualIds || manualIds.includes(name)) return; // manual, or nothing chosen
      // Script-owned: a draft stores points only, so put the choice back on the measured band
      const idx = bandIndex(name, v);
      const band = idx === null ? checked : radios[idx];
      band.checked = true;
      band.dataset.autoLinked = 'true';
      if (idx !== null) flagReview(name, false); // the vital sign settles which band it is
    });
    storeOwnership();
  }

  // Every save carries the ownership list (capture runs before the draft save on the form), so only
  // drafts from before this field leave it empty
  ['input', 'change'].forEach(t => document.getElementById('er-form').addEventListener(t, storeOwnership, { capture: true, signal }));

  // Clear: form.reset() leaves a hidden field's value, so ownership is cleared here
  document.getElementById('er-form').addEventListener('reset', () => {
    SIRS_AUTO_IDS.forEach(id => delete document.getElementById(id).dataset.manual);
    ownershipField.value = '[]';
    bandField.value = '{}';
    [...reviewGroups].forEach(name => flagReview(name, false));
  }, { signal });

  function updateScores(evt){
    const sirsIds = ['sirs-temp','sirs-hr','sirs-rr','sirs-wbc'];
    // A change event on a SIRS box or score radio is always the user's hand (script changes fire none)
    const el = evt && evt.type === 'change' ? evt.target : null;
    if (el && el.type === 'checkbox') el.dataset.manual = 'true';
    if (el && el.type === 'radio') { delete el.dataset.autoLinked; flagReview(el.name, false); }
    if (el) storeOwnership();
    autoLinkVitals();
    if (evt && evt.type === 'input') storeOwnership();

    const s = sumChecked(sirsIds);
    document.getElementById('sirs-score').textContent = s;
    document.getElementById('sirs-line').setAttribute('data-copy','SIRS: '+s+'/4');
    let srisk = s >= 2 ? 'high' : (s === 1 ? 'medium' : 'low');
    var sEl = document.getElementById('sirs-line');
    sEl.classList.remove('risk-low','risk-medium','risk-high');
    sEl.classList.add('risk-'+srisk);

    const news2Names = ['news2-rr','news2-spo2','news2-o2','news2-sbp','news2-hr','news2-conscious','news2-temp'];
    const n2 = sumRadioGroups(news2Names);
    let n2risk = 'low';
    if (n2 >= 7) n2risk = 'high';
    else if (n2 >= 5) n2risk = 'medium';
    else if (anySingleParamAtLeast(news2Names, 3)) n2risk = 'low-medium';
    const n2El = document.getElementById('news2-line');
    document.getElementById('news2-score').textContent = n2;
    document.getElementById('news2-risk').textContent = n2risk;
    n2El.setAttribute('data-copy','NEWS2: '+n2+' ('+n2risk+' risk)');
    n2El.classList.remove('risk-low','risk-low-medium','risk-medium','risk-high');
    n2El.classList.add('risk-'+n2risk);

    const mewsNames = ['mews-sbp','mews-hr','mews-rr','mews-temp','mews-avpu'];
    const m = sumRadioGroups(mewsNames);
    let mrisk = 'low';
    if (m >= 5) mrisk = 'high'; else if (m >= 2) mrisk = 'medium'; // same tiers as the Score Hub
    const mEl = document.getElementById('mews-line');
    document.getElementById('mews-score').textContent = m;
    document.getElementById('mews-risk').textContent = mrisk;
    mEl.setAttribute('data-copy','MEWS: '+m+' ('+mrisk+' risk)');
    mEl.classList.remove('risk-low','risk-medium','risk-high');
    mEl.classList.add('risk-'+mrisk);

    updateFloatStatus(s, srisk, n2, n2risk, m, mrisk);
  }

  /* ---- Float status box — shows each score with per-score risk color ---- */
  function updateFloatStatus(sirs, srisk, news2, news2risk, mews, mewsrisk){
    const box = document.getElementById('sepsis-float-status');
    const riskText = document.getElementById('fs-risk-text');

    function setScoreRow(elId, valText, risk){
      var el = document.getElementById(elId);
      el.querySelector('.fs-score-val').textContent = valText;
      el.classList.remove('s-risk-low','s-risk-low-medium','s-risk-medium','s-risk-high');
      el.classList.add('s-risk-'+risk);
    }
    setScoreRow('fs-sirs', sirs+'/4', srisk);
    setScoreRow('fs-news2', String(news2), news2risk);
    setScoreRow('fs-mews', String(mews), mewsrisk);

    let risk = 'low';
    if (srisk === 'high' || news2risk === 'high' || mewsrisk === 'high') {
      risk = 'high';
    } else if (
      srisk === 'medium' ||
      news2risk === 'medium' || news2risk === 'low-medium' ||
      mewsrisk === 'medium'
    ) {
      risk = 'medium';
    }

    riskText.textContent = risk.toUpperCase();
    box.classList.remove('risk-low','risk-medium','risk-high');
    box.classList.add('risk-' + risk);
  }

  // Wire vital sign inputs → updateScores (which calls autoLinkVitals first)
  document.querySelectorAll('#sepsis-temp,#sepsis-hr,#sepsis-rr,#sepsis-bp,#sepsis-spo2').forEach(function(el){
    el.addEventListener('input', updateScores, { signal });
    el.addEventListener('change', updateScores, { signal });
  });

  // Wire all score checkboxes/radios
  // SIRS checkboxes pass evt so updateScores can skip autoLinkVitals and preserve manual overrides.
  document.querySelectorAll(
    '#sirs-temp,#sirs-hr,#sirs-rr,#sirs-wbc,'+
    'input[name="news2-rr"],input[name="news2-spo2"],input[name="news2-o2"],input[name="news2-sbp"],input[name="news2-hr"],input[name="news2-conscious"],input[name="news2-temp"],'+
    'input[name="mews-sbp"],input[name="mews-hr"],input[name="mews-rr"],input[name="mews-temp"],input[name="mews-avpu"]'
  ).forEach(el=>{ el.addEventListener('change', updateScores, { signal }); });

  // Confirming a flagged band that is already the right one: a click on a checked radio fires no 'change',
  // so send one, which clears the note and saves the band's real position
  Object.keys(SCORE_BANDS).forEach(name => bandRadios(name).forEach(r => r.addEventListener('click', () => {
    if (r.checked && reviewGroups.has(name)) r.dispatchEvent(new Event('change', { bubbles: true }));
  }, { signal })));
  document.addEventListener('ernote:refresh', () => { relinkVitals(); updateScores(); }, { signal });
  updateScores();

  return () => ac.abort();
}
