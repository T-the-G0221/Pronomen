// „Als Kind testen“: eine Aufgabe im Kinder-Rahmen abspielen – ohne Fortschritt, Tiere,
// Abgaben oder „Demo gesehen“ zu speichern (spieleAufgaben mit vorschau: true).
// Adresse: #/lehrkraft/test/<paketId>/<aufgabeId>[/editor] – liegt im PIN-geschützten Bereich.

import { el, esc } from "../../ui/dom.js";
import { maskottchen } from "../../ui/svg/figuren.js";
import { rahmen } from "./rahmen.js";
import { spieleAufgaben, MODULE } from "../kind/runde.js";
import { ladeBeispielpaket, holePaket } from "../../speicher/daten.js";
import { istThemenPaket } from "../../kern/themen.js";
import { ladeBilderFuer } from "../../speicher/bilder.js";
import { lesePaket } from "../../kern/verwaltung.js";
import { pruefeAufgabe } from "../../kern/paket.js";

const paketLink = (id) => `#/lehrkraft/paket/${encodeURIComponent(id)}`;
export const testLink = (paketId, aufgabeId, ausEditor = false) =>
  `#/lehrkraft/test/${encodeURIComponent(paketId)}/${encodeURIComponent(aufgabeId)}${ausEditor ? "/editor" : ""}`;

async function ladeAufgabe(paketId, aufgabeId) {
  const paket = istThemenPaket(paketId) ? await ladeBeispielpaket(paketId) : lesePaket(await holePaket(paketId)).paket;
  return paket?.aufgaben.find((a) => a.id === aufgabeId) ?? null;
}

export async function zeigeTest(app, paketId, aufgabeId, ausEditor, signal) {
  const zurueck = ausEditor ? `${paketLink(paketId)}/aufgabe/${encodeURIComponent(aufgabeId)}` : paketLink(paketId);
  const aufgabe = await ladeAufgabe(paketId, aufgabeId);
  if (aufgabe) await ladeBilderFuer(aufgabe);
  if (signal.aborted) return;

  const hinweis = (text) => {
    const main = rahmen(app, "pakete");
    main.innerHTML = `<a class="lk-zurueck" href="${zurueck}">← Zurück</a><h1>Als Kind testen</h1><div class="lk-hinweis">${text}</div>`;
  };
  if (!aufgabe) return hinweis("Diese Aufgabe gibt es nicht (mehr).");
  if (!MODULE[aufgabe.typ]) return hinweis("Die Kinder-Ansicht für „Freies Schreiben“ kommt mit der nächsten Ausbaustufe.");
  const fehler = pruefeAufgabe(aufgabe);
  if (fehler.length) {
    return hinweis(`<b>Die Aufgabe ist noch nicht fertig.</b><ul>${fehler.map((f) => `<li>${esc(f.charAt(0).toUpperCase() + f.slice(1))}.</li>`).join("")}</ul>`);
  }

  const ergebnis = await spieleAufgaben(app, [aufgabe], { signal, vorschau: true, zurueck, paketId });
  if (ergebnis.abgebrochen || signal.aborted) return;
  app.innerHTML = "";
  app.appendChild(el(`<div class="leer-hinweis test-ende">
    ${maskottchen("feiert")}
    <p><b>Test geschafft!</b><br>Es wurde nichts gespeichert.</p>
    <div class="knopfreihe">
      <button class="knopf" data-nochmal>Nochmal testen</button>
      <a class="knopf knopf--haupt" href="${zurueck}">Zurück</a>
    </div></div>`));
  app.querySelector("[data-nochmal]").addEventListener("click", () => zeigeTest(app, paketId, aufgabeId, ausEditor, signal), { signal });
}
