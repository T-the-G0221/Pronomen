// Kurze, weiche, leise Töne (WebAudio, keine Dateien).
// Effekttöne sind an, solange der ruhige Modus aus ist und der Ton-Schalter an ist.

import { einstellungen } from "../einstellungen.js";

let ctx = null;

export function tonErlaubt() {
  const e = einstellungen();
  return !e.ruhig && e.effekttoene;
}

/** Im Tipp-Handler aufrufen (iOS startet Audio nur nach einer Geste). */
export function tonEntsperren() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
  } catch { /* ohne Ton weiter */ }
}

const MELODIEN = {
  richtig: [[660, 0], [880, 0.09]],
  lob: [[523, 0], [659, 0.08], [784, 0.16]],
  fertig: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]],
  tipp: [[520, 0]],
  hmm: [[330, 0], [294, 0.12]],
  stempel: [[196, 0], [392, 0.12], [784, 0.24]],
};

export function ton(art = "richtig") {
  if (!tonErlaubt()) return;
  try {
    tonEntsperren();
    const t0 = ctx.currentTime;
    for (const [f, versatz] of MELODIEN[art] ?? MELODIEN.tipp) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const s = t0 + versatz;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.05, s + 0.02);      // leise
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.28);
      o.connect(g).connect(ctx.destination);
      o.start(s);
      o.stop(s + 0.32);
    }
  } catch { /* ohne Ton weiter */ }
}
