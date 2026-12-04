// Lehrkraft-Bereich: Einstellungen des Geräts.

import { el } from "../../ui/dom.js";
import { rahmen } from "./rahmen.js";
import { einstellungen, setze } from "../../einstellungen.js";
import { imNotbetrieb, dauerhaftAnfragen } from "../../speicher/daten.js";

export async function zeigeEinstellungen(app) {
  const dauerhaft = await dauerhaftAnfragen();
  const zeichne = () => {
    const e = einstellungen();
    const main = rahmen(app, "einstellungen");
    main.append(...el(`<div>
        <h1>Einstellungen</h1>
        <p class="lk-hinweis">Texte der Kinder ansehen und Aufgaben verteilen kommen mit den nächsten Ausbaustufen.</p>
        <label class="lk-schalter"><input type="checkbox" data-e="ruhig" ${e.ruhig ? "checked" : ""}>
          <span><b>Ruhiger Modus</b><br>Keine Effekttöne, kein Konfetti, kurze Feste. Vorlesen bleibt.</span></label>
        <label class="lk-schalter"><input type="checkbox" data-e="sprechen" ${e.sprechen ? "checked" : ""}>
          <span><b>Maskottchen spricht</b><br>Lob und Hinweise werden vorgelesen. Aus: nur Sprechblase und ein kurzer Ton.
          Tipp: Wenn alle Kinder gleichzeitig spielen, besser mit Kopfhörern.</span></label>
        <label class="lk-schalter"><input type="checkbox" data-e="effekttoene" ${e.effekttoene ? "checked" : ""}>
          <span><b>Effekttöne</b><br>Kurze, leise Töne bei richtigen Antworten.</span></label>
        <p class="lk-status">Speicher: ${imNotbetrieb() ? "⚠ Dieses iPad kann gerade nichts speichern (z. B. privates Fenster)." : dauerhaft ? "✓ dauerhaft gespeichert" : "gespeichert (der Browser darf alte Daten löschen – bitte die installierte App benutzen)"}</p>
        <button class="lk-knopf" data-demos>Erklär-Demos wieder beim ersten Öffnen zeigen</button>
      </div>`).children);
    app.querySelectorAll("[data-e]").forEach((i) => i.addEventListener("change", async () => { await setze({ [i.dataset.e]: i.checked }); }));
    app.querySelector("[data-demos]").addEventListener("click", async (ev) => { await setze({ demosGesehen: {} }); ev.target.textContent = "✓ Erledigt"; });
  };
  zeichne();
}
