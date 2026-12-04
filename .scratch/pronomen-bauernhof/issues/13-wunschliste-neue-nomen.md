# Wunschliste: neue Tiere und Gegenstände (Lehrkraft trägt ein, Claude baut)

Status: ready-for-agent
Teil von: 02 (Lehrkraft-Bereich) – wartet aber **nicht** auf die PIN-Sperre (06)

Die Lehrerin möchte im Lehrkraft-Bereich Wünsche für neue Nomen eintragen: ein neues **Tier**
(z. B. „die Ziege“) oder einen neuen **Gegenstand** (z. B. „der Eimer“). Die App kann diese Wünsche
nicht selbst umsetzen – jedes Tier und jeder Gegenstand braucht eine eigene Zeichnung und einen
geprüften Artikel. Deshalb sammelt die App die Wünsche nur und gibt sie weiter. Abgearbeitet werden
sie später von einem Claude-Agenten in einer **manuell angestoßenen Session**
(„Arbeite die Wunschliste ab“).

## Heute
- Tiere sind fest eingebaute SVGs in `js/ui/svg/tiere.js` (`KOPF`, `KOERPERFARBE`, `tierGanz`),
  heute 10 Stück. Name, Artikel und Laut stehen in `TIER_INFO` (`js/ui/feste.js`).
  Farbregel: Blau/Rot/Grün nur an Grammatik-Elementen, nie an Tieren/Gegenständen (`design/index.html`).
- „Mein Bauernhof“: feste Einzugsreihenfolge `TIER_REIHENFOLGE` (`js/kern/belohnung.js`) und feste
  Plätze `PLAETZE` (`js/screens/kind/bauernhof.js`, 9 Tiere + Goldhuhn).
- Gegenstände gibt es noch nicht. `nomenBild()` kennt nur `quelle: "tier"` und `"emoji"`.
- Alles liegt nur auf dem iPad (IndexedDB, `js/speicher/`). Es gibt keinen Server – ein Wunsch kommt
  nicht von allein ins Repo.
- Lehrkraft-Bereich ist noch der Platzhalter `js/screens/lehrkraft/platzhalter.js`.

## Teil A – Wünsche eintragen (App, jetzt im Platzhalter)
Neuer Abschnitt „Wunschliste“ im heutigen Lehrkraft-Bereich (nicht auf 06 warten; zieht später mit
in den richtigen M2-Bereich um).
- Formular: **Art** (Tier / Gegenstand), **Wort** mit **Artikel** (der/die/das), optional
  **Notiz** (z. B. „braun mit Hörnern“, „für die Geschichte im Mai“).
- Liste der Wünsche mit Status *offen* / *weitergegeben* / *umgesetzt*. *Umgesetzt* erkennt die App
  selbst beim Öffnen (Wort ist jetzt als Tier oder Gegenstand eingebaut). Löschen mit Bestätigung im
  eigenen Dialog.
- Prüfungen: Wort nicht leer, Artikel gewählt, kein Duplikat, Hinweis wenn es das Tier/den
  Gegenstand schon gibt.
- Speicher: neuer IndexedDB-Store `wuensche` (DB-Version +1, Migration beachten).

### Weitergeben – mehrere Wege nebeneinander
Die Lehrerin wählt, was für sie passt. Alle Wege erzeugen denselben Text (nur offene Wünsche):

```
Wunschliste Pronomen-App (3 offen)
- Tier: die Ziege – braun mit Hörnern
- Tier: der Hahn
- Gegenstand: der Eimer
```

1. **Kopieren** – Text in die Zwischenablage, dann in eine neue Claude-Session einfügen.
   Funktioniert immer, ohne Konto.
2. **Teilen** (iPad/iPhone) – `navigator.share` öffnet das Teilen-Menü (Notizen, Nachrichten,
   AirDrop, Mail an sich selbst …). Knopf nur zeigen, wenn `navigator.share` vorhanden ist.
3. **Per E-Mail** – `mailto:`-Link mit Betreff „Wunschliste Pronomen-App“ und dem Text im Inhalt.
   Empfänger leer lassen (keine Adresse im Code).
4. **Als GitHub-Issue** – Link auf `https://github.com/pupi-93/pronomen/issues/new` mit vorbefülltem
   `title`, `body` und `labels=wunschliste`. Braucht ein GitHub-Konto mit Zugriff aufs Repo; der
   Knopf erklärt das in einem Satz. URL-Länge begrenzen (bei sehr langen Listen auf Kopieren verweisen).

Nach einem der Wege fragt die App „Als weitergegeben markieren?“ → Status *weitergegeben*.

## Teil B – Wünsche abarbeiten (Agent-Ablauf)
Datei `docs/agents/wunschliste.md` mit der Anleitung für die Agenten-Session:
1. **Wünsche einsammeln:** aus der Nachricht der Lehrerin (Weg 1–3) **und** aus offenen GitHub-Issues
   mit Label `wunschliste` (Weg 4, `gh api repos/pupi-93/pronomen/issues?labels=wunschliste`).
   Jeden Wunsch in `.scratch/wunschliste/wuensche.md` festhalten (Status offen/umgesetzt/abgelehnt
   + Grund).
2. **Artikel prüfen** (Duden-Genus). Bei Abweichung nicht still korrigieren, sondern nachfragen.
3. **Tier:**
   - neue Funktion in `KOPF` + `KOERPERFARBE`, Sonderformen in `tierGanz` (Vogel, Schwanz) wenn nötig;
   - Eintrag in `TIER_INFO` (Wort, Artikel, Laut);
   - **zieht auf „Mein Bauernhof“ ein:** hinten an `TIER_REIHENFOLGE` anhängen und einen Platz in
     `PLAETZE` vergeben. Der Hof hat heute genau 9 Plätze – beim ersten neuen Tier das Layout
     erweitern (z. B. weitere Reihe oder kleinere Tiere), so dass auch iPhone quer/hoch passt.
     Bestehende Kinder-Fortschritte dürfen nicht verloren gehen (eingezogene Tiere bleiben).
4. **Gegenstand – Zeichnung im selben Stil wie die Tiere:**
   - neue Datei `js/ui/svg/gegenstaende.js`, gleicher Aufbau wie `tiere.js` (flach, dicke weiche
     Kontur `K` aus `tiere.js`, warme Farben, Farbregel, viewBox 0 0 120 120);
   - `BEKANNTE_GEGENSTAENDE` exportieren, `gegenstandBild(name)`;
   - `nomenBild()` um `bild: { quelle: "gegenstand", wert: "eimer" }` erweitern
     (und Erkennung über das Wort, wie bei Tieren); `validiere()` in `js/kern/paket.js` muss die neue
     Quelle akzeptieren;
   - Verzeichnis so anlegen, dass der spätere Editor (09) Tiere und Gegenstände zur Auswahl anbieten kann.
5. Wort im Beispielpaket nur ergänzen, wenn die Lehrerin das wünscht.
6. Tests (`tests/unit`): neues Tier/Gegenstand rendert, `tierSchluessel()` erkennt das Tier,
   `naechstesTier()` liefert es nach den alten Tieren. Screenshot jeder neuen Zeichnung (einzeln und
   auf dem Hof) zur Abnahme schicken – erst nach „passt“ committen.
7. `sw.js` VERSION +1, committen, PR. Erledigte GitHub-Issues mit Verweis auf den PR schließen,
   `wuensche.md` aktualisieren.

## Fertig, wenn
- Die Lehrerin kann im heutigen Lehrkraft-Bereich Tier- und Gegenstand-Wünsche eintragen, sehen und
  löschen; die Liste überlebt Neuladen und Offline-Betrieb.
- Alle vier Wege (Kopieren, Teilen wenn verfügbar, E-Mail, GitHub-Issue) liefern den Text oben.
- Ein Wunsch, der inzwischen eingebaut ist, zeigt „umgesetzt“.
- `nomenBild()` kann Gegenstände; mindestens ein Beispiel-Gegenstand (z. B. „der Eimer“) ist im
  Tier-Stil gezeichnet, damit Teil B ein Vorbild hat.
- Der Bauernhof hat Platz für zusätzliche Tiere; neue Tiere ziehen nach den bisherigen ein.
- `docs/agents/wunschliste.md` existiert; eine Probe mit „die Ziege“ baut das Tier nach der
  Anleitung ein und es zieht auf dem Hof ein.
- E2E-Test: Wunsch eintragen → Liste → Kopieren (Inhalt der Zwischenablage geprüft) → Links für
  E-Mail und GitHub haben den richtigen Inhalt.

## Comments

**2026-12-04 – Rückfragen beantwortet**
1. Weg ins Repo: mehrere Alternativen anbieten → Kopieren, Teilen, E-Mail und GitHub-Issue nebeneinander.
2. Gegenstände: eigene Zeichnungen im selben Stil wie die Tiere (keine Emojis).
3. Neue Tiere ziehen auch auf „Mein Bauernhof“ ein.
4. Jetzt umsetzen, im heutigen Platzhalter – nicht auf die PIN-Sperre (06) warten.
