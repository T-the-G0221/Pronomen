// ⭐⭐⭐ Stellvertreter-Profi: markierte Nomen-Gruppen antippen → „bleibt“ oder er/sie/es.
// Regel: erste Nennung bleibt. Am Ende Vorher/Nachher + Vorlesen.

import { el, esc, animiere, nachPause } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { sprich } from "../../ui/vorlesen.js";
import { funkenAn } from "../../ui/effekte.js";
import { zeigeAuswahl, schliesseAuswahl } from "../../ui/auswahl.js";
import { PRONOMEN, farbklasse, gross } from "../../kern/grammatik.js";
import { bereiteVor, pruefeGruppe, nachherText, BLEIBT } from "../../kern/stellvertreter.js";
import { saetze as teileSaetze } from "../../kern/textanalyse.js";
import { HINWEIS_AB } from "../../kern/runde.js";

export default {
  farbhilfe: (a) => a.stufe !== 3,

  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const text = aufgabe.text;
    const { gruppen } = bereiteVor(text, aufgabe.gruppen);
    const fehler = {};
    let geschafft = 0;
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));

    // Text mit antippbaren Gruppen, ein Satz pro Zeile
    const saetzeHtml = teileSaetze(text).map((s) => {
      let html = "", pos = s.von;
      for (const g of gruppen.filter((x) => x.von >= s.von && x.bis <= s.bis)) {
        html += esc(text.slice(pos, g.von)) +
          `<button class="gruppe ${farbklasse(g.pronomen)} fh" data-id="${g.id}">${esc(g.text)}</button>`;
        pos = g.bis;
      }
      return `<p class="sv-satz">${html}${esc(text.slice(pos, s.bis))}</p>`;
    }).join("");

    const wurzel = el(`<div class="text-aufgabe sv">
      <div class="sv-kopf"><button class="knopf knopf--rund knopf--klein vorlesen" data-lies aria-label="Geschichte vorlesen">${ICON.lautsprecher}</button>
      <span>Die langweilige Geschichte</span></div>
      <div class="sv-text">${saetzeHtml}</div>
    </div>`);
    bereich.appendChild(wurzel);
    ctx.fortschritt(0, gruppen.length);
    wurzel.querySelector("[data-lies]").addEventListener("click", () => sprich(text));

    wurzel.addEventListener("click", (e) => {
      const knopf = e.target.closest(".gruppe:not(.geloest)");
      if (!knopf) return;
      const g = gruppen.find((x) => x.id === knopf.dataset.id);
      const zeigeHinweis = (fehler[g.id] ?? 0) >= HINWEIS_AB;
      const optionen = [
        { wert: BLEIBT, html: "bleibt", klasse: `pknopf pknopf--klein bleibt-knopf ${zeigeHinweis && g.erste ? "hinweis" : ""}` },
        ...PRONOMEN.map((p) => ({
          wert: p, html: g.satzanfang ? gross(p) : p,
          klasse: `pknopf pknopf--klein ${farbklasse(p)} fh g-sym ${zeigeHinweis && !g.erste && g.pronomen === p ? "hinweis" : ""}`,
        })),
      ];
      const pop = zeigeAuswahl(knopf, optionen, (wert, b) => {
        const r = pruefeGruppe(g, wert);
        if (r.ok) {
          knopf.classList.add("geloest");
          if (g.erste) knopf.classList.add("bleibt");
          else { knopf.textContent = g.loesung; knopf.classList.add("ersetzt", "g-sym"); }
          animiere(knopf, "ploppen");
          funkenAn(knopf);
          geschafft++;
          ctx.fortschritt(geschafft, gruppen.length);
          const lob = ctx.lob();
          if (g.erste) begleiter.lobe(`${lob} Zuerst sagen wir, <b>wer</b> gemeint ist.`, `${lob} Zuerst sagen wir, wer gemeint ist.`);
          else begleiter.lobe(`${lob} <b class="${farbklasse(g.pronomen)} g-text">${esc(g.loesung)}</b> statt ${esc(g.text)}`, `${lob} ${g.loesung} statt ${g.text}.`);
          if (geschafft === gruppen.length) nachPause(ende, 700);
          return true;
        }
        fehler[g.id] = (fehler[g.id] ?? 0) + 1;
        animiere(b, "wackeln");
        begleiter.hinweis(esc(r.meldung), r.meldung);
        if (fehler[g.id] >= HINWEIS_AB) {
          const richtigerKnopf = pop.querySelector(`[data-wert="${g.richtig}"]`);
          richtigerKnopf?.classList.add("hinweis");
        }
        return false;
      });
    }, { signal });
    signal.addEventListener("abort", schliesseAuswahl, { once: true });

    function ende() {
      schliesseAuswahl();
      const nachher = nachherText(text, gruppen);
      let html = "", pos = 0;
      for (const g of gruppen) {
        html += esc(text.slice(pos, g.von)) + (g.erste ? esc(g.text) : `<b class="${farbklasse(g.pronomen)} g-text">${esc(g.loesung)}</b>`);
        pos = g.bis;
      }
      html += esc(text.slice(pos));
      wurzel.replaceChildren(el(`<div class="vorher-nachher ploppen">
        <div class="vn-spalte"><h3>Vorher</h3><p>${esc(text)}</p>
          <button class="knopf" data-lies="vorher">${ICON.lautsprecher}<span>Vorher</span></button></div>
        <div class="vn-spalte nachher"><h3>Nachher</h3><p>${html}</p>
          <button class="knopf" data-lies="nachher">${ICON.lautsprecher}<span>Nachher</span></button></div>
        <div class="knopfreihe vn-weiter"><button class="knopf knopf--haupt" data-weiter>${ICON.weiter}<span>Weiter</span></button></div>
      </div>`));
      begleiter.zustand("feiert", 2000);
      begleiter.sage("Hör mal: Welche Geschichte klingt schöner?");
      wurzel.querySelector('[data-lies="vorher"]').addEventListener("click", () => sprich(text));
      wurzel.querySelector('[data-lies="nachher"]').addEventListener("click", () => sprich(nachher));
      wurzel.querySelector("[data-weiter]").addEventListener("click", erledigt, { once: true });
    }

    return {
      fertig,
      leerlaufZiel: () => wurzel.querySelector("[data-lies]"),
      async demo(h) {
        const ersteBtn = wurzel.querySelector(".gruppe:not(.geloest)");
        const g1 = ersteBtn && gruppen.find((x) => x.id === ersteBtn.dataset.id);
        if (!ersteBtn) return;
        const zweite = gruppen.find((x) => !x.erste && x.nomen === g1.nomen);
        const zweiteBtn = zweite && wurzel.querySelector(`[data-id="${zweite.id}"]:not(.geloest)`);
        const alt = zweiteBtn?.textContent;
        sprich(`Die Geschichte ist langweilig. Immer steht da ${g1.text}. Beim ersten Mal bleibt ${g1.text}, sonst weiß niemand, wer gemeint ist. Danach sagen wir ${gross(g1.pronomen)}.`);
        try {
          await h.zeige(ersteBtn);
          await h.tippe();
          ersteBtn.classList.add("demo-bleibt");
          await h.pause(2200);
          if (zweiteBtn) {
            await h.tippe(zweiteBtn);
            zweiteBtn.textContent = zweite.loesung;
            zweiteBtn.classList.add("ersetzt", "g-sym");
            await h.pause(2400);
          }
        } finally {
          ersteBtn.classList.remove("demo-bleibt");
          if (zweiteBtn) { zweiteBtn.textContent = alt; zweiteBtn.classList.remove("ersetzt", "g-sym"); }
        }
      },
    };
  },
};
