// ER NOTE section presets: investigation, treatment and narrative (HPI / PMH / Allergies / PE) per template.

export const INVESTIGATION_PRESETS = {
  'general-er-note': {
    labs: ['CBC','BUN/Cr/Electrolyte','LFT','UA','Ca','Mg','PO4'],
    imaging: ['CXR','ECG']
  },
  'sepsis': {
    labs: ['CBC','BUN/Cr/Electrolyte','LFT','Lactate','H/C x 2','Urine C/S','UA','Coag','Ca','Mg','PO4'],
    imaging: ['CXR','ECG']
  },
  'chest-pain': {
    labs: ['Troponin','CBC','BUN/Cr/Electrolyte','Coag','Ca','Mg','PO4'],
    imaging: ['ECG','CXR']
  },
  'abdominal-pain': {
    labs: ['CBC','BUN/Cr/Electrolyte','LFT','Lipase','Amylase','UA','β-hCG','Ca','Mg','PO4'],
    imaging: ['US abdomen','CT abdomen','AAS']
  },
  'trauma': {
    labs: ['CBC','Coag','Type & screen','VBG/ABG','Ca','Mg','PO4'],
    imaging: ['FAST US','CXR','Pelvis X-ray','CT (specify)']
  },
  'mammalian-bite': {
    labs: ['CBC','Ca','Mg','PO4'],
    imaging: []
  },
  'eye-injury': {
    labs: [],
    imaging: []
  }
};

export const TREATMENT_PRESETS = {
  'general-er-note': {
    checks: ['Analgesia','Antiemetic','IV fluid','O2 therapy','Wound care','Splint/Immobilize'],
    freeText: true
  },
  'sepsis': {
    checks: [],
    freeText: false  // sepsis already has ABx/fluid/vasopressor fields
  },
  'chest-pain': {
    checks: ['Aspirin given','Nitrate given','Anticoagulation started','O2 if hypoxic','Beta-blocker','High-intensity statin'],
    freeText: true
  },
  'abdominal-pain': {
    checks: ['Analgesia','Antiemetic','NPO','IV fluid','Surgical consult'],
    freeText: true
  },
  'trauma': {
    checks: ['IV fluid/blood product','Tetanus given','Analgesia','Splint/Immobilize','Wound care'],
    freeText: true
  },
  'mammalian-bite': {
    checks: [],  // already has Rabies PEP + Tetanus fields
    freeText: true
  },
  'eye-injury': {
    checks: ['Topical antibiotic','Cycloplegic','Eye shield','Irrigation (chemical)'],
    freeText: true
  }
};

export const NARRATIVE_PRESETS = {
  'general-er-note': {
    hpi: { title: 'HPI', placeholder: 'OPQRST / SAMPLE…', checkboxes: [], freeText: true, autoFocus: false },
    pmh: { title: 'PMH', placeholder: 'ระบุโรคประจำตัว…', checkboxes: [], freeText: true, autoFocus: false },
    allergies: { title: 'Allergies', placeholder: 'ระบุ allergy…', checkboxes: ['NKDA', 'Unknown'], freeText: true, autoFocus: false },
    pe: { title: 'PE', placeholder: 'ระบุ physical exam…', checkboxes: [], freeText: true, autoFocus: false }
  },
  'sepsis': {
    // HPI focuses on infection onset and progression
    hpi: {
      title: 'HPI — Infection Onset & Progression',
      placeholder: 'Onset / progression: when did symptoms start, how did they evolve, triggers…',
      checkboxes: ['Community-acquired', 'Healthcare-associated', 'Nosocomial'],
      freeText: true, autoFocus: true
    },
    // PMH adds sepsis-relevant risk factors
    pmh: {
      title: 'PMH & Risk Factors',
      placeholder: 'ระบุโรคประจำตัว + risk factors…',
      checkboxes: ['DM', 'CKD', 'Malignancy', 'Steroid/immunosuppressant', 'None'],
      freeText: true, autoFocus: false
    },
    allergies: {
      title: 'Allergies & Drug Intolerances',
      placeholder: 'ระบุ allergy รวมถึง drug intolerances…',
      checkboxes: ['NKDA', 'Unknown', 'Penicillin allergy (verify)'],
      freeText: true, autoFocus: false
    },
    pe: {
      title: 'PE — Systemic & Focused',
      placeholder: 'Vital signs, general appearance, focused exam…',
      checkboxes: ['Alert', 'Confused / AVPU', 'Febrile', 'Hypothermic', 'Tachycardic', 'Hypotensive'],
      freeText: true, autoFocus: false
    }
  },
  'mammalian-bite': {
    // HPI focuses on animal exposure and bite circumstances
    hpi: {
      title: 'HPI — Animal Exposure & Bite Circumstances',
      placeholder: 'Animal type, provocation, date/time, location on body…',
      checkboxes: [],   // Provoked/Unprovoked/Unknown already captured by #provoked-group in Section 1
      freeText: true, autoFocus: true
    },
    pmh: {
      title: 'PMH & Immune Status',   // was: 'PMH & Tetanus History' — tetanus covered by Section 4
      placeholder: 'ระบุโรคประจำตัว + tetanus history…',
      checkboxes: ['Immunocompetent', 'Immunocompromised', 'Splenectomy', 'CKD/Dialysis'],
      freeText: true, autoFocus: false
    },
    allergies: {
      title: 'Allergies',
      placeholder: 'ระบุ allergy (especially antibiotics planned for prophylaxis)…',
      checkboxes: ['NKDA', 'Unknown', 'Penicillin allergy'],
      freeText: true, autoFocus: false
    },
    pe: {
      title: 'PE — Wound & Systemic',
      placeholder: 'Wound description, neurovascular status, regional lymph nodes…',
      checkboxes: ['Wound irrigated ≥15 min', 'Neurovascular intact', 'Lymphadenopathy', 'No signs of infection'],
      freeText: true, autoFocus: false
    }
  },
  'chest-pain': {
    hpi: { title: 'HPI — Chest Pain Onset', placeholder: 'Onset, character, radiation, severity, provocative factors…', checkboxes: ['Cardiac risk factors: DM', 'Cardiac risk factors: HTN', 'Cardiac risk factors: smoking', 'Cardiac risk factors: family history', 'Recent chest trauma'], freeText: true, autoFocus: true },
    pmh: { title: 'PMH & Cardiac History', placeholder: 'ระบุโรคประจำตัว + cardiac history…', checkboxes: ['CAD/ACS history', 'Prior PCI/CABG', 'HF', 'Arrhythmia', 'None'], freeText: true, autoFocus: false },
    allergies: { title: 'Allergies', placeholder: 'ระบุ allergy…', checkboxes: ['NKDA', 'Unknown', 'Aspirin allergy', 'Heparin-induced thrombocytopenia'], freeText: true, autoFocus: false },
    pe: { title: 'PE — Cardiovascular & Pulmonary', placeholder: 'Vitals, cardiovascular exam, lung fields…', checkboxes: ['Regular rhythm', 'Murmur present', 'Clear lung fields', 'No leg swelling'], freeText: true, autoFocus: false }
  },
  'abdominal-pain': {
    hpi: { title: 'HPI — Abdominal Pain', placeholder: 'Onset, location, migration, character, severity, aggravating/relieving factors…', checkboxes: ['Nausea/vomiting', 'Diarrhea', 'Constipation', 'Bloating', 'Recent dietary change'], freeText: true, autoFocus: true },
    pmh: { title: 'PMH & Surgical History', placeholder: 'ระบุโรคประจำตัว + surgical history…', checkboxes: ['Prior abdominal surgery', 'IBD', 'Gallbladder disease', 'Hernia'], freeText: true, autoFocus: false },
    allergies: { title: 'Allergies', placeholder: 'ระบุ allergy…', checkboxes: ['NKDA', 'Unknown'], freeText: true, autoFocus: false },
    pe: { title: 'PE — Abdomen & Systemic', placeholder: 'Inspection, palpation, auscultation, rebound/guarding, masses…', checkboxes: ['Soft, non-tender', 'Guarding', 'Rebound tenderness', 'Mass palpable', 'Normal bowel sounds'], freeText: true, autoFocus: false }
  },
  'trauma': {
    hpi: { title: 'HPI — Mechanism of Injury', placeholder: 'RTA details, fall height, assault weapon, time of injury…', checkboxes: ['Loss of consciousness', 'Seizure at scene', 'Amnesia'], freeText: true, autoFocus: true },
    pmh: { title: 'PMH & Medications', placeholder: 'ระบุโรคประจำตัว + medications that affect bleeding/clotting…', checkboxes: ['Anticoagulant/antiplatelet', 'Bleeding disorder'], freeText: true, autoFocus: false },
    allergies: { title: 'Allergies', placeholder: 'ระบุ allergy…', checkboxes: ['NKDA', 'Unknown'], freeText: true, autoFocus: false },
    pe: { title: 'PE — Primary & Secondary Survey Findings', placeholder: 'xABCDE findings, injuries identified…', checkboxes: ['GCS 15', 'Pupils equal and reactive', 'No midline neck tenderness', 'No chest tenderness', 'No abdominal tenderness', 'No pelvic instability'], freeText: true, autoFocus: false }
  },
  'eye-injury': {
    hpi: { title: 'HPI — Eye Injury', placeholder: 'Mechanism, time, symptoms (pain, vision change, foreign body sensation)…', checkboxes: ['Chemical exposure', 'Thermal injury', 'Blunt trauma', 'Penetrating injury suspected'], freeText: true, autoFocus: true },
    pmh: { title: 'PMH & Ophthalmologic History', placeholder: 'ระบุโรคประจำตัว + eye surgery/history…', checkboxes: ['Contact lens wearer', 'Prior eye surgery', 'Glaucoma', 'None'], freeText: true, autoFocus: false },
    allergies: { title: 'Allergies', placeholder: 'ระบุ allergy (especially topical agents)…', checkboxes: ['NKDA', 'Unknown'], freeText: true, autoFocus: false },
    pe: { title: 'PE — Eye Exam', placeholder: 'Visual acuity, pupil, slit-lamp findings, IOP if measured…', checkboxes: ['Visual acuity documented', 'Pupil round reactive', 'No afferent pupillary defect', 'Cornea clear', 'No hyphema'], freeText: true, autoFocus: false }
  }
};

