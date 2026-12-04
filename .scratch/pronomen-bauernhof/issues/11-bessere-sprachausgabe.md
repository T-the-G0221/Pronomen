# Bessere Sprachausgabe (Vorlesen)

Status: needs-info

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
