// Abdominal Pain template calculators, run on the rendered form (was the page's inline script).
// Listeners carry the page's AbortSignal, so they go when the page unmounts.

export function mount() {
  const ac = new AbortController();
  const { signal } = ac;

  function sumCheckboxPts(ids){
    let s=0;
    ids.forEach(id=>{
      const el=document.getElementById(id);
      if (el && el.checked) s += parseInt(el.getAttribute('data-pt')||'1',10);
    });
    return s;
  }
  function sumRadioGroups(names){
    let s=0;
    names.forEach(name=>{
      const el=document.querySelector('input[name="'+name+'"]:checked');
      if (el) s += parseInt(el.value,10)||0;
    });
    return s;
  }

  function updateAlvarado(){
    const ids = ['alv-migratory','alv-anorexia','alv-nausea','alv-tenderness','alv-rebound','alv-elevated-wbc','alv-left-shift','alv-fever'];
    const s = sumCheckboxPts(ids);
    const lineEl = document.getElementById('alvarado-line');
    let risk = 'unlikely';
    if (s >= 7) risk = 'high probability (surgical consult)';
    else if (s >= 5) risk = 'intermediate (imaging)';
    document.getElementById('alvarado-score').textContent = s;
    document.getElementById('alvarado-risk').textContent = risk;
    lineEl.setAttribute('data-copy','Alvarado: '+s+'/10 ('+risk+')');
    lineEl.classList.remove('risk-low','risk-medium','risk-high');
    lineEl.classList.add(s>=7?'risk-high':s>=4?'risk-medium':'risk-low');
  }

  function updateAir(){
      const s = sumRadioGroups(['air-vomit','air-rlq','air-rebound','air-temp','air-wbc','air-pmn','air-crp']);
      const lineEl = document.getElementById('air-line');
      let risk = 'low risk';
      if (s >= 9) risk = 'high risk (imaging / surgical consult)';
      else if (s >= 5) risk = 'intermediate risk';
      document.getElementById('air-score').textContent = s;
      document.getElementById('air-risk').textContent = risk;
      lineEl.setAttribute('data-copy','AIR: '+s+'/12 ('+risk+')');
      lineEl.classList.remove('risk-low','risk-medium','risk-high');
      lineEl.classList.add(s>=9?'risk-high':s>=5?'risk-medium':'risk-low');
    }

    ['alv-migratory','alv-anorexia','alv-nausea','alv-tenderness','alv-rebound','alv-elevated-wbc','alv-left-shift','alv-fever'].forEach(id=>{
      const el=document.getElementById(id); if(el) el.addEventListener('change', updateAlvarado, { signal });
    });
    ['air-vomit','air-rlq','air-rebound','air-temp','air-wbc','air-pmn','air-crp'].forEach(name=>{
      document.querySelectorAll('input[name="'+name+'"]').forEach(el=> el.addEventListener('change', updateAir, { signal }));
    });
  document.addEventListener('ernote:refresh', () => { updateAlvarado(); updateAir(); }, { signal });
  updateAlvarado();
  updateAir();

  return () => ac.abort();
}
