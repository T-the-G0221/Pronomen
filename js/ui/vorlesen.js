// Vorlesen mit der Web Speech API (de-DE, deutsche Stimme bevorzugt, rate 0.85).
// Nur nach einem Tipp (iOS erlaubt Sprache erst nach einer Nutzer-Geste).
// Hat ein Inhalt eine eigene Aufnahme (audio-URL), hat diese Vorrang.

let stimme = null;
let entsperrt = false;
let aktuellesAudio = null;

const hatSprache = () => typeof window !== "undefined" && "speechSynthesis" in window;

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
  if (entsperrt || !hatSprache()) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
    entsperrt = true;
  } catch { /* egal */ }
}

export function stopp() {
  if (hatSprache()) speechSynthesis.cancel();
  if (aktuellesAudio) { aktuellesAudio.pause(); aktuellesAudio = null; }
}

/**
 * Liest Text vor. Gibt ein Promise zurück, das am Ende (oder bei Fehler) erfüllt wird.
 * @param {string} text
 * @param {{audio?: string, rate?: number}} [opt]
 */
export function sprich(text, opt = {}) {
  stopp();
  if (opt.audio) {
    return new Promise((ok) => {
      const a = new Audio(opt.audio);
      aktuellesAudio = a;
      a.onended = a.onerror = () => ok();
      a.play().catch(() => ok());
    });
  }
  if (!hatSprache() || !text) return Promise.resolve();
  if (!stimme) waehleStimme();
  return new Promise((ok) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = opt.rate ?? 0.85;
    if (stimme) u.voice = stimme;
    u.onend = u.onerror = () => ok();
    speechSynthesis.speak(u);
    // Sicherheitsnetz: manche Geräte melden das Ende nie
    setTimeout(ok, 1500 + text.length * 120);
  });
}
