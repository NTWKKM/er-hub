// Pure clinical dosing rules, timer formatting, EMR summary, and Web Audio helper for ResusTimer.

export const CYCLE_DURATION_MS = 120000; // 2 minutes

// Drug and shock wording by patient mode. A child is never logged with adult milligrams.
export const MODE_DOSES = {
  adult: {
    epi: '1 mg IV/IO',
    epiMg: 1,
    amio: ['300 mg', '150 mg'],
    lido: ['1-1.5 mg/kg', '0.5-0.75 mg/kg'],
    shockText: '200J Biphasic',
    energies: [
      ['200J Biphasic', '200J (Biphasic Default)'],
      ['120J Biphasic', '120J Biphasic'],
      ['150J Biphasic', '150J Biphasic'],
      ['300J Biphasic', '300J Biphasic'],
      ['360J Monophasic', '360J Monophasic'],
      ['Vector Change AP', 'Vector Change (AP Pads)'],
      ['DSED 200J+200J', 'DSED (Double Sequential)'],
    ],
  },
  child: {
    epi: '0.01 mg/kg IV/IO, max 1 mg',
    epiMg: null,
    amio: ['5 mg/kg (max 300 mg)', '5 mg/kg (max 300 mg)', '5 mg/kg (max 300 mg)'],
    lido: ['1 mg/kg', '1 mg/kg'],
    shockText: '2 J/kg, ครั้งถัดไป 4 J/kg',
    energies: [
      ['2 J/kg', '2 J/kg (Shock #1)'],
      ['4 J/kg', '4 J/kg (Shock #2)'],
      ['6 J/kg', '6 J/kg'],
      ['8 J/kg', '8 J/kg'],
      ['10 J/kg', '10 J/kg (max)'],
    ],
  },
};

export function modeDosesOf(mode) {
  return MODE_DOSES[mode === 'adult' ? 'adult' : 'child'];
}

export function modeGuidanceHtml(mode) {
  if (mode === 'infant') {
    return '<strong>Infant CPR Mode:</strong> Use 2-thumb-encircling hands technique for compressions. Depth: 1.5 inches (4 cm). Rate: 100-120/min. Ratio: 15:2 (2 rescuers). Provide 1 breath every 2-3 secs for respiratory arrest.';
  }
  if (mode === 'pediatric') {
    return '<strong>Pediatric CPR Mode:</strong> Use 1 or 2 hands. Depth: 2 inches (5 cm). Rate: 100-120/min. Ratio: 15:2 (2 rescuers). Provide 1 breath every 2-3 secs for respiratory arrest.';
  }
  return '<strong>Adult CPR Mode:</strong> Depth: at least 2 inches (5 cm). Rate: 100-120/min. Ratio: 30:2. Provide 1 breath every 6 secs for respiratory arrest. (2025/2026: Suspect Opioid OD? Give Naloxone early).';
}

export const newStats = () => ({
  shocks: 0,
  epiDoses: 0,
  epiMg: 0, // adult doses only; a weight-based dose has no fixed mg
  lastEpiMs: null,
  amioDoses: 0,
  lidoDoses: 0,
  isShockable: false,
  outcome: 'Ready',
});

export function formatClock(ms) {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function getRealTimeStr() {
  return new Date().toTimeString().split(' ')[0];
}

export function formatEMRSummary({ elapsedMs, stats, events }) {
  let out = '=== RESUSCITATION RECORD (ED MNRH - ACLS 2026) ===\n';
  out += `Date: ${new Date().toLocaleDateString('th-TH')}\n`;
  out += `Total Duration: ${formatClock(elapsedMs)}\n`;
  out += `Outcome: ${stats.outcome}\n`;
  out += `Total Shocks: ${stats.shocks}\n`;
  out += `Total Epinephrine: ${stats.epiDoses} dose(s)${stats.epiMg === stats.epiDoses ? ` (${stats.epiMg} mg)` : ''}\n`;
  out += `Amiodarone Doses: ${stats.amioDoses} | Lidocaine Doses: ${stats.lidoDoses}\n`;
  out += '----------------------------------------\n';
  out += 'TIMELINE:\n';
  [...events].reverse().forEach((ev) => {
    out += `[${ev.realTimeStr} | +${ev.codeTimeStr}] ${ev.text}\n`;
  });
  out += '========================================';
  return out;
}

export function createResusAudio() {
  let audioCtx = null;

  const getCtx = () => {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (typeof Ctor !== 'function') return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  };

  return {
    prime() { getCtx(); },
    playMetroTick() {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.04);
      } catch { /* ignore audio errors */ }
    },
    playChime() {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        [880, 1174].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.15);
          gain.gain.setValueAtTime(0.25, now + i * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.15);
          osc.stop(now + i * 0.15 + 0.2);
        });
      } catch { /* ignore */ }
    },
    playShockBeep() {
      try {
        const ctx = getCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } catch { /* ignore */ }
    },
    close() {
      if (audioCtx && typeof audioCtx.close === 'function') {
        try { audioCtx.close().catch(() => {}); } catch { /* ignore */ }
      }
      audioCtx = null;
    },
  };
}
