# Hosting: App auf GitHub Pages veröffentlichen

Status: ready-for-human

Die iPads brauchen eine https-Adresse, damit die App installiert werden kann und offline läuft
(Service Worker). Beantwortet die offene Frage 4 im technischen Plan.

## Umsetzung
- `.github/workflows/ci.yml`, Job `deploy`: nach einem Push auf `main` und grünen Unit- und E2E-Tests
  werden nur die App-Dateien (index.html, manifest.json, sw.js, beispielpaket.json, css, js, fonts, img)
  auf GitHub Pages veröffentlicht. Tests, Notizen, Screenshots und Werkzeuge gehen nicht mit.
- Alle Pfade in der App sind relativ, die App läuft also auch unter `https://<name>.github.io/Pronomen/`.

## Was noch ein Mensch tun muss
1. Einmalig im Repo: Settings → Pages → Source: „GitHub Actions“.
2. PR #1 mergen. Der erste Lauf auf `main` veröffentlicht die App.
3. Auf einem iPad die Adresse öffnen, „Zum Home-Bildschirm“, einmal offline testen.

## Hinweis für alle späteren Änderungen
Bei jeder Änderung an App-Dateien `VERSION` in `sw.js` erhöhen, sonst behalten installierte iPads
den alten Stand.
