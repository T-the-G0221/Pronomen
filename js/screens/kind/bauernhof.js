// „Mein Bauernhof“ / „Mein Winterland“: eingezogene Tiere, antippbar (Geräusch + Satz mit Pronomen), Abzeichen.
// Jedes Thema hat seinen eigenen Ort mit eigenen Tieren.

import { el, animiere } from "../../ui/dom.js";
import { ICON } from "../../ui/svg/figuren.js";
import { tierGanz } from "../../ui/svg/tiere.js";
import { sprich, entsperren } from "../../ui/vorlesen.js";
import { ladeHof } from "../../speicher/daten.js";
import { aktuellesThema } from "../../einstellungen.js";
import { tierSatz, TIER_INFO } from "../../ui/feste.js";

// [tier, links %, unten %, hinten?]  – hinten: 4 Plätze, vorne: 5 Plätze
const HINTEN = [[38, 33], [54, 33], [70, 33], [86, 33]];
const VORNE = [[14, 4], [32, 4], [50, 4], [68, 4], [86, 4]];
const PLAETZE = {
  bauernhof: [
    ["hase", 38, 33, true], ["katze", 54, 33, true], ["kuh", 70, 33, true], ["schaf", 86, 33, true],
    ["ente", 14, 4], ["hund", 32, 4], ["pferd", 50, 4], ["esel", 68, 4], ["schwein", 86, 4],
    ["goldhuhn", 16, 71, true],
  ],
  winter: [
    ...["eule", "fuchs", "rentier", "reh"].map((t, i) => [t, ...HINTEN[i], true]),
    ...["pinguin", "maus", "eisbaer", "eichhoernchen", "robbe"].map((t, i) => [t, ...VORNE[i]]),
  ],
};

export async function zeigeBauernhof(app, signal) {
  const thema = aktuellesThema();
  const hof = await ladeHof(thema.id);
  const plaetze = PLAETZE[thema.id] ?? PLAETZE.bauernhof;
  const deko = thema.id === "winter"
    ? `<div class="sz-tanne t1">${ICON.tanne}</div><div class="sz-tanne t2">${ICON.tanne}</div><div class="schnee" aria-hidden="true"></div>`
    : "";
  app.innerHTML = "";
  const s = el(`<div class="hof">
    <header class="hof-leiste">
      <a class="knopf knopf--rund" href="#/" aria-label="Zum Start">${ICON.heim}</a>
      <h1>${thema.ort}</h1>
      <div class="regal" aria-label="Meine Abzeichen">${[1, 2, 3].map((n) =>
        `<div class="orden ${hof.abzeichen.includes(n) ? "" : "leer"}" title="Pronomen-Profi ${"⭐".repeat(n)}"><span class="sterne">${ICON.stern().repeat(n)}</span></div>`).join("")}</div>
    </header>
    <main class="szene">
      <div class="sz-sonne"></div><div class="sz-huegel h1"></div><div class="sz-huegel h2"></div>
      <div class="sz-boden"></div><div class="sz-zaun"></div>${deko}
      <div class="sz-scheune">${ICON[thema.haus]}</div>
    </main>
  </div>`);
  app.appendChild(s);
  const szene = s.querySelector(".szene");

  for (const [name, x, y, hinten] of plaetze) {
    const hat = name === "goldhuhn" ? hof.goldhuehner > 0 : hof.tiere.includes(name);
    const p = el(`<button data-tier="${name}" class="platz ${hinten ? "hinten" : ""} ${hat ? "" : "leer"} ${name === "goldhuhn" ? "ehrenplatz" : ""}"
      style="left:${x}%;bottom:${y}%" aria-label="${hat ? TIER_INFO[name].wort : "freier Platz"}">${hat ? tierGanz(name) : name === "goldhuhn" ? "★" : "?"}</button>`);
    szene.appendChild(p);
    if (!hat) { p.disabled = true; continue; }
    p.addEventListener("click", () => {
      entsperren();
      animiere(p, "hops");
      p.querySelector(".sprech")?.remove();
      const satz = tierSatz(name);
      const blase = el(`<div class="blase sprech ploppen">${satz.html}</div>`);
      p.appendChild(blase);
      setTimeout(() => blase.remove(), 3200);
      sprich(`${TIER_INFO[name].laut} ${satz.text}`);    // vom Kind angetippt → wird gesprochen
    }, { signal });
  }

  if (!hof.tiere.length) {
    szene.appendChild(el(`<div class="blase hof-leer">Noch ist es leer hier. Löse Aufgaben – dann ziehen Tiere ein!</div>`));
  }
}
