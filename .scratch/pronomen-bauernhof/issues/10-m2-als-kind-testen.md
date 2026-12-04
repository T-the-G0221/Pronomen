# M2.5 – „Als Kind testen“

Status: ready-for-human (umgesetzt, wartet auf Ausprobieren am iPad)
Teil von: 02
Blocked by: 08

Knopf an jeder Aufgabe im Paket-Screen: spielt die Aufgabe im Kinder-Rahmen ab
(`spieleAufgaben(..., { vorschau: true })` gibt es schon), ohne Fortschritt, Tiere oder Abgaben zu speichern.
Heim-Knopf führt zurück in den Lehrkraft-Bereich.

## Fertig, wenn
- Nach einem Test sind Fortschritt, Bauernhof und Abgaben unverändert (E2E-Test).

## Comments

**2026-12-04 (Claude):** Umgesetzt.
- „▶ Testen“ an jeder Aufgabe im Paket-Screen (auch im Beispielpaket) und „▶ Als Kind testen“ im Editor.
- Adresse `#/lehrkraft/test/<paket>/<aufgabe>[/editor]` – liegt im PIN-Bereich, die Sperre bleibt also offen.
- Spielt die Aufgabe mit `spieleAufgaben(…, { vorschau: true, zurueck })`: kein Fortschritt, kein Tier, keine
  Abgabe, „Demo gesehen“ wird nicht gemerkt. Danach „Test geschafft – es wurde nichts gespeichert“ mit
  „Nochmal testen“ / „Zurück“.
- Band „Testansicht – es wird nichts gespeichert. [Test beenden]“ liegt über Startvorhang und Demo-Sperre,
  damit die Lehrkraft jederzeit zurückkommt. Heim und „Test beenden“ führen dorthin zurück, wo der Test
  gestartet wurde (Paket oder Editor).
- Unfertige Aufgaben: statt des Tests eine Liste, was noch fehlt. Freies Schreiben: Hinweis auf M3.
- E2E: `tests/e2e/testen.spec.js` – vorher/nachher-Vergleich von Fortschritt, Hof, Abgaben und Demos.
