// PIN-Sperre vor dem Lehrkraft-Bereich.

import { test, expect } from "@playwright/test";

async function tippePin(page, pin) {
  for (const z of pin) await page.locator(`.pin-tasten [data-ziffer="${z}"]`).click();
}

const einstellungen = (page) => page.getByRole("heading", { name: "Einstellungen" });
const pinTitel = (page) => page.locator(".lk-pin h1");

/** Gespeicherte Einstellungen direkt aus IndexedDB lesen */
const gespeichert = (page) => page.evaluate(() => new Promise((ok, fehler) => {
  const r = indexedDB.open("pronomen-bauernhof");
  r.onerror = () => fehler(r.error);
  r.onsuccess = () => {
    const g = r.result.transaction("einstellungen").objectStore("einstellungen").get("einstellungen");
    g.onsuccess = () => ok(g.result);
    g.onerror = () => fehler(g.error);
  };
}));

test("PIN festlegen, falsche PIN bleibt gesperrt, richtige öffnet die Einstellungen", async ({ page }) => {
  await page.goto("/");
  await page.locator(".schloss").click();

  // Erstes Mal: festlegen – zwei verschiedene Eingaben werden abgelehnt
  await expect(pinTitel(page)).toHaveText("Neue PIN festlegen");
  await tippePin(page, "2580");
  await expect(pinTitel(page)).toHaveText("PIN bestätigen");
  await tippePin(page, "2581");
  await expect(page.locator(".pin-meldung")).toContainText("verschieden");
  await expect(pinTitel(page)).toHaveText("Neue PIN festlegen");
  await expect(einstellungen(page)).toHaveCount(0);

  await tippePin(page, "2580");
  await tippePin(page, "2580");
  await expect(einstellungen(page)).toBeVisible();

  // Gespeichert als Hash, nicht im Klartext
  const e = await gespeichert(page);
  expect(e.pin.hash).toMatch(/^[0-9a-f]{64}$/);
  expect(JSON.stringify(e)).not.toContain("2580");

  // Zurück zu den Kindern → wieder gesperrt
  await page.getByRole("link", { name: "Zurück zur Kinder-Ansicht" }).click();
  await page.locator(".schloss").click();
  await expect(pinTitel(page)).toHaveText("PIN eingeben");

  await tippePin(page, "0000");
  await expect(page.locator(".pin-meldung")).toHaveText("Falsche PIN. Bitte noch einmal.");
  await expect(einstellungen(page)).toHaveCount(0);
  await expect(page.locator(".pin-punkte i.voll")).toHaveCount(0);

  // Vertippt → mit ⌫ korrigieren
  await tippePin(page, "259");
  await page.locator("[data-loeschen]").click();
  await tippePin(page, "80");
  await expect(einstellungen(page)).toBeVisible();
});

test("Direkt eingetippte Adresse im Lehrkraft-Bereich ist ohne PIN gesperrt – auch nach Neuladen", async ({ page }) => {
  await page.goto("/#/lehrkraft");
  await tippePin(page, "1357");
  await tippePin(page, "1357");
  await expect(einstellungen(page)).toBeVisible();

  for (const adresse of ["/#/lehrkraft", "/#/lehrkraft/pakete", "/#/lehrkraft/einstellungen"]) {
    await page.goto("/#/");
    await page.goto(adresse);
    await page.reload();
    await expect(pinTitel(page)).toHaveText("PIN eingeben");
    await expect(einstellungen(page)).toHaveCount(0);
  }
  await tippePin(page, "1357");
  await expect(einstellungen(page)).toBeVisible();
});
