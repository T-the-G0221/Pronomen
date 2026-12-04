// Editor Hör-Sätze: Satz + gemeintes Tier (mit Bild).

import { el, esc } from "../../../ui/dom.js";
import { analysiere } from "../../../kern/textanalyse.js";
import { nomenAusEingabe } from "../../../kern/editor.js";
import { abschnitt, nomenFeld } from "./felder.js";

export function baue(ctx) {
  const a = abschnitt(1, "Sätze", "Die Kinder hören den Satz und tippen auf er, sie oder es. Das Tier aus dem Satz trägt die App selbst ein – nur noch das Bild prüfen.");
  const liste = el(`<div class="lk-karten"></div>`);
  const plus = el(`<button type="button" class="lk-knopf lk-knopf--klein">+ Satz</button>`);
  a.append(liste, plus);
  let saetze = structuredClone(ctx.aufgabe().saetze ?? []);
  const melde = () => ctx.aendere({ saetze: structuredClone(saetze) });

  const zeichne = () => {
    liste.innerHTML = "";
    saetze.forEach((s, i) => {
      const karte = el(`<div class="lk-karte lk-satzkarte"><div class="lk-zeile"><b>Satz ${i + 1}</b>
        <button type="button" class="lk-entfernen" aria-label="Satz ${i + 1} entfernen">✕</button></div>
        <input type="text" class="lk-eingabe" placeholder="z. B. Der Hund bellt." aria-label="Satz ${i + 1}" value="${esc(s.text ?? "")}">
        <span class="lk-klein">Wer ist gemeint?</span></div>`);
      const feld = karte.querySelector("input");
      let nomenBox = nomenFeld(s.nomen, { signal: ctx.signal, beschriftung: `Satz ${i + 1}: Wer ist gemeint?`,
        aendere: (n) => { saetze[i].nomen = n ?? { wort: "", artikel: "" }; melde(); } });
      karte.appendChild(nomenBox);
      feld.addEventListener("input", () => { saetze[i].text = feld.value; melde(); });
      // Tier aus dem Satz übernehmen, solange noch keins eingetragen ist
      feld.addEventListener("change", () => {
        const g = analysiere(feld.value).gruppen[0];
        if (!g || saetze[i].nomen?.wort) return;
        saetze[i].nomen = nomenAusEingabe(`${g.artikel} ${g.nomen}`).nomen;
        const neu = nomenFeld(saetze[i].nomen, { signal: ctx.signal, beschriftung: `Satz ${i + 1}: Wer ist gemeint?`,
          aendere: (n) => { saetze[i].nomen = n ?? { wort: "", artikel: "" }; melde(); } });
        nomenBox.replaceWith(neu);
        nomenBox = neu;
        melde();
      });
      karte.querySelector(".lk-entfernen").addEventListener("click", () => { saetze.splice(i, 1); zeichne(); melde(); });
      liste.appendChild(karte);
    });
  };
  plus.addEventListener("click", () => {
    saetze.push({ text: "", nomen: { wort: "", artikel: "" } });
    zeichne();
    melde();
    liste.querySelector(".lk-satzkarte:last-child input")?.focus();
  });
  zeichne();
  return a;
}
