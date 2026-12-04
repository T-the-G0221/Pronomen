// Rahmen einer Runde: spielt die Aufgaben einer Kachel nacheinander ab,
// mit Erklär-Demo beim ersten Mal, Fortschritt (Heuballen) und Belohnungen.

import { el, esc } from "../../ui/dom.js";
import { ICON, maskottchen } from "../../ui/svg/figuren.js";
import { erstelleBegleiter } from "../../ui/begleiter.js";
import { spieleDemo } from "../../ui/demo.js";
import { entsperren, stopp } from "../../ui/vorlesen.js";
import { tonEntsperren, ton } from "../../ui/ton.js";
import { zeigeMeso, zeigeHoffest } from "../../ui/feste.js";
import { einstellungen, setze, demoGesehen, aktuellesThema } from "../../einstellungen.js";
import { aktivesPaket, geloesteAufgaben, markiereGeloest, ladeHof, speichereHof } from "../../speicher/daten.js";
import { aufgabenFuerKachel } from "../../kern/paket.js";
import { ladeBilderFuer } from "../../speicher/bilder.js";
import { naechstesTier, stufeKomplett, lobNr } from "../../kern/belohnung.js";

import sortieren from "./sortieren.js";
import hoersaetze from "./hoersaetze.js";
import lueckentext from "./lueckentext.js";
import stellvertreter from "./stellvertreter.js";
import fehlerdetektiv from "./fehlerdetektiv.js";
import raetsel from "./raetsel.js";
import raetselWerkstatt from "./raetselWerkstatt.js";

export const MODULE = { sortieren, hoersaetze, lueckentext, stellvertreter, fehlerdetektiv, raetsel, raetselWerkstatt };

/**
 * Baut den Rahmen und spielt eine Liste von Aufgaben.
 * @param {HTMLElement} app
 * @param {object[]} aufgaben
 * @param {{signal: AbortSignal, vorschau?: boolean, zurueck?: string, beiAufgabeFertig?: (a) => Promise}} o
 *   vorschau: „Als Kind testen“ – nichts wird gespeichert, Heim führt nach `zurueck`
 */
export async function spieleAufgaben(app, aufgaben, { signal, vorschau = false, zurueck = "#/lehrkraft", paketId = null, beiAufgabeFertig } = {}) {
  app.innerHTML = "";
  const rahmen = el(`<div class="runde">
    <header class="leiste">
      <button class="knopf knopf--rund" data-heim aria-label="Zum Start">${ICON.heim}</button>
      <div class="ballen" aria-label="Fortschritt"></div>
      <button class="schalter" data-farbhilfe hidden><i></i><span>Farbe</span></button>
      <button class="knopf knopf--rund" data-hilfe aria-label="Nochmal zeigen">${ICON.hilfe}</button>
      <button class="knopf knopf--rund" data-ton aria-label="Ton an oder aus"></button>
    </header>
    <div class="runde-mitte">
      <div class="begleiter-platz"></div>
      <main class="aufgabe-bereich"></main>
    </div>
  </div>`);
  if (vorschau) {
    rahmen.classList.add("runde--vorschau");
    rahmen.prepend(el(`<div class="vorschau-band" role="status"><span>Testansicht – es wird nichts gespeichert.</span>
      <a href="${esc(zurueck)}">Test beenden</a></div>`));
  }
  app.appendChild(rahmen);
  const begleiter = erstelleBegleiter({ signal });
  rahmen.querySelector(".begleiter-platz").appendChild(begleiter.element);
  const bereich = rahmen.querySelector(".aufgabe-bereich");
  const ballen = rahmen.querySelector(".ballen");
  const tonKnopf = rahmen.querySelector("[data-ton]");
  const farbKnopf = rahmen.querySelector("[data-farbhilfe]");
  const zeigeTon = () => (tonKnopf.innerHTML = einstellungen().effekttoene ? ICON.lautsprecher : ICON.tonAus);
  zeigeTon();
  tonKnopf.addEventListener("click", async () => { await setze({ effekttoene: !einstellungen().effekttoene }); zeigeTon(); ton("tipp"); });
  rahmen.querySelector("[data-heim]").addEventListener("click", () => { stopp(); location.hash = vorschau ? zurueck : "#/"; });

  let lobZaehler = 0;
  const fortschritt = (erledigt, gesamt) => {
    ballen.innerHTML = Array.from({ length: gesamt }, (_, i) => `<i class="${i < erledigt ? "voll" : ""}"></i>`).join("");
  };

  for (const aufgabe of aufgaben) {
    if (signal.aborted) return { abgebrochen: true };
    const modul = MODULE[aufgabe.typ];
    const lokal = new AbortController();
    signal.addEventListener("abort", () => lokal.abort(), { once: true });
    bereich.innerHTML = "";
    bereich.className = `aufgabe-bereich typ-${aufgabe.typ}`;

    // Farbhilfe-Schalter (nur bei Texten)
    const fhStart = modul.farbhilfe?.(aufgabe);
    farbKnopf.hidden = fhStart === undefined || fhStart === null;
    const setzeFarbhilfe = (an) => {
      bereich.classList.toggle("ohne-farbhilfe", !an);
      farbKnopf.classList.toggle("an", an);
    };
    setzeFarbhilfe(fhStart !== false);
    farbKnopf.onclick = () => { setzeFarbhilfe(bereich.classList.contains("ohne-farbhilfe")); ton("tipp"); };

    const ctx = {
      bereich, aufgabe, begleiter, signal: lokal.signal, fortschritt, vorschau, paketId,
      lob: () => lobNr(lobZaehler++),
    };
    const lauf = modul.render(ctx);
    begleiter.sage(esc(aufgabe.anweisung || aufgabe.titel));
    begleiter.leerlauf(lauf.leerlaufZiel ?? (() => null));

    const erklaeren = async () => {
      entsperren(); tonEntsperren();
      begleiter.erklaere(esc(aufgabe.anweisung || aufgabe.titel));
      await spieleDemo(lauf.demo ?? (async () => {}));
      begleiter.zustand("neutral");
      begleiter.sage("Jetzt du!");
    };
    rahmen.querySelector("[data-hilfe]").onclick = erklaeren;

    if (!einstellungen().demosGesehen[aufgabe.typ]) {
      await startKnopf(signal);
      if (!vorschau) await demoGesehen(aufgabe.typ);
      await erklaeren();
    }

    await lauf.fertig;
    lokal.abort();
    if (signal.aborted) return { abgebrochen: true };
    stopp();
    if (beiAufgabeFertig) await beiAufgabeFertig(aufgabe);
  }
  return { abgebrochen: false };
}

/** Großer ▶-Knopf beim ersten Öffnen (iPads spielen Ton erst nach einem Tipp). */
function startKnopf(signal) {
  return new Promise((weiter) => {
    const v = el(`<div class="vorhang start-vorhang">
      <div class="start-inhalt">${maskottchen("erklaert", "gross")}
      <button class="knopf knopf--haupt los" aria-label="Los geht's">${ICON.weiter}</button></div></div>`);
    document.body.appendChild(v);
    const zu = () => { v.remove(); weiter(); };
    v.querySelector(".los").addEventListener("click", zu, { once: true });
    signal.addEventListener("abort", zu, { once: true });
  });
}

/** Route #/stufe/1 … #/raetsel */
export async function zeigeKachel(app, kachel, signal) {
  const thema = aktuellesThema();
  const paket = await aktivesPaket(einstellungen().aktivesPaket, einstellungen().thema);
  const aufgaben = aufgabenFuerKachel(paket, kachel).filter((a) => MODULE[a.typ]);
  await ladeBilderFuer(aufgaben);
  if (!aufgaben.length) {
    app.innerHTML = `<div class="leer-hinweis"><p>Hier gibt es noch keine Aufgaben.</p><a class="knopf knopf--haupt" href="#/">${ICON.heim}</a></div>`;
    return;
  }
  const geloest = await geloesteAufgaben(paket.id);
  const start = Math.max(0, aufgaben.findIndex((a) => !geloest.has(a.id)));
  const reihenfolge = [...aufgaben.slice(start), ...aufgaben.slice(0, start)];

  const ergebnis = await spieleAufgaben(app, reihenfolge, {
    signal, paketId: paket.id,
    beiAufgabeFertig: async (a) => {
      const { ersteMal } = await markiereGeloest(paket.id, a.id);
      geloest.add(a.id);
      const hof = await ladeHof(thema.id);
      let tier = ersteMal ? naechstesTier(hof.tiere, thema.tiere) : null;
      const neu = !!tier;
      if (tier) { hof.tiere.push(tier); await speichereHof(hof, thema.id); }
      else tier = hof.tiere.length ? hof.tiere[Math.floor(Math.random() * hof.tiere.length)] : thema.tiere[0];
      await zeigeMeso({ tier, neu });
    },
  });
  if (ergebnis.abgebrochen || signal.aborted) return;

  // Makro: Stufe komplett → Hoffest + Abzeichen (einmalig)
  const hof = await ladeHof(thema.id);
  if (typeof kachel === "number" && stufeKomplett(aufgaben, geloest) && !hof.abzeichen.includes(kachel)) {
    hof.abzeichen.push(kachel);
    await speichereHof(hof, thema.id);
    await zeigeHoffest({ stufe: kachel, tiere: hof.tiere });
  }
  if (signal.aborted) return;
  app.innerHTML = "";
  app.appendChild(el(`<div class="ende">
    <div class="ende-figur">${maskottchen("feiert")}</div>
    <div class="blase">Super gemacht!</div>
    <div class="knopfreihe">
      <a class="knopf knopf--haupt" href="#/hof"><span class="mini-scheune">${ICON[thema.haus]}</span>${thema.ort}</a>
      <a class="knopf knopf--rund" href="#/" aria-label="Zum Start">${ICON.heim}</a>
    </div></div>`));
}
