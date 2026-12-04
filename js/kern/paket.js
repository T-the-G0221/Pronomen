// Aufgabenpaket: Schema, Validierung, Migration, Import/Export.

import { pronomenVon } from "./grammatik.js";
import { baueLueckentext } from "./lueckentext.js";
import { bereiteVor as bereiteStellvertreterVor } from "./stellvertreter.js";
import { bereiteVor as bereiteDetektivVor } from "./fehlerdetektiv.js";
import { pruefeBild } from "./bilder.js";

export const SCHEMA_VERSION = 1;
export const TYPEN = Object.freeze(["sortieren", "hoersaetze", "lueckentext", "stellvertreter",
  "fehlerdetektiv", "raetsel", "raetselWerkstatt", "freitext"]);
export const STUFEN = Object.freeze([1, 2, 3, "alle"]);
export const MAX_BILDKARTEN = 12;

const istText = (x) => typeof x === "string" && x.trim().length > 0;
const istListe = (x) => Array.isArray(x);

export function pruefeNomen(n) {
  if (!n || typeof n !== "object") return "fehlt";
  if (!istText(n.wort)) return "Wort fehlt";
  if (!pronomenVon(n.artikel)) return `bei „${n.wort}“ fehlt der, die oder das`;
  return pruefeBild(n.bild, n.wort);
}

function nomenListe(liste, mindestens, name, mehrzahl = name) {
  const f = [];
  if (!istListe(liste) || liste.length < mindestens) f.push(`braucht mindestens ${mindestens} ${mindestens === 1 ? name : mehrzahl}`);
  else liste.forEach((n, i) => { const p = pruefeNomen(n); if (p) f.push(`${name} ${i + 1}: ${p}`); });
  return f;
}

/** @returns {string[]} Meldungen (leer = in Ordnung) */
export function pruefeAufgabe(a) {
  const f = [];
  if (!a || typeof a !== "object") return ["ist leer"];
  if (!istText(a.id)) f.push("hat keine Kennung");
  if (!TYPEN.includes(a.typ)) return [...f, `unbekannter Aufgabentyp „${a.typ}“`];
  if (!STUFEN.includes(a.stufe)) f.push("hat keine gültige Stufe");
  switch (a.typ) {
    case "sortieren":
      f.push(...nomenListe(a.nomen, 2, "Bildkarte", "Bildkarten"));
      if (istListe(a.nomen) && a.nomen.length > MAX_BILDKARTEN) f.push(`hat mehr als ${MAX_BILDKARTEN} Bildkarten`);
      break;
    case "hoersaetze":
      if (!istListe(a.saetze) || !a.saetze.length) f.push("braucht mindestens 1 Satz");
      else a.saetze.forEach((s, i) => {
        if (!istText(s?.text)) f.push(`Satz ${i + 1} ist leer`);
        const p = pruefeNomen(s?.nomen);
        if (p) f.push(`Satz ${i + 1}: ${p}`);
      });
      break;
    case "lueckentext": {
      if (!istText(a.text)) { f.push("Text fehlt"); break; }
      const l = baueLueckentext(a.text, a.luecken ?? []);
      f.push(...l.fehler);
      if (!l.luecken.length) f.push("hat keine Lücken");
      break;
    }
    case "stellvertreter": {
      if (!istText(a.text)) { f.push("Text fehlt"); break; }
      const s = bereiteStellvertreterVor(a.text, a.gruppen ?? []);
      f.push(...s.fehler);
      if (!s.gruppen.some((g) => !g.erste)) f.push("braucht ein Tier, das mindestens zweimal genannt wird");
      break;
    }
    case "fehlerdetektiv": {
      if (!istText(a.text)) { f.push("Text fehlt"); break; }
      const d = bereiteDetektivVor(a.text, a.fehler ?? []);
      f.push(...d.probleme);
      if (!d.fehler.length) f.push("hat keine falschen Wörter");
      break;
    }
    case "raetsel":
      if (!istListe(a.eintraege) || !a.eintraege.length) f.push("braucht mindestens 1 Rätsel");
      else a.eintraege.forEach((e, i) => {
        if (!istText(e?.saetze)) f.push(`Rätsel ${i + 1}: Rätselsätze fehlen`);
        const p = pruefeNomen(e?.loesung);
        if (p) f.push(`Rätsel ${i + 1}: Lösung ${p}`);
        if (!istListe(e?.ablenker) || !e.ablenker.length) f.push(`Rätsel ${i + 1}: braucht mindestens 1 anderes Bild zur Auswahl`);
        else e.ablenker.forEach((n, k) => { const p = pruefeNomen(n); if (p) f.push(`Rätsel ${i + 1}: anderes Bild ${k + 1}: ${p}`); });
        const loesung = String(e?.loesung?.wort ?? "").trim().toLowerCase();
        if (loesung && istListe(e?.ablenker) && e.ablenker.some((x) => String(x?.wort ?? "").trim().toLowerCase() === loesung)) {
          f.push(`Rätsel ${i + 1}: „${e.loesung.wort}“ ist Lösung und zugleich ein anderes Bild`);
        }
      });
      break;
    case "raetselWerkstatt":
      f.push(...nomenListe(a.tiere, 2, "Tier", "Tiere"));
      if (!istListe(a.satzanfaenge) || !a.satzanfaenge.filter(istText).length) f.push("braucht Satzanfänge");
      if (!(a.minSaetze >= 1 && a.maxSaetze >= a.minSaetze)) f.push("Anzahl der Sätze stimmt nicht");
      break;
    case "freitext":
      if (!istText(a.auftrag)) f.push("Arbeitsauftrag fehlt");
      if (!(a.minSaetze >= 1)) f.push("Mindestanzahl Sätze fehlt");
      break;
  }
  return f;
}

/**
 * Prüft ein ganzes Paket. Ungültige Aufgaben werden aussortiert, nie ein Absturz.
 * @returns {{ ok: boolean, paket: object|null, meldungen: string[], ungueltig: string[] }}
 */
export function validiere(paket) {
  const meldungen = [];
  if (!paket || typeof paket !== "object") return { ok: false, paket: null, meldungen: ["Die Datei enthält kein Aufgabenpaket."], ungueltig: [] };
  if (!istText(paket.id)) meldungen.push("Das Paket hat keine Kennung.");
  if (!istText(paket.titel)) meldungen.push("Das Paket hat keinen Namen.");
  if (!istListe(paket.aufgaben)) {
    meldungen.push("Das Paket enthält keine Aufgaben.");
    return { ok: false, paket: null, meldungen, ungueltig: [] };
  }
  const ungueltig = [];
  const ids = new Set();
  const aufgaben = paket.aufgaben.filter((a, i) => {
    const f = pruefeAufgabe(a);
    if (a?.id && ids.has(a.id)) f.push("Kennung kommt doppelt vor");
    if (a?.id) ids.add(a.id);
    if (f.length) {
      const name = a?.titel ? ` („${a.titel}“)` : "";
      meldungen.push(...f.map((x) => `Aufgabe ${i + 1}${name}: ${x}.`));
      ungueltig.push(a?.id ?? `#${i + 1}`);
      return false;
    }
    return true;
  });
  const ok = istText(paket.id) && istText(paket.titel);
  return { ok, paket: ok ? { ...paket, aufgaben } : null, meldungen, ungueltig };
}

/**
 * Hebt ältere Pakete auf die aktuelle schemaVersion.
 * v0 = Paket ohne schemaVersion (Rätsel als Einzelaufgaben mit loesung/saetze).
 */
export function migriere(roh) {
  if (!roh || typeof roh !== "object") return { ok: false, meldung: "Die Datei enthält kein Aufgabenpaket." };
  const version = roh.schemaVersion ?? 0;
  if (typeof version !== "number" || version < 0) return { ok: false, meldung: "Die Version des Pakets ist unbekannt." };
  if (version > SCHEMA_VERSION) {
    return { ok: false, meldung: "Dieses Paket ist für eine neuere Version der App. Bitte die App neu laden und es nochmal versuchen." };
  }
  let p = structuredClone(roh);
  if (version < 1) {
    p.aufgaben = (p.aufgaben ?? []).map((a) => {
      const neu = { sichtbar: true, stufe: "alle", ...a };
      if (a?.typ === "raetsel" && !a.eintraege && a.loesung) {
        neu.eintraege = [{ saetze: a.saetze, loesung: a.loesung, ablenker: a.ablenker ?? [] }];
        delete neu.loesung; delete neu.saetze; delete neu.ablenker;
      }
      return neu;
    });
    p.erstelltAm = p.erstelltAm ?? new Date(0).toISOString();
    p.schemaVersion = 1;
  }
  return { ok: true, paket: p };
}

/** Text (Datei-Inhalt) → geprüftes Paket */
export function ladeAusText(text) {
  let roh;
  try { roh = JSON.parse(text); } catch { return { ok: false, meldungen: ["Die Datei ist kein Aufgabenpaket (kein lesbarer Inhalt)."] }; }
  const m = migriere(roh);
  if (!m.ok) return { ok: false, meldungen: [m.meldung] };
  const v = validiere(m.paket);
  return { ok: v.ok, paket: v.paket, meldungen: v.meldungen };
}

export function alsText(paket) {
  const { schreibgeschuetzt, ...rest } = paket;
  return JSON.stringify({ ...rest, schemaVersion: SCHEMA_VERSION }, null, 2);
}

/* ---------------- Welche Aufgaben in welcher Kachel ---------------- */

export const KACHELN = Object.freeze([1, 2, 3, "raetsel", "schreiben"]);

export function aufgabenFuerKachel(paket, kachel) {
  const sichtbar = (paket?.aufgaben ?? []).filter((a) => a.sichtbar !== false);
  if (kachel === "raetsel") return sichtbar.filter((a) => a.typ === "raetsel");
  if (kachel === "schreiben") return sichtbar.filter((a) => a.typ === "freitext");
  const n = Number(kachel);
  return sichtbar.filter((a) => a.typ !== "raetsel" && a.typ !== "freitext" && (a.stufe === n || a.stufe === "alle"));
}
