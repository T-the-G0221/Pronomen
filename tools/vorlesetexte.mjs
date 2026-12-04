// Sammelt alle Sätze, die die App vorlesen kann und die vorher bekannt sind:
//  - feste Texte im Code (Anweisungen, Lob, Hinweise, Demos) – automatisch aus "…"-Literalen
//  - zusammengesetzte Ansagen (z. B. „der Hund – er!“) – hier nachgebaut, für jedes Nomen
//  - alle Texte der mitgelieferten Pakete aller Themen (Sätze, Rätsel, Geschichten vorher/nachher, Lücken)
// Frei geschriebene Kindertexte (Rätsel-Werkstatt, Freitext) sind nicht vorher bekannt
// → dort liest weiter die Gerätestimme.
//
// Aufruf:  node tools/vorlesetexte.mjs        → Liste aller Sätze
// Hinweis: Neue Ansage mit ${…} in einem Screen? Dann hier ergänzen.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { saetzeZumVorlesen } from "../js/kern/aufnahmen.js";
import { PRONOMEN, pronomenVon, gross } from "../js/kern/grammatik.js";
import { LOB } from "../js/kern/belohnung.js";
import { baueLueckentext, geloesterText } from "../js/kern/lueckentext.js";
import { bereiteVor as svVor, nachherText } from "../js/kern/stellvertreter.js";
import { bereiteVor as fdVor } from "../js/kern/fehlerdetektiv.js";
import { analysiere } from "../js/kern/textanalyse.js";
import { TIER_INFO } from "../js/ui/feste.js";
import { THEMEN, texte as themenTexte } from "../js/kern/themen.js";

const WURZEL = fileURLToPath(new URL("..", import.meta.url));

function jsDateien(ordner) {
  return readdirSync(ordner).flatMap((n) => {
    const p = join(ordner, n);
    return statSync(p).isDirectory() ? jsDateien(p) : p.endsWith(".js") ? [p] : [];
  });
}

/** Feste Sätze aus dem Code: "Großbuchstabe … Satzzeichen", ohne HTML. */
export function festeTexte() {
  const texte = [];
  // Nur Code, aus dem das Kind etwas hört (keine Fehlermeldungen für die Lehrerin)
  const dateien = [...jsDateien(join(WURZEL, "js/screens/kind")), ...jsDateien(join(WURZEL, "js/ui")),
    join(WURZEL, "js/kern/stellvertreter.js")];
  for (const d of dateien) {
    const code = readFileSync(d, "utf8");
    for (const [, s] of code.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
      if (/^\p{Lu}[^<>{}=]*[.!?]$/u.test(s) && /\s/.test(s)) texte.push(s);
    }
    // Feste Sätze in Vorlagen: `Schau mal! Das ist ${…}. Du kannst …` → „Schau mal!“, „Du kannst …“
    for (const [, s] of code.matchAll(/`([^`\n]*)`/g)) {
      if (!s.includes("${") || s.includes("<")) continue;
      for (let satz of saetzeZumVorlesen(s.replace(/\$\{[^}]*\}/g, "\0"))) {
        satz = satz.replace(/^\0 /, "");          // `${lob} Zuerst sagen wir …` → „Zuerst sagen wir …“
        if (/^\p{Lu}[^\0<>{}=]*[.!?]$/u.test(satz) && /\s/.test(satz)) texte.push(satz);
      }
    }
  }
  return texte;
}

/** Ansagen, die für ein Nomen gebaut werden (Sortieren, Hör-Sätze, Rätsel, Hof). */
function nomenTexte({ artikel, wort }) {
  const p = pronomenVon(artikel);
  if (!p) return [];
  return [
    `${artikel} ${wort}`,                                   // Karte antippen
    `${artikel} ${wort} – ${p}!`,                           // Lob Sortieren
    `${artikel} ${wort}.`,                                  // Hinweis Sortieren
    `Schau auf die Farbe. ${artikel} – ${p}.`,
    `Schau mal! Das ist ${artikel} ${wort}. ${artikel} – ${p}.`,
    `${artikel} ${wort} – das ist ${p}. Dann tippst du auf ${p}.`,
    `Ich bin ${artikel} ${wort}. Also: ${p}!`,              // Rätsel-Lob, Tier zieht ein
  ];
}

/** „Der Hund bellt.“ → „Er bellt.“ (Lob bei Hör-Sätzen) */
function alsPronomenSatz(text, artikel) {
  const g = analysiere(text).gruppen[0];
  if (!g || g.von !== text.search(/\S/)) return null;
  return gross(pronomenVon(artikel)) + text.slice(g.bis);
}

/** Alle Ansagen einer Aufgabe. */
function aufgabenTexte(a) {
  const t = [a.anweisung, a.titel];
  const nomen = [];
  switch (a.typ) {
    case "sortieren":
      nomen.push(...(a.nomen ?? []));
      break;
    case "hoersaetze":
      for (const s of a.saetze ?? []) {
        nomen.push(s.nomen);
        t.push(s.text, `Ich lese dir einen Satz vor. ${s.text}`, alsPronomenSatz(s.text, s.nomen.artikel));
      }
      break;
    case "lueckentext": {
      const l = baueLueckentext(a.text, a.luecken ?? []);
      t.push(a.text, geloesterText(a.text, a.luecken ?? []), ...l.saetze.map((s) => s.vorlesen));
      t.push(...l.luecken.map((x) => `${x.loesung}!`));
      break;
    }
    case "stellvertreter": {
      const { gruppen } = svVor(a.text, a.gruppen ?? []);
      t.push(a.text, nachherText(a.text, gruppen));
      for (const g of gruppen) {
        if (!g.erste) t.push(`${g.loesung} statt ${g.text}.`);
        for (const w of PRONOMEN) t.push(`Passt „${g.satzanfang ? gross(w) : w}“ zu „${g.artikel} ${g.nomen}“?`);
        if (g.erste) {
          t.push(`Die Geschichte ist langweilig. Immer steht da ${g.text}. Beim ersten Mal bleibt ${g.text}, sonst weiß niemand, wer gemeint ist. Danach sagen wir ${gross(g.pronomen)}.`);
        }
      }
      break;
    }
    case "fehlerdetektiv": {
      const d = fdVor(a.text, a.fehler ?? []);
      t.push(a.text, d.woerter.map((w) => w.vor + w.wort).join("") + d.rest);
      for (const f of d.fehler) {
        t.push(`${f.original} ist richtig.`);
        for (const th of THEMEN) for (const zu of [themenTexte(th).zuDavor, themenTexte(th).zuDem]) t.push(`Schau: ${f.angezeigt} passt nicht zu ${zu}.`);
      }
      break;
    }
    case "raetsel":
      for (const e of a.eintraege ?? []) {
        t.push(e.saetze, `Ich lese dir ein Rätsel vor. ${e.saetze}`);
        nomen.push(e.loesung, ...(e.ablenker ?? []));
      }
      break;
    case "raetselWerkstatt":
      nomen.push(...(a.tiere ?? []));
      break;
  }
  for (const n of nomen) if (n) t.push(...nomenTexte(n));
  return t;
}

/**
 * Alle vorher bekannten Sätze, einzeln, sortiert, ohne Doppelte.
 * @param {object|object[]} pakete z. B. beispielpaket.json – oder eine Liste von Paketen
 * @returns {string[]}
 */
export function sammleVorlesetexte(pakete) {
  const texte = [...festeTexte(), ...LOB];
  for (const tier of Object.values(TIER_INFO)) texte.push(tier.laut, ...nomenTexte(tier));
  for (const t of THEMEN) {
    texte.push(`${t.name}.`, `${t.fest}! Du bist Pronomen-Profi!`);
    // Sätze, die je nach Welt anders lauten (Tier / Bild / Wort)
    const w = themenTexte(t);
    texte.push(w.frageBild, w.passtBild, w.geheimWaehlen, w.passtZuGeheim, w.denkstDir, w.schauDavor,
      w.passtZumSprich, w.neu, `Rätsel. ${w.frageBild}`, `${w.frageBild} Tipp auf das Bild.`);
    for (const p of PRONOMEN) texte.push(`Schau. ${p}. ${w.passtBild}`);
  }
  for (const paket of [pakete].flat()) for (const a of paket?.aufgaben ?? []) texte.push(...aufgabenTexte(a));
  const saetze = new Set();
  for (const text of texte) if (text) for (const s of saetzeZumVorlesen(text)) saetze.add(s);
  return [...saetze].sort((x, y) => x.localeCompare(y, "de"));
}

export function ladeBeispielpaket(datei = "beispielpaket.json") {
  return JSON.parse(readFileSync(join(WURZEL, datei), "utf8"));
}

/** Die mitgelieferten Pakete aller Themen (Bauernhof, Winter, …). */
export function ladeThemenPakete() {
  return THEMEN.map((t) => ladeBeispielpaket(t.datei));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const liste = sammleVorlesetexte(ladeThemenPakete());
  for (const s of liste) console.log(s);
  console.error(`\n${liste.length} Sätze`);
}
