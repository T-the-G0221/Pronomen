// Geräte-Einstellungen (synchron lesbar, asynchron gespeichert).

import { ladeEinstellungen, speichereEinstellungen } from "./speicher/daten.js";
import { themaVon, STANDARD_THEMA } from "./kern/themen.js";

const STANDARD = Object.freeze({
  ruhig: false,          // Ruhiger Modus: keine Effekttöne, kein Konfetti, Feste 1 s
  effekttoene: true,     // Ton-Schalter der Kinder
  sprechen: false,       // Maskottchen spricht Lob/Hinweise – sonst nur Blase + belohnender Ton
  aktivesPaket: "bauernhof",
  thema: STANDARD_THEMA, // Spielwelt (Bauernhof, Winter …) – siehe js/kern/themen.js
  demosGesehen: {},
});

let aktuell = { ...STANDARD, demosGesehen: {} };

export const einstellungen = () => aktuell;

/** Das Thema, das gerade gespielt wird. */
export const aktuellesThema = () => themaVon(aktuell.thema);

function zeigeThema() {
  if (typeof document !== "undefined") document.documentElement.dataset.thema = aktuellesThema().id;
}

export async function ladeAlle(suche = location.search) {
  try {
    const gespeichert = await ladeEinstellungen();
    if (gespeichert) aktuell = { ...STANDARD, ...gespeichert, demosGesehen: { ...(gespeichert.demosGesehen ?? {}) } };
  } catch { /* Standard */ }
  // URL-Parameter (?ruhig=1, ?sprechen=1, ?thema=winter) – werden gespeichert
  const p = new URLSearchParams(suche);
  const aenderung = {};
  if (p.has("ruhig")) aenderung.ruhig = p.get("ruhig") === "1";
  if (p.has("sprechen")) aenderung.sprechen = p.get("sprechen") === "1";
  if (p.has("thema")) aenderung.thema = aenderung.aktivesPaket = themaVon(p.get("thema")).id;
  if (Object.keys(aenderung).length) await setze(aenderung);
  zeigeThema();
  return aktuell;
}

export async function setze(teil) {
  aktuell = { ...aktuell, ...teil };
  try { await speichereEinstellungen(aktuell); } catch { /* läuft trotzdem weiter */ }
  document.documentElement.classList.toggle("ruhig", aktuell.ruhig);
  zeigeThema();
  return aktuell;
}

export async function demoGesehen(typ) {
  await setze({ demosGesehen: { ...aktuell.demosGesehen, [typ]: true } });
}
