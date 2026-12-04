// Gemeinsamer Rahmen für alle Lehrkraft-Screens: Kopfzeile mit Navigation.

import { el } from "../../ui/dom.js";

const NAV = [["pakete", "Pakete", "#/lehrkraft/pakete"], ["einstellungen", "Einstellungen", "#/lehrkraft/einstellungen"]];

/** Leert `app`, zeichnet Kopf + leeren Inhalt, gibt das <main> zurück. */
export function rahmen(app, aktiv) {
  app.innerHTML = "";
  const wurzel = el(`<div class="lk">
    <header class="lk-kopf">
      <b class="lk-marke-titel">Lehrkraft-Bereich</b>
      <nav class="lk-nav">${NAV.map(([k, name, ziel]) =>
        `<a href="${ziel}" class="${k === aktiv ? "aktiv" : ""}" ${k === aktiv ? 'aria-current="page"' : ""}>${name}</a>`).join("")}</nav>
      <a class="lk-knopf" href="#/">Zurück zur Kinder-Ansicht</a>
    </header>
    <main class="lk-inhalt"></main></div>`);
  app.appendChild(wurzel);
  return wurzel.querySelector("main");
}
