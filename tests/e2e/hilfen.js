// Gemeinsame Helfer für die E2E-Tests.

import { expect } from "@playwright/test";

export const PIN = "1111";

export async function tippePin(page, pin) {
  for (const z of pin) await page.locator(`.pin-tasten [data-ziffer="${z}"]`).click();
}

export const pinTitel = (page) => page.locator(".lk-pin h1");

/** Lehrkraft-Bereich öffnen (PIN beim ersten Mal festlegen) */
export async function entsperre(page, adresse = "/#/lehrkraft") {
  await page.goto(adresse);
  await pinTitel(page).waitFor();
  const neu = (await pinTitel(page).textContent()) === "Neue PIN festlegen";
  await tippePin(page, PIN);
  if (neu) await tippePin(page, PIN);
  await expect(page.locator(".lk-pin")).toHaveCount(0);
}

/** Sprachausgabe ersetzen und Pausen kürzen (wie in kind.spec.js) */
export async function ohneSprache(page) {
  await page.addInitScript(() => {
    window.__pbTempo = 0.1;
    window.__pbOhneAufnahmen = true;
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, "speechSynthesis", {
      value: { speak(u) { setTimeout(() => u.onend?.(), 5); }, cancel() {}, getVoices() { return []; }, addEventListener() {} },
    });
  });
}

/** Erklär-Demo beim ersten Öffnen überspringen */
export async function demoUeberspringen(page, typ) {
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
