// Editor Pronomen-Häuser: Bildkarten „die Ente“ mit Bild.

import { MAX_BILDKARTEN } from "../../../kern/paket.js";
import { abschnitt, nomenListe } from "./felder.js";

export function baue(ctx) {
  const a = abschnitt(1, "Bildkarten", `Pro Karte ein Wort mit der, die oder das. Das Pronomen zeigt die App automatisch. 3 bis ${MAX_BILDKARTEN} Karten.`);
  a.appendChild(nomenListe({ liste: ctx.aufgabe().nomen, max: MAX_BILDKARTEN, neuText: "+ Bildkarte", signal: ctx.signal,
    aendere: (nomen) => ctx.aendere({ nomen }) }));
  return a;
}
