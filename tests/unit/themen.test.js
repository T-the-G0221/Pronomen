// Themen (Welten): jedes Thema hat ein gültiges Paket, eigene Tiere mit Bild, Laut und Platz.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { THEMEN, themaVon, istThemenPaket, texte } from "../../js/kern/themen.js";
import { validiere } from "../../js/kern/paket.js";
import { analysiere } from "../../js/kern/textanalyse.js";
import { naechstesTier } from "../../js/kern/belohnung.js";
import { TIER_INFO } from "../../js/ui/feste.js";
import { BEKANNTE_TIERE, GEGENSTAENDE, tierGanz, tierSchluessel } from "../../js/ui/svg/tiere.js";
import { sammleVorlesetexte, ladeThemenPakete } from "../../tools/vorlesetexte.mjs";

const lade = (datei) => JSON.parse(readFileSync(new URL(`../../${datei}`, import.meta.url), "utf8"));

test("Themen: eindeutige Kennungen, unbekannt → Bauernhof", () => {
  assert.equal(new Set(THEMEN.map((t) => t.id)).size, THEMEN.length);
  assert.ok(THEMEN.some((t) => t.id === "winter"));
  assert.equal(themaVon("gibt-es-nicht").id, "bauernhof");
  assert.equal(themaVon(undefined).id, "bauernhof");
  assert.ok(istThemenPaket("winter") && !istThemenPaket("eigenes-paket"));
});

for (const t of THEMEN) {
  test(`Thema ${t.name}: Paket gültig, Kennung = Thema`, () => {
    assert.ok(existsSync(new URL(`../../${t.datei}`, import.meta.url)), t.datei);
    const paket = lade(t.datei);
    const v = validiere(paket);
    assert.ok(v.ok);
    assert.deepEqual(v.meldungen, []);
    assert.equal(paket.id, t.id);
  });

  test(`Thema ${t.name}: nur Nominativ Singular, Pronomen passen`, () => {
    const paket = lade(t.datei);
    const texte = [];
    for (const a of paket.aufgaben) {
      if (a.text) texte.push(a.text);
      a.saetze?.forEach((s) => texte.push(s.text));
      a.eintraege?.forEach((e) => texte.push(e.saetze));
    }
    for (const x of texte) {
      const h = analysiere(x).hinweise.filter((y) => ["nicht-nominativ", "maedchen", "mehrzahl"].includes(y.code));
      assert.deepEqual(h, [], x);
    }
    for (const a of paket.aufgaben.filter((x) => ["lueckentext", "fehlerdetektiv"].includes(x.typ))) {
      assert.ok(analysiere(a.text).pronomen.every((p) => p.passt), a.id);
    }
  });

  test(`Thema ${t.name}: jedes Tier hat Bild, Laut, Artikel und zieht ein`, () => {
    assert.equal(new Set(t.tiere).size, t.tiere.length);
    for (const name of [...t.tiere, ...t.vorschau]) {
      assert.ok(BEKANNTE_TIERE.includes(name), `kein Bild: ${name}`);
      assert.ok(tierGanz(name).includes("<svg"), name);
      assert.ok(TIER_INFO[name]?.laut && TIER_INFO[name]?.artikel, `kein TIER_INFO: ${name}`);
    }
    // alle Tiere ziehen nacheinander ein
    const besitz = [];
    for (let n; (n = naechstesTier(besitz, t.tiere)); ) besitz.push(n);
    assert.deepEqual(besitz, [...t.tiere]);
    // alle drei Pronomen kommen vor
    assert.deepEqual(new Set(t.tiere.map((n) => TIER_INFO[n].artikel)), new Set(["der", "die", "das"]));
  });

  test(`Thema ${t.name}: alle Nomen im Paket haben ein eigenes Tierbild`, () => {
    const paket = lade(t.datei);
    const nomen = paket.aufgaben.flatMap((a) => [...(a.nomen ?? []), ...(a.tiere ?? []),
      ...(a.saetze ?? []).map((s) => s.nomen), ...(a.eintraege ?? []).flatMap((e) => [e.loesung, ...e.ablenker])]);
    for (const n of nomen) {
      const k = tierSchluessel(n);
      assert.ok(k, `kein Bild: ${n.wort}`);
      assert.equal(TIER_INFO[k].artikel, n.artikel, n.wort);
    }
  });
}

test("Vorlesetexte enthalten die Texte aller Themen", () => {
  const liste = sammleVorlesetexte(ladeThemenPakete());
  for (const s of ["Der Pinguin watschelt.", "Er watschelt.", "Ich bin das Eichhörnchen.", "Ich bin die Mütze.", "Also: er!", "Schuhu!", "Winterfest!", "Welches Bild ist gemeint?", "Schau auf das Wort davor.", "Die Mütze ist warm.", "Der Hund bellt."]) {
    assert.ok(liste.includes(s), `fehlt: ${s}`);
  }
});

test("Winter ist eine ganze Welt: Tiere UND Gegenstände, in Belohnungen und Aufgaben", () => {
  const winter = THEMEN.find((t) => t.id === "winter");
  assert.ok(winter.tiere.some((n) => GEGENSTAENDE.includes(n)), "Gegenstand als Belohnung");
  assert.ok(winter.tiere.some((n) => !GEGENSTAENDE.includes(n)), "Tier als Belohnung");
  for (const g of GEGENSTAENDE) assert.ok(tierGanz(g).includes("<svg"), g);
  const nomen = lade("winterpaket.json").aufgaben.flatMap((a) => [...(a.nomen ?? []), ...(a.tiere ?? [])]);
  assert.ok(nomen.some((n) => GEGENSTAENDE.includes(tierSchluessel(n))), "Gegenstände in den Aufgaben");
  // Im Winter heißt es „Bild/Wort“, nicht „Tier“ (es gibt ja auch Gegenstände)
  const w = texte(winter);
  for (const satz of [w.frageBild, w.passtBild, w.schauDavor, w.geheimWaehlen, w.passtZuGeheim, w.neu]) {
    assert.ok(!/Tier/.test(satz), satz);
  }
  assert.equal(texte(themaVon("bauernhof")).frageBild, "Welches Tier ist gemeint?");
});

test("Maskottchen: Vogelscheuche im Bauernhof, Schneemann im Winter – gleiche Zustände und Bauteile", async () => {
  const { maskottchen, ZUSTAENDE } = await import("../../js/ui/svg/figuren.js");
  const alt = globalThis.document;
  try {
    globalThis.document = { documentElement: { dataset: { thema: "winter" } } };
    const schnee = maskottchen("neutral");
    globalThis.document = { documentElement: { dataset: { thema: "bauernhof" } } };
    const hof = maskottchen("neutral");
    assert.ok(schnee.includes("schneemann") && !hof.includes("schneemann"));
    // die Animationen (css/animation.css) brauchen in beiden dieselben Bauteile
    for (const teil of ["class=\"figur\"", "class=\"hut\"", "zeigearm", "denkblase", "augen-blinzeln", ...ZUSTAENDE.map((z) => `z-${z}`)]) {
      assert.ok(schnee.includes(teil), `Schneemann: ${teil}`);
      assert.ok(hof.includes(teil), `Vogelscheuche: ${teil}`);
    }
  } finally { globalThis.document = alt; }
});
