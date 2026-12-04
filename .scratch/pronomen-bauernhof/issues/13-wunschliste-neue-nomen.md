# Wunschliste: neue Tiere und Gegenstände (Lehrkraft trägt ein, Claude baut)

Status: needs-triage
Teil von: 02 (Lehrkraft-Bereich)

Die Lehrerin möchte im Lehrkraft-Bereich Wünsche für neue Nomen eintragen: ein neues **Tier**
(z. B. „die Ziege“) oder einen neuen **Gegenstand** (z. B. „der Eimer“). Die App kann diese Wünsche
nicht selbst umsetzen – ein Tier braucht eine eigene SVG-Illustration, ein Gegenstand ein Bild, beide
einen geprüften Artikel. Deshalb sammelt die App die Wünsche nur. Abgearbeitet werden sie später von
einem Claude-Agenten in einer **manuell angestoßenen Session** („Arbeite die Wunschliste ab“).

## Heute
- Tiere sind fest eingebaute SVGs in `js/ui/svg/tiere.js` (`KOPF`, `KOERPERFARBE`, `tierGanz`),
  heute 10 Stück. Farbregel: kein Blau/Rot/Grün an Tieren (`design/index.html`).
- Gegenstände gibt es noch nicht. `nomenBild()` kann aber schon `bild: { quelle: "emoji", wert: "🪣" }`.
- Alles liegt nur auf dem iPad (IndexedDB, `js/speicher/`). Es gibt keinen Server. Ein Wunsch kommt
  also nicht von allein ins Repo.
- Lehrkraft-Bereich ist noch der Platzhalter `js/screens/lehrkraft/platzhalter.js` (PIN kommt mit 06).

## Teil A – Wünsche eintragen (App)
Neuer Abschnitt „Wunschliste“ im Lehrkraft-Bereich:
- Formular: **Art** (Tier / Gegenstand), **Wort** mit **Artikel** (der/die/das), optional
  **Notiz** (z. B. „braun mit Hörnern“, „für die Geschichte im Mai“).
- Liste der eigenen Wünsche mit Status: *offen* / *umgesetzt* (umgesetzt = Wort ist jetzt in der App
  bekannt, wird beim Öffnen automatisch erkannt). Löschen mit Bestätigung im eigenen Dialog.
- Prüfungen: Wort nicht leer, Artikel gewählt, kein Duplikat, Hinweis wenn das Tier schon existiert
  (`BEKANNTE_TIERE`).
- Speicher: neuer IndexedDB-Store `wuensche` (oder Feld in den Einstellungen), Migration beachten.
- **Weitergeben:** Knopf „Wunschliste kopieren“ → legt einen fertigen Text in die Zwischenablage
  (auf dem iPad zusätzlich Teilen-Menü über `navigator.share`), z. B.:

  ```
  Wunschliste Pronomen-App (3 offen)
  - Tier: die Ziege – braun mit Hörnern
  - Tier: der Hahn
  - Gegenstand: der Eimer
  ```
  Diesen Text fügt die Lehrerin in eine neue Claude-Session ein.

## Teil B – Wünsche abarbeiten (Agent-Ablauf)
Datei `docs/agents/wunschliste.md` mit der Anleitung für die Agenten-Session:
1. Wünsche aus der Nachricht der Lehrerin übernehmen und je Wunsch als Eintrag in
   `.scratch/wunschliste/wuensche.md` festhalten (Status offen/umgesetzt/abgelehnt + Grund).
2. **Artikel prüfen** (Duden-Genus). Bei Abweichung nicht still korrigieren, sondern nachfragen.
3. **Tier:** neue Funktion in `KOPF` + Eintrag in `KOERPERFARBE` (Stil wie die vorhandenen: flach,
   dicke Kontur `K`, gleiche Augen/Bäckchen-Helfer, Farbregel). Sonderformen in `tierGanz`
   (Vogel, Schwanz) wenn nötig. Optional Tiergeräusch, falls die App welche hat.
4. **Gegenstand:** zuerst Emoji (keines in Blau/Rot/Grün dominiert? sonst eigenes SVG), dazu ein
   Verzeichnis eingebauter Gegenstände, damit der spätere Editor (09) sie anbieten kann.
5. Wort im Beispielpaket nur ergänzen, wenn die Lehrerin das wünscht.
6. Unit-Test (`tests/unit`): neues Tier rendert, `tierSchluessel()` erkennt es.
   Screenshot der neuen Figur zur Abnahme schicken.
7. `sw.js` VERSION +1, committen, PR.

## Fertig, wenn
- Die Lehrerin kann im Lehrkraft-Bereich Tier- und Gegenstand-Wünsche eintragen, sehen und löschen;
  die Liste überlebt Neuladen und Offline-Betrieb.
- „Wunschliste kopieren“ liefert den Text oben (nur offene Wünsche).
- Ein Wunsch, dessen Tier inzwischen eingebaut ist, zeigt „umgesetzt“.
- `docs/agents/wunschliste.md` existiert; eine Probe-Session mit einem Beispielwunsch (z. B. „die Ziege“)
  baut das Tier nach der Anleitung ein.
- E2E-Test: Wunsch eintragen → Liste → kopieren (Zwischenablage-Inhalt geprüft).

## Offene Fragen
1. **Weg ins Repo:** Reicht Kopieren + Einfügen in eine neue Claude-Session? Alternative wäre ein
   vorbefüllter Link „GitHub-Issue anlegen“ – braucht aber ein GitHub-Konto der Lehrerin.
   (Vorschlag: Kopieren/Teilen.)
2. **Gegenstände:** Reichen Emojis, oder sollen Gegenstände wie die Tiere eigene Zeichnungen bekommen?
3. Sollen neue Tiere automatisch auch auf „Mein Bauernhof“ als Belohnung einziehen können?
4. Soll Teil A auf die PIN-Sperre (06) warten oder schon in den Platzhalter?

## Comments
