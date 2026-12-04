// Fachliche Zugriffe auf den Gerätespeicher.

import * as db from "./idb.js";
import { validiere, migriere } from "../kern/paket.js";
import { themaVon, istThemenPaket, STANDARD_THEMA } from "../kern/themen.js";

export const BEISPIEL_ID = STANDARD_THEMA;
const beispielCache = new Map();

/** Mitgeliefertes Paket eines Themas (Bauernhof: beispielpaket.json, Winter: winterpaket.json). */
export async function ladeBeispielpaket(themaId = BEISPIEL_ID) {
  const { datei } = themaVon(themaId);
  if (beispielCache.has(datei)) return beispielCache.get(datei);
  let roh;
  try {
    const antwort = await fetch(datei);
    if (!antwort.ok) throw new Error(String(antwort.status));
    roh = await antwort.json();
  } catch (e) {
    // Offline und der Service Worker steuert die Seite (noch) nicht → direkt aus dem Offline-Speicher
    const treffer = typeof caches !== "undefined" ? await caches.match(datei, { ignoreSearch: true }) : null;
    if (!treffer) throw e;
    roh = await treffer.json();
  }
  const v = validiere(migriere(roh).paket);
  const paket = { ...v.paket, schreibgeschuetzt: true };
  beispielCache.set(datei, paket);
  return paket;
}

/**
 * Das Paket, das die Kinder gerade sehen. Fällt immer auf ein mitgeliefertes Paket zurück:
 * das der gespielten Welt (`themaId`), sonst Bauernhof.
 */
export async function aktivesPaket(id, themaId = BEISPIEL_ID) {
  if (istThemenPaket(id)) {
    try { return await ladeBeispielpaket(id); } catch { /* Bauernhof */ }
  } else if (id) {
    await nachSchreiben();
    try {
      const p = await db.hole("pakete", id);
      const v = p && validiere(migriere(p).paket ?? null);
      if (v?.ok) return v.paket;
    } catch { /* mitgeliefertes Paket */ }
  }
  try { return await ladeBeispielpaket(themaVon(themaId).id); } catch { return ladeBeispielpaket(); }
}

/* ---------- Pakete der Lehrkraft ---------- */
// Alle Schreibzugriffe laufen der Reihe nach; Lesen wartet, bis vorher Geschriebenes da ist.
// So sieht ein Screen auch das, was der vorige beim Verlassen noch gespeichert hat.
let schreiben = Promise.resolve();
const nachSchreiben = () => schreiben.catch(() => {});
function inReihe(arbeit) {
  const p = schreiben.catch(() => {}).then(arbeit);
  schreiben = p;
  return p;
}

/** Alle gespeicherten Pakete, roh (können kaputt sein – siehe kern/verwaltung.js → lesePaket) */
export async function gespeichertePakete() {
  await nachSchreiben();
  try { return await db.alle("pakete"); } catch { return []; }
}
export async function holePaket(id) {
  await nachSchreiben();
  try { return (await db.hole("pakete", id)) ?? null; } catch { return null; }
}
export function speicherePaket(paket) {
  if (!paket?.id || istThemenPaket(paket.id) || paket.schreibgeschuetzt) return Promise.reject(new Error("Mitgelieferte Pakete können nicht verändert werden."));
  const neu = { ...paket, geaendertAm: new Date().toISOString() };
  return inReihe(() => db.lege("pakete", neu)).then(() => neu);
}
export function loeschePaket(id) {
  if (istThemenPaket(id)) return Promise.resolve();
  return inReihe(() => db.loesche("pakete", id));
}

/* ---------- Fortschritt ---------- */
export async function geloesteAufgaben(paketId) {
  const alle = await db.alle("fortschritt");
  return new Set(alle.filter((f) => f.paketId === paketId && f.geloest).map((f) => f.aufgabeId));
}

export async function markiereGeloest(paketId, aufgabeId) {
  const schluessel = `${paketId}/${aufgabeId}`;
  const alt = (await db.hole("fortschritt", schluessel)) ?? { schluessel, paketId, aufgabeId, geloest: false, anzahl: 0 };
  const neu = { ...alt, geloest: true, anzahl: (alt.anzahl ?? 0) + 1, zuletzt: new Date().toISOString() };
  await db.lege("fortschritt", neu);
  return { ersteMal: !alt.geloest };
}

/* ---------- Mein Bauernhof / Mein Winterland (eigener Ort je Thema) ---------- */
// Bauernhof behält die alte Kennung „hof“ → vorhandene Tiere bleiben erhalten.
const hofKennung = (themaId) => (themaVon(themaId).id === STANDARD_THEMA ? "hof" : `hof-${themaVon(themaId).id}`);

export async function ladeHof(themaId = STANDARD_THEMA) {
  const id = hofKennung(themaId);
  return { tiere: [], abzeichen: [], goldhuehner: 0, ...((await db.hole("hof", id)) ?? {}), id };
}

export async function speichereHof(hof, themaId = STANDARD_THEMA) {
  await db.lege("hof", { ...hof, id: hofKennung(themaId) });
}

/* ---------- Abgaben (Texte für die Lehrerin) ---------- */
export async function speichereAbgabe(abgabe) {
  await db.lege("abgaben", abgabe);
}

/* ---------- Einstellungen ---------- */
export async function ladeEinstellungen() {
  return (await db.hole("einstellungen", "einstellungen")) ?? null;
}
export async function speichereEinstellungen(e) {
  await db.lege("einstellungen", { ...e, id: "einstellungen" });
}

export const imNotbetrieb = db.imNotbetrieb;
export const dauerhaftAnfragen = db.dauerhaftAnfragen;
