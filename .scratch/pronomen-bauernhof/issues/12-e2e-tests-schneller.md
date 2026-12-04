# E2E-Tests schneller machen

Status: ready-for-agent

Die e2e-Tests (`tests/e2e/kind.spec.js`, Playwright) werden mit jedem Gerät langsamer. Seit der
Mobile-Durchsicht laufen alle Tests auf 4 Geräten (iPad hoch, iPad quer, iPhone 13, iPhone SE).
Ziel: schnelle Rückmeldung in der CI, ohne Abdeckung zu verlieren.

## Ausgangslage (2026-12-04)
- 5 Tests × 4 Projekte = 20 Läufe, lokal (Chromium) **1,9 min**. WebKit in der CI ist eher langsamer,
  dazu kommt `npx playwright install --with-deps webkit` bei jedem Lauf (ohne Cache).
- `tests/playwright.config.js`: `workers: 1`, `fullyParallel: false` → alles läuft nacheinander.
- Die langen Tests sind die kompletten Stufen-Durchläufe (Stufe 1/3, je 6–10 s pro Gerät). Sie warten
  auf Animationen (Plopp, Einlauf, Feste) und Demo-Hände.
- `trace: "retain-on-failure"` zeichnet jeden Test auf (kostet laut Playwright bis zu ⅓ CPU).

## Vorschläge (nach erwartetem Gewinn)
1. **Parallel laufen lassen:** `fullyParallel: true`, `workers: "50%"` (CI: 2–4). Jeder Test hat einen
   eigenen Browser-Kontext und damit eigene IndexedDB – vorher prüfen, dass kein Test Zustand teilt.
2. **Geräte gezielt einsetzen:** komplette Stufen-Durchläufe nur auf iPad hoch (Zielgerät); auf
   iPad quer, iPhone 13 und iPhone SE nur Layout-Test („kein Bildschirm breiter als das Display“) und
   ein kurzer Klick-Durchlauf. Umsetzung z. B. über Tags (`@voll`, `@layout`) und `grep` je Projekt.
3. **Animationen abkürzen:** `reducedMotion: "reduce"` in `use` – `css/animation.css` kürzt dann alle
   Animationen auf 0,01 ms. JS-Wartezeiten (Feste, Demo, Mesos) prüfen, ob sie
   `prefers-reduced-motion` ebenfalls beachten; sonst einen Testschalter einführen.
4. **Feste Wartezeiten entfernen:** die 3 `waitForTimeout` durch Warten auf Zustände ersetzen.
5. **CI:** Playwright-Browser cachen (`~/.cache/ms-playwright`, Schlüssel = Playwright-Version);
   bei Bedarf Projekte als Matrix-Jobs parallel. Trace nur bei Wiederholung (`on-first-retry`, `retries: 1` in CI).

## Akzeptanzkriterien
- [ ] Laufzeit lokal und in der CI vorher/nachher in diesem Ticket notiert.
- [ ] E2E-Job in der CI mindestens 50 % schneller als vorher.
- [ ] Jeder Bildschirm wird weiterhin auf allen 4 Geräten auf Überbreite geprüft.
- [ ] Kein Test wird übersprungen oder abgeschwächt, um schneller zu werden.
- [ ] Tests laufen 3× hintereinander stabil (keine Flakes durch Parallelität).
