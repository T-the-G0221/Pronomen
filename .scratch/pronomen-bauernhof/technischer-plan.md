# Technischer Plan – Pronomen-Bauernhof

Status: wartet auf Freigabe
Bezug: `spec.md` (inkl. Entscheidungen), Designkonzept `design/index.html`

---

## 1. Grundarchitektur

- **Eine Seite** (`index.html`) als App-Shell, Navigation per Hash-Router (`#/start`,
  `#/stufe/2`, `#/hof`, `#/lehrkraft/pakete` …). Grund: eine einzige Start-URL ist für
  PWA/Offline auf iOS am robustesten. Kein Neuladen zwischen Screens.
- **ES-Module ohne Build**. Strikte Trennung:
  - `js/kern/` – reine Logik ohne DOM (Grammatik, Textanalyse, Prüfregeln, Paket-Schema,
    QR-Kodierung, Rundenlogik). Läuft unverändert im Browser **und** in `node --test`.
  - `js/ui/`, `js/screens/` – alles mit DOM.
  - `js/speicher/` – IndexedDB-Wrapper mit Fallback.
- **Bibliotheken** (lokal in `/vendor`, je mit Lizenzdatei, als klassische `<script>`-Tags,
  die ein Global setzen; `js/kern/` greift nur über einen kleinen Adapter darauf zu, damit
  die Tests sie per `createRequire` laden können):
  - `lz-string` 1.5.0 (MIT) – Kompression
  - `qrcode-generator` 1.4.4 von Kazuhiko Arase (MIT) – QR erzeugen (Byte-Modus)
  - `jsQR` 1.4.0 (Apache-2.0) – QR scannen
  - **kein** canvas-confetti: das eigene Konfetti aus dem Mockup (15 Zeilen, nur
    transform/opacity) reicht und spart eine Abhängigkeit.
- **Keine externen Requests**: Ein Unit-Test durchsucht alle Dateien nach `http://`/`https://`
  in `src`/`href`/`fetch`/`import` (Ausnahme: Lizenztexte, README).

## 2. Dateistruktur

```
index.html                 App-Shell (lädt css, vendor, js/main.js)
manifest.json              Name, Icons, display: standalone, Hintergrund Creme
sw.js                      Service Worker: Precache-Liste + cache-first
beispielpaket.json         Beispielpaket „Bauernhof“ (schreibgeschützt)
README.md                  für die Lehrerin (Deutsch, ohne Fachbegriffe)
css/
  tokens.css               Farben (Grammatik zentral: --er/--sie/--es), Schrift, Maße
  basis.css                iOS-Schutz, Knöpfe, Blasen, Overlays
  kind.css                 Kinder-Screens
  lehrkraft.css            Lehrkraft-Bereich (ruhig)
  animation.css            Keyframes, prefers-reduced-motion
js/
  main.js                  Start: Einstellungen laden, storage.persist(), SW registrieren, Router
  router.js
  kern/
    grammatik.js           Artikel→Pronomen, „die Ente“ zerlegen, Großschreibung, Farben/Symbole
    textanalyse.js         Tokenizer, Nomen-Gruppen (Artikel + Großwort am Satzanfang),
                           Pronomen-Bezug, Editor-Hinweise (Nominativ, Mädchen, Mehrzahl …)
    lueckentext.js         Lücken anlegen/prüfen, falsche Auswahl vorschlagen
    stellvertreter.js      Regel „erste Nennung bleibt“
    fehlerdetektiv.js
    raetsel.js             Auswahl der 3 Ablenker
    raetselWerkstatt.js    Pronomen passt zum geheimen Tier?
    vorpruefung.js         Freitext-Checkliste
    runde.js               Reihenfolge, Fehlversuche, Farb-Hinweis, Wiederholung am Ende
    belohnung.js           welches Tier zieht als Nächstes ein, Abzeichen
    paket.js               Schema, Validierung, Migration, Export/Import, Bilder abtrennen
    qr.js                  Paket ↔ Bytes ↔ QR-Teile (Kopf, Prüfsumme)
    vendor.js              Adapter auf LZString/qrcode/jsQR
  speicher/
    idb.js                 Mini-Wrapper (get/put/delete/alle), alles try/catch, Fallback Map
    daten.js               fachliche Zugriffe: pakete, fortschritt, abgaben, hof, einstellungen, bilder
  ui/
    dom.js                 h()-Helfer, Overlays, Toast
    svg/                   maskottchen.js, tiere.js, haeuser.js, icons.js (aus den Mockups)
    ziehen.js              generisch: Pointer-Events-Ziehen + Antippen-Auswählen
    vorlesen.js            speechSynthesis (de-DE, rate 0.85), eigene Audio-Datei hat Vorrang
    ton.js                 WebAudio-Töne, global schaltbar
    effekte.js             Funken, Konfetti, Animations-Helfer
    demo.js                Zeige-Hand-Choreografie (Schritte als Daten je Aufgabentyp)
    begleiter.js           Maskottchen-Zustände, Leerlauf-Timer (20 s)
  screens/
    kind/                  start, runde (Rahmen), sortieren, hoersaetze, lueckentext,
                           stellvertreter, fehlerdetektiv, raetsel, raetselWerkstatt,
                           freitext, meineTexte, bauernhof, scanner
    lehrkraft/             pin, pakete, paket, editor/<typ>.js, vorschau, pruefen,
                           verteilen, sicherung, einstellungen
img/                       App-Icons (PNG 180/192/512), sonst SVG im JS
fonts/                     Andika (woff2) + OFL.txt   ← schon vorhanden
audio/                     leer (später: Aufnahmen)
vendor/                    lz-string.min.js, qrcode.js, jsQR.js + LICENSE-Dateien
tools/server.mjs           Mini-Webserver für Entwicklung + Tests (Node, ohne Pakete)
tests/
  unit/*.test.js           node --test
  e2e/*.spec.js            Playwright (WebKit, iPad hoch + quer)
  playwright.config.js
package.json               nur Entwicklungs-Abhängigkeit: @playwright/test
design/                    Designkonzept + Mockups (bleibt als Referenz)
```

## 3. Datenmodell (schemaVersion 1)

Alle Texte werden als natürlicher Text gespeichert. Positionen sind Zeichen-Bereiche
(`von`/`bis`) im Text. Beim Laden prüft die App, ob dort wirklich das erwartete Wort steht.

```js
// Nomen – Pronomen wird NIE gespeichert, immer aus artikel abgeleitet
Nomen = {
  wort: "Ente",
  artikel: "der" | "die" | "das",
  bild: { quelle: "tier", wert: "ente" }        // eingebautes SVG
      | { quelle: "emoji", wert: "🐴" }          // aus der geprüften Liste
      | { quelle: "eigen", wert: "bild-7f3a…" }, // Bild in IndexedDB / im Export
  audio?: "bild-…"                               // später
}

Paket = {
  schemaVersion: 1,
  id: "bauernhof" | "<zufällige id>",
  titel: "Bauernhof",
  erstelltAm: "2026-12-02T10:00:00Z",
  geaendertAm: "…",
  aufgaben: Aufgabe[],
  anhaenge?: { "bild-7f3a…": "data:image/jpeg;base64,…" }   // nur im Datei-Export
}

Aufgabe = {
  id, typ, stufe: 1 | 2 | 3 | "alle", titel, anweisung,
  sichtbar: true,
  ...typspezifisch
}
```

Typspezifische Felder:

| Typ | Felder | Prüfung (automatisch) |
|---|---|---|
| `sortieren` | `nomen: Nomen[]` (3–12) | Haus = Pronomen(artikel) |
| `hoersaetze` | `saetze: [{ text: "Der Hund bellt.", nomen: Nomen }]` | Knopf = Pronomen(nomen) |
| `lueckentext` | `text`, `luecken: [{ von, bis, falsch }]` | Wahl = Pronomen des Bezugs (aus Textanalyse) |
| `stellvertreter` | `text`, `gruppen: [{ von, bis }]` | 1. Nennung je Nomen → „bleibt“, weitere → Pronomen |
| `fehlerdetektiv` | `text` (richtig), `fehler: [{ von, bis, falsch }]` | Kind tippt falsches Wort an, wählt Original |
| `raetsel` | `eintraege: [{ saetze, loesung: Nomen, ablenker: Nomen[3] }]` | Bild = Lösung |
| `raetselWerkstatt` | `tiere: Nomen[]`, `satzanfaenge: ["hat","kann","macht"]`, `minSaetze: 2`, `maxSaetze: 3` | Pronomen passt zum geheimen Tier; freie Enden → Lehrerin |
| `freitext` | `auftrag`, `bild?`, `satzanfaenge: string[]`, `minSaetze` | nur Vorprüfung, Urteil durch Lehrerin |

Gerätedaten (nie im Paket, nie im QR):

```js
Abgabe = {
  id, paketId, aufgabeId, typ: "freitext" | "raetselWerkstatt",
  text,
  vorpruefung: { pronomen: bool, gross: bool, punkt: bool, saetze: { ist, soll } },
  status: "wartet" | "ok" | "nochmal",
  markierungen: [{ von, bis, wort }],     // „wort“: verschwindet die Markierung, wenn das Kind das Wort ändert
  zeitstempel, verlauf: [{ status, zeit }]
}
Fortschritt = { schluessel: "<paketId>/<aufgabeId>", geloest, versuche, zuletzt }
Hof         = { tiere: ["hund", …], abzeichen: [1, 2], goldhuehner: 0, spitzname?: "" }
Einstellungen = { pin: { salz, hash }, aktivesPaket, ruhig, effekttoene, demosGesehen: { sortieren: true, … } }
```

**Validierung** (`kern/paket.js`): liefert eine Liste verständlicher Meldungen
(„Aufgabe 3: Bei ‚Ente‘ fehlt der/die/das.“). Wird benutzt beim Import, beim Laden aus dem
Speicher und live im Editor. Ungültige Aufgaben werden beim Kind ausgeblendet, nie ein Absturz.

**Migration**: `migriere(paket)` hebt alte Versionen Schritt für Schritt an
(v0 = ohne `schemaVersion` → v1). Ist die Version **neuer** als die App: freundliche
Ablehnung „Dieses Paket ist für eine neuere Version der App. Bitte die App neu laden.“

## 4. Speicherkonzept

- **IndexedDB** `pronomen-bauernhof`, Version 1, Stores: `pakete`, `abgaben`
  (Index `status`), `fortschritt`, `hof`, `einstellungen`, `bilder` (Blob).
- **Beispielpaket** liegt nicht in IndexedDB, sondern kommt immer aus `beispielpaket.json`
  (im SW-Cache). „Duplizieren“ legt eine bearbeitbare Kopie in `pakete` an.
- **Fehlertoleranz**: Jeder Zugriff in try/catch. Schlägt das Öffnen fehl (privates
  Fenster, Speicher voll), arbeitet die App mit einem Zwischenspeicher im Arbeitsspeicher
  weiter. Das Kind merkt nichts; im Lehrkraft-Bereich erscheint der Hinweis
  „Dieses iPad kann gerade nichts speichern“.
- **`navigator.storage.persist()`** beim Start; Ergebnis wird in den Einstellungen angezeigt.
- **iOS**: Installierte Home-Bildschirm-App = eigener Speicher, und Safari kann Daten
  nicht installierter Seiten nach 7 Tagen ohne Nutzung löschen. Zwei Gründe für
  „nur die installierte App benutzen“ (README + Lehrkraft-Bereich).
- **Eigene Bilder**: per Dateiauswahl → `createImageBitmap` → Canvas max. 512 px → JPEG
  (Qualität 0,8; PNG bei Transparenz) → Store `bilder`. Im Datei-Export als Base64 unter
  `anhaenge`, im QR **nicht** (Platzhalter-Bild + Hinweis im Verteilen-Screen).
- **Sicherung**: „Alles sichern“ = eine JSON-Datei mit allen Stores (inkl. Bilder Base64).
  „Sicherung laden“ ersetzt nach Bestätigung alles. Teilen über `navigator.share({ files })`
  (AirDrop/Dateien), sonst Download.
- **PIN**: 4 Ziffern, gespeichert als gesalzener SHA-256-Hash (`crypto.subtle`). Nur eine
  Kinder-Sperre. Zurücksetzen = App-Daten löschen (README erklärt das und warnt vor dem
  Verlust der Abgaben → vorher sichern).

## 5. Service Worker & Offline

- `sw.js` mit Versions-Konstante (`pb-1.0.0`) und **fester Precache-Liste** aller Dateien
  (es gibt keinen Build-Schritt). Ein Unit-Test vergleicht die Liste mit den echten Dateien
  in `css/ js/ img/ fonts/ vendor/`. So kann keine Datei vergessen werden.
- Strategie: cache-first; Navigationen → `index.html` aus dem Cache.
- Updates: neuer SW wartet; im Lehrkraft-Bereich erscheint „Neue Version da – jetzt laden“.
  **Nie** automatisch neu laden (könnte mitten in der Stunde passieren).

## 6. Aufgaben verteilen (QR / Datei)

- **Kodierung**: Paket ohne Bilder → JSON → `LZString.compressToUint8Array` → QR im
  **Byte-Modus**. Kopf je QR: Kennung `PB`, Version, Teil n/m, Prüfsumme des ganzen Pakets.
- **Größe**: Große QR-Codes (Version 40) lassen sich vom Beamer mit der iPad-Kamera schlecht
  scannen. Zielgröße pro QR ca. 1 000 Bytes (QR-Version ~22, Fehlerkorrektur M).
  Das ganze Beispielpaket wird komprimiert grob 2–3 KB groß. **Vorschlag**: Passt ein Paket
  nicht in einen QR-Code, zeigt der Beamer automatisch **mehrere QR-Codes nacheinander**
  (wechseln alle 2 s, „Teil 2 von 3“). Der Scanner sammelt die Teile in beliebiger
  Reihenfolge und zeigt Heuballen als Fortschritt. Im Editor heißt die Anzeige dann
  „passt in 1 QR-Code / braucht 3 QR-Codes“.
- **Scanner**: `getUserMedia` (Rückkamera) + jsQR auf einem verkleinerten Canvas, ca. 8×/s.
  Kamera braucht **https** (oder localhost). Darum laufen die iPads mit der gehosteten
  Version (GitLab Pages), nicht über `http://<Laptop-IP>:8000`.
- **Datei**: Export `.json` (mit Bildern) über Teilen-Menü; Import per Dateiauswahl in der App.
- **Import-Ablauf**: Validieren → Migrieren → Vorschau „Neue Aufgaben: ‚Tiere im Stall‘
  (6 Aufgaben)“ → bei gleicher Paket-ID ersetzen, sonst hinzufügen → als aktiv setzen.

## 7. Screens

**Kinder**

| Screen | Inhalt |
|---|---|
| Start | wie Mockup 1; Kacheln ⭐/⭐⭐/⭐⭐⭐/Rätsel/Schreiben, Scheune, „Neue Aufgaben holen“, Schloss |
| Runde (Rahmen) | Heuballen-Fortschritt, Heim, „?“, Ton; spielt die Aufgaben der Stufe nacheinander. Startet jede Aufgabe beim ersten Mal mit ▶ + Demo |
| Sortieren | wie Mockup 2 |
| Hör-Sätze | großer Lautsprecher-Knopf (liest Satz vor), Bild als Stütze, 3 Pronomen-Knöpfe |
| Lückentext | Sätze mit Vorlese-Taste, pro Lücke 2 Knöpfe, Farbhilfe-Schalter, am Ende ganze Geschichte farbig + Vorlesen |
| Stellvertreter-Profi | markierte Nomen-Gruppen antippen → Auswahl „bleibt“ / er / sie / es; am Ende Vorher/Nachher |
| Fehlerdetektiv | Text, Pronomen antippen → Auswahl; richtiges Wort → „Das passt schon!“ |
| Rätsel | Rätsel wird vorgelesen, 4 Bilder |
| Rätsel-Werkstatt | geheimes Tier wählen → 2–3 Sätze bauen (Pronomen + Satzanfang + freies Ende) → Vorlesen → Partnerkind rät aus 4 Bildern |
| Schreiben | Auftrag, Bausteine, Textfeld, Live-Checkliste, „Vorlesen lassen“, „Abgeben“ |
| Meine Texte | Abgaben mit Status (Maskottchen wartet / Stempel / gelb markierte Wörter), Knopf „Lehrerin prüft“ |
| Mein Bauernhof | wie Mockup 3 |
| Scanner | Kamera, Rahmen, Teile-Fortschritt, Ergebnis |

Welche Aufgaben in welcher Kachel erscheinen:
- ⭐ / ⭐⭐ / ⭐⭐⭐ zeigen Aufgaben dieser Stufe oder mit Stufe „alle“.
- „Rätsel“ zeigt alle Aufgaben vom Typ `raetsel`.
- „Schreiben“ zeigt alle Aufgaben vom Typ `freitext`.

**Lehrkraft**

| Screen | Inhalt |
|---|---|
| PIN | beim ersten Mal festlegen (2× eingeben), danach eingeben |
| Pakete | Liste, Neu, Duplizieren, Umbenennen, Löschen (mit Bestätigung), „Für Kinder aktiv“ |
| Paket | Aufgabenliste: ziehen zum Sortieren, Stufe, ein-/ausblenden, „Als Kind testen“, „Neue Aufgabe“ (Typ mit Bild + 1 Satz Erklärung wählen) |
| Editor je Typ | wie Mockup 4, live Hinweise, Vorschau, QR-Anzeige |
| Texte ansehen | „Zum Prüfen (n)“ auf diesem Gerät; Detail: Text groß, Vorprüfung, Wörter antippen → gelb, „✓ Super gemacht“ / „↺ Schau nochmal“ |
| Verteilen | QR groß (Beamer-Ansicht, Vollbild), Datei teilen, Datei laden, Hinweis „nie per Link“ |
| Sicherung | Alles sichern / Sicherung laden |
| Einstellungen | Ruhiger Modus, Effekttöne, Speicher-Status, Version, „Fortschritt dieses iPads zurücksetzen“ |

## 8. Inhaltliche Anpassungen am Beispielpaket (Hahn entfällt)

Ohne Hahn gibt es nur noch zwei „der“-Tiere. **Vorschlag: der Hase** (passt auf den Hof, sieht
keinem anderen Tier ähnlich; lange Ohren, aber braun und mit Stummelschwanz, nicht wie der graue Esel).

- Nomen: der Hund, **der Hase**, der Esel, die Katze, die Kuh, die Ente, das Pferd, das Schwein, das Schaf
- Rätsel: „Er hat lange Ohren. Er hoppelt schnell.“ → der Hase
- Fehlerdetektiv, erster Teil neu:
  > Der Hase sitzt im Stall. Sie (Er) frisst eine Möhre. Die Ente schwimmt im Teich.
  > Es (Sie) macht Quak. Die Kuh steht auf der Weide. Sie gibt Milch.
  > Das Schaf frisst Gras. Er (Es) ist weiß.
- Das goldene Huhn (Stempel-Belohnung) bleibt als einziges Huhn – keine Verwechslung mehr.

## 9. Prüfregeln (alle ohne KI, alle mit Unit-Tests)

- **Nomen-Gruppe**: der/die/das + großgeschriebenes Wort am **Satzanfang** (Subjekt).
  „in der Sonne“ zählt so nicht als Tier. Im Stellvertreter-Editor kann die Lehrerin
  Vorschläge an- und abwählen.
- **Bezug eines Pronomens**: die letzte Nomen-Gruppe davor.
- **Stellvertreter-Profi**: erste Nennung je Nomen → richtig ist nur „bleibt“, sonst kommt der
  Hinweis „Woher wissen wir dann, wer gemeint ist?“. Weitere Nennungen → richtig ist das
  abgeleitete Pronomen. „bleibt“ bei einer weiteren Nennung → Hinweis „Das klingt
  langweilig – probier ein Pronomen!“ (zählt als Fehlversuch, ohne Strafe).
- **Falsche Auswahl im Lückentext**: Standard er→sie, sie→es, es→er; Lehrerin kann wechseln.
  Reihenfolge der Knöpfe beim Kind immer er, sie, es (nicht „richtig zuerst“).
- **Freitext-Vorprüfung**:
  - Sätze werden an `. ! ?` und an Zeilenumbrüchen getrennt.
  - „groß“: Jeder Satz beginnt mit einem Großbuchstaben.
  - „Punkt“: Jeder Satz endet mit `. ! ?`.
  - „er/sie/es“: Eines der drei Wörter kommt vor, Groß- und Kleinschreibung egal.
  - Anzahl: mindestens N Sätze.
  - Rechtschreibung wird nicht geprüft.
- **Rätsel-Werkstatt**: Das gewählte Pronomen muss zum geheimen Tier passen (sofort). Die
  freien Enden werden eine Abgabe vom Typ `raetselWerkstatt` für die Lehrerin.

## 10. Ton im Klassenzimmer (Ihre Anmerkung)

Wenn 25 iPads gleichzeitig Töne machen, wird es zu laut. Darum:
- **Effekttöne sind standardmäßig aus.** Die Lehrerin kann sie einschalten. Belohnungen
  bleiben trotzdem gut sichtbar.
- **Vorlesen bleibt** – für Kinder, die kaum lesen, ist es nötig. Darum empfehlen README und
  Vortags-Checkliste **Kinder-Kopfhörer**. Ohne Kopfhörer: Lautstärke am iPad niedrig.
- Vorlesen passiert nur nach einem Tipp, nie automatisch nach einer richtigen Antwort.
  **Abweichung vom Mockup:** Dort wird das Lob gesprochen. Vorschlag: Lob nur als Text,
  gesprochen nur, wenn die Effekttöne an sind.
- Später (eigenes Feature): eigene Aufnahmen für Tiergeräusche und Lob-Sätze in `/audio`.
  Die Datenstruktur dafür (`audio`) ist schon vorgesehen.

## 11. Tests

- **Unit** (`node --test tests/unit`): Artikel→Pronomen, Editor-Validierungen, Lückentext,
  erste Nennung, Fehlerdetektiv, Rätsel-Werkstatt, Vorprüfung, Paket-Roundtrip,
  QR-Roundtrip (inkl. mehrteilig, falsche Reihenfolge, fremder QR), Migration, Precache-Liste
  vollständig, keine externen URLs, Farbregel (Grammatik-Farben nur in `tokens.css`).
- **E2E** (Playwright, WebKit, Profile „iPad (gen 7)“ hoch + quer; lokaler Server
  `tools/server.mjs`; `speechSynthesis` und Kamera werden im Test ersetzt):
  - jede Stufe komplett durchspielen, einmal per Ziehen, einmal per Antippen
  - Lehrerin erstellt Lückentext → Vorschau → Kind löst ihn
  - Freitext-Kreislauf bis zum Stempel
  - Offline: laden, Netz trennen, neu laden
  - null externe Requests (Request-Mitschnitt)
  - Rückmeldung < 200 ms (Zeit zwischen Tipp und Klassenwechsel)
- **Grenze**: Playwright-WebKit unter Windows ist nicht das echte iPad-Safari. Für
  Installation, Kamera, Sprachausgabe und Speicher der Home-Bildschirm-App gibt es eine
  **manuelle Prüfliste** auf einem echten iPad (in README/Checkliste).

## 12. Meilensteine (je lauffähig + vorführbar)

| M | Inhalt | Vorführung |
|---|---|---|
| M1 | App-Shell, Router, SW/Offline, Speicher, Maskottchen/Demo/Ziehen-Bausteine, alle Kinder-Aufgabentypen außer Freitext, Bauernhof + Belohnungen, Beispielpaket | Kind spielt alle Stufen + Rätsel offline |
| M2 | PIN, Pakete verwalten, Editoren aller Typen inkl. Bilder, Validierung, „Als Kind testen“ | Lehrerin baut Lückentext, testet ihn |
| M3 | Freitext + Rätsel-Werkstatt-Abgaben, Texte prüfen, Stempel, „Lehrerin prüft“ | Kreislauf Abgabe → nochmal → Stempel |
| M4 | QR (ein- und mehrteilig), Scanner, Datei-Export/-Import, Sicherung, README | Paket per QR vom Laptop auf ein iPad |
| M5 | optional, nach Rücksprache: Abgaben per QR zum Lehrkraft-Gerät | – |

Nach der Freigabe lege ich pro Meilenstein eine Issue-Datei unter `.scratch/pronomen-bauernhof/issues/` an.

## 13. Offene Fragen

1. **Hase als Ersatz für den Hahn** – einverstanden? (Alternativen: der Hund + Esel reichen, dann nur 4 Rätsel.)
2. ✅ **Entschieden 2026-12-04: ein Kind = ein iPad (Variante a), keine Profilwahl.**
   ~~Teilen sich mehrere Kinder ein iPad?~~ Wenn ja, mischen sich Bauernhof und Fortschritt. Varianten:
   (a) ein iPad = ein Kind (einfach, Plan-Standard), (b) kleine Profilwahl mit Tier-Symbol statt Namen.
3. **Mehrteilige QR-Codes** (Abschnitt 6) – einverstanden? Sonst muss die Lehrerin große Pakete per Datei/AirDrop verteilen.
4. ✅ **Entschieden 2026-12-04: GitHub Pages** (Ticket 05). ~~Hosting~~: Gibt es ein GitLab (Schule/privat) für GitLab Pages? Die iPads brauchen eine https-Adresse (Kamera, Installation).
5. **Entwicklungsrechner**: Node.js fehlt (für `node --test`, Playwright und den Testserver). Darf ich
   Node.js LTS per `winget install OpenJS.NodeJS.LTS` installieren? Python brauche ich dann nicht;
   im README bleibt `python3 -m http.server` als eine von zwei Start-Möglichkeiten.
6. **Lob gesprochen oder nur angezeigt?** (Abschnitt 10) – Vorschlag: nur angezeigt, außer Effekttöne sind an.
7. **Stellvertreter-Profi**: Ist die Regel „jede weitere Nennung muss ersetzt werden“ richtig, oder darf ein Nomen auch später stehen bleiben?
