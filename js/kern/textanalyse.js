// Textanalyse ohne KI: feste, nachvollziehbare Regeln.
//
// Nomen-Gruppe = der/die/das (+ höchstens zwei kleingeschriebene Adjektive) + großgeschriebenes
// Wort, und zwar AM SATZANFANG (das Subjekt). So wird „in der Sonne“ nicht für ein Tier gehalten.
// Bezug eines Pronomens = die letzte Nomen-Gruppe davor.
// Alle Positionen sind Zeichen-Bereiche: von (inklusive) bis (exklusive).

import { ARTIKEL, PRONOMEN, gross, pronomenVon } from "./grammatik.js";

const WORT = /\p{L}+/gu;
const NICHT_NOMINATIV = ["ihm", "ihn", "ihr", "ihnen"];
const MEHRZAHL = ["hunde", "katzen", "kühe", "pferde", "schweine", "schafe", "enten", "hasen", "hähne",
  "hühner", "tiere", "kinder", "ziegen", "gänse", "mäuse", "vögel"];
const ADJEKTIV_ENDUNG = /(e|en|er|es|em)$/;

export function istGross(w) {
  return /^\p{Lu}/u.test(w);
}

/** Alle Wörter mit Position und „Satzanfang“-Markierung. */
export function tokenisiere(text) {
  const woerter = [];
  let satzNr = 1;
  let letztesEnde = 0;
  for (const m of String(text ?? "").matchAll(WORT)) {
    const zwischen = text.slice(letztesEnde, m.index);
    const neuerSatz = woerter.length === 0 || /[.!?\n]/.test(zwischen);
    if (neuerSatz && woerter.length) satzNr++;
    woerter.push({ wort: m[0], von: m.index, bis: m.index + m[0].length, satzanfang: neuerSatz, satzNr, index: woerter.length });
    letztesEnde = m.index + m[0].length;
  }
  return woerter;
}

/** Sätze als Bereiche. Trennung an . ! ? und Zeilenumbruch. */
export function saetze(text) {
  const ergebnis = [];
  const re = /[^.!?\n]+[.!?]*/g;
  for (const m of String(text ?? "").matchAll(re)) {
    const roh = m[0];
    const anfang = m.index + (roh.length - roh.trimStart().length);
    const inhalt = roh.trim();
    if (!inhalt || !/\p{L}/u.test(inhalt)) continue;
    ergebnis.push({ von: anfang, bis: anfang + inhalt.length, text: inhalt });
  }
  return ergebnis;
}

/** Versucht ab Wort i eine Nomen-Gruppe zu lesen (ohne Satzanfang-Prüfung). */
export function leseGruppe(text, woerter, i) {
  const artikel = woerter[i];
  if (!artikel || !ARTIKEL[artikel.wort.toLowerCase()]) return null;
  let k = i + 1;
  let adjektive = 0;
  while (woerter[k]) {
    const zwischen = text.slice(woerter[k - 1].bis, woerter[k].von);
    if (!/^\s+$/.test(zwischen)) return null;
    const w = woerter[k].wort;
    if (istGross(w)) {
      return {
        von: artikel.von,
        bis: woerter[k].bis,
        artikel: artikel.wort.toLowerCase(),
        nomen: w,
        schluessel: w.toLowerCase(),
        pronomen: pronomenVon(artikel.wort),
        wortVon: i,
        wortBis: k,
        satzanfang: artikel.satzanfang,
        satzNr: artikel.satzNr,
        text: text.slice(artikel.von, woerter[k].bis),
      };
    }
    if (adjektive >= 2 || !ADJEKTIV_ENDUNG.test(w) || PRONOMEN.includes(w.toLowerCase())) return null;
    adjektive++;
    k++;
  }
  return null;
}

/**
 * Analysiert einen Text.
 * @returns {{ woerter, gruppen, pronomen, hinweise }}
 */
export function analysiere(text) {
  text = String(text ?? "");
  const woerter = tokenisiere(text);
  const gruppen = [];
  const pronomen = [];
  const hinweise = [];
  const gesehen = new Set();
  let letzte = null;

  for (let i = 0; i < woerter.length; i++) {
    const w = woerter[i];
    const klein = w.wort.toLowerCase();

    if (w.satzanfang && ARTIKEL[klein]) {
      const g = leseGruppe(text, woerter, i);
      if (g) {
        g.erste = !gesehen.has(g.schluessel);
        gesehen.add(g.schluessel);
        gruppen.push(g);
        letzte = g;
        if (g.schluessel === "mädchen") {
          hinweise.push({ art: "warn", code: "maedchen", satzNr: g.satzNr, von: g.von, bis: g.bis,
            text: `Satz ${g.satzNr}: „${g.text}“ ist eine Stolperfalle – man sagt meist „sie“, obwohl der Artikel „das“ ist. Für Klasse 2 besser ein anderes Wort wählen.` });
        } else if (MEHRZAHL.includes(g.schluessel)) {
          hinweise.push({ art: "warn", code: "mehrzahl", satzNr: g.satzNr, von: g.von, bis: g.bis,
            text: `Satz ${g.satzNr}: „${g.text}“ sieht nach Mehrzahl aus. Die Kinder üben nur er, sie, es für EIN Tier.` });
        }
        i = g.wortBis;
        continue;
      }
    }

    if (PRONOMEN.includes(klein)) {
      const passend = letzte ? letzte.pronomen === klein : null;
      const p = { von: w.von, bis: w.bis, wort: w.wort, klein, satzanfang: w.satzanfang, satzNr: w.satzNr,
        bezug: letzte, passt: passend };
      pronomen.push(p);
      if (!letzte) {
        hinweise.push({ art: "warn", code: "ohne-bezug", satzNr: w.satzNr, von: w.von, bis: w.bis,
          text: `Satz ${w.satzNr}: Wer ist mit „${w.wort}“ gemeint? Vorher wurde noch kein Tier mit der, die oder das genannt.` });
      } else if (!passend) {
        const richtig = w.satzanfang ? gross(letzte.pronomen) : letzte.pronomen;
        hinweise.push({ art: "warn", code: "passt-nicht", satzNr: w.satzNr, von: w.von, bis: w.bis,
          text: `Satz ${w.satzNr}: „${w.wort}“ passt nicht zu „${letzte.artikel} ${letzte.nomen}“. Gemeint ist wohl „${richtig}“.` });
      }
      continue;
    }

    if (NICHT_NOMINATIV.includes(klein)) {
      hinweise.push({ art: "info", code: "nicht-nominativ", satzNr: w.satzNr, von: w.von, bis: w.bis,
        text: `Satz ${w.satzNr}: „${w.wort}“ – das ist nicht Nominativ. Absichtlich? Die Kinder üben nur er, sie, es.` });
    } else if (klein === "mädchen") {
      hinweise.push({ art: "warn", code: "maedchen", satzNr: w.satzNr, von: w.von, bis: w.bis,
        text: `Satz ${w.satzNr}: „Mädchen“ ist eine Stolperfalle (das Mädchen → sie). Für Klasse 2 besser ein anderes Wort wählen.` });
    } else if (MEHRZAHL.includes(klein) && istGross(w.wort)) {
      hinweise.push({ art: "warn", code: "mehrzahl", satzNr: w.satzNr, von: w.von, bis: w.bis,
        text: `Satz ${w.satzNr}: „${w.wort}“ sieht nach Mehrzahl aus. Die Kinder üben nur er, sie, es für EIN Tier.` });
    } else if (w.satzanfang && istGross(w.wort) && woerter[i + 1] && istGross(woerter[i + 1].wort)
               && /^\s+$/.test(text.slice(w.bis, woerter[i + 1].von))) {
      hinweise.push({ art: "info", code: "artikel-fehlt", satzNr: w.satzNr, von: w.von, bis: woerter[i + 1].bis,
        text: `Satz ${w.satzNr}: „${w.wort} ${woerter[i + 1].wort}“ – hier fehlt der, die oder das. Ohne Artikel weiß die App nicht, ob er, sie oder es passt.` });
    }
  }
  return { woerter, gruppen, pronomen, hinweise };
}

/** Findet die Nomen-Gruppe, die in einem vorgegebenen Bereich steht (für Lehrkraft-Auswahl). */
export function gruppeImBereich(text, von, bis) {
  const woerter = tokenisiere(text);
  const i = woerter.findIndex((w) => w.von === von);
  if (i < 0) return null;
  const g = leseGruppe(text, woerter, i);
  return g && g.bis === bis ? g : null;
}
