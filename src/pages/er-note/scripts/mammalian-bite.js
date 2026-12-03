// Mammalian Bite template calculators, run on the rendered form (was the page's inline script).
// Listeners carry the page's AbortSignal, so they go when the page unmounts.

export function mount() {
  const ac = new AbortController();
  const { signal } = ac;

  function getRadioVal(name){
    const el = document.querySelector('input[name="'+name+'"]:checked');
    return el ? el.value : null;
  }

  /* ---- Float status box ----
   * Mirrors sepsis float-status pattern but for categorical bite risk.
   * Rabies: No PEP = low, Vaccine only = medium, RIG+Vaccine = high
   * Tetanus: None = low, Booster = medium, Td+TIG = high
   * Overall = highest of the two
   */
  // Set by updateRabies() and updateTetanus(); the box never parses the plan text ("NO RIG" contains "RIG").
  let rabiesStatus = { risk: 'low', short: '—' };
  let tetanusStatus = { risk: 'low', short: '—' };

  function updateBiteFloatStatus(){
    const category = getRadioVal('bite-category');
    document.getElementById('bite-fs-category').querySelector('.fs-score-val').textContent = category ? category.split(' ')[0] : '—';

    function setRow(id, status){
      const el = document.getElementById(id);
      el.querySelector('.fs-score-val').textContent = status.short;
      el.classList.remove('s-risk-low','s-risk-low-medium','s-risk-medium','s-risk-high');
      el.classList.add('s-risk-' + status.risk);
    }
    setRow('bite-fs-rabies', rabiesStatus);
    setRow('bite-fs-tetanus', tetanusStatus);

    // Overall = highest
    const risks = [rabiesStatus.risk, tetanusStatus.risk];
    const overall = risks.includes('high') ? 'high' : risks.includes('medium') ? 'medium' : 'low';
    const box = document.getElementById('bite-float-status');
    document.getElementById('bite-fs-risk-text').textContent = overall.toUpperCase();
    box.classList.remove('risk-low','risk-medium','risk-high');
    box.classList.add('risk-' + overall);
  }

  /* ---- Rabies PEP logic (Thailand endemic) ----
   * Thailand is rabies-endemic. We do NOT use provoked/healthy-animal criteria.
   * Reservoir species: Dog, Cat, Monkey, Other mammal
   * Non-reservoir: Rat/rodent, Human (no PEP needed)
   *
   * Decision tree:
   * 1. Non-reservoir species → No PEP
   * 2. Category I → No PEP (lick on intact skin)
   * 3. Category II + reservoir → Vaccine (no RIG)
   * 4. Category III + reservoir → RIG + Vaccine
   * 5. Animal available for observation + Category I/II → may defer, but in endemic
   *    practice we still recommend PEP for Cat II/III (observation is supplementary)
   *
   * Prior vaccination:
   * - Previously vaccinated → Vaccine d0,d3 only, NO RIG
   * - Naive → Full regimen + RIG if Cat III
   */
  function updateRabies(){
    const category = getRadioVal('bite-category');
    const prior = getRadioVal('rabies-prior');
    const animal = getRadioVal('bite-animal');

    function show(plan, copy, risk, short){
      document.getElementById('rabies-plan').textContent = plan;
      document.getElementById('rabies-line').setAttribute('data-copy', 'Rabies PEP: ' + copy);
      rabiesStatus = { risk: risk, short: short };
      updateBiteFloatStatus();
    }

    if (!animal || !category || !prior)
      return show('— select animal, category, prior immunization —', 'not determined', 'low', '—');
    // Non-reservoir species — no rabies PEP
    if (animal === 'Rat / rodent' || animal === 'Human')
      return show('No rabies PEP indicated (' + animal + ' — non-reservoir species)', 'not indicated (' + animal + ')', 'low', 'No PEP');
    // Category I — lick on intact skin, no PEP
    if (category.startsWith('I —'))
      return show('No PEP (Category I — intact skin only)', 'not indicated (Cat I)', 'low', 'No PEP');

    // Reservoir species + Cat II/III
    const isIII = category.startsWith('III');
    if (prior === 'Previously vaccinated')
      return show('Vaccine days 0 + 3 only; NO RIG (previously vaccinated)', 'vaccine days 0,3; no RIG (previously vaccinated)', 'medium', 'Vax');
    if (isIII)
      return show('RIG wound infiltration + vaccine Essen days 0,3,7,14,28', 'RIG wound infiltration + vaccine days 0,3,7,14,28', 'high', 'RIG+Vax');
    return show('Vaccine Essen days 0,3,7,14,28; NO RIG (Cat II)', 'vaccine days 0,3,7,14,28; no RIG (Cat II)', 'medium', 'Vax');
  }

  function updateTetanus(){
    const wound = getRadioVal('tet-wound');
    const doses = getRadioVal('tet-history');

    function show(plan, copy, risk, short){
      document.getElementById('tet-plan').textContent = plan;
      document.getElementById('tet-line').setAttribute('data-copy', copy);
      tetanusStatus = { risk: risk, short: short };
      updateBiteFloatStatus();
    }
    const prophylaxis = (plan, risk, short) => show(plan, 'Tetanus prophylaxis: ' + plan, risk, short);

    if (!wound || !doses) return show('— select wound type + history —', 'Tetanus: not assessed', 'low', '—');
    const isDirty = wound === 'dirty / major';
    // CDC 2024 ACIP: ≥3 doses → Tdap/Td booster only, NO TIG, regardless of wound type
    if (doses.includes('last ≤10 yr')) return prophylaxis('No Td/TIG needed', 'low', 'None');
    if (doses.includes('<3 doses or unknown') && isDirty) return prophylaxis('Td/Tdap + TIG 250 U IM', 'high', 'Td+TIG');
    if (doses.includes('last >10 yr') || doses.includes('<3 doses or unknown') || isDirty)
      return prophylaxis('Td/Tdap booster only', 'medium', 'Booster');
    return prophylaxis('Review tetanus history', 'low', '—');
  }

  document.querySelectorAll('input[name="bite-animal"], input[name="bite-category"], input[name="rabies-prior"], input[name="bite-status"]').forEach(function(el){
    el.addEventListener('change', updateRabies, { signal });
  });
  document.querySelectorAll('input[name="tet-wound"], input[name="tet-history"]').forEach(function(el){
    el.addEventListener('change', updateTetanus, { signal });
  });
  document.addEventListener('ernote:refresh', () => { updateRabies(); updateTetanus(); }, { signal });
  updateRabies();
  updateTetanus();

  return () => ac.abort();
}
