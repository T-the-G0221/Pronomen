import { test } from "node:test";
import assert from "node:assert/strict";
import { analysiere, saetze, tokenisiere } from "../../js/kern/textanalyse.js";

const codes = (text) => analysiere(text).hinweise.map((h) => h.code);

test("Nomen-Gruppen nur am Satzanfang", () => {
  const a = analysiere("Die Katze liegt in der Sonne. Sie ist müde.");
  assert.deepEqual(a.gruppen.map((g) => g.text), ["Die Katze"]);
  assert.equal(a.pronomen[0].bezug.nomen, "Katze");
  assert.equal(a.pronomen[0].passt, true);
  assert.deepEqual(codes("Die Katze liegt in der Sonne. Sie ist müde."), []);
});

test("Gruppe mit Adjektiv", () => {
  const a = analysiere("Das goldene Huhn gackert. Es ist schön.");
  assert.equal(a.gruppen[0].nomen, "Huhn");
  assert.equal(a.gruppen[0].pronomen, "es");
  assert.equal(a.pronomen[0].passt, true);
});

test("erste und weitere Nennung", () => {
  const a = analysiere("Der Hund bellt. Der Hund ist braun.");
  assert.deepEqual(a.gruppen.map((g) => g.erste), [true, false]);
});

test("Hinweis: Pronomen passt nicht zum Nomen", () => {
  const a = analysiere("Der Hund bellt. Sie ist braun.");
  assert.equal(a.hinweise[0].code, "passt-nicht");
  assert.match(a.hinweise[0].text, /Gemeint ist wohl „Er“/);
});

test("Hinweis: Pronomen ohne Bezug", () => {
  assert.deepEqual(codes("Er bellt laut."), ["ohne-bezug"]);
});

test("Hinweis: nicht Nominativ", () => {
  assert.deepEqual(codes("Der Hund bellt. Ich gebe ihm Futter."), ["nicht-nominativ"]);
  assert.ok(codes("Die Katze sieht ihn.").includes("nicht-nominativ"));
});

test("Hinweis: Mädchen und Mehrzahl", () => {
  assert.ok(codes("Das Mädchen lacht. Es ist froh.").includes("maedchen"));
  assert.ok(codes("Die Hunde bellen.").includes("mehrzahl"));
});

test("Hinweis: Artikel fehlt", () => {
  assert.ok(codes("Ein Hund bellt.").length === 0 || codes("Ein Hund bellt.").includes("artikel-fehlt"));
  assert.ok(codes("Mein Hund bellt.").includes("artikel-fehlt"));
});

test("Sätze und Wörter", () => {
  assert.deepEqual(saetze("Der Hund bellt. Er ist braun!\nEnde").map((s) => s.text), ["Der Hund bellt.", "Er ist braun!", "Ende"]);
  const w = tokenisiere("Über Äpfel. Größe");
  assert.deepEqual(w.map((x) => x.wort), ["Über", "Äpfel", "Größe"]);
  assert.deepEqual(w.map((x) => x.satzanfang), [true, false, true]);
});
