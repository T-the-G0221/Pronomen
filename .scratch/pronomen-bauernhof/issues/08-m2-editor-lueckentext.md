# M2.3 – Editor Lückentext (erster Editor, Vorführ-Ziel von M2)

Status: ready-for-human (umgesetzt, Vorführung inkl. „Als Kind testen“ möglich)
Teil von: 02
Blocked by: 07

Lehrerin schreibt einen Text mit Pronomen und tippt Wörter an, die Lücken werden.
Nutzt die vorhandene Logik in `js/kern/lueckentext.js` (`lueckeAn`, `moeglicheLuecken`, `baueLueckentext`)
und die Hinweise aus `js/kern/textanalyse.js` (Mehrzahl, „Mädchen“, Artikel fehlt …) live unter dem Text.

## Fertig, wenn
- Vorführung aus dem Plan klappt: Lehrerin baut einen Lückentext und testet ihn als Kind (Ticket 10).
- Erste Nennung eines Tiers kann keine Lücke werden (Meldung wie in `lueckeAn`).
- Nach Text-Änderungen werden ungültige Lücken markiert statt still gelöscht.

## Comments

**2026-12-04 (Claude):** Umgesetzt (zusammen mit 09).
- Ablauf: Paket → „+ Neue Aufgabe“ → Lückentext → Text schreiben → Wörter antippen. Speichert automatisch.
  Aufgaben in der Paketliste per Tipp auf den Namen öffnen.
- Erste Nennung ist sichtbar gesperrt (gepunktet grau); Antippen zeigt die Meldung aus `lueckeAn`.
- „oder: …“ wechselt die zweite Auswahl. Werkzeuge: alle er/sie/es zu Lücken, alle entfernen.
- Text ändern: Lücken wandern mit (`verschiebeBereiche` in `js/kern/editor.js`). Passt eine nicht mehr,
  steht sie als „⚠ Lücke bei … passt nicht mehr zum Text“ mit „Entfernen“ unter den Wörtern.
- Hinweise aus `textanalyse.js` (Mädchen, Mehrzahl, ihm/ihn, passt nicht …) live unter dem Editor.
- E2E: `tests/e2e/editor.spec.js` – Lehrerin baut den Lückentext, Kind spielt ihn. „Als Kind testen“ direkt
  aus dem Editor kommt mit 10; bis dahin über „Für Kinder aktiv“.
