// Rätsel und Rätsel-Werkstatt

import { gross, pronomenVon } from "./grammatik.js";

export function mische(liste, zufall = Math.random) {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const gleichesNomen = (a, b) =>
  !!a && !!b && a.wort.toLowerCase() === b.wort.toLowerCase() && a.artikel === b.artikel;

/**
 * Wählt Ablenker: mindestens einer mit gleichem Pronomen (falls vorhanden),
 * damit das Pronomen allein nicht reicht – der Rest zufällig.
 */
export function waehleAblenker(loesung, pool, anzahl = 3, zufall = Math.random) {
  const andere = mische(pool.filter((n) => !gleichesNomen(n, loesung)), zufall);
  const p = pronomenVon(loesung.artikel);
  const gleich = andere.filter((n) => pronomenVon(n.artikel) === p);
  const auswahl = gleich.slice(0, 1);
  for (const n of andere) {
    if (auswahl.length >= anzahl) break;
    if (!auswahl.includes(n)) auswahl.push(n);
  }
  return auswahl;
}

/** Die 4 Bilder eines Rätsels in zufälliger Reihenfolge. */
export function bilderAuswahl(eintrag, zufall = Math.random) {
  return mische([eintrag.loesung, ...eintrag.ablenker.slice(0, 3)], zufall);
}

export function pruefeRaetsel(eintrag, gewaehlt) {
  return gleichesNomen(eintrag.loesung, gewaehlt);
}

/* ---------------- Rätsel-Werkstatt ---------------- */

/** Passt das gewählte Pronomen zum geheimen Tier? (sofortige automatische Prüfung) */
export function pruefeWerkstattPronomen(tier, pronomen) {
  return pronomenVon(tier.artikel) === String(pronomen).toLowerCase();
}

/** Baut einen Satz aus Pronomen + Satzanfang + freiem Ende. */
export function baueSatz(pronomen, anfang, ende) {
  let satz = `${gross(String(pronomen).toLowerCase())} ${anfang} ${String(ende ?? "").trim()}`.trim();
  if (!/[.!?]$/.test(satz)) satz += ".";
  return satz;
}

export function satzVollstaendig(satz) {
  return !!(satz && satz.pronomenOk && satz.anfang && String(satz.ende ?? "").trim());
}

/** 4 Bilder zum Raten für das Partnerkind (geheimes Tier + 3 andere). */
export function rateAuswahl(geheim, pool, zufall = Math.random) {
  return mische([geheim, ...waehleAblenker(geheim, pool, 3, zufall)], zufall);
}
