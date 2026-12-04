# Bessere Sprachausgabe (Vorlesen)

Status: wontfix (B ohne Schlüssel verworfen – es bleibt bei der Gerätestimme, A ist umgesetzt)

Die Vorlese-Stimme klingt heute schlecht (Rückmeldung 2026-12-04). Heute nutzt die App die
Stimmen des Geräts über die Web Speech API (`js/ui/vorlesen.js`, de-DE, Tempo 0.85,
bevorzugt Anna/Petra/Helena/…).

## Rückfragen
1. Auf welchem Gerät klingt es schlecht (iPad im Unterricht, Laptop, Handy)?
2. Was genau stört: die Stimme selbst (blechern), das Tempo, die Betonung, falsch ausgesprochene Wörter?
3. Wäre es in Ordnung, wenn die Stimme nicht vom Gerät kommt, sondern als fertige Aufnahmen in der App liegt?

## Mögliche Wege (vom kleinsten zum größten)
- **A – bessere Gerätestimme wählen:** iPadOS hat „verbesserte“ und „Premium“-Stimmen (z. B. Anna, Petra
  in hoher Qualität), die man unter Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen
  kostenlos lädt. Die App sollte diese gezielt bevorzugen und in den Lehrkraft-Einstellungen eine
  Stimmauswahl mit Hörprobe anbieten. Klein, offline, ohne Kosten; Qualität hängt vom Gerät ab.
- **B – Aufnahmen für feste Texte:** Anweisungen, Lob, Tiergeräusche und alle Sätze des Beispielpakets
  einmal als MP3 aufnehmen (selbst eingesprochen oder mit einer guten Sprachsynthese erzeugt) und in
  `/audio` mitliefern. Das Datenfeld `audio` ist dafür schon vorgesehen. Klingt überall gleich gut,
  läuft offline; gilt aber nur für Texte, die vorher bekannt sind.
- **C – Aufnahmen im Editor:** Die Lehrerin kann in M2 zu eigenen Sätzen etwas aufnehmen (Mikrofon).
  Für frei geschriebene Kindertexte (M3) bleibt es bei der Gerätestimme.

Vorschlag: A sofort, B für das Beispielpaket, C zusammen mit den M2-Editoren.

## Comments

**2026-12-04 – Rückmeldung + Schritt A umgesetzt**
- Gerät: iPhone (Artefakt-Link). Klang „wie ein 20 Jahre altes Android-Handy“. Wunsch: so modern wie
  heutige neuronale Stimmen (z. B. NotebookLM).
- Vermutliche Ursache: iOS meldet neben Anna/Helena/Martin auch die alten Eloquence-Stimmen
  (Eddy, Flo, Grandma, Grandpa, Reed, Rocko, Sandy, Shelley). Die alte Auswahl konnte bei spät
  geladenen Stimmen auf so eine Stimme oder die Standardstimme fallen.
- Umgesetzt (A): `besteStimme()` in `js/ui/vorlesen.js` schließt Uralt- und Effektstimmen aus,
  bevorzugt Premium > verbessert > Standard und wählt beim ersten Sprechen nach, falls iOS die
  Stimmen erst spät liefert. Unit-Tests in `tests/unit/vorlesen.test.js`.
- Grenze von A: Auch die beste iOS-Stimme (Anna Premium, muss man auf dem Gerät laden) klingt ordentlich,
  aber nicht wie eine moderne neuronale KI-Stimme.

## Offene Entscheidung für B (moderne Stimme)
Für „NotebookLM-Qualität“ braucht es Aufnahmen, die einmal mit einem modernen Sprachdienst erzeugt
und als MP3 mitgeliefert werden (offline, keine Kinderdaten verlassen das iPad):
- Welcher Dienst? (z. B. Google Cloud TTS „Chirp 3 HD“, Microsoft Azure Neural, OpenAI, ElevenLabs)
- Dafür wird ein API-Schlüssel gebraucht (nur beim Erzeugen, nie in der App).
- Umfang: alle festen Texte (Anweisungen, Lob, Demos, Beispielpaket-Sätze, Tierlaute). Frei
  geschriebene Kindertexte und eigene Pakete der Lehrerin bleiben bei der Gerätestimme (A).

**2026-12-04 – Entscheidung B: OpenAI (gpt-4o-mini-tts), Technik umgesetzt**
- Dienst: OpenAI `gpt-4o-mini-tts`, Stimme `coral`, mit Ton-Anweisung (warm, ruhig, deutlich,
  für Zweitklässler). Stimme und Anweisung lassen sich per `STIMME=…`/`ANWEISUNG=…` ändern.
- Aufnahmen gibt es **pro Satz**: `js/kern/aufnahmen.js` zerlegt jeden Vorlese-Text in Sätze; der
  Dateiname ist ein Hash des Satzes (`audio/<hash>.mp3`). So passen auch zusammengesetzte
  Ansagen („Super!“ + „der Hund – er!“) und Demos („Ich lese dir einen Satz vor.“ + Paket-Satz).
- `js/ui/vorlesen.js`: eigene Aufnahme > fertige Aufnahmen > Gerätestimme. Fertige Aufnahmen nur,
  wenn **jeder** Satz eine hat (kein Stimmen-Mix). Fehlt eine Datei oder schlägt sie fehl, liest die
  Gerätestimme ab dort weiter. Ein einziges Audio-Element, im ersten Tipp mit Stille freigeschaltet
  (iOS spielt danach auch Ansagen ohne direkten Tipp, z. B. das Tier, das einzieht).
- `tools/vorlesetexte.mjs` (`npm run vorlesetexte`) sammelt alle vorher bekannten Sätze: feste Texte
  aus dem Code (auch feste Teile von `${…}`-Vorlagen), für jedes Nomen gebaute Ansagen und alle
  Texte des Beispielpakets (Lücken-Sätze, Geschichte vorher/nachher, Fehlerdetektiv falsch/richtig).
  Heute 261 Sätze, rund 5.000 Zeichen, also wenige Cent pro Durchlauf. Geprüft: alle 74 Texte, die
  beim E2E-Durchspielen mit `?sprechen=1` gesprochen werden, sind abgedeckt.
- `tools/erzeuge-audio.mjs` (`npm run audio`) erzeugt nur fehlende Sätze, löscht unbenutzte, schreibt
  `audio/index.json` und trägt die Dateien in `sw.js` ein (VERSION +1). Optionen: `--trocken`,
  `--probe 5`, `--neu`.
- E2E-Tests schalten die Aufnahmen mit `window.__pbOhneAufnahmen` ab (sie schreiben Gesprochenes
  über `speechSynthesis` mit). Deploy kopiert jetzt auch `audio/`.
- Weiter mit der Gerätestimme: Rätsel-Werkstatt, Freitext und eigene Pakete der Lehrerin (C).

**2026-12-04 – Kein OpenAI-Schlüssel → freie Stimme Piper „Kerstin“**
- Es gibt keinen Schlüssel. Deshalb kann `tools/erzeuge-audio.mjs` jetzt zwei Anbieter: `piper` (Standard)
  und `openai`. Piper ist eine freie neuronale Sprachausgabe (Lizenz CC0), läuft lokal, ohne Konto
  und ohne Kosten.
- Hörproben Kerstin, Thorsten und Thorsten fröhlich → gewählt: **de_DE-kerstin-medium**, Tempo
  `length_scale 1.12`. Gedankenstriche spricht Piper als Komma, sonst verschluckt es die Pause
  („der – er.“).
- Alle 261 Sätze sind erzeugt (rund 40 s, 3,2 MB, `audio/`), sw.js steht auf VERSION pb-0.1.14.
  Im Browser geprüft: Die Begrüßung spielt drei MP3s nacheinander, ohne Rückfall auf die Gerätestimme.
- Einrichtung: `pip install piper-tts`, ffmpeg. Die Stimme lädt beim ersten Lauf von huggingface.co
  nach `~/.cache/piper-stimmen`. In der Cloud-Umgebung „Pronomen“ sind huggingface.co und die
  zugehörigen Download-Server freigegeben.
- Grenze: Kerstin klingt klar modern, aber weniger lebendig als ein Cloud-Dienst. Wenn es später einen
  Schlüssel gibt: `ANBIETER=openai OPENAI_API_KEY=… npm run audio` erzeugt alles neu.

**2026-12-04 – Freie Stimmen klingen zu schlecht → zurück zur Gerätestimme**
- Rückmeldung: Piper (Kerstin, Thorsten) klingt schlecht. Auch Chatterbox Multilingual (MIT-Lizenz,
  lokal auf der CPU) ausprobiert: Bei 1 von 9 Sätzen kam Müll heraus, abgelehnt.
- Entscheidung: Gerätestimme (A). Die Aufnahmen sind wieder entfernt, `audio/index.json` ist leer,
  sw.js steht auf VERSION pb-0.1.15.
- Die Technik bleibt drin und tut ohne Aufnahmen nichts: `vorlesen.js` (Aufnahmen > Gerätestimme),
  `tools/vorlesetexte.mjs`, `tools/erzeuge-audio.mjs`. Gibt es später einen Schlüssel:
  `ANBIETER=openai OPENAI_API_KEY=… npm run audio`.
- Tipp fürs iPhone/iPad: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch
  → „Anna (Premium)“ oder „Helena (Premium)“ laden. Die App wählt eine Premium-Stimme automatisch.
