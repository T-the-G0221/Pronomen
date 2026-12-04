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
- [x] Laufzeit lokal und in der CI vorher/nachher in diesem Ticket notiert.
- [x] E2E-Job in der CI mindestens 50 % schneller als vorher.
- [x] Jeder Bildschirm wird weiterhin auf allen 4 Geräten auf Überbreite geprüft.
- [x] Kein Test wird übersprungen oder abgeschwächt, um schneller zu werden.
- [x] Tests laufen 3× hintereinander stabil (keine Flakes durch Parallelität).

## Comments

### 2026-12-04 – Umsetzung (Agent)

**Vorher (gemessen):**
- Lokal (Chromium statt WebKit, 4 Projekte, 1 Worker, ohne Trace): **2,5 min** (20 Läufe).
- CI, e2e-Job: bisher gibt es nur Läufe mit 2 Projekten (iPad hoch/quer, vor den Mobile-Fixes):
  Job **2:32–3:41 min**, davon Testschritt 1:42–1:59 min und `playwright install --with-deps webkit` 25–80 s
  (Runs 47232891109, 47233524804, 47234240038, 47234838056). Mit 4 Projekten ist der Testschritt
  hochgerechnet ~3,5–4 min, der Job also **~4,5–5,5 min**.
- **CI mit 4 Geräten (gemessen, Run 47285900737 auf main, a261c3f): Job 6:11 min**, davon Install 24 s,
  Testschritt 5:40 min (ohne den Fehler unten ca. 3:45 min: 19 Tests zusammen 3:44 min).
  Der Lauf ist **rot**: iPhone SE, Stufe 3 → die Auswahl-Blase ragte unten aus dem Display
  („element is outside of the viewport“, 2 min Timeout). Deploy wurde dadurch übersprungen.

**Nebenbefund (App-Fehler, mitbehoben):** `zeigeAuswahl()` (`js/ui/auswahl.js`) maß die Blase mit
`getBoundingClientRect()` mitten in der ploppen-Animation (scale .3) → Größe viel zu klein → Blase lag auf
kleinen Displays teils außerhalb. Jetzt `offsetWidth/Height` + Begrenzung auf das Display. Der Layout-Test
prüft die Blase nun an **jedem** Wort auch vertikal; mit altem Code schlug er auf 3 von 4 Geräten fehl.

**Umgesetzt:**
1. Parallel: `fullyParallel: true`, `workers: 4` in der CI (öffentliches Repo → 4 vCPUs), lokal `"50%"`.
   Kein Test teilt Zustand (eigener Kontext = eigene IndexedDB/Service Worker).
2. Geräte-Aufteilung (Tags/grep) **nicht** umgesetzt: nach 1., 3., 4. war sie nicht mehr nötig – alle
   5 Tests laufen weiter komplett auf allen 4 Geräten.
3. `reducedMotion: "reduce"` in `use`. JS-Pausen beachten `prefers-reduced-motion` nicht (und sollen es
   auch nicht: z. B. 900 ms Lesepause im Rätsel). Daher Testschalter: `nachPause()` in `js/ui/dom.js`
   multipliziert die Pausen nach einer richtigen Antwort mit `window.__pbTempo` (App: immer 1, Tests: 0,1).
   Sicherheitsnetze (Demo-Sperre, IndexedDB-Timeout, Vorlese-Fallback) bleiben unverändert. VERSION → pb-0.1.8.
4. Alle 3 `waitForTimeout` ersetzt: Sortieren wartet auf „nächste Karte oder Meso“ bzw. darauf, dass genau
   die gespielte Karte eingeordnet ist (strenger als vorher); Layout-Test wartet auf den Bildschirm
   (`#app > .start/.hof/.lk`) und `document.fonts.ready`.
5. CI: `~/.cache/ms-playwright` gecacht (Schlüssel = OS + Playwright-Version); bei Treffer nur
   `install-deps webkit`. `trace: "on-first-retry"`, `retries: 1` in der CI.

**Nachher:**
- Lokal (wie oben, 2 Worker): **35 s**; mit CI-Einstellungen (4 Worker, `--retries 0`) 3× hintereinander
  stabil: **24,1 s / 23,8 s / 23,2 s**, 20/20 grün; nach dem Blasen-Fix erneut 3×: 24,1 / 23,4 / 23,8 s.
- CI, PR #2 (Run 47288271943, Browser-Cache noch leer): **Job 1:56 min** (Install 34 s, Testschritt 1:12 min),
  grün, aber 1 flaky (iPad quer, „Stufe 1 per Ziehen“, erst in der Wiederholung grün) → siehe unten.

**Flake behoben (Test-Wettlauf):** `sortierenSpielen` las die eid über den dynamischen Locator
`.karte:not(.weg)`.first() und maß danach die Position über denselben Locator. Landete dazwischen die vorige
Karte im Haus, rückte eine neue Karte in Slot 1 nach → gezogen wurde eine *andere* Karte als die geprüfte.
Der alte Test hat das durch Weiterspielen verdeckt. Jetzt wird die Karte über `data-eid` festgehalten.
Lokal vorher 4 von 60 Wiederholungen rot (`--repeat-each 15`), nachher 120/120 grün; Gesamtlauf 3×: 24,6 / 24,3 / 26,3 s.

**Nachher in der CI (PR #2, Run 47289946677, eb2c75b, Browser-Cache getroffen):** **Job 2:07 min**, grün,
20/20 ohne Wiederholung/Flake. Testschritt 1:20 min (vorher 5:40 bzw. ~3:45 ohne den Fehler),
`install-deps webkit` (apt) 29 s.

| | Vorher | Nachher | Ersparnis |
|---|---|---|---|
| Lokal (Chromium, 20 Läufe) | 2,5 min | 24 s | −84 % |
| CI e2e-Job | 6:11 min (rot) / ~4:30 min ohne Fehler | 2:07 min | −66 % / −53 % |

Rest-Potenzial: Die apt-Systempakete (~30 s) ließen sich über das offizielle Playwright-Container-Image
sparen; Geräte-Aufteilung (Vorschlag 2) bleibt als Reserve, falls die Testanzahl wächst.
