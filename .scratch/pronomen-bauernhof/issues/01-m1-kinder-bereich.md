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
