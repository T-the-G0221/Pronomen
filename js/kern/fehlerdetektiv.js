// Fehlerdetektiv: Die Lehrerin schreibt den RICHTIGEN Text und markiert Pronomen,
// die falsch angezeigt werden. Das Kind findet sie und wählt das richtige Pronomen.

import { PRONOMEN, wieVorbild } from "./grammatik.js";
import { analysiere, tokenisiere } from "./textanalyse.js";

export const FALSCH_VORSCHLAG = Object.freeze({ er: "sie", sie: "es", es: "er" });

/**
 * @param {string} text  korrekter Text
 * @param {{von:number, bis:number, falsch?:string}[]} fehler
 * @returns {{ woerter: object[], fehler: object[], probleme: string[] }}
 *   woerter: alle Wörter in Anzeige-Reihenfolge, inkl. Zwischenraum davor (`vor`)
 */
export function bereiteVor(text, fehler = []) {
  const a = analysiere(text);
  const probleme = [];
  const fehlerListe = [];
  for (const [n, f] of [...fehler].sort((x, y) => x.von - y.von).entries()) {
    const p = a.pronomen.find((x) => x.von === f.von && x.bis === f.bis);
    if (!p) { probleme.push(`Fehler ${n + 1} steht nicht mehr auf er, sie oder es.`); continue; }
    let falsch = String(f.falsch ?? "").toLowerCase();
    if (!PRONOMEN.includes(falsch) || falsch === p.klein) falsch = FALSCH_VORSCHLAG[p.klein];
    fehlerListe.push({ id: `f${p.von}`, von: p.von, bis: p.bis, richtig: p.klein, original: p.wort,
      falsch, angezeigt: wieVorbild(falsch, p.wort), satzanfang: p.satzanfang });
  }
  const woerter = [];
  let pos = 0;
  for (const w of tokenisiere(text)) {
    const f = fehlerListe.find((x) => x.von === w.von);
    woerter.push({ vor: text.slice(pos, w.von), wort: f ? f.angezeigt : w.wort, von: w.von, bis: w.bis, fehler: f ?? null });
    pos = w.bis;
  }
  return { woerter, fehler: fehlerListe, rest: text.slice(pos), probleme };
}

/** Kind tippt ein Wort an: ist es ein Fehler? */
export function pruefeAntippen(wort) {
  return wort.fehler ? "fehler" : "passt";
}

/** Kind wählt für einen gefundenen Fehler ein Pronomen. */
export function pruefeKorrektur(fehler, wahl) {
  return String(wahl).toLowerCase() === fehler.richtig;
}
