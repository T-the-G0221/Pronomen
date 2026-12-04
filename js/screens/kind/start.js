// Startbildschirm

import { el, esc, animiere } from "../../ui/dom.js";
import { ICON, haus, maskottchen } from "../../ui/svg/figuren.js";
import { tierKopf } from "../../ui/svg/tiere.js";
import { sprich, entsperren } from "../../ui/vorlesen.js";
import { ton, tonEntsperren } from "../../ui/ton.js";
import { einstellungen, setze, aktuellesThema, freieThemen, sprache } from "../../einstellungen.js";
import { istThemenPaket } from "../../kern/themen.js";
import { aktivesPaket, geloesteAufgaben, ladeHof } from "../../speicher/daten.js";
import { aufgabenFuerKachel } from "../../kern/paket.js";

const svgInhalt = (s) => s.replace(/<\/?svg[^>]*>/g, "");

const KACHELN = [
  { kachel: 1, ziel: "#/stufe/1", name: "Häuser", sprich: "Ein Stern. Die Pronomen-Häuser.",
    bild: `<svg class="bild" viewBox="0 0 130 100" aria-hidden="true">
      <g transform="translate(0 36) scale(.36)">${svgInhalt(haus("er"))}</g>
      <g transform="translate(36 22) scale(.36)">${svgInhalt(haus("sie"))}</g>
      <g transform="translate(72 36) scale(.36)">${svgInhalt(haus("es"))}</g></svg>` },
  { kachel: 2, ziel: "#/stufe/2", name: "Lücken", sprich: "Zwei Sterne. Lückentext.", bild: ICON.luecke.replace("<svg", '<svg class="bild"') },
  { kachel: 3, ziel: "#/stufe/3", name: "Profi", sprich: "Drei Sterne. Stellvertreter-Profi.",
    bild: (tier) => `<svg class="bild" viewBox="0 0 130 100" aria-hidden="true">
      <g transform="translate(2 22) scale(.48)">${svgInhalt(tierKopf(tier))}</g>
      <path d="M62 50 H84 M76 40 L86 50 L76 60" fill="none" stroke="#3E2A1C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="108" y="62" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="34" style="fill: var(--er)">er</text></svg>` },
  { kachel: "raetsel", ziel: "#/raetsel", name: "Rätsel", sprich: "Rätsel.", frage: true, sonder: true, bild: ICON.raetsel.replace("<svg", '<svg class="bild"') },
  { kachel: "schreiben", ziel: null, name: "Schreiben", sprich: "Schreiben. Kommt bald.", sonder: true, bald: true, bild: ICON.stift.replace("<svg", '<svg class="bild"') },
];

export async function zeigeStart(app) {
  const e = einstellungen();
  const thema = aktuellesThema();
  const paket = await aktivesPaket(e.aktivesPaket, thema.id);
  const geloest = await geloesteAufgaben(paket.id);
  const hof = await ladeHof(thema.id);

  const kachelHtml = KACHELN.map((k) => ({ ...k, bild: typeof k.bild === "function" ? k.bild(thema.vorschau[0]) : k.bild })).map((k) => {
    const aufgaben = aufgabenFuerKachel(paket, k.kachel);
    if (!aufgaben.length && !k.bald) return "";
    const punkte = aufgaben.map((a) => `<i class="${geloest.has(a.id) ? "voll" : ""}"></i>`).join("");
    const sterne = typeof k.kachel === "number" ? ICON.stern().repeat(k.kachel) : "";
    const abzeichen = typeof k.kachel === "number" && hof.abzeichen.includes(k.kachel)
      ? `<span class="abzeichen" title="Abzeichen">✓</span>` : "";
    return `<button class="kachel ${k.sonder ? "kachel--sonder" : ""} ${k.bald ? "kachel--bald" : ""}" data-ziel="${k.ziel ?? ""}" data-sprich="${esc(k.frage ? `${k.sprich} ${sprache().frageBild}` : k.sprich)}">
      ${abzeichen}<span class="sterne">${sterne}</span>${k.bild}
      <span class="name">${k.name}</span><span class="punkte">${k.bald ? "bald" : punkte}</span></button>`;
  }).join("");

  app.innerHTML = "";
  const s = el(`<div class="start">
    <div class="welt-sonne"></div><div class="welt-zaun"></div><div class="welt-boden"></div><div class="schnee" aria-hidden="true"></div><div class="lichter" aria-hidden="true"></div>
    <header class="start-leiste">
      <button class="knopf knopf--rund" data-ton aria-label="Ton an oder aus"></button>
      <a class="scheune-knopf" href="#/hof" aria-label="${thema.ort}">
        ${ICON[thema.haus]}<span class="anzahl">${hof.tiere.length} ${hof.tiere.length === 1 ? sprache().einzahl : sprache().mehrzahl}</span></a>
    </header>
    <main class="start-mitte">
      <section class="held">
        <button class="held-figur" aria-label="Maskottchen">${maskottchen("neutral")}</button>
        <div class="titel-block">
          <h1>${thema.titel}</h1>
          <div class="pronomen-zeile"><span class="g-er g-text g-sym">er</span><span class="g-sie g-text g-sym">sie</span><span class="g-es g-text g-sym">es</span></div>
          <div class="blase blase--links begruessung">
            <button class="knopf knopf--rund knopf--klein" data-vorlesen aria-label="Vorlesen">${ICON.lautsprecher}</button>
            <span>Hallo! Was möchtest du spielen?</span>
          </div>
        </div>
      </section>
      <nav class="kacheln" aria-label="Was möchtest du spielen?">${kachelHtml}</nav>
    </main>
    <footer class="start-fuss">
      ${freieThemen().length > 1 ? `<button class="themen-knopf" data-themen aria-haspopup="dialog" aria-label="Welt wählen">
        <span class="themen-bild">${tierKopf(thema.vorschau[0])}</span>
        <span class="themen-text"><b>${esc(thema.name)}</b><small>Welt wechseln</small></span></button>` : ""}
      <span class="paketname">Aufgaben: ${esc(paket.titel)}</span>
      <a class="schloss" href="#/lehrkraft" aria-label="Lehrkraft-Bereich">${ICON.schloss}</a>
    </footer>
  </div>`);
  app.appendChild(s);

  const figur = s.querySelector(".maskottchen");
  const begruessen = () => {
    entsperren(); tonEntsperren();
    figur.setAttribute("data-zustand", "erklaert");
    setTimeout(() => figur.setAttribute("data-zustand", "neutral"), 3500);
    sprich("Hallo! Ich bin der Stellvertreter. Was möchtest du spielen?");
  };
  s.querySelector("[data-vorlesen]").addEventListener("click", begruessen);
  s.querySelector(".held-figur").addEventListener("click", begruessen);

  const tonKnopf = s.querySelector("[data-ton]");
  const zeigeTon = () => (tonKnopf.innerHTML = einstellungen().effekttoene ? ICON.lautsprecher : ICON.tonAus);
  zeigeTon();
  tonKnopf.addEventListener("click", async () => { await setze({ effekttoene: !einstellungen().effekttoene }); zeigeTon(); ton("tipp"); });

  s.querySelector("[data-themen]")?.addEventListener("click", () => {
    entsperren(); tonEntsperren(); ton("tipp");
    zeigeThemenWahl(app);
  });

  s.querySelector(".kacheln").addEventListener("click", (ev) => {
    const k = ev.target.closest(".kachel");
    if (!k) return;
    entsperren(); tonEntsperren();     // iOS: Ton/Sprache im Tipp freischalten
    ton("tipp");
    if (k.dataset.ziel) {
      location.hash = k.dataset.ziel;
    } else {
      animiere(k, "wackeln");
      sprich(k.dataset.sprich);
    }
  });
}

/** Liste der Welten (Themen). Antippen wechselt Aufgaben, Tiere und Aussehen. */
function zeigeThemenWahl(app) {
  const aktuell = aktuellesThema().id;
  const v = el(`<div class="vorhang dunkel themen-wahl" role="dialog" aria-label="Welt wählen">
    <div class="buehne-karte themen-karte">
      <h2>Welche Welt möchtest du spielen?</h2>
      <ul class="themen-liste">${freieThemen().map((t) => `<li>
        <button class="themen-eintrag thema-${t.id} ${t.id === aktuell ? "aktiv" : ""}" data-thema="${t.id}" aria-pressed="${t.id === aktuell}">
          <span class="themen-tiere">${t.vorschau.map((n) => tierKopf(n)).join("")}</span>
          <span class="themen-name">${esc(t.name)}</span>
          ${t.id === aktuell ? `<span class="themen-haken" aria-hidden="true">✓</span>` : ""}
        </button></li>`).join("")}</ul>
      <div class="knopfreihe"><button class="knopf knopf--rund" data-zu aria-label="Schließen">✕</button></div>
    </div></div>`);
  document.body.appendChild(v);
  const zu = () => v.remove();
  v.querySelector("[data-zu]").addEventListener("click", zu);
  v.addEventListener("click", (ev) => { if (ev.target === v) zu(); });
  v.querySelectorAll("[data-thema]").forEach((b) => b.addEventListener("click", async () => {
    const id = b.dataset.thema;
    ton("tipp");
    const t = freieThemen().find((x) => x.id === id);
    sprich(`${t.name}.`);
    // Eigenes Paket der Lehrerin bleibt aktiv – dann wechseln nur Aussehen und Belohnungen
    if (id !== aktuell) await setze(istThemenPaket(einstellungen().aktivesPaket) ? { thema: id, aktivesPaket: id } : { thema: id });
    zu();
    if (id !== aktuell) await zeigeStart(app);
  }));
}
