# Bessere Sprachausgabe (Vorlesen)

Status: needs-info (A umgesetzt, B wartet auf Entscheidung)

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
