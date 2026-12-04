// ⭐⭐ Lückentext: pro Lücke zwei große Knöpfe. Vorlese-Taste pro Satz, Farbhilfe-Schalter.
// Am Ende: ganze Geschichte mit farbigen Pronomen + Vorlesen.

import { el, esc, animiere, nachPause } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { sprich } from "../../ui/vorlesen.js";
import { funkenAn } from "../../ui/effekte.js";
import { farbklasse } from "../../kern/grammatik.js";
import { baueLueckentext, pruefeLuecke } from "../../kern/lueckentext.js";
import { HINWEIS_AB } from "../../kern/runde.js";
import { sprache } from "../../einstellungen.js";

export function fertigAnzeige(saetzeHtml, vorleseText, titel = "Geschafft! Jetzt ist die Geschichte schön.") {
  return el(`<div class="geschichte-fertig ploppen">
    <h2>${titel}</h2>
    <div class="geschichte">${saetzeHtml}</div>
    <div class="knopfreihe">
      <button class="knopf" data-lies>${ICON.lautsprecher}<span>Vorlesen</span></button>
      <button class="knopf knopf--haupt" data-weiter>${ICON.weiter}<span>Weiter</span></button>
    </div>
  </div>`);
}

export default {
  farbhilfe: (a) => a.stufe !== 3,

  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const daten = baueLueckentext(aufgabe.text, aufgabe.luecken);
    const gesamt = daten.luecken.length;
    const fehler = {};
    let geschafft = 0;
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));

    const satzHtml = (satz) => satz.teile.map((t) => {
      if (!t.luecke) return esc(t.text);
      const l = t.luecke;
      return `<span class="kl ${farbklasse(l.richtig)} fh" data-id="${l.id}">
        <span class="kl-feld">&nbsp;</span>
        <span class="kl-wahl">${l.optionen.map((o) =>
          `<button class="pknopf pknopf--klein ${farbklasse(o.pronomen)} fh g-sym" data-wahl="${o.pronomen}">${o.anzeige}</button>`).join("")}</span>
      </span>`;
    }).join("");

    const wurzel = el(`<div class="text-aufgabe">${daten.saetze.map((s, i) => `
      <div class="satz">
        <button class="knopf knopf--rund knopf--klein vorlesen" data-satz="${i}" aria-label="Satz vorlesen">${ICON.lautsprecher}</button>
        <div class="satz-text">${satzHtml(s)}</div>
      </div>`).join("")}</div>`);
    bereich.appendChild(wurzel);
    ctx.fortschritt(0, gesamt);

    wurzel.addEventListener("click", (e) => {
      const lies = e.target.closest("[data-satz]");
      if (lies) return sprich(daten.saetze[+lies.dataset.satz].vorlesen);
      const b = e.target.closest("[data-wahl]");
      if (!b) return;
      const kl = b.closest(".kl");
      const l = daten.luecken.find((x) => x.id === kl.dataset.id);
      if (pruefeLuecke(l, b.dataset.wahl)) {
        kl.classList.add("geloest");
        kl.querySelector(".kl-feld").innerHTML = `<b class="g-text ploppen">${l.loesung}</b>`;
        kl.querySelector(".kl-wahl").remove();
        funkenAn(kl, 0.3);
        geschafft++;
        ctx.fortschritt(geschafft, gesamt);
        const lob = ctx.lob();
        begleiter.lobe(`${lob} <b class="${farbklasse(l.richtig)} g-text">${l.loesung}</b>`, `${lob} ${l.loesung}!`);
        if (geschafft === gesamt) nachPause(ende, 700);
      } else {
        animiere(b, "wackeln");
        fehler[l.id] = (fehler[l.id] ?? 0) + 1;
        if (fehler[l.id] >= HINWEIS_AB) {
          kl.querySelector(`[data-wahl="${l.richtig}"]`).classList.add("hinweis");
          begleiter.hinweis(sprache().schauDavor, sprache().schauDavor);
        } else {
          begleiter.hinweis("Hmm … lies den Satz nochmal.", "Hmm. Lies den Satz nochmal.");
        }
      }
    }, { signal });

    function ende() {
      const html = daten.saetze.map((s) => s.teile.map((t) =>
        t.luecke ? `<b class="${farbklasse(t.luecke.richtig)} g-text">${t.luecke.loesung}</b>` : esc(t.text)).join("")).join(" ");
      const text = daten.saetze.map((s) => s.teile.map((t) => (t.luecke ? t.luecke.loesung : t.text)).join("")).join(" ");
      wurzel.replaceChildren(fertigAnzeige(html, text));
      begleiter.zustand("feiert", 2000);
      begleiter.sage("Toll! Hör dir die ganze Geschichte an.");
      wurzel.querySelector("[data-lies]").addEventListener("click", () => sprich(text));
      wurzel.querySelector("[data-weiter]").addEventListener("click", erledigt, { once: true });
    }

    return {
      fertig,
      leerlaufZiel: () => wurzel.querySelector(".vorlesen"),
      async demo(h) {
        const ersteLuecke = wurzel.querySelector(".kl:not(.geloest)");
        if (!ersteLuecke) return;
        const l = daten.luecken.find((x) => x.id === ersteLuecke.dataset.id);
        const satzIdx = daten.saetze.findIndex((s) => s.teile.some((t) => t.luecke?.id === l.id));
        const satzKnopf = wurzel.querySelector(`[data-satz="${satzIdx}"]`);
        sprich("Hier fehlen Wörter. Tipp auf den Lautsprecher, dann lese ich den Satz vor. Dann tippst du das Wort, das passt.");
        await h.zeige(satzKnopf);
        await h.tippe();
        await h.pause(1800);
        const richtig = ersteLuecke.querySelector(`[data-wahl="${l.richtig}"]`);
        await h.tippe(richtig);
        animiere(richtig, "hops");
        funkenAn(richtig);
        await h.pause(2500);
      },
    };
  },
};
