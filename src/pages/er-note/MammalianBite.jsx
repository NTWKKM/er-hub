import { useCallback, useRef, useState } from 'react';
import { ErNoteFrame, useErNote, Investigation, Treatment, Narrative, legacyRadioValue } from './ErNote.jsx';

function computeBiteScores(form) {
  const getVal = (name) => {
    const el = form && form.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : null;
  };
  const category = getVal('bite-category');
  const prior = getVal('rabies-prior');
  const animal = getVal('bite-animal');
  const wound = getVal('tet-wound');
  const doses = getVal('tet-history');

  let rabies = { plan: '— select animal, category, prior immunization —', copy: 'Rabies PEP: not determined', risk: 'low', short: '—' };
  if (animal && category && prior) {
    if (animal === 'Rat / rodent' || animal === 'Human') {
      rabies = { plan: `No rabies PEP indicated (${animal} — non-reservoir species)`, copy: `Rabies PEP: not indicated (${animal})`, risk: 'low', short: 'No PEP' };
    } else if (category.startsWith('I —')) {
      rabies = { plan: 'No PEP (Category I — intact skin only)', copy: 'Rabies PEP: not indicated (Cat I)', risk: 'low', short: 'No PEP' };
    } else if (prior === 'Previously vaccinated') {
      rabies = { plan: 'Vaccine days 0 + 3 only; NO RIG (previously vaccinated)', copy: 'Rabies PEP: vaccine days 0,3; no RIG (previously vaccinated)', risk: 'medium', short: 'Vax' };
    } else if (category.startsWith('III')) {
      rabies = { plan: 'RIG wound infiltration + IM remainder + vaccine (TRC-ID 2-2-2-0-2 days 0,3,7,28 or Essen IM days 0,3,7,14,28)', copy: 'Rabies PEP: RIG + vaccine (TRC-ID 2-2-2-0-2 or Essen IM)', risk: 'high', short: 'RIG+Vax' };
    } else {
      rabies = { plan: 'Vaccine (TRC-ID 2-2-2-0-2 or Essen IM); NO RIG (Cat II — give RIG if immunocompromised)', copy: 'Rabies PEP: vaccine (TRC-ID 2-2-2-0-2 or Essen IM); no RIG (Cat II unless immunocompromised)', risk: 'medium', short: 'Vax' };
    }
  }

  let tetanus = { plan: '— select wound type + history —', copy: 'Tetanus: not assessed', risk: 'low', short: '—' };
  // An older draft's history wording matches no option: keep it visible until the interval is re-selected.
  const legacyHistory = !doses ? legacyRadioValue(form, 'tet-history') : null;
  if (legacyHistory) {
    tetanus = { plan: `Review tetanus history: saved answer "${legacyHistory}" matches no current option — re-select the interval`, copy: `Tetanus prophylaxis: review history (saved earlier: ${legacyHistory})`, risk: 'medium', short: 'Review' };
  } else if (wound && doses) {
    const isDirty = wound === 'dirty / major';
    if (doses === '≥3 doses, last <5 yr') {
      tetanus = { plan: 'No Td/TIG needed', copy: 'Tetanus prophylaxis: No Td/TIG needed', risk: 'low', short: 'None' };
    } else if (doses === '≥3 doses, last 5–<10 yr') {
      tetanus = isDirty
        ? { plan: 'Td/Tdap booster only', copy: 'Tetanus prophylaxis: Td/Tdap booster only', risk: 'medium', short: 'Booster' }
        : { plan: 'No Td/TIG needed', copy: 'Tetanus prophylaxis: No Td/TIG needed', risk: 'low', short: 'None' };
    } else if (doses === '≥3 doses, last ≥10 yr') {
      tetanus = { plan: 'Td/Tdap booster only', copy: 'Tetanus prophylaxis: Td/Tdap booster only', risk: 'medium', short: 'Booster' };
    } else if (doses === '<3 doses or unknown') {
      tetanus = isDirty
        ? { plan: 'Td/Tdap + TIG 250 U IM', copy: 'Tetanus prophylaxis: Td/Tdap + TIG 250 U IM', risk: 'high', short: 'Td+TIG' }
        : { plan: 'Td/Tdap booster only', copy: 'Tetanus prophylaxis: Td/Tdap booster only', risk: 'medium', short: 'Booster' };
    } else {
      tetanus = { plan: 'Review tetanus history', copy: 'Tetanus prophylaxis: Review tetanus history', risk: 'low', short: '—' };
    }
  }

  const risks = [rabies.risk, tetanus.risk];
  const overall = risks.includes('high') ? 'high' : risks.includes('medium') ? 'medium' : 'low';
  return { rabies, tetanus, overall, catShort: category ? category.split(' ')[0] : '—' };
}

export default function MammalianBite() {
  const formRef = useRef(null);
  const [scores, setScores] = useState(() => computeBiteScores(null));
  const recompute = useCallback(() => setScores(computeBiteScores(formRef.current)), []);
  const note = useErNote('mammalian-bite', formRef, recompute);
  return (
    <ErNoteFrame template="mammalian-bite" title="Mammalian Bite — ER NOTE">
      
      <div className={`float-status risk-${scores.overall}`} id="bite-float-status">
        <div className="fs-label">Bite Risk</div>
        <div className="fs-risk" id="bite-fs-risk-text">{scores.overall.toUpperCase()}</div>
        <div className="fs-scores">
          <div className={`fs-score s-risk-${scores.rabies.risk}`} id="bite-fs-rabies">
            <span className="fs-score-name">Rabies</span>
            <span className="fs-score-val">{scores.rabies.short}</span>
          </div>
          <div className={`fs-score s-risk-${scores.tetanus.risk}`} id="bite-fs-tetanus">
            <span className="fs-score-name">Tetanus</span>
            <span className="fs-score-val">{scores.tetanus.short}</span>
          </div>
          <div className="fs-score" id="bite-fs-category">
            <span className="fs-score-name">WHO Cat</span>
            <span className="fs-score-val">{scores.catShort}</span>
          </div>
        </div>
      </div>
      <main className="main">
        <form id="er-form" ref={formRef} onChange={recompute} onSubmit={(e) => e.preventDefault()}>
          <div className="patient-strip">
            <label htmlFor="ernote-hn" className="visually-hidden">HN</label>
            {' '}
            <input type="text" id="ernote-hn" placeholder="HN" inputMode="numeric" autoComplete="off" />
            {' '}
            <span className="strip-label">ER Note — Mammalian Bite</span>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">1</span>
              สัตว์และสถานการณ์การถูกกัด (Animal & Bite Circumstances)
            </h2>
            <div className="field-note" style={{ marginBottom: "10px" }}>
              <strong>Thailand is rabies-endemic</strong>
              {' '}— provoked/unprovoked and healthy/sick animal distinctions are{' '}
              <em>not</em>
              {' '}used for PEP decisions. All mammalian bites from reservoir species are treated as potential rabies exposure.
            </div>
            <div className="field-row">
              <label>สัตว์ที่กัด (Animal)</label>
              <div className="btn-group" id="animal-group">
                <label className="btn-tile">
                  <input type="radio" name="bite-animal" value="Dog" />
                  <span className="tile-label">Dog</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-animal" value="Cat" />
                  <span className="tile-label">Cat</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-animal" value="Monkey" />
                  <span className="tile-label">Monkey</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-animal" value="Rat / rodent" />
                  <span className="tile-label">Rodent</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-animal" value="Human" />
                  <span className="tile-label">Human</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-animal" value="Other mammal" />
                  <span className="tile-label">Other</span>
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="bite-time">วันที่/เวลาที่ถูกกัด (Date / time of bite)</label>
              <input type="datetime-local" id="bite-time" />
            </div>
            <div className="field-row">
              <label>ตำแหน่งที่ถูกกัด (Location)</label>
              <div className="btn-group" id="location-group">
                <label className="btn-tile">
                  <input type="radio" name="bite-location" value="Head / neck / face" />
                  <span className="tile-label">Head / Neck / Face</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-location" value="Hand / finger" />
                  <span className="tile-label">Hand / Finger</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-location" value="Upper limb (non-hand)" />
                  <span className="tile-label">Upper limb</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-location" value="Lower limb" />
                  <span className="tile-label">Lower limb</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-location" value="Trunk / genitalia" />
                  <span className="tile-label">Trunk / Genitalia</span>
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>สถานะของสัตว์ (Animal status)</label>
              <div className="btn-group" id="status-group">
                <label className="btn-tile">
                  <input type="radio" name="bite-status" value="Available for observation" />
                  <span className="tile-label">Available for 10-day observation</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-status" value="Stray / unknown" />
                  <span className="tile-label">Stray / Unknown</span>
                  <span className="tile-sub">Treat as rabies exposure</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-status" value="Dead / unavailable" />
                  <span className="tile-label">Dead / Unavailable</span>
                  <span className="tile-sub">Treat as rabies exposure</span>
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>
                ถูกยั่ว? (Provoked?) —{' '}
                <em>for documentation only</em>
              </label>
              <div className="btn-group" id="provoked-group">
                <label className="btn-tile">
                  <input type="radio" name="bite-provoked" value="Yes" />
                  <span className="tile-label">Yes</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-provoked" value="No" />
                  <span className="tile-label">No</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="bite-provoked" value="Unknown" />
                  <span className="tile-label">Unknown</span>
                </label>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">2</span>
              Wound Assessment (WHO Category)
            </h2>
            <div className="field-row">
              <label>WHO Category</label>
              <div className="btn-group" id="category-group">
                <label className="btn-tile">
                  {' '}
                  <input type="radio" name="bite-category" value="I — licks on intact skin" />
                  <div className="wound-illust-pair">
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <rect x="5" y="10" width="90" height="6" rx="2" className="epidermis"></rect>
                        <rect x="5" y="16" width="90" height="10" className="dermis"></rect>
                        <rect x="5" y="26" width="90" height="18" className="subcutis"></rect>
                        <rect x="5" y="44" width="90" height="3" className="fascia"></rect>
                        <rect x="5" y="47" width="90" height="22" rx="2" className="muscle"></rect>
                        <ellipse cx="40" cy="8" rx="8" ry="3" fill="#7eb8e8" opacity="0.5"></ellipse>
                        <path d="M 35 10 Q 40 6 45 10" className="stroke-thin"></path>
                        <text x="50" y="5" className="label">saliva</text>
                        <text x="5" className="label" y="92">intact — no breach</text>
                      </svg>
                      <div className="illust-caption">Cross-section</div>
                    </div>
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <path d="M 10 25 L 20 15 L 80 15 L 90 25 L 90 60 L 80 70 L 20 70 L 10 60 Z" className="iso-skin"></path>
                        <path d="M 20 15 L 80 15 L 80 70 L 20 70 Z" className="iso-skin-shadow"></path>
                        <ellipse cx="50" cy="42" rx="14" ry="6" className="iso-saliva"></ellipse>
                        <text x="50" y="44" textAnchor="middle" fontSize="5" fill="#3a6a9a" fontFamily="var(--font-ui)">saliva</text>
                        <text x="5" className="label" y="92">surface — intact</text>
                      </svg>
                      <div className="illust-caption">Isometric</div>
                    </div>
                  </div>
                  <span className="tile-label">Cat I — Lick on intact skin</span>
                  {' '}
                </label>
                {' '}
                <label className="btn-tile">
                  {' '}
                  <input type="radio" name="bite-category" value="II — minor scratches/abrasions without bleeding" />
                  <div className="wound-illust-pair">
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <rect x="5" y="10" width="90" height="6" rx="2" className="epidermis"></rect>
                        <rect x="5" y="16" width="90" height="10" className="dermis"></rect>
                        <rect x="5" y="26" width="90" height="18" className="subcutis"></rect>
                        <rect x="5" y="44" width="90" height="3" className="fascia"></rect>
                        <rect x="5" y="47" width="90" height="22" rx="2" className="muscle"></rect>
                        <path d="M 25 10 L 28 18" className="stroke"></path>
                        <path d="M 40 10 L 43 18" className="stroke"></path>
                        <path d="M 55 10 L 58 18" className="stroke"></path>
                        <path d="M 70 10 L 73 18" className="stroke"></path>
                        <line x1="25" y1="10" x2="28" y2="16" stroke="#d84315" strokeWidth="0.8"></line>
                        <line x1="40" y1="10" x2="43" y2="16" stroke="#d84315" strokeWidth="0.8"></line>
                        <line x1="55" y1="10" x2="58" y2="16" stroke="#d84315" strokeWidth="0.8"></line>
                        <line x1="70" y1="10" x2="73" y2="16" stroke="#d84315" strokeWidth="0.8"></line>
                        <text x="5" className="label" y="92">abrasion — epidermis</text>
                      </svg>
                      <div className="illust-caption">Cross-section</div>
                    </div>
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <path d="M 10 25 L 20 15 L 80 15 L 90 25 L 90 60 L 80 70 L 20 70 L 10 60 Z" className="iso-skin"></path>
                        <path d="M 20 15 L 80 15 L 80 70 L 20 70 Z" className="iso-skin-shadow"></path>
                        <path d="M 30 30 L 35 50" className="iso-scratch"></path>
                        <path d="M 45 28 L 50 48" className="iso-scratch"></path>
                        <path d="M 60 32 L 65 52" className="iso-scratch"></path>
                        <text x="5" className="label" y="92">surface — scratches</text>
                      </svg>
                      <div className="illust-caption">Isometric</div>
                    </div>
                  </div>
                  <span className="tile-label">Cat II — Minor scratches / abrasions (no bleeding)</span>
                  {' '}
                </label>
                {' '}
                <label className="btn-tile">
                  {' '}
                  <input type="radio" name="bite-category" value="III — single or multiple transdermal bites / scratches; mucosa contaminated" />
                  <div className="wound-illust-pair">
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <rect x="5" y="10" width="90" height="6" rx="2" className="epidermis"></rect>
                        <rect x="5" y="16" width="90" height="10" className="dermis"></rect>
                        <rect x="5" y="26" width="90" height="18" className="subcutis"></rect>
                        <rect x="5" y="44" width="90" height="3" className="fascia"></rect>
                        <rect x="5" y="47" width="90" height="22" rx="2" className="muscle"></rect>
                        <path d="M 25 10 L 23 16 L 25 26 L 23 44 L 25 52" className="stroke" strokeWidth="1.8"></path>
                        <path d="M 28 10 L 30 16 L 28 26 L 30 44 L 28 52" className="stroke" strokeWidth="1.8"></path>
                        <rect x="23" y="10" width="7" height="42" className="blood"></rect>
                        <path d="M 55 10 L 52 16 L 55 26 L 52 44 L 55 55" className="stroke" strokeWidth="1.8"></path>
                        <path d="M 62 10 L 65 16 L 62 26 L 65 44 L 62 55" className="stroke" strokeWidth="1.8"></path>
                        <rect x="52" y="10" width="13" height="45" className="blood"></rect>
                        <path d="M 80 10 L 78 16 L 80 26 L 78 40" className="stroke" strokeWidth="1.5"></path>
                        <path d="M 85 10 L 87 16 L 85 26 L 87 40" className="stroke" strokeWidth="1.5"></path>
                        <rect x="78" y="10" width="9" height="30" className="blood"></rect>
                        <text x="5" className="label" y="92">transdermal — through</text>
                      </svg>
                      <div className="illust-caption">Cross-section</div>
                    </div>
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <path d="M 10 25 L 20 15 L 80 15 L 90 25 L 90 60 L 80 70 L 20 70 L 10 60 Z" className="iso-skin"></path>
                        <path d="M 20 15 L 80 15 L 80 70 L 20 70 Z" className="iso-skin-shadow"></path>
                        <ellipse cx="35" cy="40" rx="6" ry="4" className="iso-wound"></ellipse>
                        <ellipse cx="35" cy="40" rx="6" ry="4" className="iso-wound-edge"></ellipse>
                        <ellipse cx="58" cy="38" rx="8" ry="5" className="iso-wound"></ellipse>
                        <ellipse cx="58" cy="38" rx="8" ry="5" className="iso-wound-edge"></ellipse>
                        <ellipse cx="75" cy="42" rx="4" ry="3" className="iso-wound"></ellipse>
                        <ellipse cx="75" cy="42" rx="4" ry="3" className="iso-wound-edge"></ellipse>
                        <text x="5" className="label" y="92">surface — bite wounds</text>
                      </svg>
                      <div className="illust-caption">Isometric</div>
                    </div>
                  </div>
                  <span className="tile-label">Cat III — Transdermal bite / mucosa contact</span>
                  {' '}
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Wound characteristics</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="wound-puncture" />
                  {' '}Puncture
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="wound-laceration" />
                  {' '}Laceration
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="wound-crush" />
                  {' '}Crush / avulsion
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="wound-contaminated" />
                  {' '}Contaminated
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="wound-deep" />
                  {' '}Deep / through fascia
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="wound-hand" />
                  {' '}Hand / face / genitalia
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="bite-irrigate">Irrigation</label>
              <input type="text" id="bite-irrigate" defaultValue="Normal saline, ≥15 min" />
            </div>
            <div className="field-row">
              <label htmlFor="bite-wound-care">Other wound care</label>
              <input type="text" id="bite-wound-care" placeholder="debridement, leave punctures open, delayed closure" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">3</span>
              Rabies PEP Regimen Selector
            </h2>
            <div className="field-note">
              <strong>Endemic logic:</strong>
              {' '}Since Thailand is rabies-endemic, provoked/unprovoked and healthy/sick animal status are NOT used to determine PEP. For reservoir species (dog, cat, monkey, other mammal), Category II/III exposure always requires PEP. Rodent and human bites do not require rabies PEP.
            </div>
            <div className="field-row">
              <label>Prior rabies immunization</label>
              <div className="btn-group" id="prior-group">
                <label className="btn-tile">
                  <input type="radio" name="rabies-prior" value="Naive" />
                  <span className="tile-label">Naive (no prior vaccine)</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="rabies-prior" value="Previously vaccinated" />
                  <span className="tile-label">Previously vaccinated (documented)</span>
                </label>
              </div>
            </div>
            <div className="score-box score-line" id="rabies-line" data-copy={scores.rabies.copy}>
              Rabies PEP plan:{' '}
              <span id="rabies-plan">{scores.rabies.plan}</span>
            </div>
            <div className="field-row">
              <label>RIG details (if indicated)</label>
              <div className="inline-row">
                <div className="field-row">
                  <label htmlFor="rig-product">Product</label>
                  <select id="rig-product">
                    <option value="">— select —</option>
                    <option>Human rabies immunoglobulin (HRIG)</option>
                    <option>Equine rabies immunoglobulin (ERIG)</option>
                    <option>None — previously vaccinated or not indicated</option>
                  </select>
                </div>
                <div className="field-row">
                  <label htmlFor="rig-dose">Dose (IU/kg)</label>
                  <input type="text" id="rig-dose" placeholder="HRIG 20 IU/kg or ERIG 40 IU/kg" />
                </div>
                <div className="field-row">
                  <label htmlFor="rig-route">Infiltration</label>
                  <input type="text" id="rig-route" placeholder="wound + IM; remainder IM distant from vaccine" />
                </div>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="rabies-vax-schedule">Vaccine schedule</label>
              <input type="text" id="rabies-vax-schedule" placeholder="Essen regimen days 0,3,7,14,28 (naive) or days 0,3 (prev. vaccinated)" />
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">4</span>
              Tetanus Prophylaxis (CDC 2024)
            </h2>
            <div className="field-row">
              <label>Wound type</label>
              <div className="btn-group" id="tet-wound-group">
                <label className="btn-tile">
                  {' '}
                  <input type="radio" name="tet-wound" value="clean minor" />
                  <div className="wound-illust-pair">
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <rect x="5" y="10" width="90" height="6" rx="2" className="epidermis"></rect>
                        <rect x="5" y="16" width="90" height="10" className="dermis"></rect>
                        <rect x="5" y="26" width="90" height="18" className="subcutis"></rect>
                        <rect x="5" y="44" width="90" height="3" className="fascia"></rect>
                        <rect x="5" y="47" width="90" height="22" rx="2" className="muscle"></rect>
                        <path d="M 42 10 L 44 16" className="stroke" strokeWidth="1.5"></path>
                        <path d="M 48 10 L 50 16" className="stroke" strokeWidth="1.5"></path>
                        <line x1="42" y1="10" x2="50" y2="10" className="stroke" strokeWidth="1.5"></line>
                        <text x="5" className="label" y="92">superficial — epidermis</text>
                      </svg>
                      <div className="illust-caption">Cross-section</div>
                    </div>
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <path d="M 10 25 L 20 15 L 80 15 L 90 25 L 90 60 L 80 70 L 20 70 L 10 60 Z" className="iso-skin"></path>
                        <path d="M 20 15 L 80 15 L 80 70 L 20 70 Z" className="iso-skin-shadow"></path>
                        <path d="M 45 38 L 55 42" className="iso-scratch" strokeWidth="0.8"></path>
                        <text x="5" className="label" y="92">surface — minor cut</text>
                      </svg>
                      <div className="illust-caption">Isometric</div>
                    </div>
                  </div>
                  <span className="tile-label">Clean minor (intact/superficial scratch only)</span>
                  {' '}
                  <span className="tile-sub">Superficial, ≤1cm, no contamination (transdermal bites = Dirty)</span>
                  {' '}
                </label>
                {' '}
                <label className="btn-tile">
                  {' '}
                  <input type="radio" name="tet-wound" value="dirty / major" />
                  <div className="wound-illust-pair">
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <rect x="5" y="10" width="90" height="6" rx="2" className="epidermis"></rect>
                        <rect x="5" y="16" width="90" height="10" className="dermis"></rect>
                        <rect x="5" y="26" width="90" height="18" className="subcutis"></rect>
                        <rect x="5" y="44" width="90" height="3" className="fascia"></rect>
                        <rect x="5" y="47" width="90" height="22" rx="2" className="muscle"></rect>
                        <path d="M 30 10 L 27 16 L 33 26 L 25 36 L 32 44 L 28 52" className="stroke" strokeWidth="1.8"></path>
                        <path d="M 50 10 L 53 16 L 47 26 L 55 36 L 48 44 L 52 52" className="stroke" strokeWidth="1.8"></path>
                        <rect x="27" y="10" width="28" height="42" className="blood"></rect>
                        <circle cx="35" cy="30" r="1.2" fill="#4a4a4a"></circle>
                        <circle cx="45" cy="35" r="1" fill="#4a4a4a"></circle>
                        <circle cx="38" cy="22" r="0.8" fill="#4a4a4a"></circle>
                        <circle cx="48" cy="28" r="1" fill="#4a4a4a"></circle>
                        <ellipse cx="40" cy="40" rx="6" ry="3" fill="#6b5b4a" opacity="0.4"></ellipse>
                        <text x="5" className="label" y="92">deep + contaminated</text>
                      </svg>
                      <div className="illust-caption">Cross-section</div>
                    </div>
                    <div className="wound-illust">
                      <svg aria-hidden="true" focusable="false" viewBox="0 0 100 95">
                        <path d="M 10 25 L 20 15 L 80 15 L 90 25 L 90 60 L 80 70 L 20 70 L 10 60 Z" className="iso-skin"></path>
                        <path d="M 20 15 L 80 15 L 80 70 L 20 70 Z" className="iso-skin-shadow"></path>
                        <ellipse cx="50" cy="42" rx="18" ry="10" className="iso-wound"></ellipse>
                        <ellipse cx="50" cy="42" rx="18" ry="10" className="iso-wound-edge"></ellipse>
                        <circle cx="42" cy="38" r="1.2" fill="#4a4a4a"></circle>
                        <circle cx="55" cy="44" r="1" fill="#4a4a4a"></circle>
                        <circle cx="48" cy="46" r="0.8" fill="#4a4a4a"></circle>
                        <ellipse cx="50" cy="42" rx="8" ry="4" fill="#6b5b4a" opacity="0.3"></ellipse>
                        <text x="5" className="label" y="92">surface — deep wound</text>
                      </svg>
                      <div className="illust-caption">Isometric</div>
                    </div>
                  </div>
                  <span className="tile-label">Dirty / Major / Bite wound</span>
                  {' '}
                  <span className="tile-sub">{"Deep, contaminated, necrotic tissue, >6h old"}</span>
                  {' '}
                </label>
              </div>
            </div>
            <div className="field-row">
              <label>Immunization history</label>
              <div className="btn-group" id="tet-history-group">
                <label className="btn-tile">
                  <input type="radio" name="tet-history" value="≥3 doses, last <5 yr" />
                  <span className="tile-label">{"≥3 doses, last <5 yr"}</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="tet-history" value="≥3 doses, last 5–<10 yr" />
                  <span className="tile-label">{"≥3 doses, last 5–<10 yr"}</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="tet-history" value="≥3 doses, last ≥10 yr" />
                  <span className="tile-label">{"≥3 doses, last ≥10 yr"}</span>
                </label>
                {' '}
                <label className="btn-tile">
                  <input type="radio" name="tet-history" value="<3 doses or unknown" />
                  <span className="tile-label">{"<3 doses / Unknown"}</span>
                </label>
              </div>
            </div>
            <div className="score-box score-line" id="tet-line" data-copy={scores.tetanus.copy}>
              Tetanus prophylaxis:{' '}
              <span id="tet-plan">{scores.tetanus.plan}</span>
            </div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">5</span>
              HPI, PMH, allergies, PE
            </h2>
            <div id="narr-container-mammalian-bite"><Narrative template="mammalian-bite" /></div>
          </div>
          <div className="card">
            <h2 className="section-title">
              <span className="num">6</span>
              Investigations & Treatment
            </h2>
            <div id="ix-container-mammalian-bite"><Investigation template="mammalian-bite" /></div>
            <div id="tx-container-mammalian-bite"><Treatment template="mammalian-bite" /></div>
            <div className="field-row">
              <label>Indications for prophylactic antibiotics</label>
              <div className="checkbox-group">
                <label>
                  <input type="checkbox" id="abx-hand" />
                  {' '}Hand / face / genitalia
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abx-deep" />
                  {' '}Deep puncture / crush
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abx-immuno" />
                  {' '}Immunocompromise
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abx-delay" />
                  {' '}{"Presentation >8–12 hr"}
                </label>
                {' '}
                <label>
                  <input type="checkbox" id="abx-none" />
                  {' '}None — superficial, early, low-risk
                </label>
              </div>
            </div>
            <div className="field-row">
              <label htmlFor="bite-abx">Antibiotic regimen</label>
              <select id="bite-abx">
                <option value="">— select —</option>
                <option>Amoxicillin-clavulanate 875/125 mg PO q12h x 5 days</option>
                <option>Amoxicillin-clavulanate IV / inpatient (severe)</option>
                <option>Metronidazole + doxycycline / moxifloxacin (PCN allergy)</option>
                <option>Not indicated</option>
              </select>
            </div>
            <div className="field-row">
              <label htmlFor="bite-disp">Disposition</label>
              <select id="bite-disp">
                <option value="">— select —</option>
                <option>Discharge with wound care + PEP advice</option>
                <option>Observation / infection risk</option>
                <option>Admit for IV antibiotics</option>
              </select>
            </div>
            <div className="field-row">
              <label htmlFor="bite-followup">Follow-up / public-health notification</label>
              <input type="text" id="bite-followup" />
            </div>
          </div>
        </form>
      </main>
      <div className="action-bar">
        <button type="button" className="btn btn-secondary" id="copy-btn" onClick={note.copyNote}>Copy Note</button>
        {' '}
        <button type="button" className="btn btn-danger" onClick={note.clearNote}>Clear</button>
        {' '}
        <button type="button" className="btn btn-primary" onClick={note.printNote}>Print</button>
      </div>
      <footer className="footer">Maharat Nakhon Ratchasima Hospital · Emergency Department</footer>
      {' '}
      {' '}
    </ErNoteFrame>
  );
}
