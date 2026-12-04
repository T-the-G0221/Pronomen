// ⭐ Sortieren – Pronomen-Häuser. Ziehen ODER antippen. Automatisch geprüft.

import { el, esc, animiere, mitte, nachPause } from "../../ui/dom.js";
import { haus, ICON } from "../../ui/svg/figuren.js";
import { nomenBild } from "../../ui/svg/tiere.js";
import { ziehOderTipp } from "../../ui/ziehen.js";
import { sprich } from "../../ui/vorlesen.js";
import { funkenAn } from "../../ui/effekte.js";
import { PRONOMEN, pronomenVon, farbklasse } from "../../kern/grammatik.js";
import { neueRunde, naechsterFreier, meldeFalsch, meldeRichtig, istFertig } from "../../kern/runde.js";

const SLOTS = 3;

export default {
  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const nomen = aufgabe.nomen;
    const runde = neueRunde(nomen.map((_, i) => String(i)));
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));

    const wurzel = el(`<div class="sortieren">
      <div class="ablage">${'<div class="slot"></div>'.repeat(SLOTS)}</div>
      <div class="haeuser">${PRONOMEN.map((p) => `
        <button class="haus ${farbklasse(p)}" data-p="${p}" aria-label="Haus ${p}">
          <span class="haus-bild">${haus(p)}<span class="guck"></span></span>
          <span class="schild ${farbklasse(p)} g-sym">${p}</span>
        </button>`).join("")}</div>
    </div>`);
    bereich.appendChild(wurzel);
    const haeuser = [...wurzel.querySelectorAll(".haus")];
    const hausVon = (p) => haeuser.find((h) => h.dataset.p === p);
    const belegt = () => new Set([...wurzel.querySelectorAll(".karte:not(.weg)")].map((k) => k.dataset.eid));
    const zeigeFortschritt = () => ctx.fortschritt(runde.erledigt, runde.gesamt);
    zeigeFortschritt();

    function neueKarte(slot) {
      const e = naechsterFreier(runde, belegt());
      if (!e) return;
      const n = nomen[+e.id];
      const k = farbklasse(pronomenVon(n.artikel));
      const karte = el(`<div class="karte" data-eid="${e.eid}" data-idx="${e.id}" role="button" aria-label="${esc(n.artikel + " " + n.wort)}">
        ${nomenBild(n, "karte-bild")}
        <div class="nomen"><b class="${k} g-text">${esc(n.artikel)}</b> ${esc(n.wort)}</div>
        <button class="knopf knopf--rund vorlesen" data-kein-ziehen aria-label="Vorlesen">${ICON.lautsprecher}</button>
      </div>`);
      karte.querySelector(".vorlesen").addEventListener("click", (ev) => { ev.stopPropagation(); sprich(`${n.artikel} ${n.wort}`, { audio: n.audio }); });
      slot.appendChild(karte);
      animiere(karte, "ploppen");
    }
    wurzel.querySelectorAll(".slot").forEach(neueKarte);

    const steuerung = ziehOderTipp({
      wurzel: wurzel.querySelector(".ablage"),
      karten: ".karte",
      ziele: () => haeuser,
      signal,
      ablegen: pruefe,
    });

    function pruefe(karte, h, { dx, dy }) {
      const n = nomen[+karte.dataset.idx];
      const p = pronomenVon(n.artikel);
      const eid = karte.dataset.eid;
      if (p === h.dataset.p) {
        // Mikro-Belohnung (≤ 0,8 s): Karte fliegt ins Haus, Haus hüpft, Tier schaut aus dem Fenster.
        karte.classList.add("weg");
        const kr = karte.getBoundingClientRect();
        const ziel = mitte(h.querySelector(".haus-bild"), 0.6);
        const tx = ziel.x - (kr.left + kr.width / 2 - dx), ty = ziel.y - (kr.top + kr.height / 2 - dy);
        karte.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${tx}px, ${ty}px) scale(.15)`, opacity: 0 }],
          { duration: 420, easing: "cubic-bezier(.5,0,.7,1)", fill: "forwards" }
        ).onfinish = () => {
          const slot = karte.parentElement;
          karte.remove();
          animiere(h, "hops");
          const guck = h.querySelector(".guck");
          guck.innerHTML = `<span class="guck-tier">${nomenBild(n)}</span>`;
          animiere(guck.firstElementChild, "ploppen");
          animiere(h.querySelector(".schild"), "leuchten");
          funkenAn(h.querySelector(".haus-bild"), 0.4);
          if (slot) neueKarte(slot);
          if (istFertig(runde)) nachPause(erledigt, 500);
        };
        haeuser.forEach((x) => x.classList.remove("farbhinweis"));
        const lob = ctx.lob();
        const kl = farbklasse(p);
        begleiter.lobe(`${lob} <b class="${kl} g-text">${esc(n.artikel)}</b> ${esc(n.wort)} – <b class="${kl} g-text g-sym">${p}</b>`,
          `${lob} ${n.artikel} ${n.wort} – ${p}!`);
        meldeRichtig(runde, eid);
        zeigeFortschritt();
      } else {
        const { hinweis } = meldeFalsch(runde, eid);
        steuerung.zurueck(karte);
        animiere(karte, "wackeln");
        if (!hinweis) {
          begleiter.hinweis("Hmm … probier es nochmal!", `Hmm. ${n.artikel} ${n.wort}. Probier es nochmal!`);
        } else {
          // Farb-Hinweis nach dem 2. Fehlversuch
          karte.classList.add("hinweis");
          hausVon(p).classList.add("farbhinweis");
          const kl = farbklasse(p);
          begleiter.hinweis(`Schau auf die Farbe: <b class="${kl} g-text">${esc(n.artikel)}</b> → <b class="${kl} g-text g-sym">${p}</b>`,
            `Schau auf die Farbe. ${n.artikel} – ${p}.`);
        }
      }
    }

    return {
      fertig,
      leerlaufZiel: () => wurzel.querySelector(".karte:not(.weg) .vorlesen"),
      async demo(h) {
        const karte = wurzel.querySelector(".karte:not(.weg)");
        if (!karte) return;
        const n = nomen[+karte.dataset.idx];
        const ziel = hausVon(pronomenVon(n.artikel));
        const p = pronomenVon(n.artikel);
        sprich(`Schau mal! Das ist ${n.artikel} ${n.wort}. ${n.artikel} – ${p}. Du kannst die Karte ins Haus ziehen. Oder du tippst die Karte an, und dann das Haus.`);
        // 1) Ziehen vormachen
        await h.zeige(karte);
        await h.pause(700);
        const geist = h.geist(karte);
        karte.style.opacity = ".35";
        try {
          await h.bewege(ziel.querySelector(".haus-bild"), 1500, geist);
          geist.remove();
          animiere(ziel, "hops");
          animiere(ziel.querySelector(".schild"), "leuchten");
          await h.pause(800);
        } finally { karte.style.opacity = ""; }
        // 2) Antippen vormachen
        await h.bewege(karte, 900);
        await h.tippe();
        karte.classList.add("gewaehlt");
        await h.pause(700);
        await h.tippe(ziel.querySelector(".haus-bild"));
        karte.classList.remove("gewaehlt");
        animiere(ziel, "hops");
        await h.pause(600);
      },
    };
  },
};
