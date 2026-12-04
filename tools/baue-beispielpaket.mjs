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

/* ======================= Winter (Tiere UND Gegenstände) ======================= */
const W = {
  pinguin: tier("der", "Pinguin"), eisbaer: tier("der", "Eisbär", "eisbaer"), fuchs: tier("der", "Fuchs"),
  eule: tier("die", "Eule"), robbe: tier("die", "Robbe"), maus: tier("die", "Maus"),
  rentier: tier("das", "Rentier"), reh: tier("das", "Reh"), eichhoernchen: tier("das", "Eichhörnchen", "eichhoernchen"),
  // Gegenstände: gleiche Bildquelle, die Bilder sind in js/ui/svg/tiere.js gezeichnet
  schneemann: tier("der", "Schneemann"), schlitten: tier("der", "Schlitten"),
  muetze: tier("die", "Mütze", "muetze"), kerze: tier("die", "Kerze"),
  geschenk: tier("das", "Geschenk"), iglu: tier("das", "Iglu"),
};

const W_LANGWEILIG =
  "Der Schneemann steht im Garten. Der Schneemann ist ganz weiß. Der Schneemann hat eine Karotte als Nase. " +
  "Die Eule sitzt auf dem Baum. Die Eule ist müde. Die Eule schläft am Tag. " +
  "Das Geschenk liegt unter dem Tannenbaum. Das Geschenk ist groß. Das Geschenk hat eine Schleife.";

const W_LUECKEN_1 =
  "Der Pinguin wohnt im Eis. Er ist schwarz und weiß. Er rutscht auf dem Bauch. " +
  "Die Eule sitzt auf dem Baum. Sie ist müde. Sie schläft am Tag. " +
  "Das Rentier steht im Schnee. Es ist stark. Es zieht den Schlitten.";

const W_LUECKEN_2 =
  "Der Schneemann steht im Garten. Er hat eine orange Nase. " +
  "Die Kerze brennt auf dem Tisch. Sie leuchtet hell. " +
  "Das Geschenk liegt unter dem Baum. Es ist bunt verpackt.";

const W_DETEKTIV =
  "Der Eisbär lebt im Eis. Er hat dicke Tatzen. Die Mütze liegt im Schnee. " +
  "Sie ist warm. Das Geschenk liegt unter dem Baum. Es ist groß. " +
  "Der Schlitten steht vor der Tür. Er ist schnell.";

const winter = {
  schemaVersion: SCHEMA_VERSION,
  id: "winter",
  titel: "Winter",
  erstelltAm: "2026-12-04T00:00:00.000Z",
  schreibgeschuetzt: true,
  aufgaben: [
    {
      id: "sortieren", typ: "sortieren", stufe: 1, sichtbar: true,
      titel: "Pronomen-Häuser", anweisung: "Bring alles in sein Haus: er, sie oder es.",
      nomen: [W.pinguin, W.eule, W.rentier, W.schneemann, W.muetze, W.geschenk, W.schlitten, W.kerze, W.iglu],
    },
    {
      id: "hoersaetze", typ: "hoersaetze", stufe: 1, sichtbar: true,
      titel: "Hör-Sätze", anweisung: "Hör gut zu. Wer oder was ist gemeint: er, sie oder es?",
      saetze: [
        { text: "Der Pinguin watschelt.", nomen: W.pinguin },
        { text: "Die Mütze ist warm.", nomen: W.muetze },
        { text: "Das Reh ist scheu.", nomen: W.reh },
        { text: "Der Schneemann hat eine Karotte als Nase.", nomen: W.schneemann },
        { text: "Das Geschenk liegt unter dem Baum.", nomen: W.geschenk },
        { text: "Die Kerze brennt hell.", nomen: W.kerze },
        { text: "Der Schlitten rutscht den Berg hinunter.", nomen: W.schlitten },
        { text: "Das Iglu ist aus Schnee.", nomen: W.iglu },
      ],
    },
    {
      id: "luecken-1", typ: "lueckentext", stufe: 2, sichtbar: true,
      titel: "Pinguin, Eule, Rentier", anweisung: "Welches Wort passt in die Lücke?",
      text: W_LUECKEN_1, luecken: alleLuecken(W_LUECKEN_1),
    },
    {
      id: "luecken-2", typ: "lueckentext", stufe: 2, sichtbar: true,
      titel: "Schneemann, Kerze, Geschenk", anweisung: "Welches Wort passt in die Lücke?",
      text: W_LUECKEN_2, luecken: alleLuecken(W_LUECKEN_2),
    },
    {
      id: "stellvertreter", typ: "stellvertreter", stufe: 3, sichtbar: true,
      titel: "Die langweilige Wintergeschichte", anweisung: "Mach die Geschichte schöner. Tippe auf die Wörter.",
      text: W_LANGWEILIG, gruppen: schlageGruppenVor(W_LANGWEILIG),
    },
    {
      id: "fehlerdetektiv", typ: "fehlerdetektiv", stufe: 3, sichtbar: true,
      titel: "Fehlerdetektiv", anweisung: "Hier sind drei Wörter falsch. Findest du sie?",
      text: W_DETEKTIV, fehler: fehlerBei(W_DETEKTIV, [[0, "sie"], [2, "er"], [3, "es"]]),
    },
    {
      id: "werkstatt", typ: "raetselWerkstatt", stufe: 3, sichtbar: true,
      titel: "Rätsel-Werkstatt", anweisung: "Denk dir etwas aus und bau ein Rätsel.",
      tiere: [W.pinguin, W.eule, W.rentier, W.schneemann, W.muetze, W.geschenk, W.eisbaer, W.kerze, W.iglu],
      satzanfaenge: ["hat", "kann", "ist", "macht"], minSaetze: 2, maxSaetze: 3,
    },
    {
      id: "raetsel", typ: "raetsel", stufe: "alle", sichtbar: true,
      titel: "Winter-Rätsel", anweisung: "Welches Bild ist gemeint?",
      eintraege: [
        { saetze: "Er kann nicht fliegen. Er rutscht auf dem Bauch über das Eis.", loesung: W.pinguin, ablenker: [W.eisbaer, W.eule, W.schlitten] },
        { saetze: "Sie ist warm und weich. Sie sitzt auf dem Kopf.", loesung: W.muetze, ablenker: [W.eule, W.kerze, W.reh] },
        { saetze: "Es hat ein großes Geweih. Es zieht den Schlitten.", loesung: W.rentier, ablenker: [W.reh, W.geschenk, W.fuchs] },
        { saetze: "Er ist ganz weiß und rund. Er hat eine Karotte als Nase.", loesung: W.schneemann, ablenker: [W.schlitten, W.eisbaer, W.iglu] },
        { saetze: "Sie leuchtet hell. Sie wird immer kürzer.", loesung: W.kerze, ablenker: [W.muetze, W.robbe, W.iglu] },
        { saetze: "Es liegt unter dem Baum. Es hat eine Schleife.", loesung: W.geschenk, ablenker: [W.rentier, W.iglu, W.schneemann] },
      ],
    },
    {
      id: "schreiben", typ: "freitext", stufe: "alle", sichtbar: true,
      titel: "Etwas aus dem Winter", anweisung: "Wähle ein Tier oder einen Gegenstand aus dem Winter. Schreibe 3 Sätze darüber. Benutze er, sie oder es.",
      auftrag: "Wähle ein Tier oder einen Gegenstand aus dem Winter. Schreibe 3 Sätze darüber. Benutze er, sie oder es.",
      bild: null, satzanfaenge: ["Ich wähle …", "… ist …", "… hat …"], minSaetze: 3,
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
