// Aufgabenpakete verwalten (Lehrkraft): neu, duplizieren, Aufgaben ordnen/ändern.
// Reine Logik ohne DOM und ohne Speicher – alles liefert neue Objekte.

import { migriere, pruefeAufgabe, SCHEMA_VERSION, TYPEN } from "./paket.js";

export const TYP_INFO = Object.freeze({
  sortieren: { name: "Pronomen-Häuser", satz: "Die Kinder sortieren Bildkarten in die Häuser er, sie und es." },
  hoersaetze: { name: "Hör-Sätze", satz: "Die Kinder hören einen Satz und tippen auf er, sie oder es." },
  lueckentext: { name: "Lückentext", satz: "Die Kinder setzen in einem Text das passende Pronomen in die Lücken." },
  stellvertreter: { name: "Stellvertreter", satz: "Die Kinder ersetzen in einer Geschichte wiederholte Nomen durch Pronomen." },
  fehlerdetektiv: { name: "Fehlerdetektiv", satz: "Die Kinder finden falsche Pronomen in einem Text und verbessern sie." },
  raetsel: { name: "Tier-Rätsel", satz: "Die Kinder lesen Rätselsätze und tippen auf das passende Tier." },
  raetselWerkstatt: { name: "Rätsel-Werkstatt", satz: "Die Kinder schreiben selbst ein Rätsel über ein geheimes Tier." },
  freitext: { name: "Freies Schreiben", satz: "Die Kinder schreiben eigene Sätze zu einem Auftrag, die Lehrkraft liest sie danach." },
});

/** Typen, deren Kachel nicht von der Stufe abhängt */
export const FESTE_KACHEL = Object.freeze({ raetsel: "Rätsel", freitext: "Schreiben" });

export function neueId(praefix = "p") {
  const b = new Uint8Array(6);
  globalThis.crypto.getRandomValues(b);
  return `${praefix}-${[...b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

/** „Bauernhof (Kopie)“, „Bauernhof (Kopie 2)“ … – nie ein Name, den es schon gibt */
export function eindeutigerTitel(wunsch, vorhandene = []) {
  const belegt = new Set(vorhandene.map((t) => String(t).trim().toLowerCase()));
  const basis = String(wunsch ?? "").trim() || "Neues Paket";
  if (!belegt.has(basis.toLowerCase())) return basis;
  for (let i = 2; ; i++) {
    const t = `${basis} ${i}`;
    if (!belegt.has(t.toLowerCase())) return t;
  }
}

export function neuesPaket({ titel, id = neueId(), jetzt = new Date().toISOString() } = {}) {
  return { schemaVersion: SCHEMA_VERSION, id, titel: String(titel ?? "").trim() || "Neues Paket", erstelltAm: jetzt, geaendertAm: jetzt, aufgaben: [] };
}

export function dupliziere(paket, { id = neueId(), jetzt = new Date().toISOString(), vorhandeneTitel = [] } = {}) {
  const { schreibgeschuetzt, ...rest } = structuredClone(paket);
  const titel = eindeutigerTitel(`${String(paket.titel ?? "").trim() || "Paket"} (Kopie)`, vorhandeneTitel);
  return { ...rest, schemaVersion: SCHEMA_VERSION, id, titel, erstelltAm: jetzt, geaendertAm: jetzt };
}

/** Element von Position `von` nach `nach` verschieben (neue Liste) */
export function verschiebe(liste, von, nach) {
  const neu = [...liste];
  if (von < 0 || von >= neu.length) return neu;
  const [x] = neu.splice(von, 1);
  neu.splice(Math.max(0, Math.min(nach, neu.length)), 0, x);
  return neu;
}

/** Aufgaben in die Reihenfolge der übergebenen IDs bringen (unbekannte IDs werden ignoriert) */
export function ordneAufgaben(paket, ids) {
  const nachId = new Map(paket.aufgaben.map((a) => [a.id, a]));
  const vorne = ids.filter((i) => nachId.has(i)).map((i) => nachId.get(i));
  const rest = paket.aufgaben.filter((a) => !ids.includes(a.id));
  return { ...paket, aufgaben: [...vorne, ...rest] };
}

export function aendereAufgabe(paket, aufgabeId, teil) {
  return { ...paket, aufgaben: paket.aufgaben.map((a) => (a.id === aufgabeId ? { ...a, ...teil } : a)) };
}

/**
 * Gespeichertes (evtl. kaputtes) Paket für die Liste aufbereiten. Wirft nie.
 * @returns {{ id, titel, anzahl, kaputt: boolean, paket: object|null }}
 */
export function lesePaket(roh) {
  const id = typeof roh?.id === "string" ? roh.id : null;
  try {
    const m = migriere(roh);
    const p = m.ok ? m.paket : null;
    const kaputt = !p || !id || typeof p.titel !== "string" || !p.titel.trim() || !Array.isArray(p.aufgaben);
    if (kaputt) return { id, titel: typeof roh?.titel === "string" && roh.titel.trim() ? roh.titel : "Unbekanntes Paket", anzahl: 0, kaputt: true, paket: null, meldung: m.ok ? "Das Paket ist beschädigt." : m.meldung };
    p.aufgaben = p.aufgaben.filter((a) => a && typeof a === "object");
    return { id, titel: p.titel, anzahl: p.aufgaben.length, kaputt: false, paket: p };
  } catch {
    return { id, titel: "Unbekanntes Paket", anzahl: 0, kaputt: true, paket: null, meldung: "Das Paket ist beschädigt." };
  }
}

/** Was sieht das Kind von dieser Aufgabe? */
export function aufgabenStatus(a) {
  const meldungen = pruefeAufgabe(a);
  return { gueltig: meldungen.length === 0, meldungen, sichtbar: a?.sichtbar !== false };
}

export const istBekannterTyp = (typ) => TYPEN.includes(typ);
