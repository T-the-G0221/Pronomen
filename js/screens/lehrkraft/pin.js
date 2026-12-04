// PIN-Sperre vor dem Lehrkraft-Bereich. Beim ersten Mal PIN festlegen (2× eingeben),
// danach eingeben. Entsperrt bleibt der Bereich, bis jemand ihn verlässt (Router → sperre()).

import { el } from "../../ui/dom.js";
import { einstellungen, setze } from "../../einstellungen.js";
import { PIN_LAENGE, istPinGespeichert, legePinFest, pruefePin } from "../../kern/pin.js";

let entsperrt = false;

export const istEntsperrt = () => entsperrt;
export function sperre() { entsperrt = false; }

/** Zeigt `weiter()` nur nach richtiger PIN; sonst den PIN-Screen. */
export async function mitPin(app, signal, weiter) {
  if (entsperrt) return weiter();
  await zeigePin(app, signal);
  if (signal.aborted) return;
  entsperrt = true;
  return weiter();
}

const TEXTE = {
  eingeben: ["PIN eingeben", "Bitte die 4-stellige PIN eingeben."],
  festlegen: ["Neue PIN festlegen", "Beim ersten Mal: Bitte eine 4-stellige PIN ausdenken und eingeben."],
  bestaetigen: ["PIN bestätigen", "Bitte dieselbe PIN noch einmal eingeben."],
};

function zeigePin(app, signal) {
  return new Promise((fertig, abbruch) => {
    signal.addEventListener("abort", () => abbruch(new DOMException("abgebrochen", "AbortError")), { once: true });
    let modus = istPinGespeichert(einstellungen().pin) ? "eingeben" : "festlegen";
    let eingabe = "";
    let ersteEingabe = "";
    let beschaeftigt = false;

    app.innerHTML = "";
    const wurzel = el(`<div class="lk lk-pin">
      <header class="lk-kopf"><b>Lehrkraft-Bereich</b><a class="lk-knopf" href="#/">Zurück zur Kinder-Ansicht</a></header>
      <main class="lk-inhalt pin">
        <h1 data-titel></h1>
        <p class="pin-text" data-text></p>
        <div class="pin-punkte" aria-hidden="true">${"<i></i>".repeat(PIN_LAENGE)}</div>
        <p class="pin-meldung" data-meldung role="status" aria-live="polite"></p>
        <div class="pin-tasten">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((z) => `<button type="button" data-ziffer="${z}">${z}</button>`).join("")}
          <span></span><button type="button" data-ziffer="0">0</button>
          <button type="button" class="pin-loeschen" data-loeschen aria-label="Letzte Ziffer löschen">⌫</button>
        </div>
        <p class="lk-hinweis pin-hinweis" data-hinweis hidden>Die PIN ist nur eine Sperre, damit die Kinder hier nicht
          hineinkommen – kein Schutz für Daten. PIN vergessen? Dann hilft nur, die App-Daten zu löschen.
          Dabei gehen auch eigene Aufgaben und die Texte der Kinder verloren – also vorher sichern.</p>
      </main></div>`);
    app.appendChild(wurzel);
    const $ = (s) => wurzel.querySelector(s);
    const punkte = [...wurzel.querySelectorAll(".pin-punkte i")];

    const zeichne = (meldung = "") => {
      const [titel, text] = TEXTE[modus];
      $("[data-titel]").textContent = titel;
      $("[data-text]").textContent = text;
      $("[data-meldung]").textContent = meldung;
      $("[data-hinweis]").hidden = modus === "eingeben";
      punkte.forEach((p, i) => p.classList.toggle("voll", i < eingabe.length));
    };

    const wackeln = () => {
      const p = $(".pin-punkte");
      p.classList.remove("falsch");
      void p.offsetWidth;
      p.classList.add("falsch");
    };

    const komplett = async () => {
      beschaeftigt = true;
      const pin = eingabe;
      try {
        if (modus === "festlegen") {
          ersteEingabe = pin; eingabe = ""; modus = "bestaetigen";
          return zeichne();
        }
        if (modus === "bestaetigen") {
          if (pin !== ersteEingabe) {
            ersteEingabe = ""; eingabe = ""; modus = "festlegen";
            wackeln();
            return zeichne("Die beiden PINs waren verschieden. Bitte noch einmal.");
          }
          await setze({ pin: await legePinFest(pin) });
          if (!signal.aborted) fertig();
          return;
        }
        if (await pruefePin(pin, einstellungen().pin)) {
          if (!signal.aborted) fertig();
          return;
        }
        eingabe = "";
        wackeln();
        zeichne("Falsche PIN. Bitte noch einmal.");
      } finally {
        beschaeftigt = false;
      }
    };

    const tippe = (ziffer) => {
      if (beschaeftigt || eingabe.length >= PIN_LAENGE) return;
      eingabe += ziffer;
      zeichne();
      if (eingabe.length === PIN_LAENGE) komplett();
    };
    const loesche = () => {
      if (beschaeftigt) return;
      eingabe = eingabe.slice(0, -1);
      zeichne();
    };

    wurzel.addEventListener("click", (e) => {
      const z = e.target.closest("[data-ziffer]");
      if (z) return tippe(z.dataset.ziffer);
      if (e.target.closest("[data-loeschen]")) loesche();
    }, { signal });
    // Am Laptop: Ziffern auch über die echte Tastatur
    addEventListener("keydown", (e) => {
      if (/^\d$/.test(e.key)) tippe(e.key);
      else if (e.key === "Backspace") loesche();
    }, { signal });

    zeichne();
  });
}
