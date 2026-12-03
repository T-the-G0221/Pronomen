// Das Maskottchen auf jedem Kinder-Screen: Zustände, Sprechblase, Leerlauf-Hinweis.

import { maskottchen } from "./svg/figuren.js";
import { el } from "./dom.js";
import { sprich } from "./vorlesen.js";
import { ton } from "./ton.js";
import { einstellungen } from "../einstellungen.js";
import { animiere } from "./dom.js";

const LEERLAUF_MS = 20000;

export function erstelleBegleiter({ signal } = {}) {
  const element = el(`<div class="begleiter">
      <button class="begleiter-figur" aria-label="Nochmal vorlesen">${maskottchen("neutral")}</button>
      <div class="blase" aria-live="polite"></div>
    </div>`);
  const figur = element.querySelector(".maskottchen");
  const blase = element.querySelector(".blase");
  let sprechText = "";
  let zustandTimer;
  let leerlaufTimer;
  let leerlaufZiel = null;

  function zustand(z, zurueckNachMs) {
    figur.setAttribute("data-zustand", z);
    clearTimeout(zustandTimer);
    if (zurueckNachMs) zustandTimer = setTimeout(() => figur.setAttribute("data-zustand", "neutral"), zurueckNachMs);
  }

  /** Text in die Blase. `vorlesen` = Text zum Sprechen (Antippen des Maskottchens liest ihn). */
  function sage(html, vorlesen) {
    blase.innerHTML = html;
    blase.hidden = !html;
    sprechText = vorlesen ?? blase.textContent;
    animiere(blase, "ploppen");
  }

  /** Lob: Blase + (Sprechen an ? gesprochen : belohnender Ton) */
  function lobe(html, vorlesen) {
    sage(html, vorlesen);
    zustand("freut", 900);
    if (einstellungen().sprechen) sprich(vorlesen ?? blase.textContent);
    else ton("richtig");
  }

  /** Hinweis nach Fehler: nachdenken, nie traurig */
  function hinweis(html, vorlesen) {
    sage(html, vorlesen);
    zustand("denkt", 1600);
    if (einstellungen().sprechen) sprich(vorlesen ?? blase.textContent);
    else ton("hmm");
  }

  /** Erklärt etwas (nach einem Tipp des Kindes → wird immer gesprochen) */
  function erklaere(html, vorlesen) {
    sage(html, vorlesen);
    zustand("erklaert", 2500);
    return sprich(sprechText);
  }

  element.querySelector(".begleiter-figur").addEventListener("click", () => {
    zustand("erklaert", 2000);
    sprich(sprechText);
  });

  /* Leerlauf: nach 20 s ohne Eingabe sanft auf die Vorlese-Taste zeigen */
  function leerlauf(zielFinden, text = "Tipp auf den Lautsprecher!") {
    leerlaufZiel = { zielFinden, text };
    neuStarten();
  }
  function neuStarten() {
    clearTimeout(leerlaufTimer);
    document.querySelectorAll(".puls-an").forEach((x) => x.classList.remove("puls-an"));
    if (!leerlaufZiel) return;
    leerlaufTimer = setTimeout(() => {
      const ziel = leerlaufZiel.zielFinden();
      if (!ziel || document.querySelector(".demo-sperre")) return;
      ziel.classList.add("puls-an");
      sage(leerlaufZiel.text);
      zustand("erklaert", 4000);
    }, LEERLAUF_MS);
  }
  document.addEventListener("pointerdown", neuStarten, { capture: true, signal });
  signal?.addEventListener("abort", () => { clearTimeout(leerlaufTimer); clearTimeout(zustandTimer); });

  sage("");
  return { element, figur, blase, zustand, sage, lobe, hinweis, erklaere, leerlauf };
}
