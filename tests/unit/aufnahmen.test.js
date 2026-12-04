// Fertige Vorlese-Aufnahmen: Sätze zerlegen, Dateinamen, nur ganz oder gar nicht.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { saetzeZumVorlesen, dateiname, aufnahmenFuer } from "../../js/kern/aufnahmen.js";
import { sammleVorlesetexte, ladeBeispielpaket } from "../../tools/vorlesetexte.mjs";

test("Aufnahmen: Text wird in Sätze zerlegt (… und z. B. trennen nicht)", () => {
  assert.deepEqual(saetzeZumVorlesen("Super!  Der Hund – er!"), ["Super!", "Der Hund – er!"]);
  assert.deepEqual(saetzeZumVorlesen("Der Hund bellt. … ist braun."), ["Der Hund bellt.", "… ist braun."]);
  assert.deepEqual(saetzeZumVorlesen("Gib z. B. Hund ein. Passt „Er“?"), ["Gib z. B. Hund ein.", "Passt „Er“?"]);
  assert.deepEqual(saetzeZumVorlesen("der Hund"), ["der Hund"]);
  assert.deepEqual(saetzeZumVorlesen("  "), []);
});

test("Aufnahmen: Dateiname ist stabil und hängt nur am Text (nicht am Leerraum)", () => {
  assert.match(dateiname("Super!"), /^[0-9a-f]{16}\.mp3$/);
  assert.equal(dateiname("Der Hund bellt."), dateiname(" Der  Hund bellt. "));
  assert.notEqual(dateiname("Der Hund bellt."), dateiname("Der Hund bellt!"));
});

test("Aufnahmen: nur wenn JEDER Satz eine hat – sonst Gerätestimme für den ganzen Text", () => {
  const index = { dateien: { [dateiname("Super!")]: "Super!", [dateiname("Der Hund – er!")]: "Der Hund – er!" } };
  assert.deepEqual(aufnahmenFuer("Super! Der Hund – er!", index),
    [`audio/${dateiname("Super!")}`, `audio/${dateiname("Der Hund – er!")}`]);
  assert.equal(aufnahmenFuer("Super! Die Katze – sie!", index), null);
  assert.equal(aufnahmenFuer("Super!", null), null);
  assert.equal(aufnahmenFuer("", index), null);
});

test("Vorlesetexte: feste Ansagen, Nomen-Ansagen und Beispielpaket sind dabei", () => {
  const liste = sammleVorlesetexte(ladeBeispielpaket());
  for (const s of [
    "Hallo!", "Was möchtest du spielen?",                         // Literal im Code
    "Zuerst sagen wir, wer gemeint ist.",                          // fester Teil einer Vorlage
    "Super!", "Klasse!",                                           // Lob
    "der Hund – er!", "Ich bin die Katze.", "Also: sie!",          // für jedes Nomen gebaut
    "Der Hund bellt.", "Er bellt.",                                // Hör-Satz und Lob dazu
    "… ist braun.",                                                // Lückentext-Satz
    "Er statt Der Hund.",                                          // Stellvertreter-Lob
    "Wau wau!",                                                    // Tierlaut
  ]) assert.ok(liste.includes(s), `fehlt: ${s}`);
  assert.ok(!liste.some((s) => /<|\$\{|\0/.test(s)), "kein HTML/Code in den Sätzen");
  assert.ok(!liste.includes("Das Paket hat keine Kennung."), "keine Meldungen für die Lehrerin");
});

test("Aufnahmen: audio/index.json passt zu den Dateien", () => {
  const index = JSON.parse(readFileSync(new URL("../../audio/index.json", import.meta.url), "utf8"));
  for (const [datei, satz] of Object.entries(index.dateien)) {
    assert.equal(datei, dateiname(satz), `falscher Name für „${satz}“`);
    assert.ok(existsSync(new URL(`../../audio/${datei}`, import.meta.url)), `fehlt: audio/${datei}`);
  }
});
