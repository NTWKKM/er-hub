// Trauma template calculators, run on the rendered form (was the page's inline script).
// Listeners carry the page's AbortSignal, so they go when the page unmounts.

export function mount() {
  const ac = new AbortController();
  const { signal } = ac;

  function updateTetanus(){
    const wound = document.querySelector('input[name="tet-wound"]:checked');
    const hist = document.querySelector('input[name="tet-history"]:checked');
    const planEl = document.getElementById('tet-plan');
    const lineEl = document.getElementById('tet-line');
    if (!wound || !hist){ planEl.textContent = '— select wound type + history —'; lineEl.setAttribute('data-copy','Tetanus: not assessed'); return; }
    const isDirty = wound.value === 'dirty / major';
    const doses = hist.value;
    let plan;
    if (doses.includes('last ≤10 yr')) plan = 'No Td/TIG needed';
    else if (doses.includes('last >10 yr')) plan = 'Td/Tdap booster only';
    // ≥3 doses never needs TIG, whatever the wound (CDC/ACIP; same rule as the bite template)
    else if (isDirty && doses.includes('last >5 yr (dirty)')) plan = 'Td/Tdap booster only';
    else if (doses.includes('<3 doses or unknown')) plan = isDirty ? 'Td/Tdap + TIG 250 U IM' : 'Td/Tdap booster only';
    else plan = 'Review tetanus history';
    planEl.textContent = plan;
    lineEl.setAttribute('data-copy','Tetanus prophylaxis: '+plan);
  }

  document.querySelectorAll('input[name="tet-wound"], input[name="tet-history"]').forEach(el=>{
    el.addEventListener('change', updateTetanus, { signal });
  });
  document.addEventListener('ernote:refresh', updateTetanus, { signal });
  updateTetanus();

  // GCS calculator — auto-total from Eye (1-4) + Verbal (1-5 or T) + Motor (1-6)
  function updateGCS(evt){
    const e = document.querySelector('input[name="gcs-e"]:checked');
    const v = document.querySelector('input[name="gcs-v"]:checked');
    const m = document.querySelector('input[name="gcs-m"]:checked');
    const el = document.getElementById('gcs-total');
    const line = document.getElementById('gcs-line');
    if (!e && !v && !m) {
      el.textContent = '—';
      line.setAttribute('data-copy', 'GCS: not assessed');
      return;
    }
    const parts = [];
    if (e) parts.push('E' + e.value);
    if (v) parts.push('V' + v.value);
    if (m) parts.push('M' + m.value);
    // A total needs all three components: E4 alone is not GCS 4.
    if (!e || !v || !m) {
      el.textContent = parts.join(' ') + ' (incomplete)';
      line.setAttribute('data-copy', 'GCS: ' + el.textContent);
      return;
    }
    // Verbal: T (intubated) = 1 point per convention, not numeric
    const total = parseInt(e.value, 10) + (v.value === 'T' ? 1 : parseInt(v.value, 10)) + parseInt(m.value, 10);
    const label = parts.join(' ') + ' = ' + total;
    el.textContent = label;
    line.setAttribute('data-copy', 'GCS: ' + label + (v.value === 'T' ? ' (intubated)' : ''));
    // Suggest the disability band only as the score is entered, so a reloaded draft keeps the saved choice
    if (!evt || evt.type !== 'change') return;
    const band = total === 15 ? 'Awake / obeying' : total >= 13 ? 'GCS 13–14' : total >= 9 ? 'GCS 9–12' : 'GCS ≤8';
    document.querySelectorAll('input[name="trauma-d"]').forEach(r => { r.checked = (r.value === band); });
  }
  document.addEventListener('ernote:refresh', updateGCS, { signal });
  document.querySelectorAll('input[name="gcs-e"], input[name="gcs-v"], input[name="gcs-m"]').forEach(el=>{
    el.addEventListener('change', updateGCS, { signal });
  });
  updateGCS();

  return () => ac.abort();
}
