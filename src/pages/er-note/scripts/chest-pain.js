// Chest Pain template calculators, run on the rendered form (was the page's inline script).
// Listeners carry the page's AbortSignal, so they go when the page unmounts.

export function mount() {
  const ac = new AbortController();
  const { signal } = ac;

  function sumRadioGroups(names){
    let s=0;
    names.forEach(name=>{
      const checked = document.querySelector('input[name="'+name+'"]:checked');
      if (checked) s += parseInt(checked.value,10)||0;
    });
    return s;
  }

  const heartNames = ['heart-history','heart-ecg','heart-age','heart-rf','heart-trop'];

  function updateHeart(){
    const s = sumRadioGroups(heartNames);
    let risk = 'low risk';
    if (s >= 7) risk = 'high risk (consider early invasive strategy)';
    else if (s >= 4) risk = 'moderate risk (observe, serial troponin)';
    const el = document.getElementById('heart-line');
    document.getElementById('heart-score').textContent = s;
    document.getElementById('heart-risk').textContent = risk;
    el.setAttribute('data-copy','HEART: '+s+'/10 ('+risk+')');
    el.classList.remove('risk-low','risk-medium','risk-high');
    el.classList.add(s>=7?'risk-high':s>=4?'risk-medium':'risk-low');
  }

  heartNames.forEach(name=>{
    document.querySelectorAll('input[name="'+name+'"]').forEach(el=>{
      el.addEventListener('change', updateHeart, { signal });
    });
  });
  document.addEventListener('ernote:refresh', updateHeart, { signal });
  updateHeart();

  return () => ac.abort();
}
