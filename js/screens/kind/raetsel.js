// Rätsel: wird angezeigt und vorgelesen, Kind tippt eines von 4 Bildern.

import { el, esc, animiere, nachPause } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { nomenBild } from "../../ui/svg/tiere.js";
import { sprich } from "../../ui/vorlesen.js";
import { funkenAn } from "../../ui/effekte.js";
import { farbklasse, pronomenVon, istPronomen } from "../../kern/grammatik.js";
import { bilderAuswahl, pruefeRaetsel } from "../../kern/raetsel.js";
import { neueRunde, naechsterFreier, meldeFalsch, meldeRichtig } from "../../kern/runde.js";
import { sprache } from "../../einstellungen.js";
import { kleinAnfang } from "../../kern/themen.js";

export function bildKnopf(n, i) {
  const k = farbklasse(pronomenVon(n.artikel));
  return `<button class="bildwahl" data-i="${i}" aria-label="${esc(n.artikel + " " + n.wort)}">
    ${nomenBild(n)}<span class="bildwahl-name"><b class="${k} g-text fh">${esc(n.artikel)}</b> ${esc(n.wort)}</span></button>`;
}

/** Pronomen im Rätseltext farbig markieren (für den Hinweis) */
function raetselHtml(saetze, mitFarbe) {
  const html = esc(saetze).replace(/\p{L}+/gu, (w) =>
    mitFarbe && istPronomen(w) ? `<b class="${farbklasse(w.toLowerCase())} g-text g-sym">${w}</b>` : w);
  // Jeder Satz auf eine eigene Zeile (das Leerzeichen bleibt im Text, damit er gleich bleibt)
  return html.split(/(?<=[.!?])\s+/).map((z) => `<span class="raetsel-zeile">${z}</span>`).join(" ");
}

export default {
  farbhilfe: () => true,

  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const eintraege = aufgabe.eintraege;
    const runde = neueRunde(eintraege.map((_, i) => String(i)));
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));
    let aktuell = null;
    let bilder = [];

    const wurzel = el(`<div class="raetsel">
      <div class="raetsel-karte">
        <button class="knopf knopf--rund vorlesen" data-lies aria-label="Rätsel vorlesen">${ICON.lautsprecher}</button>
        <p class="raetsel-text"></p>
      </div>
      <div class="bilder"></div>
    </div>`);
    bereich.appendChild(wurzel);
    const vorlesen = () => aktuell && sprich(eintraege[+aktuell.id].saetze);
    wurzel.querySelector("[data-lies]").addEventListener("click", vorlesen, { signal });

    function naechstes() {
      ctx.fortschritt(runde.erledigt, runde.gesamt);
      aktuell = naechsterFreier(runde);
      if (!aktuell) { nachPause(erledigt, 600); return; }
      const e = eintraege[+aktuell.id];
      bilder = bilderAuswahl(e);
      wurzel.querySelector(".raetsel-text").innerHTML = raetselHtml(e.saetze, false);
      wurzel.querySelector(".bilder").innerHTML = bilder.map(bildKnopf).join("");
      animiere(wurzel.querySelector(".raetsel-karte"), "ploppen");
      vorlesen();
    }

    wurzel.querySelector(".bilder").addEventListener("click", (ev) => {
      const b = ev.target.closest(".bildwahl");
      if (!b || !aktuell || b.disabled) return;
      const e = eintraege[+aktuell.id];
      const n = bilder[+b.dataset.i];
      if (pruefeRaetsel(e, n)) {
        wurzel.querySelectorAll(".bildwahl").forEach((x) => (x.disabled = true));
        b.classList.add("richtig");
        animiere(b, "hops");
        funkenAn(b.querySelector(".g-text"));
        const p = pronomenVon(n.artikel), k = farbklasse(p);
        begleiter.lobe(`Ich bin <b class="${k} g-text">${esc(n.artikel)}</b> ${esc(n.wort)} – also <b class="${k} g-text g-sym">${p}</b>!`,
          `Ich bin ${n.artikel} ${n.wort}. Also: ${p}!`);
        meldeRichtig(runde, aktuell.eid);
        nachPause(naechstes, 900);
      } else {
        animiere(b, "wackeln");
        const { hinweis } = meldeFalsch(runde, aktuell.eid);
        if (hinweis) {
          wurzel.querySelector(".raetsel-text").innerHTML = raetselHtml(e.saetze, true);
          const p = pronomenVon(e.loesung.artikel);
          begleiter.hinweis(`Schau: <b class="${farbklasse(p)} g-text">${p}</b> – ${kleinAnfang(sprache().passtBild)}`, `Schau. ${p}. ${sprache().passtBild}`);
        } else {
          begleiter.hinweis("Hmm … hör nochmal zu!", "Hmm. Hör nochmal zu!");
        }
      }
    }, { signal });

    naechstes();

    return {
      fertig,
      leerlaufZiel: () => wurzel.querySelector("[data-lies]"),
      async demo(h) {
        const e = eintraege[+aktuell.id];
        const richtigIdx = bilder.findIndex((n) => pruefeRaetsel(e, n));
        await h.zeige(wurzel.querySelector("[data-lies]"));
        await h.tippe();
        await sprich(`Ich lese dir ein Rätsel vor. ${e.saetze}`);
        sprich(`${sprache().frageBild} Tipp auf das Bild.`);
        const ziel = wurzel.querySelector(`.bildwahl[data-i="${richtigIdx}"]`);
        await h.bewege(ziel, 900);
        animiere(ziel, "hops");
        await h.pause(1500);
      },
    };
  },
};
