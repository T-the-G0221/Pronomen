// Editor Fehlerdetektiv: richtigen Text schreiben, Pronomen antippen, die falsch angezeigt werden.

import { esc } from "../../../ui/dom.js";
import { fehlerStatus, naechsteFalsche, wieImText, FALSCH_VORSCHLAG } from "../../../kern/editor.js";
import { analysiere } from "../../../kern/textanalyse.js";
import { textEditor } from "./textEditor.js";

export function baue(ctx) {
  return textEditor(ctx, {
    feld: "fehler",
    status: fehlerStatus,
    ziele: (a) => a.pronomen.map((p) => ({ von: p.von, bis: p.bis, art: "ziel" })),
    neu: (text, von) => {
      const p = analysiere(text).pronomen.find((x) => x.von === von);
      return p ? { eintrag: { von: p.von, bis: p.bis, falsch: FALSCH_VORSCHLAG[p.klein] } } : { meldung: "Nur er, sie oder es kann ein Fehler werden." };
    },
    marke: (s, text) => `<span class="lk-luecke"><button type="button" class="lk-wort lk-wort--luecke" data-weg="${s.von}"
        aria-label="Fehler „${esc(text.slice(s.von, s.bis))}“ entfernen">${esc(text.slice(s.von, s.bis))}</button><button type="button"
        class="lk-oder" data-wechsel="${s.von}" aria-label="Anderes falsches Wort">Kinder sehen: ${esc(wieImText(s.falsch, s.satzanfang))}</button></span>`,
    wechsel: (s, x) => ({ ...x, falsch: naechsteFalsche(s.richtig, s.falsch) }),
    werkzeuge: [{ text: "Alle Fehler entfernen", aktion: () => [] }],
    texte: {
      schreiben: "Richtigen Text schreiben",
      schreibenHilfe: "Den Text so schreiben, wie er richtig ist. Die Fehler setzt die App im nächsten Schritt hinein.",
      antippen: "Fehler einbauen",
      antippenHilfe: "er, sie oder es antippen – die Kinder sehen dort ein falsches Wort. Welches, schlägt die App vor; zum Ändern auf „Kinder sehen: …“ tippen.",
      leer: "Hier erscheinen die Wörter, sobald oben ein Text steht.",
      name: "Fehler",
    },
  });
}
