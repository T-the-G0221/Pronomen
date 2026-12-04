// Geräte-Einstellungen (synchron lesbar, asynchron gespeichert).

import { ladeEinstellungen, speichereEinstellungen } from "./speicher/daten.js";

const STANDARD = Object.freeze({
  ruhig: false,          // Ruhiger Modus: keine Effekttöne, kein Konfetti, Feste 1 s
  effekttoene: true,     // Ton-Schalter der Kinder
  sprechen: false,       // Maskottchen spricht Lob/Hinweise – sonst nur Blase + belohnender Ton
  aktivesPaket: "bauernhof",
  demosGesehen: {},
  pin: null,             // { salz, hash } – Kinder-Sperre für den Lehrkraft-Bereich (kern/pin.js)
});

let aktuell = { ...STANDARD, demosGesehen: {} };

export const einstellungen = () => aktuell;

export async function ladeAlle(suche = location.search) {
  try {
    const gespeichert = await ladeEinstellungen();
    if (gespeichert) aktuell = { ...STANDARD, ...gespeichert, demosGesehen: { ...(gespeichert.demosGesehen ?? {}) } };
  } catch { /* Standard */ }
  // URL-Parameter (?ruhig=1, ?sprechen=1) – werden gespeichert
  const p = new URLSearchParams(suche);
  const aenderung = {};
  if (p.has("ruhig")) aenderung.ruhig = p.get("ruhig") === "1";
  if (p.has("sprechen")) aenderung.sprechen = p.get("sprechen") === "1";
  if (Object.keys(aenderung).length) await setze(aenderung);
  return aktuell;
}

export async function setze(teil) {
  aktuell = { ...aktuell, ...teil };
  try { await speichereEinstellungen(aktuell); } catch { /* läuft trotzdem weiter */ }
  document.documentElement.classList.toggle("ruhig", aktuell.ruhig);
  return aktuell;
}

export async function demoGesehen(typ) {
  await setze({ demosGesehen: { ...aktuell.demosGesehen, [typ]: true } });
}
