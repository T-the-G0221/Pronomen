// Gemeinsamer Editor für Text-Aufgaben: Text schreiben → Wörter antippen.
// Genutzt von Lückentext, Stellvertreter und Fehlerdetektiv.
// Nach Text-Änderungen wandern die Markierungen mit; passt eine nicht mehr, wird sie
// unter den Wörtern als „passt nicht mehr“ gezeigt (nicht still gelöscht).

import { el, esc, toast } from "../../../ui/dom.js";
import { analysiere } from "../../../kern/textanalyse.js";
import { verschiebeBereiche } from "../../../kern/editor.js";
import { abschnitt, textMitMarken } from "./felder.js";

/**
 * @param {object} ctx  { aufgabe(), aendere(teil), signal }
 * @param {object} cfg
 *   feld          Name der Liste in der Aufgabe („luecken“, „gruppen“, „fehler“)
 *   status(text, liste)       → [{ von, bis, ok, … }]
 *   ziele(analyse)            → [{ von, bis, art }]  antippbare Stellen (art: "ziel" | "gesperrt")
 *   neu(text, von)            → { eintrag } | { meldung }
 *   marke(st, text)           → HTML für eine gültige Markierung (mit data-weg / data-wechsel)
 *   wechsel?(st)              → neuer Eintrag (z. B. andere falsche Wahl)
 *   gesperrt?(text, von)      → Meldung beim Antippen einer gesperrten Stelle
 *   werkzeuge: [{ text, aktion(text, liste) → liste }]
 *   texte: { schreiben, schreibenHilfe, antippen, antippenHilfe, leer, name }
 */
export function textEditor(ctx, cfg) {
  const box = el(`<div class="lk-texteditor"></div>`);
  const a1 = abschnitt(1, cfg.texte.schreiben, cfg.texte.schreibenHilfe);
  const feld = el(`<textarea class="lk-textfeld" rows="6" spellcheck="true" aria-label="${esc(cfg.texte.schreiben)}"></textarea>`);
  feld.value = ctx.aufgabe().text ?? "";
  a1.appendChild(feld);
  const a2 = abschnitt(2, cfg.texte.antippen, cfg.texte.antippenHilfe);
  const woerter = el(`<div class="lk-woerter" aria-live="polite"></div>`);
  const ungueltig = el(`<ul class="lk-ungueltig"></ul>`);
  const werkzeuge = el(`<div class="lk-werkzeuge">${cfg.werkzeuge.map((w, i) => `<button type="button" class="lk-knopf lk-knopf--klein" data-werkzeug="${i}">${esc(w.text)}</button>`).join("")}</div>`);
  a2.append(woerter, ungueltig, werkzeuge);
  box.append(a1, a2);

  let altText = feld.value;
  const liste = () => ctx.aufgabe()[cfg.feld] ?? [];
  const setze = (neu) => { ctx.aendere({ [cfg.feld]: neu }); zeichne(); };

  function zeichne() {
    const text = ctx.aufgabe().text ?? "";
    const status = cfg.status(text, liste());
    const gueltig = status.filter((s) => s.ok);
    const belegt = new Set(gueltig.map((s) => s.von));
    const marken = gueltig.map((s) => ({ von: s.von, bis: s.bis, html: cfg.marke(s, text) }));
    for (const z of cfg.ziele(analysiere(text))) {
      if (belegt.has(z.von) || marken.some((m) => z.von < m.bis && z.bis > m.von)) continue;
      const wort = esc(text.slice(z.von, z.bis));
      marken.push({ von: z.von, bis: z.bis, html: z.art === "gesperrt"
        ? `<button type="button" class="lk-wort lk-wort--gesperrt" data-gesperrt="${z.von}">${wort}</button>`
        : `<button type="button" class="lk-wort lk-wort--moeglich" data-ziel="${z.von}">${wort}</button>` });
    }
    woerter.innerHTML = text.trim() ? textMitMarken(text, marken) : `<span class="lk-klein">${esc(cfg.texte.leer)}</span>`;
    const kaputt = status.filter((s) => !s.ok);
    ungueltig.innerHTML = kaputt.map((s) => `<li>⚠ ${esc(cfg.texte.name)} bei „${esc(s.jetzt || "…")}“ passt nicht mehr zum Text.
      <button type="button" class="lk-knopf lk-knopf--klein" data-entfernen="${s.von}">Entfernen</button></li>`).join("");
  }

  feld.addEventListener("input", () => {
    const neu = feld.value;
    const verschoben = verschiebeBereiche(altText, neu, liste());
    altText = neu;
    ctx.aendere({ text: neu, [cfg.feld]: verschoben });
    zeichne();
  });

  box.addEventListener("click", (e) => {
    const text = ctx.aufgabe().text ?? "";
    const ziel = e.target.closest("[data-ziel]");
    if (ziel) {
      const r = cfg.neu(text, Number(ziel.dataset.ziel));
      if (r.meldung) return toast(r.meldung, 4000);
      return setze([...liste(), r.eintrag].sort((x, y) => x.von - y.von));
    }
    const weg = e.target.closest("[data-weg]");
    if (weg) return setze(liste().filter((x) => x.von !== Number(weg.dataset.weg)));
    const entfernen = e.target.closest("[data-entfernen]");
    if (entfernen) return setze(liste().filter((x) => x.von !== Number(entfernen.dataset.entfernen)));
    const wechsel = e.target.closest("[data-wechsel]");
    if (wechsel && cfg.wechsel) {
      const von = Number(wechsel.dataset.wechsel);
      const st = cfg.status(text, liste()).find((s) => s.von === von && s.ok);
      if (st) return setze(liste().map((x) => (x.von === von ? cfg.wechsel(st, x) : x)));
    }
    const gesperrt = e.target.closest("[data-gesperrt]");
    if (gesperrt && cfg.gesperrt) return toast(cfg.gesperrt(text, Number(gesperrt.dataset.gesperrt)), 4500);
    const w = e.target.closest("[data-werkzeug]");
    if (w) setze(cfg.werkzeuge[Number(w.dataset.werkzeug)].aktion(text, liste()));
  });

  zeichne();
  return box;
}
