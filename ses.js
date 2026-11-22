// Dosyasız, tarayıcıda üretilen kısa sesler + titreşim.
import { depo } from './yardim.js';

let ctx = null;
let acik = depo.al('og_ses', '1') === '1';

function baglam() {
  if (!acik) return null;
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function ton(frekans, sure, { tip = 'sine', gecikme = 0, guc = 0.14 } = {}) {
  const c = baglam();
  if (!c) return;
  const t0 = c.currentTime + gecikme;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = tip;
  osc.frequency.setValueAtTime(frekans, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(guc, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + sure + 0.05);
}

function titre(desen) {
  if (acik && navigator.vibrate) { try { navigator.vibrate(desen); } catch { /* yok say */ } }
}

export const ses = {
  get acik() { return acik; },
  degistir() { acik = !acik; depo.koy('og_ses', acik ? '1' : '0'); if (acik) this.tik(); return acik; },
  tik() { ton(700, 0.06, { tip: 'triangle', guc: 0.08 }); titre(10); },
  bildirim() { ton(880, 0.08); ton(1175, 0.12, { gecikme: 0.08 }); },
  dogru() { ton(523, 0.12); ton(659, 0.12, { gecikme: 0.1 }); ton(784, 0.22, { gecikme: 0.2 }); titre(40); },
  yanlis() { ton(240, 0.18, { tip: 'square', guc: 0.05 }); ton(180, 0.3, { tip: 'square', guc: 0.05, gecikme: 0.16 }); titre([50, 40, 50]); },
  kazandi() { [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.22, { gecikme: i * 0.13 })); titre([60, 40, 60, 40, 120]); },
};
