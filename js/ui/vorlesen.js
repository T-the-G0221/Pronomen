// Vorlesen. Reihenfolge:
//  1. eigene Aufnahme eines Inhalts (audio-URL, z. B. aus einem Paket)
//  2. fertige Aufnahmen aus /audio (moderne KI-Stimme, erzeugt mit tools/erzeuge-audio.mjs),
//     aber nur, wenn es für jeden Satz des Textes eine gibt
//  3. Gerätestimme über die Web Speech API (de-DE, beste deutsche Stimme, rate 0.85)
// Nur nach einem Tipp (iOS erlaubt Ton und Sprache erst nach einer Nutzer-Geste).

import { aufnahmenFuer, saetzeZumVorlesen } from "../kern/aufnahmen.js";

let stimme = null;
let entsperrt = false;

const imBrowser = typeof window !== "undefined";
const hatSprache = () => imBrowser && "speechSynthesis" in window;

/* ---------------- Fertige Aufnahmen ---------------- */

const PAUSE_ZWISCHEN_SAETZEN_MS = 120;
let index = null;          // Inhalt von audio/index.json
let spieler = null;        // EIN Audio-Element für alles: iOS gibt es nach dem ersten Tipp frei
let lauf = 0;              // jede neue Ausgabe (und stopp) erhöht ihn → alte Ausgaben enden
let beenden = null;        // erfüllt das Promise der laufenden Aufnahme

// window.__pbOhneAufnahmen: E2E-Tests prüfen die Gerätestimme (gesprochene Texte mitschreiben)
if (imBrowser && typeof fetch === "function" && !window.__pbOhneAufnahmen) {
  fetch("audio/index.json").then((r) => (r.ok ? r.json() : null)).then((j) => { index = j; }).catch(() => {});
}

function holeSpieler() {
  if (!spieler && typeof Audio !== "undefined") {
    spieler = new Audio();
    spieler.preload = "auto";
  }
  return spieler;
}

/** 0,1 s Stille als WAV (zum Freischalten des Audio-Elements auf iOS). */
let stille = null;
function stilleUrl() {
  if (stille) return stille;
  const rate = 8000, n = 800, b = new DataView(new ArrayBuffer(44 + n));
  const schreib = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  schreib(0, "RIFF"); b.setUint32(4, 36 + n, true); schreib(8, "WAVEfmt ");
  b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, rate, true); b.setUint32(28, rate, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true);
  schreib(36, "data"); b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  stille = "data:audio/wav;base64," + btoa(String.fromCharCode(...new Uint8Array(b.buffer)));
  return stille;
}

/**
 * Spielt Dateien nacheinander. Erfüllt mit der Zahl gespielter Dateien;
 * scheitert eine Datei, wird mit {gespielt} abgelehnt (der Rest kommt dann von der Gerätestimme).
 */
function spieleFolge(pfade, meinLauf) {
  const p = holeSpieler();
  if (!p) return Promise.reject({ gespielt: 0 });
  return new Promise((fertig, fehler) => {
    let i = 0;
    let erledigt = false;
    const ende = (f) => { if (erledigt) return; erledigt = true; beenden = null; f(); };
    beenden = () => ende(() => fertig(i));
    const weiter = () => {
      if (meinLauf !== lauf || i >= pfade.length) return ende(() => fertig(i));
      p.src = pfade[i++];
      p.play().catch(() => ende(() => fehler({ gespielt: i - 1 })));
    };
    p.onended = () => (meinLauf === lauf ? setTimeout(weiter, PAUSE_ZWISCHEN_SAETZEN_MS) : ende(() => fertig(i)));
    p.onerror = () => meinLauf === lauf && ende(() => fehler({ gespielt: i - 1 }));
    weiter();
  });
}

/* ---------------- Gerätestimme ---------------- */

// Spaß- und Uralt-Stimmen von Apple (Eloquence-Engine bzw. Effektstimmen). Sie klingen wie
// Sprachausgabe von vor 20 Jahren und werden nie gewählt.
const ALTE_STIMMEN = /\b(eddy|flo|grandma|grandpa|oma|opa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox)\b/i;
const BEVORZUGT = /anna|petra|helena|katja|marlene|vicki/i;

/**
 * Wählt die beste deutsche Stimme: Premium vor „verbessert“ vor Standard,
 * bekannte gute Namen bevorzugt, Uralt-Stimmen nie. Rein, damit testbar.
 * @param {{name:string, lang:string, voiceURI?:string, localService?:boolean}[]} stimmen
 */
export function besteStimme(stimmen) {
  const kennung = (v) => `${v.name} ${v.voiceURI ?? ""}`.toLowerCase();
  const deutsch = stimmen.filter((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith("de")
    && !ALTE_STIMMEN.test(v.name) && !/eloquence|speech\.synthesis\.voice\./.test(kennung(v)));
  const punkte = (v) => {
    const k = kennung(v);
    let p = 0;
    if (/premium/.test(k)) p += 100;
    else if (/enhanced|verbessert|neural|natural/.test(k)) p += 50;
    if (BEVORZUGT.test(v.name)) p += 20;
    if (v.lang.toLowerCase().replace("_", "-") === "de-de") p += 5;
    if (v.localService) p += 1;
    return p;
  };
  return deutsch.reduce((beste, v) => (!beste || punkte(v) > punkte(beste) ? v : beste), null);
}

function waehleStimme() {
  if (!hatSprache()) return;
  stimme = besteStimme(speechSynthesis.getVoices());
}
if (hatSprache()) {
  waehleStimme();
  speechSynthesis.addEventListener?.("voiceschanged", waehleStimme);
}

/** Im Tipp-Handler aufrufen, damit spätere (asynchrone) Ausgaben auf iOS erlaubt sind. */
export function entsperren() {
  const p = holeSpieler();
  if (p && !p.frei) {
    try {
      p.src = stilleUrl();
      p.play().catch(() => {});
      p.frei = true;     // der Tipp selbst schaltet das Element frei
    } catch { /* egal */ }
  }
  if (entsperrt || !hatSprache()) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
    entsperrt = true;
  } catch { /* egal */ }
}

export function stopp() {
  lauf++;
  if (hatSprache()) speechSynthesis.cancel();
  if (spieler) spieler.pause();
  beenden?.();
}

/** Gerätestimme. Erfüllt am Ende (oder bei Fehler). */
function sprichMitGeraet(text, rate) {
  if (!hatSprache() || !text) return Promise.resolve();
  if (!stimme) waehleStimme();
  return new Promise((ok) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = rate ?? 0.85;
    if (stimme) u.voice = stimme;
    u.onend = u.onerror = () => ok();
    speechSynthesis.speak(u);
    // Sicherheitsnetz: manche Geräte melden das Ende nie
    setTimeout(ok, 1500 + text.length * 120);
  });
}

/**
 * Liest Text vor. Gibt ein Promise zurück, das am Ende (oder bei Fehler/Abbruch) erfüllt wird.
 * @param {string} text
 * @param {{audio?: string, rate?: number}} [opt]
 */
export async function sprich(text, opt = {}) {
  stopp();
  const meinLauf = lauf;
  const pfade = opt.audio ? [opt.audio] : aufnahmenFuer(text, index);
  if (pfade) {
    try {
      await spieleFolge(pfade, meinLauf);
      return;
    } catch ({ gespielt }) {
      if (meinLauf !== lauf) return;
      // Aufnahme fehlt/kaputt → Rest mit der Gerätestimme
      const rest = opt.audio ? text : saetzeZumVorlesen(text).slice(gespielt).join(" ");
      return sprichMitGeraet(rest, opt.rate);
    }
  }
  return sprichMitGeraet(text, opt.rate);
}
