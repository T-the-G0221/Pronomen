# M2.4 – Editoren für die übrigen Aufgabentypen + Bilder

Status: ready-for-agent
Teil von: 02
Blocked by: 08

Je ein einfaches Formular für: Sortieren, Hör-Sätze, Stellvertreter, Fehlerdetektiv, Rätsel, Rätsel-Werkstatt.
Bilder: eingebaute SVG-Tiere, feste Emoji-Auswahl (~40, ohne blaue/rote/grüne Emojis, siehe Spec),
eigenes Foto (auf max. 512 px verkleinert, im Store `bilder`).

## Fertig, wenn
- Jeder Editor nutzt `pruefeAufgabe` aus `js/kern/paket.js` für Live-Meldungen.
- Eigene Fotos erscheinen in den Kinder-Screens (heute zeigt `nomenBild` für `quelle: "eigen"` ein ❓).
- Unit-Tests für neue Validierungen.
