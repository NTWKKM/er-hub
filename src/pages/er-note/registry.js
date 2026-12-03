/*
 * ER NOTE draft storage, schema v2 (multi-patient drafts). Same keys as the static pages,
 * so drafts saved before the React rewrite still open.
 * Registry:  localStorage["ernote-registry"] = { version:2, drafts:[…] }
 * Per-draft: localStorage["ernote-draft-<template>-<id>"] = { …fields… }
 * Migration: old key "ernote-draft-<template>" → wrapped into the registry
 */

export const REGISTRY_KEY = 'ernote-registry';
export const DRAFT_PREFIX = 'ernote-draft-';
const SCHEMA_VERSION = 2;
// Drafts hold the HN (patient identifier). Anything idle for > 24 h is purged, so identifiers
// do not persist on shared ED workstations.
export const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
const DRAFT_FUTURE_SKEW_MS = 5 * 60 * 1000;

// CC field per template, shown on the sidebar card. type: 'input' | 'textarea' | 'select' | 'radio'
export const CC_FIELDS = {
  'general-er-note': { type: 'input', id: 'cc-text' },
  sepsis: { type: 'textarea', id: 'narr-sepsis-hpi-free' },
  trauma: { type: 'select', id: 'trauma-mech' },
  'chest-pain': { type: 'input', id: 'chest-onset' },
  'abdominal-pain': { type: 'input', id: 'abdo-onset' },
  'mammalian-bite': { type: 'input', id: 'narr-mammalian-bite-hpi-free' },
  'eye-injury': { type: 'radio', id: 'eye-mech' },
  index: null,
};

export const TEMPLATE_LABELS = {
  'general-er-note': 'General', sepsis: 'Sepsis', trauma: 'Trauma', 'mammalian-bite': 'Bite',
  'chest-pain': 'Chest Pain', 'abdominal-pain': 'Abdo Pain', 'eye-injury': 'Eye',
};

export function loadRegistry() {
  try {
    const r = JSON.parse(localStorage.getItem(REGISTRY_KEY) || '{}');
    if (r.version === SCHEMA_VERSION && Array.isArray(r.drafts)) return r;
  } catch { /* corrupt registry: start over */ }
  return { version: SCHEMA_VERSION, drafts: [] };
}

export function saveRegistry(reg) {
  try { localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg)); } catch { /* storage full or off */ }
}

export function genId() {
  return 'd_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

export function draftKey(template, id) {
  return DRAFT_PREFIX + template + '-' + id;
}

/** v1 (one draft per template) → registry. A v1 draft without a reliable edit time is discarded. */
export function migrateV1() {
  try {
    const reg = loadRegistry();
    const oldKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || key.indexOf(DRAFT_PREFIX) !== 0) continue;
      const rest = key.slice(DRAFT_PREFIX.length);
      if (/-d_[a-z0-9_]+$/.test(rest)) continue; // already v2
      oldKeys.push({ key, template: rest });
    }
    if (!oldKeys.length) return;
    oldKeys.forEach((entry) => {
      try {
        const data = JSON.parse(localStorage.getItem(entry.key) || '{}');
        const editedAt = Number(data && (data.updatedAt || data.savedAt));
        if (!(Number.isFinite(editedAt) && editedAt > 0)) { localStorage.removeItem(entry.key); return; }
        const id = genId();
        const ccInfo = CC_FIELDS[entry.template];
        const cc = ccInfo && data[ccInfo.id] ? String(data[ccInfo.id]).slice(0, 80) : '';
        reg.drafts.push({ id, template: entry.template, hn: data['ernote-hn'] || '', cc, updatedAt: editedAt });
        localStorage.setItem(draftKey(entry.template, id), JSON.stringify(data));
        localStorage.removeItem(entry.key);
      } catch { /* skip an unreadable draft */ }
    });
    saveRegistry(reg);
  } catch { /* storage unavailable */ }
}

// A timestamp slightly later than `now` is a draft another tab wrote after this purge took its
// clock reading: keep it. One far in the future would never expire, so it is purged.
function isLiveDraft(d, now) {
  const age = now - (Number(d.updatedAt) || 0);
  return age > -DRAFT_FUTURE_SKEW_MS && age < DRAFT_TTL_MS;
}

function liveDraftKeys(reg, now) {
  const keys = {};
  reg.drafts.forEach((d) => { if (isLiveDraft(d, now)) keys[draftKey(d.template, d.id)] = true; });
  return keys;
}

/**
 * Purge expired and orphaned drafts. Another tab may write meanwhile and localStorage has no
 * lock, so the registry is re-read before each destructive step.
 * @returns {number} drafts and content keys removed
 */
export function purgeExpiredDrafts(now = Date.now()) {
  try {
    const live = liveDraftKeys(loadRegistry(), now);
    const stale = [];
    for (let j = 0; j < localStorage.length; j++) {
      const key = localStorage.key(j);
      if (!key || key.indexOf(DRAFT_PREFIX) !== 0) continue;
      if (!/-d_[a-z0-9_]+$/.test(key.slice(DRAFT_PREFIX.length))) continue; // v1 keys: migrated first
      if (!live[key]) stale.push(key);
    }
    let removed = 0;
    if (stale.length) {
      const liveNow = liveDraftKeys(loadRegistry(), now);
      stale.forEach((k) => { if (!liveNow[k]) { localStorage.removeItem(k); removed++; } });
    }
    const latest = loadRegistry();
    const kept = latest.drafts.filter((d) => isLiveDraft(d, now));
    const dropped = latest.drafts.length - kept.length;
    if (dropped > 0) { latest.drafts = kept; saveRegistry(latest); }
    return dropped + removed;
  } catch { return 0; }
}

export function createDraft(template, id) {
  const reg = loadRegistry();
  reg.drafts.push({ id, template, hn: '', cc: '', updatedAt: Date.now() });
  saveRegistry(reg);
  try { localStorage.setItem(draftKey(template, id), '{}'); } catch { /* storage full */ }
}

export function updateDraftMeta(template, id, hn, cc) {
  const reg = loadRegistry();
  const entry = reg.drafts.find((d) => d.id === id && d.template === template);
  if (!entry) return;
  entry.hn = hn;
  entry.cc = cc;
  entry.updatedAt = Date.now();
  saveRegistry(reg);
}

export function deleteDraft(template, id) {
  const reg = loadRegistry();
  reg.drafts = reg.drafts.filter((d) => !(d.id === id && d.template === template));
  saveRegistry(reg);
  try { localStorage.removeItem(draftKey(template, id)); } catch { /* storage off */ }
}

export function draftInRegistry(template, id) {
  return loadRegistry().drafts.some((d) => d.id === id && d.template === template);
}

// Sidebar and other listeners learn that the draft list changed.
export const DRAFTS_EVENT = 'ernote:drafts';
export function announceDrafts() {
  window.dispatchEvent(new Event(DRAFTS_EVENT));
}
