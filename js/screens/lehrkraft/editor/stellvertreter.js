// Editor Stellvertreter-Profi: Text mit wiederholten Tieren, die App schlägt die Nomen-Gruppen vor.

import { esc } from "../../../ui/dom.js";
import { gruppenStatus, wieImText } from "../../../kern/editor.js";
import { analysiere, gruppeImBereich } from "../../../kern/textanalyse.js";
import { schlageGruppenVor } from "../../../kern/stellvertreter.js";
import { textEditor } from "./textEditor.js";

export function baue(ctx) {
  return textEditor(ctx, {
    feld: "gruppen",
    status: gruppenStatus,
    ziele: (a) => a.gruppen.map((g) => ({ von: g.von, bis: g.bis, art: "ziel" })),
    neu: (text, von) => {
      const g = analysiere(text).gruppen.find((x) => x.von === von);
      return g ? { eintrag: { von: g.von, bis: g.bis } } : { meldung: "Hier steht kein Tier mit der, die oder das." };
    },
    marke: (s, text) => `<button type="button" class="lk-wort lk-wort--luecke" data-weg="${s.von}"
        aria-label="Markierung „${esc(s.text)}“ entfernen">${esc(text.slice(s.von, s.bis))}<small>${s.erste ? "bleibt" : `→ ${esc(wieImText(s.pronomen, s.satzanfang))}`}</small></button>`,
    werkzeuge: [
      { text: "Alle Tiere markieren (Vorschlag)", aktion: (text) => schlageGruppenVor(text).filter((g) => gruppeImBereich(text, g.von, g.bis)) },
      { text: "Alle Markierungen entfernen", aktion: () => [] },
    ],
    texte: {
      schreiben: "Langweilige Geschichte schreiben",
      schreibenHilfe: "Jeden Satz mit dem Tier beginnen, z. B. „Der Hund bellt. Der Hund ist braun.“ Die Kinder ersetzen die Wiederholungen durch er, sie oder es.",
      antippen: "Tiere bestätigen",
      antippenHilfe: "Die App schlägt die Tiere am Satzanfang vor (gepunktet). Antippen markiert sie. Die erste Nennung bleibt stehen, jede weitere wird zum Pronomen.",
      leer: "Hier erscheinen die Wörter, sobald oben ein Text steht.",
      name: "Markierung",
    },
  });
}
