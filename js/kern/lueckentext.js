// Lückentext: Die Lehrerin schreibt einen Text MIT Pronomen und tippt Wörter an.
// Lücke auf einem Pronomen   → richtige Antwort = Pronomen des Bezugs (aus dem Artikel abgeleitet).
// Lücke auf einer Nomen-Gruppe (2. Nennung) → richtige Antwort = deren Pronomen.
// Die erste Nennung eines Nomens kann keine Lücke werden.

import { PRONOMEN, gross } from "./grammatik.js";
import { analysiere, saetze } from "./textanalyse.js";

export const FALSCH_VORSCHLAG = Object.freeze({ er: "sie", sie: "es", es: "er" });

/** Was wäre die Lücke an Position `von`? */
export function lueckeAn(text, von, analyse = analysiere(text)) {
  const p = analyse.pronomen.find((x) => x.von === von);
  if (p) {
    return { ok: true, von: p.von, bis: p.bis, typ: "pronomen", richtig: p.bezug ? p.bezug.pronomen : p.klein,
      satzanfang: p.satzanfang, original: p.wort, bezug: p.bezug };
  }
  const g = analyse.gruppen.find((x) => x.von === von);
  if (g) {
    if (g.erste) return { ok: false, fehler: "erste-nennung", meldung: "Das ist die erste Nennung – sie bleibt stehen. Sonst weiß niemand, wer gemeint ist." };
    const bezug = analyse.gruppen.find((x) => x.schluessel === g.schluessel && x.erste);
    return { ok: true, von: g.von, bis: g.bis, typ: "gruppe", richtig: g.pronomen, satzanfang: g.satzanfang, original: g.text, bezug };
  }
  return { ok: false, fehler: "kein-ziel", meldung: "Hier kann keine Lücke sein. Bitte auf er, sie, es oder ein wiederholtes Tier tippen." };
}

/** Alle Stellen, die eine Lücke werden können (für die Lehrkraft-Ansicht). */
export function moeglicheLuecken(text) {
  const a = analysiere(text);
  return [
    ...a.pronomen.map((p) => ({ von: p.von, bis: p.bis, typ: "pronomen" })),
    ...a.gruppen.filter((g) => !g.erste).map((g) => ({ von: g.von, bis: g.bis, typ: "gruppe" })),
  ].sort((x, y) => x.von - y.von);
}

const anzeige = (p, satzanfang) => (satzanfang ? gross(p) : p);

/**
 * Baut die Kinder-Ansicht.
 * @param {string} text
 * @param {{von:number, bis:number, falsch?:string}[]} luecken
 * @returns {{ saetze: {teile: object[], vorlesen: string}[], luecken: object[], fehler: string[] }}
 */
export function baueLueckentext(text, luecken = []) {
  const a = analysiere(text);
  const fehler = [];
  const fertig = [];
  [...luecken].sort((x, y) => x.von - y.von).forEach((l, n) => {
    const info = lueckeAn(text, l.von, a);
    if (!info.ok || info.bis !== l.bis) {
      fehler.push(`Lücke ${n + 1} passt nicht mehr zum Text.`);
      return;
    }
    if (fertig.length && fertig.at(-1).bis > info.von) {
      fehler.push(`Lücke ${n + 1} überschneidet sich mit einer anderen.`);
      return;
    }
    let falsch = (l.falsch ?? "").toLowerCase();
    if (!PRONOMEN.includes(falsch) || falsch === info.richtig) falsch = FALSCH_VORSCHLAG[info.richtig];
    const optionen = PRONOMEN.filter((p) => p === info.richtig || p === falsch);   // immer Reihenfolge er, sie, es
    fertig.push({
      id: `l${info.von}`, von: info.von, bis: info.bis, typ: info.typ,
      richtig: info.richtig, falsch, satzanfang: info.satzanfang,
      optionen: optionen.map((p) => ({ pronomen: p, anzeige: anzeige(p, info.satzanfang) })),
      loesung: anzeige(info.richtig, info.satzanfang),
    });
  });

  const ergebnisSaetze = saetze(text).map((s) => {
    const teile = [];
    let pos = s.von;
    for (const l of fertig) {
      if (l.von < s.von || l.bis > s.bis) continue;
      if (l.von > pos) teile.push({ text: text.slice(pos, l.von) });
      teile.push({ luecke: l });
      pos = l.bis;
    }
    if (pos < s.bis) teile.push({ text: text.slice(pos, s.bis) });
    const vorlesen = teile.map((t) => (t.luecke ? " … " : t.text)).join("").replace(/\s+/g, " ").trim();
    return { teile, vorlesen };
  });

  return { saetze: ergebnisSaetze, luecken: fertig, fehler };
}

export function pruefeLuecke(luecke, wahl) {
  return String(wahl).toLowerCase() === luecke.richtig;
}

/** Der fertige Text (alle Lücken mit der richtigen Lösung). */
export function geloesterText(text, luecken) {
  const { saetze: s } = baueLueckentext(text, luecken);
  return s.map((satz) => satz.teile.map((t) => (t.luecke ? t.luecke.loesung : t.text)).join("")).join(" ");
}
