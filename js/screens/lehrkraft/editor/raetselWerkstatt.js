// Editor Rätsel-Werkstatt: Tiere zur Auswahl, Satzanfänge, Anzahl der Sätze.

import { el } from "../../../ui/dom.js";
import { abschnitt, nomenListe, bausteinListe, zahlWahl } from "./felder.js";

export function baue(ctx) {
  const box = el(`<div></div>`);
  const a1 = abschnitt(1, "Geheime Tiere", "Jedes Kind bekommt eines dieser Tiere und schreibt ein Rätsel dazu. Mindestens 2.");
  a1.appendChild(nomenListe({ liste: ctx.aufgabe().tiere, neuText: "+ Tier", signal: ctx.signal, aendere: (tiere) => ctx.aendere({ tiere }) }));
  const a2 = abschnitt(2, "Satzanfänge", "Bausteine nach dem Pronomen, z. B. „hat“ → „Er hat …“.");
  a2.appendChild(bausteinListe({ liste: ctx.aufgabe().satzanfaenge, platzhalter: "z. B. frisst", aendere: (satzanfaenge) => ctx.aendere({ satzanfaenge }) }));
  const a3 = abschnitt(3, "Wie viele Sätze?");
  let { minSaetze: min = 2, maxSaetze: max = 3 } = ctx.aufgabe();
  a3.append(
    el(`<span class="lk-feldname">Mindestens</span>`),
    zahlWahl({ wert: min, beschriftung: "Mindestens Sätze", aendere: (z) => { min = z; ctx.aendere({ minSaetze: z }); } }),
    el(`<span class="lk-feldname">Höchstens</span>`),
    zahlWahl({ wert: max, beschriftung: "Höchstens Sätze", aendere: (z) => { max = z; ctx.aendere({ maxSaetze: z }); } }),
  );
  box.append(a1, a2, a3);
  return box;
}
