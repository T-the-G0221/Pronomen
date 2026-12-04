# M1 – Kinder-Bereich mit Beispielpaket

Status: ready-for-human (umgesetzt, wartet auf Vorführung/Abnahme)

App-Shell, Router, Service Worker (offline), Speicher-Wrapper, Maskottchen/Demo/Ziehen-Bausteine,
alle Kinder-Aufgabentypen außer Freitext (sortieren, hoersaetze, lueckentext, stellvertreter,
fehlerdetektiv, raetsel, raetselWerkstatt ohne Abgabe an Lehrerin), Mein Bauernhof + Belohnungen,
Beispielpaket (mit Hase statt Hahn). Unit-Tests für die Kern-Logik.

Vorführung: Kind spielt alle Stufen + Rätsel, auch offline.

## Comments

**2026-12-03 – umgesetzt**
- Start: `npm start` → http://localhost:8080 (oder `node tools/server.mjs`)
- Tests: `npm test` (36 Unit-Tests), `npm run test:e2e` (8 E2E, WebKit, iPad hoch + quer) – alle grün.
- Abweichungen vom Plan:
  - Rätsel-Aufgabe enthält eine Liste `eintraege` (mehrere Rätsel pro Aufgabe statt ein Rätsel = eine Aufgabe),
    sonst gäbe es pro Rätsel ein neues Tier. Migration v0→v1 berücksichtigt das.
  - Maskottchen/Häuser/Icons liegen gemeinsam in `js/ui/svg/figuren.js`, Tiere in `js/ui/svg/tiere.js`.
  - Kein `vendor/` in M1 (QR zurückgestellt; lz-string erst bei Bedarf).
  - Einstellung „Maskottchen spricht“ (`sprechen`, Standard aus): Lob/Hinweise nur gesprochen, wenn an;
    sonst Blase + Ton. Vorlese-Tasten, Erklär-Demo und Tiere im Bauernhof sprechen immer (vom Kind angetippt).
  - Lehrkraft-Bereich ist ein Platzhalter mit Einstellungen (ruhiger Modus, sprechen, Effekttöne), ohne PIN.
- Gefundene und behobene Fehler: Tipp „fiel“ beim Überspringen der Demo auf das Element darunter;
  offline konnte das Beispielpaket fehlen, wenn der Service Worker die Seite noch nicht steuerte.

**2026-12-03 – Nachbesserungen nach Durchsicht**
- Start im Querformat (z. B. 1024×768): Die 5 Kacheln stehen jetzt in einer Reihe. Vorher rutschte die
  zweite Reihe (Rätsel, Schreiben) unter den Rand. 3 Spalten nur noch im Hochformat oder unter 940 px.
- Mein Bauernhof: Freie Plätze sind deckend, Zaun und Hügelkante scheinen nicht mehr durch.
- `npm test` lief unter Node 22 nicht (Ordner als Argument) → jetzt Glob `tests/unit/*.test.js`, 36/36 grün.

**2026-12-04 – Mobile-Durchsicht (iPhone SE, iPhone 13/15 hoch + quer, iPad)**
- Ursache für über den Rand ragende Kopfleisten: Grid-Spalten mit `min-width: auto` → jetzt `minmax(0, 1fr)`
  für Runde, Start und Hof.
- Neuer Handy-Block (≤ 600 px): kompakte Leiste, kleiner Begleiter, Sortieren mit 3 Karten/3 Häusern
  in Displaybreite, Rätsel-Werkstatt zweispaltig, Hof-Plätze skaliert.
- Neuer Block für Handy quer (Höhe ≤ 500 px): Begleiter als eigene Spalte, Sortieren als Zeile, Hof angepasst.
- Notch/Home-Balken: `env(safe-area-inset-*)` in Leisten, Vorhängen, Toast und Lehrkraft-Bereich;
  Vorhänge scrollen, wenn sie höher als das Display sind.
- Plopp-Animation ließ die Seite seitlich wackeln (Rätsel-Karte kurz 115 % breit) → `overflow-x: clip`.
- CI testet jetzt zusätzlich auf iPhone 13 und iPhone SE (WebKit). Neuer e2e-Test: kein Bildschirm breiter
  als das Display, Auswahl-Blase bleibt im Bild.

**2026-12-04 – iPhone-Feinschliff nach Screenshot**
- Sprechblase: Pfeil ragte in den ersten Buchstaben („Welches“) → kleinerer Pfeil, mehr Innenabstand.
- Große Lücke zwischen Begleiter und Aufgabe (Raster verteilte freien Platz auf alle Zeilen) → `align-content: start`.
- Fortschritt: gestrichelte Mini-Felder wirkten kaputt → auf dem Handy durchgezogen.
- Sortieren auf dem Handy: Karten und Häuser rücken zusammen statt Loch in der Mitte.
