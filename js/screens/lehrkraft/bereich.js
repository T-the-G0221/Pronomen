// Lehrkraft-Bereich: Unterseiten. Der Router ruft das erst nach richtiger PIN auf.

import { zeigePakete } from "./pakete.js";
import { zeigePaket, zeigeNeueAufgabe } from "./paket.js";
import { zeigeEinstellungen } from "./einstellungen.js";

const UNTERSEITEN = [
  [/^\/paket\/([^/]+)\/neu\/([A-Za-z]+)$/, (app, m, s) => zeigeNeueAufgabe(app, decodeURIComponent(m[1]), m[2], s)],
  [/^\/paket\/([^/]+)$/, (app, m, s) => zeigePaket(app, decodeURIComponent(m[1]), s)],
  [/^\/einstellungen$/, (app, m, s) => zeigeEinstellungen(app, s)],
  [/.*/, (app, m, s) => zeigePakete(app, s)],
];

export function zeigeLehrkraft(app, pfad, signal) {
  for (const [muster, screen] of UNTERSEITEN) {
    const m = pfad.match(muster);
    if (m) return screen(app, m, signal);
  }
}
