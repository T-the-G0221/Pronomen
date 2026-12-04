# M2.1 – PIN-Sperre für den Lehrkraft-Bereich

Status: ready-for-human (umgesetzt, wartet auf Ausprobieren am iPad)
Teil von: 02

Schloss-Symbol → PIN-Screen. Beim ersten Mal 4-stellige PIN festlegen (2× eingeben), danach eingeben.
Große Ziffern-Knöpfe, keine Tastatur. Zurücksetzen nur durch Löschen der App-Daten.
Die PIN ist nur eine Kinder-Sperre, kein Datenschutz (so auch im README sagen).

## Fertig, wenn
- Ohne richtige PIN ist kein Lehrkraft-Screen erreichbar, auch nicht per `#/lehrkraft/...` in der Adresse.
- PIN liegt im Gerätespeicher (gehasht, nicht im Klartext).
- Unit-Tests für Festlegen/Prüfen, E2E: falsche PIN → bleibt gesperrt, richtige → Einstellungen.

## Comments

**2026-12-04 (Claude):** Umgesetzt.
- `js/kern/pin.js`: Prüfen/Festlegen, gesalzener SHA-256 (`crypto.subtle`, sonst JS-Ersatz für http im WLAN).
- `js/screens/lehrkraft/pin.js`: PIN-Screen (festlegen 2×, eingeben, ⌫, Ziffern auch per Laptop-Tastatur).
- Router: alles unter `#/lehrkraft…` nur nach PIN; wer den Bereich verlässt, muss sie wieder eingeben.
- Tests: `tests/unit/pin.test.js`, `tests/e2e/lehrkraft.spec.js`.
- Offen: Den README-Satz „PIN ist nur eine Kinder-Sperre“ schreibe ich mit M4 (es gibt noch keine README).
  Der Hinweis steht bis dahin auf dem Festlegen-Screen.
