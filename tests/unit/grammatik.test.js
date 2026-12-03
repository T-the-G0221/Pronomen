import { test } from "node:test";
import assert from "node:assert/strict";
import { pronomenVon, zerlegeNomen, wieVorbild, istPronomen, farbklasse } from "../../js/kern/grammatik.js";

test("Artikel → Pronomen", () => {
  assert.equal(pronomenVon("der"), "er");
  assert.equal(pronomenVon("die"), "sie");
  assert.equal(pronomenVon("das"), "es");
  assert.equal(pronomenVon(" Der "), "er");
  assert.equal(pronomenVon("den"), null);
  assert.equal(pronomenVon("ein"), null);
  assert.equal(pronomenVon(undefined), null);
});

test("Nomen mit Artikel zerlegen", () => {
  assert.deepEqual(zerlegeNomen("die Ente"), { ok: true, artikel: "die", wort: "Ente", pronomen: "sie" });
  assert.deepEqual(zerlegeNomen("  Das   schaf "), { ok: true, artikel: "das", wort: "Schaf", pronomen: "es" });
  assert.equal(zerlegeNomen("Ente").fehler, "artikel-fehlt");
  assert.equal(zerlegeNomen("eine Ente").fehler, "artikel-unbekannt");
  assert.equal(zerlegeNomen("").fehler, "leer");
});

test("Groß-/Kleinschreibung wie Vorbild", () => {
  assert.equal(wieVorbild("sie", "Er"), "Sie");
  assert.equal(wieVorbild("Sie", "er"), "sie");
});

test("Hilfsfunktionen", () => {
  assert.ok(istPronomen("Er"));
  assert.ok(!istPronomen("ihm"));
  assert.equal(farbklasse("es"), "g-es");
  assert.equal(farbklasse("ihm"), "");
});
