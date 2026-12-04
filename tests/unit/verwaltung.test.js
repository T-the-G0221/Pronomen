import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validiere, TYPEN } from "../../js/kern/paket.js";
import {
  eindeutigerTitel, neuesPaket, dupliziere, verschiebe, ordneAufgaben, aendereAufgabe, lesePaket,
  aufgabenStatus, neueId, TYP_INFO,
} from "../../js/kern/verwaltung.js";

const beispiel = JSON.parse(readFileSync(new URL("../../beispielpaket.json", import.meta.url), "utf8"));

test("jeder Aufgabentyp hat Name und einen Satz Erklärung", () => {
  for (const t of TYPEN) {
    assert.ok(TYP_INFO[t]?.name, t);
    assert.match(TYP_INFO[t].satz, /^[A-ZÄÖÜ].*\.$/, t);
  }
});

test("eindeutige Titel", () => {
  assert.equal(eindeutigerTitel("Zoo", []), "Zoo");
  assert.equal(eindeutigerTitel("Zoo", ["zoo"]), "Zoo 2");
  assert.equal(eindeutigerTitel("Zoo", ["Zoo", "Zoo 2"]), "Zoo 3");
  assert.equal(eindeutigerTitel("  ", []), "Neues Paket");
});

test("neue IDs sind zufällig und nie die des Beispielpakets", () => {
  const ids = new Set(Array.from({ length: 50 }, () => neueId()));
  assert.equal(ids.size, 50);
  assert.ok(![...ids].includes("bauernhof"));
});

test("neues Paket ist leer und gültig", () => {
  const p = neuesPaket({ titel: " Wald ", id: "p-1", jetzt: "2026-12-04T10:00:00Z" });
  assert.equal(p.titel, "Wald");
  assert.deepEqual(p.aufgaben, []);
  assert.ok(validiere(p).ok);
});

test("Duplizieren: neue ID, Kopie-Titel, nicht schreibgeschützt, Original unverändert", () => {
  const original = { ...structuredClone(beispiel), schreibgeschuetzt: true };
  const kopie = dupliziere(original, { id: "p-2", vorhandeneTitel: ["Bauernhof", "Bauernhof (Kopie)"] });
  assert.equal(kopie.id, "p-2");
  assert.equal(kopie.titel, "Bauernhof (Kopie) 2");
  assert.equal(kopie.schreibgeschuetzt, undefined);
  assert.equal(kopie.aufgaben.length, beispiel.aufgaben.length);
  kopie.aufgaben[0].titel = "geändert";
  assert.notEqual(original.aufgaben[0].titel, "geändert");
  assert.equal(original.schreibgeschuetzt, true);
  assert.ok(validiere(kopie).ok);
});

test("Verschieben und Ordnen", () => {
  assert.deepEqual(verschiebe(["a", "b", "c"], 0, 2), ["b", "c", "a"]);
  assert.deepEqual(verschiebe(["a", "b", "c"], 2, 0), ["c", "a", "b"]);
  assert.deepEqual(verschiebe(["a", "b"], 5, 0), ["a", "b"]);
  const p = { aufgaben: [{ id: "x" }, { id: "y" }, { id: "z" }] };
  assert.deepEqual(ordneAufgaben(p, ["z", "x", "unbekannt"]).aufgaben.map((a) => a.id), ["z", "x", "y"]);
});

test("Aufgabe ändern: Stufe und Sichtbarkeit", () => {
  const p = { aufgaben: [{ id: "x", stufe: 1, sichtbar: true }, { id: "y", stufe: 2 }] };
  const neu = aendereAufgabe(aendereAufgabe(p, "x", { stufe: 3 }), "y", { sichtbar: false });
  assert.deepEqual(neu.aufgaben, [{ id: "x", stufe: 3, sichtbar: true }, { id: "y", stufe: 2, sichtbar: false }]);
  assert.equal(p.aufgaben[0].stufe, 1);
});

test("kaputte Pakete im Speicher werden erkannt, ohne zu werfen", () => {
  for (const roh of [null, 42, "text", {}, { id: "p-x" }, { id: "p-x", titel: "A", aufgaben: "nein" }, { id: "p-x", titel: "A", schemaVersion: 99, aufgaben: [] }]) {
    const l = lesePaket(roh);
    assert.equal(l.kaputt, true, JSON.stringify(roh));
  }
  const ok = lesePaket({ id: "p-y", titel: "Gut", schemaVersion: 1, aufgaben: [null, { id: "a", typ: "quatsch" }] });
  assert.equal(ok.kaputt, false);
  assert.equal(ok.anzahl, 1);
});

test("Aufgabenstatus: ungültige Aufgaben werden gemeldet", () => {
  assert.equal(aufgabenStatus(beispiel.aufgaben[0]).gueltig, true);
  const s = aufgabenStatus({ id: "a", typ: "sortieren", stufe: 1, nomen: [], sichtbar: false });
  assert.equal(s.gueltig, false);
  assert.equal(s.sichtbar, false);
  assert.ok(s.meldungen.length);
});
