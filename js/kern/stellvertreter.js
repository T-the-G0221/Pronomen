// Stellvertreter-Profi: Regel „erste Nennung bleibt“.
// Erste Nennung eines Nomens → richtig ist nur „bleibt“.
// Jede weitere Nennung → richtig ist das Pronomen (aus dem Artikel abgeleitet).

import { gross } from "./grammatik.js";
import { analysiere, gruppeImBereich } from "./textanalyse.js";

export const BLEIBT = "bleibt";

/** Vorschlag für den Editor: alle Nomen-Gruppen am Satzanfang. */
export function schlageGruppenVor(text) {
  return analysiere(text).gruppen.map((g) => ({ von: g.von, bis: g.bis }));
}

/**
 * @param {string} text
 * @param {{von:number, bis:number}[]} bereiche
 */
export function bereiteVor(text, bereiche = []) {
  const fehler = [];
  const gesehen = new Set();
  const gruppen = [];
  [...bereiche].sort((a, b) => a.von - b.von).forEach((b, n) => {
    const g = gruppeImBereich(text, b.von, b.bis);
    if (!g) {
      fehler.push(`Markierung ${n + 1} ist keine Nomen-Gruppe mit der, die oder das.`);
      return;
    }
    const erste = !gesehen.has(g.schluessel);
    gesehen.add(g.schluessel);
    gruppen.push({
      id: `g${g.von}`, von: g.von, bis: g.bis, text: g.text, artikel: g.artikel, nomen: g.nomen,
      pronomen: g.pronomen, satzanfang: g.satzanfang, erste,
      richtig: erste ? BLEIBT : g.pronomen,
      loesung: erste ? g.text : (g.satzanfang ? gross(g.pronomen) : g.pronomen),
    });
  });
  return { gruppen, fehler };
}

export function pruefeGruppe(gruppe, wahl) {
  const w = String(wahl).toLowerCase();
  if (gruppe.erste) {
    return w === BLEIBT
      ? { ok: true }
      : { ok: false, grund: "erste-nennung", meldung: "Woher wissen wir dann, wer gemeint ist?" };
  }
  if (w === gruppe.pronomen) return { ok: true };
  if (w === BLEIBT) return { ok: false, grund: "langweilig", meldung: "Das klingt langweilig. Probier ein Pronomen!" };
  return { ok: false, grund: "falsches-pronomen",
    meldung: `Passt „${gruppe.satzanfang ? gross(w) : w}“ zu „${gruppe.artikel} ${gruppe.nomen}“?` };
}

/** Text nach dem Ersetzen (alle weiteren Nennungen → Pronomen). */
export function nachherText(text, gruppen) {
  let ergebnis = "";
  let pos = 0;
  for (const g of [...gruppen].sort((a, b) => a.von - b.von)) {
    ergebnis += text.slice(pos, g.von) + g.loesung;
    pos = g.bis;
  }
  return ergebnis + text.slice(pos);
}
