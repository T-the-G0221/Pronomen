// Editor Tier-Rätsel: Rätselsätze, Lösung und bis zu 3 andere Bilder.

import { el, esc } from "../../../ui/dom.js";
import { leererRaetselEintrag } from "../../../kern/editor.js";
import { abschnitt, nomenFeld, nomenListe } from "./felder.js";

export function baue(ctx) {
  const a = abschnitt(1, "Rätsel", "Die Kinder lesen (oder hören) die Rätselsätze und tippen auf eines von bis zu 4 Bildern.");
  const liste = el(`<div class="lk-karten"></div>`);
  const plus = el(`<button type="button" class="lk-knopf lk-knopf--klein">+ Rätsel</button>`);
  a.append(liste, plus);
  let eintraege = structuredClone(ctx.aufgabe().eintraege ?? []);
  const melde = () => ctx.aendere({ eintraege: structuredClone(eintraege) });

  const zeichne = () => {
    liste.innerHTML = "";
    eintraege.forEach((e, i) => {
      const karte = el(`<div class="lk-karte lk-raetselkarte">
        <div class="lk-zeile"><b>Rätsel ${i + 1}</b>${eintraege.length > 1 ? `<button type="button" class="lk-entfernen" aria-label="Rätsel ${i + 1} entfernen">✕</button>` : ""}</div>
        <label class="lk-feld">Rätselsätze<textarea class="lk-textfeld" rows="2" placeholder="z. B. Er hat lange Ohren. Er hoppelt schnell.">${esc(e.saetze ?? "")}</textarea></label>
        <span class="lk-feldname">Lösung</span><div data-loesung></div>
        <span class="lk-feldname">Andere Bilder (bis zu 3)</span><div data-ablenker></div></div>`);
      karte.querySelector("textarea").addEventListener("input", (ev) => { eintraege[i].saetze = ev.target.value; melde(); });
      karte.querySelector("[data-loesung]").appendChild(nomenFeld(e.loesung, { signal: ctx.signal, platzhalter: "z. B. der Hase", beschriftung: `Rätsel ${i + 1}: Lösung`,
        aendere: (n) => { eintraege[i].loesung = n ?? { wort: "", artikel: "" }; melde(); } }));
      karte.querySelector("[data-ablenker]").appendChild(nomenListe({ liste: e.ablenker, max: 3, neuText: "+ anderes Bild", signal: ctx.signal,
        platzhalter: "z. B. die Katze", aendere: (l) => { eintraege[i].ablenker = l; melde(); } }));
      karte.querySelector(".lk-entfernen")?.addEventListener("click", () => { eintraege.splice(i, 1); zeichne(); melde(); });
      liste.appendChild(karte);
    });
  };
  plus.addEventListener("click", () => { eintraege.push(leererRaetselEintrag()); zeichne(); melde(); });
  zeichne();
  return a;
}
