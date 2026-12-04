// Eigener Dialog für den Lehrkraft-Bereich (statt window.confirm/prompt, die in der
// installierten iOS-App unzuverlässig sind).

import { el, esc } from "../../ui/dom.js";

/**
 * @param {{ titel: string, text?: string, eingabe?: string|null, ok?: string, abbrechen?: string,
 *           gefahr?: boolean, inhalt?: HTMLElement, signal?: AbortSignal }} o
 * @returns {Promise<string|boolean|null>} Eingabetext bzw. true; null = abgebrochen
 */
export function dialog({ titel, text = "", eingabe = null, ok = "OK", abbrechen = "Abbrechen", gefahr = false, inhalt = null, signal } = {}) {
  return new Promise((fertig) => {
    const hinter = el(`<div class="lk-dialog-hinter">
      <div class="lk-dialog" role="dialog" aria-modal="true" aria-label="${esc(titel)}">
        <h2>${esc(titel)}</h2>
        ${text ? `<p>${esc(text)}</p>` : ""}
        <div data-inhalt></div>
        ${eingabe !== null ? `<input class="lk-eingabe" type="text" maxlength="60" value="${esc(eingabe)}" aria-label="${esc(titel)}">` : ""}
        <div class="lk-dialog-knoepfe">
          <button type="button" class="lk-knopf" data-nein>${esc(abbrechen)}</button>
          ${ok ? `<button type="button" class="lk-knopf ${gefahr ? "lk-knopf--gefahr" : "lk-knopf--haupt"}" data-ja>${esc(ok)}</button>` : ""}
        </div>
      </div></div>`);
    if (inhalt) hinter.querySelector("[data-inhalt]").appendChild(inhalt);
    document.body.appendChild(hinter);
    const feld = hinter.querySelector("input");
    const ende = (wert) => { hinter.remove(); fertig(wert); };
    const bestaetige = () => {
      if (!feld) return ende(true);
      const w = feld.value.trim();
      if (!w) { feld.focus(); return; }
      ende(w);
    };
    hinter.querySelector("[data-nein]").addEventListener("click", () => ende(null));
    hinter.querySelector("[data-ja]")?.addEventListener("click", bestaetige);
    hinter.addEventListener("click", (e) => { if (e.target === hinter) ende(null); });
    hinter.addEventListener("keydown", (e) => {
      if (e.key === "Escape") ende(null);
      if (e.key === "Enter" && feld) bestaetige();
    });
    signal?.addEventListener("abort", () => ende(null), { once: true });
    if (feld) { feld.focus(); feld.select(); } else hinter.querySelector("[data-ja], [data-nein]").focus();
    // Für den Aufrufer: Dialog von außen schließen (z. B. nach Auswahl im Inhalt)
    hinter.schliesse = ende;
    inhalt?.addEventListener("dialog-wahl", (e) => ende(e.detail));
  });
}
