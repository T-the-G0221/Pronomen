// Auswahl-Blase unter einem angetippten Wort (z. B. „bleibt“ / Er / Sie / Es).

import { el } from "./dom.js";

let offen = null;

export function schliesseAuswahl() {
  offen?.remove();
  offen = null;
}

/**
 * @param {HTMLElement} anker
 * @param {{wert:string, html:string, klasse?:string}[]} optionen
 * @param {(wert:string, knopf:HTMLElement) => boolean|void} beiWahl  true = Blase schließen
 */
export function zeigeAuswahl(anker, optionen, beiWahl) {
  schliesseAuswahl();
  const pop = el(`<div class="auswahl-pop" role="dialog">${optionen.map((o) =>
    `<button class="${o.klasse ?? "pknopf pknopf--klein"}" data-wert="${o.wert}">${o.html}</button>`).join("")}</div>`);
  // Die Blase hängt am <body>: Farbhilfe-Zustand vom angetippten Wort übernehmen
  if (anker.closest(".ohne-farbhilfe")) pop.classList.add("ohne-farbhilfe");
  document.body.appendChild(pop);
  offen = pop;
  const r = anker.getBoundingClientRect();
  // Größe ohne Transform messen: getBoundingClientRect() sähe die Blase mitten in der
  // ploppen-Animation (scale .3) viel zu klein → auf kleinen iPhones ragte sie aus dem Display.
  const pr = { width: pop.offsetWidth, height: pop.offsetHeight };
  const links = Math.max(8, Math.min(r.left + r.width / 2 - pr.width / 2, innerWidth - pr.width - 8));
  let oben = r.bottom + 10;
  if (oben + pr.height > innerHeight - 8) oben = r.top - pr.height - 10;
  oben = Math.max(8, Math.min(oben, innerHeight - pr.height - 8));
  pop.style.left = links + "px";
  pop.style.top = oben + "px";
  pop.addEventListener("click", (e) => {
    const b = e.target.closest("[data-wert]");
    if (b && beiWahl(b.dataset.wert, b) === true) schliesseAuswahl();
  });
  // Tipp daneben schließt
  setTimeout(() => {
    const zu = (e) => {
      if (!offen || offen !== pop) return document.removeEventListener("pointerdown", zu, true);
      if (!pop.contains(e.target) && !anker.contains(e.target)) { schliesseAuswahl(); document.removeEventListener("pointerdown", zu, true); }
    };
    document.addEventListener("pointerdown", zu, true);
  });
  return pop;
}
