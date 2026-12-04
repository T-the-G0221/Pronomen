# M2.1 – PIN-Sperre für den Lehrkraft-Bereich

Status: ready-for-agent
Teil von: 02

Schloss-Symbol → PIN-Screen. Beim ersten Mal 4-stellige PIN festlegen (2× eingeben), danach eingeben.
Große Ziffern-Knöpfe, keine Tastatur. Zurücksetzen nur durch Löschen der App-Daten.
Die PIN ist nur eine Kinder-Sperre, kein Datenschutz (so auch im README sagen).

## Fertig, wenn
- Ohne richtige PIN ist kein Lehrkraft-Screen erreichbar, auch nicht per `#/lehrkraft/...` in der Adresse.
- PIN liegt im Gerätespeicher (gehasht, nicht im Klartext).
- Unit-Tests für Festlegen/Prüfen, E2E: falsche PIN → bleibt gesperrt, richtige → Einstellungen.
