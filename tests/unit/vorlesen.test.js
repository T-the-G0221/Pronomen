// Stimmenwahl: nie die Uralt-Stimmen (Eloquence/Effekt), Premium vor „verbessert“ vor Standard.

import { test } from "node:test";
import assert from "node:assert/strict";
import { besteStimme } from "../../js/ui/vorlesen.js";

const s = (name, voiceURI, lang = "de-DE", localService = true) => ({ name, voiceURI, lang, localService });

// So ähnlich meldet ein iPhone die deutschen Stimmen
const IPHONE = [
  s("Eddy (Deutsch (Deutschland))", "com.apple.eloquence.de-DE.Eddy"),
  s("Flo (Deutsch (Deutschland))", "com.apple.eloquence.de-DE.Flo"),
  s("Grandpa (Deutsch (Deutschland))", "com.apple.eloquence.de-DE.Grandpa"),
  s("Shelley (Deutsch (Deutschland))", "com.apple.eloquence.de-DE.Shelley"),
  s("Martin", "com.apple.voice.compact.de-DE.Martin"),
  s("Anna", "com.apple.voice.compact.de-DE.Anna"),
  s("Albert", "com.apple.speech.synthesis.voice.Albert", "en-US"),
  s("Samantha", "com.apple.voice.compact.en-US.Samantha", "en-US"),
];

test("Stimme: Uralt-Stimmen werden nie gewählt, auch wenn sie zuerst kommen", () => {
  assert.equal(besteStimme(IPHONE).name, "Anna");
});

test("Stimme: Premium schlägt verbessert schlägt Standard", () => {
  const verbessert = s("Helena (verbessert)", "com.apple.voice.enhanced.de-DE.Helena");
  const premium = s("Petra (Premium)", "com.apple.voice.premium.de-DE.Petra");
  assert.equal(besteStimme([...IPHONE, verbessert]).name, "Helena (verbessert)");
  assert.equal(besteStimme([...IPHONE, verbessert, premium]).name, "Petra (Premium)");
});

test("Stimme: nur Uralt- oder fremdsprachige Stimmen → keine Wahl (Gerät entscheidet)", () => {
  assert.equal(besteStimme(IPHONE.filter((v) => /eloquence|en-US/.test(v.voiceURI) || v.lang !== "de-DE")), null);
  assert.equal(besteStimme([]), null);
});

test("Stimme: Desktop-Stimmen (Chrome/Edge) werden erkannt", () => {
  const edge = [
    s("Microsoft Katja - German (Germany)", "Microsoft Katja - German (Germany)"),
    s("Microsoft Katja Online (Natural) - German (Germany)", "Microsoft Katja Online (Natural) - German (Germany)", "de-DE", false),
    s("Google Deutsch", "Google Deutsch", "de-DE", false),
  ];
  assert.equal(besteStimme(edge).name, "Microsoft Katja Online (Natural) - German (Germany)");
});
