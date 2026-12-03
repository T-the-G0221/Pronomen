import { test } from "node:test";
import assert from "node:assert/strict";
import { baueLueckentext, lueckeAn, pruefeLuecke, geloesterText, moeglicheLuecken } from "../../js/kern/lueckentext.js";
import { bereiteVor as svVor, pruefeGruppe, nachherText, schlageGruppenVor, BLEIBT } from "../../js/kern/stellvertreter.js";
import { bereiteVor as fdVor, pruefeAntippen, pruefeKorrektur } from "../../js/kern/fehlerdetektiv.js";
import { pruefeWerkstattPronomen, baueSatz, satzVollstaendig, rateAuswahl, waehleAblenker, pruefeRaetsel, bilderAuswahl } from "../../js/kern/raetsel.js";
import { neueRunde, meldeFalsch, meldeRichtig, istFertig, naechsterFreier } from "../../js/kern/runde.js";
import { naechstesTier, stufeKomplett, TIER_REIHENFOLGE } from "../../js/kern/belohnung.js";

const N = (artikel, wort) => ({ artikel, wort });

/* ---------- Lückentext ---------- */
test("Lückentext: Pronomen-Lücke, falsche Auswahl automatisch", () => {
  const text = "Der Hund bellt. Er ist braun.";
  const von = text.indexOf("Er");
  const l = baueLueckentext(text, [{ von, bis: von + 2 }]);
  assert.equal(l.fehler.length, 0);
  assert.equal(l.luecken[0].richtig, "er");
  assert.equal(l.luecken[0].falsch, "sie");
  assert.deepEqual(l.luecken[0].optionen.map((o) => o.anzeige), ["Er", "Sie"]);
  assert.ok(pruefeLuecke(l.luecken[0], "Er"));
  assert.ok(!pruefeLuecke(l.luecken[0], "sie"));
  assert.equal(l.saetze[1].vorlesen, "… ist braun.");
});

test("Lückentext: richtige Antwort kommt aus dem Artikel, nicht aus dem getippten Wort", () => {
  const text = "Die Katze schläft. Er ist müde.";        // Lehrerin hat sich vertippt
  const von = text.indexOf("Er");
  const l = baueLueckentext(text, [{ von, bis: von + 2, falsch: "es" }]);
  assert.equal(l.luecken[0].richtig, "sie");
  assert.equal(l.luecken[0].loesung, "Sie");
});

test("Lückentext: erste Nennung bleibt, zweite Nennung kann Lücke sein", () => {
  const text = "Der Hund bellt. Der Hund ist braun.";
  assert.equal(lueckeAn(text, 0).fehler, "erste-nennung");
  const zweite = lueckeAn(text, text.lastIndexOf("Der"));
  assert.ok(zweite.ok);
  assert.equal(zweite.richtig, "er");
  assert.equal(geloesterText(text, [{ von: zweite.von, bis: zweite.bis }]), "Der Hund bellt. Er ist braun.");
  assert.equal(moeglicheLuecken(text).length, 1);
});

test("Lückentext: veraltete Lücke wird gemeldet", () => {
  const l = baueLueckentext("Der Hund bellt.", [{ von: 4, bis: 8 }]);
  assert.equal(l.luecken.length, 0);
  assert.equal(l.fehler.length, 1);
});

/* ---------- Stellvertreter-Profi ---------- */
test("Stellvertreter: Regel „erste Nennung bleibt“", () => {
  const text = "Der Hund bellt. Der Hund ist braun. Die Katze schläft. Die Katze ist müde.";
  const { gruppen, fehler } = svVor(text, schlageGruppenVor(text));
  assert.equal(fehler.length, 0);
  assert.deepEqual(gruppen.map((g) => g.richtig), [BLEIBT, "er", BLEIBT, "sie"]);
  assert.equal(pruefeGruppe(gruppen[0], "bleibt").ok, true);
  const ersetzt = pruefeGruppe(gruppen[0], "er");
  assert.equal(ersetzt.grund, "erste-nennung");
  assert.equal(ersetzt.meldung, "Woher wissen wir dann, wer gemeint ist?");
  assert.equal(pruefeGruppe(gruppen[1], "er").ok, true);
  assert.equal(pruefeGruppe(gruppen[1], "bleibt").grund, "langweilig");
  assert.equal(pruefeGruppe(gruppen[1], "es").grund, "falsches-pronomen");
  assert.equal(nachherText(text, gruppen), "Der Hund bellt. Er ist braun. Die Katze schläft. Sie ist müde.");
});

test("Stellvertreter: ungültige Markierung", () => {
  const { fehler } = svVor("Der Hund bellt.", [{ von: 4, bis: 8 }]);
  assert.equal(fehler.length, 1);
});

/* ---------- Fehlerdetektiv ---------- */
test("Fehlerdetektiv", () => {
  const text = "Der Hahn kräht. Er ist laut. Die Kuh muht. Sie gibt Milch.";
  const von = text.indexOf("Er");
  const d = fdVor(text, [{ von, bis: von + 2 }]);
  assert.equal(d.fehler[0].angezeigt, "Sie");
  const falschesWort = d.woerter.find((w) => w.fehler);
  assert.equal(pruefeAntippen(falschesWort), "fehler");
  assert.equal(pruefeAntippen(d.woerter.find((w) => w.wort === "Kuh")), "passt");
  assert.ok(pruefeKorrektur(d.fehler[0], "er"));
  assert.ok(!pruefeKorrektur(d.fehler[0], "es"));
  assert.equal(d.woerter.map((w) => w.vor + w.wort).join("") + d.rest, text.replace("Er ist", "Sie ist"));
});

/* ---------- Rätsel & Rätsel-Werkstatt ---------- */
const POOL = [N("der", "Hund"), N("der", "Hase"), N("die", "Katze"), N("die", "Kuh"), N("das", "Schaf"), N("das", "Pferd")];

test("Rätsel: Ablenker mit gleichem Pronomen, Lösung prüfen", () => {
  let s = 1;
  const zufall = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const ablenker = waehleAblenker(POOL[0], POOL, 3, zufall);
  assert.equal(ablenker.length, 3);
  assert.ok(!ablenker.some((n) => n.wort === "Hund"));
  assert.ok(ablenker.some((n) => n.artikel === "der"));
  const eintrag = { loesung: POOL[0], ablenker };
  assert.equal(bilderAuswahl(eintrag, zufall).length, 4);
  assert.ok(pruefeRaetsel(eintrag, N("der", "Hund")));
  assert.ok(!pruefeRaetsel(eintrag, N("der", "Hase")));
});

test("Rätsel-Werkstatt: Pronomen wird sofort geprüft", () => {
  assert.ok(pruefeWerkstattPronomen(N("die", "Kuh"), "sie"));
  assert.ok(!pruefeWerkstattPronomen(N("die", "Kuh"), "er"));
  assert.equal(baueSatz("sie", "macht", "Muh"), "Sie macht Muh.");
  assert.equal(baueSatz("Es", "ist", "rosa!"), "Es ist rosa!");
  assert.ok(satzVollstaendig({ pronomenOk: true, anfang: "hat", ende: "Hörner" }));
  assert.ok(!satzVollstaendig({ pronomenOk: true, anfang: "hat", ende: "  " }));
  const auswahl = rateAuswahl(POOL[3], POOL);
  assert.equal(auswahl.length, 4);
  assert.ok(auswahl.includes(POOL[3]));
});

/* ---------- Runde ---------- */
test("Runde: Hinweis nach 2 Fehlern, Wiederholung am Ende (einmal)", () => {
  const r = neueRunde(["a", "b"]);
  const a = naechsterFreier(r);
  assert.equal(meldeFalsch(r, a.eid).hinweis, false);
  assert.equal(meldeFalsch(r, a.eid).hinweis, true);
  assert.equal(meldeRichtig(r, a.eid).wiederholung, true);
  assert.deepEqual(r.offen.map((e) => e.id), ["b", "a"]);
  assert.equal(r.gesamt, 3);
  const b = naechsterFreier(r);
  meldeRichtig(r, b.eid);
  const a2 = naechsterFreier(r);
  meldeFalsch(r, a2.eid);
  assert.equal(meldeRichtig(r, a2.eid).wiederholung, false);   // nur einmal wiederholen
  assert.ok(istFertig(r));
  assert.equal(r.erledigt, 3);
});

test("Runde: belegte Einträge überspringen", () => {
  const r = neueRunde(["a", "b", "c"]);
  const belegt = new Set([r.offen[0].eid, r.offen[1].eid]);
  assert.equal(naechsterFreier(r, belegt).id, "c");
});

/* ---------- Belohnung ---------- */
test("Belohnung: nächstes Tier, Stufe komplett", () => {
  assert.equal(naechstesTier([]), "hund");
  assert.equal(naechstesTier(["hund", "katze"]), "pferd");
  assert.equal(naechstesTier([...TIER_REIHENFOLGE]), null);
  assert.ok(!TIER_REIHENFOLGE.includes("hahn"));
  assert.ok(stufeKomplett([{ id: "x" }, { id: "y" }], ["x", "y"]));
  assert.ok(!stufeKomplett([{ id: "x" }, { id: "y" }], ["x"]));
  assert.ok(!stufeKomplett([], []));
});
