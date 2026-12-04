// ⭐ Hör-Sätze: Die App liest einen Satz vor, das Kind tippt er / sie / es.

import { el, esc, animiere, nachPause } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { nomenBild } from "../../ui/svg/tiere.js";
import { sprich } from "../../ui/vorlesen.js";
import { funkenAn } from "../../ui/effekte.js";
import { PRONOMEN, pronomenVon, farbklasse, gross } from "../../kern/grammatik.js";
import { analysiere } from "../../kern/textanalyse.js";
import { neueRunde, naechsterFreier, meldeFalsch, meldeRichtig, istFertig } from "../../kern/runde.js";

/** „Der Hund bellt.“ → Teile vor/nach der Nomen-Gruppe am Satzanfang */
function zerlege(text) {
  const g = analysiere(text).gruppen[0];
  if (!g || g.von !== text.search(/\S/)) return null;
  return { vor: text.slice(0, g.von), gruppe: text.slice(g.von, g.bis), artikel: g.artikel, rest: text.slice(g.bis) };
}

export default {
  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const saetze = aufgabe.saetze;
    const runde = neueRunde(saetze.map((_, i) => String(i)));
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));
    let aktuell = null;

    const wurzel = el(`<div class="hoeren">
      <div class="hoer-karte">
        <button class="knopf knopf--haupt hoer-knopf" aria-label="Satz anhören">${ICON.lautsprecher}</button>
        <div class="hoer-bild"></div>
        <div class="hoer-satz"></div>
      </div>
      <div class="pwahl">${PRONOMEN.map((p) => `<button class="pknopf ${farbklasse(p)} g-sym" data-p="${p}">${gross(p)}</button>`).join("")}</div>
      <ul class="gesammelt" aria-label="Geschafft"></ul>
    </div>`);
    bereich.appendChild(wurzel);
    const satzEl = wurzel.querySelector(".hoer-satz");
    const vorlesen = () => aktuell && sprich(saetze[+aktuell.id].text, { audio: saetze[+aktuell.id].audio });
    wurzel.querySelector(".hoer-knopf").addEventListener("click", vorlesen, { signal });

    function zeigeSatz(mitFarbe = false) {
      const s = saetze[+aktuell.id];
      const z = zerlege(s.text);
      const k = farbklasse(pronomenVon(s.nomen.artikel));
      satzEl.innerHTML = z && mitFarbe
        ? `${esc(z.vor)}<b class="${k} g-text">${esc(z.gruppe)}</b>${esc(z.rest)}`
        : esc(s.text);
    }

    function naechster() {
      ctx.fortschritt(runde.erledigt, runde.gesamt);
      aktuell = naechsterFreier(runde);
      wurzel.querySelectorAll(".pknopf").forEach((b) => b.classList.remove("hinweis"));
      if (!aktuell) { nachPause(erledigt, 500); return; }
      const s = saetze[+aktuell.id];
      wurzel.querySelector(".hoer-bild").innerHTML = nomenBild(s.nomen);
      zeigeSatz(false);
      animiere(wurzel.querySelector(".hoer-karte"), "ploppen");
      vorlesen();     // der Satz IST die Aufgabe → wird vorgelesen
    }

    wurzel.querySelector(".pwahl").addEventListener("click", (e) => {
      const b = e.target.closest(".pknopf");
      if (!b || !aktuell) return;
      const s = saetze[+aktuell.id];
      const p = pronomenVon(s.nomen.artikel);
      if (b.dataset.p === p) {
        animiere(b, "hops");
        funkenAn(b);
        const z = zerlege(s.text);
        const k = farbklasse(p);
        const neu = z ? `<b class="${k} g-text g-sym">${gross(p)}</b>${esc(z.rest)}` : esc(s.text);
        const li = el(`<li class="ploppen">${neu}</li>`);
        wurzel.querySelector(".gesammelt").prepend(li);
        const lob = ctx.lob();
        begleiter.lobe(`${lob} ${neu}`, `${lob} ${z ? gross(p) + z.rest : s.text}`);
        meldeRichtig(runde, aktuell.eid);
        naechster();
      } else {
        animiere(b, "wackeln");
        const { hinweis } = meldeFalsch(runde, aktuell.eid);
        if (!hinweis) {
          begleiter.hinweis("Hör nochmal genau hin!", "Hör nochmal genau hin!");
        } else {
          zeigeSatz(true);
          wurzel.querySelector(`.pknopf[data-p="${p}"]`).classList.add("hinweis");
          const k = farbklasse(p);
          begleiter.hinweis(`Schau auf die Farbe: <b class="${k} g-text">${esc(s.nomen.artikel)}</b> → <b class="${k} g-text">${p}</b>`,
            `Schau auf die Farbe. ${s.nomen.artikel} – ${p}.`);
        }
      }
    }, { signal });

    naechster();

    return {
      fertig,
      leerlaufZiel: () => wurzel.querySelector(".hoer-knopf"),
      async demo(h) {
        const s = saetze[+aktuell.id];
        const p = pronomenVon(s.nomen.artikel);
        const knopf = wurzel.querySelector(`.pknopf[data-p="${p}"]`);
        await h.zeige(wurzel.querySelector(".hoer-knopf"));
        await h.tippe();
        await sprich(`Ich lese dir einen Satz vor. ${s.text}`);
        await h.pause(300);
        sprich(`${s.nomen.artikel} ${s.nomen.wort} – das ist ${p}. Dann tippst du auf ${p}.`);
        await h.tippe(knopf);
        animiere(knopf, "hops");
        funkenAn(knopf);
        await h.pause(1800);
      },
    };
  },
};
