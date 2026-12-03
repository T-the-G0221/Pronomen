# Spec: Lern-Web-App „Pronomen-Bauernhof“ (Klasse 2)

Status: ready-for-agent
Phase: 2 – Technischer Plan (wartet auf Freigabe), siehe `technischer-plan.md`

## Entscheidungen (Stand 2026-12-02)

- **Designkonzept freigegeben** (`design/index.html` + 4 Mockups).
- **Maskottchen**: Vogelscheuche „der Stellvertreter“ (→ er) – freigegeben.
- **Hahn entfällt**: sieht dem goldenen Huhn (Stempel-Belohnung) zu ähnlich. Ersatz für
  Nomenliste, Rätsel und Fehlerdetektiv: siehe technischer Plan, Abschnitt 8.
- **Ton**: Für Vorlesen bleibt vorerst die Sprachausgabe des Geräts (Qualität mäßig, aber
  ausreichend). Ordentliche Aufnahmen = späteres Feature. Wichtig: Eine ganze Klasse nutzt
  die App gleichzeitig → Lautstärke ist ein echtes Problem (Effekttöne zurückhaltend,
  Kopfhörer-Empfehlung).
- **Emojis im Editor**: feste, geprüfte Auswahl (~40) ohne blaue/rote/grüne Emojis.
- **Technischer Plan freigegeben** (2026-12-02) mit folgenden Antworten:
  - Hase ersetzt den Hahn (Nomen, Rätsel, Fehlerdetektiv – siehe Plan Abschnitt 8).
  - Jedes Kind hat sein eigenes iPad → keine Profile.
  - **Vorerst keine QR-Codes.** Verteilen nur per Datei (AirDrop/Dateien). „Neue Aufgaben
    holen“ öffnet die Dateiauswahl. QR (inkl. Scanner) ist zurückgestellt.
  - Hosting noch offen.
  - Node.js LTS auf dem Entwicklungsrechner installiert.
  - **Lob**: wird nur gesprochen, wenn „Lob vorlesen“ eingeschaltet ist; sonst ein kurzer,
    belohnender Ton. Ruhiger Modus schaltet die Töne ab.
  - Stellvertreter-Profi: strenge Regel (jede weitere Nennung → Pronomen) als Vorgabe;
    die Rückfrage dazu ist noch offen.

Original-Auftrag, unverändert übernommen. Wo die Entscheidungen oben abweichen, gelten die Entscheidungen.

---

Du baust eine Lern-Web-App für eine 2. Grundschulklasse zum Thema Personalpronomen
(er/sie/es im Nominativ Singular). Sie wird in einer Lehrprobe (Revision) auf
Schüler-iPads eingesetzt. Die Kinder lesen sehr unterschiedlich gut (manche sehr
langsam, manche über 100 Wörter/Minute). Darum gibt es drei Stufen am GLEICHEN
Inhalt plus Rätsel und Schreibaufgaben.

Die App hat zwei Bereiche:
- **Kinder-Bereich**: spielerisch, mit Belohnungen, ohne Lesezwang bedienbar.
- **Lehrkraft-Bereich** (PIN-geschützt): mitgelieferte Beispielaufgaben, eigene
  Aufgaben erstellen, Aufgaben an die Kinder-iPads verteilen, Freitexte kontrollieren.

Du arbeitest gleichzeitig als Entwickler:in und als erfahrene:r UX/UI-Designer:in
für Lern-Apps für Kinder von 6–8 Jahren. Die Kinder sollen Spaß haben, aber beim
Lernstoff bleiben. Jede Belohnung und Animation soll den Lerninhalt wiederholen,
nicht davon ablenken. Der Lehrkraft-Bereich muss für eine Lehrerin ohne
Technikkenntnisse sofort verständlich sein (sie arbeitet sonst mit Stift und Papier).

## 1. Arbeitsweise (Stopps einhalten)

1. **Designkonzept → STOPP, warte auf Freigabe**
   - Stil-Beschreibung (Formen, Farbpalette mit Hex-Werten, Typografie)
   - Maskottchen „Stellvertreter“: Aussehen + 5 Zustände (neutral, freut sich,
     denkt nach, feiert, erklärt)
   - Belohnungssystem als kurze Übersicht
   - 4 klickbare HTML-Mockups: Startbildschirm, Stufe 1 (Pronomen-Häuser),
     „Mein Bauernhof“, Lehrkraft-Editor „Lückentext erstellen“
2. **Technischer Plan → STOPP, warte auf Freigabe**
   - Dateistruktur, Datenmodell, Screens, Speicherkonzept, offene Fragen
3. **Umsetzung in Meilensteinen**, nach jedem Meilenstein lauffähig und kurz vorführbar:
   - M1: Kinder-Bereich mit Beispielpaket (alle Aufgabentypen außer Freitext)
   - M2: Lehrkraft-Bereich: Pakete verwalten + Editor für alle Aufgabentypen
   - M3: Freitext-Aufgaben + Kontrolle durch die Lehrkraft
   - M4: Aufgaben verteilen (QR/Datei), Backup
   - M5 (optional, erst nach Rücksprache): Abgabe von Freitexten per QR an das Lehrkraft-Gerät

## 2. Grundprinzip der Prüfung (verbindlich)

- **Keine KI, nirgends.** Keine KI-APIs, keine Sprachmodelle.
- **Alles, was eine Software eindeutig prüfen kann, prüft die Software – sofort**,
  mit unmittelbarer Rückmeldung an das Kind (Zuordnen, Auswahl, Lücken, Fehler
  finden, Rätsel lösen, Pronomen in der Rätsel-Werkstatt, Regel „erste Nennung bleibt“).
- **Freitexte kontrolliert die Lehrerin.** Die Software macht vorher nur
  eindeutige Vorprüfungen und zeigt sie dem Kind sofort als freundliche
  Checkliste (siehe 7.8). Diese Vorprüfungen sind Hinweise, kein Urteil.
  Rechtschreibung wird NICHT automatisch bewertet.

## 3. Technische Rahmenbedingungen

- Rein statisch: HTML + CSS + Vanilla-JavaScript (ES-Module), kein Framework,
  kein Build-Schritt, **kein Backend, kein Server-Speicher**.
- **Keine externen Requests**: keine CDNs, keine Google Fonts, kein Tracking.
  Alle Assets lokal. Keine personenbezogenen Daten (keine Namen nötig; optional
  nur ein Vorname/Spitzname, der das Gerät nie verlässt).
- Erlaubte Bibliotheken, lokal in /vendor mit Lizenzdatei: lz-string (MIT),
  ein QR-Generator (MIT), jsQR (Apache-2.0) zum Scannen, optional canvas-confetti (ISC). Sonst nichts.
- PWA: manifest.json + Service Worker (cache-first). Nach dem ersten Laden
  komplett offline lauffähig, installierbar über „Zum Home-Bildschirm“.
- Zielgerät: iPad mit aktuellem iPadOS-Safari, Hoch- und Querformat. Der
  Lehrkraft-Bereich muss zusätzlich am Laptop-Browser gut bedienbar sein.
- **Speicher**: IndexedDB (kleiner eigener Wrapper), beim Start
  `navigator.storage.persist()` anfragen. Alle Zugriffe fehlertolerant
  (try/catch); ohne Speicher läuft die App mit dem Beispielpaket weiter.
- **iOS-Besonderheit**: Die installierte Home-Bildschirm-App hat einen anderen
  Speicher als ein Safari-Tab, und Links öffnen sich in Safari, nicht in der
  installierten App. Darum: Import von Aufgaben IMMER innerhalb der App
  (eingebauter QR-Scanner / Datei-Import), nie über das Öffnen eines Links.
  Hinweis dazu prominent in README und im Lehrkraft-Bereich.
- Touch: Pointer Events für Drag & Drop, NICHT die HTML5-Drag-and-Drop-API.
  Jede Zieh-Aufgabe zusätzlich per Antippen lösbar (Karte antippen → Ziel antippen).
- iOS-Störungen verhindern: Doppeltipp-Zoom, Textauswahl (außer in Eingabefeldern),
  Long-Press-Menüs, Pull-to-Refresh.
- Vorlesen: Web Speech API (speechSynthesis, de-DE, deutsche Stimme bevorzugen,
  rate ca. 0.85), nur nach Nutzer-Tipp. Hat ein Inhalt eine eigene Audio-Aufnahme,
  hat diese Vorrang.

## 4. Datenmodell

- **Aufgabenpaket**: `{ schemaVersion, id, titel, erstelltAm, aufgaben[] }`
- **Aufgabe**: `{ id, typ, stufe (1|2|3|alle), titel, anweisung, ...typspezifisch }`
- Aufgabentypen: `sortieren`, `hoersaetze`, `lueckentext`, `stellvertreter`,
  `fehlerdetektiv`, `raetsel`, `raetselWerkstatt`, `freitext`
- **Nomen**: `{ wort, artikel, bild, audio? }` – das Pronomen wird IMMER aus dem
  Artikel abgeleitet (der→er, die→sie, das→es), nie separat eingegeben.
- **Abgabe** (Freitext): `{ aufgabeId, text, vorpruefung, status
  (wartet|ok|nochmal), markierungen[], zeitstempel }`
- Validierung beim Laden und im Editor (siehe 8.3). Import älterer
  schemaVersion muss migriert oder sauber abgelehnt werden.

## 5. Beispielpaket „Bauernhof“ (fest eingebaut, schreibgeschützt)

Die Lehrerin kann es duplizieren und die Kopie bearbeiten.

**Nur Nominativ!** Keine Sätze mit ihm/ihn/ihr, kein „das Mädchen“, kein Plural.

Nomen: der Hund, der Hahn, der Esel, die Katze, die Kuh, die Ente, das Pferd,
das Schwein, das Schaf.

Langweilige Geschichte:
> Der Hund wohnt auf dem Bauernhof. Der Hund ist braun. Der Hund bellt laut.
> Die Katze liegt in der Sonne. Die Katze ist müde. Die Katze schnurrt.
> Das Pferd steht im Stall. Das Pferd ist groß. Das Pferd frisst Heu.

Rätsel:
- „Er hat einen roten Kamm. Er kräht am Morgen.“ → der Hahn
- „Sie gibt Milch. Sie macht Muh.“ → die Kuh
- „Es ist rosa. Es wälzt sich im Schlamm.“ → das Schwein
- „Sie schwimmt im Teich. Sie macht Quak.“ → die Ente
- „Es hat dicke Wolle. Es macht Mäh.“ → das Schaf

Fehlerdetektiv (falsche Pronomen markiert in Klammern = richtig):
> Der Hahn steht auf dem Mist. Sie (Er) kräht laut. Die Ente schwimmt im Teich.
> Es (Sie) macht Quak. Die Kuh steht auf der Weide. Sie gibt Milch.
> Das Schaf frisst Gras. Er (Es) ist weiß.

Freitext-Beispiel: „Wähle ein Tier vom Bauernhof. Schreibe 3 Sätze über das Tier.
Benutze er, sie oder es.“ Satzanfänge als Hilfe: „Mein Tier ist …“, „… hat …“, „… kann …“.

## 6. Kinder-Bereich – Start

Großer Titel, Maskottchen, Auswahl: ⭐ / ⭐⭐ / ⭐⭐⭐ / „Rätsel“ / „Schreiben“,
Scheunen-Symbol für „Mein Bauernhof“. Das aktive Aufgabenpaket bestimmt die
Inhalte. Kinder können die Stufe jederzeit wechseln. Kleiner Button
„Neue Aufgaben holen“ (öffnet QR-Scanner, siehe 8.5).

## 7. Kinder-Bereich – Aufgabentypen

### 7.1 ⭐ Sortieren – Pronomen-Häuser (automatisch geprüft)
Drei farbige Häuser „er“, „sie“, „es“. Bildkarten (Bild + farbiger Artikel +
Nomen + Vorlese-Taste) ins richtige Haus ziehen oder tippen.

### 7.2 ⭐ Hör-Sätze (automatisch geprüft)
Die App liest einen Satz vor („Der Hund bellt.“), das Kind tippt den passenden
Pronomen-Button (er/sie/es, farbig + Symbol).

### 7.3 ⭐⭐ Lückentext (automatisch geprüft)
Erste Nennung jedes Nomens bleibt, danach Lücken. Pro Lücke 2 große Buttons
(richtig + ein falsches Pronomen). Vorlese-Taste pro Satz, Schalter
„Farbhilfe an/aus“. Am Ende: ganze Geschichte mit farbigen Pronomen + Vorlesen.

### 7.4 ⭐⭐⭐ Stellvertreter-Profi (automatisch geprüft)
Langweilige Geschichte. Jede markierte Nomen-Gruppe ist antippbar → „bleibt“
oder „er/sie/es“. Regel: Erste Nennung pro Nomen muss bleiben; wird sie ersetzt,
Hinweis: „Woher wissen wir dann, wer gemeint ist?“. Am Ende Vorher/Nachher + Vorlesen.

### 7.5 ⭐⭐⭐ Fehlerdetektiv (automatisch geprüft)
Falsches Pronomen antippen → richtiges auswählen. Antippen eines richtigen
Wortes: freundlicher Hinweis „Das passt schon!“.

### 7.6 Rätsel (automatisch geprüft)
Rätsel wird angezeigt und vorgelesen, Kind tippt eines von 4 Bildern.

### 7.7 ⭐⭐⭐ Rätsel-Werkstatt (teils automatisch, teils Lehrkraft)
Kind wählt geheim ein Tier, baut 2–3 Sätze: Pronomen-Auswahl + Satzanfang
(„… hat …“, „… kann …“, „… macht …“) + freies Ende. **Das Pronomen wird sofort
automatisch geprüft** (passt es zum geheimen Tier?). Die freien Enden gehen als
Freitext an die Lehrerin. Danach „Vorlesen“ und ein Partnerkind rät auf demselben
iPad aus 4 Bildern.

### 7.8 Schreiben – Freitext (Lehrkraft kontrolliert)
- Anzeige: Bild/Thema, Arbeitsauftrag (vorlesbar), optionale Satzanfänge als antippbare Bausteine.
- Kind schreibt im Textfeld. Taste „Vorlesen lassen“ liest den eigenen Text vor
  (Selbstkontrolle durch Hören).
- **Sofortige Vorprüfung** als freundliche Checkliste mit Häkchen, live beim
  Schreiben, ohne rote Fehler:
  - ✔ Ich habe er, sie oder es benutzt
  - ✔ Meine Sätze fangen groß an
  - ✔ Meine Sätze enden mit einem Punkt (. ! ?)
  - ✔ Ich habe mindestens N Sätze geschrieben (N von der Lehrkraft gesetzt)
- Button „Abgeben“ → Status „Die Lehrerin schaut es sich an“ (Maskottchen wartet).
  Das Kind wird direkt zur nächsten automatisch geprüften Aufgabe geführt.
- Nach Kontrolle: bei „ok“ Lehrerin-Stempel-Animation + Belohnung; bei „nochmal“
  sieht das Kind die von der Lehrerin markierten Wörter gelb hinterlegt, kann
  überarbeiten und erneut abgeben.

## 8. Lehrkraft-Bereich

### 8.1 Zugang
Unauffälliges Schloss-Symbol + 4-stellige PIN (beim ersten Öffnen festlegen,
zurücksetzbar durch Löschen der App-Daten). README: PIN ist nur Kinder-Sperre,
keine echte Sicherheit. Auf jedem abgegebenen Freitext Button „Lehrerin prüft“
→ PIN → direkt diese Abgabe öffnen.

### 8.2 Pakete verwalten
Liste der Pakete (Beispielpaket schreibgeschützt), Neu, Duplizieren, Umbenennen,
Löschen (mit Bestätigung), „Für Kinder aktiv setzen“. Aufgaben im Paket per
Ziehen sortieren, Stufe zuweisen, ein-/ausblenden.

### 8.3 Editor – einfache Formulare je Aufgabentyp
Grundsatz: Die Lehrerin tippt nur natürlichen Text und tippt dann auf Wörter. Keine Sonderzeichen-Syntax.
- **Sortieren / Hör-Sätze**: Nomen mit Artikel eingeben („die Ente“) → Pronomen
  automatisch abgeleitet und farbig angezeigt. Bild aus Bibliothek (eingebaute
  SVG-Tiere + Emoji-Auswahl) oder eigenes Foto/Bild (auf max. 512 px verkleinert).
- **Lückentext**: Text schreiben → auf Wörter tippen, die Lücken werden. Die App
  erzeugt die falsche Auswahlmöglichkeit automatisch.
- **Stellvertreter-Profi**: Text schreiben → App schlägt Nomen-Gruppen vor
  (Artikel + großgeschriebenes Wort), Lehrerin bestätigt/korrigiert per Tippen.
- **Fehlerdetektiv**: korrekten Text schreiben → auf Pronomen tippen, die falsch
  dargestellt werden sollen; App wählt das falsche Pronomen (änderbar).
- **Rätsel**: Lösung (Nomen) wählen, Rätselsätze schreiben.
- **Freitext**: Arbeitsauftrag, Bild, optionale Satzanfänge, Mindestanzahl Sätze.
- **Validierung live, verständlich formuliert**:
  - Artikel fehlt oder unbekannt → Hinweis
  - Pronomen im Text passt nicht zum vorher genannten Nomen → Hinweis
  - Text enthält ihm/ihn/ihr/ihnen → „Das ist nicht Nominativ – absichtlich?“
  - „das Mädchen“ oder Pluralformen → Hinweis auf Stolperfalle
- **Vorschau „Als Kind testen“** für jede Aufgabe, ohne Fortschritt zu speichern.

### 8.4 Freitexte kontrollieren
- Liste „Zum Prüfen (n)“ auf diesem Gerät.
- Abgabe öffnen: Text groß, Vorprüfungs-Ergebnis daneben. Wörter antippen →
  gelb markieren. Zwei große Buttons: „✓ Super gemacht“ (Stempel) und „↺ Schau nochmal“.
- Optional (M3+): kurze Sprachnachricht aufnehmen (MediaRecorder).

### 8.5 Aufgaben verteilen (ohne Server)
- **QR-Code**: Paket mit lz-string komprimiert als QR-Code (groß, beamertauglich).
  Kinder-iPads: „Neue Aufgaben holen“ → Kamera-Scanner (getUserMedia + jsQR) →
  Import. Editor zeigt, ob das Paket in einen QR-Code passt. Eigene Bilder werden
  NICHT per QR übertragen (nur Bibliothek/Emoji) – Hinweis anzeigen.
- **Datei**: Export als .json (inkl. eigener Bilder als komprimiertes Base64) über
  das iOS-Teilen-Menü; Import über Dateiauswahl in der App.
- **Backup**: „Alles sichern“ / „Sicherung laden“ (Pakete + Abgaben).

## 9. Gestaltung & UX

- Warm, freundlich, flach illustriert, runde Formen, dicke weiche Konturen.
  Bauernhof-Welt als Thema. Alle Grafiken als eigene SVGs.
- **FARBREGEL**: Blau, Rot und Grün exklusiv für die Grammatik (der/er = blau,
  die/sie = rot, das/es = grün; zentral konfigurierbar). Zusätzlich Symbol
  (▲ ● ■) für Farbsehschwäche. Deko/UI: eigene Palette (Creme, Sonnengelb, Orange,
  Holzbraun, sanftes Violett). Kein blauer Himmel, keine grünen Wiesen in Grammatik-Nähe.
- Touch-Ziele mind. 64 px, Schrift mind. 24 px (Andika, lokal), wenig Text,
  viel Bild, pro Screen genau eine Hauptaktion.
- Lehrkraft-Bereich: ruhiger, sachlicher Stil, klare Beschriftungen, keine IT-Begriffe.

### Maskottchen „Stellvertreter“
- Begleitet jeden Kinder-Screen, blinzelt im Leerlauf, reagiert auf Antworten.
- Erklärt jede Aufgabe beim ersten Öffnen per Vorlesen + animierter Zeige-Hand-Demo.
  Über „?“ wiederholbar. Kinder, die kaum lesen, verstehen jede Aufgabe allein durch die Demo.
- Nach ca. 20 s Inaktivität: sanfter Hinweis (zeigt auf die Vorlese-Taste).

## 10. Belohnungssystem

1. **Mikro – jede richtige Antwort** (max. 0,8 s, nicht blockierend):
   Sortieren: Karte fliegt ins Haus, Haus hüpft, Tier schaut aus dem Fenster,
   Tiergeräusch, Pronomen leuchtet. Andere Typen: Wort ploppt farbig ein,
   Funkenregen in Pronomen-Farbe, Maskottchen nickt, abwechselnde Lob-Sätze.
2. **Meso – Aufgabe abgeschlossen**: Neues Tier zieht in „Mein Bauernhof“ ein
   (Sprechblase „Ich bin der Esel – also ER!“). Tiere antippbar → Geräusch + Satz.
3. **Makro – Stufe abgeschlossen** (max. 3 s, überspringbar): Hoffest, Tiere tanzen,
   Konfetti Gelb/Orange, Abzeichen „Pronomen-Profi ⭐⭐“.
4. **Lehrerin-Stempel** bei freigegebenem Freitext: großer Stempel + besonderes Tier (goldenes Huhn).

Regeln: Erfolg im 2. Versuch/mit Hinweis = gleiche Belohnung. Nach 2. Fehlversuch
Farb-Hinweis. Falsche Aufgaben kommen am Rundenende erneut. Belohnung pro gelöster
Aufgabe. Keine Geschwindigkeitspunkte, Timer, Ranglisten, Vergleiche, Strafen,
kein negativer Ton.

Ton & Bewegung: Töne kurz, weich, leise, globaler Ton-Schalter. Animationen nur
transform/opacity, 60 fps auf iPad 9. Gen., prefers-reduced-motion. Keine Vibration.

Ruhiger Modus (Lehrkraft-Bereich + `?ruhig=1`): Effekttöne aus (Vorlesen bleibt),
Makro-Feste 1 s, kein Konfetti. Gespeichert.

## 11. Qualität & Tests

- Unit-Tests (node --test): Artikel→Pronomen, Editor-Validierungen, Lückentext,
  „erste Nennung bleibt“, Fehlerdetektiv, Rätsel-Werkstatt, Freitext-Vorprüfungen,
  Paket-Export/Import (Roundtrip), QR-Roundtrip, Schema-Migration.
- E2E Playwright, WebKit, iPad-Profil (hoch + quer): jede Stufe durchspielen
  (Ziehen UND Antippen); Lehrerin erstellt Lückentext → Vorschau → Kind löst;
  Freitext-Kreislauf bis Stempel.
- Offline-Test; null externe Requests.

## 12. Lieferumfang

index.html, /css, /js, /img, /fonts, /audio, /vendor (mit Lizenzen),
beispielpaket.json, manifest.json, sw.js, /tests. README auf Deutsch für Lehrerin
(Start lokal `python3 -m http.server`, statisch hosten z. B. GitLab Pages; iPad
installieren + warum nur installierte App; Aufgaben erstellen/testen/verteilen;
Freitexte kontrollieren; Backup; Checkliste „Vortag der Revision“).

## 13. Abnahmekriterien

- Jede automatisch prüfbare Antwort: Rückmeldung < 200 ms.
- Kein KI-Aufruf, kein Server, null externe Requests; offline.
- Nicht lesendes Kind versteht jede Aufgabe allein durch Demo + Vorlesen.
- Jede Zieh-Aufgabe auch per Antippen lösbar.
- Lehrerin kann ohne Anleitung Lückentext erstellen, testen, per QR übertragen.
- Freitext-Kreislauf Abgabe → Markieren → Überarbeiten → Stempel funktioniert.
- Keine Mikro-Animation blockiert die nächste Eingabe.
- Blau/Rot/Grün nirgends außerhalb der Grammatik-Elemente.
- Beispielpaket ausschließlich Nominativ Singular.
