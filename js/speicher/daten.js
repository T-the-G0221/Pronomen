// Fachliche Zugriffe auf den Gerätespeicher.

import * as db from "./idb.js";
import { validiere, migriere } from "../kern/paket.js";

export const BEISPIEL_ID = "bauernhof";
let beispielCache = null;

export async function ladeBeispielpaket() {
  if (beispielCache) return beispielCache;
  let roh;
  try {
    const antwort = await fetch("beispielpaket.json");
    if (!antwort.ok) throw new Error(String(antwort.status));
    roh = await antwort.json();
  } catch (e) {
    // Offline und der Service Worker steuert die Seite (noch) nicht → direkt aus dem Offline-Speicher
    const treffer = typeof caches !== "undefined" ? await caches.match("beispielpaket.json", { ignoreSearch: true }) : null;
    if (!treffer) throw e;
    roh = await treffer.json();
  }
  const v = validiere(migriere(roh).paket);
  beispielCache = { ...v.paket, schreibgeschuetzt: true };
  return beispielCache;
}

/** Das Paket, das die Kinder gerade sehen. Fällt immer auf das Beispielpaket zurück. */
export async function aktivesPaket(id) {
  if (id && id !== BEISPIEL_ID) {
    await nachSchreiben();
    try {
      const p = await db.hole("pakete", id);
      const v = p && validiere(migriere(p).paket ?? null);
      if (v?.ok) return v.paket;
    } catch { /* Beispielpaket */ }
  }
  return ladeBeispielpaket();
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
  if (!paket?.id || paket.id === BEISPIEL_ID || paket.schreibgeschuetzt) return Promise.reject(new Error("Das Beispielpaket kann nicht verändert werden."));
  const neu = { ...paket, geaendertAm: new Date().toISOString() };
  return inReihe(() => db.lege("pakete", neu)).then(() => neu);
}
export function loeschePaket(id) {
  if (id === BEISPIEL_ID) return Promise.resolve();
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

/* ---------- Mein Bauernhof ---------- */
const HOF_LEER = { id: "hof", tiere: [], abzeichen: [], goldhuehner: 0 };

export async function ladeHof() {
  return { ...HOF_LEER, ...((await db.hole("hof", "hof")) ?? {}) };
}

export async function speichereHof(hof) {
  await db.lege("hof", { ...hof, id: "hof" });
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
