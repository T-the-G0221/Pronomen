// Lehrkraft-Bereich – kommt in M2. Bis dahin: die wichtigsten Einstellungen.

import { el } from "../../ui/dom.js";
import { einstellungen, setze } from "../../einstellungen.js";
import { THEMEN } from "../../kern/themen.js";
import { imNotbetrieb, dauerhaftAnfragen } from "../../speicher/daten.js";

export async function zeigeLehrkraft(app) {
  const dauerhaft = await dauerhaftAnfragen();
  const zeichne = () => {
    const e = einstellungen();
    app.innerHTML = "";
    app.appendChild(el(`<div class="lk">
      <header class="lk-kopf"><b>Lehrkraft-Bereich</b><a class="lk-knopf" href="#/">Zurück zur Kinder-Ansicht</a></header>
      <main class="lk-inhalt">
        <h1>Einstellungen</h1>
        <p class="lk-hinweis">Aufgaben erstellen, Texte ansehen und Verteilen kommen mit den nächsten Ausbaustufen.
        Die PIN-Sperre kommt ebenfalls mit dem Lehrkraft-Bereich.</p>
        <h2>Welten für die Kinder</h2>
        <p class="lk-hinweis">Die Kinder wählen ihre Welt selbst. Hier legst du fest, welche Welten zur Auswahl stehen.
        Ist nur eine Welt angehakt, sehen die Kinder keinen Wechsel-Knopf.</p>
        ${THEMEN.map((t) => `<label class="lk-schalter"><input type="checkbox" data-welt="${t.id}" ${e.themenFrei.includes(t.id) ? "checked" : ""} ${e.themenFrei.length === 1 && e.themenFrei[0] === t.id ? "disabled" : ""}>
          <span><b>${t.name}</b><br>Aufgaben und Belohnungen: ${t.ort}</span></label>`).join("")}
        <h2>Allgemein</h2>
        <label class="lk-schalter"><input type="checkbox" data-e="ruhig" ${e.ruhig ? "checked" : ""}>
          <span><b>Ruhiger Modus</b><br>Keine Effekttöne, kein Konfetti, kurze Feste. Vorlesen bleibt.</span></label>
        <label class="lk-schalter"><input type="checkbox" data-e="sprechen" ${e.sprechen ? "checked" : ""}>
          <span><b>Maskottchen spricht</b><br>Lob und Hinweise werden vorgelesen. Aus: nur Sprechblase und ein kurzer Ton.
          Tipp: Wenn alle Kinder gleichzeitig spielen, besser mit Kopfhörern.</span></label>
        <label class="lk-schalter"><input type="checkbox" data-e="effekttoene" ${e.effekttoene ? "checked" : ""}>
          <span><b>Effekttöne</b><br>Kurze, leise Töne bei richtigen Antworten.</span></label>
        <p class="lk-status">Speicher: ${imNotbetrieb() ? "⚠ Dieses iPad kann gerade nichts speichern (z. B. privates Fenster)." : dauerhaft ? "✓ dauerhaft gespeichert" : "gespeichert (der Browser darf alte Daten löschen – bitte die installierte App benutzen)"}</p>
        <button class="lk-knopf" data-demos>Erklär-Demos wieder beim ersten Öffnen zeigen</button>
      </main></div>`));
    app.querySelectorAll("[data-welt]").forEach((i) => i.addEventListener("change", async () => {
      const frei = THEMEN.map((t) => t.id).filter((id) => (id === i.dataset.welt ? i.checked : einstellungen().themenFrei.includes(id)));
      await setze({ themenFrei: frei });
      zeichne();
    }));
    app.querySelectorAll("[data-e]").forEach((i) => i.addEventListener("change", async () => { await setze({ [i.dataset.e]: i.checked }); }));
    app.querySelector("[data-demos]").addEventListener("click", async (ev) => { await setze({ demosGesehen: {} }); ev.target.textContent = "✓ Erledigt"; });
  };
  zeichne();
}
