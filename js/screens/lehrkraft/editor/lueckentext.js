// Editor Lückentext: Text mit Pronomen schreiben, Wörter antippen → Lücken.

import { esc } from "../../../ui/dom.js";
import { lueckeAn } from "../../../kern/lueckentext.js";
import { lueckenStatus, naechsteFalsche, wieImText, FALSCH_VORSCHLAG } from "../../../kern/editor.js";
import { analysiere } from "../../../kern/textanalyse.js";
import { textEditor } from "./textEditor.js";

export function baue(ctx) {
  return textEditor(ctx, {
    feld: "luecken",
    status: lueckenStatus,
    ziele: (a) => [
      ...a.pronomen.map((p) => ({ von: p.von, bis: p.bis, art: "ziel" })),
      ...a.gruppen.map((g) => ({ von: g.von, bis: g.bis, art: g.erste ? "gesperrt" : "ziel" })),
    ],
    neu: (text, von) => {
      const info = lueckeAn(text, von);
      return info.ok ? { eintrag: { von: info.von, bis: info.bis, falsch: FALSCH_VORSCHLAG[info.richtig] } } : { meldung: info.meldung };
    },
    gesperrt: (text, von) => lueckeAn(text, von).meldung,
    marke: (s, text) => `<span class="lk-luecke"><button type="button" class="lk-wort lk-wort--luecke" data-weg="${s.von}"
        aria-label="Lücke „${esc(text.slice(s.von, s.bis))}“ entfernen">${esc(text.slice(s.von, s.bis))}</button><button type="button"
        class="lk-oder" data-wechsel="${s.von}" aria-label="Andere Auswahl für die Kinder">oder: ${esc(wieImText(s.falsch, s.satzanfang))}</button></span>`,
    wechsel: (s, x) => ({ ...x, falsch: naechsteFalsche(s.richtig, s.falsch) }),
    werkzeuge: [
      { text: "Alle er/sie/es zu Lücken machen", aktion: (text, liste) => {
        const da = new Set(liste.map((l) => l.von));
        const neu = analysiere(text).pronomen.filter((p) => !da.has(p.von)).map((p) => {
          const info = lueckeAn(text, p.von);
          return { von: p.von, bis: p.bis, falsch: FALSCH_VORSCHLAG[info.richtig] };
        });
        return [...liste, ...neu].sort((x, y) => x.von - y.von);
      } },
      { text: "Alle Lücken entfernen", aktion: () => [] },
    ],
    texte: {
      schreiben: "Text schreiben",
      schreibenHilfe: "Ganz normal schreiben, mit er, sie und es. Tipp: Jedes Tier einmal mit der, die oder das am Satzanfang nennen.",
      antippen: "Lücken antippen",
      antippenHilfe: "Wörter mit gepunkteter Linie antippen – sie werden zur Lücke. Die zweite Auswahl für die Kinder schlägt die App vor; zum Ändern auf „oder: …“ tippen.",
      leer: "Hier erscheinen die Wörter, sobald oben ein Text steht.",
      name: "Lücke",
    },
  });
}
