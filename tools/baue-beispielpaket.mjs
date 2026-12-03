// Erzeugt beispielpaket.json aus lesbaren Texten.
// Positionen (Lücken, Gruppen, Fehler) werden mit derselben Kern-Logik berechnet,
// die auch die App benutzt.  Aufruf:  node tools/baue-beispielpaket.mjs

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { analysiere } from "../js/kern/textanalyse.js";
import { schlageGruppenVor } from "../js/kern/stellvertreter.js";
import { FALSCH_VORSCHLAG } from "../js/kern/lueckentext.js";
import { validiere, SCHEMA_VERSION } from "../js/kern/paket.js";

const tier = (artikel, wort) => ({ wort, artikel, bild: { quelle: "tier", wert: wort.toLowerCase() } });
const T = {
  hund: tier("der", "Hund"), hase: tier("der", "Hase"), esel: tier("der", "Esel"),
  katze: tier("die", "Katze"), kuh: tier("die", "Kuh"), ente: tier("die", "Ente"),
  pferd: tier("das", "Pferd"), schwein: tier("das", "Schwein"), schaf: tier("das", "Schaf"),
};

const alleLuecken = (text) =>
  analysiere(text).pronomen.map((p) => ({ von: p.von, bis: p.bis, falsch: FALSCH_VORSCHLAG[p.klein] }));

// Fehlerdetektiv: korrekter Text + welches Pronomen (n-tes Vorkommen) falsch gezeigt wird
function fehlerBei(text, liste) {
  const pron = analysiere(text).pronomen;
  return liste.map(([n, falsch]) => ({ von: pron[n].von, bis: pron[n].bis, falsch }));
}

const LANGWEILIG =
  "Der Hund wohnt auf dem Bauernhof. Der Hund ist braun. Der Hund bellt laut. " +
  "Die Katze liegt in der Sonne. Die Katze ist müde. Die Katze schnurrt. " +
  "Das Pferd steht im Stall. Das Pferd ist groß. Das Pferd frisst Heu.";

const LUECKEN_1 =
  "Der Hund wohnt auf dem Bauernhof. Er ist braun. Er bellt laut. " +
  "Die Katze liegt in der Sonne. Sie ist müde. Sie schnurrt. " +
  "Das Pferd steht im Stall. Es ist groß. Es frisst Heu.";

const LUECKEN_2 =
  "Die Ente schwimmt im Teich. Sie macht Quak. " +
  "Das Schwein liegt im Schlamm. Es ist rosa. " +
  "Der Hase sitzt im Stall. Er frisst eine Möhre.";

const DETEKTIV =
  "Der Hase sitzt im Stall. Er frisst eine Möhre. Die Ente schwimmt im Teich. " +
  "Sie macht Quak. Die Kuh steht auf der Weide. Sie gibt Milch. " +
  "Das Schaf frisst Gras. Es ist weiß.";

const paket = {
  schemaVersion: SCHEMA_VERSION,
  id: "bauernhof",
  titel: "Bauernhof",
  erstelltAm: "2026-12-02T00:00:00.000Z",
  schreibgeschuetzt: true,
  aufgaben: [
    {
      id: "sortieren", typ: "sortieren", stufe: 1, sichtbar: true,
      titel: "Pronomen-Häuser", anweisung: "Bring jedes Tier in sein Haus: er, sie oder es.",
      nomen: [T.hund, T.katze, T.pferd, T.kuh, T.hase, T.schaf, T.ente, T.esel, T.schwein],
    },
    {
      id: "hoersaetze", typ: "hoersaetze", stufe: 1, sichtbar: true,
      titel: "Hör-Sätze", anweisung: "Hör gut zu. Wer ist gemeint: er, sie oder es?",
      saetze: [
        { text: "Der Hund bellt.", nomen: T.hund },
        { text: "Die Katze schnurrt.", nomen: T.katze },
        { text: "Das Pferd frisst Heu.", nomen: T.pferd },
        { text: "Die Kuh macht Muh.", nomen: T.kuh },
        { text: "Der Esel ist grau.", nomen: T.esel },
        { text: "Das Schaf ist weiß.", nomen: T.schaf },
      ],
    },
    {
      id: "luecken-1", typ: "lueckentext", stufe: 2, sichtbar: true,
      titel: "Hund, Katze, Pferd", anweisung: "Welches Wort passt in die Lücke?",
      text: LUECKEN_1, luecken: alleLuecken(LUECKEN_1),
    },
    {
      id: "luecken-2", typ: "lueckentext", stufe: 2, sichtbar: true,
      titel: "Ente, Schwein, Hase", anweisung: "Welches Wort passt in die Lücke?",
      text: LUECKEN_2, luecken: alleLuecken(LUECKEN_2),
    },
    {
      id: "stellvertreter", typ: "stellvertreter", stufe: 3, sichtbar: true,
      titel: "Die langweilige Geschichte", anweisung: "Mach die Geschichte schöner. Tippe auf die Tiere.",
      text: LANGWEILIG, gruppen: schlageGruppenVor(LANGWEILIG),
    },
    {
      id: "fehlerdetektiv", typ: "fehlerdetektiv", stufe: 3, sichtbar: true,
      titel: "Fehlerdetektiv", anweisung: "Hier sind drei Wörter falsch. Findest du sie?",
      text: DETEKTIV, fehler: fehlerBei(DETEKTIV, [[0, "sie"], [1, "es"], [3, "er"]]),
    },
    {
      id: "werkstatt", typ: "raetselWerkstatt", stufe: 3, sichtbar: true,
      titel: "Rätsel-Werkstatt", anweisung: "Denk dir ein Tier aus und bau ein Rätsel.",
      tiere: [T.hund, T.hase, T.esel, T.katze, T.kuh, T.ente, T.pferd, T.schwein, T.schaf],
      satzanfaenge: ["hat", "kann", "macht", "ist"], minSaetze: 2, maxSaetze: 3,
    },
    {
      id: "raetsel", typ: "raetsel", stufe: "alle", sichtbar: true,
      titel: "Tier-Rätsel", anweisung: "Welches Tier ist gemeint?",
      eintraege: [
        { saetze: "Er hat lange Ohren. Er hoppelt schnell.", loesung: T.hase, ablenker: [T.esel, T.katze, T.schaf] },
        { saetze: "Sie gibt Milch. Sie macht Muh.", loesung: T.kuh, ablenker: [T.ente, T.pferd, T.hund] },
        { saetze: "Es ist rosa. Es wälzt sich im Schlamm.", loesung: T.schwein, ablenker: [T.schaf, T.katze, T.hase] },
        { saetze: "Sie schwimmt im Teich. Sie macht Quak.", loesung: T.ente, ablenker: [T.kuh, T.esel, T.pferd] },
        { saetze: "Es hat dicke Wolle. Es macht Mäh.", loesung: T.schaf, ablenker: [T.pferd, T.ente, T.hund] },
      ],
    },
    {
      id: "schreiben", typ: "freitext", stufe: "alle", sichtbar: true,
      titel: "Mein Tier", anweisung: "Wähle ein Tier vom Bauernhof. Schreibe 3 Sätze über das Tier. Benutze er, sie oder es.",
      auftrag: "Wähle ein Tier vom Bauernhof. Schreibe 3 Sätze über das Tier. Benutze er, sie oder es.",
      bild: null, satzanfaenge: ["Mein Tier ist …", "… hat …", "… kann …"], minSaetze: 3,
    },
  ],
};

const v = validiere(paket);
if (!v.ok || v.meldungen.length) {
  console.error("Beispielpaket ist ungültig:\n" + v.meldungen.join("\n"));
  process.exit(1);
}
const ziel = fileURLToPath(new URL("../beispielpaket.json", import.meta.url));
writeFileSync(ziel, JSON.stringify(paket, null, 2) + "\n", "utf8");
console.log(`beispielpaket.json geschrieben (${paket.aufgaben.length} Aufgaben).`);
