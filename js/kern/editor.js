// Logik für die Aufgaben-Editoren der Lehrkraft. Reine Funktionen ohne DOM.

import { zerlegeNomen, pronomenVon, PRONOMEN, gross } from "./grammatik.js";
import { analysiere } from "./textanalyse.js";
import { lueckeAn } from "./lueckentext.js";
import { gruppeImBereich } from "./textanalyse.js";
import { bildVorschlag } from "./bilder.js";
import { TYP_INFO, neueId } from "./verwaltung.js";

export const FALSCH_VORSCHLAG = Object.freeze({ er: "sie", sie: "es", es: "er" });

/* ---------- Neue Aufgabe ---------- */
const ANWEISUNG = {
  sortieren: "Bring jedes Tier in sein Haus: er, sie oder es.",
  hoersaetze: "Hör gut zu. Wer ist gemeint: er, sie oder es?",
  lueckentext: "Welches Wort passt in die Lücke?",
  stellvertreter: "Mach die Geschichte schöner. Tippe auf die Tiere.",
  fehlerdetektiv: "Hier sind Wörter falsch. Findest du sie?",
  raetsel: "Welches Tier ist gemeint?",
  raetselWerkstatt: "Denk dir ein Tier aus und bau ein Rätsel.",
  freitext: "",
};
const STUFE = { sortieren: 1, hoersaetze: 1, lueckentext: 2, stellvertreter: 3, fehlerdetektiv: 3, raetsel: "alle", raetselWerkstatt: 3, freitext: "alle" };

export function neueAufgabe(typ, id = neueId("a")) {
  const basis = { id, typ, stufe: STUFE[typ] ?? "alle", sichtbar: true, titel: TYP_INFO[typ]?.name ?? typ, anweisung: ANWEISUNG[typ] ?? "" };
  switch (typ) {
    case "sortieren": return { ...basis, nomen: [] };
    case "hoersaetze": return { ...basis, saetze: [] };
    case "lueckentext": return { ...basis, text: "", luecken: [] };
    case "stellvertreter": return { ...basis, text: "", gruppen: [] };
    case "fehlerdetektiv": return { ...basis, text: "", fehler: [] };
    case "raetsel": return { ...basis, eintraege: [leererRaetselEintrag()] };
    case "raetselWerkstatt": return { ...basis, tiere: [], satzanfaenge: ["hat", "kann", "macht"], minSaetze: 2, maxSaetze: 3 };
    case "freitext": return { ...basis, auftrag: "", bild: null, satzanfaenge: [], minSaetze: 3 };
    default: return basis;
  }
}
export const leererRaetselEintrag = () => ({ saetze: "", loesung: { wort: "", artikel: "" }, ablenker: [] });

/* ---------- Nomen-Eingabe „die Ente“ ---------- */
export const nomenAlsText = (n) => (n ? [n.artikel, n.wort].filter(Boolean).join(" ") : "");

/**
 * Eingabe → Nomen. Ungültige Eingaben werden trotzdem behalten (Artikel leer), damit nichts
 * verloren geht; die Prüfung meldet dann „fehlt der, die oder das“.
 * Das Bild wird vorgeschlagen, solange die Lehrkraft keins selbst gewählt hat.
 */
export function nomenAusEingabe(eingabe, alt = null) {
  const z = zerlegeNomen(eingabe);
  const roh = String(eingabe ?? "").trim().replace(/\s+/g, " ");
  const wort = z.ok ? z.wort : roh;
  const altVorschlag = alt ? bildVorschlag(alt.wort) : null;
  const altWarAutomatisch = !alt?.bild || (altVorschlag && altVorschlag.quelle === alt.bild.quelle && altVorschlag.wert === alt.bild.wert);
  const bild = altWarAutomatisch ? bildVorschlag(wort) : alt.bild;
  const nomen = { wort, artikel: z.ok ? z.artikel : "", ...(bild ? { bild } : {}) };
  return { nomen, meldung: z.ok ? null : z.meldung, pronomen: z.ok ? z.pronomen : null };
}

/* ---------- Markierungen nach Textänderungen nachführen ---------- */
/**
 * Verschiebt Bereiche {von, bis, …}, wenn der Text geändert wurde. Bereiche vor der Änderung
 * bleiben, Bereiche dahinter wandern mit. Bereiche IN der Änderung bleiben, wo sie waren –
 * sie passen dann meist nicht mehr und werden im Editor markiert (nicht still gelöscht).
 */
export function verschiebeBereiche(alt, neu, bereiche = []) {
  alt = String(alt ?? ""); neu = String(neu ?? "");
  if (alt === neu) return bereiche.map((b) => ({ ...b }));
  let vorne = 0;
  const max = Math.min(alt.length, neu.length);
  while (vorne < max && alt[vorne] === neu[vorne]) vorne++;
  let hinten = 0;
  while (hinten < max - vorne && alt[alt.length - 1 - hinten] === neu[neu.length - 1 - hinten]) hinten++;
  const endeAlt = alt.length - hinten;
  const delta = neu.length - alt.length;
  return bereiche.map((b) => {
    if (b.bis <= vorne) return { ...b };
    if (b.von >= endeAlt) return { ...b, von: b.von + delta, bis: b.bis + delta };
    return { ...b };
  });
}

/* ---------- Status je Markierung (gültig oder nicht) ---------- */
const sortiert = (liste) => [...(liste ?? [])].sort((a, b) => a.von - b.von);

/** Lücken: gültige mit Infos, ungültige mit Meldung */
export function lueckenStatus(text, luecken) {
  const a = analysiere(text);
  let ende = -1;
  return sortiert(luecken).map((l) => {
    const info = lueckeAn(text, l.von, a);
    if (!info.ok || info.bis !== l.bis) return { ...l, ok: false, jetzt: text.slice(l.von, l.bis) };
    if (l.von < ende) return { ...l, ok: false, jetzt: text.slice(l.von, l.bis) };
    ende = l.bis;
    let falsch = PRONOMEN.includes(l.falsch) && l.falsch !== info.richtig ? l.falsch : FALSCH_VORSCHLAG[info.richtig];
    return { ...l, ok: true, richtig: info.richtig, falsch, satzanfang: info.satzanfang, original: info.original };
  });
}

/** Fehler (Fehlerdetektiv): nur auf er/sie/es */
export function fehlerStatus(text, fehler) {
  const a = analysiere(text);
  return sortiert(fehler).map((f) => {
    const p = a.pronomen.find((x) => x.von === f.von && x.bis === f.bis);
    if (!p) return { ...f, ok: false, jetzt: text.slice(f.von, f.bis) };
    const falsch = PRONOMEN.includes(f.falsch) && f.falsch !== p.klein ? f.falsch : FALSCH_VORSCHLAG[p.klein];
    return { ...f, ok: true, richtig: p.klein, falsch, original: p.wort, satzanfang: p.satzanfang };
  });
}

/** Nomen-Gruppen (Stellvertreter) */
export function gruppenStatus(text, gruppen) {
  const gesehen = new Set();
  return sortiert(gruppen).map((g) => {
    const x = gruppeImBereich(text, g.von, g.bis);
    if (!x) return { ...g, ok: false, jetzt: text.slice(g.von, g.bis) };
    const erste = !gesehen.has(x.schluessel);
    gesehen.add(x.schluessel);
    return { ...g, ok: true, erste, pronomen: x.pronomen, text: x.text, satzanfang: x.satzanfang };
  });
}

/** Die nächste falsche Wahl im Kreis er → sie → es (ohne die richtige) */
export function naechsteFalsche(richtig, falsch) {
  const andere = PRONOMEN.filter((p) => p !== richtig);
  return andere[(andere.indexOf(falsch) + 1) % andere.length];
}

export const wieImText = (pronomen, satzanfang) => (satzanfang ? gross(pronomen) : pronomen);

/* ---------- Zusätzliche Hinweise (blockieren nichts) ---------- */
/** @returns {{art: "warn"|"info", text: string}[]} */
export function hinweiseZu(a) {
  if (!a) return [];
  const h = [];
  const ohneBild = (n, wo) => { if (n?.wort && !n.bild) h.push({ art: "info", text: `${wo}„${n.wort}“ hat noch kein Bild – die Kinder sehen dann ein Fragezeichen.` }); };
  switch (a.typ) {
    case "lueckentext": case "stellvertreter": case "fehlerdetektiv":
      return analysiere(a.text ?? "").hinweise.map(({ art, text }) => ({ art, text }));
    case "sortieren":
      (a.nomen ?? []).forEach((n) => ohneBild(n, ""));
      if ((a.nomen ?? []).length === 2) h.push({ art: "info", text: "Tipp: Mit mindestens 3 Bildkarten (je eine für er, sie, es) wird es spannender." });
      break;
    case "hoersaetze":
      (a.saetze ?? []).forEach((s, i) => {
        ohneBild(s.nomen, `Satz ${i + 1}: `);
        const g = analysiere(s.text ?? "").gruppen[0];
        if (g && s.nomen?.wort && g.nomen.toLowerCase() !== s.nomen.wort.toLowerCase()) {
          h.push({ art: "warn", text: `Satz ${i + 1}: Im Satz steht „${g.text}“, das Bild zeigt aber „${nomenAlsText(s.nomen)}“.` });
        } else if (g && s.nomen?.artikel && g.artikel !== s.nomen.artikel) {
          h.push({ art: "warn", text: `Satz ${i + 1}: Im Satz steht „${g.artikel}“, beim Bild „${s.nomen.artikel}“.` });
        }
      });
      break;
    case "raetsel":
      (a.eintraege ?? []).forEach((e, i) => {
        ohneBild(e.loesung, `Rätsel ${i + 1}: `);
        (e.ablenker ?? []).forEach((n) => ohneBild(n, `Rätsel ${i + 1}: `));
        const soll = pronomenVon(e.loesung?.artikel);
        if (!soll) return;
        for (const p of analysiere(e.saetze ?? "").pronomen) {
          if (p.klein !== soll && !p.bezug) {
            h.push({ art: "warn", text: `Rätsel ${i + 1}: „${p.wort}“ passt nicht zu „${nomenAlsText(e.loesung)}“. Gemeint ist wohl „${wieImText(soll, p.satzanfang)}“.` });
            break;
          }
        }
        if ((e.ablenker ?? []).length < 3) h.push({ art: "info", text: `Rätsel ${i + 1}: Mit 3 anderen Bildern haben die Kinder 4 zur Auswahl.` });
      });
      break;
    case "raetselWerkstatt":
      (a.tiere ?? []).forEach((n) => ohneBild(n, ""));
      break;
  }
  return h;
}
