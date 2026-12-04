// Erzeugt die mitgelieferten Pakete aus lesbaren Texten:
//   beispielpaket.json (Thema Bauernhof) und winterpaket.json (Thema Winter).
// Positionen (Lücken, Gruppen, Fehler) werden mit derselben Kern-Logik berechnet,
// die auch die App benutzt.  Aufruf:  node tools/baue-beispielpaket.mjs

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { analysiere } from "../js/kern/textanalyse.js";
import { schlageGruppenVor } from "../js/kern/stellvertreter.js";
import { FALSCH_VORSCHLAG } from "../js/kern/lueckentext.js";
import { validiere, SCHEMA_VERSION } from "../js/kern/paket.js";

const tier = (artikel, wort, wert = wort.toLowerCase()) => ({ wort, artikel, bild: { quelle: "tier", wert } });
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

/* ======================= Winter ======================= */
const W = {
  pinguin: tier("der", "Pinguin"), eisbaer: tier("der", "Eisbär", "eisbaer"), fuchs: tier("der", "Fuchs"),
  eule: tier("die", "Eule"), robbe: tier("die", "Robbe"), maus: tier("die", "Maus"),
  rentier: tier("das", "Rentier"), reh: tier("das", "Reh"), eichhoernchen: tier("das", "Eichhörnchen", "eichhoernchen"),
};

const W_LANGWEILIG =
  "Der Pinguin wohnt im Eis. Der Pinguin ist schwarz und weiß. Der Pinguin rutscht auf dem Bauch. " +
  "Die Eule sitzt auf dem Baum. Die Eule ist müde. Die Eule schläft am Tag. " +
  "Das Rentier steht im Schnee. Das Rentier ist stark. Das Rentier zieht den Schlitten.";

const W_LUECKEN_1 =
  "Der Pinguin wohnt im Eis. Er ist schwarz und weiß. Er rutscht auf dem Bauch. " +
  "Die Eule sitzt auf dem Baum. Sie ist müde. Sie schläft am Tag. " +
  "Das Rentier steht im Schnee. Es ist stark. Es zieht den Schlitten.";

const W_LUECKEN_2 =
  "Die Robbe liegt auf dem Eis. Sie hat lange Barthaare. " +
  "Das Eichhörnchen sucht Nüsse. Es hat einen buschigen Schwanz. " +
  "Der Fuchs läuft durch den Schnee. Er hat ein warmes Fell.";

const W_DETEKTIV =
  "Der Eisbär lebt im Eis. Er hat dicke Tatzen. Die Maus friert. " +
  "Sie sucht ein warmes Loch. Die Robbe liegt am Wasser. Sie ist rund. " +
  "Das Reh steht im Wald. Es frisst Rinde.";

const winter = {
  schemaVersion: SCHEMA_VERSION,
  id: "winter",
  titel: "Winter",
  erstelltAm: "2026-12-04T00:00:00.000Z",
  schreibgeschuetzt: true,
  aufgaben: [
    {
      id: "sortieren", typ: "sortieren", stufe: 1, sichtbar: true,
      titel: "Pronomen-Häuser", anweisung: "Bring jedes Tier in sein Haus: er, sie oder es.",
      nomen: [W.pinguin, W.eule, W.rentier, W.maus, W.fuchs, W.reh, W.robbe, W.eisbaer, W.eichhoernchen],
    },
    {
      id: "hoersaetze", typ: "hoersaetze", stufe: 1, sichtbar: true,
      titel: "Hör-Sätze", anweisung: "Hör gut zu. Wer ist gemeint: er, sie oder es?",
      saetze: [
        { text: "Der Pinguin watschelt.", nomen: W.pinguin },
        { text: "Die Eule ruft Schuhu.", nomen: W.eule },
        { text: "Das Reh ist scheu.", nomen: W.reh },
        { text: "Die Maus piepst.", nomen: W.maus },
        { text: "Der Fuchs schleicht durch den Wald.", nomen: W.fuchs },
        { text: "Das Eichhörnchen knackt Nüsse.", nomen: W.eichhoernchen },
      ],
    },
    {
      id: "luecken-1", typ: "lueckentext", stufe: 2, sichtbar: true,
      titel: "Pinguin, Eule, Rentier", anweisung: "Welches Wort passt in die Lücke?",
      text: W_LUECKEN_1, luecken: alleLuecken(W_LUECKEN_1),
    },
    {
      id: "luecken-2", typ: "lueckentext", stufe: 2, sichtbar: true,
      titel: "Robbe, Eichhörnchen, Fuchs", anweisung: "Welches Wort passt in die Lücke?",
      text: W_LUECKEN_2, luecken: alleLuecken(W_LUECKEN_2),
    },
    {
      id: "stellvertreter", typ: "stellvertreter", stufe: 3, sichtbar: true,
      titel: "Die langweilige Wintergeschichte", anweisung: "Mach die Geschichte schöner. Tippe auf die Tiere.",
      text: W_LANGWEILIG, gruppen: schlageGruppenVor(W_LANGWEILIG),
    },
    {
      id: "fehlerdetektiv", typ: "fehlerdetektiv", stufe: 3, sichtbar: true,
      titel: "Fehlerdetektiv", anweisung: "Hier sind drei Wörter falsch. Findest du sie?",
      text: W_DETEKTIV, fehler: fehlerBei(W_DETEKTIV, [[0, "sie"], [1, "es"], [3, "er"]]),
    },
    {
      id: "werkstatt", typ: "raetselWerkstatt", stufe: 3, sichtbar: true,
      titel: "Rätsel-Werkstatt", anweisung: "Denk dir ein Tier aus und bau ein Rätsel.",
      tiere: [W.pinguin, W.eisbaer, W.fuchs, W.eule, W.robbe, W.maus, W.rentier, W.reh, W.eichhoernchen],
      satzanfaenge: ["hat", "kann", "macht", "ist"], minSaetze: 2, maxSaetze: 3,
    },
    {
      id: "raetsel", typ: "raetsel", stufe: "alle", sichtbar: true,
      titel: "Winter-Rätsel", anweisung: "Welches Tier ist gemeint?",
      eintraege: [
        { saetze: "Er kann nicht fliegen. Er rutscht auf dem Bauch über das Eis.", loesung: W.pinguin, ablenker: [W.eisbaer, W.eule, W.reh] },
        { saetze: "Sie schläft am Tag. Sie ruft in der Nacht Schuhu.", loesung: W.eule, ablenker: [W.maus, W.pinguin, W.rentier] },
        { saetze: "Es hat ein großes Geweih. Es zieht den Schlitten.", loesung: W.rentier, ablenker: [W.reh, W.fuchs, W.robbe] },
        { saetze: "Er ist ganz weiß. Er hat dicke Tatzen.", loesung: W.eisbaer, ablenker: [W.fuchs, W.maus, W.eichhoernchen] },
        { saetze: "Es hat einen buschigen Schwanz. Es sammelt Nüsse.", loesung: W.eichhoernchen, ablenker: [W.rentier, W.fuchs, W.eule] },
      ],
    },
    {
      id: "schreiben", typ: "freitext", stufe: "alle", sichtbar: true,
      titel: "Mein Wintertier", anweisung: "Wähle ein Tier aus dem Winter. Schreibe 3 Sätze über das Tier. Benutze er, sie oder es.",
      auftrag: "Wähle ein Tier aus dem Winter. Schreibe 3 Sätze über das Tier. Benutze er, sie oder es.",
      bild: null, satzanfaenge: ["Mein Tier ist …", "… hat …", "… kann …"], minSaetze: 3,
    },
  ],
};

for (const [datei, p] of [["beispielpaket.json", paket], ["winterpaket.json", winter]]) {
  const v = validiere(p);
  if (!v.ok || v.meldungen.length) {
    console.error(`${datei} ist ungültig:\n` + v.meldungen.join("\n"));
    process.exit(1);
  }
  const ziel = fileURLToPath(new URL(`../${datei}`, import.meta.url));
  writeFileSync(ziel, JSON.stringify(p, null, 2) + "\n", "utf8");
  console.log(`${datei} geschrieben (${p.aufgaben.length} Aufgaben).`);
}
