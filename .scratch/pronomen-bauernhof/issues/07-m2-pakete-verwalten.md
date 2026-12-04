# M2.2 – Aufgabenpakete verwalten

Status: ready-for-human (umgesetzt, wartet auf Ausprobieren am iPad)
Teil von: 02
Blocked by: 06

Screen „Pakete“: Liste aller Pakete (Beispielpaket schreibgeschützt), Neu, Duplizieren, Umbenennen,
Löschen (mit Bestätigung im eigenen Dialog), „Für Kinder aktiv setzen“.
Screen „Paket“: Aufgabenliste, Reihenfolge per Ziehen, Stufe wählen, ein-/ausblenden, „Neue Aufgabe“
(Typ mit Bild + 1 Satz Erklärung).

## Fertig, wenn
- Das Beispielpaket lässt sich duplizieren und die Kopie bearbeiten, das Original nicht.
- Das aktive Paket bestimmt, was die Kinder-Kacheln zeigen (`einstellungen.aktivesPaket`).
- Ein kaputtes Paket im Speicher bringt die App nicht zum Absturz (Rückfall aufs Beispielpaket).

## Comments

**2026-12-04 (Claude):** Umgesetzt.
- Navigation im Lehrkraft-Bereich: „Pakete“ (Startseite nach der PIN) und „Einstellungen“.
  Adressen: `#/lehrkraft/pakete`, `#/lehrkraft/paket/<id>`, `#/lehrkraft/paket/<id>/neu/<typ>`, `#/lehrkraft/einstellungen`.
- `js/kern/verwaltung.js` (reine Logik: neu, duplizieren, ordnen, ändern, kaputte Pakete erkennen),
  `js/screens/lehrkraft/{bereich,rahmen,dialog,pakete,paket}.js`; `platzhalter.js` → `einstellungen.js`.
- Beispielpaket: nur Öffnen (schreibgeschützt) und Duplizieren. Löschen des aktiven Pakets → Kinder sehen wieder das Beispielpaket.
- Jede Änderung wird sofort gespeichert (der Reihe nach, damit schnelle Klicks nichts überschreiben).
- „Neue Aufgabe“: Typ-Auswahl mit Bild + 1 Satz. Danach kommt vorerst ein Hinweis-Screen – die Editoren kommen mit 08/09.
- Tests: `tests/unit/verwaltung.test.js`, `tests/e2e/lehrkraft.spec.js` (Duplizieren/Bearbeiten/Aktiv, Neu/Umbenennen/Löschen, kaputtes Paket).
