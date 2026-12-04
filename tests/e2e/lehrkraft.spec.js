// Lehrkraft-Bereich: PIN-Sperre und Aufgabenpakete verwalten.

import { test, expect } from "@playwright/test";
import { tippePin, entsperre, pinTitel, PIN } from "./hilfen.js";

const einstellungen = (page) => page.getByRole("heading", { name: "Aufgabenpakete" });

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

test("PIN festlegen, falsche PIN bleibt gesperrt, richtige öffnet den Lehrkraft-Bereich", async ({ page }) => {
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
  await expect(page.getByRole("heading", { name: "Einstellungen" })).toBeVisible();
});

/* ---------- Aufgabenpakete verwalten ---------- */


const karte = (page, titel) => page.locator(".lk-karte").filter({ has: page.locator(".lk-karte-titel", { hasText: new RegExp(`^${titel.replace(/[()]/g, "\\$&")}$`) }) });
const aufgabe = (page, titel) => page.locator(".lk-aufgabe").filter({ has: page.locator(".lk-aufgabe-text b", { hasText: new RegExp(`^${titel}$`) }) });
const aufgabenTitel = (page) => page.locator(".lk-aufgabe-text b").allTextContents();

test("Beispielpaket duplizieren, Kopie bearbeiten und für Kinder aktiv setzen – Original bleibt", async ({ page }) => {
  await entsperre(page);
  const bauernhof = karte(page, "Bauernhof");
  await expect(bauernhof.locator(".lk-marke--aktiv")).toBeVisible();
  await expect(bauernhof.locator('[data-aktion="umbenennen"], [data-aktion="loeschen"]')).toHaveCount(0);

  // Original ist schreibgeschützt
  await bauernhof.getByRole("link", { name: "Öffnen" }).click();
  await expect(page.getByRole("heading", { name: "Bauernhof", exact: true })).toBeVisible();
  await expect(page.locator(".lk-griff")).toHaveCount(0);
  await expect(page.locator("[data-sichtbar]").first()).toBeDisabled();
  await expect(page.locator("[data-neue-aufgabe]")).toHaveCount(0);

  // Kopie anlegen → landet direkt in der Kopie
  await page.locator("[data-duplizieren]").click();
  await expect(page.getByRole("heading", { name: "Bauernhof (Kopie)" })).toBeVisible();
  const vorher = await aufgabenTitel(page);

  // Rätsel ausblenden, Pronomen-Häuser auf Stufe 2
  await aufgabe(page, "Tier-Rätsel").locator("[data-sichtbar]").uncheck();
  await aufgabe(page, "Pronomen-Häuser").locator("[data-stufe]").selectOption("2");

  // Letzte Aufgabe per Ziehen ganz nach oben
  const griff = page.locator(".lk-aufgabe").last().locator(".lk-griff");
  const ziel = await page.locator(".lk-aufgabe").first().boundingBox();
  const g = await griff.boundingBox();
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  await page.mouse.move(g.x + g.width / 2, ziel.y + 10, { steps: 12 });
  await page.mouse.up();
  const erwartet = [vorher.at(-1), ...vorher.slice(0, -1)];
  await expect.poll(() => aufgabenTitel(page)).toEqual(erwartet);

  // Alles gespeichert: nach Neuladen noch da
  await page.reload();
  await tippePin(page, PIN);
  await expect.poll(() => aufgabenTitel(page)).toEqual(erwartet);
  await expect(aufgabe(page, "Tier-Rätsel").locator("[data-sichtbar]")).not.toBeChecked();
  await expect(aufgabe(page, "Pronomen-Häuser").locator("[data-stufe]")).toHaveValue("2");

  // Kopie für Kinder aktiv setzen
  await page.getByRole("link", { name: "← Alle Pakete" }).click();
  await karte(page, "Bauernhof (Kopie)").locator('[data-aktion="aktiv"]').click();
  await expect(karte(page, "Bauernhof (Kopie)").locator(".lk-marke--aktiv")).toBeVisible();
  await expect(bauernhof.locator(".lk-marke--aktiv")).toHaveCount(0);

  // Kinder sehen die Kopie: kein Rätsel, Stufe 1 nur noch mit den Hör-Sätzen
  await page.getByRole("link", { name: "Zurück zur Kinder-Ansicht" }).click();
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Bauernhof (Kopie)");
  await expect(page.locator('.kachel[data-ziel="#/raetsel"]')).toHaveCount(0);
  await expect(page.locator('.kachel[data-ziel="#/stufe/1"] .punkte i')).toHaveCount(1);

  // Original unverändert
  await entsperre(page, "/#/lehrkraft/paket/bauernhof");
  await expect.poll(() => aufgabenTitel(page)).toEqual(vorher);
  await expect(aufgabe(page, "Tier-Rätsel").locator("[data-sichtbar]")).toBeChecked();
});

test("Neues Paket, Aufgabentyp wählen, umbenennen und löschen (mit Bestätigung)", async ({ page }) => {
  await entsperre(page);

  await page.getByRole("button", { name: "+ Neues Paket" }).click();
  await page.locator(".lk-dialog .lk-eingabe").fill("Wald");
  await page.getByRole("button", { name: "Anlegen" }).click();
  await expect(page.getByRole("heading", { name: "Wald" })).toBeVisible();
  await expect(page.locator(".lk-leer")).toContainText("Noch keine Aufgaben");

  // Typ-Auswahl: jeder Typ mit Bild und Erklärung
  await page.getByRole("button", { name: "+ Neue Aufgabe" }).click();
  await expect(page.locator(".lk-typ")).toHaveCount(8);
  await expect(page.locator(".lk-typ svg")).toHaveCount(8);
  await page.locator('.lk-typ[data-typ="lueckentext"]').click();
  await expect(page.getByRole("heading", { name: "Lückentext" })).toBeVisible();
  // Nicht angefasst → beim Zurückgehen wieder weg
  await page.getByRole("link", { name: "← Wald" }).click();
  await expect(page.getByRole("heading", { name: "Wald" })).toBeVisible();
  await expect(page.locator(".lk-leer")).toBeVisible();
  await page.getByRole("link", { name: "Pakete", exact: true }).click();

  // Umbenennen
  await karte(page, "Wald").locator('[data-aktion="umbenennen"]').click();
  await page.locator(".lk-dialog .lk-eingabe").fill("Wiese");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(karte(page, "Wiese")).toBeVisible();
  await expect(karte(page, "Wald")).toHaveCount(0);

  // Aktiv setzen, dann löschen: erst abbrechen, dann wirklich
  await karte(page, "Wiese").locator('[data-aktion="aktiv"]').click();
  await karte(page, "Wiese").locator('[data-aktion="loeschen"]').click();
  await expect(page.locator(".lk-dialog")).toContainText("Die Kinder sehen danach wieder das Paket der Welt „Bauernhof“.");
  await page.getByRole("button", { name: "Abbrechen" }).click();
  await expect(karte(page, "Wiese")).toBeVisible();
  await karte(page, "Wiese").locator('[data-aktion="loeschen"]').click();
  await page.locator(".lk-dialog").getByRole("button", { name: "Löschen" }).click();
  await expect(karte(page, "Wiese")).toHaveCount(0);
  await expect(karte(page, "Bauernhof").locator(".lk-marke--aktiv")).toBeVisible();
});

test("Kaputtes Paket im Speicher: Kinder sehen das Beispielpaket, Lehrkraft kann es löschen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Bauernhof");
  await page.evaluate(() => new Promise((ok, fehler) => {
    const r = indexedDB.open("pronomen-bauernhof");
    r.onerror = () => fehler(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction(["pakete", "einstellungen"], "readwrite");
      tx.objectStore("pakete").put({ id: "p-kaputt", titel: "Kaputt", schemaVersion: 1, aufgaben: "keine Liste" });
      const e = tx.objectStore("einstellungen");
      const g = e.get("einstellungen");
      g.onsuccess = () => e.put({ ...(g.result ?? {}), id: "einstellungen", aktivesPaket: "p-kaputt" });
      tx.oncomplete = () => ok();
      tx.onerror = () => fehler(tx.error);
    };
  }));
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Bauernhof");

  await entsperre(page);
  const kaputt = karte(page, "Kaputt");
  await expect(kaputt.locator(".lk-marke--warnung")).toBeVisible();
  await expect(kaputt.locator("a, button")).toHaveCount(1);
  await expect(karte(page, "Bauernhof").locator(".lk-marke--aktiv")).toBeVisible();

  await page.goto("/#/lehrkraft/paket/p-kaputt");
  await expect(page.locator(".lk-hinweis")).toContainText("beschädigt");
  await page.getByRole("link", { name: "← Alle Pakete" }).click();
  await karte(page, "Kaputt").locator('[data-aktion="loeschen"]').click();
  await page.locator(".lk-dialog").getByRole("button", { name: "Löschen" }).click();
  await expect(karte(page, "Kaputt")).toHaveCount(0);
});

test("Welten-Pakete: Winter aktiv setzen schaltet die Welt um; eigenes Paket bleibt beim Weltwechsel", async ({ page }) => {
  await entsperre(page);
  await expect(karte(page, "Winter").locator(".lk-marke").first()).toContainText("mitgeliefert");
  await karte(page, "Winter").locator('[data-aktion="aktiv"]').click();
  await expect(karte(page, "Winter").locator(".lk-marke--aktiv")).toBeVisible();
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Pronomen-Winter");
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Winter");

  // Eigenes Paket (Kopie von Bauernhof) aktiv → Kind wechselt die Welt, Aufgaben bleiben
  await entsperre(page);
  await karte(page, "Bauernhof").locator('[data-aktion="duplizieren"]').click();
  await karte(page, "Bauernhof (Kopie)").locator('[data-aktion="aktiv"]').click();
  await expect(karte(page, "Bauernhof (Kopie)").locator(".lk-marke--aktiv")).toBeVisible();
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Pronomen-Winter");
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Bauernhof (Kopie)");
  await page.locator("[data-themen]").click();
  await page.locator('.themen-eintrag[data-thema="bauernhof"]').click();
  await expect(page.locator("h1")).toHaveText("Pronomen-Bauernhof");
  await expect(page.locator(".paketname")).toHaveText("Aufgaben: Bauernhof (Kopie)");
});
