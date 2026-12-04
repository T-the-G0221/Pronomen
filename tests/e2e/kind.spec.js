// Kind spielt jede Stufe komplett durch – per Antippen UND per Ziehen.

import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { entsperre } from "./hilfen.js";
import { bereiteVor as detektivVor } from "../../js/kern/fehlerdetektiv.js";

const beispiel = JSON.parse(readFileSync(new URL("../../beispielpaket.json", import.meta.url), "utf8"));
const PRONOMEN = { der: "er", die: "sie", das: "es" };

// Sprachausgabe ersetzen (headless gibt es keine Stimmen; außerdem soll nichts hängen).
// Fertige Aufnahmen (audio/*.mp3) werden abgeschaltet, damit alles Gesprochene mitgeschrieben wird.
// Außerdem: Pausen nach einer richtigen Antwort (js/ui/dom.js → nachPause) auf ein Zehntel kürzen.
async function ohneSprache(page) {
  await page.addInitScript(() => {
    window.__pbTempo = 0.1;
    window.__pbOhneAufnahmen = true;     // fertige MP3s aus /audio nicht nutzen → alles über speechSynthesis
    window.__gesprochen = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak(u) { window.__gesprochen.push(u.text); setTimeout(() => u.onend?.(), 5); },
        cancel() {}, getVoices() { return []; }, addEventListener() {},
      },
    });
  });
}

/** Erklär-Demo beim ersten Öffnen: ▶ tippen, dann Demo per Tipp überspringen */
async function demoUeberspringen(page, typ) {
  // Screen + ▶-Knopf entstehen im selben Schritt → erst auf den Aufgabentyp warten
  await page.locator(`.aufgabe-bereich.typ-${typ} > *`).first().waitFor();
  const los = page.locator(".start-vorhang .los");
  if (await los.count()) {
    await los.click();
    const sperre = page.locator(".demo-sperre");
    await sperre.waitFor({ timeout: 3000 }).catch(() => {});
    if (await sperre.isVisible().catch(() => false)) await sperre.click();
    await expect(sperre).toHaveCount(0);
  }
}

async function mesoWeiter(page) {
  await page.locator(".meso [data-weiter]").click();
}

async function sortierenSpielen(page, art) {
  for (let i = 0; i < 40; i++) {
    // nächste Karte oder schon die Belohnung (Meso)?
    await page.locator(".meso, .karte:not(.weg)").first().waitFor();
    if (await page.locator(".meso").isVisible()) return;
    // Karte über ihre eid festhalten: „erste Karte“ kann wechseln, sobald die vorige
    // Karte im Haus gelandet ist und eine neue in den Slot nachrückt.
    const eid = await page.locator(".karte:not(.weg)").first().getAttribute("data-eid");
    const karte = page.locator(`.karte[data-eid="${eid}"]`);
    const artikel = (await karte.locator(".nomen b").textContent()).trim();
    const haus = page.locator(`.haus[data-p="${PRONOMEN[artikel]}"] .haus-bild`);
    if (art === "tippen") {
      await karte.click({ position: { x: 60, y: 120 } });
      await haus.click();
    } else {
      const k = await karte.boundingBox(), h = await haus.boundingBox();
      await page.mouse.move(k.x + 60, k.y + 140);
      await page.mouse.down();
      await page.mouse.move(k.x + 80, k.y + 160, { steps: 3 });
      await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 12 });
      await page.mouse.up();
    }
    // Karte ist richtig einsortiert (fliegt ins Haus) – sonst käme sie zurück
    await expect(page.locator(`.karte[data-eid="${eid}"]:not(.weg)`)).toHaveCount(0);
  }
}

async function hoerenSpielen(page) {
  const anzahl = beispiel.aufgaben.find((x) => x.typ === "hoersaetze").saetze.length;
  for (let i = 0; i < anzahl; i++) {
    const satz = (await page.locator(".hoer-satz").textContent()).trim();
    const artikel = satz.split(" ")[0].toLowerCase();
    const vorher = await page.locator(".gesammelt li").count();
    // Messung im Browser: vom Tipp (click) bis die Rückmeldung im DOM steht
    await page.evaluate(() => {
      window.__dauer = null;
      let t0 = null;
      document.addEventListener("click", () => { t0 = performance.now(); }, { capture: true, once: true });
      new MutationObserver((_, o) => { if (t0 !== null) { window.__dauer = performance.now() - t0; o.disconnect(); } })
        .observe(document.querySelector(".gesammelt"), { childList: true });
    });
    await page.locator(`.pknopf[data-p="${PRONOMEN[artikel]}"]`).click();
    await expect(page.locator(".gesammelt li")).toHaveCount(vorher + 1);
    const dauer = await page.evaluate(() => window.__dauer);
    expect(dauer, "Rückmeldung in unter 200 ms").toBeLessThan(200);
  }
}

async function lueckenSpielen(page) {
  await page.locator(".kl:not(.geloest)").first().waitFor();
  while (await page.locator(".kl:not(.geloest)").count()) {
    const kl = page.locator(".kl:not(.geloest)").first();
    const klasse = await kl.getAttribute("class");
    const richtig = klasse.match(/g-(er|sie|es)/)[1];
    await kl.locator(`[data-wahl="${richtig}"]`).click();
  }
  await page.locator(".geschichte-fertig [data-weiter]").click();
}

async function stellvertreterSpielen(page) {
  const gesehen = new Set();
  const anzahl = await page.locator(".gruppe").count();
  for (let i = 0; i < anzahl; i++) {
    const g = page.locator(".gruppe").nth(i);
    const text = (await g.textContent()).trim().toLowerCase();
    const p = (await g.getAttribute("class")).match(/g-(er|sie|es)/)[1];
    await g.click();
    await page.locator(`.auswahl-pop [data-wert="${gesehen.has(text) ? p : "bleibt"}"]`).click();
    gesehen.add(text);
  }
  await page.locator(".vorher-nachher [data-weiter]").click();
}

async function detektivSpielen(page) {
  const a = beispiel.aufgaben.find((x) => x.typ === "fehlerdetektiv");
  const d = detektivVor(a.text, a.fehler);
  // erst ein richtiges Wort antippen → „Das passt schon!“
  await page.locator(".wort").first().click();
  await expect(page.locator(".begleiter .blase")).toContainText("Das passt schon");
  for (const [i, w] of d.woerter.entries()) {
    if (!w.fehler) continue;
    await page.locator(`.wort[data-i="${i}"]`).click();
    await page.locator(`.auswahl-pop [data-wert="${w.fehler.richtig}"]`).click();
  }
  await page.locator(".geschichte-fertig [data-weiter]").click();
}

async function werkstattSpielen(page) {
  await page.locator('.bildwahl[aria-label="die Kuh"]').click();
  const zeilen = page.locator(".bau-zeile");
  // falsches Pronomen → sofortige Prüfung, kein Weiterkommen
  await zeilen.nth(0).locator('[data-p="er"]').click();
  await expect(zeilen.nth(0).locator(".bau-anfang")).toBeHidden();
  await zeilen.nth(0).locator('[data-p="sie"]').click();
  await zeilen.nth(0).locator('[data-a="macht"]').click();
  await zeilen.nth(0).locator(".bau-ende").fill("Muh");
  await page.locator("[data-plus]").click();
  await zeilen.nth(1).locator('[data-p="sie"]').click();
  await zeilen.nth(1).locator('[data-a="hat"]').click();
  await zeilen.nth(1).locator(".bau-ende").fill("Hörner");
  await page.locator("[data-fertig]").click();
  await expect(page.locator(".raetsel-text")).toContainText("Sie macht Muh.");
  await page.locator("[data-partner]").click();
  await page.locator('.bildwahl[aria-label="die Kuh"]').click();
  await page.locator(".werkstatt .knopfreihe button").last().click();
}

async function raetselSpielen(page) {
  const r = beispiel.aufgaben.find((x) => x.typ === "raetsel");
  for (let i = 0; i < r.eintraege.length; i++) {
    await page.locator(".bildwahl:not([disabled])").first().waitFor();   // nächstes Rätsel ist da
    const text = (await page.locator(".raetsel-text").textContent()).trim();
    const e = r.eintraege.find((x) => x.saetze === text);
    await page.locator(`.bildwahl[aria-label="${e.loesung.artikel} ${e.loesung.wort}"]`).click();
    await expect(page.locator(".bildwahl.richtig")).toHaveCount(1);
  }
}

test.beforeEach(async ({ page }) => {
  await ohneSprache(page);
  page.on("pageerror", (e) => { throw e; });
});

test("Stufe 1 per Antippen, Stufe 2 und Rätsel – Tiere ziehen ein", async ({ page }) => {
  const fremd = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:8123/")) fremd.push(r.url()); });

  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await page.locator('.kachel[data-ziel="#/stufe/1"]').click();

  await demoUeberspringen(page, "sortieren");
  await sortierenSpielen(page, "tippen");
  await mesoWeiter(page);
  await demoUeberspringen(page, "hoersaetze");
  await hoerenSpielen(page);
  await mesoWeiter(page);
  await page.locator(".hoffest").click();                 // Hoffest per Tipp überspringen
  await expect(page.locator(".ende")).toBeVisible();

  await page.goto("/#/stufe/2");
  for (let i = 0; i < 2; i++) {
    await demoUeberspringen(page, "lueckentext");
    await lueckenSpielen(page);
    await mesoWeiter(page);
  }
  await page.locator(".hoffest").click();

  await page.goto("/#/raetsel");
  await demoUeberspringen(page, "raetsel");
  await raetselSpielen(page);
  await mesoWeiter(page);

  await page.goto("/#/hof");
  await expect(page.locator(".platz:not(.leer)")).toHaveCount(5);
  await expect(page.locator(".orden:not(.leer)")).toHaveCount(2);
  await page.locator(".platz:not(.leer)").first().click();
  await expect(page.locator(".platz .sprech")).toContainText("also");

  await page.goto("/");
  await expect(page.locator(".kachel .abzeichen")).toHaveCount(2);
  expect(fremd, "keine externen Requests").toEqual([]);
});

test("Stufe 1 per Ziehen", async ({ page }) => {
  await page.goto("/#/stufe/1");
  await demoUeberspringen(page, "sortieren");
  // ein falscher Versuch: Karte wackelt zurück, Maskottchen denkt nach
  const karte = page.locator(".karte:not(.weg)").first();
  const artikel = (await karte.locator(".nomen b").textContent()).trim();
  const falsch = { der: "sie", die: "es", das: "er" }[artikel];
  await karte.click({ position: { x: 60, y: 120 } });
  await page.locator(`.haus[data-p="${falsch}"] .haus-bild`).click();
  await expect(page.locator(".maskottchen[data-zustand='denkt']")).toHaveCount(1);
  await sortierenSpielen(page, "ziehen");
  await expect(page.locator(".meso")).toBeVisible();
  await expect(page.locator(".meso h2")).toHaveText("Ein neues Tier zieht ein!");
});

test("Stufe 3 komplett: Stellvertreter-Profi, Fehlerdetektiv, Rätsel-Werkstatt", async ({ page }) => {
  await page.goto("/#/stufe/3");
  await demoUeberspringen(page, "stellvertreter");
  // Regel „erste Nennung bleibt“: erste Nennung ersetzen → Hinweis
  await page.locator(".gruppe").first().click();
  await page.locator('.auswahl-pop [data-wert="er"]').click();
  await expect(page.locator(".begleiter .blase")).toContainText("Woher wissen wir dann, wer gemeint ist?");
  await page.locator(".runde-mitte").click({ position: { x: 5, y: 5 } });
  await stellvertreterSpielen(page);
  await mesoWeiter(page);
  await demoUeberspringen(page, "fehlerdetektiv");
  await detektivSpielen(page);
  await mesoWeiter(page);
  await demoUeberspringen(page, "raetselWerkstatt");
  await werkstattSpielen(page);
  await mesoWeiter(page);
  await page.locator(".hoffest").click();
  await expect(page.locator(".ende")).toBeVisible();
});

test("Welt wählen: Winter hat eigene Aufgaben, eigene Tiere und eigenen Ort", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await page.locator("[data-themen]").click();
  await expect(page.locator(".themen-eintrag")).toHaveCount(2);
  await page.locator('.themen-eintrag[data-thema="winter"]').click();
  await expect(page.locator("h1")).toHaveText("Pronomen-Winter");
  await expect(page.locator("html")).toHaveAttribute("data-thema", "winter");
  await expect(page.locator(".held-figur .maskottchen.schneemann")).toHaveCount(1);   // Maskottchen = Schneemann
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Winter");

  await page.locator('.kachel[data-ziel="#/stufe/1"]').click();
  await demoUeberspringen(page, "sortieren");
  await expect(page.locator(".karte .nomen").first()).toContainText(/Pinguin|Eule|Rentier|Schneemann|Mütze|Geschenk|Schlitten|Kerze|Iglu/);
  await sortierenSpielen(page, "tippen");
  await expect(page.locator(".meso h2")).toHaveText("Etwas Neues kommt ins Winterland!");
  await expect(page.locator(".meso-blase")).toContainText("Pinguin");

  // Auswahl bleibt nach dem Neuladen; Winterland hat den Pinguin, der Bauernhof bleibt leer
  await page.goto("/#/hof");
  await expect(page.locator(".hof-leiste h1")).toHaveText("Mein Winterland");
  await expect(page.locator(".platz:not(.leer)")).toHaveCount(1);
  await expect(page.locator('.platz[data-tier="pinguin"]:not(.leer)')).toHaveCount(1);
  await page.goto("/");
  await page.locator("[data-themen]").click();
  await page.locator('.themen-eintrag[data-thema="bauernhof"]').click();
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await expect(page.locator(".held-figur .maskottchen")).toHaveCount(1);
  await expect(page.locator(".maskottchen.schneemann")).toHaveCount(0);              // Bauernhof: Vogelscheuche
  await page.goto("/#/hof");
  await expect(page.locator(".hof-leiste h1")).toHaveText("Mein Bauernhof");
  await expect(page.locator(".platz:not(.leer)")).toHaveCount(0);
});

test("Lehrerin legt fest, welche Welten die Kinder wählen können", async ({ page }) => {
  await entsperre(page, "/#/lehrkraft/einstellungen");
  const winter = page.locator('[data-welt="winter"]'), hof = page.locator('[data-welt="bauernhof"]');
  await expect(winter).toBeChecked();
  await expect(hof).toBeChecked();
  // Winter abwählen → Kinder sehen keinen Wechsel-Knopf mehr
  await winter.uncheck();
  await expect(hof).toBeDisabled();            // gespeichert; mindestens eine Welt bleibt frei
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await expect(page.locator("[data-themen]")).toHaveCount(0);
  // Auch ein Link auf die gesperrte Welt wirkt nicht
  await page.goto("/?thema=winter");
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  // Wieder freigeben → Kinder wählen selbst
  await entsperre(page, "/#/lehrkraft/einstellungen");
  await page.locator('[data-welt="winter"]').check();
  await expect(page.locator('[data-welt="bauernhof"]')).toBeEnabled();   // gespeichert, Liste neu gezeichnet
  await page.goto("/");
  await page.locator("[data-themen]").click();
  await expect(page.locator(".themen-eintrag")).toHaveCount(2);
  // Aktive Welt abwählen → Kinder landen in der anderen Welt
  await page.locator('.themen-eintrag[data-thema="winter"]').click();
  await expect(page.locator("h1")).toHaveText("Pronomen-Winter");
  await entsperre(page, "/#/lehrkraft/einstellungen");
  await page.locator('[data-welt="winter"]').uncheck();
  await expect(page.locator('[data-welt="bauernhof"]')).toBeDisabled();
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Bauernhof");
});

test("Offline: App lädt ohne Netz neu", async ({ page, context, browserName }) => {
  await page.goto("/");
  const bereit = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return false;
    await navigator.serviceWorker.ready;
    return true;
  });
  test.skip(!bereit, `Service Worker in ${browserName} hier nicht verfügbar`);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await page.locator('.kachel[data-ziel="#/stufe/1"]').click();
  await expect(page.locator(".karte").first()).toBeVisible();
  await context.setOffline(false);
});

test("Kein Bildschirm ist breiter als das Display (iPad + iPhone)", async ({ page }) => {
  const breiter = async (wo) => {
    const m = await page.evaluate(() => {
      // Animationen ans Ende spulen und den Rand-Schutz (overflow-x: clip) kurz aufheben,
      // damit echte Layout-Fehler sichtbar werden
      document.getAnimations().forEach((a) => { try { a.finish(); } catch {} });
      for (const e of [document.documentElement, document.body]) e.style.overflowX = "visible";
      const zuBreit = [...document.querySelectorAll("body *")]
        .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
        .slice(0, 3)
        .map((e) => `${e.tagName.toLowerCase()}.${[...e.classList].join(".")}`);
      const doc = document.documentElement.scrollWidth;
      for (const e of [document.documentElement, document.body]) e.style.overflowX = "";
      return { doc, fenster: innerWidth, zuBreit };
    });
    expect(m.doc, `${wo}: Seite ${m.doc}px breit, Display ${m.fenster}px – ${m.zuBreit.join(", ")}`)
      .toBeLessThanOrEqual(m.fenster + 1);
  };
  for (const [ziel, wurzel] of [["#/", ".start"], ["#/hof", ".hof"], ["#/lehrkraft", ".lk"]]) {
    await page.goto("/" + ziel);
    await page.locator(`#app > ${wurzel}`).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await breiter(ziel);
  }
  for (const [ziel, typ] of [["#/stufe/1", "sortieren"], ["#/stufe/2", "lueckentext"], ["#/stufe/3", "stellvertreter"], ["#/raetsel", "raetsel"]]) {
    await page.goto("/" + ziel);
    await demoUeberspringen(page, typ);
    await breiter(ziel);
  }
  // Auswahl-Blase (bleibt / Er / Sie / Es) passt aufs Display – für jedes Wort, auch am Rand
  await page.goto("/#/stufe/3");
  await demoUeberspringen(page, "stellvertreter");
  const { width: breite, height: hoehe } = page.viewportSize();
  const gruppen = page.locator(".gruppe");
  for (let i = 0, n = await gruppen.count(); i < n; i++) {
    await gruppen.nth(i).click();
    const pop = page.locator(".auswahl-pop");
    await pop.evaluate((e) => e.getAnimations().forEach((a) => a.finish()));
    const b = await pop.boundingBox();
    const wo = `Auswahl-Blase an Wort ${i + 1}: x ${b.x}–${b.x + b.width}, y ${b.y}–${b.y + b.height}, Display ${breite}×${hoehe}`;
    expect(b.x, wo).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width, wo).toBeLessThanOrEqual(breite + 1);
    expect(b.y, wo).toBeGreaterThanOrEqual(0);
    expect(b.y + b.height, wo).toBeLessThanOrEqual(hoehe + 1);
    await page.keyboard.press("Escape");
    await page.locator(".runde-mitte").click({ position: { x: 5, y: 5 } });   // Tipp daneben schließt
    await expect(pop).toHaveCount(0);
  }
});
