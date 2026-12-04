// ⭐⭐⭐ Rätsel-Werkstatt: geheimes Tier wählen, 2–3 Sätze bauen
// (Pronomen + Satzanfang + freies Ende). Das Pronomen wird SOFORT geprüft.
// Die freien Enden gehen als Text an die Lehrerin. Danach rät ein Partnerkind.

import { el, esc, animiere, nachPause } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { nomenBild } from "../../ui/svg/tiere.js";
import { sprich } from "../../ui/vorlesen.js";
import { funkenAn, konfetti } from "../../ui/effekte.js";
import { ton } from "../../ui/ton.js";
import { PRONOMEN, farbklasse, gross, pronomenVon } from "../../kern/grammatik.js";
import { pruefeWerkstattPronomen, baueSatz, satzVollstaendig, rateAuswahl, gleichesNomen } from "../../kern/raetsel.js";
import { speichereAbgabe } from "../../speicher/daten.js";
import { bildKnopf } from "./raetsel.js";
import { sprache } from "../../einstellungen.js";

export default {
  farbhilfe: () => true,

  render(ctx) {
    const { bereich, aufgabe, begleiter, signal } = ctx;
    const tiere = aufgabe.tiere;
    const min = aufgabe.minSaetze ?? 2, max = aufgabe.maxSaetze ?? 3;
    let geheim = null;
    const saetze = [];
    let erledigt;
    const fertig = new Promise((ok) => (erledigt = ok));
    const wurzel = el(`<div class="werkstatt"></div>`);
    bereich.appendChild(wurzel);
    ctx.fortschritt(0, 4);

    /* ---------- 1. Geheimes Tier wählen ---------- */
    function schritt1() {
      wurzel.innerHTML = `<h2 class="werk-titel">${sprache().geheimWaehlen}</h2>
        <div class="bilder bilder--viele">${tiere.map(bildKnopf).join("")}</div>`;
      wurzel.querySelector(".bilder").addEventListener("click", (e) => {
        const b = e.target.closest(".bildwahl");
        if (!b) return;
        geheim = tiere[+b.dataset.i];
        animiere(b, "hops");
        ton("tipp");
        nachPause(schritt2, 350);
      });
    }

    /* ---------- 2. Sätze bauen ---------- */
    function schritt2() {
      ctx.fortschritt(1, 4);
      const k = farbklasse(pronomenVon(geheim.artikel));
      wurzel.innerHTML = `
        <div class="geheim-karte" title="${sprache().geheimTitel}">${nomenBild(geheim)}<span>Psst!<br><b class="${k} g-text fh">${esc(geheim.artikel)}</b> ${esc(geheim.wort)}</span></div>
        <h2 class="werk-titel">Bau dein Rätsel</h2>
        <div class="saetze-bau"></div>
        <div class="knopfreihe">
          <button class="knopf" data-plus>+ Noch ein Satz</button>
          <button class="knopf knopf--haupt" data-fertig disabled>${ICON.weiter}<span>Fertig</span></button>
        </div>`;
      const liste = wurzel.querySelector(".saetze-bau");
      const plus = wurzel.querySelector("[data-plus]");
      const fertigKnopf = wurzel.querySelector("[data-fertig]");
      const pruefeKnoepfe = () => {
        const vollstaendig = saetze.filter(satzVollstaendig).length;
        fertigKnopf.disabled = vollstaendig < min || saetze.some((s) => !satzVollstaendig(s));
        plus.hidden = saetze.length >= max || saetze.some((s) => !satzVollstaendig(s));
      };
      const neueZeile = () => {
        const satz = { pronomen: null, pronomenOk: false, anfang: null, ende: "" };
        saetze.push(satz);
        const zeile = el(`<div class="bau-zeile">
          <div class="bau-pronomen">${PRONOMEN.map((p) => `<button class="pknopf pknopf--klein ${farbklasse(p)} fh g-sym" data-p="${p}">${gross(p)}</button>`).join("")}</div>
          <div class="bau-anfang" hidden>${aufgabe.satzanfaenge.map((a) => `<button class="baustein" data-a="${esc(a)}">${esc(a)}</button>`).join("")}</div>
          <input class="bau-ende" type="text" hidden autocomplete="off" autocorrect="off" spellcheck="false" placeholder="…" aria-label="Wie geht der Satz weiter?">
        </div>`);
        liste.appendChild(zeile);
        zeile.querySelector(".bau-pronomen").addEventListener("click", (e) => {
          const b = e.target.closest("[data-p]");
          if (!b || satz.pronomenOk) return;
          if (pruefeWerkstattPronomen(geheim, b.dataset.p)) {
            satz.pronomen = b.dataset.p;
            satz.pronomenOk = true;
            zeile.querySelectorAll(".bau-pronomen .pknopf").forEach((x) => { if (x !== b) x.remove(); });
            b.classList.add("fest");
            funkenAn(b);
            begleiter.lobe(`${ctx.lob()} Jetzt wähle, wie es weitergeht.`, "Genau! Jetzt wähle, wie es weitergeht.");
            zeile.querySelector(".bau-anfang").hidden = false;
          } else {
            animiere(b, "wackeln");
            const p = pronomenVon(geheim.artikel);
            begleiter.hinweis(`${sprache().passtZuGeheim} <b class="${farbklasse(p)} g-text fh">${esc(geheim.artikel)}</b> ${esc(geheim.wort)}`,
              `${sprache().passtZuGeheim} ${geheim.artikel} ${geheim.wort}.`);
          }
          pruefeKnoepfe();
        });
        zeile.querySelector(".bau-anfang").addEventListener("click", (e) => {
          const b = e.target.closest("[data-a]");
          if (!b) return;
          satz.anfang = b.dataset.a;
          zeile.querySelectorAll(".baustein").forEach((x) => x.classList.toggle("an", x === b));
          const eingabe = zeile.querySelector(".bau-ende");
          eingabe.hidden = false;
          eingabe.focus();
          pruefeKnoepfe();
        });
        zeile.querySelector(".bau-ende").addEventListener("input", (e) => { satz.ende = e.target.value; pruefeKnoepfe(); });
        pruefeKnoepfe();
      };
      plus.addEventListener("click", neueZeile);
      fertigKnopf.addEventListener("click", schritt3);
      neueZeile();
      begleiter.sage("Wähle: Er, Sie oder Es?");
    }

    /* ---------- 3. Vorlesen + Abgabe an die Lehrerin ---------- */
    async function schritt3() {
      ctx.fortschritt(2, 4);
      const fertigeSaetze = saetze.filter(satzVollstaendig).map((s) => baueSatz(s.pronomen, s.anfang, s.ende));
      const text = fertigeSaetze.join(" ");
      if (!ctx.vorschau) {
        try {
          await speichereAbgabe({
            id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            paketId: ctx.paketId ?? null, aufgabeId: aufgabe.id, typ: "raetselWerkstatt",
            text, tier: { wort: geheim.wort, artikel: geheim.artikel },
            teile: saetze.filter(satzVollstaendig).map(({ pronomen, anfang, ende }) => ({ pronomen, anfang, ende })),
            vorpruefung: null, status: "wartet", markierungen: [], zeitstempel: new Date().toISOString(), verlauf: [],
          });
        } catch { /* läuft trotzdem weiter */ }
      }
      wurzel.innerHTML = `<h2 class="werk-titel">Dein Rätsel</h2>
        <div class="raetsel-karte"><p class="raetsel-text">${fertigeSaetze.map((s) => esc(s)).join("<br>")}</p></div>
        <div class="knopfreihe">
          <button class="knopf" data-lies>${ICON.lautsprecher}<span>Vorlesen</span></button>
          <button class="knopf knopf--haupt" data-partner>${ICON.weiter}<span>Partnerkind raten lassen</span></button>
        </div>`;
      begleiter.sage("Super! Gib das iPad deinem Partnerkind.");
      wurzel.querySelector("[data-lies]").addEventListener("click", () => sprich(text));
      wurzel.querySelector("[data-partner]").addEventListener("click", () => schritt4(text, fertigeSaetze));
    }

    /* ---------- 4. Partnerkind rät ---------- */
    function schritt4(text, fertigeSaetze) {
      ctx.fortschritt(3, 4);
      const auswahl = rateAuswahl(geheim, tiere);
      wurzel.innerHTML = `<h2 class="werk-titel">${sprache().frageBild}</h2>
        <div class="raetsel-karte">
          <button class="knopf knopf--rund vorlesen" data-lies aria-label="Vorlesen">${ICON.lautsprecher}</button>
          <p class="raetsel-text">${fertigeSaetze.map((s) => esc(s)).join("<br>")}</p></div>
        <div class="bilder">${auswahl.map(bildKnopf).join("")}</div>`;
      begleiter.sage("Hör zu und rate!");
      wurzel.querySelector("[data-lies]").addEventListener("click", () => sprich(text));
      wurzel.querySelector(".bilder").addEventListener("click", (e) => {
        const b = e.target.closest(".bildwahl");
        if (!b || b.disabled) return;
        const n = auswahl[+b.dataset.i];
        if (gleichesNomen(n, geheim)) {
          wurzel.querySelectorAll(".bildwahl").forEach((x) => (x.disabled = true));
          b.classList.add("richtig");
          animiere(b, "hops");
          ctx.fortschritt(4, 4);
          konfetti(1500);
          begleiter.lobe("Richtig geraten!", "Richtig geraten!");
          begleiter.zustand("feiert", 2000);
          const weiter = el(`<div class="knopfreihe"><button class="knopf knopf--haupt">${ICON.weiter}<span>Weiter</span></button></div>`);
          wurzel.appendChild(weiter);
          weiter.querySelector("button").addEventListener("click", erledigt, { once: true });
        } else {
          animiere(b, "wackeln");
          begleiter.hinweis("Nochmal raten!", "Nochmal raten!");
        }
      });
    }

    schritt1();

    return {
      fertig,
      leerlaufZiel: () => null,
      async demo(h) {
        sprich(`${sprache().denkstDir} Dann baust du ein Rätsel: Er, Sie oder Es, dann ein Wort wie hat oder kann, und dann schreibst du weiter. Zum Schluss rät ein anderes Kind.`);
        const erstes = wurzel.querySelector(".bildwahl");
        if (!erstes) return;
        await h.zeige(erstes);
        await h.tippe();
        await h.pause(3500);
        const letztes = [...wurzel.querySelectorAll(".bildwahl")].at(-1);
        await h.bewege(letztes, 1500);
        await h.pause(3000);
      },
    };
  },
};
