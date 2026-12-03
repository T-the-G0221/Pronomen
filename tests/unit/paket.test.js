import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validiere, migriere, ladeAusText, alsText, aufgabenFuerKachel, SCHEMA_VERSION } from "../../js/kern/paket.js";
import { analysiere } from "../../js/kern/textanalyse.js";

const beispiel = JSON.parse(readFileSync(new URL("../../beispielpaket.json", import.meta.url), "utf8"));

test("Beispielpaket ist gültig", () => {
  const v = validiere(beispiel);
  assert.ok(v.ok);
  assert.deepEqual(v.meldungen, []);
  assert.equal(v.paket.aufgaben.length, beispiel.aufgaben.length);
});

test("Beispielpaket: nur Nominativ Singular, kein Mädchen, kein Hahn", () => {
  const texte = [];
  for (const a of beispiel.aufgaben) {
    if (a.text) texte.push(a.text);
    a.saetze?.forEach((s) => texte.push(s.text));
    a.eintraege?.forEach((e) => texte.push(e.saetze));
  }
  for (const t of texte) {
    const h = analysiere(t).hinweise.filter((x) => ["nicht-nominativ", "maedchen", "mehrzahl"].includes(x.code));
    assert.deepEqual(h, [], t);
    assert.ok(!/hahn/i.test(t), t);
  }
  // Pronomen passen in allen korrekten Texten
  for (const a of beispiel.aufgaben.filter((x) => ["lueckentext", "fehlerdetektiv"].includes(x.typ))) {
    assert.ok(analysiere(a.text).pronomen.every((p) => p.passt), a.id);
  }
});

test("Export/Import Roundtrip", () => {
  const text = alsText(beispiel);
  assert.ok(!JSON.parse(text).schreibgeschuetzt);
  const r = ladeAusText(text);
  assert.ok(r.ok);
  const { schreibgeschuetzt, ...ohne } = beispiel;
  assert.deepEqual(r.paket, ohne);
});

test("Import: kaputte Datei und fremder Inhalt", () => {
  assert.equal(ladeAusText("{kaputt").ok, false);
  assert.equal(ladeAusText('{"hallo": 1}').ok, false);
});

test("Ungültige Aufgaben werden aussortiert, nicht abgestürzt", () => {
  const p = { ...beispiel, aufgaben: [...beispiel.aufgaben, { id: "x", typ: "sortieren", stufe: 1, nomen: [{ wort: "Ente" }, { wort: "Hund", artikel: "der" }] }] };
  const v = validiere(p);
  assert.ok(v.ok);
  assert.deepEqual(v.ungueltig, ["x"]);
  assert.match(v.meldungen[0], /fehlt der, die oder das/);
});

test("Migration v0 → v1 (Rätsel als Einzelaufgabe)", () => {
  const alt = {
    id: "alt", titel: "Alt",
    aufgaben: [{ id: "r", typ: "raetsel", saetze: "Er bellt.", loesung: { wort: "Hund", artikel: "der" }, ablenker: [{ wort: "Kuh", artikel: "die" }] }],
  };
  const m = migriere(alt);
  assert.ok(m.ok);
  assert.equal(m.paket.schemaVersion, SCHEMA_VERSION);
  assert.equal(m.paket.aufgaben[0].eintraege[0].loesung.wort, "Hund");
  assert.equal(m.paket.aufgaben[0].stufe, "alle");
  assert.ok(validiere(m.paket).ok);
  assert.equal(alt.schemaVersion, undefined, "Original bleibt unverändert");
});

test("Migration: neuere Version wird freundlich abgelehnt", () => {
  const m = migriere({ ...beispiel, schemaVersion: SCHEMA_VERSION + 1 });
  assert.equal(m.ok, false);
  assert.match(m.meldung, /neuere Version/);
});

test("Kacheln", () => {
  const ids = (k) => aufgabenFuerKachel(beispiel, k).map((a) => a.id);
  assert.deepEqual(ids(1), ["sortieren", "hoersaetze"]);
  assert.deepEqual(ids(2), ["luecken-1", "luecken-2"]);
  assert.deepEqual(ids(3), ["stellvertreter", "fehlerdetektiv", "werkstatt"]);
  assert.deepEqual(ids("raetsel"), ["raetsel"]);
  assert.deepEqual(ids("schreiben"), ["schreiben"]);
  const versteckt = { ...beispiel, aufgaben: beispiel.aufgaben.map((a) => (a.id === "hoersaetze" ? { ...a, sichtbar: false } : a)) };
  assert.deepEqual(aufgabenFuerKachel(versteckt, 1).map((a) => a.id), ["sortieren"]);
});
