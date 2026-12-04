import { test } from "node:test";
import assert from "node:assert/strict";
import { pruefeAufgabe, TYPEN, MAX_BILDKARTEN } from "../../js/kern/paket.js";
import { BEKANNTE_TIERE } from "../../js/ui/svg/tiere.js";
import { TIERE, EMOJIS, bildVorschlag, pruefeBild, eigeneBildIds, istErlaubtesEmoji } from "../../js/kern/bilder.js";
import {
  neueAufgabe, nomenAusEingabe, nomenAlsText, verschiebeBereiche, lueckenStatus, fehlerStatus, gruppenStatus,
  naechsteFalsche, hinweiseZu,
} from "../../js/kern/editor.js";

const N = (artikel, wort, bild) => ({ wort, artikel, ...(bild ? { bild } : {}) });

/* ---------- Bilder ---------- */
test("eingebaute Tiere: Liste in kern/bilder.js passt zu den SVGs", () => {
  assert.deepEqual([...TIERE].sort(), BEKANNTE_TIERE.filter((t) => t !== "goldhuhn").sort());
});

test("Emoji-Auswahl: etwa 40, eindeutig, mit der/die/das", () => {
  assert.ok(EMOJIS.length >= 36 && EMOJIS.length <= 48, String(EMOJIS.length));
  assert.equal(new Set(EMOJIS.map((e) => e.zeichen)).size, EMOJIS.length);
  for (const e of EMOJIS) assert.ok(["der", "die", "das"].includes(e.artikel), e.wort);
  // keine Emojis, die schon als SVG-Tier da sind
  const ohneUmlaut = (w) => w.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
  for (const e of EMOJIS) assert.ok(!TIERE.includes(ohneUmlaut(e.wort)), e.wort);
});

test("Bildvorschlag aus dem Wort", () => {
  assert.deepEqual(bildVorschlag("Hund"), { quelle: "tier", wert: "hund" });
  assert.deepEqual(bildVorschlag("biene"), { quelle: "emoji", wert: "🐝" });
  assert.deepEqual(bildVorschlag("Eisbär"), { quelle: "tier", wert: "eisbaer" });
  assert.deepEqual(bildVorschlag("Mütze"), { quelle: "tier", wert: "muetze" });
  assert.equal(bildVorschlag("Traktor"), null);
});

test("Bilder prüfen: nur Tiere, Emojis aus der Auswahl und eigene Bild-IDs", () => {
  assert.equal(pruefeBild(undefined), null);
  assert.equal(pruefeBild({ quelle: "tier", wert: "hund" }), null);
  assert.equal(pruefeBild({ quelle: "emoji", wert: "🐝" }), null);
  assert.equal(pruefeBild({ quelle: "eigen", wert: "bild-a1b2c3d4" }), null);
  assert.match(pruefeBild({ quelle: "tier", wert: "drache" }, "Drache"), /Drache/);
  assert.match(pruefeBild({ quelle: "emoji", wert: "🐸" }), /Auswahl/);   // grün → nicht erlaubt
  assert.match(pruefeBild({ quelle: "eigen", wert: "../x" }), /fehlt/);
  assert.match(pruefeBild({ quelle: "web", wert: "x" }), /unbekannt/);
  assert.ok(!istErlaubtesEmoji("🐟"));
});

test("eigene Bild-IDs im Paket finden", () => {
  const p = { aufgaben: [{ nomen: [N("die", "Oma", { quelle: "eigen", wert: "bild-aaaaaa" }), N("der", "Hund", { quelle: "tier", wert: "hund" })] },
    { eintraege: [{ loesung: N("das", "Haus", { quelle: "eigen", wert: "bild-bbbbbb" }), ablenker: [N("die", "Oma", { quelle: "eigen", wert: "bild-aaaaaa" })] }] }] };
  assert.deepEqual(eigeneBildIds(p).sort(), ["bild-aaaaaa", "bild-bbbbbb"]);
});

/* ---------- Neue Validierungen ---------- */
test("Sortieren: höchstens 12 Bildkarten", () => {
  const a = { ...neueAufgabe("sortieren", "x"), nomen: Array.from({ length: MAX_BILDKARTEN + 1 }, () => N("der", "Hund")) };
  assert.ok(pruefeAufgabe(a).some((m) => m.includes("mehr als 12")));
  a.nomen.pop();
  assert.deepEqual(pruefeAufgabe(a), []);
});

test("Rätsel: Lösung darf nicht auch ein anderes Bild sein", () => {
  const a = { ...neueAufgabe("raetsel", "x"), eintraege: [{ saetze: "Er bellt.", loesung: N("der", "Hund"), ablenker: [N("die", "Katze"), N("der", "hund")] }] };
  assert.ok(pruefeAufgabe(a).some((m) => m.includes("Lösung und zugleich")));
});

test("Nomen mit Bild aus fremder Quelle ist ungültig", () => {
  const a = { ...neueAufgabe("sortieren", "x"), nomen: [N("der", "Hund"), N("der", "Frosch", { quelle: "emoji", wert: "🐸" })] };
  assert.ok(pruefeAufgabe(a).some((m) => m.includes("Auswahl")));
});

/* ---------- Neue Aufgaben ---------- */
test("jede neue Aufgabe hat Titel, Anweisung (außer Freitext) und meldet nur, was noch fehlt", () => {
  for (const t of TYPEN) {
    const a = neueAufgabe(t);
    assert.equal(a.typ, t);
    assert.ok(a.titel, t);
    assert.ok(a.sichtbar);
    const m = pruefeAufgabe(a);
    assert.ok(m.length > 0, `${t}: leere Aufgabe sollte noch nicht gültig sein`);
    assert.ok(!m.some((x) => /Kennung|Stufe|unbekannt/.test(x)), `${t}: ${m}`);
  }
});

/* ---------- Nomen-Eingabe ---------- */
test("Nomen-Eingabe: Artikel + Wort, Bild wird vorgeschlagen", () => {
  const r = nomenAusEingabe("die  biene");
  assert.deepEqual(r.nomen, { wort: "Biene", artikel: "die", bild: { quelle: "emoji", wert: "🐝" } });
  assert.equal(r.pronomen, "sie");
  assert.equal(nomenAlsText(r.nomen), "die Biene");
});

test("Nomen-Eingabe ohne Artikel bleibt erhalten und meldet den Fehler", () => {
  const r = nomenAusEingabe("Ente");
  assert.equal(r.nomen.wort, "Ente");
  assert.equal(r.nomen.artikel, "");
  assert.match(r.meldung, /fehlt der, die oder das/);
  assert.equal(nomenAlsText(r.nomen), "Ente");
});

test("Nomen-Eingabe: selbst gewähltes Bild bleibt, automatisches wechselt mit", () => {
  const auto = nomenAusEingabe("der Hund").nomen;
  assert.deepEqual(nomenAusEingabe("die Katze", auto).nomen.bild, { quelle: "tier", wert: "katze" });
  const eigen = { ...auto, bild: { quelle: "eigen", wert: "bild-abcdef" } };
  assert.deepEqual(nomenAusEingabe("der Bello", eigen).nomen.bild, { quelle: "eigen", wert: "bild-abcdef" });
  assert.equal(nomenAusEingabe("der Traktor", auto).nomen.bild, undefined);
});

/* ---------- Markierungen nachführen ---------- */
const TEXT = "Der Hund bellt. Er ist braun. Die Katze schläft. Sie ist müde.";
const ER = { von: 16, bis: 18 };      // „Er“
const SIE = { von: 49, bis: 52 };     // „Sie“

test("Testtext: Positionen stimmen", () => {
  assert.equal(TEXT.slice(ER.von, ER.bis), "Er");
  assert.equal(TEXT.slice(SIE.von, SIE.bis), "Sie");
});

test("Bereiche wandern mit, wenn davor Text eingefügt wird", () => {
  const neu = TEXT.replace("bellt", "bellt sehr laut");
  const [er, sie] = verschiebeBereiche(TEXT, neu, [ER, SIE]);
  assert.equal(neu.slice(er.von, er.bis), "Er");
  assert.equal(neu.slice(sie.von, sie.bis), "Sie");
});

test("Bereiche davor bleiben, wenn dahinter geändert wird", () => {
  const neu = TEXT + " Sie schnurrt.";
  assert.deepEqual(verschiebeBereiche(TEXT, neu, [ER, SIE]), [ER, SIE]);
});

test("Lücke im geänderten Wort wird ungültig markiert, nicht gelöscht", () => {
  const neu = TEXT.replace("Er ist", "Bello ist");
  const verschoben = verschiebeBereiche(TEXT, neu, [{ ...ER, falsch: "sie" }, { ...SIE, falsch: "es" }]);
  const status = lueckenStatus(neu, verschoben);
  assert.equal(status.length, 2);
  assert.equal(status[0].ok, false);
  assert.equal(status[1].ok, true);
  assert.equal(status[1].richtig, "sie");
});

/* ---------- Status ---------- */
test("Lücken: erste Nennung ist keine gültige Lücke, falsche Wahl wird ergänzt", () => {
  const s = lueckenStatus(TEXT, [{ von: 0, bis: 8 }, { ...ER }, { ...SIE, falsch: "sie" }]);
  assert.equal(s[0].ok, false);
  assert.deepEqual([s[1].richtig, s[1].falsch], ["er", "sie"]);
  assert.deepEqual([s[2].richtig, s[2].falsch], ["sie", "es"]);   // „sie“ als falsch geht nicht → Vorschlag
});

test("Fehlerdetektiv: nur er/sie/es können Fehler sein", () => {
  const s = fehlerStatus(TEXT, [{ ...ER, falsch: "es" }, { von: 4, bis: 8 }]);
  const er = s.find((x) => x.von === ER.von);
  assert.equal(er.ok, true);
  assert.equal(er.falsch, "es");
  assert.equal(s.find((x) => x.von === 4).ok, false);
});

test("Stellvertreter: erste Nennung erkannt, Unsinn markiert", () => {
  const t = "Der Hund bellt. Der Hund ist braun.";
  const s = gruppenStatus(t, [{ von: 16, bis: 24 }, { von: 0, bis: 8 }, { von: 4, bis: 14 }]);
  assert.deepEqual(s.map((g) => [g.von, g.ok, g.erste]), [[0, true, true], [4, false, undefined], [16, true, false]]);
});

test("falsche Wahl im Kreis wechseln", () => {
  assert.equal(naechsteFalsche("er", "sie"), "es");
  assert.equal(naechsteFalsche("er", "es"), "sie");
  assert.equal(naechsteFalsche("sie", "er"), "es");
});

/* ---------- Hinweise ---------- */
test("Rätsel-Hinweis: Pronomen passt nicht zur Lösung", () => {
  const a = { typ: "raetsel", eintraege: [{ saetze: "Er hat lange Ohren.", loesung: N("die", "Katze"), ablenker: [] }] };
  assert.ok(hinweiseZu(a).some((h) => h.art === "warn" && h.text.includes("„Sie“")));
  a.eintraege[0].loesung = N("der", "Hase", { quelle: "tier", wert: "hase" });
  assert.ok(!hinweiseZu(a).some((h) => h.art === "warn"));
});

test("Hör-Satz-Hinweis: Satz und Bild passen nicht zusammen", () => {
  const a = { typ: "hoersaetze", saetze: [{ text: "Der Hund bellt.", nomen: N("die", "Katze", { quelle: "tier", wert: "katze" }) }] };
  assert.ok(hinweiseZu(a).some((h) => h.text.includes("Satz 1")));
});

test("Text-Hinweise kommen aus der Textanalyse (Mädchen, Mehrzahl, ihm …)", () => {
  const h = hinweiseZu({ typ: "lueckentext", text: "Das Mädchen spielt. Die Hunde bellen. Ich gebe ihm Futter." });
  assert.ok(h.some((x) => x.text.includes("Stolperfalle")));
  assert.ok(h.some((x) => x.text.includes("Mehrzahl")));
  assert.ok(h.some((x) => x.text.includes("nicht Nominativ")));
});
