// ⭐⭐⭐ Fehlerdetektiv: falsches Pronomen antippen → richtiges wählen.
// Richtiges Wort antippen → „Das passt schon!“

import { el, esc, animiere, nachPause } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { sprich } from "../../ui/vorlesen.js";
import { ton } from "../../ui/ton.js";
import { funkenAn } from "../../ui/effekte.js";
import { zeigeAuswahl, schliesseAuswahl } from "../../ui/auswahl.js";
import { PRONOMEN, farbklasse, wieVorbild } from "../../kern/grammatik.js";
import { bereiteVor, pruefeAntippen, pruefeKorrektur } from "../../kern/fehlerdetektiv.js";
import { HINWEIS_AB } from "../../kern/runde.js";
import { fertigAnzeige } from "./lueckentext.js";
import { sprache } from "../../einstellungen.js";

export default {
  farbhilfe: (a) => a.stufe !== 3,

  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const d = bereiteVor(aufgabe.text, aufgabe.fehler);
    const gesamt = d.fehler.length;
    const versuche = {};
    let gefunden = 0;
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));
    const angezeigterText = () => d.woerter.map((w) => w.vor + w.wort).join("") + d.rest;

    const wurzel = el(`<div class="text-aufgabe detektiv">
      <div class="sv-kopf"><button class="knopf knopf--rund knopf--klein vorlesen" data-lies aria-label="Text vorlesen">${ICON.lautsprecher}</button>
        <span class="lupe" aria-hidden="true">🔍</span><span>Finde ${gesamt} falsche Wörter</span></div>
      <p class="detektiv-text">${d.woerter.map((w, i) => `${esc(w.vor)}<button class="wort" data-i="${i}">${esc(w.wort)}</button>`).join("")}${esc(d.rest)}</p>
    </div>`);
    bereich.appendChild(wurzel);
    ctx.fortschritt(0, gesamt);
    wurzel.querySelector("[data-lies]").addEventListener("click", () => sprich(angezeigterText()));

    wurzel.addEventListener("click", (e) => {
      const knopf = e.target.closest(".wort:not(.korrigiert)");
      if (!knopf) return;
      const w = d.woerter[+knopf.dataset.i];
      if (pruefeAntippen(w) === "passt") {
        animiere(knopf, "hops");
        begleiter.sage("Das passt schon!");
        begleiter.zustand("freut", 700);
        ton("tipp");
        return;
      }
      const f = w.fehler;
      knopf.classList.add("gefunden");
      const optionen = PRONOMEN.map((p) => ({
        wert: p, html: wieVorbild(p, f.original),
        klasse: `pknopf pknopf--klein ${farbklasse(p)} fh g-sym ${(versuche[f.id] ?? 0) >= HINWEIS_AB && p === f.richtig ? "hinweis" : ""}`,
      }));
      begleiter.sage("Gefunden! Welches Wort ist richtig?");
      zeigeAuswahl(knopf, optionen, (wert, b) => {
        if (pruefeKorrektur(f, wert)) {
          knopf.textContent = f.original;
          knopf.classList.add("korrigiert", farbklasse(f.richtig), "g-sym");
          knopf.classList.remove("gefunden");
          animiere(knopf, "ploppen");
          funkenAn(knopf);
          w.wort = f.original;
          gefunden++;
          ctx.fortschritt(gefunden, gesamt);
          const lob = ctx.lob();
          begleiter.lobe(`${lob} <b class="${farbklasse(f.richtig)} g-text">${esc(f.original)}</b> ist richtig.`, `${lob} ${f.original} ist richtig.`);
          if (gefunden === gesamt) nachPause(ende, 700);
          return true;
        }
        versuche[f.id] = (versuche[f.id] ?? 0) + 1;
        animiere(b, "wackeln");
        if (versuche[f.id] >= HINWEIS_AB) {
          b.parentElement.querySelector(`[data-wert="${f.richtig}"]`)?.classList.add("hinweis");
          begleiter.hinweis(sprache().schauDavor, sprache().schauDavor);
        } else {
          begleiter.hinweis(sprache().passtZumHtml, sprache().passtZumSprich);
        }
        return false;
      });
    }, { signal });
    signal.addEventListener("abort", schliesseAuswahl, { once: true });

    function ende() {
      schliesseAuswahl();
      const html = d.woerter.map((w) => esc(w.vor) + (w.fehler ? `<b class="${farbklasse(w.fehler.richtig)} g-text">${esc(w.wort)}</b>` : esc(w.wort))).join("") + esc(d.rest);
      const text = angezeigterText();
      wurzel.replaceChildren(fertigAnzeige(html, text, "Alle Fehler gefunden! Du bist ein Detektiv."));
      begleiter.zustand("feiert", 2000);
      wurzel.querySelector("[data-lies]").addEventListener("click", () => sprich(text));
      wurzel.querySelector("[data-weiter]").addEventListener("click", erledigt, { once: true });
    }

    return {
      fertig,
      leerlaufZiel: () => wurzel.querySelector("[data-lies]"),
      async demo(h) {
        const erstesFalsch = d.woerter.findIndex((w) => w.fehler && w.wort !== w.fehler.original);
        if (erstesFalsch < 0) return;
        const w = d.woerter[erstesFalsch];
        const knopf = wurzel.querySelector(`[data-i="${erstesFalsch}"]`);
        const davor = d.woerter.slice(0, erstesFalsch).reverse().find((x) => /^\p{Lu}/u.test(x.wort) && x.vor === " ");
        sprich(`Hier sind Wörter falsch. Schau: ${w.wort} passt nicht zu ${davor ? sprache().zuDavor : sprache().zuDem}. Tipp auf das falsche Wort und wähle das richtige.`);
        await h.zeige(knopf);
        await h.tippe();
        knopf.classList.add("gefunden");
        await h.pause(2600);
        knopf.classList.remove("gefunden");
      },
    };
  },
};
