# M2.4 – Editoren für die übrigen Aufgabentypen + Bilder

Status: ready-for-human (umgesetzt, wartet auf Ausprobieren am iPad)
Teil von: 02
Blocked by: 08

Je ein einfaches Formular für: Sortieren, Hör-Sätze, Stellvertreter, Fehlerdetektiv, Rätsel, Rätsel-Werkstatt.
Bilder: eingebaute SVG-Tiere, feste Emoji-Auswahl (~40, ohne blaue/rote/grüne Emojis, siehe Spec),
eigenes Foto (auf max. 512 px verkleinert, im Store `bilder`).

## Fertig, wenn
- Jeder Editor nutzt `pruefeAufgabe` aus `js/kern/paket.js` für Live-Meldungen.
- Eigene Fotos erscheinen in den Kinder-Screens (heute zeigt `nomenBild` für `quelle: "eigen"` ein ❓).
- Unit-Tests für neue Validierungen.

## Comments

**2026-12-04 (Claude):** Umgesetzt – alle Typen haben einen Editor, auch Freies Schreiben
(der Kinder-Screen dafür kommt mit M3).
- Gemeinsamer Rahmen `js/screens/lehrkraft/editor/editor.js` (Name, Anweisung, Stufe, Live-Meldungen aus
  `pruefeAufgabe` + Hinweise aus `hinweiseZu`, automatisches Speichern, „Aufgabe löschen“).
  Neu angelegte, nie angefasste Aufgaben verschwinden beim Verlassen wieder.
- Nomen-Feld „die Ente“ → Pronomen farbig, Bild wird vorgeschlagen (Tier/Emoji), selbst gewähltes bleibt.
- Bilder: 9 eingebaute Tiere, 44 geprüfte Emojis (`js/kern/bilder.js`, ohne Blau/Rot/Grün), eigenes Foto
  → max. 512 px, JPEG 0,8 (PNG bei Transparenz), Store `bilder`. Kinder-Screens laden eigene Bilder vor
  (`speicher/bilder.js`), `nomenBild` zeigt sie.
- Neue Prüfungen in `pruefeAufgabe`: Bildquelle/Emoji aus der Auswahl, max. 12 Bildkarten, Rätsel-Lösung
  nicht zugleich anderes Bild. Hinweise: Rätsel-Pronomen passt nicht zur Lösung, Hör-Satz ≠ Bild, Bild fehlt.
- Tests: `tests/unit/editor.test.js`, `tests/e2e/editor.spec.js`.
- Offen: Gelöschte Pakete/Aufgaben lassen ihre Fotos im Speicher liegen – Aufräumen passt zu M4 (Sicherung).
