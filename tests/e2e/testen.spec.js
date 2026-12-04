// „Als Kind testen“: Aufgabe im Kinder-Rahmen spielen, ohne etwas zu speichern.

import { test, expect } from "@playwright/test";
import { entsperre, ohneSprache, demoUeberspringen } from "./hilfen.js";

test.beforeEach(async ({ page }) => {
  await ohneSprache(page);
  page.on("pageerror", (e) => { throw e; });
});

/** Gerätedaten, die ein Test NICHT verändern darf */
const geraetedaten = (page) => page.evaluate(() => new Promise((ok, fehler) => {
  const r = indexedDB.open("pronomen-bauernhof");
  r.onerror = () => fehler(r.error);
  r.onsuccess = () => {
    const stores = ["fortschritt", "hof", "abgaben", "einstellungen"];
    const tx = r.result.transaction(stores);
    const daten = {};
    for (const s of stores) {
      const g = tx.objectStore(s).getAll();
      g.onsuccess = () => { daten[s] = g.result; };
    }
    tx.oncomplete = () => {
      const e = daten.einstellungen[0] ?? {};
      ok({ fortschritt: daten.fortschritt, hof: daten.hof, abgaben: daten.abgaben, demosGesehen: e.demosGesehen ?? {} });
    };
    tx.onerror = () => fehler(tx.error);
  };
}));

async function lueckenLoesen(page) {
  await page.locator(".kl:not(.geloest)").first().waitFor();
  while (await page.locator(".kl:not(.geloest)").count()) {
    const kl = page.locator(".kl:not(.geloest)").first();
    const richtig = (await kl.getAttribute("class")).match(/g-(er|sie|es)/)[1];
    await kl.locator(`[data-wahl="${richtig}"]`).click();
  }
  await page.locator(".geschichte-fertig [data-weiter]").click();
}

async function werkstattSpielen(page) {
  await page.locator('.bildwahl[aria-label="die Kuh"]').click();
  const zeilen = page.locator(".bau-zeile");
  await zeilen.nth(0).locator('[data-p="sie"]').click();
  await zeilen.nth(0).locator('[data-a="macht"]').click();
  await zeilen.nth(0).locator(".bau-ende").fill("Muh");
  await page.locator("[data-plus]").click();
  await zeilen.nth(1).locator('[data-p="sie"]').click();
  await zeilen.nth(1).locator('[data-a="hat"]').click();
  await zeilen.nth(1).locator(".bau-ende").fill("Hörner");
  await page.locator("[data-fertig]").click();
  await page.locator("[data-partner]").click();
  await page.locator('.bildwahl[aria-label="die Kuh"]').click();
  await page.locator(".werkstatt .knopfreihe button").last().click();
}

const zeile = (page, titel) => page.locator(".lk-aufgabe").filter({ has: page.locator(".lk-aufgabe-text b", { hasText: new RegExp(`^${titel}$`) }) });

test("Beispielaufgaben testen: Fortschritt, Bauernhof, Abgaben und Demos bleiben unverändert", async ({ page }) => {
  await entsperre(page);
  const vorher = await geraetedaten(page);

  await page.locator(".lk-karte").filter({ hasText: "Bauernhof" }).getByRole("link", { name: "Öffnen" }).click();

  // Rätsel-Werkstatt speichert sonst eine Abgabe für die Lehrerin
  await zeile(page, "Rätsel-Werkstatt").getByRole("link", { name: /als Kind testen/ }).click();
  await expect(page.locator(".vorschau-band")).toContainText("es wird nichts gespeichert");
  await demoUeberspringen(page, "raetselWerkstatt");
  await werkstattSpielen(page);
  await expect(page.locator(".test-ende")).toContainText("Test geschafft");

  // Nochmal testen, dann zurück ins Paket
  await page.getByRole("button", { name: "Nochmal testen" }).click();
  await expect(page.locator(".aufgabe-bereich.typ-raetselWerkstatt")).toBeVisible();
  // „Test beenden“ geht auch, solange der Startvorhang (▶) davor liegt
  await expect(page.locator(".start-vorhang")).toBeVisible();
  await page.locator(".vorschau-band a").click();
  await expect(page.getByRole("heading", { name: "Bauernhof", exact: true })).toBeVisible();

  // Lückentext komplett lösen (sonst: Heuballen, Tier für den Hof)
  await zeile(page, "Hund, Katze, Pferd").getByRole("link", { name: /als Kind testen/ }).click();
  await demoUeberspringen(page, "lueckentext");
  await lueckenLoesen(page);
  await expect(page.locator(".test-ende")).toBeVisible();
  await page.getByRole("link", { name: "Zurück" }).click();
  await expect(page.getByRole("heading", { name: "Bauernhof", exact: true })).toBeVisible();

  expect(await geraetedaten(page)).toEqual(vorher);

  // Die Kinder sehen danach alles wie vorher: noch kein Tier auf dem Hof
  await page.getByRole("link", { name: "Zurück zur Kinder-Ansicht" }).click();
  await expect(page.locator(".scheune-knopf .anzahl")).toHaveText("0 Tiere");
});

test("Aus dem Editor testen: zurück landet im Editor; unfertige Aufgaben werden erklärt", async ({ page }) => {
  await entsperre(page);
  await page.getByRole("button", { name: "+ Neues Paket" }).click();
  await page.locator(".lk-dialog .lk-eingabe").fill("Test");
  await page.getByRole("button", { name: "Anlegen" }).click();
  await page.getByRole("button", { name: "+ Neue Aufgabe" }).click();
  await page.locator('.lk-typ[data-typ="lueckentext"]').click();

  // Noch ohne Lücken → Test erklärt, was fehlt
  await page.locator(".lk-textfeld").fill("Der Hund bellt. Er ist braun.");
  await page.getByRole("link", { name: "▶ Als Kind testen" }).click();
  await expect(page.locator(".lk-hinweis")).toContainText("noch nicht fertig");
  await expect(page.locator(".lk-hinweis")).toContainText(/keine Lücken/i);
  await page.getByRole("link", { name: "← Zurück" }).click();

  // Lücke setzen und sofort testen (die letzte Änderung muss schon gespeichert sein)
  await page.locator(".lk-wort--moeglich", { hasText: /^Er$/ }).click();
  await page.getByRole("link", { name: "▶ Als Kind testen" }).click();
  await demoUeberspringen(page, "lueckentext");
  await expect(page.locator(".kl")).toHaveCount(1);
  await page.locator(".vorschau-band a").click();
  await expect(page.getByRole("heading", { name: "Lückentext" })).toBeVisible();
  await expect(page.locator(".lk-wort--luecke")).toHaveText(["Er"]);
});
