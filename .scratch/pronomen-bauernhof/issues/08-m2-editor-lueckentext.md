# M2.3 – Editor Lückentext (erster Editor, Vorführ-Ziel von M2)

Status: ready-for-agent
Teil von: 02
Blocked by: 07

Lehrerin schreibt einen Text mit Pronomen und tippt Wörter an, die Lücken werden.
Nutzt die vorhandene Logik in `js/kern/lueckentext.js` (`lueckeAn`, `moeglicheLuecken`, `baueLueckentext`)
und die Hinweise aus `js/kern/textanalyse.js` (Mehrzahl, „Mädchen“, Artikel fehlt …) live unter dem Text.

## Fertig, wenn
- Vorführung aus dem Plan klappt: Lehrerin baut einen Lückentext und testet ihn als Kind (Ticket 10).
- Erste Nennung eines Tiers kann keine Lücke werden (Meldung wie in `lueckeAn`).
- Nach Text-Änderungen werden ungültige Lücken markiert statt still gelöscht.
