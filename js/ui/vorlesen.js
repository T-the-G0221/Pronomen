// Vorlesen mit der Web Speech API (de-DE, deutsche Stimme bevorzugt, rate 0.85).
// Nur nach einem Tipp (iOS erlaubt Sprache erst nach einer Nutzer-Geste).
// Hat ein Inhalt eine eigene Aufnahme (audio-URL), hat diese Vorrang.

let stimme = null;
let entsperrt = false;
let aktuellesAudio = null;

const hatSprache = () => typeof window !== "undefined" && "speechSynthesis" in window;

function waehleStimme() {
  if (!hatSprache()) return;
  const deutsch = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith("de"));
  stimme =
    deutsch.find((v) => /anna|petra|helena|katja|marlene|vicki/i.test(v.name)) ||
    deutsch.find((v) => v.lang.toLowerCase() === "de-de" && v.localService) ||
    deutsch[0] || null;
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
