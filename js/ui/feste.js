// Meso (Tier zieht ein) und Makro (Hoffest / Winterfest) – jede Belohnung wiederholt den Lernstoff.

import { el, esc } from "./dom.js";
import { tierGanz } from "./svg/tiere.js";
import { ICON, maskottchen } from "./svg/figuren.js";
import { ton } from "./ton.js";
import { sprich } from "./vorlesen.js";
import { konfetti } from "./effekte.js";
import { einstellungen, aktuellesThema, sprache } from "../einstellungen.js";
import { pronomenVon, farbklasse } from "../kern/grammatik.js";

export const TIER_INFO = Object.freeze({
  hund: { artikel: "der", wort: "Hund", laut: "Wau wau!" },
  hase: { artikel: "der", wort: "Hase", laut: "Schnupper schnupper!" },
  esel: { artikel: "der", wort: "Esel", laut: "I-aah!" },
  katze: { artikel: "die", wort: "Katze", laut: "Miau!" },
  kuh: { artikel: "die", wort: "Kuh", laut: "Muuh!" },
  ente: { artikel: "die", wort: "Ente", laut: "Quak quak!" },
  pferd: { artikel: "das", wort: "Pferd", laut: "Wieher!" },
  schwein: { artikel: "das", wort: "Schwein", laut: "Oink oink!" },
  schaf: { artikel: "das", wort: "Schaf", laut: "Mäh!" },
  goldhuhn: { artikel: "das", wort: "goldene Huhn", laut: "Gack gack!" },
  // Winter
  pinguin: { artikel: "der", wort: "Pinguin", laut: "Watschel watschel!" },
  eisbaer: { artikel: "der", wort: "Eisbär", laut: "Brumm brumm!" },
  fuchs: { artikel: "der", wort: "Fuchs", laut: "Schnüffel schnüffel!" },
  eule: { artikel: "die", wort: "Eule", laut: "Schuhu!" },
  robbe: { artikel: "die", wort: "Robbe", laut: "Ouh ouh!" },
  maus: { artikel: "die", wort: "Maus", laut: "Piep piep!" },
  rentier: { artikel: "das", wort: "Rentier", laut: "Klingeling!" },
  reh: { artikel: "das", wort: "Reh", laut: "Tripp trapp!" },
  eichhoernchen: { artikel: "das", wort: "Eichhörnchen", laut: "Knack knack!" },
  // Winter: Gegenstände
  schneemann: { artikel: "der", wort: "Schneemann", laut: "Brrr, ist das kalt!" },
  schlitten: { artikel: "der", wort: "Schlitten", laut: "Wiiii!" },
  muetze: { artikel: "die", wort: "Mütze", laut: "Schön warm!" },
  kerze: { artikel: "die", wort: "Kerze", laut: "Flackerflacker!" },
  geschenk: { artikel: "das", wort: "Geschenk", laut: "Überraschung!" },
  iglu: { artikel: "das", wort: "Iglu", laut: "Kuschelig hier!" },
});

/** „Ich bin der Esel – also ER!“ als HTML und als Sprechtext */
export function tierSatz(name) {
  const t = TIER_INFO[name];
  const p = pronomenVon(t.artikel);
  const k = farbklasse(p);
  return {
    html: `Ich bin <b class="${k} g-text">${t.artikel}</b> ${esc(t.wort)} – also <b class="${k} g-text g-sym">${p.toUpperCase()}</b>!`,
    text: `Ich bin ${t.artikel} ${t.wort}. Also: ${p}!`,
  };
}

/**
 * Meso-Belohnung nach einer Aufgabe. Wartet auf „Weiter“.
 * @param {{tier: string, neu: boolean}} o
 */
export function zeigeMeso({ tier, neu }) {
  return new Promise((weiter) => {
    const satz = tierSatz(tier);
    const v = el(`<div class="vorhang dunkel meso" role="dialog">
      <div class="buehne-karte meso-karte">
        <h2>${neu ? sprache().neu : "Geschafft!"}</h2>
        <div class="meso-tier einlaufen">${tierGanz(tier)}</div>
        <div class="blase meso-blase">${satz.html}</div>
        <div class="knopfreihe">
          <button class="knopf knopf--haupt" data-weiter>${ICON.weiter}<span>Weiter</span></button>
        </div>
      </div></div>`);
    document.body.appendChild(v);
    ton("fertig");
    if (einstellungen().sprechen) setTimeout(() => sprich(satz.text), 900);
    v.querySelector(".meso-tier").addEventListener("click", () => sprich(`${TIER_INFO[tier].laut} ${satz.text}`));
    v.querySelector("[data-weiter]").addEventListener("click", () => { v.remove(); weiter(); }, { once: true });
  });
}

/**
 * Makro: Hoffest mit Abzeichen (max. 3 s, per Tipp überspringbar; ruhig: 1 s, ohne Konfetti).
 */
export function zeigeHoffest({ stufe, tiere }) {
  return new Promise((fertig) => {
    const ruhig = einstellungen().ruhig;
    const dauer = ruhig ? 1000 : 3000;
    const chips = tiere.slice(0, 6).map((t) => {
      const p = pronomenVon(TIER_INFO[t].artikel);
      return `<div class="fest-tier">${tierGanz(t)}<span class="fest-chip ${farbklasse(p)} g-sym">${p}</span></div>`;
    }).join("");
    const fest = aktuellesThema().fest;
    const v = el(`<div class="vorhang dunkel hoffest" role="dialog" aria-label="${fest}">
      <div class="buehne-karte urkunde">
        <h2>${fest}!</h2>
        <div class="medaille">${ICON.stern().repeat(stufe)}</div>
        <div class="urkunde-titel">Pronomen-Profi</div>
        <div class="fest-tiere ${ruhig ? "" : "tanzen"}">${chips}</div>
        <div class="fest-maskottchen">${maskottchen("feiert")}</div>
      </div></div>`);
    document.body.appendChild(v);
    konfetti(dauer);
    ton("fertig");
    if (einstellungen().sprechen) sprich(`${fest}! Du bist Pronomen-Profi!`);
    let zu = false;
    const ende = () => { if (zu) return; zu = true; v.remove(); fertig(); };
    v.addEventListener("click", ende);
    setTimeout(ende, dauer);
  });
}
