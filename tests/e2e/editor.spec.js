// Aufgaben-Editoren: Lehrerin baut Aufgaben, die Kinder spielen sie.

import { test, expect } from "@playwright/test";
import { entsperre, ohneSprache, demoUeberspringen } from "./hilfen.js";

test.beforeEach(async ({ page }) => {
  await ohneSprache(page);
  page.on("pageerror", (e) => { throw e; });
});

/** Neues Paket anlegen; man steht danach im Paket */
async function neuesPaket(page, name) {
  await entsperre(page);
  await page.getByRole("button", { name: "+ Neues Paket" }).click();
  await page.locator(".lk-dialog .lk-eingabe").fill(name);
  await page.getByRole("button", { name: "Anlegen" }).click();
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

async function neueAufgabe(page, typ) {
  await page.getByRole("button", { name: "+ Neue Aufgabe" }).click();
  await page.locator(`.lk-typ[data-typ="${typ}"]`).click();
  await expect(page.locator(".lk-meldungen")).toBeVisible();
}

const fertig = (page) => expect(page.locator(".lk-meldung--ok")).toBeVisible();
const zurueckZumPaket = (page) => page.locator(".lk-editor-kopf .lk-zurueck").click();

async function aktivSetzenUndZuDenKindern(page, name) {
  await page.getByRole("link", { name: "Pakete", exact: true }).click();
  await page.locator(".lk-karte").filter({ hasText: name }).locator('[data-aktion="aktiv"]').click();
  await page.getByRole("link", { name: "Zurück zur Kinder-Ansicht" }).click();
  await expect(page.locator(".paketname")).toHaveText(`Aufgaben: ${name}`);
}

test("Lückentext bauen: erste Nennung gesperrt, Lücken wandern mit, ungültige werden markiert – Kinder spielen ihn", async ({ page }) => {
  await neuesPaket(page, "Klasse 2a");
  await neueAufgabe(page, "lueckentext");
  await page.locator("[data-titel]").fill("Tiere im Stall");

  const text = page.locator(".lk-textfeld");
  await text.fill("Der Hund bellt. Er ist braun. Die Katze schläft. Sie ist müde.");
  await expect(page.locator(".lk-meldung--offen")).toContainText(/keine Lücken/i);

  // Erste Nennung kann keine Lücke werden
  await page.locator(".lk-wort--gesperrt", { hasText: "Der Hund" }).click();
  await expect(page.locator(".toast")).toContainText("erste Nennung");
  await expect(page.locator(".lk-wort--luecke")).toHaveCount(0);

  // Zwei Lücken, die zweite Auswahl wechseln
  await page.locator(".lk-wort--moeglich", { hasText: /^Er$/ }).click();
  await page.locator(".lk-wort--moeglich", { hasText: /^Sie$/ }).click();
  await expect(page.locator(".lk-wort--luecke")).toHaveText(["Er", "Sie"]);
  await expect(page.locator(".lk-oder").first()).toHaveText("oder: Sie");
  await page.locator(".lk-oder").first().click();
  await expect(page.locator(".lk-oder").first()).toHaveText("oder: Es");
  await fertig(page);

  // Text davor ändern → Lücken wandern mit
  await text.fill("Der Hund bellt sehr laut. Er ist braun. Die Katze schläft. Sie ist müde.");
  await expect(page.locator(".lk-wort--luecke")).toHaveText(["Er", "Sie"]);
  await expect(page.locator(".lk-ungueltig li")).toHaveCount(0);

  // Wort einer Lücke ändern → markiert, nicht still gelöscht
  await text.fill("Der Hund bellt sehr laut. Bello ist braun. Die Katze schläft. Sie ist müde.");
  await expect(page.locator(".lk-ungueltig li")).toHaveCount(1);
  await expect(page.locator(".lk-ungueltig li")).toContainText("passt nicht mehr");
  await expect(page.locator(".lk-meldung--offen")).toContainText("passt nicht mehr zum Text");
  await page.locator(".lk-ungueltig [data-entfernen]").click();
  await expect(page.locator(".lk-ungueltig li")).toHaveCount(0);
  await fertig(page);
  await expect(page.locator(".lk-speicherstatus")).toHaveText("✓ Gespeichert");

  // Bleibt nach Neuladen erhalten
  await page.reload();
  await page.locator(".pin-tasten").waitFor();
  await entsperre(page, page.url().replace(/^.*?#/, "/#"));
  await expect(page.locator("[data-titel]")).toHaveValue("Tiere im Stall");
  await expect(page.locator(".lk-wort--luecke")).toHaveText(["Sie"]);

  await zurueckZumPaket(page);
  await expect(page.locator(".lk-aufgabe")).toHaveCount(1);
  await expect(page.locator(".lk-warnung")).toHaveCount(0);

  // Kinder spielen den Lückentext (Stufe 2)
  await aktivSetzenUndZuDenKindern(page, "Klasse 2a");
  await page.locator('.kachel[data-ziel="#/stufe/2"]').click();
  await demoUeberspringen(page, "lueckentext");
  await expect(page.locator(".kl")).toHaveCount(1);
  await expect(page.locator(".kl [data-wahl]")).toHaveText(["sie", "es"].map((x) => new RegExp(x, "i")));
  await page.locator('.kl [data-wahl="sie"]').click();
  await expect(page.locator(".geschichte-fertig")).toBeVisible();
});

test("Übrige Editoren: jede Aufgabe wird mit wenigen Eingaben fertig", async ({ page }) => {
  await neuesPaket(page, "Alles");

  await neueAufgabe(page, "hoersaetze");
  await page.getByRole("button", { name: "+ Satz" }).click();
  await page.locator(".lk-satzkarte input").first().fill("Die Katze schnurrt.");
  await page.locator(".lk-satzkarte input").first().blur();
  await expect(page.locator(".lk-satzkarte .lk-nomen input")).toHaveValue("die Katze");   // aus dem Satz übernommen
  await expect(page.locator(".lk-satzkarte .lk-pron")).toHaveText("sie");
  await fertig(page);
  await zurueckZumPaket(page);

  await neueAufgabe(page, "stellvertreter");
  await page.locator(".lk-textfeld").fill("Der Hund bellt. Der Hund ist braun. Die Katze schläft. Die Katze ist müde.");
  await page.getByRole("button", { name: "Alle Tiere markieren (Vorschlag)" }).click();
  await expect(page.locator(".lk-wort--luecke small")).toHaveText(["bleibt", "→ Er", "bleibt", "→ Sie"]);
  await fertig(page);
  await zurueckZumPaket(page);

  await neueAufgabe(page, "fehlerdetektiv");
  await page.locator(".lk-textfeld").fill("Der Hund bellt. Er ist braun.");
  await page.locator(".lk-wort--moeglich", { hasText: /^Er$/ }).click();
  await expect(page.locator(".lk-oder")).toHaveText("Kinder sehen: Sie");
  await fertig(page);
  await zurueckZumPaket(page);

  await neueAufgabe(page, "raetsel");
  await page.locator(".lk-raetselkarte textarea").fill("Er hat lange Ohren.");
  await page.locator("[data-loesung] input").fill("die Katze");
  await expect(page.locator(".lk-hinweise")).toContainText("„Er“ passt nicht zu „die Katze“");
  await page.locator("[data-loesung] input").fill("der Hase");
  await page.getByRole("button", { name: "+ anderes Bild" }).click();
  await page.locator("[data-ablenker] .lk-nomen input").fill("die Kuh");
  await fertig(page);
  await expect(page.locator(".lk-hinweise")).not.toContainText("passt nicht");
  await zurueckZumPaket(page);

  await neueAufgabe(page, "raetselWerkstatt");
  for (const tier of ["der Hund", "die Katze"]) {
    await page.getByRole("button", { name: "+ Tier" }).click();
    await page.locator(".lk-nomen input").last().fill(tier);
  }
  await fertig(page);
  await zurueckZumPaket(page);

  await neueAufgabe(page, "freitext");
  await page.locator(".lk-textfeld").fill("Schreibe 3 Sätze über dein Lieblingstier.");
  await fertig(page);
  await zurueckZumPaket(page);

  // Nur angelegt und nicht angefasst → verschwindet wieder
  await neueAufgabe(page, "sortieren");
  await zurueckZumPaket(page);
  await expect(page.locator(".lk-aufgabe")).toHaveCount(6);
  await expect(page.locator(".lk-warnung")).toHaveCount(0);

  // Gespeichert: Editor nach Neuladen wieder öffnen
  await page.reload();
  await page.locator(".pin-tasten").waitFor();
  await entsperre(page, page.url().replace(/^.*?#/, "/#"));
  await page.locator(".lk-aufgabe-titel", { hasText: "Fehlerdetektiv" }).click();
  await expect(page.locator(".lk-textfeld")).toHaveValue("Der Hund bellt. Er ist braun.");
  await expect(page.locator(".lk-wort--luecke")).toHaveText(["Er"]);

  // Aufgabe löschen (mit Bestätigung)
  await page.getByRole("button", { name: "Aufgabe löschen" }).click();
  await page.locator(".lk-dialog").getByRole("button", { name: "Löschen" }).click();
  await expect(page.locator(".lk-aufgabe")).toHaveCount(5);
  await expect(page.locator(".lk-aufgabe-titel", { hasText: "Fehlerdetektiv" })).toHaveCount(0);
});

test("Bildkarten mit Emoji und eigenem Foto – das Foto erscheint bei den Kindern, verkleinert", async ({ page }) => {
  await neuesPaket(page, "Fotos");
  await neueAufgabe(page, "sortieren");

  const karten = page.locator(".lk-nomen");
  for (const wort of ["die Biene", "der Hund", "das Foto"]) {
    await page.getByRole("button", { name: "+ Bildkarte" }).click();
    await karten.last().locator("input").fill(wort);
  }
  // Bild-Vorschläge: Biene → Emoji, Hund → eingebautes Tier, Foto → keins
  await expect(karten.nth(0).locator(".lk-nomen-bild")).toContainText("🐝");
  await expect(karten.nth(1).locator(".lk-nomen-bild .tier")).toBeVisible();
  await expect(page.locator(".lk-hinweise")).toContainText("„Foto“ hat noch kein Bild");

  // Eigenes Foto (1200 × 900) hochladen
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 900;
    const g = c.getContext("2d");
    g.fillStyle = "#FFC23D"; g.fillRect(0, 0, 1200, 900);
    g.fillStyle = "#6B4226"; g.fillRect(300, 200, 600, 500);
    return c.toDataURL("image/png").split(",")[1];
  });
  await karten.nth(2).locator(".lk-nomen-bild").click();
  await page.locator(".lk-bildwahl [data-foto]").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  await expect(page.locator(".lk-bildwahl")).toHaveCount(0);
  await expect(karten.nth(2).locator("img.eigen-bild")).toBeVisible();
  await expect(page.locator(".lk-hinweise")).toHaveCount(0);
  await fertig(page);
  await zurueckZumPaket(page);

  await aktivSetzenUndZuDenKindern(page, "Fotos");
  await page.locator('.kachel[data-ziel="#/stufe/1"]').click();
  await demoUeberspringen(page, "sortieren");
  // Karten bis zum Foto durchgehen: das Foto taucht als Bildkarte auf
  const foto = page.locator(".karte img.eigen-bild");
  for (let i = 0; i < 3 && !(await foto.count()); i++) {
    const karte = page.locator(".karte:not(.weg)").first();
    const artikel = (await karte.locator(".nomen b").textContent()).trim();
    await karte.click({ position: { x: 60, y: 120 } });
    await page.locator(`.haus[data-p="${{ der: "er", die: "sie", das: "es" }[artikel]}"] .haus-bild`).click();
  }
  await expect(foto.first()).toBeVisible();
  const groesse = await foto.first().evaluate((img) => [img.naturalWidth, img.naturalHeight]);
  expect(groesse).toEqual([512, 384]);
});
