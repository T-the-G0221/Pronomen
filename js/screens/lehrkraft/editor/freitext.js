// Editor Freies Schreiben: Arbeitsauftrag, Bild, Satzanfänge, Mindestanzahl Sätze.
// Der Arbeitsauftrag ist zugleich die Anweisung, die vorgelesen wird.

import { el, esc } from "../../../ui/dom.js";
import { nomenBild } from "../../../ui/svg/tiere.js";
import { abschnitt, bausteinListe, zahlWahl, waehleBild } from "./felder.js";

export function baue(ctx) {
  const box = el(`<div></div>`);
  const a1 = abschnitt(1, "Arbeitsauftrag", "Wird den Kindern angezeigt und vorgelesen.");
  const feld = el(`<textarea class="lk-textfeld" rows="3" aria-label="Arbeitsauftrag" placeholder="z. B. Schreibe 3 Sätze über dein Lieblingstier. Benutze er, sie oder es.">${esc(ctx.aufgabe().auftrag ?? "")}</textarea>`);
  feld.addEventListener("input", () => ctx.aendere({ auftrag: feld.value, anweisung: feld.value }));
  a1.appendChild(feld);

  const a2 = abschnitt(2, "Bild (freiwillig)");
  const bildBox = el(`<div class="lk-zeile lk-zeile--links"></div>`);
  const zeichneBild = () => {
    const b = ctx.aufgabe().bild;
    bildBox.innerHTML = `<button type="button" class="lk-nomen-bild" data-bild aria-label="Bild wählen">${b ? nomenBild({ bild: b }) : `<span class="lk-bild-leer">Bild<br>wählen</span>`}</button>
      ${b ? `<button type="button" class="lk-knopf lk-knopf--klein" data-weg>Bild entfernen</button>` : ""}`;
  };
  bildBox.addEventListener("click", async (e) => {
    if (e.target.closest("[data-weg]")) { ctx.aendere({ bild: null }); return zeichneBild(); }
    if (!e.target.closest("[data-bild]")) return;
    const bild = await waehleBild(ctx.signal);
    if (bild) { ctx.aendere({ bild }); zeichneBild(); }
  });
  zeichneBild();
  a2.appendChild(bildBox);

  const a3 = abschnitt(3, "Satzanfänge (freiwillig)", "Antippbare Bausteine für Kinder, die Hilfe brauchen.");
  a3.appendChild(bausteinListe({ liste: ctx.aufgabe().satzanfaenge, platzhalter: "z. B. Mein Tier ist …", aendere: (satzanfaenge) => ctx.aendere({ satzanfaenge }) }));
  const a4 = abschnitt(4, "Mindestens so viele Sätze");
  a4.appendChild(zahlWahl({ wert: ctx.aufgabe().minSaetze ?? 3, max: 6, beschriftung: "Mindestens Sätze", aendere: (z) => ctx.aendere({ minSaetze: z }) }));
  box.append(a1, a2, a3, a4);
  return box;
}
